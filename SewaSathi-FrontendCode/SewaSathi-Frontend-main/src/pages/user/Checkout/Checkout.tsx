import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../../context/useCart';
import { useAuth } from '../../../context/useAuth';
import { useBookings } from '../../../context/useBookings';
import { useTechnician } from '../../../context/useTechnician';
import TechnicianPicker from '../../../components/TechnicianPicker';
import type { Technician } from '../../../context/TechnicianContext';
import './Checkout.css';

type PaymentMethod = 'COD' | 'KHALTI';

const BASE_URL = 'http://localhost:8080/api';

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user, isLoggedIn }                   = useAuth();
  const { addBooking }                         = useBookings();
  const { selectTechnician }                   = useTechnician();

  const [address,       setAddress]       = useState(user?.address ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isProcessing,  setIsProcessing]  = useState(false);
  const [error,         setError]         = useState('');
  const [success,       setSuccess]       = useState('');
  const [localTech,     setLocalTech]     = useState<Technician | null>(null);

  // Sync technician into context
  useEffect(() => {
    selectTechnician(localTech);
  }, [localTech, selectTechnician]);

  // ── Guards ────────────────────────────────────────────────────────────────
  if (!isLoggedIn) return (
    <div className="checkout-container">
      <div className="checkout-empty-state">
        <h2>Please Login</h2>
        <button onClick={() => navigate('/login')} className="btn-login">Go to Login</button>
      </div>
    </div>
  );

  if (cartItems.length === 0) return (
    <div className="checkout-container">
      <div className="checkout-empty-state">
        <h2>Your Cart is Empty</h2>
        <button onClick={() => navigate('/cart')} className="btn-back-to-cart">Back to Cart</button>
      </div>
    </div>
  );

  // ── Total ─────────────────────────────────────────────────────────────────
  const totalAmount = cartItems.reduce((sum, item) => {
    return sum + (parseFloat(item.total.replace(/[^\d.]/g, '')) || 0);
  }, 0);

  const authHeader = () => ({
    'Content-Type':  'application/json',
    'Authorization': `Bearer ${localStorage.getItem('authToken') ?? ''}`,
  });

  // ── Step 1: Create bookings ───────────────────────────────────────────────
  // POST /api/bookings
  const createBookings = async (): Promise<number> => {
    if (!address.trim()) throw new Error('Please enter your service address.');

    const results = await Promise.all(
      cartItems.map(item =>
        addBooking({
          serviceId:    item.serviceId,
          bookingDate:  item.date   || undefined,
          bookingTime:  item.time   || undefined,
          address:      address.trim(),
          notes:        item.notes  || undefined,
          technicianId: localTech?.id,
          paymentMethod,
        })
      )
    );

    console.log('[Checkout] bookings created:', results);
    return Number(results[0].id);
  };

  // ── Step 2: Create payment record ────────────────────────────────────────
  // POST /api/payments/create
  const createPaymentRecord = async (bookingId: number, method: PaymentMethod) => {
    const res = await fetch(`${BASE_URL}/payments/create`, {
      method:  'POST',
      headers: authHeader(),
      body:    JSON.stringify({ bookingId, paymentMethod: method }),
    });

    const data = await res.json().catch(() => ({})) as Record<string, unknown>;

    if (!res.ok) {
      throw new Error(
        (data.error as string) ??
        (data.message as string) ??
        'Failed to create payment record'
      );
    }

    const paymentData = (data.data ?? data) as Record<string, unknown>;
    return Number(paymentData.id ?? 0);
  };

  // ── Khalti widget ─────────────────────────────────────────────────────────
  const openKhalti = (bookingId: number, amount: number, productName: string) => {
    return new Promise<void>((resolve, reject) => {
      const startWidget = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const KC = (window as any).KhaltiCheckout;
        if (!KC) { reject(new Error('Khalti not loaded. Please try again.')); return; }

        const checkout = new KC({
          publicKey:         'test_public_key_dc74e0fd57cb46cd93832aee0a390234',
          productIdentity:   String(bookingId),
          productName,
          productUrl:        window.location.href,
          paymentPreference: ['KHALTI', 'EBANKING', 'MOBILE_BANKING', 'CONNECT_IPS', 'SCT'],
          eventHandler: {
            onSuccess: async (payload: { token: string; amount: number }) => {
              checkout.hide();
              try {
                const res = await fetch(`${BASE_URL}/khalti/verify`, {
                  method:  'POST',
                  headers: authHeader(),
                  body:    JSON.stringify({
                    bookingId,
                    token:  payload.token,
                    amount: payload.amount / 100,
                  }),
                });
                if (res.ok) resolve();
                else {
                  const text = await res.text();
                  reject(new Error(`Khalti verify failed: ${text}`));
                }
              } catch (e) { reject(e); }
            },
            onError: () => {
              checkout.hide();
              reject(new Error('Khalti payment failed. Please try again.'));
            },
            onClose: () => {
              reject(new Error('Khalti window was closed.'));
            },
          },
        });
        checkout.show({ amount: amount * 100 });
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((window as any).KhaltiCheckout) {
        startWidget();
      } else {
        const script    = document.createElement('script');
        script.id       = 'khalti-script';
        script.src      = 'https://khalti.s3.ap-south-1.amazonaws.com/KPG/dist/2020.12.17.0.0.0/khalti-checkout.iffe.js';
        script.onload   = startWidget;
        script.onerror  = () => reject(new Error('Failed to load Khalti. Check internet connection.'));
        document.head.appendChild(script);
      }
    });
  };

  // ── Main handler ──────────────────────────────────────────────────────────
  const handleConfirmPayment = async () => {
    setError(''); setSuccess('');

    // Validate
    if (!termsAccepted) { setError('Please accept the Terms & Conditions to proceed.'); return; }
    if (!address.trim()) { setError('Please enter your service address.');               return; }

    setIsProcessing(true);
    console.log('[Checkout] starting payment flow, method:', paymentMethod);

    try {
      // Step 1 — create booking on backend
      const bookingId = await createBookings();
      console.log('[Checkout] booking created, id:', bookingId);

      // Step 2 — handle payment
      if (paymentMethod === 'COD') {
        clearCart();
        setSuccess('✅ Booking confirmed! Our technician will collect payment on arrival.');
        setTimeout(() => navigate('/bookings'), 2000);
        return;
      }

      if (paymentMethod === 'KHALTI') {
        await createPaymentRecord(bookingId, 'KHALTI');
        const productName = cartItems.map(i => i.title).join(', ');
        await openKhalti(bookingId, totalAmount, productName);
        clearCart();
        setSuccess('✅ Khalti payment successful! Booking confirmed.');
        setTimeout(() => navigate('/bookings'), 2000);
        return;
      }

    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong. Please try again.';
      console.error('[Checkout] error:', msg);
      setError(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="checkout-container">
      <div className="checkout-wrapper">

        {/* Header */}
        <div className="checkout-header">
          <button className="back-button" onClick={() => navigate('/cart')}>
            <span className="back-arrow">←</span> Back
          </button>
          <h1 className="checkout-title">Checkout</h1>
        </div>

        {/* Alerts */}
        {error && (
          <div style={{ background:'#ffe0e0', color:'#c0392b', padding:'12px 16px',
            borderRadius:'8px', marginBottom:'16px', fontSize:'14px', fontWeight:500 }}>
            ⚠️ {error}
            <button onClick={() => setError('')}
              style={{ float:'right', background:'none', border:'none',
                color:'#c0392b', cursor:'pointer', fontSize:'16px' }}>✕</button>
          </div>
        )}
        {success && (
          <div style={{ background:'#e0f8ec', color:'#1a7a4a', padding:'12px 16px',
            borderRadius:'8px', marginBottom:'16px', fontSize:'14px', fontWeight:500 }}>
            {success}
          </div>
        )}

        <div className="checkout-content">
          <div className="checkout-left">

            {/* Address */}
            <div className="section delivery-address">
              <div className="section-header">
                <span className="section-icon">📍</span>
                <h2>Service Address</h2>
              </div>
              <div className="address-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" value={user?.name ?? ''} disabled
                      className="form-input" style={{ opacity:0.7 }} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Phone</label>
                    <input type="text" value={user?.phone ?? ''} disabled
                      className="form-input" style={{ opacity:0.7 }} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Address *</label>
                    <input
                      type="text"
                      value={address}
                      placeholder="Enter your full service address"
                      onChange={e => setAddress(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Technician Picker */}
            <div className="section">
              <div className="section-header">
                <span className="section-icon">👨‍🔧</span>
                <h2>Choose Technician</h2>
              </div>
              <TechnicianPicker
                selected={localTech}
                serviceIds={cartItems.map(item => item.serviceId)}
                onSelect={t => setLocalTech(t)}
              />
            </div>

            {/* Order Details */}
            <div className="section order-details">
              <div className="section-header">
                <span className="section-icon">📦</span>
                <h2>Order Details</h2>
              </div>
              <div className="order-items">
                {cartItems.map(item => (
                  <div className="order-item" key={item.serviceId}>
                    <div className="order-item-info">
                      <h3 className="order-item-title">{item.title}</h3>
                      {item.date && (
                        <p className="order-item-date">{item.date} at {item.time || 'Flexible'}</p>
                      )}
                      <p className="order-item-qty">Qty: {item.quantity}</p>
                    </div>
                    <div className="order-item-price">{item.price}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Method */}
            <div className="section payment-method">
              <div className="section-header">
                <span className="section-icon">💳</span>
                <h2>Payment Method</h2>
              </div>
              <div className="payment-options">
                {([
                  { value:'COD',    label:'💵 Cash on Delivery', desc:'Pay when technician arrives' },
                  { value:'KHALTI', label:'🟣 Khalti',           desc:'Pay via Khalti wallet'       },
                ] as { value: PaymentMethod; label: string; desc: string }[]).map(opt => (
                  <label key={opt.value} className="payment-option">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.value}
                      checked={paymentMethod === opt.value}
                      onChange={() => setPaymentMethod(opt.value)}
                      className="payment-radio"
                    />
                    <div className="payment-option-content">
                      <span className="payment-label">{opt.label}</span>
                      <span className="payment-desc">{opt.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Security */}
            <div className="payment-security">
              <p className="security-item">✓ SSL Encrypted</p>
              <p className="security-item">✓ PCI Compliant</p>
              <p className="security-item">✓ Secure Gateway</p>
            </div>

            {/* Terms */}
            <div className="terms-section">
              <label className="terms-checkbox">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={e => setTermsAccepted(e.target.checked)}
                  className="checkbox-input"
                />
                <span className="checkbox-label">
                  I agree to the Terms &amp; Conditions and Privacy Policy.
                  Bookings cannot be cancelled after payment is confirmed.
                </span>
              </label>
            </div>

          </div>

          {/* Payment Summary */}
          <div className="checkout-right">
            <div className="payment-summary">
              <h3 className="summary-title">Payment Summary</h3>
              <div className="summary-items">
                <div className="summary-row">
                  <span className="summary-label">Services ({cartItems.length})</span>
                  <span className="summary-value">{getCartTotal()}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Platform Fee</span>
                  <span className="summary-value">Rs. 0</span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Taxes &amp; Charges</span>
                  <span className="summary-value">Rs. 0</span>
                </div>
                {localTech && (
                  <div className="summary-row">
                    <span className="summary-label">Technician</span>
                    <span className="summary-value" style={{ color:'#1cc88a' }}>
                      {localTech.name}
                    </span>
                  </div>
                )}
                <div className="summary-divider" />
                <div className="summary-row total">
                  <span className="summary-label">Grand Total</span>
                  <span className="summary-value summary-grand-total">{getCartTotal()}</span>
                </div>
              </div>

              <button
                className="btn-confirm-pay"
                onClick={handleConfirmPayment}
                disabled={!termsAccepted || isProcessing}
              >
                {isProcessing
                  ? '⏳ Processing…'
                  : paymentMethod === 'COD'
                    ? '✅ Confirm Booking'
                    : '🟣 Pay via Khalti'}
              </button>

              <button
                className="btn-back-to-cart"
                onClick={() => navigate('/cart')}
                disabled={isProcessing}
              >
                Back to Cart
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Checkout;
