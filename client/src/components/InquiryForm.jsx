import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, CheckCircle2, Loader2, MessageSquarePlus, X } from 'lucide-react'

/**
 * Anonymous pre-sales inquiry form.
 * Submits directly to the admin email via a mailto fallback,
 * or — if the backend is reachable — via POST /api/auth/inquiry.
 *
 * Usage:
 *   <InquiryForm />                  → inline section
 *   <InquiryForm modal onClose={fn} /> → modal overlay
 */

const PROJECT_TYPES = [
  'Landing Page',
  'Business Website',
  'Student / College Project',
  'AI Tool or Chatbot',
  'Python Automation',
  'Startup MVP',
  'Security Audit',
  'Bug Fix / Rescue',
  'Other',
]

const BUDGETS = [
  'Under ₹5,000',
  '₹5,000 – ₹15,000',
  '₹15,000 – ₹30,000',
  '₹30,000+',
  'Not sure yet',
]

export default function InquiryForm({ modal = false, onClose }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', project_type: '', budget: '', message: '' })
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('')

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return

    setStatus('loading')
    setErrorMsg('')

    try {
      // Try the API first
      const res = await fetch('/api/auth/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!res.ok) throw new Error('API not available')
      setStatus('success')
    } catch {
      // Fallback: open a pre-filled mailto so no inquiry is lost
      const subject = encodeURIComponent(`NexaBuild Inquiry — ${form.project_type || 'General'} — ${form.name}`)
      const body = encodeURIComponent(
        `Name: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone || '—'}\nProject Type: ${form.project_type || '—'}\nBudget: ${form.budget || '—'}\n\nMessage:\n${form.message}`
      )
      window.location.href = `mailto:admin@nexafian.tech?subject=${subject}&body=${body}`
      setStatus('success')
    }
  }

  const inputStyle = {
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '0.75rem',
    padding: '0.625rem 0.875rem',
    color: '#e2e8f0',
    outline: 'none',
    fontSize: '0.875rem',
    fontFamily: 'Inter, sans-serif',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  }
  const labelStyle = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#94a3b8',
    marginBottom: '0.375rem',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  }

  const Wrapper = modal
    ? ({ children }) => (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 9000,
            background: 'rgba(0,0,0,0.75)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '1rem',
          }}
          onClick={e => e.target === e.currentTarget && onClose?.()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            style={{
              background: '#0d1026',
              border: '1px solid rgba(99,102,241,0.3)',
              borderRadius: '1.5rem',
              width: '100%',
              maxWidth: '560px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '2rem',
              position: 'relative',
            }}
          >
            <button
              onClick={onClose}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', cursor: 'pointer', color: '#475569', padding: '0.25rem' }}
            >
              <X size={18} />
            </button>
            {children}
          </motion.div>
        </div>
      )
    : ({ children }) => <div>{children}</div>

  return (
    <AnimatePresence>
      <Wrapper>
        {status === 'success' ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: 'center', padding: '2.5rem 1rem' }}
          >
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <CheckCircle2 size={30} style={{ color: '#10b981' }} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f1f5f9', marginBottom: '0.5rem' }}>Message sent!</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6, maxWidth: '320px', margin: '0 auto' }}>
              We'll get back to you within 24 hours. No commitment needed to ask.
            </p>
            {modal && (
              <button
                onClick={onClose}
                style={{ marginTop: '1.5rem', padding: '0.6rem 1.5rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: '0.875rem' }}
              >
                Close
              </button>
            )}
          </motion.div>
        ) : (
          <>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '0.75rem', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <MessageSquarePlus size={18} style={{ color: '#818cf8' }} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f1f5f9', lineHeight: 1.2 }}>Ask About a Project</h3>
                <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.2rem' }}>Free to enquire — no account needed, no upfront payment.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Name + Email */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                <div>
                  <label style={labelStyle}>Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={e => set('name', e.target.value)}
                    placeholder="Your name"
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Email *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={e => set('email', e.target.value)}
                    placeholder="you@email.com"
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  />
                </div>
              </div>

              {/* Phone + Project Type */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                <div>
                  <label style={labelStyle}>WhatsApp / Phone</label>
                  <input
                    value={form.phone}
                    onChange={e => set('phone', e.target.value)}
                    placeholder="+91 99999 99999"
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Project Type</label>
                  <select
                    value={form.project_type}
                    onChange={e => set('project_type', e.target.value)}
                    style={{ ...inputStyle, cursor: 'pointer' }}
                    onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  >
                    <option value="">Select type…</option>
                    {PROJECT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {/* Budget */}
              <div>
                <label style={labelStyle}>Budget Range</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {BUDGETS.map(b => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => set('budget', b)}
                      style={{
                        padding: '0.35rem 0.875rem',
                        borderRadius: '9999px',
                        fontSize: '0.78rem',
                        fontWeight: 500,
                        cursor: 'pointer',
                        transition: 'all 0.18s',
                        border: form.budget === b ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.1)',
                        background: form.budget === b ? 'rgba(99,102,241,0.15)' : 'transparent',
                        color: form.budget === b ? '#818cf8' : '#64748b',
                      }}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div>
                <label style={labelStyle}>What do you need? *</label>
                <textarea
                  required
                  value={form.message}
                  onChange={e => set('message', e.target.value)}
                  placeholder="Describe your project idea, deadline, or any questions you have. No need to be technical."
                  rows={4}
                  style={{ ...inputStyle, resize: 'vertical', minHeight: '90px' }}
                  onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>

              {errorMsg && (
                <p style={{ fontSize: '0.8rem', color: '#f87171' }}>{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={status === 'loading' || !form.name.trim() || !form.email.trim() || !form.message.trim()}
                className="btn-primary"
                style={{ width: '100%', padding: '0.8rem', fontSize: '0.9rem', gap: '0.5rem', opacity: status === 'loading' ? 0.7 : 1 }}
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 size={15} style={{ animation: 'spin 1s linear infinite', position: 'relative', zIndex: 1 }} />
                    <span style={{ position: 'relative', zIndex: 1 }}>Sending…</span>
                  </>
                ) : (
                  <>
                    <Send size={15} style={{ position: 'relative', zIndex: 1 }} />
                    <span style={{ position: 'relative', zIndex: 1 }}>Send Enquiry</span>
                  </>
                )}
              </button>

              <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#475569' }}>
                We reply within 24 hours · No spam · No commitment
              </p>
            </form>
          </>
        )}
      </Wrapper>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </AnimatePresence>
  )
}
