'use client';

import { useState, useEffect, use } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ShoppingCart, ArrowLeft, Check, AlertCircle } from 'lucide-react';
import Button from '@/components/Button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { supabase } from '@/lib/supabase';

interface Product {
  id: string
  name: string
  price: number
  category: string
  stock: number
  image_url: string
  description: string
}

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const productId = resolvedParams.id;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const { data: productData, error: productError } = await supabase
          .from('products')
          .select('*')
          .eq('id', productId)
          .single();

        if (productError || !productData) {
          setError('Product not found');
          return;
        }

        setProduct(productData);

        // Fetch related products
        const { data: relatedData } = await supabase
          .from('products')
          .select('*')
          .eq('category', productData.category)
          .neq('id', productData.id)
          .limit(4);

        setRelatedProducts(relatedData || []);
      } catch (err) {
        setError('Failed to load product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  const handleAddToCart = () => {
    if (!product || isAdding) return;

    setIsAdding(true);
    
    try {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      const existingItem = cart.find((item: any) => item.id === product.id);
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image_url: product.image_url,
          quantity: 1
        });
      }
      
      localStorage.setItem('cart', JSON.stringify(cart));
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (err) {
      console.error('Failed to add to cart:', err);
    } finally {
      setTimeout(() => setIsAdding(false), 1000);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-gray-50 py-6 sm:py-8">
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

  if (error || !product) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-gray-50 py-6 sm:py-8">
          <div className="container mx-auto px-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-red-700 mb-2">Product Not Found</h2>
              <p className="text-red-600 mb-4">{error || 'The product does not exist'}</p>
              <Link href="/products">
                <Button className="bg-red-600 hover:bg-red-700 text-white">
                  Back to Products
                </Button>
              </Link>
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
        <div className="container mx-auto px-4">
          <Link 
            href="/products" 
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to products
          </Link>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-4 sm:p-6 lg:p-8">
              <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-gray-400">No image available</span>
                  </div>
                )}
                
                {product.stock <= 5 && product.stock > 0 && (
                  <span className="absolute top-4 left-4 bg-orange-500 text-white text-sm px-3 py-1 rounded-full">
                    Only {product.stock} left in stock
                  </span>
                )}
                {product.stock === 0 && (
                  <span className="absolute top-4 left-4 bg-red-500 text-white text-sm px-3 py-1 rounded-full">
                    Out of stock
                  </span>
                )}
              </div>

              <div className="flex flex-col">
                <span className="text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full inline-block w-fit mb-4">
                  {product.category}
                </span>

                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                  {product.name}
                </h1>

                <div className="mb-6">
                  <span className="text-3xl sm:text-4xl font-bold text-gray-900">
                    PKR {product.price.toFixed(2)}
                  </span>
                  <span className="text-gray-500 ml-2">inclusive of all taxes</span>
                </div>

                <div className="flex items-center mb-6">
                  {product.stock > 0 ? (
                    <>
                      <Check className="w-5 h-5 text-green-500 mr-2" />
                      <span className="text-green-600">In stock</span>
                      {product.stock > 5 && (
                        <span className="text-gray-500 ml-2">({product.stock} available)</span>
                      )}
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                      <span className="text-red-600">Out of stock</span>
                    </>
                  )}
                </div>

                <div className="mb-8">
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">
                    Product Description
                  </h2>
                  <p className="text-gray-600 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                <div className="mt-auto">
                  <Button
                    disabled={product.stock === 0}
                    onClick={handleAddToCart}
                    className={`w-full sm:w-auto px-8 py-4 text-lg ${
                      product.stock === 0 
                        ? 'bg-gray-300 cursor-not-allowed' 
                        : isAdding
                          ? 'bg-green-600 hover:bg-green-700'
                          : 'bg-blue-600 hover:bg-blue-700'
                    } text-white rounded-lg`}
                  >
                    {isAdding ? (
                      <>
                        <Check className="w-5 h-5 inline mr-2" />
                        Added to Cart!
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-5 h-5 inline mr-2" />
                        {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                      </>
                    )}
                  </Button>
                  
                  {product.stock === 0 && (
                    <p className="text-sm text-gray-500 mt-3">
                      This item is currently out of stock. Check back later.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {relatedProducts && relatedProducts.length > 0 && (
            <div className="mt-12">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
                You may also like
              </h2>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {relatedProducts.map((related) => (
                  <Link 
                    key={related.id} 
                    href={`/products/${related.id}`}
                    className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-3"
                  >
                    <div className="relative aspect-square bg-gray-100 rounded-md mb-3">
                      {related.image_url ? (
                        <img
                          src={related.image_url}
                          alt={related.name}
                          className="w-full h-full object-cover rounded-md"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-gray-400 text-xs">No image</span>
                        </div>
                      )}
                    </div>
                    <h3 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2">
                      {related.name}
                    </h3>
                    <span className="text-lg font-bold text-gray-900">
                      PKR {related.price.toFixed(2)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}