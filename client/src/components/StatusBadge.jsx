export const STATUS_LABELS = {
  pending: 'Pending Review',
  reviewing: 'Under Review',
  accepted: 'Accepted',
  rejected: 'Rejected',
  in_progress: 'In Progress',
  completed: 'Completed',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export function StatusBadge({ status }) {
  const label = STATUS_LABELS[status] || status
  return <span className={`badge badge-${status}`}>{label}</span>
}

export const CATEGORIES = [
  'Landing Page',
  'Business Website',
  'Startup MVP',
  'AI Tool or Chatbot',
  'Python Automation',
  'Student Project',
  'Cyber Audit Report',
  'Bug Fixing or Rescue Work',
  'API or Backend',
  'Dashboard or Portal',
  'Monthly Maintenance',
  'Other Custom Software',
]

export function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatAmount(amt) {
  if (!amt) return '—'
  return `₹${Number(amt).toLocaleString('en-IN')}`
}
