import { createBrowserRouter } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import AdminLayout from './components/layout/AdminLayout';
import RequireAuth from './guards/RequireAuth';
import RequireAdmin from './guards/RequireAdmin';

// Pages
import HomePage from './features/home/HomePage';
import ProductListPage from './features/products/ProductListPage';
import ProductDetailPage from './features/products/ProductDetailPage';
import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';
import CheckoutPage from './features/checkout/CheckoutPage';
import OrderDetailPage from './features/orders/OrderDetailPage';
import MyOrdersPage from './features/orders/MyOrdersPage';
import AccountPage from './features/account/AccountPage';
import AdminProductsPage from './features/admin/AdminProductsPage';
import AdminOrdersPage from './features/admin/AdminOrdersPage';
import AdminCategoriesPage from './features/admin/AdminCategoriesPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'produtos', element: <ProductListPage /> },
      { path: 'produtos/:slug', element: <ProductDetailPage /> },
      {
        path: 'checkout',
        element: <RequireAuth><CheckoutPage /></RequireAuth>,
      },
      {
        path: 'pedido/:id',
        element: <RequireAuth><OrderDetailPage /></RequireAuth>,
      },
      {
        path: 'minha-conta',
        element: <RequireAuth><AccountPage /></RequireAuth>,
      },
      {
        path: 'meus-pedidos',
        element: <RequireAuth><MyOrdersPage /></RequireAuth>,
      },
    ],
  },
  { path: '/login', element: <LoginPage /> },
  { path: '/cadastro', element: <RegisterPage /> },
  {
    path: '/admin',
    element: <RequireAdmin><AdminLayout /></RequireAdmin>,
    children: [
      { index: true, element: <AdminProductsPage /> },
      { path: 'produtos', element: <AdminProductsPage /> },
      { path: 'pedidos', element: <AdminOrdersPage /> },
      { path: 'categorias', element: <AdminCategoriesPage /> },
    ],
  },
]);
