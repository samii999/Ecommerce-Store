import Link from 'next/link';
import { 
  Smartphone, 
  Cable, 
  Battery, 
  Shield, 
  Headphones,
  Printer,
  ChevronRight,
  Star,
  Truck,
  ShieldCheck,
  Clock
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Button from '@/components/Button';
import ProductCard from '@/components/ProductCard';

// Types
interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  image_url: string | null;
  description: string;
}

// Fetch products on server
async function getProducts(): Promise<Product[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const res = await fetch(`${baseUrl}/api/products`, {
      cache: 'no-store',
      next: { revalidate: 60 }
    });
    
    if (!res.ok) {
      throw new Error('Failed to fetch products');
    }
    
    return res.json();
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

export default async function HomePage() {
  const products = await getProducts();
  
  // Get featured products (first 4)
  const featuredProducts = products
    .filter(p => p.stock > 0)
    .slice(0, 4);

  const categories = [
    { name: 'Headphones', icon: Headphones, href: '/products?category=Headphones', color: 'bg-purple-100', iconColor: 'text-purple-600' },
    { name: 'Chargers', icon: Battery, href: '/products?category=Chargers', color: 'bg-green-100', iconColor: 'text-green-600' },
    { name: 'Cables', icon: Cable, href: '/products?category=Cables', color: 'bg-blue-100', iconColor: 'text-blue-600' },
    { name: 'Cases', icon: Shield, href: '/products?category=Cases', color: 'bg-orange-100', iconColor: 'text-orange-600' },
    { name: 'USB', icon: Cable, href: '/products?category=USB', color: 'bg-indigo-100', iconColor: 'text-indigo-600' },
    { name: 'Mobile', icon: Smartphone, href: '/products?category=Mobile', color: 'bg-red-100', iconColor: 'text-red-600' }
  ];

  const benefits = [
    { icon: Truck, title: 'Free Shipping', description: 'On orders above PKR 500' },
    { icon: ShieldCheck, title: 'Secure Payment', description: '100% secure transactions' },
    { icon: Clock, title: 'Quick Delivery', description: '2-4 business days' },
    { icon: Printer, title: 'Printing Service', description: 'Passport photos, documents' }
  ];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
          <div className="container mx-auto px-4 py-12 md:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm">
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                  Online Store • Open 24/7
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                  Your One-Stop Shop for{' '}
                  <span className="text-yellow-300">Mobile Accessories</span>
                </h1>
                <p className="text-lg md:text-xl text-white/90 leading-relaxed max-w-xl">
                  Cables, chargers, cases, digitizers & professional printing services. 
                  Quality products at affordable prices.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Link href="/products">
                    <Button className="bg-black text-white hover:bg-gray-800 px-8 py-4 text-lg font-semibold w-full sm:w-auto">
                      Shop Now
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                  <Link href="/printing">
                    <Button className="bg-black text-white hover:bg-gray-800 px-8 py-4 text-lg w-full sm:w-auto">
                      <Printer className="w-5 h-5 mr-2" />
                      Printing Services
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="relative hidden lg:block">
                <div className="relative w-full h-[400px]">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-3xl transform rotate-3 opacity-20"></div>
                  <div className="absolute inset-0 bg-white rounded-3xl shadow-2xl overflow-hidden">
                    <img 
                      src="/images/hero.jpeg"
                      alt="Mobile accessories"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="relative h-16 bg-gray-50">
            <svg className="absolute bottom-0 w-full h-16 text-gray-50 fill-current" viewBox="0 0 1440 48">
              <path d="M0,48L1440,0L1440,48Z"></path>
            </svg>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-12 bg-white">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <div key={index} className="text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">{benefit.title}</h3>
                    <p className="text-xs text-gray-600">{benefit.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Shop by Category</h2>
              <p className="text-lg text-gray-600">Find exactly what you need from our wide range of products</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <Link
                    key={category.name}
                    href={category.href}
                    className="group bg-white rounded-xl p-6 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className={`w-16 h-16 ${category.color} rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className={`w-8 h-8 ${category.iconColor}`} />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">{category.name}</h3>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured Products Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <div className="inline-flex items-center px-3 py-1 bg-blue-100 rounded-full text-sm font-medium text-blue-700 mb-4">
                  <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
                  Featured Products
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Popular This Week</h2>
                <p className="text-lg text-gray-600">Best-selling accessories our customers love</p>
              </div>
              <Link href="/products" className="text-blue-600 hover:text-blue-700 font-medium flex items-center">
                View All Products
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            {featuredProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {featuredProducts.map((product) => (
                  <ProductCard 
                    key={product.id} 
                    product={product}
                    // ✅ NO onAddToCart HERE - Homepage just shows products
                  />
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-2xl p-12 text-center">
                <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Smartphone className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No products yet</h3>
                <p className="text-gray-600">Check back soon for our latest products!</p>
              </div>
            )}
          </div>
        </section>

        {/* Printing Service Promo */}
        <section className="py-16 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm">
                  <Printer className="w-4 h-4 mr-2" />
                  New Service
                </div>
                <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                  Need Passport Size Photos or Document Print?
                </h2>
                <p className="text-lg text-white/90 leading-relaxed">
                  Upload your file online, choose print settings, and pick up from our shop. 
                  Fast, affordable, and high-quality printing service.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Link href="/printing">
                    <Button className="bg-black text-white hover:bg-gray-800 px-8 py-4 text-lg font-semibold w-full sm:w-auto">
                      Order Print Now
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="text-4xl font-bold mb-2">PKR 20</div>
                    <p className="text-sm text-white/80">B&W per page</p>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl font-bold mb-2">PKR 50</div>
                    <p className="text-sm text-white/80">Color per page</p>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl font-bold mb-2">30min</div>
                    <p className="text-sm text-white/80">Fast delivery</p>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl font-bold mb-2">PDF</div>
                    <p className="text-sm text-white/80">All formats</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}