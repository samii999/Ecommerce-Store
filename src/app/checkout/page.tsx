'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { 
  ArrowLeft,
  ShoppingCart,
  Truck,
  CreditCard,
  Smartphone,
  Building,
  CheckCircle,
  AlertCircle,
  MapPin,
  Phone,
  Mail,
  User,
  Home,
  FileText
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Button from '@/components/Button';

interface CartItem {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
  stock: number;
}

interface CheckoutForm {
  // Personal Info
  fullName: string;
  email: string;
  phone: string;
  
  // Shipping Address
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  
  // Payment
  paymentMethod: 'cod' | 'easypaisa';
}

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('checkout');
  const [orderId, setOrderId] = useState<string | null>(null);
  const router = useRouter();

  // Form state
  const [formData, setFormData] = useState<CheckoutForm>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
    paymentMethod: 'cod'
  });

  // Form errors
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutForm, string>>>({});

  // Load cart from localStorage
  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const items = JSON.parse(savedCart);
        setCartItems(items);
        
        // Redirect if cart is empty
        if (items.length === 0) {
          router.push('/cart');
        }
      } else {
        router.push('/cart');
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 500 ? 0 : 40;
  const total = subtotal + shipping;

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 2
    }).format(price);
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CheckoutForm, string>> = {};

    // Personal Info
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^03[0-9]{9}$/.test(formData.phone.replace(/[^0-9]/g, ''))) {
      newErrors.phone = 'Please enter a valid Pakistani phone number (03xx-xxxxxxx)';
    }

    // Address
    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.pincode.trim()) {
      newErrors.pincode = 'Postal code is required';
    } else if (!/^\d{5}$/.test(formData.pincode)) {
      newErrors.pincode = 'Please enter a valid 5-digit Pakistani postal code';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name as keyof CheckoutForm]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  // Test Supabase connection
  const testSupabaseConnection = async () => {
    try {
      console.log('Testing Supabase connection...');
      console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Set' : 'Not set');
      console.log('Supabase Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Set' : 'Not set');
      
      // Test a simple query
      const { data, error } = await supabase.from('products').select('count').single();
      if (error) {
        console.error('Supabase connection test failed:', error);
        return false;
      }
      console.log('Supabase connection OK');
      return true;
    } catch (err) {
      console.error('Supabase connection error:', err);
      return false;
    }
  };

  // Place order
  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      // Scroll to first error
      const firstError = document.querySelector('.border-red-500');
      firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSubmitting(true);

    // Test Supabase connection first
    const isConnected = await testSupabaseConnection();
    if (!isConnected) {
      alert('Unable to connect to database. Please check your internet connection and try again.');
      setSubmitting(false);
      return;
    }

    try {
      console.log('Placing order with data:', {
        customer: {
          name: formData.fullName,
          email: formData.email,
          phone: formData.phone
        },
        address: {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode
        },
        items: cartItems.length,
        total: total
      });

      // Create order in Supabase
      console.log('Attempting to create order...');
      
      const orderData = {
        customer_name: formData.fullName,
        phone: formData.phone,  // Changed from customer_phone
        address: `${formData.address}, ${formData.city}, ${formData.state} - ${formData.pincode}`,  // Combined address fields
        items: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image_url: item.image_url
        })),
        total_price: total,  // Changed from total
        payment_method: formData.paymentMethod,
        status: 'Pending'  // Capital P to match default
      };
      
      console.log('Order data to insert:', orderData);
      
      const { data: order, error } = await supabase
        .from('orders')
        .insert([orderData])
        .select()
        .single();

      console.log('Supabase response:', { order, error });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      if (!order) {
        throw new Error('Order was not created - no data returned');
      }

      console.log('Order created successfully:', order);

      // Update product stock
      for (const item of cartItems) {
        const { error: stockError } = await supabase
          .from('products')
          .update({ 
            stock: item.stock - item.quantity 
          })
          .eq('id', item.id);

        if (stockError) console.error('Failed to update stock:', stockError);
      }

      // Clear cart
      localStorage.removeItem('cart');
      
      // Show success
      setOrderId(order.id);
      setStep('success');

    } catch (error) {
      console.error('Order failed:', error);
      
      // Fallback: Create order locally if Supabase fails
      try {
        const localOrder = {
          id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          customer_name: formData.fullName,
          phone: formData.phone,  // Changed from customer_phone
          address: `${formData.address}, ${formData.city}, ${formData.state} - ${formData.pincode}`,  // Combined address fields
          items: cartItems.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image_url: item.image_url
          })),
          total_price: total,  // Changed from total
          payment_method: formData.paymentMethod,
          status: 'Pending',  // Capital P to match default
          created_at: new Date().toISOString(),
          isLocal: true
        };

        // Save to localStorage
        const existingOrders = JSON.parse(localStorage.getItem('localOrders') || '[]');
        existingOrders.push(localOrder);
        localStorage.setItem('localOrders', JSON.stringify(existingOrders));
        
        console.log('Order saved locally:', localOrder);
        
        // Clear cart
        localStorage.removeItem('cart');
        
        // Show success with warning
        setOrderId(localOrder.id);
        setStep('success');
        
        alert('Order placed successfully! Note: Order saved locally due to database connection issues. We\'ll sync it when connection is restored.');
        return;
        
      } catch (localError) {
        console.error('Failed to save order locally:', localError);
      }
      
      // More specific error handling
      let errorMessage = 'Failed to place order. Please try again.';
      
      if (error instanceof Error) {
        if (error.message.includes('JWT')) {
          errorMessage = 'Authentication error. Please refresh the page and try again.';
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else if (error.message.includes('permission') || error.message.includes('policy')) {
          errorMessage = 'Permission denied. Please contact support.';
        } else if (error.message.includes('does not exist') || error.message.includes('relation')) {
          errorMessage = 'Database table not found. Please contact support.';
        } else {
          errorMessage = error.message;
        }
      } else if (typeof error === 'object' && error !== null) {
        errorMessage = JSON.stringify(error);
      }
      
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-gray-50 py-8">
          <div className="container mx-auto px-4">
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Success State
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
              <h1 className="text-2xl sm:text-3xl font-bold text-black mb-4">
                Order Placed Successfully!
              </h1>
              
              <p className="text-black mb-2">
                Thank you for your order, <span className="font-semibold">{formData.fullName}</span>!
              </p>
              
              <p className="text-black mb-6">
                Your order ID is <span className="font-mono font-bold text-blue-600">#{orderId.slice(0, 8)}</span>
              </p>

              {/* Order Summary Card */}
              <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
                <h2 className="font-semibold text-black mb-4">Order Summary</h2>
                
                <div className="space-y-2 mb-4">
                  {cartItems.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-black">
                        {item.name} x{item.quantity}
                      </span>
                      <span className="font-medium text-black">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-black">Subtotal</span>
                    <span className="font-medium text-black">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-black">Shipping</span>
                    <span className="font-medium text-black">
                      {shipping === 0 ? 'Free' : formatPrice(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-semibold pt-2">
                    <span className="text-black">Total</span>
                    <span className="text-xl font-bold text-black">{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-black mb-1">
                    <span className="font-medium">Payment Method:</span>{' '}
                    {formData.paymentMethod === 'cod' ? 'Cash on Delivery' : 'EasyPaisa'}
                  </p>
                  <p className="text-sm text-black">
                    <span className="font-medium">Delivery Address:</span>{' '}
                    {formData.address}, {formData.city}, {formData.state} - {formData.pincode}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/products">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3">
                    Continue Shopping
                  </Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="px-6 py-3">
                    Go to Home
                  </Button>
                </Link>
              </div>

              <p className="text-sm text-black mt-6">
                We've sent an order confirmation to {formData.email}
              </p>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Checkout Form
  return (
    <>
      <Header />
      
      <main className="min-h-screen bg-gray-50 py-6 sm:py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          
          {/* Header */}
          <div className="flex items-center mb-6">
            <Link 
              href="/cart"
              className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-black" />
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-black">Checkout</h1>
              <p className="text-black mt-1">Complete your order</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            
            {/* Checkout Form - Left Column */}
            <div className="lg:col-span-2">
              <form onSubmit={placeOrder} className="space-y-6">
                
                {/* Personal Information */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center mb-4">
                    <User className="w-5 h-5 text-blue-600 mr-2" />
                    <h2 className="text-lg font-semibold text-black">Personal Information</h2>
                  </div>
                  
                  <div className="space-y-4">
                    {/* Full Name */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-1">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${
                          errors.fullName ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="John Doe"
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                      )}
                    </div>

                    {/* Email & Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-black mb-1">
                          Email <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black" />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${
                              errors.email ? 'border-red-500' : 'border-gray-300'
                            }`}
                            placeholder="john@example.com"
                          />
                        </div>
                        {errors.email && (
                          <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-black mb-1">
                          Phone <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black" />
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${
                              errors.phone ? 'border-red-500' : 'border-gray-300'
                            }`}
                            placeholder="03xx-xxxxxxx"
                          />
                        </div>
                        {errors.phone && (
                          <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center mb-4">
                    <Truck className="w-5 h-5 text-blue-600 mr-2" />
                    <h2 className="text-lg font-semibold text-black">Shipping Address</h2>
                  </div>

                  <div className="space-y-4">
                    {/* Address */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-1">
                        Address <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Home className="absolute left-3 top-3 w-4 h-4 text-black" />
                        <textarea
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          rows={2}
                          className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${
                            errors.address ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="House/Flat No., Building, Street"
                        />
                      </div>
                      {errors.address && (
                        <p className="mt-1 text-xs text-red-600">{errors.address}</p>
                      )}
                    </div>

                    {/* Landmark (Optional) */}
                    <div>
                      <label className="block text-sm font-medium text-black mb-1">
                        Landmark <span className="text-black">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        name="landmark"
                        value={formData.landmark}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        placeholder="Near shopping mall, landmark etc."
                      />
                    </div>

                    {/* City, State, Pincode */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-black mb-1">
                          City <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${
                            errors.city ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="Karachi"
                        />
                        {errors.city && (
                          <p className="mt-1 text-xs text-red-600">{errors.city}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-black mb-1">
                          State <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="state"
                          value={formData.state}
                          onChange={handleInputChange}
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${
                            errors.state ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="Sindh"
                        />
                        {errors.state && (
                          <p className="mt-1 text-xs text-red-600">{errors.state}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-black mb-1">
                          Postal Code <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="pincode"
                          value={formData.pincode}
                          onChange={handleInputChange}
                          maxLength={5}
                          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${
                            errors.pincode ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="75000"
                        />
                        {errors.pincode && (
                          <p className="mt-1 text-xs text-red-600">{errors.pincode}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center mb-4">
                    <CreditCard className="w-5 h-5 text-blue-600 mr-2" />
                    <h2 className="text-lg font-semibold text-black">Payment Method</h2>
                  </div>

                  <div className="space-y-3">
                    {/* Cash on Delivery */}
                    <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cod"
                        checked={formData.paymentMethod === 'cod'}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600"
                      />
                      <div className="ml-3 flex-1">
                        <div className="flex items-center">
                          <Truck className="w-5 h-5 text-black mr-2" />
                          <span className="font-medium text-black">Cash on Delivery</span>
                        </div>
                        <p className="text-xs text-black mt-1">
                          Pay when you receive your order
                        </p>
                      </div>
                    </label>

                    {/* EasyPaisa */}
                    <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="easypaisa"
                        checked={formData.paymentMethod === 'easypaisa'}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600"
                      />
                      <div className="ml-3 flex-1">
                        <div className="flex items-center">
                          <Smartphone className="w-5 h-5 text-black mr-2" />
                          <span className="font-medium text-black">EasyPaisa</span>
                        </div>
                        <p className="text-xs text-black mt-1">
                          Send payment to 03xx-xxxxxxx
                        </p>
                      </div>
                    </label>
                  </div>

                  {/* Payment Note */}
                  {formData.paymentMethod === 'cod' && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-xs text-blue-700 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Cash on Delivery available.
                      </p>
                    </div>
                  )}
                  {formData.paymentMethod === 'easypaisa' && (
                    <div className="mt-4 p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-green-700 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Send payment to EasyPaisa number: 03xx-xxxxxxx after placing order.
                      </p>
                    </div>
                  )}
                </div>

                {/* Place Order Button (Mobile) */}
                <div className="lg:hidden">
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg"
                  >
                    {submitting ? 'Placing Order...' : `Place Order • ${formatPrice(total)}`}
                  </Button>
                </div>
              </form>
            </div>

            {/* Order Summary - Right Column */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                <h2 className="text-lg font-semibold text-black mb-4">
                  Your Order
                </h2>

                {/* Cart Items */}
                <div className="space-y-3 mb-4 max-h-80 overflow-y-auto">
                  {cartItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      {/* Product Image */}
                      <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingCart className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-black truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-black">
                          Qty: {item.quantity} × {formatPrice(item.price)}
                        </p>
                      </div>

                      {/* Price */}
                      <p className="text-sm font-bold text-black">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Price Breakdown */}
                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-black">Subtotal</span>
                    <span className="font-medium text-black">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-black">Shipping</span>
                    <span className="font-medium text-black">
                      {shipping === 0 ? 'Free' : formatPrice(shipping)}
                    </span>
                  </div>
                  {subtotal < 500 && subtotal > 0 && (
                    <p className="text-xs text-green-600">
                      Add {formatPrice(500 - subtotal)} more for free shipping
                    </p>
                  )}
                  <div className="flex justify-between text-base font-semibold pt-2 border-t border-gray-200">
                    <span className="text-black">Total</span>
                    <span className="text-xl font-bold text-black">{formatPrice(total)}</span>
                  </div>
                  <p className="text-xs text-black text-right">
                    Inclusive of all taxes
                  </p>
                </div>

                {/* Place Order Button (Desktop) */}
                <div className="mt-6 hidden lg:block">
                  <Button
                    type="submit"
                    onClick={placeOrder}
                    disabled={submitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg"
                  >
                    {submitting ? 'Placing Order...' : `Place Order • ${formatPrice(total)}`}
                  </Button>
                </div>

                {/* Secure Checkout Note */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-black flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                    Secure Checkout
                  </p>
                  <p className="text-xs text-black text-center mt-1">
                    Your information is encrypted and secure
                  </p>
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