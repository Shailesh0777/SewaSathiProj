import { useNavigate } from 'react-router-dom';
import { useCart } from '../../../context/useCart';
import { useAuth } from '../../../context/useAuth';
import './Cart.css';

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateCartItem, getCartTotal } = useCart();
  const { isLoggedIn } = useAuth();

  if (!isLoggedIn) {
    return (
      <div className="cart-container">
        <div className="cart-empty-state">
          <h2>Please Login</h2>
          <p>You need to be logged in to view your cart.</p>
          <button onClick={() => navigate('/login')} className="btn-login">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-wrapper">
        {/* Header */}
        <div className="cart-header">
          <h1 className="cart-title">Shopping Cart</h1>
        </div>

        {/* Cart Items */}
        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <div className="empty-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add some services to get started</p>
            <button
              onClick={() => navigate('/services')}
              className="btn-continue-shopping"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map((item) => (
                <div className="cart-item" key={item.serviceId}>
                  {/* Item Image */}
                  <div className="item-image">
                    <span className="item-icon">{item.image}</span>
                  </div>

                  {/* Item Details */}
                  <div className="item-details">
                    <h3 className="item-title">{item.title}</h3>
                    <p className="item-provider">{item.provider}</p>

                    {/* Item Info */}
                    <div className="item-info">
                      {item.date && (
                        <div className="info-item">
                          <span className="info-label">Date:</span>
                          <span className="info-value">{item.date}</span>
                        </div>
                      )}
                      {item.time && (
                        <div className="info-item">
                          <span className="info-label">Time:</span>
                          <span className="info-value">{item.time}</span>
                        </div>
                      )}
                      {item.notes && (
                        <div className="info-item">
                          <span className="info-label">Notes:</span>
                          <span className="info-value">{item.notes}</span>
                        </div>
                      )}
                    </div>

                    {/* Quantity Selector */}
                    <div className="quantity-section">
                      <label>Quantity:</label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => {
                          const newQuantity = Math.max(1, parseInt(e.target.value) || 1);
                          const basePrice = parseFloat(item.price.replace('Rs. ', '').replace(',', '')) || 0;
                          const newTotal = (basePrice * newQuantity).toFixed(2);
                          updateCartItem(item.serviceId, {
                            quantity: newQuantity,
                            total: `Rs. ${newTotal}`,
                          });
                        }}
                        className="quantity-input"
                      />
                    </div>
                  </div>

                  {/* Price and Actions */}
                  <div className="item-actions">
                    <div className="item-price">
                      <p className="price-label">Price per unit:</p>
                      <p className="price-value">{item.price}</p>
                    </div>
                    <div className="item-total">
                      <p className="total-label">Total:</p>
                      <p className="total-value">{item.total}</p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.serviceId)}
                      className="btn-remove"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Cart Summary */}
            <div className="cart-summary">
              <div className="summary-content">
                <div className="summary-item">
                  <span className="summary-label">Subtotal:</span>
                  <span className="summary-value">{getCartTotal()}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Delivery:</span>
                  <span className="summary-value">Free</span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-item total">
                  <span className="summary-label">Total:</span>
                  <span className="summary-value">{getCartTotal()}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button 
                className="btn-checkout"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Cart;
