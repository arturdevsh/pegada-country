export default function StockBadge({ stock }: { stock: number }) {
  if (stock === 0)
    return <span className="text-xs font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">Esgotado</span>;
  if (stock <= 5)
    return <span className="text-xs font-semibold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">Últimas unidades</span>;
  return null;
}
