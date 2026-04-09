import { useEffect, useState } from 'react';
import { adminApi } from '../../api/admin.api';
import { Order, OrderStatus } from '../../types/models';
import { formatBRL } from '../../utils/currency';
import { formatDateTime } from '../../utils/date';
import { OrderStatusBadge } from '../../components/ui/Badge';
import { useUI } from '../../store/selectors';
import Spinner from '../../components/ui/Spinner';
import Pagination from '../../components/ui/Pagination';

const ALL_STATUSES: OrderStatus[] = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { addToast } = useUI();

  const loadOrders = () => {
    setLoading(true);
    adminApi.getOrders(statusFilter || undefined, page)
      .then((d) => { setOrders(d.items); setTotalPages(d.meta.totalPages); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadOrders(); }, [statusFilter, page]);

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    try {
      await adminApi.updateOrderStatus(id, status);
      addToast('Status atualizado', 'success');
      loadOrders();
    } catch {
      addToast('Erro ao atualizar status', 'error');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-2xl font-bold text-brown">Pedidos</h1>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">Todos os status</option>
          {ALL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner className="text-brown" /></div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-3">Pedido</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Atualizar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">#{order.id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3">{order.user?.name}<br /><span className="text-gray-400 text-xs">{order.user?.email}</span></td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{formatDateTime(order.createdAt)}</td>
                  <td className="px-4 py-3 font-semibold text-brown">{formatBRL(Number(order.total))}</td>
                  <td className="px-4 py-3"><OrderStatusBadge status={order.status} /></td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      className="border rounded px-2 py-1 text-xs"
                    >
                      {ALL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
