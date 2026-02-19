/**
 * Helper utilities for the e-commerce store
 */

// ========== FORMATTING ==========

/**
 * Format price to Pakistani Rupees (PKR)
 * @param price - Number to format
 * @returns Formatted price string (e.g., PKR 299.00)
 */
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(price);
};

/**
 * Format date to Indian format
 * @param date - Date string or Date object
 * @param includeTime - Whether to include time
 * @returns Formatted date string
 */
export const formatDate = (date: string | Date, includeTime = false): string => {
  const d = new Date(date);
  
  if (includeTime) {
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

/**
 * Format file size to human readable
 * @param bytes - Size in bytes
 * @returns Formatted size (e.g., "2.5 MB")
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Truncate text with ellipsis
 * @param text - Text to truncate
 * @param length - Maximum length
 * @returns Truncated text
 */
export const truncateText = (text: string, length: number = 100): string => {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

/**
 * Generate order ID display format
 * @param id - Full UUID or ID
 * @returns Shortened ID (first 8 chars)
 */
export const formatOrderId = (id: string): string => {
  return `#${id.slice(0, 8).toUpperCase()}`;
};

// ========== CART ==========

/**
 * Calculate cart totals
 * @param items - Cart items array
 * @returns Object with subtotal, shipping, total
 */
export const calculateCartTotals = (items: Array<{
  price: number;
  quantity: number;
}>) => {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 500 ? 0 : 40;
  const total = subtotal + shipping;
  
  return { subtotal, shipping, total };
};

/**
 * Get cart count from localStorage
 * @returns Total quantity of items in cart
 */
export const getCartCount = (): number => {
  try {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    return cart.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);
  } catch {
    return 0;
  }
};

// ========== STOCK ==========

/**
 * Get stock status color class
 * @param stock - Current stock level
 * @returns Tailwind CSS classes
 */
export const getStockColor = (stock: number): string => {
  if (stock === 0) return 'bg-red-100 text-red-800';
  if (stock <= 5) return 'bg-orange-100 text-orange-800';
  return 'bg-green-100 text-green-800';
};

/**
 * Get stock status text
 * @param stock - Current stock level
 * @returns Status text
 */
export const getStockStatus = (stock: number): string => {
  if (stock === 0) return 'Out of Stock';
  if (stock <= 5) return `Only ${stock} left`;
  return 'In Stock';
};

// ========== IMAGE ==========

/**
 * Get fallback image URL
 * @param category - Product category
 * @returns Placeholder image URL
 */
export const getFallbackImage = (category?: string): string => {
  const placeholders: Record<string, string> = {
    'Cables': 'https://images.unsplash.com/photo-1583863793212-7db2f84e4b10?w=400',
    'Chargers': 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400',
    'USB': 'https://images.unsplash.com/photo-1617791160536-598cf32026fb?w=400',
    'Cases': 'https://images.unsplash.com/photo-1609081219090-a6d81d3085bf?w=400',
    'Screen Guards': 'https://images.unsplash.com/photo-1601972599720-36938d4ecd31?w=400',
    'Power Banks': 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400',
    'Audio': 'https://images.unsplash.com/photo-1505740106531-4243f3831c78?w=400',
    'Digitizers': 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400'
  };
  
  return category && placeholders[category] 
    ? placeholders[category] 
    : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400';
};

// ========== SHIPPING ==========

/**
 * Calculate estimated delivery date
 * @param daysFromNow - Days to add
 * @returns Formatted date string
 */
export const getEstimatedDelivery = (daysFromNow: number = 3): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });
};

// ========== RATING ==========

/**
 * Generate star rating array
 * @param rating - Rating out of 5
 * @returns Array of star types ('full', 'half', 'empty')
 */
export const getStarArray = (rating: number): Array<'full' | 'half' | 'empty'> => {
  const stars: Array<'full' | 'half' | 'empty'> = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  
  for (let i = 0; i < fullStars; i++) stars.push('full');
  if (hasHalfStar) stars.push('half');
  while (stars.length < 5) stars.push('empty');
  
  return stars;
};

// ========== URL ==========

/**
 * Build URL with query params
 * @param base - Base URL path
 * @param params - Query parameters object
 * @returns Full URL with query string
 */
export const buildUrl = (base: string, params: Record<string, string | number | boolean>): string => {
  const url = new URL(base, window.location.origin);
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.append(key, String(value));
    }
  });
  
  return url.pathname + url.search;
};

// ========== DEBOUNCE ==========

/**
 * Debounce function for search inputs
 * @param func - Function to debounce
 * @param wait - Wait time in ms
 * @returns Debounced function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// ========== DEEP COPY ==========

/**
 * Deep clone an object
 * @param obj - Object to clone
 * @returns Cloned object
 */
export const deepClone = <T>(obj: T): T => {
  return JSON.parse(JSON.stringify(obj));
};

// ========== SLEEP ==========

/**
 * Async sleep/delay
 * @param ms - Milliseconds to sleep
 * @returns Promise that resolves after delay
 */
export const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};