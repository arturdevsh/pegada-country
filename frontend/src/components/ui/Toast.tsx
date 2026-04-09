import { useEffect } from 'react';
import { useUI } from '../../store/selectors';
import { cn } from '../../utils/cn';

const typeStyles = {
  success: 'bg-green-600 text-white',
  error: 'bg-red-600 text-white',
  info: 'bg-brown text-white',
};

const typeIcons = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
};

function ToastItem({ id, message, type }: { id: string; message: string; type: 'success' | 'error' | 'info' }) {
  const { removeToast } = useUI();

  useEffect(() => {
    const timer = setTimeout(() => removeToast(id), 4000);
    return () => clearTimeout(timer);
  }, [id, removeToast]);

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg min-w-64 max-w-sm',
        typeStyles[type],
      )}
    >
      <span className="text-lg font-bold">{typeIcons[type]}</span>
      <p className="text-sm flex-1">{message}</p>
      <button onClick={() => removeToast(id)} className="opacity-70 hover:opacity-100 ml-2 text-lg">&times;</button>
    </div>
  );
}

export default function ToastContainer() {
  const { toasts } = useUI();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} {...t} />
      ))}
    </div>
  );
}
