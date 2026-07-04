import './Category.css';
import { useNavigate } from 'react-router-dom';

const categories = [
  { id: '1', name: 'Electrician', icon: '⚡' },
  { id: '2', name: 'Plumber', icon: '🔧' },
  { id: '3', name: 'Laptop Repair', icon: '💻' },
  { id: '4', name: 'AC Repair', icon: '❄️' },
  { id: '5', name: 'Washing Machine Repair', icon: '🚮' },
  { id: '6', name: 'Cleaning', icon: '🧹' },
  { id: '7', name: 'Electronics', icon: '🔌' },
];

const Category = () => {
  const navigate = useNavigate();

  const handleCategoryClick = (categoryName: string) => {
    const urlName = categoryName.toLowerCase().replace(/\s+/g, '-');
    window.scrollTo(0, 0);
    navigate(`/category/${urlName}`);
  };

  return (
    <section className="category-section" id="category">
      <div className="category-container">
        <h2 className="category-title">Browse by Category</h2>
        <p className="category-subtitle">
          Find trusted professionals for your daily service needs.
        </p>

        <div className="category-grid">
          {categories.map((category) => (
            <div 
              className="category-card" 
              key={category.id}
              onClick={() => handleCategoryClick(category.name)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleCategoryClick(category.name);
                }
              }}
            >
              <div className="category-icon">{category.icon}</div>
              <div className="category-card-header">
                <h3>{category.name}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Category;
