import { useEffect, useState } from 'react';
import { categoriesApi } from '../../api/categories.api';
import { adminApi } from '../../api/admin.api';
import { Category } from '../../types/models';
import { useUI } from '../../store/selectors';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editCat, setEditCat] = useState<Category | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', imageUrl: '' });
  const [saving, setSaving] = useState(false);
  const { addToast } = useUI();

  const load = () => {
    setLoading(true);
    categoriesApi.getAll().then(setCategories).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openEdit = (c: Category) => {
    setEditCat(c);
    setForm({ name: c.name, slug: c.slug, imageUrl: c.imageUrl ?? '' });
  };

  const autoSlug = (name: string) =>
    name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editCat) {
        await adminApi.updateCategory(editCat.id, form);
        addToast('Categoria atualizada', 'success');
      } else {
        await adminApi.createCategory(form);
        addToast('Categoria criada', 'success');
      }
      setEditCat(null);
      setShowCreate(false);
      load();
    } catch (err: unknown) {
      addToast((err as Error).message ?? 'Erro ao salvar', 'error');
    } finally {
      setSaving(false);
    }
  };

  const catForm = (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Nome</label>
        <input
          className="w-full border rounded-lg px-3 py-2 text-sm"
          value={form.name}
          onChange={(e) => {
            const name = e.target.value;
            setForm((f) => ({ ...f, name, slug: f.slug || autoSlug(name) }));
          }}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Slug</label>
        <input className="w-full border rounded-lg px-3 py-2 text-sm font-mono" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">URL da imagem</label>
        <input className="w-full border rounded-lg px-3 py-2 text-sm" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
      </div>
      <Button className="w-full" isLoading={saving} onClick={handleSave}>Salvar</Button>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-2xl font-bold text-brown">Categorias</h1>
        <Button size="sm" onClick={() => { setForm({ name: '', slug: '', imageUrl: '' }); setShowCreate(true); }}>
          + Nova Categoria
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner className="text-brown" /></div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Produtos</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 flex items-center gap-3">
                    {c.imageUrl && <img src={c.imageUrl} alt={c.name} className="w-10 h-10 rounded-lg object-cover" />}
                    <span className="font-medium">{c.name}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-gray-500">{c.slug}</td>
                  <td className="px-4 py-3 text-gray-500">{c._count?.products ?? 0}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => openEdit(c)} className="text-xs text-brown hover:underline">Editar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={!!editCat} onClose={() => setEditCat(null)} title="Editar Categoria">{catForm}</Modal>
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Nova Categoria">{catForm}</Modal>
    </div>
  );
}
