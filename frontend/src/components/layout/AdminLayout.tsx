import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth as useAuthActions } from '../../hooks/useAuth';
import { cn } from '../../utils/cn';

const navItems = [
  { to: '/admin/produtos', label: 'Produtos' },
  { to: '/admin/pedidos', label: 'Pedidos' },
  { to: '/admin/categorias', label: 'Categorias' },
];

export default function AdminLayout() {
  const { logout } = useAuthActions();

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-56 bg-brown text-white flex flex-col">
        <div className="p-5 border-b border-white/10">
          <NavLink to="/" className="font-serif text-lg font-bold text-gold">Pegada Country</NavLink>
          <p className="text-xs text-white/50 mt-1">Painel Admin</p>
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-1">
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive ? 'bg-gold text-brown' : 'text-white/80 hover:bg-white/10',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button onClick={logout} className="text-xs text-white/50 hover:text-white">Sair</button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
