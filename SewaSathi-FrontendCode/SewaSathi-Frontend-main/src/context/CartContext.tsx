import React, { createContext, useState, type ReactNode } from 'react';

export interface CartItem {
  serviceId: number;
  title: string;
  provider: string;
  price: string;
  image: string;
  quantity: number;
  date: string;
  time: string;
  notes: string;
  total: string;
}

export interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (serviceId: number) => void;
  updateCartItem: (serviceId: number, updates: Partial<CartItem>) => void;
  clearCart: () => void;
  getCartTotal: () => string;
  getCartCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
export { CartContext };

// 👇 Fixed: single helper to parse any price string correctly
const parsePrice = (value: string | number): number => {
  if (typeof value === 'number') return value;
  // Remove "Rs.", commas, spaces, then parse
  const cleaned = String(value).replace(/Rs\.?\s*/gi, '').replace(/,/g, '').trim();
  return parseFloat(cleaned) || 0;
};

// 👇 Fixed: format price consistently
const formatPrice = (amount: number): string => {
  return `Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const savedCart = localStorage.getItem('cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  const addToCart = (item: CartItem) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(cartItem => cartItem.serviceId === item.serviceId);

      let updatedItems: CartItem[];
      if (existingItem) {
        updatedItems = prevItems.map(cartItem =>
          cartItem.serviceId === item.serviceId
            ? {
                ...cartItem,
                quantity: cartItem.quantity + item.quantity,
                // 👇 Fixed: use parsePrice helper
                total: formatPrice(parsePrice(cartItem.total) + parsePrice(item.total)),
              }
            : cartItem
        );
      } else {
        // 👇 Fixed: normalize total format on add
        updatedItems = [...prevItems, {
          ...item,
          total: formatPrice(parsePrice(item.total)),
          price: formatPrice(parsePrice(item.price)),
        }];
      }

      localStorage.setItem('cart', JSON.stringify(updatedItems));
      return updatedItems;
    });
  };

  const removeFromCart = (serviceId: number) => {
    setCartItems(prevItems => {
      const updatedItems = prevItems.filter(item => item.serviceId !== serviceId);
      localStorage.setItem('cart', JSON.stringify(updatedItems));
      return updatedItems;
    });
  };

  const updateCartItem = (serviceId: number, updates: Partial<CartItem>) => {
    setCartItems(prevItems => {
      const updatedItems = prevItems.map(item =>
        item.serviceId === serviceId ? { ...item, ...updates } : item
      );
      localStorage.setItem('cart', JSON.stringify(updatedItems));
      return updatedItems;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cart');
  };

  const getCartTotal = (): string => {
    const total = cartItems.reduce((sum, item) => {
      // 👇 Fixed: use parsePrice helper
      return sum + parsePrice(item.total);
    }, 0);
    return formatPrice(total);
  };

  const getCartCount = (): number => cartItems.length;

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateCartItem,
      clearCart,
      getCartTotal,
      getCartCount,
    }}>
      {children}
    </CartContext.Provider>
  );
};