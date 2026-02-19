'use client';

import { useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Printer,
  Upload,
  FileText,
  Image as ImageIcon,
  X,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Info,
  HelpCircle,
  Plus,
  Minus,
  File,
  Download
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Button from '@/components/Button';

interface PrintingForm {
  customer_name: string;
  phone: string;
  paper_size: string;
  color: string;
  quantity: number;
  notes: string;
}

export default function PrintingPage() {
  const [step, setStep] = useState<'form' | 'upload' | 'success'>('form');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState<PrintingForm>({
    customer_name: '',
    phone: '',
    paper_size: 'A4',
    color: 'black_white',
    quantity: 1,
    notes: ''
  });
  
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof PrintingForm, string>>>({});
  const [fileError, setFileError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Price calculation
  const getPricePerPage = () => {
    let price = 0;
    
    // Base price by paper size
    switch (formData.paper_size) {
      case 'A4':
        price = 20;
        break;
      case 'A3':
        price = 40;
        break;
      case 'Letter':
        price = 20;
        break;
      case 'Legal':
        price = 30;
        break;
      default:
        price = 20;
    }
    
    // Color pricing
    if (formData.color === 'color') {
      price = 50; // Fixed PKR 50 for color
    }
    
    return price;
  };

  const pricePerPage = getPricePerPage();
  const subtotal = pricePerPage * formData.quantity;
  const total = subtotal; // No GST tax

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 2
    }).format(price);
  };

  // Validate phone
  const validatePhone = (phone: string) => {
    return /^03[0-9]{9}$/.test(phone);
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof PrintingForm, string>> = {};

    if (!formData.customer_name.trim()) {
      newErrors.customer_name = 'Name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Enter valid Pakistani phone number (03XX-XXXXXXX)';
    }

    if (formData.quantity < 1) {
      newErrors.quantity = 'Quantity must be at least 1';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name as keyof PrintingForm]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  // Handle quantity change
  const incrementQuantity = () => {
    setFormData(prev => ({ ...prev, quantity: prev.quantity + 1 }));
  };

  const decrementQuantity = () => {
    if (formData.quantity > 1) {
      setFormData(prev => ({ ...prev, quantity: prev.quantity - 1 }));
    }
  };

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    setFileError(null);

    if (!selectedFile) return;

    // Validate file size (max 10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setFileError('File size must be less than 10MB');
      return;
    }

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp'
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setFileError('Only PDF and image files (JPEG, PNG, GIF, WEBP) are allowed');
      return;
    }

    setFile(selectedFile);
    
    // Create preview URL
    const previewUrl = URL.createObjectURL(selectedFile);
    setFilePreview(previewUrl);
  };

  // Remove file
  const removeFile = () => {
    setFile(null);
    setFilePreview(null);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Upload file to Supabase Storage
  const uploadFile = async (): Promise<string | null> => {
    if (!file) return null;

    try {
      setUploading(true);
      
      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      const fileExtension = file.name.split('.').pop();
      const fileName = `printing/${timestamp}_${randomString}.${fileExtension}`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('uploads')
        .upload(fileName, file);

      if (error) throw error;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('uploads')
        .getPublicUrl(fileName);

      return publicUrl;

    } catch (error) {
      console.error('Upload error:', error);
      setFileError('Failed to upload file. Please try again.');
      return null;
    } finally {
      setUploading(false);
    }
  };

  // Submit printing order
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      const firstError = document.querySelector('.border-red-500');
      firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Validate file
    if (!file) {
      setFileError('Please upload a file to print');
      return;
    }

    setLoading(true);

    try {
      // Upload file first
      const fileUrl = await uploadFile();
      if (!fileUrl) {
        throw new Error('File upload failed');
      }

      // Create order in database
      const { data: order, error } = await supabase
        .from('printing_orders')
        .insert([
          {
            customer_name: formData.customer_name,
            phone: formData.phone,
            file_url: fileUrl,
            paper_size: formData.paper_size,
            color: formData.color,
            quantity: formData.quantity,
            notes: formData.notes || null,
            status: 'Pending',
            created_at: new Date().toISOString()
          }
        ])
        .select()
        .single();

      if (error) throw error;

      // Show success
      setOrderId(order.id);
      setStep('success');

      // Clear form
      setFormData({
        customer_name: '',
        phone: '',
        paper_size: 'A4',
        color: 'black_white',
        quantity: 1,
        notes: ''
      });
      removeFile();

    } catch (error) {
      console.error('Order failed:', error);
      alert('Failed to place printing order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setStep('form');
    setFormData({
      customer_name: '',
      phone: '',
      paper_size: 'A4',
      color: 'black_white',
      quantity: 1,
      notes: ''
    });
    removeFile();
    setOrderId(null);
  };

  // Success page
  if (step === 'success' && orderId) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-gray-50 py-6 sm:py-8">
          <div className="container mx-auto px-4 max-w-2xl">
            <div className="bg-white rounded-xl shadow-sm p-8 sm:p-12 text-center">
              
              {/* Success Icon */}
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>

              {/* Success Message */}
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                Printing Order Placed!
              </h1>
              
              <p className="text-gray-600 mb-2">
                Thank you, <span className="font-semibold">{formData.customer_name}</span>!
              </p>
              
              <p className="text-gray-600 mb-6">
                Your printing order ID is{' '}
                <span className="font-mono font-bold text-blue-600">#{orderId.slice(0, 8)}</span>
              </p>

              {/* Order Summary */}
              <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
                <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
                
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Document</span>
                    <span className="font-medium text-gray-900">{file?.name || 'Document'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Paper Size</span>
                    <span className="font-medium text-gray-900">{formData.paper_size}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Color</span>
                    <span className="font-medium text-gray-900">
                      {formData.color === 'color' ? 'Color' : 'Black & White'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Quantity</span>
                    <span className="font-medium text-gray-900">{formData.quantity} copies</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                    <span className="text-gray-600">Total</span>
                    <span className="text-lg font-bold text-gray-900">{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="font-medium">Status:</span>{' '}
                    <span className="text-yellow-600">Pending</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Estimated pickup:</span>{' '}
                    Today, {new Date(Date.now() + 2 * 60 * 60 * 1000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={resetForm}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3"
                >
                  <Printer className="w-4 h-4 mr-2" />
                  New Printing Order
                </Button>
                <Link href="/">
                  <Button variant="outline" className="px-6 py-3">
                    Go to Home
                  </Button>
                </Link>
              </div>

              <p className="text-sm text-gray-500 mt-6">
                We'll contact you on {formData.phone} when your order is ready
              </p>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Main printing form
  return (
    <>
      <Header />
      
      <main className="min-h-screen bg-gray-50 py-6 sm:py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          
          {/* Header */}
          <div className="flex items-center mb-6">
            <Link 
              href="/"
              className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Printing Service</h1>
              <p className="text-gray-600 mt-1">Upload and print your documents</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            
            {/* Form - Left Column */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Customer Information */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    1. Your Information
                  </h2>
                  
                  <div className="space-y-4">
                    {/* Full Name */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-1">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="customer_name"
                        value={formData.customer_name}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${
                          errors.customer_name ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Enter your full name"
                      />
                      {errors.customer_name && (
                        <p className="mt-1 text-xs text-red-600">{errors.customer_name}</p>
                      )}
                    </div>

                    {/* Phone Number */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-1">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${
                          errors.phone ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="03001234567"
                        maxLength={11}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                      )}
                      <p className="mt-1 text-xs text-gray-500">
                        We'll notify you when your order is ready
                      </p>
                    </div>
                  </div>
                </div>

                {/* File Upload */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    2. Upload File <span className="text-red-500">*</span>
                  </h2>
                  
                  {!file ? (
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
                    >
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-700 font-medium mb-2">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-sm text-gray-500 mb-4">
                        PDF, JPEG, PNG, GIF, WEBP (Max 10MB)
                      </p>
                      <Button type="button" variant="outline" className="mx-auto">
                        Choose File
                      </Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,application/pdf,image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mr-3">
                            {filePreview && file.type.startsWith('image/') ? (
                              <img 
                                src={filePreview} 
                                alt="Preview"
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <FileText className="w-6 h-6 text-blue-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{file.name}</p>
                            <p className="text-xs text-gray-500">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={removeFile}
                          className="p-2 text-gray-500 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {fileError && (
                    <div className="mt-3 p-3 bg-red-50 rounded-lg flex items-start">
                      <AlertCircle className="w-4 h-4 text-red-600 mr-2 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-red-600">{fileError}</p>
                    </div>
                  )}
                </div>

                {/* Print Settings */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    3. Print Settings
                  </h2>
                  
                  <div className="space-y-4">
                    {/* Paper Size */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-1">
                        Paper Size <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="paper_size"
                        value={formData.paper_size}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      >
                        <option value="A4">A4 (210mm × 297mm)</option>
                        <option value="A3">A3 (297mm × 420mm)</option>
                        <option value="Letter">Letter (216mm × 279mm)</option>
                        <option value="Legal">Legal (216mm × 356mm)</option>
                      </select>
                    </div>

                    {/* Color */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-1">
                        Color <span className="text-red-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-4">
                        <label className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-colors ${
                          formData.color === 'black_white' 
                            ? 'bg-blue-50 border-blue-500' 
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}>
                          <input
                            type="radio"
                            name="color"
                            value="black_white"
                            checked={formData.color === 'black_white'}
                            onChange={handleInputChange}
                            className="hidden"
                          />
                          <span className="text-sm font-medium text-black">
                            Black & White
                          </span>
                        </label>
                        <label className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-colors ${
                          formData.color === 'color' 
                            ? 'bg-blue-50 border-blue-500' 
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}>
                          <input
                            type="radio"
                            name="color"
                            value="color"
                            checked={formData.color === 'color'}
                            onChange={handleInputChange}
                            className="hidden"
                          />
                          <span className="text-sm font-medium text-black">
                            Color
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Quantity */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-1">
                        Quantity (Copies) <span className="text-red-500">*</span>
                      </label>
                      <div className="flex items-center">
                        <button
                          type="button"
                          onClick={decrementQuantity}
                          className="p-2 border border-gray-300 rounded-l-lg hover:bg-gray-50 text-black"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="number"
                          name="quantity"
                          value={formData.quantity}
                          onChange={handleInputChange}
                          min="1"
                          className="w-20 px-4 py-2 border-t border-b border-gray-300 text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        />
                        <button
                          type="button"
                          onClick={incrementQuantity}
                          className="p-2 border border-gray-300 rounded-r-lg hover:bg-gray-50 text-black"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      {errors.quantity && (
                        <p className="mt-1 text-xs text-red-600">{errors.quantity}</p>
                      )}
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-1">
                        Additional Notes <span className="text-gray-400">(Optional)</span>
                      </label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        placeholder="Any special instructions, page range, binding requirements, etc."
                      />
                    </div>
                  </div>
                </div>

                {/* Submit Button (Mobile) */}
                <div className="lg:hidden">
                  <Button
                    type="submit"
                    disabled={loading || uploading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg"
                  >
                    {uploading ? 'Uploading...' : loading ? 'Placing Order...' : `Place Order • ${formatPrice(total)}`}
                  </Button>
                </div>
              </form>
            </div>

            {/* Order Summary - Right Column */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                <div className="flex items-center mb-4">
                  <Printer className="w-5 h-5 text-blue-600 mr-2" />
                  <h2 className="text-lg font-semibold text-gray-900">Order Summary</h2>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Price per page</span>
                    <span className="font-medium text-gray-900">{formatPrice(pricePerPage)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Quantity</span>
                    <span className="font-medium text-gray-900">{formData.quantity} pages</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium text-gray-900">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold pt-2 border-t border-gray-200">
                    <span className="text-gray-900">Total</span>
                    <span className="text-xl font-bold text-gray-900">{formatPrice(total)}</span>
                  </div>
                  <p className="text-xs text-gray-500 text-right">
                    No additional taxes
                  </p>
                </div>

                {/* File Info */}
                {file && (
                  <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs font-medium text-gray-700 mb-1">Selected File</p>
                    <div className="flex items-center">
                      {file.type.startsWith('image/') ? (
                        <ImageIcon className="w-4 h-4 text-blue-600 mr-2" />
                      ) : (
                        <FileText className="w-4 h-4 text-red-600 mr-2" />
                      )}
                      <span className="text-xs text-gray-900 truncate">{file.name}</span>
                    </div>
                  </div>
                )}

                {/* Submit Button (Desktop) */}
                <Button
                  type="submit"
                  onClick={handleSubmit}
                  disabled={loading || uploading || !file}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg disabled:bg-gray-400"
                >
                  {uploading ? 'Uploading...' : loading ? 'Placing Order...' : `Place Order • ${formatPrice(total)}`}
                </Button>

                {/* Info Box */}
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-start">
                    <Info className="w-4 h-4 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-blue-700">
                      <p className="font-medium mb-1">How it works:</p>
                      <ul className="space-y-1 list-disc list-inside">
                        <li>Upload your file</li>
                        <li>Choose print settings</li>
                        <li>Place order</li>
                        <li>Pick up from shop</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Help Link */}
                <div className="mt-4 text-center">
                  <Link href="/help/printing" className="text-xs text-gray-500 hover:text-gray-700 flex items-center justify-center">
                    <HelpCircle className="w-3 h-3 mr-1" />
                    Need help with printing?
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </>
  );
}