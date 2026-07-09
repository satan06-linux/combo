import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AppLayout from '../../components/AppLayout'
import FeatureLockOverlay from '../../components/FeatureLockOverlay'
import ToolCTA from '../../components/ToolCTA'
import { useSEO } from '../../hooks/useSEO'
import API from '../../api/axios'
import { Cpu, RefreshCw, Copy, Check, ChevronRight, AlertCircle } from 'lucide-react'

const projectTypes = [
  { value: 'web_fullstack', label: 'Full-Stack Web App' },
  { value: 'api_backend', label: 'REST API / Backend' },
  { value: 'ml_ai', label: 'ML / AI Project' },
  { value: 'mobile', label: 'Mobile App' },
  { value: 'ecommerce', label: 'E-Commerce Platform' },
  { value: 'realtime', label: 'Real-Time App (Chat/Live)' },
  { value: 'iot', label: 'IoT / Embedded System' },
  { value: 'blockchain', label: 'Blockchain / Web3' },
]

export default function ArchitecturePage() {
  useSEO(
    'Free System Architecture Generator — Tech Stack & Folder Structure — NexaBuild Studio',
    'Generate system architecture, recommended tech stack, and folder structure for your project. Free AI tool for web, ML, mobile, and more.',
    ['system architecture generator', 'software architecture tool', 'tech stack recommender', 'project architecture AI']
  )
  const [projectType, setProjectType] = useState('')
  const [projectName, setProjectName] = useState('')
  const [description, setDescription] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [isLocked, setIsLocked] = useState(false)

  useEffect(() => {
    API.get('/api/ai/features')
      .then(r => {
        if (r.data?.architecture === false) {
          setIsLocked(true)
        }
      })
      .catch(err => {
        if (err.response?.status === 503) {
          setIsLocked(true)
        }
      })
  }, [])

  const generate = async () => {
    if (!projectType) return
    setLoading(true)
    setResult(null)
    setError('')
    try {
      const { data } = await API.post('/api/ai/architecture', {
        project_type: projectType,
        project_name: projectName,
        description,
      })
      setResult(data.architecture)
    } catch (err) {
      if (err.response?.status === 503) {
        setIsLocked(true)
      } else {
        setError(err.response?.data?.detail || 'Failed to generate architecture. Make sure the backend is running.')
      }
    } finally {
      setLoading(false)
    }
  }

  const copyFolder = () => {
    navigator.clipboard.writeText(result?.folder || '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <AppLayout>
      <div style={{ position: 'relative', minHeight: 'calc(100vh - 100px)' }}>
        {isLocked && <FeatureLockOverlay featureName="Architecture Gen" />}
        <div style={{ filter: isLocked ? 'blur(5px)' : 'none', pointerEvents: isLocked ? 'none' : 'auto', maxWidth: '900px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>

          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} style={{ marginBottom: '2rem' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1rem' }}>
              <div style={{ width:'48px', height:'48px', borderRadius:'0.875rem', background:'rgba(167,139,250,0.12)', border:'1px solid rgba(167,139,250,0.25)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Cpu size={22} style={{ color:'#a78bfa' }} />
              </div>
              <div>
                <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:'1.75rem', fontWeight:800, color:'#f1f5f9', lineHeight:1.1 }}>Architecture Generator</h1>
                <p style={{ color:'#64748b', fontSize:'0.85rem', marginTop:'0.25rem' }}>AI-powered — get system design, tech stack, and folder structure</p>
              </div>
            </div>
            <div style={{ height:'1px', background:'linear-gradient(90deg, rgba(167,139,250,0.4), transparent)' }} />
          </motion.div>

          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
            style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1.25rem', padding:'2rem', marginBottom:'2rem' }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.25rem', marginBottom:'1.25rem' }}>
              <div>
                <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Project Name</label>
                <input value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="e.g. ShopEasy Platform" className="input-field" />
              </div>
              <div>
                <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Project Type *</label>
                <select value={projectType} onChange={e => setProjectType(e.target.value)} className="input-field">
                  <option value="">Select type...</option>
                  {projectTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </div>
            <div style={{ marginBottom:'1.5rem' }}>
              <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Description (optional)</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Briefly describe your project..." className="input-field" style={{ minHeight:'70px' }} />
            </div>

            {error && (
              <div style={{ display:'flex', alignItems:'flex-start', gap:'0.625rem', padding:'0.875rem 1rem', borderRadius:'0.75rem', background:'rgba(244,63,94,0.08)', border:'1px solid rgba(244,63,94,0.25)', marginBottom:'1rem' }}>
                <AlertCircle size={15} style={{ color:'#f43f5e', flexShrink:0, marginTop:'1px' }} />
                <p style={{ fontSize:'0.82rem', color:'#f43f5e' }}>{error}</p>
              </div>
            )}

            <button onClick={generate} disabled={!projectType || loading} className="btn-primary" style={{ width:'100%', padding:'0.875rem', fontSize:'0.95rem', gap:'0.5rem' }}>
              {loading
                ? <><RefreshCw size={16} style={{ animation:'spin 1s linear infinite', position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Generating with AI...</span></>
                : <><Cpu size={16} style={{ position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Generate Architecture</span></>}
            </button>
          </motion.div>

          <AnimatePresence>
            {result && (
              <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>
                {/* Overview */}
                {result.overview && (
                  <div style={{ background:'rgba(99,102,241,0.06)', border:'1px solid rgba(99,102,241,0.2)', borderRadius:'1rem', padding:'1.25rem 1.5rem', marginBottom:'1.5rem' }}>
                    <p style={{ fontSize:'0.8rem', fontWeight:600, color:'#a5b4fc', marginBottom:'0.375rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Architecture Overview</p>
                    <p style={{ fontSize:'0.9rem', color:'#cbd5e1', lineHeight:1.7 }}>{result.overview}</p>
                  </div>
                )}

                {/* Layers */}
                {result.layers?.length > 0 && (
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'1rem', marginBottom:'1.5rem' }}>
                    {result.layers.map((layer, i) => (
                      <motion.div key={i} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.08 }}
                        style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${(layer.color||'#6366f1')}25`, borderRadius:'1rem', padding:'1.25rem' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.875rem' }}>
                          <div style={{ width:'8px', height:'8px', borderRadius:'50%', background: layer.color||'#6366f1', boxShadow:`0 0 6px ${layer.color||'#6366f1'}` }} />
                          <span style={{ fontSize:'0.8rem', fontWeight:700, color: layer.color||'#6366f1', textTransform:'uppercase', letterSpacing:'0.06em' }}>{layer.name}</span>
                        </div>
                        {(layer.items||[]).map((item, j) => (
                          <div key={j} style={{ display:'flex', alignItems:'center', gap:'0.5rem', padding:'0.3rem 0', borderBottom: j < layer.items.length-1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                            <ChevronRight size={11} style={{ color: layer.color||'#6366f1', flexShrink:0 }} />
                            <span style={{ fontSize:'0.8rem', color:'#94a3b8' }}>{item}</span>
                          </div>
                        ))}
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Tech Stack */}
                {result.stack && (
                  <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1rem', padding:'1.5rem', marginBottom:'1.5rem' }}>
                    <p style={{ fontSize:'0.8rem', fontWeight:700, color:'#94a3b8', marginBottom:'1rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Recommended Tech Stack</p>
                    <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                      {Object.entries(result.stack).map(([category, techs]) => (
                        <div key={category} style={{ display:'flex', alignItems:'center', gap:'1rem', flexWrap:'wrap' }}>
                          <span style={{ fontSize:'0.75rem', fontWeight:600, color:'#64748b', textTransform:'capitalize', minWidth:'80px' }}>{category}:</span>
                          <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem' }}>
                            {(Array.isArray(techs) ? techs : [techs]).map(t => (
                              <span key={t} style={{ padding:'0.2rem 0.6rem', borderRadius:'0.375rem', fontSize:'0.75rem', fontWeight:600, background:'rgba(99,102,241,0.12)', color:'#a5b4fc', border:'1px solid rgba(99,102,241,0.2)' }}>{t}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CTA */}
                <ToolCTA
                  toolName="this architecture"
                  message="Want us to build this system for you? We handle frontend, backend, database and deployment — fixed price, source code included."
                  accentColor="#a78bfa"
                />

                {/* Folder Structure */}
                {result.folder && (
                  <div style={{ background:'rgba(11,14,20,0.8)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1rem', overflow:'hidden' }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.875rem 1.25rem', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                      <span style={{ fontSize:'0.8rem', fontWeight:600, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em' }}>Folder Structure</span>
                      <button onClick={copyFolder} style={{ display:'flex', alignItems:'center', gap:'0.375rem', padding:'0.3rem 0.75rem', borderRadius:'0.5rem', border:'1px solid rgba(255,255,255,0.1)', background:'transparent', cursor:'pointer', fontSize:'0.75rem', color: copied ? '#06d6a0' : '#64748b', transition:'all 0.2s' }}>
                        {copied ? <><Check size={12} />Copied</> : <><Copy size={12} />Copy</>}
                      </button>
                    </div>
                    <pre style={{ padding:'1.25rem', fontSize:'0.8rem', color:'#94a3b8', lineHeight:1.7, overflowX:'auto', margin:0, fontFamily:"'Fira Code', monospace" }}>{result.folder}</pre>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </AppLayout>
  )
}
