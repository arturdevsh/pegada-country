import { Link } from 'react-router-dom';
import { Product } from '../../types/models';
import { formatBRL } from '../../utils/currency';
import { useCart } from '../../hooks/useCart';
import StockBadge from './StockBadge';
import Button from '../ui/Button';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const firstImage = product.images?.[0];
  const isOutOfStock = product.stock === 0;
  const firstVariant = product.variants?.[0];

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!firstVariant || isOutOfStock) return;
    addToCart({
      variantId: firstVariant.id,
      productId: product.id,
      name: product.name,
      image: firstImage?.url,
      size: firstVariant.size,
      color: firstVariant.color,
      price: Number(product.price),
      quantity: 1,
      maxStock: firstVariant.stock,
    });
  };

  return (
    <Link to={`/produtos/${product.slug}`} className="group block">
      <div className="card hover:shadow-md transition-shadow">
        {/* Image */}
        <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
          {firstImage ? (
            <img
              src={firstImage.url}
              alt={firstImage.alt ?? product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
              </svg>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs text-brown/60 mb-1">{product.category?.name}</p>
          <h3 className="font-serif font-semibold text-gray-900 line-clamp-2 mb-2">{product.name}</h3>
          <div className="flex items-center justify-between">
            <span className="text-brown font-bold text-lg">{formatBRL(Number(product.price))}</span>
            <StockBadge stock={product.stock} />
          </div>
          <Button
            size="sm"
            variant={isOutOfStock ? 'ghost' : 'primary'}
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="w-full mt-3"
          >
            {isOutOfStock ? 'Esgotado' : 'Adicionar'}
          </Button>
        </div>
      </div>
    </Link>
  );
}
