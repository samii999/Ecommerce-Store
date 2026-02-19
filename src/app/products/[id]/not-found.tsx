import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Button from '@/components/Button';
import { AlertCircle } from 'lucide-react';

export default function ProductNotFound() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto text-center">
            <div className="bg-red-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-10 h-10 text-red-500" />
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
              Product Not Found
            </h1>
            
            <p className="text-gray-600 mb-8">
              Sorry, the product you're looking for doesn't exist or has been removed.
            </p>
            
            <Link href="/products">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3">
                Browse All Products
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}