import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import Sidebar from '../components/Sidebar'
import { StatusBadge, formatDate, formatAmount } from '../components/StatusBadge'
import ProjectVerifier from '../components/ProjectVerifier'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'
import {
  ArrowLeft, Download, Clock, CheckCircle2, XCircle,
  AlertTriangle, Copy, IndianRupee, Calendar, Tag, Layers,
  FileText, MessageSquare, Info, Timer, Banknote, QrCode, Smartphone,
} from 'lucide-react'

// ── Countdown timer for advance payment deadline ──────────────────────────────
function PaymentCountdown({ deadline }) {
  const [timeLeft, setTimeLeft] = useState(null)

  useEffect(() => {
    const calc = () => {
      const diff = new Date(deadline) - new Date()
      if (diff <= 0) { setTimeLeft(null); return }
      const days = Math.floor(diff / 86400000)
      const hours = Math.floor((diff % 86400000) / 3600000)
      const mins = Math.floor((diff % 3600000) / 60000)
      setTimeLeft({ days, hours, mins, diff })
    }
    calc()
    const t = setInterval(calc, 60000)
    return () => clearInterval(t)
  }, [deadline])

  if (!timeLeft) return (
    <div className="flex items-center gap-2 text-red-400 text-sm font-semibold">
      <XCircle size={15} />
      Payment deadline has passed
    </div>
  )

  const urgent = timeLeft.diff < 86400000 // less than 1 day
  return (
    <div className={`flex items-center gap-3 ${urgent ? 'text-red-400' : 'text-amber-400'}`}>
      <Timer size={15} className="flex-shrink-0" />
      <span className="text-sm font-semibold">
        Pay within{' '}
        {timeLeft.days > 0 && `${timeLeft.days}d `}
        {timeLeft.hours}h {timeLeft.mins}m
      </span>
      {urgent && <span className="text-xs bg-red-500/15 border border-red-500/30 px-2 py-0.5 rounded-full">Urgent</span>}
    </div>
  )
}

// ── UPI payment card shown to client after acceptance ─────────────────────────
function PaymentInstructions({ project, type }) {
  const [copied, setCopied] = useState(false)
  const amount = type === 'advance' ? project.advance_amount : project.final_amount
  const isPaid = type === 'advance' ? project.advance_paid : project.final_paid

  const copyUPI = () => {
    navigator.clipboard.writeText(project.upi_id || 'nexafian@upi')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isPaid) {
    return (
      <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-3">
        <CheckCircle2 size={16} className="text-emerald-400 flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold text-emerald-300">
            {type === 'advance' ? 'Advance' : 'Final'} payment confirmed ✓
          </p>
          <p className="text-xs text-emerald-500 mt-0.5">{formatAmount(amount)} received</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-amber-500/8 border border-amber-500/25 rounded-2xl p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center flex-shrink-0">
          <Banknote size={18} className="text-amber-400" />
        </div>
        <div>
          <p className="font-semibold text-amber-300 text-sm">
            {type === 'advance' ? 'Advance Payment Required' : 'Final Payment Due'}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            {type === 'advance'
              ? 'Pay the advance to start development'
              : 'Pay the final amount to complete your project'}
          </p>
        </div>
      </div>

      {/* Amount */}
      <div className="flex items-center justify-between bg-dark-800 rounded-xl px-4 py-3 border border-white/5">
        <span className="text-slate-400 text-sm">Amount to pay</span>
        <span className="text-2xl font-display font-black text-amber-300">{formatAmount(amount)}</span>
      </div>

      {/* UPI details */}
      <div className="space-y-2">
        <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Pay via UPI</p>
        <div className="flex items-center gap-2 bg-dark-800 rounded-xl px-4 py-3 border border-white/5">
          <IndianRupee size={14} className="text-indigo-400 flex-shrink-0" />
          <span className="flex-1 text-slate-200 font-mono text-sm">{project.upi_id || 'nexafian@upi'}</span>
          <button
            onClick={copyUPI}
            className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors px-2 py-1 rounded-lg hover:bg-indigo-500/10"
          >
            <Copy size={12} />
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <p className="text-xs text-slate-500">
          UPI Name: <span className="text-slate-300">{project.upi_name || 'Nexafian Tech'}</span>
        </p>
      </div>

      {/* Deadline countdown */}
      {type === 'advance' && project.advance_deadline && (
        <div className="pt-2 border-t border-white/5">
          <PaymentCountdown deadline={project.advance_deadline} />
          <p className="text-xs text-slate-500 mt-1.5">
            After paying, notify us via the chat below. Admin will confirm within a few hours.
          </p>
        </div>
      )}

      {type === 'final' && (
        <p className="text-xs text-slate-500 pt-2 border-t border-white/5">
          After paying, notify us via the chat below. Admin will confirm and mark the project as completed.
        </p>
      )}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function ProjectDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get(`/api/projects/${id}`)
      .then(r => setProject(r.data))
      .catch(() => {
        toast.error('Project not found')
        navigate('/dashboard')
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="flex min-h-screen bg-dark-900">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </main>
    </div>
  )

  if (!project) return null

  const isDeadlineOverdue = project.advance_deadline && !project.advance_paid
    && new Date(project.advance_deadline) < new Date()

  return (
    <div className="flex min-h-screen bg-dark-900">
      <Sidebar />
      <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

          {/* Back */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-sm mb-6 transition-colors group"
          >
            <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
            Back to Dashboard
          </button>

          {/* Header */}
          <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-100">{project.title}</h1>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className="chip">{project.category}</span>
                <StatusBadge status={project.status} />
                {project.reviewed_by && (
                  <span className="text-xs text-slate-500">Reviewed by {project.reviewed_by}</span>
                )}
              </div>
            </div>
          </div>

          {/* ── Overdue warning banner ── */}
          {isDeadlineOverdue && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-2xl px-5 py-4"
            >
              <AlertTriangle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-300">Advance payment deadline passed</p>
                <p className="text-xs text-red-400/80 mt-0.5">
                  The advance payment deadline has passed. Please contact us immediately via chat to avoid project cancellation.
                </p>
              </div>
            </motion.div>
          )}

          <div className="grid lg:grid-cols-3 gap-6">
            {/* ── Left: Main content ── */}
            <div className="lg:col-span-2 space-y-5">

              {/* Description */}
              <div className="glass rounded-2xl p-6 border border-white/5">
                <div className="flex items-center gap-2 mb-4">
                  <FileText size={16} className="text-indigo-400" />
                  <h2 className="font-semibold text-slate-200">Project Description</h2>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-line">{project.description}</p>
                {project.requirements && (
                  <>
                    <div className="divider my-4" />
                    <div className="flex items-center gap-2 mb-3">
                      <Info size={14} className="text-indigo-400" />
                      <h3 className="font-semibold text-slate-200 text-sm">Requirements</h3>
                    </div>
                    <p className="text-slate-400 text-sm leading-relaxed">{project.requirements}</p>
                  </>
                )}
              </div>

              {/* Progress bar */}
              {project.status === 'in_progress' && (
                <div className="glass rounded-2xl p-5 border border-indigo-500/20 bg-indigo-500/5">
                  <div className="flex justify-between mb-3 text-sm">
                    <span className="font-semibold text-slate-200">Development Progress</span>
                    <span className="text-indigo-400 font-bold">{project.progress_percentage}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${project.progress_percentage}%` }} />
                  </div>
                  {project.estimated_delivery && (
                    <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5">
                      <Calendar size={11} />
                      Estimated delivery: {formatDate(project.estimated_delivery)}
                    </p>
                  )}
                </div>
              )}

              {/* Admin note */}
              {project.admin_notes && (
                <div className="glass rounded-2xl p-5 border border-indigo-500/20 bg-indigo-500/5">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare size={15} className="text-indigo-400" />
                    <h2 className="font-semibold text-indigo-300 text-sm">Note from Team</h2>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed">{project.admin_notes}</p>
                </div>
              )}

              {/* Rejection */}
              {project.status === 'rejected' && project.rejection_reason && (
                <div className="glass rounded-2xl p-5 border border-red-500/20 bg-red-500/5">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle size={15} className="text-red-400" />
                    <h2 className="font-semibold text-red-400 text-sm">Not Accepted</h2>
                  </div>
                  <p className="text-slate-300 text-sm">{project.rejection_reason}</p>
                </div>
              )}

              {/* ── Payment instructions (accepted, advance not paid) ── */}
              {project.status === 'accepted' && !project.advance_paid && (
                <PaymentInstructions project={project} type="advance" />
              )}

              {/* ── Final payment (delivered, final not paid) ── */}
              {project.status === 'delivered' && !project.final_paid && (
                <PaymentInstructions project={project} type="final" />
              )}

              {/* Delivered files */}
              {project.completed_file_url && (
                <div className="glass rounded-2xl p-5 border border-emerald-500/20 bg-emerald-500/5">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 size={15} className="text-emerald-400" />
                    <h2 className="font-semibold text-emerald-300 text-sm">Project Delivered!</h2>
                  </div>
                  <p className="text-slate-400 text-xs mb-4">
                    Your project is ready. Download the files below.
                    {!project.final_paid && ' Please complete the final payment after reviewing.'}
                  </p>
                  <a
                    href={project.completed_file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-neon text-sm px-5 py-2.5 gap-2 inline-flex"
                  >
                    <Download size={15} />
                    Download Completed Files
                  </a>
                </div>
              )}

              {/* ── Chat moved to Messages page ── */}
              <div className="glass rounded-2xl p-5 border border-indigo-500/20 bg-indigo-500/5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <MessageSquare size={18} className="text-indigo-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-200">Project Chat</p>
                    <p className="text-xs text-slate-500 mt-0.5">Send and receive messages with the NexaBuild team</p>
                  </div>
                </div>
                <a
                  href="/messages"
                  className="btn-primary text-xs px-4 py-2 gap-1.5 inline-flex items-center flex-shrink-0"
                  style={{ textDecoration: 'none' }}
                >
                  <MessageSquare size={12} className="relative z-10" />
                  <span className="relative z-10">Open Messages</span>
                </a>
              </div>
            </div>

            {/* ── Right: Sidebar details ── */}
            <div className="space-y-5">

              {/* Project details */}
              <div className="glass rounded-2xl p-5 border border-white/5 space-y-4">
                <h2 className="font-semibold text-slate-200 text-sm">Project Details</h2>
                <div className="divider" />
                {[
                  { label: 'Status', value: <StatusBadge status={project.status} /> },
                  { label: 'Category', value: project.category, icon: Tag },
                  { label: 'Budget Range', value: `${formatAmount(project.budget_min)} – ${formatAmount(project.budget_max)}`, icon: IndianRupee },
                  { label: 'Your Deadline', value: formatDate(project.deadline), icon: Calendar },
                  { label: 'Submitted', value: formatDate(project.created_at), icon: Clock },
                  { label: 'Tech Stack', value: project.tech_stack?.join(', ') || '—', icon: Layers },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label}>
                    <p className="text-xs text-slate-500 uppercase tracking-wide mb-1 flex items-center gap-1.5">
                      {Icon && <Icon size={10} />}
                      {label}
                    </p>
                    <div className="text-sm text-slate-200">{value}</div>
                  </div>
                ))}
              </div>

              {/* Payment summary */}
              {project.total_amount && (
                <div className="glass rounded-2xl p-5 border border-white/5 space-y-4">
                  <div className="flex items-center gap-2">
                    <IndianRupee size={15} className="text-indigo-400" />
                    <h2 className="font-semibold text-slate-200 text-sm">Payment Summary</h2>
                  </div>
                  <div className="divider" />

                  {/* Total */}
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm">Total Cost</span>
                    <span className="text-slate-100 font-bold text-lg font-display">
                      {formatAmount(project.total_amount)}
                    </span>
                  </div>

                  {/* Advance */}
                  <div className="flex justify-between items-center py-3 px-3 rounded-xl bg-dark-800 border border-white/5">
                    <div>
                      <p className="text-sm text-slate-300 font-medium">Advance (50%)</p>
                      <p className="text-xs text-slate-500 mt-0.5">Pay to start development</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm">{formatAmount(project.advance_amount)}</p>
                      {project.advance_paid
                        ? <p className="text-xs text-emerald-400 mt-0.5 flex items-center gap-1 justify-end"><CheckCircle2 size={10} /> Paid</p>
                        : <p className="text-xs text-amber-400 mt-0.5">Pending</p>
                      }
                    </div>
                  </div>

                  {/* Final */}
                  <div className="flex justify-between items-center py-3 px-3 rounded-xl bg-dark-800 border border-white/5">
                    <div>
                      <p className="text-sm text-slate-300 font-medium">Final (50%)</p>
                      <p className="text-xs text-slate-500 mt-0.5">Pay after delivery</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm">{formatAmount(project.final_amount || project.advance_amount)}</p>
                      {project.final_paid
                        ? <p className="text-xs text-emerald-400 mt-0.5 flex items-center gap-1 justify-end"><CheckCircle2 size={10} /> Paid</p>
                        : <p className="text-xs text-slate-500 mt-0.5">{project.advance_paid ? 'Due on delivery' : '—'}</p>
                      }
                    </div>
                  </div>

                  {project.payment_notes && (
                    <p className="text-xs text-slate-500 pt-2 border-t border-white/5 leading-relaxed">
                      {project.payment_notes}
                    </p>
                  )}
                </div>
              )}

              {/* Attached files */}
              {project.files?.length > 0 && (
                <div className="glass rounded-2xl p-5 border border-white/5">
                  <h2 className="font-semibold text-slate-200 text-sm mb-3">Your Attached Files</h2>
                  <div className="space-y-2">
                    {project.files.map((url, i) => (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors py-1"
                      >
                        <FileText size={13} />
                        File {i + 1}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
