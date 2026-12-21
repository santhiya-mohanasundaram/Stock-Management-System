export default function KpiCard({ label, value, sub, icon: Icon, tone = 'purple' }) {
  return (
    <div className={`kpi-card ${tone}`}>
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value}</div>
        {sub && <div className="kpi-sub">{sub}</div>}
      </div>
      {Icon && (
        <div className="kpi-icon-box">
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
