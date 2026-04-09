import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productsApi } from '../../api/products.api';
import { Product, ProductVariant } from '../../types/models';
import ProductImageGallery from '../../components/product/ProductImageGallery';
import VariantSelector from '../../components/product/VariantSelector';
import StockBadge from '../../components/product/StockBadge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { formatBRL } from '../../utils/currency';
import { useCart } from '../../hooks/useCart';
import { useUI } from '../../store/selectors';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { openCart } = useUI();

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    productsApi.getBySlug(slug)
      .then((p) => {
        setProduct(p);
        if (p.variants?.length > 0) {
          const inStock = p.variants.find((v) => v.stock > 0);
          setSelectedVariantId(inStock?.id ?? p.variants[0].id);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" className="text-brown" /></div>;
  if (!product) return <div className="container mx-auto px-4 py-20 text-center text-gray-400">Produto não encontrado.</div>;

  const selectedVariant: ProductVariant | undefined = product.variants.find((v) => v.id === selectedVariantId);
  const effectiveStock = selectedVariant?.stock ?? product.stock;

  const handleAddToCart = () => {
    if (!selectedVariant) return;
    addToCart({
      variantId: selectedVariant.id,
      productId: product.id,
      name: product.name,
      image: product.images[0]?.url,
      size: selectedVariant.size,
      color: selectedVariant.color,
      price: Number(product.price),
      quantity,
      maxStock: selectedVariant.stock,
    });
    openCart();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-400 mb-6 flex gap-2">
        <Link to="/" className="hover:text-brown">Início</Link>
        <span>/</span>
        <Link to="/produtos" className="hover:text-brown">Produtos</Link>
        <span>/</span>
        <Link to={`/produtos?category=${product.category.slug}`} className="hover:text-brown">{product.category.name}</Link>
        <span>/</span>
        <span className="text-gray-600">{product.name}</span>
      </nav>

      <div className="md:flex gap-12">
        {/* Gallery */}
        <div className="md:w-1/2 mb-8 md:mb-0">
          <ProductImageGallery images={product.images} productName={product.name} />
        </div>

        {/* Info */}
        <div className="md:w-1/2">
          <p className="text-sm text-brown/60 mb-2">{product.category.name}</p>
          <h1 className="font-serif text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl font-bold text-brown">{formatBRL(Number(product.price))}</span>
            <StockBadge stock={effectiveStock} />
          </div>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="mb-6">
              <VariantSelector
                variants={product.variants}
                selectedVariantId={selectedVariantId}
                onSelect={setSelectedVariantId}
              />
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-4 mb-6">
            <span className="text-sm font-semibold text-gray-700">Quantidade:</span>
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2 hover:bg-gray-50 text-gray-600"
              >-</button>
              <span className="px-4 py-2 font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(effectiveStock, q + 1))}
                disabled={quantity >= effectiveStock}
                className="px-3 py-2 hover:bg-gray-50 text-gray-600 disabled:opacity-30"
              >+</button>
            </div>
          </div>

          <Button
            size="lg"
            className="w-full mb-4"
            disabled={effectiveStock === 0}
            onClick={handleAddToCart}
          >
            {effectiveStock === 0 ? 'Produto Esgotado' : 'Adicionar ao Carrinho'}
          </Button>

          {/* Description */}
          <div className="mt-8 border-t pt-6">
            <h2 className="font-serif text-lg font-bold mb-3">Descrição</h2>
            <p className="text-gray-600 leading-relaxed">{product.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
