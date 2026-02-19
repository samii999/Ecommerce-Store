'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowLeft,
  AlertCircle,
  ShoppingBag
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

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Load cart from localStorage
  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
    } finally {
      setLoading(false);
    }
  };

  // Save cart to localStorage
  const saveCart = (items: CartItem[]) => {
    localStorage.setItem('cart', JSON.stringify(items));
    setCartItems(items);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  // Update quantity
  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    const item = cartItems.find(item => item.id === id);
    if (item && newQuantity > item.stock) {
      alert(`Only ${item.stock} items available in stock`);
      return;
    }

    const updatedCart = cartItems.map(item =>
      item.id === id ? { ...item, quantity: newQuantity } : item
    );
    saveCart(updatedCart);
  };

  // Remove item from cart
  const removeItem = (id: string) => {
    const updatedCart = cartItems.filter(item => item.id !== id);
    saveCart(updatedCart);
  };

  // Clear entire cart
  const clearCart = () => {
    if (confirm('Are you sure you want to clear your cart?')) {
      localStorage.removeItem('cart');
      setCartItems([]);
      window.dispatchEvent(new Event('cartUpdated'));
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

  if (loading) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-gray-50 py-8">
          <div className="container mx-auto px-4">
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      
      <main className="min-h-screen bg-gray-50 py-6 sm:py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Link 
                href="/products"
                className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-black" />
              </Link>
              <h1 className="text-2xl sm:text-3xl font-bold text-black">Shopping Cart</h1>
            </div>
            
            {cartItems.length > 0 && (
              <button
                onClick={clearCart}
                className="text-sm text-red-600 hover:text-red-800 flex items-center font-medium"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Clear Cart
              </button>
            )}
          </div>

          {cartItems.length === 0 ? (
            /* Empty Cart */
            <div className="bg-white rounded-xl shadow-sm p-8 sm:p-12 text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShoppingCart className="w-12 h-12 text-black" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-black mb-3">
                Your cart is empty
              </h2>
              <p className="text-black mb-8 max-w-md mx-auto">
                Looks like you haven't added any products to your cart yet.
                Browse our collection and find something you like!
              </p>
              <Link href="/products">
                <Button className="bg-black hover:bg-gray-900 text-white px-8 py-3 text-lg">
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Continue Shopping
                </Button>
              </Link>
            </div>
          ) : (
            /* Cart with Items */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
              
              {/* Cart Items - Left Column */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  
                  {/* Cart Items List */}
                  <div className="divide-y divide-gray-200">
                    {cartItems.map((item) => (
                      <div key={item.id} className="p-4 sm:p-6">
                        <div className="flex flex-col sm:flex-row gap-4">
                          
                          {/* Product Image */}
                          <Link 
                            href={`/products/${item.id}`}
                            className="block w-full sm:w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0"
                          >
                            {item.image_url ? (
                              <img
                                src={item.image_url}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ShoppingCart className="w-8 h-8 text-black" />
                              </div>
                            )}
                          </Link>

                          {/* Product Details */}
                          <div className="flex-1">
                            <div className="flex flex-col sm:flex-row justify-between gap-2">
                              <div>
                                <Link 
                                  href={`/products/${item.id}`}
                                  className="text-base sm:text-lg font-medium text-black hover:text-blue-600"
                                >
                                  {item.name}
                                </Link>
                                <p className="text-sm text-black mt-1">
                                  Stock: {item.stock} available
                                </p>
                              </div>
                              <p className="text-lg sm:text-xl font-bold text-black">
                                {formatPrice(item.price * item.quantity)}
                              </p>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between mt-4">
                              
                              {/* Quantity Controls */}
                              <div className="flex items-center border border-gray-300 rounded-lg">
                                <button
                                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                  disabled={item.quantity <= 1}
                                  className="p-2 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-black"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <span className="w-12 text-center font-medium text-black">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                  disabled={item.quantity >= item.stock}
                                  className="p-2 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-black"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Remove Button */}
                              <button
                                onClick={() => removeItem(item.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Low Stock Warning */}
                            {item.quantity >= item.stock && (
                              <p className="text-xs text-red-600 mt-2 flex items-center font-medium">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                Max quantity reached
                              </p>
                            )}
                            {item.stock <= 5 && item.stock > 0 && item.quantity < item.stock && (
                              <p className="text-xs text-orange-600 mt-2 font-medium">
                                Only {item.stock - item.quantity} more available
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Order Summary - Right Column */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                  <h2 className="text-lg font-semibold text-black mb-4">
                    Order Summary
                  </h2>
                  
                  <div className="space-y-3 mb-4">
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
                      <div className="text-xs text-black">
                        Add {formatPrice(500 - subtotal)} more for free shipping
                      </div>
                    )}
                    <div className="border-t border-gray-200 pt-3 mt-3">
                      <div className="flex justify-between">
                        <span className="text-base font-semibold text-black">Total</span>
                        <span className="text-xl font-bold text-black">{formatPrice(total)}</span>
                      </div>
                      <p className="text-xs text-black mt-1">
                        Inclusive of all taxes
                      </p>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <Link href="/checkout">
                    <Button 
                      className="w-full bg-black hover:bg-gray-900 text-white py-3 text-lg"
                    >
                      Proceed to Checkout
                    </Button>
                  </Link>

                  {/* Continue Shopping */}
                  <div className="mt-4 text-center">
                    <Link 
                      href="/products"
                      className="text-sm text-black hover:text-blue-600 font-medium"
                    >
                      Continue Shopping
                    </Link>
                  </div>

                  {/* Accepted Payments */}
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <p className="text-xs text-black text-center font-medium">
                      We accept:
                    </p>
                    <div className="flex justify-center space-x-4 mt-2">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded text-black font-medium">COD</span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded text-black font-medium">EasyPaisa</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </>
  );
}