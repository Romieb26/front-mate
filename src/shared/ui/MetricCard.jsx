export function MetricGrid({ children, lower = false }) {
  return <div className={'metric-grid' + (lower ? ' lower' : '')}>{children}</div>
}

/** Tarjeta de métrica. `icon` y `tone` (blue | green | purple | red) son opcionales. */
export default function MetricCard({ label, value, sub, icon: Icon, tone }) {
  return (
    <div className="metric-card">
      {Icon && (
        <div className={'metric-icon ' + tone}>
          <Icon size={19} />
        </div>
      )}
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{sub}</small>
    </div>
  )
}
