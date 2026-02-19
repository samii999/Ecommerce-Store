'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Eye, Check, AlertCircle, Star, StarHalf } from 'lucide-react';
import Button from './Button';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  image_url: string | null;
  description: string;
  rating?: number;
  totalReviews?: number;
  discount?: number;
}

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void; // ✅ Made optional
  view?: 'grid' | 'list';
}

export default function ProductCard({ product, onAddToCart, view = 'grid' }: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const {
    id,
    name,
    price,
    category,
    stock,
    image_url,
    description,
    rating = 4.5,
    totalReviews = 0,
    discount = 0
  } = product;

  const isInStock = stock > 0;
  const isLowStock = stock > 0 && stock < 3;
  const isOutOfStock = stock === 0;

  const discountedPrice = discount > 0 ? price - (price * discount / 100) : price;
  const originalPrice = discount > 0 ? price : null;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 2
    }).format(price);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isOutOfStock || isAdding || !onAddToCart) return; // ✅ Check if onAddToCart exists
    
    setIsAdding(true);
    onAddToCart(product);
    setTimeout(() => setIsAdding(false), 1000);
  };

  const renderRating = () => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`full-${i}`} className="w-3 h-3 fill-yellow-400 text-yellow-400" />);
    }
    if (hasHalfStar) {
      stars.push(<StarHalf key="half" className="w-3 h-3 fill-yellow-400 text-yellow-400" />);
    }
    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-3 h-3 text-gray-300" />);
    }
    return stars;
  };

  // Grid View
  if (view === 'grid') {
    return (
      <div 
        className="group bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-200"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Link href={`/products/${id}`} className="block relative pt-[100%] bg-gray-100 overflow-hidden">
          {!imageError && image_url ? (
            <img
              src={image_url}
              alt={name}
              onError={() => setImageError(true)}
              className={`absolute top-0 left-0 w-full h-full object-cover transition-transform duration-500 ${
                isHovered ? 'scale-110' : 'scale-100'
              }`}
              loading="lazy"
            />
          ) : (
            <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center bg-gray-100">
              <ShoppingCart className="w-12 h-12 text-gray-300 mb-2" />
              <span className="text-xs text-gray-400">No image</span>
            </div>
          )}

          {discount > 0 && (
            <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10">
              {discount}% OFF
            </span>
          )}

          {isLowStock && (
            <span className="absolute top-3 right-3 bg-orange-500 text-white text-xs px-2 py-1 rounded-full z-10 flex items-center">
              <AlertCircle className="w-3 h-3 mr-1" />
              Only {stock} left
            </span>
          )}
          {isOutOfStock && (
            <span className="absolute top-3 right-3 bg-gray-700 text-white text-xs px-2 py-1 rounded-full z-10">
              Out of Stock
            </span>
          )}

          <div className={`absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}>
            <button
              onClick={() => window.location.href = `/products/${id}`}
              className="bg-white text-gray-900 p-3 rounded-full hover:bg-blue-600 hover:text-white transition-colors transform hover:scale-110"
            >
              <Eye className="w-5 h-5" />
            </button>
          </div>
        </Link>

        <div className="p-4">
          <Link 
            href={`/products?category=${encodeURIComponent(category)}`}
            className="inline-block text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full mb-2 hover:bg-blue-100 transition-colors"
          >
            {category}
          </Link>

          <Link href={`/products/${id}`}>
            <h3 className="font-medium text-gray-900 text-sm sm:text-base mb-2 hover:text-blue-600 transition-colors line-clamp-2 min-h-[2.5rem]">
              {name}
            </h3>
          </Link>

          {rating > 0 && (
            <div className="flex items-center mb-2">
              <div className="flex items-center mr-2">{renderRating()}</div>
              <span className="text-xs text-gray-500">({totalReviews})</span>
            </div>
          )}

          <p className="text-xs text-gray-500 mb-3 line-clamp-2 min-h-[2rem]">
            {description || 'No description available'}
          </p>

          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              {originalPrice && (
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
              <span className="text-lg sm:text-xl font-bold text-gray-900">
                {formatPrice(discountedPrice)}
              </span>
            </div>

            {/* ✅ Only show Add to Cart button if onAddToCart is provided */}
            {onAddToCart && (
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock || isAdding}
                className={`
                  relative p-2.5 sm:p-3 rounded-lg transition-all duration-300
                  ${isOutOfStock 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : isAdding
                      ? 'bg-green-500 text-white scale-110'
                      : 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-105'
                  }
                `}
                aria-label="Add to cart"
              >
                {isAdding ? (
                  <Check className="w-4 h-4 sm:w-5 sm:h-5 animate-in zoom-in" />
                ) : (
                  <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>
            )}
          </div>

          {price > 500 && (
            <p className="text-xs text-green-600 mt-2 flex items-center">
              <Check className="w-3 h-3 mr-1" />
              Free shipping
            </p>
          )}
        </div>
      </div>
    );
  }

  // List View (simplified - same pattern)
  return (
    <div className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100">
      <div className="flex flex-col sm:flex-row">
        <Link href={`/products/${id}`} className="relative w-full sm:w-48 h-48 bg-gray-100 overflow-hidden flex-shrink-0">
          {!imageError && image_url ? (
            <img
              src={image_url}
              alt={name}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100">
              <ShoppingCart className="w-12 h-12 text-gray-300 mb-2" />
              <span className="text-xs text-gray-400">No image</span>
            </div>
          )}
          {discount > 0 && (
            <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              {discount}% OFF
            </span>
          )}
        </Link>

        <div className="flex-1 p-6">
          <div className="flex flex-col h-full">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
              <div>
                <Link 
                  href={`/products?category=${encodeURIComponent(category)}`}
                  className="inline-block text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full mb-2 hover:bg-blue-100 transition-colors"
                >
                  {category}
                </Link>
                <Link href={`/products/${id}`}>
                  <h3 className="text-xl font-semibold text-gray-900 hover:text-blue-600 transition-colors mb-2">
                    {name}
                  </h3>
                </Link>
                {rating > 0 && (
                  <div className="flex items-center">
                    <div className="flex items-center mr-2">{renderRating()}</div>
                    <span className="text-sm text-gray-500">{rating} ({totalReviews} reviews)</span>
                  </div>
                )}
              </div>
              <div className="text-right">
                {originalPrice && (
                  <span className="text-sm text-gray-400 line-through block">
                    {formatPrice(originalPrice)}
                  </span>
                )}
                <span className="text-2xl font-bold text-gray-900">{formatPrice(discountedPrice)}</span>
              </div>
            </div>

            <p className="text-gray-600 mb-4 line-clamp-2">{description || 'No description available'}</p>

            <div className="mb-4">
              {isInStock ? (
                <span className="text-sm text-green-600 flex items-center">
                  <Check className="w-4 h-4 mr-1" />In Stock
                  {isLowStock && <span className="ml-2 text-orange-600">(Only {stock} left)</span>}
                </span>
              ) : (
                <span className="text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />Out of Stock
                </span>
              )}
            </div>

            <div className="flex items-center space-x-3 mt-auto">
              {/* ✅ Only show Add to Cart button if onAddToCart is provided */}
              {onAddToCart && (
                <Button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || isAdding}
                  className={`
                    ${isOutOfStock 
                      ? 'bg-gray-300 cursor-not-allowed' 
                      : isAdding
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-blue-600 hover:bg-blue-700'
                    } text-white px-6 py-2.5
                  `}
                >
                  {isAdding ? (
                    <><Check className="w-4 h-4 mr-2" />Added!</>
                  ) : (
                    <><ShoppingCart className="w-4 h-4 mr-2" />{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</>
                  )}
                </Button>
              )}
              <Link href={`/products/${id}`}>
                <Button variant="outline" className="px-6 py-2.5">
                  <Eye className="w-4 h-4 mr-2" />View Details
                </Button>
              </Link>
            </div>

            {price > 500 && (
              <p className="text-xs text-green-600 mt-3 flex items-center">
                <Check className="w-3 h-3 mr-1" />Free shipping on this item
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}