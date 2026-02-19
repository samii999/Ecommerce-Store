'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Printer,
  LogOut,
  Menu,
  X,
  Store
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const navItems = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { name: 'Printing Orders', href: '/admin/printing-orders', icon: Printer },
];

export default function AdminNav() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    console.log('🔓 Logging out...');
    try {
      await supabase.auth.signOut();
      console.log('✅ Signed out successfully');
      router.push('/admin/login');
      router.refresh();
    } catch (error) {
      console.error('❌ Logout error:', error);
      // Force redirect even if error
      router.push('/admin/login');
    }
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 pt-5 pb-4 overflow-y-auto shadow-2xl">
          <div className="flex items-center flex-shrink-0 px-4 mb-8">
            <Store className="w-8 h-8 text-white mr-3" />
            <h1 className="text-2xl font-bold text-white">MyShop Admin</h1>
          </div>
          <div className="mt-5 flex-grow flex flex-col">
            <nav className="flex-1 px-2 space-y-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-white/20 backdrop-blur-sm text-white shadow-lg transform scale-105'
                        : 'text-white/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <item.icon className={`mr-3 h-5 w-5 transition-colors ${
                      isActive ? 'text-white' : 'text-white/80 group-hover:text-white'
                    }`} />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="px-2 mt-6">
            <button
              onClick={handleLogout}
              className="group flex items-center px-3 py-3 text-sm font-medium rounded-xl text-white/80 hover:bg-white/10 hover:text-white transition-all duration-200 w-full"
            >
              <LogOut className="mr-3 h-5 w-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 shadow-lg">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center">
            <Store className="w-6 h-6 text-white mr-2" />
            <h1 className="text-lg font-bold text-white">MyShop Admin</h1>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm">
          <div className="fixed inset-y-0 left-0 w-64 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 shadow-2xl">
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between px-4 py-4 border-b border-white/20">
                <div className="flex items-center">
                  <Store className="w-6 h-6 text-white mr-2" />
                  <h2 className="text-lg font-bold text-white">Menu</h2>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-white hover:bg-white/10 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 px-2 py-4 space-y-2">
                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'bg-white/20 backdrop-blur-sm text-white shadow-lg'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <item.icon className={`mr-3 h-5 w-5 ${
                        isActive ? 'text-white' : 'text-white/80'
                      }`} />
                      <span className="font-medium">{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="px-2 py-4 border-t border-white/20">
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center px-3 py-3 text-sm font-medium rounded-xl text-white/80 hover:bg-white/10 hover:text-white transition-all duration-200 w-full"
                >
                  <LogOut className="mr-3 h-5 w-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Content Spacer */}
      <div className="hidden lg:block lg:pl-64" />
    </>
  );
}