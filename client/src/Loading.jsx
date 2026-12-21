export default function Loading({ children = 'Loading…', className = '' }) {
  return <span role="status" className={`loading-indicator ${className}`}>
    <span aria-hidden="true" className="loading-spinner" />
    {children}
  </span>
}
