export default function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="card stat-card">
      {Icon && (
        <div className="stat-icon" aria-hidden="true">
          <Icon size={24} />
        </div>
      )}
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  );
}
