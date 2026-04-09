import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '../../api/orders.api';
import { Order } from '../../types/models';
import { formatBRL } from '../../utils/currency';
import { formatDate } from '../../utils/date';
import { OrderStatusBadge } from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import Pagination from '../../components/ui/Pagination';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    ordersApi.getMyOrders(page)
      .then((data) => { setOrders(data.items); setTotalPages(data.meta.totalPages); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="font-serif text-3xl font-bold text-brown mb-8">Meus Pedidos</h1>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" className="text-brown" /></div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="mb-4">Você ainda não fez nenhum pedido.</p>
          <Link to="/produtos" className="text-brown font-semibold hover:underline">Ver produtos →</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link key={order.id} to={`/pedido/${order.id}`} className="block bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">#{order.id.slice(-8).toUpperCase()}</span>
                <OrderStatusBadge status={order.status} />
              </div>
              <p className="text-sm text-gray-500 mb-3">{formatDate(order.createdAt)}</p>
              <div className="flex gap-2 mb-3">
                {order.items.slice(0, 3).map((item) => (
                  item.product.images?.[0] && (
                    <img key={item.id} src={item.product.images[0].url} alt={item.product.name} className="w-12 h-12 rounded-lg object-cover" />
                  )
                ))}
                {order.items.length > 3 && <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-400">+{order.items.length - 3}</div>}
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">{order.items.length} {order.items.length === 1 ? 'item' : 'itens'}</span>
                <span className="font-bold text-brown">{formatBRL(Number(order.total))}</span>
              </div>
            </Link>
          ))}
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
