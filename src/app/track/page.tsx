'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { 
  Search,
  Package,
  Printer,
  Phone,
  User,
  Calendar,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  AlertCircle,
  ShoppingBag,
  FileText,
  ArrowLeft
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Button from '@/components/Button';

interface ProductOrder {
  id: string;
  customer_name: string;
  phone: string;
  items: any[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  payment_method: string;
  created_at: string;
  address: string;
}

interface PrintingOrder {
  id: string;
  customer_name: string;
  phone: string;
  file_url: string | null;
  paper_size: string;
  color: string;
  quantity: number;
  total_price: number;
  status: 'Pending' | 'Printed' | 'Cancelled';
  created_at: string;
}

export default function TrackOrdersPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [productOrders, setProductOrders] = useState<ProductOrder[]>([]);
  const [printingOrders, setPrintingOrders] = useState<PrintingOrder[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!phoneNumber || phoneNumber.length !== 11) {
      setError('Please enter a valid 11-digit Pakistani phone number');
      return;
    }

    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      // Fetch product orders
      const { data: products, error: productError } = await supabase
        .from('orders')
        .select('*')
        .eq('phone', phoneNumber)
        .order('created_at', { ascending: false });

      if (productError) throw productError;

      // Fetch printing orders
      const { data: printing, error: printingError } = await supabase
        .from('printing_orders')
        .select('*')
        .eq('phone', phoneNumber)
        .order('created_at', { ascending: false });

      if (printingError) throw printingError;

      setProductOrders(products || []);
      setPrintingOrders(printing || []);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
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

  // Calculate printing order price
  const calculatePrintingPrice = (order: PrintingOrder) => {
    const pricePerPage = order.color === 'color' ? 50 : 20;
    return pricePerPage * (order.quantity || 1);
  };

  // Get status color for product orders
  const getProductStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'shipped':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'processing':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get status color for printing orders
  const getPrintingStatusColor = (status: string) => {
    switch (status) {
      case 'Printed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
      case 'Printed':
        return <CheckCircle className="w-4 h-4" />;
      case 'shipped':
        return <Truck className="w-4 h-4" />;
      case 'processing':
      case 'Pending':
        return <Clock className="w-4 h-4" />;
      case 'cancelled':
      case 'Cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <>
      <Header />
      
      <main className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          
          {/* Header */}
          <div className="mb-8 text-center">
            <Link 
              href="/"
              className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              Track Your Orders
            </h1>
            <p className="text-gray-600 text-lg">
              Enter your phone number to view all your orders
            </p>
          </div>

          {/* Search Form */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-200">
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 11))}
                    placeholder="03XX-XXXXXXX"
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-lg text-gray-900"
                    maxLength={11}
                  />
                </div>
                {error && (
                  <p className="mt-2 text-sm text-red-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {error}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-medium"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                    Searching...
                  </span>
                ) : (
                  <span className="flex items-center justify-center">
                    <Search className="w-5 h-5 mr-2" />
                    Track Orders
                  </span>
                )}
              </Button>
            </form>
          </div>

          {/* Results */}
          {searched && !loading && (
            <div className="space-y-6">
              
              {/* Product Orders Section */}
              {productOrders.length > 0 && (
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Product Orders ({productOrders.length})
                    </h2>
                  </div>

                  <div className="space-y-4">
                    {productOrders.map((order) => (
                      <div key={order.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-gray-500">
                              #{order.id.slice(0, 8)}
                            </span>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center gap-1 ${getProductStatusColor(order.status)}`}>
                              {getStatusIcon(order.status)}
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Items:</span>{' '}
                                {order.items?.map((item: any) => `${item.name} x${item.quantity}`).join(', ')}
                              </p>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Total:</span>{' '}
                                <span className="font-bold text-green-600">{formatPrice(order.total)}</span>
                              </p>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Payment:</span>{' '}
                                {order.payment_method === 'cod' ? 'Cash on Delivery' : order.payment_method}
                              </p>
                            </div>
                            
                            <div>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Address:</span>
                              </p>
                              <p className="text-sm text-gray-900">{order.address}</p>
                              <p className="text-xs text-gray-500 mt-1">
                                {formatDate(order.created_at)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Printing Orders Section */}
              {printingOrders.length > 0 && (
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                      <Printer className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Printing Orders ({printingOrders.length})
                    </h2>
                  </div>

                  <div className="space-y-4">
                    {printingOrders.map((order) => (
                      <div key={order.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-gray-500">
                              #{order.id.slice(0, 8)}
                            </span>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center gap-1 ${getPrintingStatusColor(order.status)}`}>
                              {getStatusIcon(order.status)}
                              {order.status}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Document:</span>{' '}
                                {order.file_url ? 'File uploaded' : 'No file'}
                              </p>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Specs:</span>{' '}
                                {order.paper_size} • {order.color === 'color' ? 'Color' : 'Black & White'} • {order.quantity} copies
                              </p>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Total:</span>{' '}
                                <span className="font-bold text-purple-600">{formatPrice(order.total_price || calculatePrintingPrice(order))}</span>
                              </p>
                            </div>
                            
                            <div className="flex flex-col items-end justify-between">
                              <p className="text-xs text-gray-500">
                                {formatDate(order.created_at)}
                              </p>
                              {order.file_url && (
                                <a
                                  href={order.file_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-700 rounded-lg text-sm hover:bg-purple-200 mt-2"
                                >
                                  <FileText className="w-4 h-4 mr-1" />
                                  View File
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* No Orders Found */}
              {productOrders.length === 0 && printingOrders.length === 0 && (
                <div className="bg-white rounded-xl shadow-lg p-8 text-center border border-gray-200">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No Orders Found</h3>
                  <p className="text-gray-600 mb-6">
                    We couldn't find any orders associated with {phoneNumber}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link href="/products">
                      <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                        <ShoppingBag className="w-4 h-4 mr-2" />
                        Shop Products
                      </Button>
                    </Link>
                    <Link href="/printing">
                      <Button variant="outline" className="border-gray-300">
                        <Printer className="w-4 h-4 mr-2" />
                        Printing Service
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </>
  );
}