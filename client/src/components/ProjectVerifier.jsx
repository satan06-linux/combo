import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import API from '../api/axios'
import {
  ShieldCheck, Upload, Loader2, CheckCircle2, AlertTriangle,
  XCircle, ChevronDown, ChevronUp, FileArchive, RefreshCw, Info,
} from 'lucide-react'

const STATUS_ICON = {
  pass: <CheckCircle2 size={15} style={{ color: '#10b981', flexShrink: 0 }} />,
  warn: <AlertTriangle size={15} style={{ color: '#f59e0b', flexShrink: 0 }} />,
  fail: <XCircle size={15} style={{ color: '#ef4444', flexShrink: 0 }} />,
}
const STATUS_COLOR = { pass: '#10b981', warn: '#f59e0b', fail: '#ef4444' }

const VERDICT_STYLE = {
  'Excellent Match': { color: '#10b981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)' },
  'Good Match':      { color: '#06d6a0', bg: 'rgba(6,214,160,0.10)',  border: 'rgba(6,214,160,0.28)'  },
  'Partial Match':   { color: '#f59e0b', bg: 'rgba(245,158,11,0.10)', border: 'rgba(245,158,11,0.28)' },
  'Poor Match':      { color: '#ef4444', bg: 'rgba(239,68,68,0.10)',  border: 'rgba(239,68,68,0.28)'  },
}

export default function ProjectVerifier({ projectId, projectTitle }) {
  const [open, setOpen]       = useState(false)
  const [file, setFile]       = useState(null)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus]   = useState('idle')  // idle | loading | done | error
  const [result, setResult]   = useState(null)
  const [errMsg, setErrMsg]   = useState('')
  const [expanded, setExpanded] = useState({})
  const inputRef = useRef()

  const reset = () => { setFile(null); setStatus('idle'); setResult(null); setErrMsg('') }

  const handleFile = (f) => {
    if (!f) return
    if (!f.name.toLowerCase().endsWith('.zip')) {
      setErrMsg('Please select a .zip file'); return
    }
    setErrMsg('')
    setFile(f)
  }

  const onDrop = (e) => {
    e.preventDefault(); setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const verify = async () => {
    if (!file) return
    setStatus('loading')
    setErrMsg('')
    const form = new FormData()
    form.append('file', file)
    try {
      const { data } = await API.post(`/api/verify/verify-project/${projectId}`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      })
      setResult(data)
      setStatus('done')
      // auto-expand all checks
      const exp = {}
      data.checks?.forEach((_, i) => { exp[i] = true })
      setExpanded(exp)
    } catch (err) {
      setErrMsg(err.response?.data?.detail || 'Verification failed. Please try again.')
      setStatus('error')
    }
  }

  const score = result?.overall_score ?? 0
  const vStyle = VERDICT_STYLE[result?.verdict] ?? VERDICT_STYLE['Partial Match']

  return (
    <div>
      {/* Trigger button */}
      <button
        onClick={() => { setOpen(!open); if (!open) reset() }}
        style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          padding: '0.6rem 1.2rem', borderRadius: '0.75rem',
          border: '1px solid rgba(99,102,241,0.35)',
          background: open ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.08)',
          color: '#818cf8', cursor: 'pointer', fontSize: '0.85rem',
          fontWeight: 600, transition: 'all 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.18)'}
        onMouseLeave={e => e.currentTarget.style.background = open ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.08)'}
      >
        <ShieldCheck size={16} />
        AI Verify Delivery
        {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{
              marginTop: '1rem',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(99,102,241,0.2)',
              borderRadius: '1.25rem',
              padding: '1.5rem',
            }}>

              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem', marginBottom: '1.25rem' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '0.75rem', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <ShieldCheck size={20} style={{ color: '#818cf8' }} />
                </div>
                <div>
                  <p style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '0.95rem' }}>AI Project Verifier</p>
                  <p style={{ color: '#64748b', fontSize: '0.78rem', marginTop: '0.2rem', lineHeight: 1.5 }}>
                    Upload the ZIP file you received. AI will compare it against your original project brief and give you an honest match report.
                  </p>
                </div>
              </div>

              {/* Upload zone — only show if not done */}
              {status !== 'done' && (
                <>
                  <div
                    onClick={() => inputRef.current?.click()}
                    onDragOver={e => { e.preventDefault(); setDragging(true) }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={onDrop}
                    style={{
                      border: `2px dashed ${dragging ? 'rgba(99,102,241,0.7)' : file ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.12)'}`,
                      borderRadius: '1rem',
                      padding: '1.75rem',
                      textAlign: 'center',
                      cursor: 'pointer',
                      background: dragging ? 'rgba(99,102,241,0.06)' : file ? 'rgba(16,185,129,0.04)' : 'transparent',
                      transition: 'all 0.2s',
                    }}
                  >
                    <input ref={inputRef} type="file" accept=".zip" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
                    {file ? (
                      <>
                        <FileArchive size={28} style={{ color: '#10b981', margin: '0 auto 0.5rem', display: 'block' }} />
                        <p style={{ color: '#10b981', fontWeight: 600, fontSize: '0.875rem' }}>{file.name}</p>
                        <p style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                          {(file.size / (1024 * 1024)).toFixed(2)} MB · Click to change
                        </p>
                      </>
                    ) : (
                      <>
                        <Upload size={26} style={{ color: '#475569', margin: '0 auto 0.5rem', display: 'block' }} />
                        <p style={{ color: '#94a3b8', fontSize: '0.875rem', fontWeight: 600 }}>Drop your ZIP here or click to browse</p>
                        <p style={{ color: '#475569', fontSize: '0.75rem', marginTop: '0.25rem' }}>Max 50 MB · .zip files only</p>
                      </>
                    )}
                  </div>

                  {errMsg && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem', padding: '0.625rem 0.875rem', borderRadius: '0.625rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)' }}>
                      <XCircle size={14} style={{ color: '#f87171', flexShrink: 0 }} />
                      <p style={{ color: '#f87171', fontSize: '0.8rem' }}>{errMsg}</p>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                    <button
                      onClick={verify}
                      disabled={!file || status === 'loading'}
                      className="btn-primary"
                      style={{ flex: 1, padding: '0.7rem', fontSize: '0.875rem', gap: '0.5rem', opacity: (!file || status === 'loading') ? 0.5 : 1 }}
                    >
                      {status === 'loading' ? (
                        <>
                          <Loader2 size={15} style={{ animation: 'spin 1s linear infinite', position: 'relative', zIndex: 1 }} />
                          <span style={{ position: 'relative', zIndex: 1 }}>Analysing ZIP with AI…</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={15} style={{ position: 'relative', zIndex: 1 }} />
                          <span style={{ position: 'relative', zIndex: 1 }}>Run Verification</span>
                        </>
                      )}
                    </button>
                    {file && status !== 'loading' && (
                      <button onClick={reset} style={{ padding: '0.7rem 1rem', borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#64748b', cursor: 'pointer', fontSize: '0.8rem' }}>
                        Clear
                      </button>
                    )}
                  </div>

                  {/* disclaimer */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginTop: '0.875rem', padding: '0.625rem 0.875rem', borderRadius: '0.625rem', background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)' }}>
                    <Info size={13} style={{ color: '#818cf8', marginTop: '1px', flexShrink: 0 }} />
                    <p style={{ color: '#64748b', fontSize: '0.75rem', lineHeight: 1.5 }}>
                      AI verification is indicative, not definitive. It reads key files and compares them to your brief. Always review the actual code before final payment.
                    </p>
                  </div>
                </>
              )}

              {/* Results */}
              {status === 'done' && result && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>

                  {/* Score bar */}
                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.625rem' }}>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Match Score</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: vStyle.color, fontFamily: 'Inter, sans-serif' }}>{score}%</span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0.625rem', borderRadius: '9999px', color: vStyle.color, background: vStyle.bg, border: `1px solid ${vStyle.border}` }}>
                          {result.verdict}
                        </span>
                      </div>
                    </div>
                    <div style={{ height: '8px', borderRadius: '9999px', background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        style={{ height: '100%', borderRadius: '9999px', background: `linear-gradient(90deg, ${vStyle.color}, ${vStyle.color}99)` }}
                      />
                    </div>
                  </div>

                  {/* Summary */}
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.7, marginBottom: '1.25rem', padding: '0.875rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    {result.summary}
                  </p>

                  {/* Checks */}
                  {result.checks?.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                      {result.checks.map((c, i) => (
                        <div key={i}
                          onClick={() => setExpanded(prev => ({ ...prev, [i]: !prev[i] }))}
                          style={{ borderRadius: '0.75rem', border: `1px solid ${STATUS_COLOR[c.status]}22`, background: `${STATUS_COLOR[c.status]}08`, padding: '0.75rem 1rem', cursor: 'pointer' }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                            {STATUS_ICON[c.status] || STATUS_ICON.warn}
                            <span style={{ fontWeight: 600, color: '#e2e8f0', fontSize: '0.875rem', flex: 1 }}>{c.label}</span>
                            {expanded[i] ? <ChevronUp size={13} style={{ color: '#475569' }} /> : <ChevronDown size={13} style={{ color: '#475569' }} />}
                          </div>
                          <AnimatePresence>
                            {expanded[i] && (
                              <motion.p
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.18 }}
                                style={{ overflow: 'hidden', fontSize: '0.8rem', color: '#64748b', marginTop: '0.5rem', lineHeight: 1.55, paddingLeft: '1.5rem' }}
                              >
                                {c.detail}
                              </motion.p>
                            )}
                          </AnimatePresence>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Missing / Extra */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                    {result.missing?.length > 0 && (
                      <div style={{ padding: '0.875rem', borderRadius: '0.75rem', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                        <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f87171', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Missing</p>
                        {result.missing.map((m, i) => (
                          <p key={i} style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '0.25rem' }}>• {m}</p>
                        ))}
                      </div>
                    )}
                    {result.extra?.length > 0 && (
                      <div style={{ padding: '0.875rem', borderRadius: '0.75rem', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)' }}>
                        <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#10b981', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Bonus</p>
                        {result.extra.map((e, i) => (
                          <p key={i} style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '0.25rem' }}>• {e}</p>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Recommendation */}
                  {result.recommendation && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', padding: '0.75rem 0.875rem', borderRadius: '0.75rem', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
                      <Info size={14} style={{ color: '#818cf8', flexShrink: 0, marginTop: '1px' }} />
                      <p style={{ fontSize: '0.82rem', color: '#a5b4fc', lineHeight: 1.5 }}>{result.recommendation}</p>
                    </div>
                  )}

                  {/* Re-verify */}
                  <button
                    onClick={reset}
                    style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#64748b', background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.25rem 0' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#94a3b8'}
                    onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
                  >
                    <RefreshCw size={12} /> Verify a different ZIP
                  </button>
                </motion.div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  )
}
