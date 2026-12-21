export function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2
  }).format(Number(value) || 0);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(Number(value) || 0);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(d);
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().split('T')[0];
}

export function nextCode(list, prefix, pad = 3) {
  const re = new RegExp(`^${prefix}-(\\d+)$`);
  let max = 0;
  for (const item of list) {
    const m = String(item.id || '').match(re);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `${prefix}-${String(max + 1).padStart(pad, '0')}`;
}

export function nextPoCode(orders) {
  const year = new Date().getFullYear();
  let max = 0;
  for (const order of orders) {
    const m = String(order.id || '').match(/(\d+)$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `PO-${year}-${String(max + 1).padStart(3, '0')}`;
}

export function getStockMeta(quantity, minStockLevel) {
  const qty = Number(quantity) || 0;
  const min = Number(minStockLevel) || 0;
  if (qty <= 0) return { key: 'out', label: 'Out of Stock', pill: 'red', bar: 'red' };
  if (qty <= min) return { key: 'low', label: 'Low Stock', pill: 'amber', bar: 'amber' };
  return { key: 'in', label: 'In Stock', pill: 'green', bar: 'green' };
}

export function getOrderPill(status) {
  if (status === 'Received') return 'green';
  if (status === 'Approved') return 'blue';
  if (status === 'Pending') return 'amber';
  if (status === 'Cancelled') return 'red';
  return 'gray';
}

export function downloadCSV(filename, headers, rows) {
  const escape = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\r\n'
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
