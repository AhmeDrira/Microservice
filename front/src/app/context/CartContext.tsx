import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const CART_STORAGE_KEY = 'marketplace_cart_v1';

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  sellerName: string;
}

interface AddToCartPayload {
  productId: number;
  name: string;
  price: number;
  sellerName: string;
}

interface CartContextValue {
  items: CartItem[];
  itemsCount: number;
  addItem: (payload: AddToCartPayload) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((item) => {
        const row = item as Partial<CartItem>;
        return {
          productId: Number(row.productId ?? 0),
          name: String(row.name ?? ''),
          price: Number(row.price ?? 0),
          quantity: Math.max(1, Number(row.quantity ?? 1)),
          sellerName: String(row.sellerName ?? ''),
        };
      })
      .filter((item) => item.productId > 0 && item.name);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readStoredCart());

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (payload: AddToCartPayload) => {
    setItems((current) => {
      const existing = current.find((item) => item.productId === payload.productId);

      if (!existing) {
        return [...current, { ...payload, quantity: 1 }];
      }

      return current.map((item) =>
        item.productId === payload.productId
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      );
    });
  };

  const updateQuantity = (productId: number, quantity: number) => {
    setItems((current) => {
      if (quantity <= 0) {
        return current.filter((item) => item.productId !== productId);
      }

      return current.map((item) =>
        item.productId === productId
          ? { ...item, quantity }
          : item,
      );
    });
  };

  const removeItem = (productId: number) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemsCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemsCount,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }

  return context;
}
