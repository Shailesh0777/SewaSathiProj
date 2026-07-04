import { apiClient } from '../../config/apiClient';

export type PaymentMethod = 'COD' | 'ESEWA' | 'KHALTI' | 'FONEPAY';

export interface InitiatePaymentResponse {
  id: number;
  amount: number;
  paymentMethod: string;
  status: string;
  bookingId: number;
}

export interface VerifyPayload {
  bookingId: number;
  refId?: string;    // eSewa refId
  token?: string;    // Khalti token
  amount: number;
}

// ── eSewa config ──────────────────────────────────────────────────────────────
// Test credentials — replace with live in production
const ESEWA_MERCHANT_CODE = 'EPAYTEST';
const ESEWA_TEST_URL       = 'https://uat.esewa.com.np/epay/main';

// ── Khalti config ─────────────────────────────────────────────────────────────
const KHALTI_TEST_PUBLIC_KEY = 'test_public_key_dc74e0fd57cb46cd93832aee0a390234';

// ── API calls ─────────────────────────────────────────────────────────────────

/** Step 1: tell backend to create a PENDING payment record */
export async function initiatePayment(bookingId: number, method: PaymentMethod) {
  const res = await apiClient.post<InitiatePaymentResponse>('/payments/initiate', {
    bookingId,
    paymentMethod: method,
  });
  if (!res.success || !res.data) throw new Error(res.error ?? 'Payment initiation failed');
  return res.data;
}

/** Step 2a: verify eSewa payment with backend */
export async function verifyEsewa(payload: VerifyPayload) {
  const res = await apiClient.post('/esewa/verify', {
    bookingId: payload.bookingId,
    amount:    payload.amount,
    refId:     payload.refId,
  });
  if (!res.success) throw new Error(res.error ?? 'eSewa verification failed');
  return res;
}

/** Step 2b: verify Khalti payment with backend */
export async function verifyKhalti(payload: VerifyPayload) {
  const res = await apiClient.post('/khalti/verify', {
    bookingId: payload.bookingId,
    amount:    payload.amount,
    token:     payload.token,
  });
  if (!res.success) throw new Error(res.error ?? 'Khalti verification failed');
  return res;
}

// ── Gateway redirects ─────────────────────────────────────────────────────────

/**
 * Redirect customer to eSewa test gateway.
 * After payment eSewa redirects back to successUrl with ?refId=...&amt=...
 */
export function redirectToEsewa(params: {
  amount: number;
  bookingId: number;
  successUrl: string;
  failureUrl: string;
}) {
  const form      = document.createElement('form');
  form.method     = 'POST';
  form.action     = ESEWA_TEST_URL;

  const fields: Record<string, string> = {
    amt:         String(params.amount),
    psc:         '0',
    pdc:         '0',
    txAmt:       '0',
    tAmt:        String(params.amount),
    pid:         `SEWASATHI-${params.bookingId}-${Date.now()}`,
    scd:         ESEWA_MERCHANT_CODE,
    su:          params.successUrl,
    fu:          params.failureUrl,
  };

  for (const [name, value] of Object.entries(fields)) {
    const input   = document.createElement('input');
    input.type    = 'hidden';
    input.name    = name;
    input.value   = value;
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
}

/**
 * Load Khalti checkout widget and open it.
 * On success Khalti calls the onSuccess callback with the token.
 */
export function openKhaltiWidget(params: {
  amount: number;          // in paisa (multiply Rs by 100)
  bookingId: number;
  productName: string;
  onSuccess: (token: string, amount: number) => void;
  onError: (err: unknown) => void;
}) {
  // Dynamically load Khalti script if not already loaded
  if (!document.getElementById('khalti-script')) {
    const script    = document.createElement('script');
    script.id       = 'khalti-script';
    script.src      = 'https://khalti.s3.ap-south-1.amazonaws.com/KPG/dist/2020.12.17.0.0.0/khalti-checkout.iffe.js';
    script.onload   = () => initKhalti(params);
    document.head.appendChild(script);
  } else {
    initKhalti(params);
  }
}

function initKhalti(params: {
  amount: number;
  bookingId: number;
  productName: string;
  onSuccess: (token: string, amount: number) => void;
  onError: (err: unknown) => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const KhaltiCheckout = (window as any).KhaltiCheckout;
  if (!KhaltiCheckout) { params.onError(new Error('Khalti not loaded')); return; }

  const checkout = new KhaltiCheckout({
    publicKey: KHALTI_TEST_PUBLIC_KEY,
    productIdentity: String(params.bookingId),
    productName:     params.productName,
    productUrl:      window.location.href,
    paymentPreference: ['KHALTI', 'EBANKING', 'MOBILE_BANKING', 'CONNECT_IPS', 'SCT'],
    eventHandler: {
      onSuccess(payload: { token: string; amount: number }) {
        checkout.hide();
        params.onSuccess(payload.token, payload.amount);
      },
      onError: params.onError,
      onClose() { /* user closed */ },
    },
  });

  checkout.show({ amount: params.amount * 100 }); // Khalti uses paisa
}