import { ProductVariant } from '../../types/models';
import { cn } from '../../utils/cn';

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariantId: string | null;
  onSelect: (variantId: string) => void;
}

export default function VariantSelector({ variants, selectedVariantId, onSelect }: VariantSelectorProps) {
  // Group variants by size
  const sizes = [...new Set(variants.map((v) => v.size).filter(Boolean))];
  const colors = [...new Set(variants.map((v) => v.color).filter(Boolean))];

  const selectedVariant = variants.find((v) => v.id === selectedVariantId);

  const isAvailable = (size?: string | null, color?: string | null) =>
    variants.some(
      (v) =>
        (size === undefined || v.size === size) &&
        (color === undefined || v.color === color) &&
        v.stock > 0,
    );

  const findVariant = (size?: string | null, color?: string | null) =>
    variants.find(
      (v) =>
        (size ? v.size === size : true) &&
        (color ? v.color === color : true),
    );

  const handleSizeClick = (size: string) => {
    const variant = variants.find(
      (v) => v.size === size && (selectedVariant?.color ? v.color === selectedVariant.color : true),
    ) ?? findVariant(size);
    if (variant) onSelect(variant.id);
  };

  const handleColorClick = (color: string) => {
    const variant = variants.find(
      (v) => v.color === color && (selectedVariant?.size ? v.size === selectedVariant.size : true),
    ) ?? findVariant(undefined, color);
    if (variant) onSelect(variant.id);
  };

  return (
    <div className="space-y-4">
      {sizes.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">
            Tamanho {selectedVariant?.size && <span className="font-normal text-brown">— {selectedVariant.size}</span>}
          </p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const available = isAvailable(size);
              const selected = selectedVariant?.size === size;
              return (
                <button
                  key={size}
                  onClick={() => handleSizeClick(size!)}
                  disabled={!available}
                  className={cn(
                    'px-4 py-2 border-2 rounded-lg text-sm font-medium transition-colors',
                    selected ? 'border-brown bg-brown text-white' : 'border-gray-200 hover:border-brown',
                    !available && 'opacity-40 cursor-not-allowed line-through',
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {colors.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-2">
            Cor {selectedVariant?.color && <span className="font-normal text-brown">— {selectedVariant.color}</span>}
          </p>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const available = isAvailable(undefined, color);
              const selected = selectedVariant?.color === color;
              return (
                <button
                  key={color}
                  onClick={() => handleColorClick(color!)}
                  disabled={!available}
                  className={cn(
                    'px-4 py-2 border-2 rounded-lg text-sm font-medium transition-colors',
                    selected ? 'border-brown bg-brown text-white' : 'border-gray-200 hover:border-brown',
                    !available && 'opacity-40 cursor-not-allowed line-through',
                  )}
                >
                  {color}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
