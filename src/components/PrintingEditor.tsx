'use client';

import { useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Upload,
  FileText,
  Image as ImageIcon,
  X,
  AlertCircle,
  CheckCircle,
  Printer,
  Info,
  Plus,
  Trash2
} from 'lucide-react';
import Button from './Button';

interface PrintingEditorProps {
  onSubmit?: (orderData: any) => void;
  className?: string;
}

interface PrintItem {
  id: string;
  file: File | null;
  previewUrl: string | null;
  paperSize: 'A4' | 'A3' | 'Letter' | 'Legal';
  color: 'black_white' | 'color';
  quantity: number;
  notes: string;
  fileError: string | null;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 5;
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png'
];

export default function PrintingEditor({ onSubmit, className = '' }: PrintingEditorProps) {
  const [printItems, setPrintItems] = useState<PrintItem[]>([
    { id: '1', file: null, previewUrl: null, paperSize: 'A4', color: 'black_white', quantity: 1, notes: '', fileError: null }
  ]);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  // Price calculation per item
  const getPricePerPage = (color: 'black_white' | 'color') => {
    if (color === 'color') return 50;
    return 20;
  };

  const getItemTotal = (item: PrintItem) => {
    if (!item.file) return 0;
    return getPricePerPage(item.color) * item.quantity;
  };

  const grandTotal = printItems.reduce((sum, item) => sum + getItemTotal(item), 0);

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0
    }).format(price);
  };

  // Validate phone number (Pakistan format)
  const validatePhone = (phone: string): boolean => {
    return /^03\d{9}$/.test(phone);
  };

  // Add new file item
  const addFileItem = () => {
    if (printItems.length >= MAX_FILES) return;
    const newId = String(printItems.length + 1);
    setPrintItems(prev => [...prev, {
      id: newId,
      file: null,
      previewUrl: null,
      paperSize: 'A4',
      color: 'black_white',
      quantity: 1,
      notes: '',
      fileError: null
    }]);
  };

  // Remove file item
  const removeFileItem = (id: string) => {
    setPrintItems(prev => prev.filter(item => item.id !== id));
  };

  // Update item field
  const updateItem = (id: string, field: keyof PrintItem, value: any) => {
    setPrintItems(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  // Handle file selection for specific item
  const handleFileSelect = (itemId: string, selectedFile: File | null) => {
    updateItem(itemId, 'fileError', null);

    if (!selectedFile) return;

    // Validate file size
    if (selectedFile.size > MAX_FILE_SIZE) {
      updateItem(itemId, 'fileError', 'File size must be less than 10MB');
      return;
    }

    // Validate file type
    if (!ALLOWED_FILE_TYPES.includes(selectedFile.type) && !selectedFile.type.startsWith('image/')) {
      updateItem(itemId, 'fileError', 'Only PDF and JPEG/PNG images are allowed');
      return;
    }

    updateItem(itemId, 'file', selectedFile);
    
    // Create preview URL for images
    if (selectedFile.type.startsWith('image/')) {
      const url = URL.createObjectURL(selectedFile);
      updateItem(itemId, 'previewUrl', url);
    } else {
      updateItem(itemId, 'previewUrl', null);
    }
  };

  // Remove file from item
  const removeFile = (itemId: string) => {
    const item = printItems.find(i => i.id === itemId);
    if (item?.previewUrl) {
      URL.revokeObjectURL(item.previewUrl);
    }
    updateItem(itemId, 'file', null);
    updateItem(itemId, 'previewUrl', null);
    updateItem(itemId, 'fileError', null);
    if (fileInputRefs.current[itemId]) {
      fileInputRefs.current[itemId]!.value = '';
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    let isValid = true;

    if (!customerName.trim()) {
      setNameError('Name is required');
      isValid = false;
    } else {
      setNameError(null);
    }

    if (!phone.trim()) {
      setPhoneError('Phone number is required');
      isValid = false;
    } else if (!validatePhone(phone)) {
      setPhoneError('Enter a valid Pakistani phone number (e.g., 03001234567)');
      isValid = false;
    } else {
      setPhoneError(null);
    }

    const hasAtLeastOneFile = printItems.some(item => item.file !== null);
    if (!hasAtLeastOneFile) {
      updateItem('1', 'fileError', 'Please upload at least one file to print');
      isValid = false;
    }

    return isValid;
  };

  // Upload single file to Supabase
  const uploadFile = async (file: File): Promise<string | null> => {
    try {
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      const fileExtension = file.name.split('.').pop();
      const fileName = `printing/${timestamp}_${randomString}.${fileExtension}`;

      const { data, error } = await supabase.storage
        .from('uploads')
        .upload(fileName, file);

      if (error) {
        console.error('Upload error details:', error);
        return null;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('uploads')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Upload exception:', error);
      return null;
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      const firstError = document.querySelector('.border-red-500');
      firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const itemsWithFiles = printItems.filter(item => item.file !== null);
    if (itemsWithFiles.length === 0) {
      setError('Please upload at least one file');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Upload all files and create orders
      const orderResults = [];
      
      for (const item of itemsWithFiles) {
        if (!item.file) continue;
        
        const fileUrl = await uploadFile(item.file);
        
        if (!fileUrl) {
          throw new Error(`Failed to upload file: ${item.file.name}`);
        }
        
        const orderData = {
          customer_name: customerName,
          phone: phone,
          file_url: fileUrl,
          paper_size: item.paperSize,
          color: item.color,
          quantity: item.quantity,
          notes: item.notes || null,
          total_price: getItemTotal(item),
          status: 'Pending'
        };
        
        const { data, error: dbError } = await supabase
          .from('printing_orders')
          .insert([orderData])
          .select()
          .single();
        
        if (dbError) {
          console.error('Database error:', dbError);
          if (dbError.message?.includes('row-level security policy')) {
            throw new Error('Permission denied: Please contact support to enable customer printing orders.');
          } else if (dbError.message?.includes('401') || dbError.message?.includes('Unauthorized')) {
            throw new Error('Authentication error: Please contact support to enable customer orders.');
          } else {
            throw new Error(dbError.message || 'Failed to save order');
          }
        }
        
        orderResults.push(data);
      }

      setSuccess(true);
      
      // Reset form
      setCustomerName('');
      setPhone('');
      setPrintItems([
        { id: '1', file: null, previewUrl: null, paperSize: 'A4', color: 'black_white', quantity: 1, notes: '', fileError: null }
      ]);
      
      // Hide success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);

    } catch (err) {
      console.error('=== ERROR ===', err);
      let errorMessage = 'Failed to place order';
      if (err instanceof Error) {
        errorMessage = err.message;
      } else if (err && typeof err === 'object') {
        errorMessage = (err as any).message || JSON.stringify(err);
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Get file icon
  const getFileIcon = (file: File | null) => {
    if (!file) return null;
    if (file.type === 'application/pdf') {
      return <FileText className="w-8 h-8 text-red-500" />;
    }
    return <ImageIcon className="w-8 h-8 text-blue-500" />;
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm ${className}`}>
      
      {/* Success Message */}
      {success && (
        <div className="p-4 bg-green-50 border-b border-green-200">
          <div className="flex items-center text-green-700">
            <CheckCircle className="w-5 h-5 mr-2" />
            <p className="text-sm font-medium">
              Order placed successfully! We'll contact you soon.
            </p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border-b border-red-200">
          <div className="flex items-center text-red-700">
            <AlertCircle className="w-5 h-5 mr-2" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        
        {/* ========== SECTION 1: CUSTOMER INFO ========== */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Information</h3>
          
          <div className="space-y-4">
            {/* Name Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setNameError(null);
                }}
                className={`w-full px-4 py-2 border rounded-lg ${
                  nameError ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter your full name"
              />
              {nameError && (
                <p className="mt-1 text-xs text-red-600 flex items-center">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  {nameError}
                </p>
              )}
            </div>

            {/* Phone Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setPhoneError(null);
                }}
                className={`w-full px-4 py-2 border rounded-lg ${
                  phoneError ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="03001234567"
                maxLength={11}
              />
              {phoneError && (
                <p className="mt-1 text-xs text-red-600 flex items-center">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  {phoneError}
                </p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                We'll notify you when your order is ready
              </p>
            </div>
          </div>
        </div>

        {/* ========== SECTION 2: FILE UPLOADS (MULTIPLE) ========== */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Upload Files</h3>
            <span className="text-sm text-gray-500">
              {printItems.filter(i => i.file).length} of {MAX_FILES} files
            </span>
          </div>
          
          <div className="space-y-4">
            {printItems.map((item, index) => (
              <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-700">File #{index + 1}</h4>
                  {printItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFileItem(item.id)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* File Upload Area */}
                {!item.file ? (
                  <div 
                    onClick={() => fileInputRefs.current[item.id]?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 hover:bg-blue-50 cursor-pointer"
                  >
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-700 text-sm font-medium mb-1">
                      Click to upload file
                    </p>
                    <p className="text-xs text-gray-500">
                      PDF, JPEG, PNG (Max 10MB)
                    </p>
                    <input
                      ref={el => { fileInputRefs.current[item.id] = el; }}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                      onChange={(e) => handleFileSelect(item.id, e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-3 mb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mr-3 overflow-hidden">
                          {item.previewUrl ? (
                            <img 
                              src={item.previewUrl} 
                              alt="Preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            getFileIcon(item.file)
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{item.file.name}</p>
                          <p className="text-xs text-gray-500">{(item.file.size / 1024).toFixed(2)} KB</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(item.id)}
                        className="p-2 text-gray-500 hover:bg-gray-200 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* File Error */}
                {item.fileError && (
                  <div className="mt-2 p-2 bg-red-50 rounded-lg flex items-start">
                    <AlertCircle className="w-4 h-4 text-red-600 mr-2 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-red-600">{item.fileError}</p>
                  </div>
                )}

                {/* Print Settings for this file */}
                {item.file && (
                  <div className="mt-3 pt-3 border-t border-gray-200 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      {/* Paper Size */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Paper</label>
                        <select
                          value={item.paperSize}
                          onChange={(e) => updateItem(item.id, 'paperSize', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        >
                          <option value="A4">A4</option>
                          <option value="A3">A3</option>
                          <option value="Letter">Letter</option>
                          <option value="Legal">Legal</option>
                        </select>
                      </div>

                      {/* Quantity */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Copies</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                      </div>
                    </div>

                    {/* Color */}
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Color</label>
                      <div className="flex gap-3">
                        <label className="flex items-center text-sm">
                          <input
                            type="radio"
                            checked={item.color === 'black_white'}
                            onChange={() => updateItem(item.id, 'color', 'black_white')}
                            className="mr-2"
                          />
                          Black & White (Rs 20)
                        </label>
                        <label className="flex items-center text-sm">
                          <input
                            type="radio"
                            checked={item.color === 'color'}
                            onChange={() => updateItem(item.id, 'color', 'color')}
                            className="mr-2"
                          />
                          Color (Rs 50)
                        </label>
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Notes (Optional)</label>
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => updateItem(item.id, 'notes', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="Page range, special instructions..."
                      />
                    </div>

                    {/* Item Total */}
                    <div className="text-right">
                      <span className="text-sm font-medium text-indigo-600">
                        Subtotal: {formatPrice(getItemTotal(item))}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Add More Button */}
            {printItems.length < MAX_FILES && (
              <button
                type="button"
                onClick={addFileItem}
                className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-600 flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Another File ({MAX_FILES - printItems.length} remaining)
              </button>
            )}
          </div>
        </div>

        {/* ========== PRICE SUMMARY ========== */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-5 border border-blue-100">
          <div className="space-y-2 mb-3">
            {printItems.filter(i => i.file).map((item, idx) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-600">File {idx + 1}:</span>
                <span className="text-gray-900">{formatPrice(getItemTotal(item))}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-blue-200">
            <span className="text-base font-semibold text-gray-900">Total Amount:</span>
            <span className="text-2xl font-bold text-indigo-600">{formatPrice(grandTotal)}</span>
          </div>
        </div>

        {/* ========== SUBMIT BUTTON ========== */}
        <Button
          type="submit"
          disabled={loading || printItems.every(i => !i.file)}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 text-lg disabled:bg-gray-400"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
              Processing...
            </span>
          ) : (
            <span className="flex items-center justify-center">
              <Printer className="w-5 h-5 mr-2" />
              Place Order • {formatPrice(grandTotal)}
            </span>
          )}
        </Button>

        {/* Info Box */}
        <div className="bg-gray-50 rounded-lg p-4 text-xs text-gray-600">
          <div className="flex items-start">
            <Info className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-gray-700 mb-1">How it works:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Upload up to 5 files (PDF or images)</li>
                <li>Set print options for each file individually</li>
                <li>Place order and pick up from our shop</li>
                <li>Pay when you collect</li>
              </ol>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}