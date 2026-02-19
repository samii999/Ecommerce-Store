'use client';

import Link from 'next/link';
import { 
  Smartphone, 
  Phone, 
  MapPin, 
  Clock,
  Shield,
  Truck,
  ChevronRight,
  Printer,
  Package
} from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const categories = [
    { name: 'Cables', href: '/products?category=Cables' },
    { name: 'Chargers', href: '/products?category=Chargers' },
    { name: 'USB', href: '/products?category=USB' },
    { name: 'Cases', href: '/products?category=Cases' },
    { name: 'Digitizers', href: '/products?category=Digitizers' },
  ];

  const services = [
    { name: 'Printing Service', href: '/printing', icon: Printer },
    { name: 'Bulk Orders', href: '/bulk-orders', icon: Package },
  ];

  const contactInfo = [
    { icon: Phone, info: 'Hamid: 0312-9252764', href: 'tel:03129252764' },
    { icon: Phone, info: 'Kami: 0318-0989962', href: 'tel:03180989962' },
    { icon: MapPin, info: 'Kami mobile shop, village Mullan, Mansoor City, Attock', href: 'https://maps.google.com' },
    { icon: Clock, info: 'Mon-Sat: 10:00 AM - 8:00 PM', href: null },
  ];

  const paymentIcons = [
    { name: 'COD', icon: Truck },
  ];

  return (
    <footer className="bg-gradient-to-b from-gray-900 via-black to-gray-900 border-t border-white/10 mt-auto">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-8 lg:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
          
          {/* Company Info */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                KAMI Mobile<span className="text-blue-400">Shop</span>
              </span>
            </div>
            
            <p className="text-sm text-gray-300 mb-4 leading-relaxed">
              Your one-stop shop for all mobile accessories and printing services. 
              Quality products, affordable prices, and fast service.
            </p>

            {/* Contact Info */}
            <div className="space-y-2">
              {contactInfo.map((item, index) => {
                const Icon = item.icon;
                return item.href ? (
                  <a
                    key={index}
                    href={item.href}
                    className="flex items-center text-sm text-gray-300 hover:text-blue-400 transition-colors group"
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  >
                    <Icon className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                    <span>{item.info}</span>
                  </a>
                ) : (
                  <div key={index} className="flex items-center text-sm text-gray-300">
                    <Icon className="w-4 h-4 mr-2" />
                    <span>{item.info}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Shop Categories
            </h3>
            <ul className="space-y-2">
              {categories.map((category) => (
                <li key={category.name}>
                  <Link
                    href={category.href}
                    className="text-sm text-gray-300 hover:text-blue-400 transition-colors flex items-center group"
                  >
                    <ChevronRight className="w-3 h-3 mr-1 text-gray-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services & Payment */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Our Services
            </h3>
            <ul className="space-y-2 mb-6">
              {services.map((service) => {
                const Icon = service.icon;
                return (
                  <li key={service.name}>
                    <Link
                      href={service.href}
                      className="text-sm text-gray-300 hover:text-blue-400 transition-colors flex items-center group"
                    >
                      <Icon className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                      {service.name}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Payment Methods */}
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              We Accept
            </h3>
            <div className="flex flex-wrap gap-2">
              {paymentIcons.map((payment) => {
                const Icon = payment.icon;
                return (
                  <div
                    key={payment.name}
                    className="flex items-center px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-xs text-gray-300 hover:bg-white/20 transition-all duration-300 hover:scale-105"
                  >
                    <Icon className="w-3 h-3 mr-1" />
                    {payment.name}
                  </div>
                );
              })}
            </div>

            {/* Trust Badge */}
            <div className="mt-6 p-4 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border border-blue-500/30 rounded-lg backdrop-blur-sm">
              <div className="flex items-center">
                <Shield className="w-5 h-5 text-blue-400 mr-2" />
                <span className="text-xs font-medium text-blue-300">
                  100% Secure Shopping
                </span>
              </div>
              <p className="text-xs text-blue-400 mt-1">
                Your data is protected with SSL encryption
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-black/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
            
            {/* Copyright */}
            <p className="text-xs text-gray-400 text-center md:text-left">
              © {currentYear} KAMI MobileShop. All rights reserved.
            </p>

            {/* Bottom Links */}
            <div className="flex items-center space-x-4 text-xs">
              <Link 
                href="/privacy" 
                className="text-gray-400 hover:text-blue-400 transition-colors"
              >
                Privacy Policy
              </Link>
              <span className="text-gray-600">|</span>
              <Link 
                href="/terms" 
                className="text-gray-400 hover:text-blue-400 transition-colors"
              >
                Terms of Service
              </Link>
            </div>

            {/* Developer Credit */}
            <div className="flex flex-col items-center md:items-end">
              <p className="text-sm text-gray-400">
                Developed by{' '}
                <a 
                  href="https://www.linkedin.com/in/muhammad-usman-004b363a4" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 transition-colors font-medium"
                >
                  Muhammad Usman
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}