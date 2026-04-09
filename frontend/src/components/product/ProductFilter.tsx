import { useEffect, useState } from 'react';
import { Category } from '../../types/models';
import { categoriesApi } from '../../api/categories.api';
import { useDebounce } from '../../hooks/useDebounce';

interface Filters {
  category?: string;
  q?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
}

interface ProductFilterProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export default function ProductFilter({ filters, onChange }: ProductFilterProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState(filters.q ?? '');
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    categoriesApi.getAll().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    if (debouncedSearch !== filters.q) {
      onChange({ ...filters, q: debouncedSearch || undefined });
    }
  }, [debouncedSearch]);

  return (
    <aside className="space-y-6">
      {/* Search */}
      <div>
        <label className="block text-sm font-semibold text-brown mb-2">Buscar</label>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Nome do produto..."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brown"
        />
      </div>

      {/* Categories */}
      <div>
        <label className="block text-sm font-semibold text-brown mb-2">Categoria</label>
        <div className="space-y-1">
          <button
            onClick={() => onChange({ ...filters, category: undefined })}
            className={`block w-full text-left px-2 py-1.5 rounded text-sm transition-colors ${!filters.category ? 'text-brown font-semibold' : 'text-gray-600 hover:text-brown'}`}
          >
            Todas
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => onChange({ ...filters, category: c.slug })}
              className={`block w-full text-left px-2 py-1.5 rounded text-sm transition-colors ${filters.category === c.slug ? 'text-brown font-semibold' : 'text-gray-600 hover:text-brown'}`}
            >
              {c.name} {c._count ? `(${c._count.products})` : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div>
        <label className="block text-sm font-semibold text-brown mb-2">Preço</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Mín"
            value={filters.minPrice ?? ''}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value || undefined })}
            className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm focus:outline-none focus:border-brown"
          />
          <input
            type="number"
            placeholder="Máx"
            value={filters.maxPrice ?? ''}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value || undefined })}
            className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm focus:outline-none focus:border-brown"
          />
        </div>
      </div>

      {/* Sort */}
      <div>
        <label className="block text-sm font-semibold text-brown mb-2">Ordenar</label>
        <select
          value={filters.sort ?? 'newest'}
          onChange={(e) => onChange({ ...filters, sort: e.target.value })}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brown"
        >
          <option value="newest">Mais recentes</option>
          <option value="price_asc">Menor preço</option>
          <option value="price_desc">Maior preço</option>
          <option value="name_asc">Nome A-Z</option>
        </select>
      </div>
    </aside>
  );
}
