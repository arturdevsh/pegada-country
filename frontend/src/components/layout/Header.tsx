import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/selectors';
import { useCart } from '../../hooks/useCart';
import { useUI } from '../../store/selectors';
import { useAuth as useAuthActions } from '../../hooks/useAuth';
import CartDrawer from '../cart/CartDrawer';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { count, items } = useCart();
  const { openCart, isCartOpen, closeCart } = useUI();
  const { logout } = useAuthActions();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const navLink = 'text-sm font-medium hover:text-gold transition-colors';

  return (
    <>
      <header className={`sticky top-0 z-40 bg-brown text-white transition-shadow ${isScrolled ? 'shadow-lg' : ''}`}>
        <div className="container mx-auto px-4 flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="font-serif text-xl font-bold text-gold">
            Pegada Country
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <NavLink to="/" end className={navLink}>Início</NavLink>
            <NavLink to="/produtos" className={navLink}>Produtos</NavLink>
            {isAuthenticated && <NavLink to="/meus-pedidos" className={navLink}>Meus Pedidos</NavLink>}
            {isAdmin && <NavLink to="/admin" className={navLink}>Admin</NavLink>}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={openCart}
              className="relative p-2 hover:text-gold transition-colors"
              aria-label="Carrinho"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {count > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold text-brown text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </button>

            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/minha-conta" className="text-sm hover:text-gold transition-colors">
                  Olá, {user?.name.split(' ')[0]}
                </Link>
                <button onClick={logout} className="text-xs text-white/60 hover:text-white">Sair</button>
              </div>
            ) : (
              <Link to="/login" className="hidden md:block text-sm font-medium hover:text-gold transition-colors">
                Entrar
              </Link>
            )}

            {/* Mobile menu */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2"
              aria-label="Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden bg-brown-dark px-4 py-4 flex flex-col gap-3 border-t border-white/10">
            <NavLink to="/" end className={navLink} onClick={() => setMobileOpen(false)}>Início</NavLink>
            <NavLink to="/produtos" className={navLink} onClick={() => setMobileOpen(false)}>Produtos</NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/meus-pedidos" className={navLink} onClick={() => setMobileOpen(false)}>Meus Pedidos</NavLink>
                <NavLink to="/minha-conta" className={navLink} onClick={() => setMobileOpen(false)}>Minha Conta</NavLink>
                {isAdmin && <NavLink to="/admin" className={navLink} onClick={() => setMobileOpen(false)}>Admin</NavLink>}
                <button onClick={() => { logout(); setMobileOpen(false); }} className="text-left text-sm text-white/70">Sair</button>
              </>
            )}
            {!isAuthenticated && (
              <NavLink to="/login" className={navLink} onClick={() => setMobileOpen(false)}>Entrar / Cadastrar</NavLink>
            )}
          </div>
        )}
      </header>

      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
    </>
  );
}
