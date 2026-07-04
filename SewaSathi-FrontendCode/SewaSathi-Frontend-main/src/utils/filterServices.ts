import { allServices } from '../services/servicesData';
import type { Service } from '../services/servicesData';
import { getServiceCategoryFromUI } from './categoryMapping';

/**
 * Get all services for a given category
 * @param categoryName - Category name from URL (e.g., "electrician") or service data (e.g., "Electrical")
 * @returns Array of services in that category
 */
export const getServicesByCategory = (categoryName: string): Service[] => {
  if (!categoryName) {
    console.log('❌ No categoryName provided');
    return [];
  }

  console.log('🔍 getServicesByCategory called with:', categoryName);

  // Try to map UI name to service category
  const serviceCategory = getServiceCategoryFromUI(categoryName);
  console.log('📍 Mapped to service category:', serviceCategory);
  
  if (serviceCategory) {
    const filtered = allServices.filter((service) => service.category === serviceCategory);
    console.log(`✅ Found ${filtered.length} services in category "${serviceCategory}":`, filtered);
    return filtered;
  }

  // If no mapping found, try direct match (in case it's already a service category)
  console.log('🔄 No mapping found, trying direct match...');
  const directMatch = allServices.filter((service) => 
    service.category.toLowerCase() === categoryName.toLowerCase()
  );
  console.log(`✅ Direct match found ${directMatch.length} services:`, directMatch);
  return directMatch;
};

/**
 * Get all unique categories available in services
 * @returns Array of category names from service data
 */
export const getAllServiceCategories = (): string[] => {
  const categories = new Set<string>();
  allServices.forEach((service) => {
    categories.add(service.category);
  });
  return Array.from(categories).sort();
};

/**
 * Get service count for a category
 */
export const getServiceCountByCategory = (categoryName: string): number => {
  return getServicesByCategory(categoryName).length;
};
