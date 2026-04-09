import { StoreApi } from 'zustand';
import { useStore } from './index';

// Auth selectors
export const selectUser = (s: ReturnType<typeof useStore.getState>) => s.user;
export const selectAccessToken = (s: ReturnType<typeof useStore.getState>) => s.accessToken;
export const selectIsAuthenticated = (s: ReturnType<typeof useStore.getState>) => !!s.user;
export const selectIsAdmin = (s: ReturnType<typeof useStore.getState>) => s.user?.role === 'ADMIN';
export const selectIsInitialized = (s: ReturnType<typeof useStore.getState>) => s.isInitialized;

// Cart selectors
export const selectCartItems = (s: ReturnType<typeof useStore.getState>) => s.items;
export const selectCartCount = (s: ReturnType<typeof useStore.getState>) => s.getCount();
export const selectCartTotal = (s: ReturnType<typeof useStore.getState>) => s.getTotal();

// UI selectors
export const selectIsCartOpen = (s: ReturnType<typeof useStore.getState>) => s.isCartOpen;
export const selectToasts = (s: ReturnType<typeof useStore.getState>) => s.toasts;
export const selectCsrfToken = (s: ReturnType<typeof useStore.getState>) => s.csrfToken;

// Typed hooks for convenience
export const useAuth = () =>
  useStore((s) => ({
    user: s.user,
    isAuthenticated: !!s.user,
    isAdmin: s.user?.role === 'ADMIN',
    isInitialized: s.isInitialized,
    setAuth: s.setAuth,
    clearAuth: s.clearAuth,
    setInitialized: s.setInitialized,
    accessToken: s.accessToken,
  }));

export const useCart = () =>
  useStore((s) => ({
    items: s.items,
    count: s.getCount(),
    total: s.getTotal(),
    addItem: s.addItem,
    removeItem: s.removeItem,
    updateQuantity: s.updateQuantity,
    clearCart: s.clearCart,
  }));

export const useUI = () =>
  useStore((s) => ({
    isCartOpen: s.isCartOpen,
    toasts: s.toasts,
    csrfToken: s.csrfToken,
    openCart: s.openCart,
    closeCart: s.closeCart,
    addToast: s.addToast,
    removeToast: s.removeToast,
    setCsrfToken: s.setCsrfToken,
  }));
