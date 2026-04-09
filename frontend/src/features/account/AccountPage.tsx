import { useState } from 'react';
import { useAuth } from '../../store/selectors';
import { apiFetch } from '../../api/client';
import { useUI } from '../../store/selectors';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function AccountPage() {
  const { user, setAuth, accessToken } = useAuth();
  const { addToast } = useUI();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [loading, setLoading] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await apiFetch<typeof user>('/account', { method: 'PUT', body: JSON.stringify({ name, phone }) });
      if (updated && accessToken) setAuth(updated!, accessToken);
      addToast('Dados atualizados com sucesso', 'success');
    } catch (err: unknown) {
      addToast((err as Error).message ?? 'Erro ao atualizar', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-lg">
      <h1 className="font-serif text-3xl font-bold text-brown mb-8">Minha Conta</h1>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <form onSubmit={handleSave} className="space-y-5">
          <Input label="Nome completo" value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Email" value={user?.email ?? ''} disabled readOnly className="opacity-60 cursor-not-allowed" />
          <Input label="Telefone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(38) 9 9999-9999" />
          <Button type="submit" isLoading={loading}>Salvar alterações</Button>
        </form>
      </div>
    </div>
  );
}
