import { useEffect, useState } from 'react';
import { productsApi } from '../../api/products.api';
import { adminApi } from '../../api/admin.api';
import { categoriesApi } from '../../api/categories.api';
import { Product, Category } from '../../types/models';
import { formatBRL } from '../../utils/currency';
import { useUI } from '../../store/selectors';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import Pagination from '../../components/ui/Pagination';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '', categoryId: '', active: true });
  const [saving, setSaving] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const { addToast } = useUI();

  const loadProducts = () => {
    setLoading(true);
    productsApi.getProducts({ page, limit: 20, active: undefined as never })
      .then((d) => { setProducts(d.items); setTotalPages(d.meta.totalPages); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadProducts(); }, [page]);
  useEffect(() => { categoriesApi.getAll().then(setCategories).catch(() => {}); }, []);

  const openEdit = (p: Product) => {
    setEditProduct(p);
    setForm({ name: p.name, description: p.description, price: String(p.price), stock: String(p.stock), categoryId: p.categoryId, active: p.active });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (editProduct) {
        await adminApi.updateProduct(editProduct.id, payload);
        if (imageFiles.length > 0) await adminApi.uploadImages(editProduct.id, imageFiles);
        addToast('Produto atualizado', 'success');
      } else {
        const created = await adminApi.createProduct(payload) as Product;
        if (imageFiles.length > 0) await adminApi.uploadImages(created.id, imageFiles);
        addToast('Produto criado', 'success');
      }
      setEditProduct(null);
      setShowCreate(false);
      setImageFiles([]);
      loadProducts();
    } catch (err: unknown) {
      addToast((err as Error).message ?? 'Erro ao salvar', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja desativar este produto?')) return;
    try {
      await adminApi.deleteProduct(id);
      addToast('Produto desativado', 'success');
      loadProducts();
    } catch {
      addToast('Erro ao desativar', 'error');
    }
  };

  const productForm = (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Nome</label>
        <input className="w-full border rounded-lg px-3 py-2 text-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Descrição</label>
        <textarea className="w-full border rounded-lg px-3 py-2 text-sm h-20" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Preço (R$)</label>
          <input type="number" step="0.01" className="w-full border rounded-lg px-3 py-2 text-sm" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Estoque</label>
          <input type="number" className="w-full border rounded-lg px-3 py-2 text-sm" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Categoria</label>
        <select className="w-full border rounded-lg px-3 py-2 text-sm" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
          <option value="">Selecione...</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Imagens</label>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setImageFiles(Array.from(e.target.files ?? []))} className="text-sm" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
        Produto ativo
      </label>
      <Button className="w-full" isLoading={saving} onClick={handleSave}>Salvar</Button>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-2xl font-bold text-brown">Produtos</h1>
        <Button size="sm" onClick={() => { setForm({ name: '', description: '', price: '', stock: '', categoryId: '', active: true }); setShowCreate(true); }}>
          + Novo Produto
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner className="text-brown" /></div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-4 py-3">Produto</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Preço</th>
                <th className="px-4 py-3">Estoque</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 flex items-center gap-3">
                    {p.images?.[0] && <img src={p.images[0].url} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />}
                    <span className="font-medium">{p.name}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.category?.name}</td>
                  <td className="px-4 py-3 font-semibold text-brown">{formatBRL(Number(p.price))}</td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${p.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="text-xs text-brown hover:underline">Editar</button>
                      <button onClick={() => handleDelete(p.id)} className="text-xs text-red-400 hover:underline">Excluir</button>
                    </div>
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

      <Modal isOpen={!!editProduct} onClose={() => setEditProduct(null)} title="Editar Produto" size="lg">
        {productForm}
      </Modal>
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Novo Produto" size="lg">
        {productForm}
      </Modal>
    </div>
  );
}
