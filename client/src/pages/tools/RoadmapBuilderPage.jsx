import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AppLayout from '../../components/AppLayout'
import FeatureLockOverlay from '../../components/FeatureLockOverlay'
import ToolCTA from '../../components/ToolCTA'
import { useSEO } from '../../hooks/useSEO'
import API from '../../api/axios'
import { Target, CheckCircle2, Circle, ChevronDown, ChevronUp, RefreshCw, AlertCircle } from 'lucide-react'

const timeframes = [
  { value: '1week', label: '1 Week' },
  { value: '2weeks', label: '2 Weeks' },
  { value: '1month', label: '1 Month' },
  { value: '2months', label: '2 Months' },
]

export default function RoadmapBuilderPage() {
  useSEO(
    'Free Project Roadmap Builder — AI Phase-by-Phase Plan — NexaBuild Studio',
    'Convert your project idea into a structured week-by-week roadmap. Free AI tool for students and developers.',
    ['project roadmap builder', 'software project plan', 'final year project roadmap', 'AI roadmap generator']
  )
  const [projectTitle, setProjectTitle] = useState('')
  const [projectDesc, setProjectDesc] = useState('')
  const [timeframe, setTimeframe] = useState('')
  const [roadmap, setRoadmap] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState({})
  const [completed, setCompleted] = useState({})
  const [isLocked, setIsLocked] = useState(false)

  useEffect(() => {
    API.get('/api/ai/features')
      .then(r => {
        if (r.data?.roadmap_builder === false) {
          setIsLocked(true)
        }
      })
      .catch(err => {
        if (err.response?.status === 503) {
          setIsLocked(true)
        }
      })
  }, [])

  const build = async () => {
    if (!projectTitle.trim() || !timeframe) return
    setLoading(true)
    setRoadmap([])
    setCompleted({})
    setExpanded({})
    setError('')
    try {
      const { data } = await API.post('/api/ai/roadmap', {
        project_title: projectTitle,
        project_description: projectDesc,
        timeframe,
      })
      setRoadmap(data.roadmap || [])
      setExpanded({ 0: true })
    } catch (err) {
      if (err.response?.status === 503) {
        setIsLocked(true)
      } else {
        setError(err.response?.data?.detail || 'Failed to generate roadmap. Make sure the backend is running.')
      }
    } finally {
      setLoading(false)
    }
  }

  const toggleTask = (pi, ti) => {
    const key = `${pi}-${ti}`
    setCompleted(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const totalTasks = roadmap.reduce((acc, p) => acc + (p.tasks?.length || 0), 0)
  const completedCount = Object.values(completed).filter(Boolean).length
  const progress = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0

  return (
    <AppLayout>
      <div style={{ position: 'relative', minHeight: 'calc(100vh - 100px)' }}>
        {isLocked && <FeatureLockOverlay featureName="Roadmap Builder" />}
        <div style={{ filter: isLocked ? 'blur(5px)' : 'none', pointerEvents: isLocked ? 'none' : 'auto', maxWidth: '860px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>

        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} style={{ marginBottom: '2rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1rem' }}>
            <div style={{ width:'48px', height:'48px', borderRadius:'0.875rem', background:'rgba(6,214,160,0.12)', border:'1px solid rgba(6,214,160,0.25)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Target size={22} style={{ color:'#06d6a0' }} />
            </div>
            <div>
              <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:'1.75rem', fontWeight:800, color:'#f1f5f9', lineHeight:1.1 }}>Roadmap Builder</h1>
              <p style={{ color:'#64748b', fontSize:'0.85rem', marginTop:'0.25rem' }}>AI-powered — convert your project idea into a structured plan</p>
            </div>
          </div>
          <div style={{ height:'1px', background:'linear-gradient(90deg, rgba(6,214,160,0.4), transparent)' }} />
        </motion.div>

        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
          style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1.25rem', padding:'2rem', marginBottom:'2rem' }}>
          <div style={{ marginBottom:'1.25rem' }}>
            <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Project Title *</label>
            <input value={projectTitle} onChange={e => setProjectTitle(e.target.value)} placeholder="e.g. AI-Powered Resume Analyzer" className="input-field" />
          </div>
          <div style={{ marginBottom:'1.25rem' }}>
            <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Brief Description (optional)</label>
            <textarea value={projectDesc} onChange={e => setProjectDesc(e.target.value)} placeholder="What does your project do?" className="input-field" style={{ minHeight:'70px' }} />
          </div>
          <div style={{ marginBottom:'1.5rem' }}>
            <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.75rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Project Duration *</label>
            <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap' }}>
              {timeframes.map(t => (
                <button key={t.value} onClick={() => setTimeframe(t.value)}
                  style={{ padding:'0.625rem 1.25rem', borderRadius:'0.75rem', border:`1px solid ${timeframe===t.value ? 'rgba(6,214,160,0.5)' : 'rgba(255,255,255,0.1)'}`, background: timeframe===t.value ? 'rgba(6,214,160,0.1)' : 'transparent', cursor:'pointer', fontSize:'0.875rem', fontWeight:600, color: timeframe===t.value ? '#06d6a0' : '#94a3b8', transition:'all 0.2s' }}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div style={{ display:'flex', alignItems:'flex-start', gap:'0.625rem', padding:'0.875rem 1rem', borderRadius:'0.75rem', background:'rgba(244,63,94,0.08)', border:'1px solid rgba(244,63,94,0.25)', marginBottom:'1rem' }}>
              <AlertCircle size={15} style={{ color:'#f43f5e', flexShrink:0, marginTop:'1px' }} />
              <p style={{ fontSize:'0.82rem', color:'#f43f5e' }}>{error}</p>
            </div>
          )}

          <button onClick={build} disabled={!projectTitle.trim() || !timeframe || loading} className="btn-primary" style={{ width:'100%', padding:'0.875rem', fontSize:'0.95rem', gap:'0.5rem' }}>
            {loading
              ? <><RefreshCw size={16} style={{ animation:'spin 1s linear infinite', position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Building roadmap with AI...</span></>
              : <><Target size={16} style={{ position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Build My Roadmap</span></>}
          </button>
        </motion.div>

        <AnimatePresence>
          {roadmap.length > 0 && (
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}>
              {/* Progress */}
              <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1rem', padding:'1.25rem 1.5rem', marginBottom:'1.5rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.75rem' }}>
                  <span style={{ fontSize:'0.85rem', fontWeight:600, color:'#f1f5f9' }}>Overall Progress</span>
                  <span style={{ fontSize:'0.85rem', fontWeight:700, color:'#06d6a0' }}>{completedCount}/{totalTasks} tasks · {progress}%</span>
                </div>
                <div style={{ height:'6px', borderRadius:'9999px', background:'rgba(255,255,255,0.08)', overflow:'hidden' }}>
                  <div style={{ height:'100%', borderRadius:'9999px', background:'linear-gradient(90deg, #6366f1, #06d6a0)', width:`${progress}%`, transition:'width 0.5s ease' }} />
                </div>
              </div>

              {/* CTA — convert tool users into project clients */}
              <ToolCTA
                toolName="this project"
                message="Have a project in mind? Submit a request and we'll build it for you — structured plan, fixed price, source code delivered."
                accentColor="#06d6a0"
              />

              {/* Phases */}
              {roadmap.map((phase, pi) => (
                <motion.div key={pi} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay: pi*0.08 }}
                  style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${(phase.color || '#6366f1')}22`, borderRadius:'1.25rem', marginBottom:'1rem', overflow:'hidden' }}>
                  <button onClick={() => setExpanded(prev => ({ ...prev, [pi]: !prev[pi] }))}
                    style={{ width:'100%', padding:'1.25rem 1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', background:'transparent', border:'none', cursor:'pointer', textAlign:'left' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.875rem' }}>
                      <div style={{ width:'10px', height:'10px', borderRadius:'50%', background: phase.color || '#6366f1', boxShadow:`0 0 8px ${phase.color || '#6366f1'}` }} />
                      <div>
                        <span style={{ fontSize:'0.95rem', fontWeight:700, color:'#f1f5f9' }}>{phase.phase}</span>
                        {phase.duration && <span style={{ fontSize:'0.75rem', color:'#64748b', marginLeft:'0.75rem' }}>{phase.duration}</span>}
                      </div>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                      <span style={{ fontSize:'0.75rem', color: phase.color || '#6366f1' }}>
                        {(phase.tasks || []).filter((_, ti) => completed[`${pi}-${ti}`]).length}/{(phase.tasks || []).length}
                      </span>
                      {expanded[pi] ? <ChevronUp size={16} style={{ color:'#64748b' }} /> : <ChevronDown size={16} style={{ color:'#64748b' }} />}
                    </div>
                  </button>
                  <AnimatePresence>
                    {expanded[pi] && (
                      <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.25 }}
                        style={{ overflow:'hidden', borderTop:`1px solid ${(phase.color || '#6366f1')}15` }}>
                        <div style={{ padding:'0.5rem 1.5rem 1.25rem' }}>
                          {(phase.tasks || []).map((task, ti) => {
                            const done = completed[`${pi}-${ti}`]
                            return (
                              <div key={ti} onClick={() => toggleTask(pi, ti)}
                                style={{ display:'flex', alignItems:'flex-start', gap:'0.875rem', padding:'0.875rem 0', borderBottom: ti < (phase.tasks.length-1) ? '1px solid rgba(255,255,255,0.04)' : 'none', cursor:'pointer' }}>
                                {done
                                  ? <CheckCircle2 size={18} style={{ color:'#06d6a0', flexShrink:0, marginTop:'1px' }} />
                                  : <Circle size={18} style={{ color:'#334155', flexShrink:0, marginTop:'1px' }} />}
                                <div>
                                  <p style={{ fontSize:'0.875rem', fontWeight:600, color: done ? '#64748b' : '#e2e8f0', textDecoration: done ? 'line-through' : 'none', marginBottom:'0.25rem' }}>{task.task}</p>
                                  {task.detail && <p style={{ fontSize:'0.78rem', color:'#64748b', lineHeight:1.5 }}>{task.detail}</p>}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </AppLayout>
  )
}
