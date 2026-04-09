import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productsApi } from '../../api/products.api';
import { categoriesApi } from '../../api/categories.api';
import { Product, Category } from '../../types/models';
import ProductGrid from '../../components/product/ProductGrid';
import Button from '../../components/ui/Button';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      productsApi.getProducts({ limit: 8, sort: 'newest' }),
      categoriesApi.getAll(),
    ]).then(([p, c]) => {
      setProducts(p.items);
      setCategories(c);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-brown text-white py-20 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-serif text-4xl md:text-6xl font-bold mb-4">
            Moda Country <span className="text-gold">Autêntica</span>
          </h1>
          <p className="text-white/70 text-lg mb-8 max-w-xl mx-auto">
            Chapéus, bonés, fivelas e roupas de qualidade para o seu estilo country. Direto de Corinto, MG.
          </p>
          <Link to="/produtos">
            <Button variant="secondary" size="lg">
              Ver Coleção
            </Button>
          </Link>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container mx-auto px-4 py-14">
          <h2 className="font-serif text-3xl font-bold text-brown mb-8 text-center">Categorias</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/produtos?category=${cat.slug}`}
                className="relative rounded-2xl overflow-hidden aspect-square group bg-brown-100"
              >
                {cat.imageUrl && (
                  <img src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                )}
                <div className="absolute inset-0 bg-black/40 flex items-end p-4">
                  <h3 className="font-serif font-bold text-white text-xl">{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <section className="container mx-auto px-4 py-14">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-serif text-3xl font-bold text-brown">Novidades</h2>
          <Link to="/produtos" className="text-sm text-brown hover:text-gold font-medium transition-colors">
            Ver todos →
          </Link>
        </div>
        <ProductGrid products={products} loading={loading} />
      </section>

      {/* Brand story */}
      <section className="bg-brown text-white py-16">
        <div className="container mx-auto px-4 md:flex items-center gap-12">
          <div className="md:w-1/2 mb-8 md:mb-0">
            <h2 className="font-serif text-3xl font-bold mb-4">Nossa <span className="text-gold">Essência</span></h2>
            <p className="text-white/70 leading-relaxed mb-4">
              A Pegada Country nasceu da paixão pela cultura sertaneja e country. Cada peça é escolhida com cuidado para trazer o melhor da moda country para você e sua família.
            </p>
            <p className="text-white/70 leading-relaxed">
              Estamos em Corinto, MG, mas levamos o estilo country para todo o Brasil.
            </p>
          </div>
          <div className="md:w-1/2 bg-white/10 rounded-2xl aspect-video flex items-center justify-center">
            <span className="text-white/30 text-6xl">🤠</span>
          </div>
        </div>
      </section>
    </div>
  );
}
