/**
 * Printing service utilities
 */

// ========== PRICE CALCULATION ==========

/**
 * Price configuration for printing
 */
export const PRINT_PRICES = {
  A4: { black_white: 10, color: 25 },
  A3: { black_white: 20, color: 40 },
  Letter: { black_white: 10, color: 25 },
  Legal: { black_white: 15, color: 30 }
} as const;

/**
 * Paper size options with labels
 */
export const PAPER_SIZES = [
  { value: 'A4', label: 'A4 (210mm × 297mm)', dimensions: '210 × 297 mm' },
  { value: 'A3', label: 'A3 (297mm × 420mm)', dimensions: '297 × 420 mm' },
  { value: 'Letter', label: 'Letter (216mm × 279mm)', dimensions: '216 × 279 mm' },
  { value: 'Legal', label: 'Legal (216mm × 356mm)', dimensions: '216 × 356 mm' }
] as const;

/**
 * Print type options
 */
export const PRINT_TYPES = [
  { value: 'black_white', label: 'Black & White', icon: 'bw' },
  { value: 'color', label: 'Color', icon: 'color' }
] as const;

/**
 * Calculate printing price
 * @param paperSize - Paper size
 * @param colorType - Color or B&W
 * @param quantity - Number of copies
 * @returns Total price
 */
export const calculatePrintPrice = (
  paperSize: keyof typeof PRINT_PRICES,
  colorType: 'black_white' | 'color',
  quantity: number
): number => {
  const basePrice = PRINT_PRICES[paperSize][colorType];
  return basePrice * quantity;
};

/**
 * Get price breakdown
 * @param paperSize - Paper size
 * @param colorType - Color or B&W
 * @param quantity - Number of copies
 * @returns Object with base price and total
 */
export const getPrintPriceBreakdown = (
  paperSize: keyof typeof PRINT_PRICES,
  colorType: 'black_white' | 'color',
  quantity: number
) => {
  const basePrice = PRINT_PRICES[paperSize][colorType];
  const total = basePrice * quantity;
  
  return {
    basePrice,
    total,
    quantity,
    paperSize,
    colorType
  };
};

// ========== FILE VALIDATION ==========

/**
 * Allowed file types for printing
 */
export const ALLOWED_PRINT_FILE_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png'
] as const;

/**
 * Allowed file extensions
 */
export const ALLOWED_PRINT_EXTENSIONS = [
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png'
] as const;

/**
 * Maximum file size for printing (10MB)
 */
export const MAX_PRINT_FILE_SIZE = 10 * 1024 * 1024;

/**
 * Validate print file
 * @param file - File object
 * @returns Object with validation result and error message
 */
export const validatePrintFile = (file: File): { isValid: boolean; error?: string } => {
  // Check file exists
  if (!file) {
    return { isValid: false, error: 'No file selected' };
  }

  // Check size
  if (file.size > MAX_PRINT_FILE_SIZE) {
    return { 
      isValid: false, 
      error: `File size must be less than ${MAX_PRINT_FILE_SIZE / 1024 / 1024}MB` 
    };
  }

  // Check type
  if (!ALLOWED_PRINT_FILE_TYPES.includes(file.type as any)) {
    return { 
      isValid: false, 
      error: 'Only PDF and JPEG/PNG images are allowed' 
    };
  }

  // Check extension
  const extension = '.' + file.name.split('.').pop()?.toLowerCase();
  if (!ALLOWED_PRINT_EXTENSIONS.includes(extension as any)) {
    return { 
      isValid: false, 
      error: 'File type not supported' 
    };
  }

  return { isValid: true };
};

// ========== STATUS ==========

/**
 * Get status color for printing orders
 * @param status - Order status
 * @returns Tailwind CSS classes
 */
export const getPrintStatusColor = (status: string): string => {
  switch (status) {
    case 'Printed':
      return 'bg-green-100 text-green-800';
    case 'Pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'Cancelled':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

/**
 * Get status label
 * @param status - Order status
 * @returns Formatted status text
 */
export const getPrintStatusLabel = (status: string): string => {
  switch (status) {
    case 'Printed':
      return 'Ready for Pickup';
    case 'Pending':
      return 'Processing';
    case 'Cancelled':
      return 'Cancelled';
    default:
      return status;
  }
};

// ========== FILE HELPERS ==========

/**
 * Get file icon and color based on type
 * @param fileType - MIME type
 * @returns Object with icon name and color
 */
export const getFileIconInfo = (fileType: string): { icon: string; color: string } => {
  if (fileType === 'application/pdf') {
    return { icon: 'FileText', color: 'text-red-500' };
  }
  if (fileType.startsWith('image/')) {
    return { icon: 'Image', color: 'text-blue-500' };
  }
  return { icon: 'File', color: 'text-gray-500' };
};

/**
 * Extract filename from URL
 * @param url - File URL
 * @returns Filename
 */
export const getFileNameFromUrl = (url: string | null): string => {
  if (!url) return 'No file';
  const parts = url.split('/');
  const fileName = parts.pop() || 'File';
  
  // Remove timestamp prefix if exists (e.g., 1734567890_abc123.pdf -> abc123.pdf)
  const timestampPattern = /^\d+_[a-z0-9]+_/;
  if (timestampPattern.test(fileName)) {
    return fileName.replace(timestampPattern, '');
  }
  
  return fileName;
};

// ========== ESTIMATES ==========

/**
 * Get estimated completion time
 * @param quantity - Number of pages
 * @returns Estimated time string
 */
export const getEstimatedCompletionTime = (quantity: number): string => {
  if (quantity <= 10) return '30 minutes';
  if (quantity <= 50) return '1 hour';
  if (quantity <= 100) return '2 hours';
  return 'Same day';
};

/**
 * Calculate estimated price range for bulk orders
 * @param quantity - Number of pages
 * @returns Object with min and max price
 */
export const getBulkPriceEstimate = (quantity: number): { min: number; max: number } => {
  const minPrice = 5 * quantity; // B&W A4
  const maxPrice = 40 * quantity; // Color A3
  
  return { min: minPrice, max: maxPrice };
};