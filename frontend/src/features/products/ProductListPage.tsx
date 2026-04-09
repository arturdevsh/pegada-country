import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productsApi } from '../../api/products.api';
import { Product } from '../../types/models';
import ProductGrid from '../../components/product/ProductGrid';
import ProductFilter from '../../components/product/ProductFilter';
import Pagination from '../../components/ui/Pagination';

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const filters = {
    category: searchParams.get('category') ?? undefined,
    q: searchParams.get('q') ?? undefined,
    minPrice: searchParams.get('minPrice') ?? undefined,
    maxPrice: searchParams.get('maxPrice') ?? undefined,
    sort: searchParams.get('sort') ?? undefined,
  };
  const page = parseInt(searchParams.get('page') ?? '1', 10);

  useEffect(() => {
    setLoading(true);
    productsApi
      .getProducts({ ...filters, page, limit: 20, sort: (filters.sort as never) })
      .then((data) => {
        setProducts(data.items);
        setTotalPages(data.meta.totalPages);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [searchParams.toString()]);

  const updateFilters = (newFilters: typeof filters) => {
    const params = new URLSearchParams();
    Object.entries({ ...newFilters, page: '1' }).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-serif text-3xl font-bold text-brown mb-8">Produtos</h1>
      <div className="flex gap-8">
        {/* Filter sidebar */}
        <div className="hidden md:block w-56 flex-shrink-0">
          <ProductFilter filters={filters} onChange={updateFilters} />
        </div>

        {/* Products */}
        <div className="flex-1">
          <ProductGrid products={products} loading={loading} />
          {!loading && (
            <div className="mt-8">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={(p) => {
                  const params = new URLSearchParams(searchParams);
                  params.set('page', String(p));
                  setSearchParams(params);
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
