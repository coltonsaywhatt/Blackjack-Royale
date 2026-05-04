interface Props {
  toast: { id: number; message: string; tone: 'success' | 'error' | 'info' } | null;
}

export const Toast = ({ toast }: Props) => {
  if (!toast) return null;
  const tone = toast.tone === 'success' ? 'border-emerald-300/40 text-emerald-50' : toast.tone === 'error' ? 'border-red-300/40 text-red-50' : 'border-amber-200/35 text-amber-50';
  return (
    <div className="fixed inset-x-4 top-20 z-50 flex justify-center">
      <div key={toast.id} className={`w-full max-w-sm animate-pop rounded-2xl border bg-black/70 px-4 py-3 text-center text-sm shadow-2xl backdrop-blur ${tone}`} role="status">
        {toast.message}
      </div>
    </div>
  );
};
