/**
 * Maps UI category names to service data category keys
 * Used for converting user-friendly names to data queries
 */

export const uiToCategoryMap: Record<string, string> = {
  electrician: 'Electrical',
  plumber: 'Plumbing',
  'laptop-repair': 'Laptop',
  'ac-repair': 'AC',
  'washing-machine-repair': 'WashingMachine',
  cleaning: 'Cleaning',
  electronics: 'Electronics',
};

export const categoryToUiMap: Record<string, string> = {
  Electrical: 'Electrician',
  Plumbing: 'Plumber',
  Laptop: 'Laptop Repair',
  AC: 'AC Repair',
  WashingMachine: 'Washing Machine Repair',
  Cleaning: 'Cleaning',
  Electronics: 'Electronics',
};

/**
 * Convert UI category name to service data category key
 * @param uiCategory - User-friendly category name (e.g., "Electrician")
 * @returns Service data category key (e.g., "Electrical")
 */
export const getServiceCategoryFromUI = (uiCategory: string): string => {
  const normalized = uiCategory.toLowerCase().replace(/\s+/g, '-');
  console.log(`🗺️  getServiceCategoryFromUI: "${uiCategory}" → normalized: "${normalized}"`);
  const mapped = uiToCategoryMap[normalized];
  console.log(`   → mapped result: "${mapped}"`);
  return mapped || '';
};

/**
 * Convert service data category key to UI name
 * @param serviceCategory - Service data category (e.g., "Electrical")
 * @returns User-friendly category name (e.g., "Electrician")
 */
export const getUICategoryFromService = (serviceCategory: string): string => {
  return categoryToUiMap[serviceCategory] || serviceCategory;
};

/**
 * Get category icon based on category name
 */
export const getCategoryIcon = (categoryName: string): string => {
  const iconMap: Record<string, string> = {
    Electrician: '⚡',
    Plumber: '🔧',
    'Laptop Repair': '💻',
    'AC Repair': '❄️',
    'Washing Machine Repair': '🚮',
    Cleaning: '🧹',
    Electronics: '🔌',
    Electrical: '⚡',
    Plumbing: '🔧',
    Laptop: '💻',
    AC: '❄️',
    WashingMachine: '🚮',
  };
  return iconMap[categoryName] || '🛠️';
};
