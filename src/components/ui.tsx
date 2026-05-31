import { create } from 'zustand';
import type { ReactNode } from 'react';

/* ---------------- Toast ---------------- */
type ToastKind = 'default' | 'success' | 'error';
interface Toast { id: number; msg: string; kind: ToastKind }
interface ToastState {
  toasts: Toast[];
  push: (msg: string, kind?: ToastKind) => void;
  remove: (id: number) => void;
}
export const useToast = create<ToastState>((set) => ({
  toasts: [],
  push: (msg, kind = 'default') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    set((s) => ({ toasts: [...s.toasts, { id, msg, kind }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200);
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function ToastHost() {
  const { toasts } = useToast();
  return (
    <div className="toast-host">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.kind}`}>{t.msg}</div>
      ))}
    </div>
  );
}

/* ---------------- Field ---------------- */
export function Field({
  label, hint, children,
}: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}

/* ---------------- EmptyState ---------------- */
export function EmptyState({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="card card-pad center" style={{ color: 'var(--text-muted)' }}>
      <h3 style={{ color: 'var(--text)' }}>{title}</h3>
      {sub && <p className="small">{sub}</p>}
      {action}
    </div>
  );
}

/* ---------------- Spinner ---------------- */
export function Spinner({ label }: { label?: string }) {
  return (
    <span className="row" style={{ display: 'inline-flex' }}>
      <span
        style={{
          width: 16, height: 16, border: '2px solid var(--border)',
          borderTopColor: 'var(--color-primary)', borderRadius: '50%',
          display: 'inline-block', animation: 'spin .7s linear infinite',
        }}
      />
      {label && <span className="small muted">{label}</span>}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </span>
  );
}
