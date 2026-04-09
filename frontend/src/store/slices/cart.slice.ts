import { StateCreator } from 'zustand';

export interface CartItem {
  variantId: string;
  productId: string;
  name: string;
  image?: string;
  size?: string;
  color?: string;
  price: number;
  quantity: number;
  maxStock: number;
}

export interface CartSlice {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getCount: () => number;
}

export const createCartSlice: StateCreator<CartSlice, [], [], CartSlice> = (set, get) => ({
  items: [],

  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((i) => i.variantId === item.variantId);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.variantId === item.variantId
              ? { ...i, quantity: Math.min(i.quantity + item.quantity, i.maxStock) }
              : i,
          ),
        };
      }
      return { items: [...state.items, item] };
    }),

  removeItem: (variantId) =>
    set((state) => ({ items: state.items.filter((i) => i.variantId !== variantId) })),

  updateQuantity: (variantId, quantity) =>
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((i) => i.variantId !== variantId) };
      }
      return {
        items: state.items.map((i) =>
          i.variantId === variantId ? { ...i, quantity: Math.min(quantity, i.maxStock) } : i,
        ),
      };
    }),

  clearCart: () => set({ items: [] }),

  getTotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),

  getCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
});
