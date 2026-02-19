'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Package, 
  ShoppingCart, 
  Printer, 
  TrendingUp, 
  AlertCircle,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  LogOut
} from 'lucide-react';
import Button from '@/components/Button';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalPrintingOrders: number;
  lowStock: number;
  outOfStock: number;
  recentOrders: any[];
  recentPrintingOrders: any[];
  revenueToday: number;
  revenueWeek: number;
  revenueMonth: number;
}

export default function AdminDashboardClient() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    totalPrintingOrders: 0,
    lowStock: 0,
    outOfStock: 0,
    recentOrders: [],
    recentPrintingOrders: [],
    revenueToday: 0,
    revenueWeek: 0,
    revenueMonth: 0
  });

  const router = useRouter();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch products count and stock status
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('*');

      if (productsError) throw productsError;

      // Fetch orders
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      // Fetch printing orders
      const { data: printingOrders, error: printingError } = await supabase
        .from('printing_orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (printingError) throw printingError;

      // Calculate stats
      const totalProducts = products?.length || 0;
      const lowStock = products?.filter(p => p.stock <= 5 && p.stock > 0).length || 0;
      const outOfStock = products?.filter(p => p.stock === 0).length || 0;

      const totalOrders = orders?.length || 0;
      const totalPrintingOrders = printingOrders?.length || 0;

      // Calculate revenue
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);

      const revenueToday = orders?.filter(o => new Date(o.created_at) >= today)
        .reduce((sum, o) => sum + (o.total_price || 0), 0) || 0;

      const revenueWeek = orders?.filter(o => new Date(o.created_at) >= weekAgo)
        .reduce((sum, o) => sum + (o.total_price || 0), 0) || 0;

      const revenueMonth = orders?.filter(o => new Date(o.created_at) >= monthAgo)
        .reduce((sum, o) => sum + (o.total_price || 0), 0) || 0;

      setStats({
        totalProducts,
        totalOrders,
        totalPrintingOrders,
        lowStock,
        outOfStock,
        recentOrders: orders?.slice(0, 5) || [],
        recentPrintingOrders: printingOrders?.slice(0, 5) || [],
        revenueToday,
        revenueWeek,
        revenueMonth
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      router.push('/admin/login')
      router.refresh()
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  // Format currency
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0
    }).format(price);
  };

  // Calculate printing order price
  const calculatePrintingPrice = (order: any) => {
    const pricePerPage = order.color === 'color' ? 50 : 20;
    return pricePerPage * (order.quantity || 1);
  };

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'delivered':
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <>
      {/* Logout Button */}
      <div className="fixed top-4 right-4 z-50">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-lg"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>

      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Dashboard</h1>
              <p className="text-gray-600 mt-2 text-lg">Welcome back! Here's what's happening today.</p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
            
            {/* Total Products */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-white/20 hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  +{stats.totalProducts}
                </span>
              </div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Products</p>
              <p className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">{stats.totalProducts}</p>
              <div className="mt-4 flex items-center text-xs">
                <span className="text-orange-600 font-medium mr-2">{stats.lowStock} low stock</span>
                <span className="text-gray-300 mx-2">•</span>
                <span className="text-red-600 font-medium">{stats.outOfStock} out</span>
              </div>
            </div>

            {/* Total Orders */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-white/20 hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                  <ShoppingCart className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  All time
                </span>
              </div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Orders</p>
              <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{stats.totalOrders}</p>
              <Link href="/admin/orders" className="mt-4 text-xs text-blue-600 hover:text-blue-800 font-medium inline-block">
                View all orders →
              </Link>
            </div>

            {/* Printing Orders */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-white/20 hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <Printer className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  {stats.totalPrintingOrders} total
                </span>
              </div>
              <p className="text-sm font-medium text-gray-600 mb-1">Printing Orders</p>
              <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">{stats.totalPrintingOrders}</p>
              <Link href="/admin/printing-orders" className="mt-4 text-xs text-blue-600 hover:text-blue-800 font-medium inline-block">
                Manage printing →
              </Link>
            </div>

            {/* Revenue */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-white/20 hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  This month
                </span>
              </div>
              <p className="text-sm font-medium text-gray-600 mb-1">Revenue</p>
              <p className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">{formatPrice(stats.revenueMonth)}</p>
              <div className="mt-4 flex items-center text-xs">
                <span className="text-gray-600">Today: </span>
                <span className="font-medium text-gray-900 ml-1">{formatPrice(stats.revenueToday)}</span>
                <span className="text-gray-300 mx-2">•</span>
                <span className="text-gray-600">Week: </span>
                <span className="font-medium text-gray-900 ml-1">{formatPrice(stats.revenueWeek)}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 mb-8 border border-white/20">
            <h2 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Link href="/admin/products/new" className="flex flex-col items-center p-4 bg-white/50 backdrop-blur-sm rounded-xl hover:bg-white/70 transition-all duration-200 hover:scale-105 border border-white/20">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center mb-2">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm font-medium text-gray-900">Add Product</span>
              </Link>
              <Link href="/admin/orders" className="flex flex-col items-center p-4 bg-white/50 backdrop-blur-sm rounded-xl hover:bg-white/70 transition-all duration-200 hover:scale-105 border border-white/20">
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mb-2">
                  <ShoppingCart className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm font-medium text-gray-900">View Orders</span>
              </Link>
              <Link href="/admin/printing-orders" className="flex flex-col items-center p-4 bg-white/50 backdrop-blur-sm rounded-xl hover:bg-white/70 transition-all duration-200 hover:scale-105 border border-white/20">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mb-2">
                  <Printer className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm font-medium text-gray-900">Printing Orders</span>
              </Link>
              <Link href="/admin/products" className="flex flex-col items-center p-4 bg-white/50 backdrop-blur-sm rounded-xl hover:bg-white/70 transition-all duration-200 hover:scale-105 border border-white/20">
                <div className="w-10 h-10 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mb-2">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm font-medium text-gray-900">Manage Stock</span>
              </Link>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Recent Product Orders */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-white/20">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Recent Orders</h2>
                <Link href="/admin/orders" className="text-sm text-blue-600 hover:text-blue-800">
                  View all
                </Link>
              </div>
              
              {stats.recentOrders.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mb-4">
                    <ShoppingCart className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-lg font-medium">No orders yet</p>
                  <p className="text-gray-400 text-sm mt-1">Orders will appear here</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {stats.recentOrders.map((order) => (
                    <div key={order.id} className="px-6 py-4 hover:bg-gradient-to-r hover:from-indigo-25 hover:to-purple-25 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-gray-900">Order #{order.id.slice(0, 8)}</p>
                          <p className="text-sm text-gray-600">{formatDate(order.created_at)}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                          {order.status || 'Pending'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600">
                          {order.items?.length || 0} items
                        </p>
                        <p className="font-semibold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{formatPrice(order.total_price || 0)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Printing Orders */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-white/20">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Recent Printing Orders</h2>
                <Link href="/admin/printing-orders" className="text-sm text-blue-600 hover:text-blue-800">
                  View all
                </Link>
              </div>
              
              {stats.recentPrintingOrders.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mb-4">
                    <Printer className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-lg font-medium">No printing orders yet</p>
                  <p className="text-gray-400 text-sm mt-1">Printing orders will appear here</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {stats.recentPrintingOrders.map((order) => (
                    <div key={order.id} className="px-6 py-4 hover:bg-gradient-to-r hover:from-indigo-25 hover:to-purple-25 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-gray-900">Print #{order.id.slice(0, 8)}</p>
                          <p className="text-sm text-gray-600">{formatDate(order.created_at)}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                          {order.status || 'Pending'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600">
                          {order.document_name || 'Untitled'}
                        </p>
                        <p className="font-semibold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{formatPrice(order.total_price || calculatePrintingPrice(order))}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Low Stock Alert */}
          {stats.lowStock > 0 && (
            <div className="mt-8 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-6 shadow-lg">
              <div className="flex items-start">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-100 to-amber-100 rounded-2xl flex items-center justify-center mr-4 flex-shrink-0">
                  <AlertCircle className="w-6 h-6 text-orange-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-orange-800 mb-1">
                    Low Stock Alert
                  </h3>
                  <p className="text-sm text-orange-700 mb-4">
                    You have {stats.lowStock} products with low stock (≤5 units) and {stats.outOfStock} products out of stock.
                  </p>
                  <Link href="/admin/products">
                    <Button className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white text-sm shadow-lg">
                      Restock Now
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}