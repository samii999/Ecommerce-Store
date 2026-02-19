/**
 * Validation utilities for forms and data
 */

// ========== CUSTOMER INFO ==========

/**
 * Validate Indian phone number
 * @param phone - 10-digit phone number
 * @returns Boolean indicating valid/invalid
 */
export const isValidIndianPhone = (phone: string): boolean => {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phone);
};

/**
 * Validate email address
 * @param email - Email address
 * @returns Boolean indicating valid/invalid
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate full name
 * @param name - Customer name
 * @returns Boolean indicating valid/invalid
 */
export const isValidName = (name: string): boolean => {
  return name.trim().length >= 3;
};

// ========== ADDRESS ==========

/**
 * Validate Indian PIN code
 * @param pincode - 6-digit PIN code
 * @returns Boolean indicating valid/invalid
 */
export const isValidPincode = (pincode: string): boolean => {
  const pincodeRegex = /^\d{6}$/;
  return pincodeRegex.test(pincode);
};

/**
 * Validate city name
 * @param city - City name
 * @returns Boolean indicating valid/invalid
 */
export const isValidCity = (city: string): boolean => {
  return city.trim().length >= 2;
};

/**
 * Validate state name
 * @param state - State name
 * @returns Boolean indicating valid/invalid
 */
export const isValidState = (state: string): boolean => {
  return state.trim().length >= 2;
};

/**
 * Validate address line
 * @param address - Address line
 * @returns Boolean indicating valid/invalid
 */
export const isValidAddress = (address: string): boolean => {
  return address.trim().length >= 5;
};

// ========== PRODUCT ==========

/**
 * Validate product price
 * @param price - Product price
 * @returns Boolean indicating valid/invalid
 */
export const isValidPrice = (price: number): boolean => {
  return price > 0 && price <= 1000000;
};

/**
 * Validate product stock
 * @param stock - Stock quantity
 * @returns Boolean indicating valid/invalid
 */
export const isValidStock = (stock: number): boolean => {
  return Number.isInteger(stock) && stock >= 0 && stock <= 10000;
};

/**
 * Validate product name
 * @param name - Product name
 * @returns Boolean indicating valid/invalid
 */
export const isValidProductName = (name: string): boolean => {
  return name.trim().length >= 3 && name.trim().length <= 200;
};

/**
 * Validate product category
 * @param category - Category name
 * @returns Boolean indicating valid/invalid
 */
export const isValidCategory = (category: string): boolean => {
  return category.trim().length >= 2 && category.trim().length <= 50;
};

// ========== PRINTING ==========

/**
 * Validate file size for printing
 * @param sizeInBytes - File size in bytes
 * @param maxSizeMB - Maximum allowed size in MB
 * @returns Boolean indicating valid/invalid
 */
export const isValidFileSize = (sizeInBytes: number, maxSizeMB: number = 10): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return sizeInBytes <= maxSizeBytes;
};

/**
 * Validate file type for printing
 * @param fileType - MIME type
 * @returns Boolean indicating valid/invalid
 */
export const isValidPrintFileType = (fileType: string): boolean => {
  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png'
  ];
  return allowedTypes.includes(fileType);
};

/**
 * Validate print quantity
 * @param quantity - Number of copies
 * @returns Boolean indicating valid/invalid
 */
export const isValidPrintQuantity = (quantity: number): boolean => {
  return Number.isInteger(quantity) && quantity >= 1 && quantity <= 1000;
};

// ========== ORDER ==========

/**
 * Validate order status
 * @param status - Order status
 * @returns Boolean indicating valid/invalid
 */
export const isValidOrderStatus = (status: string): boolean => {
  const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  return validStatuses.includes(status);
};

/**
 * Validate payment method
 * @param method - Payment method
 * @returns Boolean indicating valid/invalid
 */
export const isValidPaymentMethod = (method: string): boolean => {
  const validMethods = ['cod', 'card', 'upi', 'netbanking'];
  return validMethods.includes(method);
};

/**
 * Validate payment status
 * @param status - Payment status
 * @returns Boolean indicating valid/invalid
 */
export const isValidPaymentStatus = (status: string): boolean => {
  const validStatuses = ['paid', 'unpaid', 'refunded'];
  return validStatuses.includes(status);
};

// ========== GENERAL ==========

/**
 * Check if string is empty/null/undefined
 * @param value - String to check
 * @returns Boolean indicating if value is empty
 */
export const isEmpty = (value: string | null | undefined): boolean => {
  return value === null || value === undefined || value.trim() === '';
};

/**
 * Check if value is within range
 * @param value - Number to check
 * @param min - Minimum value
 * @param max - Maximum value
 * @returns Boolean indicating if value is in range
 */
export const isInRange = (value: number, min: number, max: number): boolean => {
  return value >= min && value <= max;
};

/**
 * Validate URL
 * @param url - URL string
 * @returns Boolean indicating valid/invalid
 */
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate UUID format
 * @param uuid - UUID string
 * @returns Boolean indicating valid/invalid
 */
export const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};