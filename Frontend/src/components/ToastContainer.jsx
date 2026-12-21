import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const icons = {
  success: { Icon: CheckCircle2, color: '#059669' },
  error: { Icon: XCircle, color: '#dc2626' },
  warning: { Icon: AlertTriangle, color: '#d97706' },
  info: { Icon: Info, color: '#2563eb' }
};

export default function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null;
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => {
        const meta = icons[t.type] || icons.info;
        const Icon = meta.Icon;
        return (
          <div key={t.id} className={`toast-item ${t.type || 'info'}`}>
            <Icon size={18} color={meta.color} style={{ flexShrink: 0, marginTop: 1 }} />
            <span className="toast-msg">{t.message}</span>
            <button type="button" className="toast-dismiss" onClick={() => onRemove(t.id)}>
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
