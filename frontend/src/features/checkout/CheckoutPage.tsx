import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../store/selectors';
import { ordersApi } from '../../api/orders.api';
import { useUI } from '../../store/selectors';
import { Address } from '../../types/models';
import { formatBRL } from '../../utils/currency';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { apiFetch } from '../../api/client';

// Step indicator
function StepIndicator({ step }: { step: number }) {
  const steps = ['Endereço', 'Pagamento', 'Revisão'];
  return (
    <div className="flex items-center justify-center mb-10">
      {steps.map((label, i) => (
        <div key={label} className="flex items-center">
          <div className={`flex flex-col items-center ${i < step - 1 ? 'text-brown' : i === step - 1 ? 'text-brown' : 'text-gray-300'}`}>
            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold
              ${i < step - 1 ? 'bg-gold border-gold text-brown' : i === step - 1 ? 'bg-brown border-brown text-white' : 'border-gray-200 text-gray-300'}`}>
              {i < step - 1 ? '✓' : i + 1}
            </div>
            <span className="text-xs mt-1 hidden sm:block">{label}</span>
          </div>
          {i < steps.length - 1 && (
            <div className={`w-12 sm:w-20 h-0.5 mx-2 ${i < step - 1 ? 'bg-gold' : 'bg-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

// Address step
function AddressStep({ onNext }: { onNext: (address: Address) => void }) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ street: '', number: '', complement: '', district: '', city: '', state: '', zipCode: '', isDefault: false });

  useState(() => {
    apiFetch<Address[]>('/addresses').then((a) => {
      setAddresses(a);
      const def = a.find((x) => x.isDefault);
      if (def) setSelected(def.id);
    }).catch(() => {}).finally(() => setLoading(false));
  });

  const handleSubmitAddress = async () => {
    try {
      const newAddr = await apiFetch<Address>('/addresses', { method: 'POST', body: JSON.stringify(form) });
      setAddresses((prev) => [...prev, newAddr]);
      setSelected(newAddr.id);
      setShowForm(false);
    } catch {}
  };

  if (loading) return <div className="flex justify-center py-10"><Spinner className="text-brown" /></div>;

  const selectedAddr = addresses.find((a) => a.id === selected);

  return (
    <div className="space-y-4">
      {addresses.map((addr) => (
        <label key={addr.id} className={`flex gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${selected === addr.id ? 'border-brown bg-brown-50' : 'border-gray-200 hover:border-brown/40'}`}>
          <input type="radio" name="address" value={addr.id} checked={selected === addr.id} onChange={() => setSelected(addr.id)} className="mt-1" />
          <div className="text-sm">
            <p className="font-semibold">{addr.street}, {addr.number}</p>
            {addr.complement && <p>{addr.complement}</p>}
            <p>{addr.district} — {addr.city}/{addr.state}</p>
            <p>CEP: {addr.zipCode}</p>
          </div>
        </label>
      ))}

      {showForm ? (
        <div className="border rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <input placeholder="Rua" className="w-full border rounded-lg px-3 py-2 text-sm" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} />
            </div>
            <input placeholder="Nº" className="border rounded-lg px-3 py-2 text-sm" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
          </div>
          <input placeholder="Complemento" className="w-full border rounded-lg px-3 py-2 text-sm" value={form.complement} onChange={(e) => setForm({ ...form, complement: e.target.value })} />
          <input placeholder="Bairro" className="w-full border rounded-lg px-3 py-2 text-sm" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Cidade" className="border rounded-lg px-3 py-2 text-sm" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input placeholder="UF" maxLength={2} className="border rounded-lg px-3 py-2 text-sm" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value.toUpperCase() })} />
          </div>
          <input placeholder="CEP (só números)" maxLength={8} className="w-full border rounded-lg px-3 py-2 text-sm" value={form.zipCode} onChange={(e) => setForm({ ...form, zipCode: e.target.value.replace(/\D/g, '') })} />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSubmitAddress}>Salvar endereço</Button>
            <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShowForm(true)} className="text-sm text-brown font-semibold hover:underline">+ Novo endereço</button>
      )}

      <Button className="w-full mt-4" disabled={!selected} onClick={() => selectedAddr && onNext(selectedAddr)}>
        Continuar para Pagamento
      </Button>
    </div>
  );
}

// Payment step
function PaymentStep({ onNext }: { onNext: (method: string, cardData?: Record<string, unknown>) => void }) {
  const [method, setMethod] = useState<'PIX' | 'CREDIT_CARD'>('PIX');

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        {(['PIX', 'CREDIT_CARD'] as const).map((m) => (
          <button key={m} onClick={() => setMethod(m)}
            className={`flex-1 p-4 border-2 rounded-xl text-sm font-semibold transition-colors ${method === m ? 'border-brown bg-brown-50 text-brown' : 'border-gray-200 text-gray-500'}`}>
            {m === 'PIX' ? '⚡ PIX' : '💳 Cartão de Crédito'}
          </button>
        ))}
      </div>

      {method === 'PIX' && (
        <div className="p-4 bg-green-50 rounded-xl text-sm text-green-700">
          <p className="font-semibold mb-1">Pagamento via PIX</p>
          <p>O QR Code será gerado após a confirmação do pedido. Você terá 30 minutos para realizar o pagamento.</p>
        </div>
      )}

      {method === 'CREDIT_CARD' && (
        <div className="p-4 bg-blue-50 rounded-xl text-sm text-blue-700">
          <p className="font-semibold mb-1">Cartão de Crédito</p>
          <p>Os dados do cartão são processados de forma segura pelo Mercado Pago. Complete o pagamento na próxima etapa.</p>
        </div>
      )}

      <Button className="w-full" onClick={() => onNext(method)}>
        Continuar para Revisão
      </Button>
    </div>
  );
}

// Review step
function ReviewStep({
  address,
  paymentMethod,
  onConfirm,
  loading,
}: {
  address: Address;
  paymentMethod: string;
  onConfirm: () => void;
  loading: boolean;
}) {
  const { items, total } = useCart();
  const { formatBRL: fmt } = { formatBRL };

  return (
    <div className="space-y-5">
      {/* Address */}
      <div className="p-4 border rounded-xl">
        <p className="text-sm font-semibold text-brown mb-1">Endereço de entrega</p>
        <p className="text-sm text-gray-700">{address.street}, {address.number} — {address.city}/{address.state}</p>
      </div>

      {/* Payment */}
      <div className="p-4 border rounded-xl">
        <p className="text-sm font-semibold text-brown mb-1">Pagamento</p>
        <p className="text-sm text-gray-700">{paymentMethod === 'PIX' ? 'PIX' : 'Cartão de Crédito'}</p>
      </div>

      {/* Items */}
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.variantId} className="flex gap-3 items-center">
            {item.image && <img src={item.image} alt={item.name} className="w-14 h-14 rounded-lg object-cover" />}
            <div className="flex-1 text-sm">
              <p className="font-semibold">{item.name}</p>
              {(item.size || item.color) && <p className="text-gray-400">{[item.size, item.color].filter(Boolean).join(' / ')}</p>}
              <p className="text-gray-500">{item.quantity}x {formatBRL(item.price)}</p>
            </div>
            <span className="font-bold text-brown">{formatBRL(item.price * item.quantity)}</span>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="border-t pt-4 flex justify-between text-lg font-bold">
        <span>Total</span>
        <span className="text-brown">{formatBRL(total)}</span>
      </div>

      <Button className="w-full" onClick={onConfirm} isLoading={loading} size="lg">
        Confirmar Pedido
      </Button>
    </div>
  );
}

export default function CheckoutPage() {
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState<Address | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('PIX');
  const [submitting, setSubmitting] = useState(false);
  const { items, clearCart } = useCart();
  const { addToast } = useUI();
  const navigate = useNavigate();

  const handleConfirm = async () => {
    if (!address) return;
    setSubmitting(true);
    try {
      const order = await ordersApi.create({
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        addressId: address.id,
        paymentMethod: paymentMethod as 'PIX' | 'CREDIT_CARD',
      });
      clearCart();
      navigate(`/pedido/${order.id}`);
    } catch (err: unknown) {
      addToast((err as Error).message ?? 'Erro ao criar pedido', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-gray-400 mb-4">Seu carrinho está vazio.</p>
        <Button onClick={() => navigate('/produtos')}>Ver Produtos</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <h1 className="font-serif text-3xl font-bold text-brown mb-6 text-center">Finalizar Compra</h1>
      <StepIndicator step={step} />

      {step === 1 && (
        <AddressStep onNext={(addr) => { setAddress(addr); setStep(2); }} />
      )}
      {step === 2 && (
        <PaymentStep onNext={(method) => { setPaymentMethod(method); setStep(3); }} />
      )}
      {step === 3 && address && (
        <ReviewStep
          address={address}
          paymentMethod={paymentMethod}
          onConfirm={handleConfirm}
          loading={submitting}
        />
      )}
    </div>
  );
}
