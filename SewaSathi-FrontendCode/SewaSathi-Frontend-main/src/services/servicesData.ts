export interface Service {
  id: number;
  title: string;
  provider: string;
  rating: number;
  reviews: number;
  price: string;
  unit: string;
  description: string;
  image: string;
  category: string;
  featured?: boolean;
}

export const allServices: Service[] = [
  { id: 1,  title: 'Plumbing',                          provider: 'Sewa Sathi', rating: 4.5, reviews: 50,  price: 'Rs. 1500', unit: '', description: 'Pipe fixing + maintenance',                                              image: '🔧', category: 'Home',          featured: true  },
  { id: 3,  title: 'Electrician',                        provider: 'Sewa Sathi', rating: 4.5, reviews: 50,  price: 'Rs. 800',  unit: '', description: 'Fix electrical issues',                                                  image: '⚡', category: 'Home Repair',   featured: true  },
  { id: 4,  title: 'Cleaning',                           provider: 'Sewa Sathi', rating: 4.5, reviews: 50,  price: 'Rs. 1000', unit: '', description: 'Professional cleaning service',                                         image: '🧹', category: 'Home',          featured: false },
  { id: 5,  title: 'Laptop Repair',                      provider: 'Sewa Sathi', rating: 4.5, reviews: 50,  price: 'Rs. 1500', unit: '', description: 'Complete laptop repair service',                                        image: '💻', category: 'Electronics',   featured: true  },
  { id: 6,  title: 'Plumbing',                           provider: 'Sewa Sathi', rating: 4.5, reviews: 50,  price: 'Rs. 1500', unit: '', description: 'Pipe fixing + maintenance',                                              image: '🔧', category: 'Home',          featured: false },
  { id: 8,  title: 'Electrician',                        provider: 'Sewa Sathi', rating: 4.5, reviews: 50,  price: 'Rs. 700',  unit: '', description: 'Fix electrical issues',                                                  image: '⚡', category: 'Home',          featured: false },
  { id: 9,  title: 'Wiring & Installation',              provider: 'Sewa Sathi', rating: 4.7, reviews: 127, price: 'Rs. 500',  unit: '', description: 'Professional electrical wiring and installation',                       image: '⚡', category: 'Electrical',    featured: true  },
  { id: 10, title: 'Washing Machine Maintenance',        provider: 'Sewa Sathi', rating: 4.5, reviews: 154, price: 'Rs. 3500', unit: '', description: 'Professional washing machine installation, repair and maintenance',     image: '🚮', category: 'WashingMachine',featured: true  },
  { id: 11, title: 'Appliance Repair',                   provider: 'Sewa Sathi', rating: 4.5, reviews: 102, price: 'Rs. 400',  unit: '', description: 'Repair household appliances with warranty',                             image: '🔌', category: 'Electrical',    featured: true  },
  { id: 12, title: 'Circuit Breaker Installation',       provider: 'Sewa Sathi', rating: 4.6, reviews: 95,  price: 'Rs. 600',  unit: '', description: 'Install and replace circuit breaker safely and quickly',               image: '⚡', category: 'Electrical',    featured: false },
  { id: 13, title: 'Wiring Inspection',                  provider: 'Sewa Sathi', rating: 4.9, reviews: 75,  price: 'Rs. 350',  unit: '', description: 'Check and inspect home wiring to prevent electrical hazards',          image: '🔍', category: 'Electrical',    featured: false },
  { id: 14, title: 'Pipe Fixing',                        provider: 'Sewa Sathi', rating: 4.6, reviews: 108, price: 'Rs. 400',  unit: '', description: 'Expert pipe and water system repairs',                                  image: '🔧', category: 'Plumbing',      featured: true  },
  { id: 15, title: 'Laptop Hardware Repair',             provider: 'Sewa Sathi', rating: 4.7, reviews: 142, price: 'Rs. 800',  unit: '', description: 'Complete laptop hardware repair and replacement',                       image: '💻', category: 'Laptop',        featured: false },
  { id: 16, title: 'Deep House Cleaning',                provider: 'Sewa Sathi', rating: 4.8, reviews: 203, price: 'Rs. 1500', unit: '', description: 'Professional deep cleaning for your entire house',                     image: '🧹', category: 'Cleaning',      featured: true  },
  { id: 17, title: 'AC Maintenance',                     provider: 'Sewa Sathi', rating: 4.5, reviews: 134, price: 'Rs. 3500', unit: '', description: 'Professional AC installation, repair and maintenance',                 image: '❄️', category: 'AC',            featured: true  },
  { id: 18, title: 'Light Fixture Installation',         provider: 'Sewa Sathi', rating: 4.8, reviews: 89,  price: 'Rs. 300',  unit: '', description: 'Install indoor and outdoor light fixtures safely',                     image: '💡', category: 'Electrical',    featured: true  },
  { id: 19, title: 'Home Cleaning Service',              provider: 'Sewa Sathi', rating: 4.8, reviews: 25,  price: 'Rs. 2000', unit: '/Visit', description: 'Professional home and office cleaning with certified staff',     image: '🧹', category: 'Cleaning',      featured: false },
  { id: 20, title: 'Hire a Electrician',                 provider: 'Sewa Sathi', rating: 4.7, reviews: 13,  price: 'Rs. 500',  unit: '/Hour', description: 'Looking for electrician? Sewa Sathi provides professional electricians', image: '👨‍🔧', category: 'Electrical', featured: false },
  { id: 21, title: 'Hire a Plumber',                     provider: 'Sewa Sathi', rating: 4.7, reviews: 13,  price: 'Rs. 650',  unit: '/Unit', description: 'Tired of dealing with plumbing problems? Enjoy professional service',   image: '🔧', category: 'Plumbing',   featured: false },
  { id: 22, title: 'Fan Installation',                   provider: 'Sewa Sathi', rating: 4.6, reviews: 87,  price: 'Rs. 250',  unit: '', description: 'Professional ceiling and exhaust fan installation',                   image: '⚡', category: 'Electrical',    featured: false },
  { id: 23, title: 'Electrical Inspection & Testing',    provider: 'Sewa Sathi', rating: 4.8, reviews: 64,  price: 'Rs. 800',  unit: '', description: 'Complete electrical safety inspection and testing for homes',          image: '🔍', category: 'Electrical',    featured: false },
  { id: 24, title: 'Power Distribution Unit Installation',provider: 'Sewa Sathi', rating: 4.5, reviews: 42, price: 'Rs. 1500', unit: '', description: 'Install and configure electrical distribution boards safely',         image: '⚡', category: 'Electrical',    featured: false },
  { id: 25, title: 'Water Tank Cleaning',                provider: 'Sewa Sathi', rating: 4.7, reviews: 95,  price: 'Rs. 1200', unit: '', description: 'Professional water tank cleaning and maintenance',                    image: '🚿', category: 'Plumbing',      featured: false },
  { id: 26, title: 'Bathroom Fitting Installation',      provider: 'Sewa Sathi', rating: 4.6, reviews: 78,  price: 'Rs. 2000', unit: '', description: 'Install and fix bathroom fittings and accessories',                   image: '🚿', category: 'Plumbing',      featured: false },
  { id: 27, title: 'Drain Cleaning & Unclogging',        provider: 'Sewa Sathi', rating: 4.8, reviews: 156, price: 'Rs. 600',  unit: '', description: 'Fast and effective drain cleaning and unclogging service',             image: '🔧', category: 'Plumbing',      featured: true  },
  { id: 28, title: 'TV Repair & Maintenance',            provider: 'Sewa Sathi', rating: 4.7, reviews: 103, price: 'Rs. 1000', unit: '', description: 'Professional TV repair, screen replacement, and maintenance',         image: '📺', category: 'Electronics',   featured: false },
  { id: 29, title: 'Refrigerator Repair',                provider: 'Sewa Sathi', rating: 4.6, reviews: 89,  price: 'Rs. 1200', unit: '', description: 'Expert refrigerator repair and gas refilling service',                image: '❄️', category: 'Electronics',   featured: false },
  { id: 30, title: 'Microwave Oven Service',             provider: 'Sewa Sathi', rating: 4.5, reviews: 67,  price: 'Rs. 800',  unit: '', description: 'Microwave oven repair and maintenance with parts replacement',        image: '🍳', category: 'Electronics',   featured: false },
  { id: 31, title: 'AC Repair',                          provider: 'Sewa Sathi', rating: 4.6, reviews: 121, price: 'Rs. 2000', unit: '', description: 'Professional AC repair, servicing, and maintenance',                 image: '❄️', category: 'Electronics',   featured: true  },
  { id: 32, title: 'Laptop Repair',                      provider: 'Sewa Sathi', rating: 4.7, reviews: 156, price: 'Rs. 1200', unit: '', description: 'Complete laptop repair including hardware and software issues',       image: '💻', category: 'Electronics',   featured: true  },
  { id: 33, title: 'Washing Machine Repair',             provider: 'Sewa Sathi', rating: 4.5, reviews: 98,  price: 'Rs. 1500', unit: '', description: 'Professional washing machine repair and maintenance service',         image: '🚮', category: 'Electronics',   featured: true  },
  { id: 34, title: 'Office Cleaning Service',            provider: 'Sewa Sathi', rating: 4.7, reviews: 112, price: 'Rs. 3000', unit: '/Visit', description: 'Daily office cleaning and sanitization service',               image: '🧹', category: 'Cleaning',      featured: false },
  { id: 35, title: 'Carpet & Sofa Cleaning',             provider: 'Sewa Sathi', rating: 4.8, reviews: 145, price: 'Rs. 2500', unit: '', description: 'Professional carpet, upholstery and sofa cleaning',                 image: '🧹', category: 'Cleaning',      featured: false },
  { id: 36, title: 'Window & Glass Cleaning',            provider: 'Sewa Sathi', rating: 4.6, reviews: 73,  price: 'Rs. 1000', unit: '', description: 'Window, glass door and mirror cleaning service',                    image: '🪟', category: 'Cleaning',      featured: false },
  { id: 37, title: 'Post-Construction Cleaning',         provider: 'Sewa Sathi', rating: 4.7, reviews: 56,  price: 'Rs. 5000', unit: '', description: 'Complete post-construction and renovation cleanup service',          image: '🧹', category: 'Cleaning',      featured: false },
];

export const categories = [
  'All',
  'Electrical',
  'Plumbing',
  'Electronics',
  'Cleaning',
  'Home',
  'Home Repair',
  'WashingMachine',
  'AC',
  'Laptop',
];

export const getFeaturedServices = (limit = 6): Service[] =>
  allServices.filter(s => s.featured).slice(0, limit);

export const getServicesByCategory = (category: string): Service[] =>
  category === 'All' ? allServices : allServices.filter(s => s.category === category);