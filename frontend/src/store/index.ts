import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthSlice, createAuthSlice } from './slices/auth.slice';
import { CartSlice, createCartSlice } from './slices/cart.slice';
import { UISlice, createUISlice } from './slices/ui.slice';

type StoreState = AuthSlice & CartSlice & UISlice;

export const useStore = create<StoreState>()(
  persist(
    (...a) => ({
      ...createAuthSlice(...a),
      ...createCartSlice(...a),
      ...createUISlice(...a),
    }),
    {
      name: 'pegada-store',
      // Only persist cart items — auth restores via cookie, UI is ephemeral
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
