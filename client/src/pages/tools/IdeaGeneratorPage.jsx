import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AppLayout from '../../components/AppLayout'
import FeatureLockOverlay from '../../components/FeatureLockOverlay'
import ToolCTA from '../../components/ToolCTA'
import { useSEO } from '../../hooks/useSEO'
import API from '../../api/axios'
import { Sparkles, RefreshCw, BookOpen, Copy, Check, AlertCircle } from 'lucide-react'

const domains = [
  { value: 'CSE', label: 'Computer Science (CSE)' },
  { value: 'ECE', label: 'Electronics & Communication (ECE)' },
  { value: 'EEE', label: 'Electrical Engineering (EEE)' },
  { value: 'MECH', label: 'Mechanical Engineering' },
  { value: 'CIVIL', label: 'Civil Engineering' },
  { value: 'IT', label: 'Information Technology (IT)' },
  { value: 'DS', label: 'Data Science / AI-ML' },
  { value: 'CYBER', label: 'Cybersecurity' },
]

const difficulties = [
  { value: 'beginner', label: 'Beginner', desc: '1–2 weeks, basic concepts', color: '#06d6a0' },
  { value: 'intermediate', label: 'Intermediate', desc: '3–4 weeks, moderate complexity', color: '#f59e0b' },
  { value: 'advanced', label: 'Advanced', desc: '5–8 weeks, complex systems', color: '#f43f5e' },
]

const semesters = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', 'Final Year']

export default function IdeaGeneratorPage() {
  useSEO(
    'Free Project Idea Generator for Engineering Students — NexaBuild Studio',
    'Get 3 AI-generated final year project ideas tailored to your domain, difficulty, and semester. CSE, IT, ECE, DS, and more. Free to use.',
    ['project idea generator', 'final year project ideas', 'CSE project ideas', 'engineering project ideas', 'AI project generator']
  )
  const [domain, setDomain] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [semester, setSemester] = useState('')
  const [interests, setInterests] = useState('')
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(null)
  const [isLocked, setIsLocked] = useState(false)

  useEffect(() => {
    API.get('/api/ai/features')
      .then(r => {
        if (r.data?.idea_generator === false) {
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
    if (!domain || !difficulty) return
    setLoading(true)
    setIdeas([])
    setError('')
    try {
      const { data } = await API.post('/api/ai/ideas', {
        domain, difficulty, semester, interests,
      })
      setIdeas(data.ideas || [])
    } catch (err) {
      if (err.response?.status === 503) {
        setIsLocked(true)
      } else {
        setError(err.response?.data?.detail || 'Failed to generate ideas. Make sure the backend is running and GROQ_API_KEY is set.')
      }
    } finally {
      setLoading(false)
    }
  }

  const copyIdea = (idea, idx) => {
    const text = `Project: ${idea.title}\n\nDescription: ${idea.description}\n\nTech Stack: ${(idea.tech_stack || []).join(', ')}\n\nUse Case: ${idea.use_case}`
    navigator.clipboard.writeText(text)
    setCopied(idx)
    setTimeout(() => setCopied(null), 2000)
  }

  const diffColor = difficulties.find(d => d.value === difficulty)?.color || '#6366f1'

  return (
    <AppLayout>
      <div style={{ position: 'relative', minHeight: 'calc(100vh - 100px)' }}>
        {isLocked && <FeatureLockOverlay featureName="Idea Generator" />}
        <div style={{ filter: isLocked ? 'blur(5px)' : 'none', pointerEvents: isLocked ? 'none' : 'auto', maxWidth: '900px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>

        {/* Header */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} style={{ marginBottom: '2rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1rem' }}>
            <div style={{ width:'48px', height:'48px', borderRadius:'0.875rem', background:'rgba(99,102,241,0.15)', border:'1px solid rgba(99,102,241,0.3)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Sparkles size={22} style={{ color:'#818cf8' }} />
            </div>
            <div>
              <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:'1.75rem', fontWeight:800, color:'#f1f5f9', lineHeight:1.1 }}>Project Idea Generator</h1>
              <p style={{ color:'#64748b', fontSize:'0.85rem', marginTop:'0.25rem' }}>AI-powered — get 3 unique project ideas tailored to your domain</p>
            </div>
          </div>
          <div style={{ height:'1px', background:'linear-gradient(90deg, rgba(99,102,241,0.4), transparent)' }} />
        </motion.div>

        {/* Form */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
          style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1.25rem', padding:'2rem', marginBottom:'2rem' }}>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'1.25rem', marginBottom:'1.5rem' }}>
            <div>
              <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Engineering Domain *</label>
              <select value={domain} onChange={e => setDomain(e.target.value)} className="input-field">
                <option value="">Select domain...</option>
                {domains.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Semester</label>
              <select value={semester} onChange={e => setSemester(e.target.value)} className="input-field">
                <option value="">Select semester...</option>
                {semesters.map(s => <option key={s} value={s}>{s} Semester</option>)}
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Interests (optional)</label>
              <input value={interests} onChange={e => setInterests(e.target.value)} placeholder="e.g. web, AI, IoT..." className="input-field" />
            </div>
          </div>

          {/* Difficulty */}
          <div style={{ marginBottom:'1.5rem' }}>
            <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.75rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Difficulty Level *</label>
            <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap' }}>
              {difficulties.map(d => (
                <button key={d.value} onClick={() => setDifficulty(d.value)}
                  style={{ padding:'0.75rem 1.25rem', borderRadius:'0.875rem', border:`1px solid ${difficulty===d.value ? d.color+'66' : 'rgba(255,255,255,0.1)'}`, background: difficulty===d.value ? `${d.color}15` : 'transparent', cursor:'pointer', transition:'all 0.2s', textAlign:'left' }}>
                  <div style={{ fontSize:'0.875rem', fontWeight:600, color: difficulty===d.value ? d.color : '#94a3b8' }}>{d.label}</div>
                  <div style={{ fontSize:'0.72rem', color:'#64748b', marginTop:'0.2rem' }}>{d.desc}</div>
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

          <button onClick={generate} disabled={!domain || !difficulty || loading} className="btn-primary" style={{ width:'100%', padding:'0.875rem', fontSize:'0.95rem', gap:'0.5rem' }}>
            {loading
              ? <><RefreshCw size={16} style={{ animation:'spin 1s linear infinite', position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Generating with AI...</span></>
              : <><Sparkles size={16} style={{ position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Generate 3 Project Ideas</span></>}
          </button>
        </motion.div>

        {/* Results */}
        <AnimatePresence>
          {ideas.length > 0 && (
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}>
              <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1.25rem' }}>
                <Sparkles size={15} style={{ color:'#06d6a0' }} />
                <span style={{ fontSize:'0.85rem', fontWeight:600, color:'#06d6a0' }}>
                  {ideas.length} ideas generated for {domains.find(d=>d.value===domain)?.label}
                </span>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                {ideas.map((idea, i) => (
                  <motion.div key={i} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.1 }}
                    style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1.25rem', padding:'1.75rem', position:'relative', overflow:'hidden' }}>
                    <div style={{ position:'absolute', top:0, right:0, width:'200px', height:'200px', background:`${diffColor}08`, borderRadius:'50%', filter:'blur(60px)', pointerEvents:'none' }} />
                    <div style={{ position:'relative', zIndex:1 }}>
                      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'1rem', marginBottom:'0.875rem' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                          <span style={{ width:'28px', height:'28px', borderRadius:'0.5rem', background:`${diffColor}20`, border:`1px solid ${diffColor}40`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.75rem', fontWeight:800, color:diffColor, flexShrink:0 }}>
                            {String(i+1).padStart(2,'0')}
                          </span>
                          <h3 style={{ fontWeight:700, color:'#f1f5f9', fontSize:'1rem', lineHeight:1.3 }}>{idea.title}</h3>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', flexShrink:0 }}>
                          {idea.complexity && (
                            <span style={{ padding:'0.2rem 0.6rem', borderRadius:'0.375rem', fontSize:'0.72rem', fontWeight:700,
                              background: idea.complexity==='Hard' ? 'rgba(244,63,94,0.1)' : idea.complexity==='Medium' ? 'rgba(245,158,11,0.1)' : 'rgba(6,214,160,0.1)',
                              color: idea.complexity==='Hard' ? '#f43f5e' : idea.complexity==='Medium' ? '#f59e0b' : '#06d6a0',
                              border: `1px solid ${idea.complexity==='Hard' ? 'rgba(244,63,94,0.3)' : idea.complexity==='Medium' ? 'rgba(245,158,11,0.3)' : 'rgba(6,214,160,0.3)'}`,
                            }}>{idea.complexity}</span>
                          )}
                          <button onClick={() => copyIdea(idea, i)} style={{ padding:'0.375rem 0.75rem', borderRadius:'0.5rem', border:'1px solid rgba(255,255,255,0.1)', background:'transparent', cursor:'pointer', display:'flex', alignItems:'center', gap:'0.375rem', fontSize:'0.75rem', color: copied===i ? '#06d6a0' : '#64748b', transition:'all 0.2s' }}>
                            {copied===i ? <><Check size={12} />Copied</> : <><Copy size={12} />Copy</>}
                          </button>
                        </div>
                      </div>
                      <p style={{ color:'#94a3b8', fontSize:'0.875rem', lineHeight:1.7, marginBottom:'1rem' }}>{idea.description}</p>
                      {idea.tech_stack?.length > 0 && (
                        <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem', marginBottom:'0.875rem' }}>
                          {idea.tech_stack.map(t => (
                            <span key={t} style={{ padding:'0.2rem 0.6rem', borderRadius:'0.375rem', fontSize:'0.72rem', fontWeight:600, background:'rgba(99,102,241,0.12)', color:'#a5b4fc', border:'1px solid rgba(99,102,241,0.2)' }}>{t}</span>
                          ))}
                        </div>
                      )}
                      {idea.use_case && (
                        <div style={{ display:'flex', alignItems:'flex-start', gap:'0.5rem', padding:'0.75rem', borderRadius:'0.75rem', background:'rgba(6,214,160,0.06)', border:'1px solid rgba(6,214,160,0.15)' }}>
                          <BookOpen size={13} style={{ color:'#06d6a0', marginTop:'2px', flexShrink:0 }} />
                          <p style={{ fontSize:'0.8rem', color:'#94a3b8', lineHeight:1.5 }}><span style={{ color:'#06d6a0', fontWeight:600 }}>Use Case: </span>{idea.use_case}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
              <div style={{ marginTop:'1.5rem', textAlign:'center' }}>
                <button onClick={generate} disabled={loading} style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem', padding:'0.625rem 1.25rem', borderRadius:'0.75rem', border:'1px solid rgba(255,255,255,0.1)', background:'transparent', cursor:'pointer', fontSize:'0.85rem', color:'#64748b', transition:'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.color='#a5b4fc'; e.currentTarget.style.borderColor='rgba(99,102,241,0.4)' }}
                  onMouseLeave={e => { e.currentTarget.style.color='#64748b'; e.currentTarget.style.borderColor='rgba(255,255,255,0.1)' }}>
                  <RefreshCw size={14} /> Regenerate
                </button>
              </div>

              {/* CTA — convert tool users into project clients */}
              <ToolCTA
                toolName="one of these project ideas"
                message="Like one of these ideas? Submit a project request and we'll build it for you — fixed price, source code included, 50% advance model."
                accentColor="#818cf8"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </AppLayout>
  )
}
