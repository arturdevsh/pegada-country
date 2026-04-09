import { useCart as useCartStore } from '../store/selectors';
import { useUI } from '../store/selectors';
import { CartItem } from '../store/slices/cart.slice';

export function useCart() {
  const cart = useCartStore();
  const { addToast } = useUI();

  const addToCart = (item: CartItem) => {
    if (item.maxStock === 0) {
      addToast('Produto esgotado', 'error');
      return;
    }
    cart.addItem(item);
    addToast(`${item.name} adicionado ao carrinho`, 'success');
  };

  return { ...cart, addToCart };
}
