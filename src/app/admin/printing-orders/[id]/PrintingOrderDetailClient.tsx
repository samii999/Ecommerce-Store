'use client';

import { useState, useEffect } from 'react';
import React from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft,
  Printer,
  Download,
  CheckCircle,
  Trash2,
  File,
  User,
  Phone,
  Calendar,
  AlertCircle,
  XCircle,
  LogOut
} from 'lucide-react';
import Button from '@/components/Button';

interface PrintingOrder {
  id: string;
  customer_name: string;
  phone: string;
  file_url: string | null;
  paper_size: string;
  color: string;
  quantity: number;
  notes: string | null;
  status: string;
  created_at: string;
}

export default function PrintingOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const [order, setOrder] = useState<PrintingOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const router = useRouter();
  
  const resolvedParams = React.use(params);
  const orderId = resolvedParams.id;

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

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('printing_orders')
        .select('*')
        .eq('id', orderId)
        .single();

      if (error) throw error;
      if (!data) {
        router.push('/admin/printing-orders');
        return;
      }

      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order not found');
    } finally {
      setLoading(false);
    }
  };

  const markAsPrinted = async () => {
    if (!order) return;
    
    try {
      setUpdating(true);
      const { error } = await supabase
        .from('printing_orders')
        .update({ status: 'Printed' })
        .eq('id', order.id);

      if (error) throw error;
      
      setOrder({ ...order, status: 'Printed' });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const deleteOrder = async () => {
    if (!order) return;
    
    try {
      setUpdating(true);
      
      const { error } = await supabase
        .from('printing_orders')
        .delete()
        .eq('id', order.id);

      if (error) throw error;
      
      router.push('/admin/printing-orders');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete order');
    } finally {
      setUpdating(false);
    }
  };

  // Format helpers
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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

  // Calculate price based on order specifications
  const calculatePrice = (order: PrintingOrder) => {
    let pricePerPage = 0;
    
    // Base price by paper size (A4 only as per your requirement)
    switch (order.paper_size) {
      case 'A4':
        pricePerPage = order.color === 'color' ? 50 : 20;
        break;
      default:
        pricePerPage = 20;
    }
    
    return pricePerPage * order.quantity;
  };

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 2
    }).format(price);
  };

  const getFileName = (url: string | null) => {
    if (!url) return 'No file';
    return url.split('/').pop() || 'File';
  };

  const handleDownload = () => {
    if (order?.file_url) {
      window.open(order.file_url, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <main className="p-4 sm:p-6 lg:p-8">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <main className="p-4 sm:p-6 lg:p-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-700 mb-2">Order Not Found</h2>
            <p className="text-red-600 mb-4">{error || 'The printing order does not exist'}</p>
            <Link href="/admin/printing-orders">
              <Button className="bg-red-600 hover:bg-red-700 text-white">
                Back to Printing Orders
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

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
        <div className="max-w-5xl mx-auto">
          
          {/* Back Button */}
          <div className="mb-6">
            <Link
              href="/admin/printing-orders"
              className="inline-flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Printing Orders
            </Link>
          </div>

          {/* Header */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                    Printing Order
                  </h1>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                <p className="text-gray-600">
                  Order ID: <span className="font-mono">{order.id}</span>
                </p>
              </div>
              
              <div className="flex items-center space-x-3 w-full sm:w-auto">
                {order.status === 'Pending' && (
                  <Button
                    onClick={markAsPrinted}
                    disabled={updating}
                    className="bg-green-600 hover:bg-green-700 text-white flex-1 sm:flex-none"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {updating ? 'Updating...' : 'Mark as Printed'}
                  </Button>
                )}
                {order.file_url && (
                  <Button
                    onClick={handleDownload}
                    variant="outline"
                    className="flex-1 sm:flex-none"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                )}
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column - File Preview */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">File Preview</h2>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  {order.file_url ? (
                    order.file_url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                      <div className="relative aspect-video bg-white rounded-lg overflow-hidden border border-gray-200">
                        <img
                          src={order.file_url}
                          alt="Print file"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="aspect-video bg-white rounded-lg border border-gray-200 flex flex-col items-center justify-center p-8">
                        <File className="w-16 h-16 text-gray-400 mb-4" />
                        <p className="text-gray-900 font-medium mb-2">{getFileName(order.file_url)}</p>
                        <p className="text-sm text-gray-500 mb-4">Preview not available</p>
                        <Button onClick={handleDownload} variant="outline">
                          <Download className="w-4 h-4 mr-2" />
                          Download File
                        </Button>
                      </div>
                    )
                  ) : (
                    <div className="aspect-video bg-white rounded-lg border border-gray-200 flex flex-col items-center justify-center p-8">
                      <File className="w-16 h-16 text-gray-400 mb-4" />
                      <p className="text-gray-500">No file uploaded</p>
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-1">File name</p>
                  <p className="text-sm font-medium text-gray-900">{getFileName(order.file_url)}</p>
                </div>
              </div>
            </div>

            {/* Right Column - Order Details */}
            <div className="space-y-6">
              
              {/* Customer Info */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h2>
                
                <div className="space-y-4">
                  <div className="flex items-start">
                    <User className="w-5 h-5 text-gray-400 mr-3 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="font-medium text-gray-900">{order.customer_name}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <Phone className="w-5 h-5 text-gray-400 mr-3 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium text-gray-900">{order.phone}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Print Specifications */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Print Specifications</h2>
                
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Paper Size</span>
                    <span className="text-sm font-medium text-gray-900">{order.paper_size || 'A4'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Color</span>
                    <span className="text-sm font-medium text-gray-900">
                      {order.color === 'color' ? 'Color' : 'Black & White'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Price per page</span>
                    <span className="text-sm font-medium text-gray-900">
                      {order.color === 'color' ? 'PKR 50' : 'PKR 20'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Quantity</span>
                    <span className="text-sm font-medium text-gray-900">{order.quantity || 0} copies</span>
                  </div>
                  
                  {/* Total Price */}
                  <div className="flex justify-between py-2 mt-2 border-t border-gray-200">
                    <span className="text-base font-semibold text-gray-900">Total Amount:</span>
                    <span className="text-xl font-bold text-indigo-600">
                      {formatPrice(calculatePrice(order))}
                    </span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {order.notes && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Notes</h2>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                    {order.notes}
                  </p>
                </div>
              )}

              {/* Timeline */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Timeline</h2>
                
                <div className="space-y-3">
                  <div className="flex items-start">
                    <Calendar className="w-5 h-5 text-gray-400 mr-3 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Order Placed</p>
                      <p className="text-sm font-medium text-gray-900">{formatDate(order.created_at)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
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
            
            <div className="flex items-center mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mr-3">
                {order.file_url ? (
                  <img 
                    src={order.file_url} 
                    alt=""
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <File className="w-6 h-6 text-gray-400" />
                )}
              </div>
              <div>
                <p className="font-medium text-gray-900">{order.customer_name}</p>
                <p className="text-sm text-gray-500">{order.phone}</p>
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
                onClick={deleteOrder}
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