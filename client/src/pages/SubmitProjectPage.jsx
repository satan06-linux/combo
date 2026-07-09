import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import Sidebar from '../components/Sidebar'
import API from '../api/axios'
import { CATEGORIES } from '../components/StatusBadge'
import { ArrowLeft, FileText, Info, Rocket, Upload, X } from 'lucide-react'

const card = {
  background: 'rgba(255,255,255,0.035)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '8px',
  padding: '28px',
  marginBottom: '20px',
}

const sectionTitle = {
  fontSize: '15px',
  fontWeight: 700,
  color: '#f1f5f9',
  marginBottom: '20px',
  paddingBottom: '14px',
  borderBottom: '1px solid rgba(255,255,255,0.06)',
}

const labelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: 500,
  color: '#94a3b8',
  marginBottom: '6px',
}

export default function SubmitProjectPage() {
  const navigate = useNavigate()
  const fileRef = useRef()
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState([])
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    budget_min: '',
    budget_max: '',
    deadline: '',
    tech_stack: '',
    requirements: '',
  })

  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  const handleFiles = (event) => {
    const selected = Array.from(event.target.files)
    const valid = selected.filter((file) => file.size <= 10 * 1024 * 1024)
    if (valid.length < selected.length) toast.error('Some files exceed 10 MB and were excluded')
    setFiles((prev) => [...prev, ...valid])
  }

  const removeFile = (index) => setFiles((prev) => prev.filter((_, idx) => idx !== index))

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!form.category) {
      toast.error('Please select a project type')
      return
    }
    if (Number(form.budget_min) > Number(form.budget_max)) {
      toast.error('Minimum budget cannot exceed maximum budget')
      return
    }

    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([key, value]) => fd.append(key, value))
      files.forEach((file) => fd.append('files', file))
      await API.post('/api/projects/submit', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Project request submitted. We will review it soon.')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Submission failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#060818' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: '36px 40px', overflowY: 'auto' }}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <button
            onClick={() => navigate('/dashboard')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '13px', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '20px', padding: 0 }}
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </button>

          <div style={{ marginBottom: '28px' }}>
            <h1 className="gradient-text" style={{ fontSize: '30px', fontWeight: 800, lineHeight: 1.1, marginBottom: '8px' }}>
              Start a NexaBuild Studio Project
            </h1>
            <p style={{ color: '#64748b', fontSize: '14px', maxWidth: '680px', lineHeight: 1.6 }}>
              Share the real requirement. We will review it and reply with scope, timeline, and a clear quote before any payment.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ maxWidth: '760px' }}>
            <div style={card}>
              <h2 style={sectionTitle}>Project Details</h2>

              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Project Title *</label>
                <input required value={form.title} onChange={update('title')} className="input-field" placeholder="e.g. Landing page for my coaching business" />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Project Type *</label>
                <select required value={form.category} onChange={update('category')} className="input-field">
                  <option value="">Select a project type</option>
                  {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>What should be built? *</label>
                <textarea
                  required
                  value={form.description}
                  onChange={update('description')}
                  rows={5}
                  className="input-field"
                  style={{ resize: 'none' }}
                  placeholder="Describe what you want built, who will use it, and the must-have features."
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>References, pages, integrations, or constraints</label>
                <textarea
                  value={form.requirements}
                  onChange={update('requirements')}
                  rows={3}
                  className="input-field"
                  style={{ resize: 'none' }}
                  placeholder="Add reference links, design style, pages needed, payment/WhatsApp/email needs, or deadline constraints."
                />
              </div>

              <div>
                <label style={labelStyle}>Preferred Tech Stack</label>
                <input value={form.tech_stack} onChange={update('tech_stack')} className="input-field" placeholder="e.g. React, Python, FastAPI, PostgreSQL (optional)" />
              </div>
            </div>

            <div style={card}>
              <h2 style={sectionTitle}>Budget & Timeline</h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
                <div>
                  <label style={labelStyle}>Minimum Budget (INR) *</label>
                  <input type="number" required min="0" value={form.budget_min} onChange={update('budget_min')} className="input-field" placeholder="3000" />
                </div>
                <div>
                  <label style={labelStyle}>Maximum Budget (INR) *</label>
                  <input type="number" required min="0" value={form.budget_max} onChange={update('budget_max')} className="input-field" placeholder="15000" />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '12px 14px', background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: '8px', marginBottom: '18px' }}>
                <Info size={14} style={{ color: '#818cf8', marginTop: '2px', flexShrink: 0 }} />
                <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: 1.5 }}>
                  Payment starts only after quote acceptance. The normal model is 50% advance and 50% after delivery review.
                </p>
              </div>

              <div>
                <label style={labelStyle}>Expected Deadline</label>
                <input type="date" value={form.deadline} onChange={update('deadline')} className="input-field" min={new Date().toISOString().split('T')[0]} />
              </div>
            </div>

            <div style={card}>
              <h2 style={sectionTitle}>Supporting Files</h2>
              <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '16px' }}>
                Upload references, wireframes, documents, screenshots, or ZIP files. Max 10 MB each.
              </p>

              <div
                onClick={() => fileRef.current?.click()}
                style={{ border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '8px', padding: '36px 24px', textAlign: 'center', cursor: 'pointer' }}
              >
                <Upload size={28} style={{ color: '#475569', margin: '0 auto 10px', display: 'block' }} />
                <p style={{ color: '#94a3b8', fontSize: '14px', fontWeight: 500, marginBottom: '4px' }}>Click to upload files</p>
                <p style={{ color: '#475569', fontSize: '12px' }}>PDF, DOC, PNG, JPG, ZIP, TXT, XLSX</p>
                <input ref={fileRef} type="file" multiple style={{ display: 'none' }} accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip,.txt,.xlsx" onChange={handleFiles} />
              </div>

              {files.length > 0 && (
                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {files.map((file, index) => (
                    <div key={`${file.name}-${index}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '8px', padding: '10px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={14} style={{ color: '#6366f1' }} />
                        <span style={{ fontSize: '13px', color: '#94a3b8', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                        <span style={{ fontSize: '11px', color: '#475569' }}>({(file.size / 1024).toFixed(0)} KB)</span>
                      </div>
                      <button type="button" onClick={() => removeFile(index)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '2px', display: 'flex' }}>
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="submit" disabled={loading} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 28px', fontSize: '14px' }}>
                <Rocket size={15} style={{ position: 'relative', zIndex: 1 }} />
                <span style={{ position: 'relative', zIndex: 1 }}>{loading ? 'Submitting...' : 'Submit Project Request'}</span>
              </button>
              <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary" style={{ padding: '12px 24px', fontSize: '14px' }}>
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </main>
    </div>
  )
}
