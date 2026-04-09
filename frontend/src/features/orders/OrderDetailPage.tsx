import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ordersApi } from '../../api/orders.api';
import { Order } from '../../types/models';
import { formatBRL } from '../../utils/currency';
import { formatDateTime } from '../../utils/date';
import { OrderStatusBadge } from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    ordersApi.getById(id).then(setOrder).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" className="text-brown" /></div>;
  if (!order) return <div className="container mx-auto px-4 py-20 text-center text-gray-400">Pedido não encontrado.</div>;

  const paymentData = order.paymentData as Record<string, string> | undefined;

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-2xl font-bold text-brown">Pedido</h1>
        <OrderStatusBadge status={order.status} />
      </div>

      <p className="text-sm text-gray-400 mb-6">#{order.id} · {formatDateTime(order.createdAt)}</p>

      {/* PIX QR Code */}
      {order.status === 'PENDING' && order.paymentMethod === 'PIX' && paymentData?.pixQrCodeBase64 && (
        <div className="bg-green-50 rounded-2xl p-6 text-center mb-6">
          <p className="font-semibold text-green-700 mb-4">Escaneie o QR Code para pagar via PIX</p>
          <img
            src={`data:image/png;base64,${paymentData.pixQrCodeBase64}`}
            alt="QR Code PIX"
            className="w-48 h-48 mx-auto"
          />
          {paymentData.pixQrCode && (
            <div className="mt-4">
              <p className="text-xs text-gray-500 mb-1">ou copie o código:</p>
              <code className="text-xs bg-white border rounded px-2 py-1 break-all">{paymentData.pixQrCode}</code>
            </div>
          )}
        </div>
      )}

      {/* Address */}
      <div className="bg-white rounded-2xl p-5 shadow-sm mb-4">
        <h2 className="font-semibold text-brown mb-2">Endereço de entrega</h2>
        <p className="text-sm text-gray-700">
          {order.address.street}, {order.address.number}
          {order.address.complement && `, ${order.address.complement}`}
        </p>
        <p className="text-sm text-gray-700">{order.address.district} — {order.address.city}/{order.address.state}</p>
        <p className="text-sm text-gray-700">CEP: {order.address.zipCode}</p>
      </div>

      {/* Items */}
      <div className="bg-white rounded-2xl p-5 shadow-sm mb-4">
        <h2 className="font-semibold text-brown mb-4">Itens</h2>
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-3 items-center">
              {item.product.images?.[0] && (
                <img src={item.product.images[0].url} alt={item.product.name} className="w-14 h-14 rounded-lg object-cover" />
              )}
              <div className="flex-1 text-sm">
                <p className="font-semibold">{item.product.name}</p>
                {item.variant && (
                  <p className="text-gray-400">{[item.variant.size, item.variant.color].filter(Boolean).join(' / ')}</p>
                )}
                <p className="text-gray-500">{item.quantity}x {formatBRL(Number(item.unitPrice))}</p>
              </div>
              <span className="font-bold text-brown">{formatBRL(Number(item.unitPrice) * item.quantity)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Total */}
      <div className="bg-white rounded-2xl p-5 shadow-sm flex justify-between items-center">
        <span className="font-semibold">Total</span>
        <span className="text-2xl font-bold text-brown">{formatBRL(Number(order.total))}</span>
      </div>

      <Link to="/meus-pedidos" className="block text-center text-sm text-brown hover:underline mt-6">
        ← Ver todos os pedidos
      </Link>
    </div>
  );
}
