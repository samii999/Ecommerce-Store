'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Printer, 
  Search, 
  FileText,
  Image as ImageIcon,
  File,
  CheckCircle,
  Trash2,
  Eye,
  Clock,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  XCircle,
  LogOut
} from 'lucide-react';
import Button from '@/components/Button';
import { useRealtimePrintingOrders } from '@/hooks/useRealtimePrintingOrders';

interface PrintingOrder {
  id: string;
  customer_name: string;
  phone: string;
  file_url: string;
  paper_size: string;
  color: string;
  quantity: number;
  notes?: string;
  status: string;
  created_at: string;
  total_price?: number;
}

interface AdminPrintingOrdersClientProps {
  initialOrders: PrintingOrder[];
}

export default function AdminPrintingOrdersClient({ initialOrders }: AdminPrintingOrdersClientProps) {
  const { orders, newOrderAlert } = useRealtimePrintingOrders(initialOrders);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState<PrintingOrder | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [updating, setUpdating] = useState(false);
  
  const router = useRouter();
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter options
  const statusOptions = ['All', 'Pending', 'Printed', 'Cancelled'];
  const dateOptions = ['All', 'Today', 'Yesterday', 'Last 7 days', 'This month'];

  // Logout handler
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      router.push('/admin/login');
      router.refresh();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const markAsPrinted = async (orderId: string) => {
    try {
      setUpdating(true);
      const { error } = await supabase
        .from('printing_orders')
        .update({ 
          status: 'Printed'
        })
        .eq('id', orderId);

      if (error) throw error;

      // Note: Real-time hook will handle the update automatically

    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const deleteOrder = async (orderId: string) => {
    try {
      setUpdating(true);
      
      // Optional: Delete file from storage first
      const order = orders.find(o => o.id === orderId);
      if (order?.file_url) {
        const fileName = order.file_url.split('/').pop();
        if (fileName) {
          await supabase.storage
            .from('uploads')
            .remove([fileName]);
        }
      }

      // Delete order from database
      const { error } = await supabase
        .from('printing_orders')
        .delete()
        .eq('id', orderId);

      if (error) throw error;

      // Note: Real-time hook will handle the update automatically
      setShowDeleteModal(false);
      setSelectedOrder(null);

    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete order');
    } finally {
      setUpdating(false);
    }
  };

  // Calculate price
  const calculatePrice = (order: PrintingOrder) => {
    const pricePerPage = order.color === 'color' ? 50 : 20;
    return pricePerPage * (order.quantity || 1);
  };

  // Filter orders
  const filteredOrders = orders.filter(order => {
    // Search filter
    const matchesSearch = searchQuery === '' || 
      order.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.phone?.includes(searchQuery);

    // Status filter
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;

    // Date filter
    let matchesDate = true;
    const orderDate = new Date(order.created_at);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (dateFilter === 'Today') {
      matchesDate = orderDate >= today;
    } else if (dateFilter === 'Yesterday') {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      matchesDate = orderDate >= yesterday && orderDate < today;
    } else if (dateFilter === 'Last 7 days') {
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      matchesDate = orderDate >= weekAgo;
    } else if (dateFilter === 'This month') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      matchesDate = orderDate >= firstDay;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Group orders by customer+phone+time (within 2 minutes) to show multi-file orders together
  const getGroupedOrders = () => {
    const groups: { [key: string]: PrintingOrder[] } = {};
    
    filteredOrders.forEach(order => {
      // Create a key based on customer, phone, and time (rounded to 2 minutes)
      const date = new Date(order.created_at);
      const timeKey = Math.floor(date.getTime() / 120000); // 2 minute window
      const groupKey = `${order.customer_name}_${order.phone}_${timeKey}`;
      
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(order);
    });
    
    // Flatten back to array with group info
    return filteredOrders.map(order => {
      const date = new Date(order.created_at);
      const timeKey = Math.floor(date.getTime() / 120000);
      const groupKey = `${order.customer_name}_${order.phone}_${timeKey}`;
      const group = groups[groupKey];
      
      return {
        ...order,
        groupSize: group.length,
        groupIndex: group.findIndex(o => o.id === order.id) + 1
      };
    });
  };

  const groupedOrders = getGroupedOrders();

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = groupedOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Stats
  const pendingCount = orders.filter(o => o.status === 'Pending').length;
  const printedCount = orders.filter(o => o.status === 'Printed').length;
  const todayCount = orders.filter(o => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(o.created_at) >= today;
  }).length;

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0
    }).format(price);
  };

  // Get file icon based on type
  const getFileIcon = () => {
    return <File className="w-5 h-5 text-gray-500" />;
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Printed':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get paper size label
  const getPaperSizeLabel = (size: string) => {
    switch (size) {
      case 'A4': return 'A4';
      case 'A3': return 'A3';
      case 'Letter': return 'Letter';
      case 'Legal': return 'Legal';
      default: return size;
    }
  };

  // Get color label
  const getColorLabel = (color: string) => {
    return color === 'color' ? 'Color' : 'B&W';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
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
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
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
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-700 mb-2">Error Loading Orders</h2>
            <p className="text-red-600 mb-4">{error}</p>
            <Button 
              onClick={() => window.location.reload()}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Try Again
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Printing Order Alert */}
      {newOrderAlert && (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top">
          <div className="bg-purple-500 text-white px-6 py-4 rounded-lg shadow-lg">
            <p className="font-bold text-lg">🖨️ New Printing Order!</p>
            <p className="text-sm">{newOrderAlert.customer}</p>
            <p className="text-lg font-bold">PKR {newOrderAlert.total}</p>
          </div>
        </div>
      )}

      {/* Connection Status */}
      <div className="fixed top-20 right-4 z-50">
        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Live
        </span>
      </div>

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
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Printing Orders</h1>
              <p className="text-gray-600 mt-1">Manage customer printing requests</p>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start">
              <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-sm p-4">
              <p className="text-sm text-gray-600 mb-1">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <p className="text-sm text-gray-600 mb-1">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <p className="text-sm text-gray-600 mb-1">Printed</p>
              <p className="text-2xl font-bold text-green-600">{printedCount}</p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <p className="text-sm text-gray-600 mb-1">Today</p>
              <p className="text-2xl font-bold text-blue-600">{todayCount}</p>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search customer or phone..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-gray-900 placeholder-gray-500"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-gray-900"
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All Status' : status}
                  </option>
                ))}
              </select>

              {/* Date Filter */}
              <select
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/50 backdrop-blur-sm text-gray-900"
              >
                {dateOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Desktop View - Table */}
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Specs</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                        <Printer className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                        <p>No printing orders found</p>
                      </td>
                    </tr>
                  ) : (
                    paginatedOrders.map((order: any) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-gray-900">{order.customer_name}</p>
                          {order.groupSize > 1 && (
                            <p className="text-xs text-blue-600">{order.groupSize} files</p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-900">{order.phone}</span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-gray-900">
                            File {order.groupIndex}: {order.quantity} {order.quantity > 1 ? 'copies' : 'copy'}
                          </p>
                          <p className="text-xs text-gray-500">{getPaperSizeLabel(order.paper_size)} • {getColorLabel(order.color)}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-900">{order.quantity}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm font-bold text-gray-900">
                            {formatPrice(order.total_price || calculatePrice(order))}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs text-gray-900">
                            {new Date(order.created_at).toLocaleDateString('en-PK')}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-2">
                            {order.file_url && (
                              <a
                                href={order.file_url}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 text-purple-600 hover:bg-purple-50 rounded-lg"
                                title="Download file"
                              >
                                <Download className="w-4 h-4" />
                              </a>
                            )}
                            <Link href={`/admin/printing-orders/${order.id}`}>
                              <button className="p-1 text-blue-600 hover:bg-blue-50 rounded-lg">
                                <Eye className="w-4 h-4" />
                              </button>
                            </Link>
                            {order.status === 'Pending' && (
                              <button
                                onClick={() => markAsPrinted(order.id)}
                                disabled={updating}
                                className="p-1 text-green-600 hover:bg-green-50 rounded-lg"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setSelectedOrder(order);
                                setShowDeleteModal(true);
                              }}
                              className="p-1 text-red-600 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
                <p className="text-sm text-gray-700">
                  Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredOrders.length)} of {filteredOrders.length} orders
                </p>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="p-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm text-gray-700">Page {currentPage} of {totalPages}</span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="p-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Delete Order</h3>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <XCircle className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                {selectedOrder.file_url ? (
                  <img 
                    src={selectedOrder.file_url} 
                    alt="File"
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <File className="w-6 h-6 text-gray-400" />
                )}
              </div>
              <div>
                <p className="font-medium text-gray-900">{selectedOrder.customer_name}</p>
                <p className="text-sm text-gray-500">{selectedOrder.phone}</p>
              </div>
            </div>
            
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this printing order? This action cannot be undone.
            </p>

            <div className="flex justify-end space-x-3">
              <Button
                onClick={() => setShowDeleteModal(false)}
                variant="outline"
              >
                Cancel
              </Button>
              <Button
                onClick={() => deleteOrder(selectedOrder.id)}
                disabled={updating}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {updating ? 'Deleting...' : 'Delete Order'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}