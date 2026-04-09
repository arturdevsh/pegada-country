import { CartItem as CartItemType } from '../../store/slices/cart.slice';
import { formatBRL } from '../../utils/currency';
import { useCart } from '../../hooks/useCart';

export default function CartItem({ item }: { item: CartItemType }) {
  const { removeItem, updateQuantity } = useCart();

  return (
    <div className="flex gap-3 py-3 border-b border-gray-100">
      {/* Image */}
      <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
        {item.image ? (
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gray-200" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 line-clamp-1">{item.name}</p>
        {(item.size || item.color) && (
          <p className="text-xs text-gray-500">{[item.size, item.color].filter(Boolean).join(' / ')}</p>
        )}
        <p className="text-sm font-bold text-brown mt-1">{formatBRL(item.price)}</p>

        {/* Quantity */}
        <div className="flex items-center gap-2 mt-1">
          <button
            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
            className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center text-sm hover:border-brown"
          >
            -
          </button>
          <span className="text-sm w-6 text-center">{item.quantity}</span>
          <button
            onClick={() => updateQuantity(item.variantId, Math.min(item.quantity + 1, item.maxStock))}
            disabled={item.quantity >= item.maxStock}
            className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center text-sm hover:border-brown disabled:opacity-30"
          >
            +
          </button>
        </div>
      </div>

      {/* Remove */}
      <button
        onClick={() => removeItem(item.variantId)}
        className="text-gray-300 hover:text-red-400 transition-colors self-start mt-1"
        aria-label="Remover"
      >
        ✕
      </button>
    </div>
  );
}
