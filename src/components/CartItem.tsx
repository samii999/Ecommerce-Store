'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2, Plus, Minus, AlertCircle, ShoppingCart } from 'lucide-react';

interface CartItemProps {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
  stock: number;
  onUpdateQuantity: (id: string, newQuantity: number) => void;
  onRemove: (id: string) => void;
}

export default function CartItem({
  id,
  name,
  price,
  image_url,
  quantity,
  stock,
  onUpdateQuantity,
  onRemove
}: CartItemProps) {
  const [isRemoving, setIsRemoving] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 2
    }).format(price);
  };

  // Handle quantity decrease
  const handleDecrease = () => {
    if (quantity > 1 && !isUpdating) {
      setIsUpdating(true);
      onUpdateQuantity(id, quantity - 1);
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  // Handle quantity increase
  const handleIncrease = () => {
    if (quantity < stock && !isUpdating) {
      setIsUpdating(true);
      onUpdateQuantity(id, quantity + 1);
      setTimeout(() => setIsUpdating(false), 300);
    }
  };

  // Handle remove
  const handleRemove = () => {
    setIsRemoving(true);
    onRemove(id);
  };

  // Calculate item total
  const itemTotal = price * quantity;

  // Stock status
  const isLowStock = stock <= 5 && stock > 0;
  const isOutOfStock = stock === 0;
  const isMaxQuantity = quantity >= stock;

  return (
    <div className={`
      flex flex-col sm:flex-row gap-4 p-4 sm:p-6 bg-white 
      transition-all duration-300
      ${isRemoving ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}
    `}>
      
      {/* Product Image */}
      <Link 
        href={`/products/${id}`}
        className="block w-full sm:w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 group"
      >
        {image_url ? (
          <img
            src={image_url}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <ShoppingCart className="w-8 h-8 text-gray-400" />
          </div>
        )}
      </Link>

      {/* Product Details */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-col sm:flex-row justify-between gap-2">
          
          {/* Name and Price */}
          <div className="flex-1">
            <Link 
              href={`/products/${id}`}
              className="text-base sm:text-lg font-medium text-gray-900 hover:text-blue-600 transition-colors line-clamp-2"
            >
              {name}
            </Link>
            
            <div className="flex items-center gap-2 mt-1">
              {/* Unit Price */}
              <span className="text-sm text-gray-500">
                {formatPrice(price)} each
              </span>
              
              {/* Stock Status Badge */}
              {isLowStock && (
                <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-orange-100 text-orange-800 rounded-full">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Only {stock} left
                </span>
              )}
              {isOutOfStock && (
                <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                  Out of stock
                </span>
              )}
            </div>
          </div>

          {/* Item Total */}
          <div className="flex items-center justify-between sm:justify-end sm:flex-col sm:items-end">
            <span className="text-sm text-gray-500 sm:hidden">Total:</span>
            <span className="text-lg sm:text-xl font-bold text-gray-900">
              {formatPrice(itemTotal)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-4">
          
          {/* Quantity Controls */}
          <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={handleDecrease}
              disabled={quantity <= 1 || isUpdating || isRemoving}
              className="p-2 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            
            <span className="w-12 text-center font-medium text-gray-900">
              {quantity}
            </span>
            
            <button
              onClick={handleIncrease}
              disabled={isMaxQuantity || isUpdating || isRemoving}
              className="p-2 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Remove Button */}
          <button
            onClick={handleRemove}
            disabled={isRemoving}
            className="flex items-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
            aria-label="Remove item"
          >
            <Trash2 className="w-4 h-4 sm:mr-1 group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline text-sm font-medium">
              {isRemoving ? 'Removing...' : 'Remove'}
            </span>
          </button>
        </div>

        {/* Max Quantity Warning */}
        {isMaxQuantity && (
          <p className="text-xs text-red-600 mt-2 flex items-center">
            <AlertCircle className="w-3 h-3 mr-1 flex-shrink-0" />
            Maximum quantity reached ({stock} available)
          </p>
        )}
      </div>
    </div>
  );
}