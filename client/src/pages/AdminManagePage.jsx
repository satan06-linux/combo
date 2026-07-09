import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import Sidebar from '../components/Sidebar'
import { formatDate } from '../components/StatusBadge'
import API from '../api/axios'
import { Shield, Plus, X, Key, Loader2, AlertTriangle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const labelStyle = { display:'block', fontSize:'13px', fontWeight:500, color:'#94a3b8', marginBottom:'6px' }
const gridTwo = { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }

export default function AdminManagePage() {
  const { user } = useAuth()
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', confirm:'' })
  const [creating, setCreating] = useState(false)
  const [resetId, setResetId] = useState(null)
  const [resetPw, setResetPw] = useState('')

  const [features, setFeatures] = useState({
    idea_generator: true,
    roadmap_builder: true,
    architecture: true,
    docs_generator: true,
    viva_prep: true,
    ai_chat: true
  })

  const load = () => {
    setLoading(true)
    API.get('/api/admin/admins').then(r => setAdmins(r.data)).finally(() => setLoading(false))
  }

  useEffect(() => { 
    load() 
    API.get('/api/ai/features').then(r => setFeatures(r.data)).catch(() => {})
  }, [])

  const toggleFeature = async (key) => {
    const updatedFeatures = { ...features, [key]: !features[key] }
    setFeatures(updatedFeatures)
    try {
      await API.put('/api/admin/features', { features: updatedFeatures })
      toast.success(`${key.replace('_', ' ')} status updated!`)
    } catch (err) {
      toast.error('Failed to update feature flags')
      // Revert state
      setFeatures(features)
    }
  }

  const createAdmin = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setCreating(true)
    try {
      await API.post('/api/admin/create-admin', { name:form.name, email:form.email, phone:form.phone, password:form.password })
      toast.success(`Admin '${form.name}' created!`)
      setForm({ name:'', email:'', phone:'', password:'', confirm:'' })
      setShowForm(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create admin')
    } finally { setCreating(false) }
  }

  const resetPassword = async (id) => {
    if (resetPw.length < 8) { toast.error('Password must be at least 8 characters'); return }
    try {
      await API.put(`/api/admin/admins/${id}/reset-password`, { password: resetPw })
      toast.success('Password updated!')
      setResetId(null); setResetPw('')
    } catch { toast.error('Failed to update password') }
  }

  const fv = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#060818' }}>
      <Sidebar />
      <main style={{ flex:1, padding:'36px 40px', overflowY:'auto' }}>
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.35 }}>

          {/* Header */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'28px', flexWrap:'wrap', gap:'12px' }}>
            <div>
              <h1 className="gradient-text" style={{ fontSize:'28px', fontWeight:800, fontFamily:'Inter,sans-serif', lineHeight:1.1 }}>
                Admin Accounts
              </h1>
              <p style={{ color:'#64748b', fontSize:'13px', marginTop:'4px' }}>Manage all administrator accounts</p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className={showForm ? 'btn-secondary' : 'btn-primary'}
              style={{ display:'flex', alignItems:'center', gap:'7px', padding:'10px 20px', fontSize:'13px' }}
            >
              {showForm ? <><X size={14} style={{ position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Cancel</span></> : <><Plus size={14} style={{ position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Add Admin</span></>}
            </button>
          </div>

          {/* Create form */}
          <AnimatePresence>
            {showForm && (
              <motion.div
                initial={{ opacity:0, y:-12, height:0 }}
                animate={{ opacity:1, y:0, height:'auto' }}
                exit={{ opacity:0, y:-12, height:0 }}
                style={{ overflow:'hidden', marginBottom:'20px' }}
              >
                <div style={{ background:'rgba(99,102,241,0.05)', border:'1px solid rgba(99,102,241,0.2)', borderRadius:'16px', padding:'24px' }}>
                  <h2 style={{ color:'#f1f5f9', fontSize:'15px', fontWeight:700, marginBottom:'20px' }}>Create New Admin Account</h2>
                  <form onSubmit={createAdmin}>
                    <div style={{ ...gridTwo, marginBottom:'14px' }}>
                      <div>
                        <label style={labelStyle}>Full Name *</label>
                        <input required value={form.name} onChange={fv('name')} className="input-field" placeholder="Admin Name" />
                      </div>
                      <div>
                        <label style={labelStyle}>Phone</label>
                        <input value={form.phone} onChange={fv('phone')} className="input-field" placeholder="+91 9999999999" />
                      </div>
                    </div>
                    <div style={{ marginBottom:'14px' }}>
                      <label style={labelStyle}>Email Address *</label>
                      <input type="email" required value={form.email} onChange={fv('email')} className="input-field" placeholder="admin@nexafian.tech" />
                    </div>
                    <div style={{ ...gridTwo, marginBottom:'20px' }}>
                      <div>
                        <label style={labelStyle}>Password *</label>
                        <input type="password" required value={form.password} onChange={fv('password')} className="input-field" placeholder="Min. 8 characters" />
                      </div>
                      <div>
                        <label style={labelStyle}>Confirm Password *</label>
                        <input type="password" required value={form.confirm} onChange={fv('confirm')} className="input-field" placeholder="Repeat password" />
                      </div>
                    </div>
                    <button type="submit" disabled={creating} className="btn-primary"
                      style={{ display:'flex', alignItems:'center', gap:'7px', padding:'10px 22px', fontSize:'13px' }}>
                      <Shield size={14} style={{ position:'relative', zIndex:1 }} />
                      <span style={{ position:'relative', zIndex:1 }}>{creating ? 'Creating...' : 'Create Admin Account'}</span>
                    </button>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

           {/* Peak Load Feature Board (Super Admin Only) */}
          {user?.email === 'admin@nexafian.tech' && (
            <div style={{ background:'rgba(99,102,241,0.03)', border:'1px solid rgba(99,102,241,0.15)', borderRadius:'16px', padding:'24px', marginBottom:'24px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'8px' }}>
                <Shield size={18} style={{ color:'#818cf8' }} />
                <h2 style={{ color:'#f1f5f9', fontSize:'16px', fontWeight:700, margin:0 }}>Peak Load Feature Board</h2>
                <span style={{ fontSize:'10px', color:'#f59e0b', background:'rgba(245,158,11,0.1)', border:'1px solid rgba(245,158,11,0.2)', padding:'2px 8px', borderRadius:'999px', fontWeight:600 }}>
                  Super Admin
                </span>
              </div>
              <p style={{ color:'#64748b', fontSize:'13px', margin:'0 0 20px 0', lineHeight:1.4 }}>
                Temporarily turn off heavy-load AI tools during high seasonal traffic spikes. Disabled features will disappear from sidebars and show lock screen overlays immediately.
              </p>
              
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:'14px' }}>
                {Object.keys(features).map(key => {
                  const toolDetails = {
                    idea_generator: { name: 'Idea Generator', desc: 'AI Project ideas generator' },
                    roadmap_builder: { name: 'Roadmap Builder', desc: 'Development blueprint planner' },
                    architecture: { name: 'Architecture Gen', desc: 'Sleek system layer designer' },
                    docs_generator: { name: 'Docs Generator', desc: 'Academic synopsis, PPT & reports' },
                    viva_prep: { name: 'Viva Prep', desc: 'Interactive interview questions' },
                    ai_chat: { name: 'AI Tutor Chat', desc: 'Context-aware student assistant' }
                  }[key] || { name: key, desc: 'AI Tool' }
                  
                  return (
                    <div key={key} style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'12px', padding:'14px 16px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'12px', transition:'all 0.2s' }}>
                      <div style={{ minWidth: 0 }}>
                        <p style={{ color:'#f1f5f9', fontSize:'13px', fontWeight:600, margin:0, truncate:true }}>{toolDetails.name}</p>
                        <p style={{ color:'#475569', fontSize:'10px', margin:'2px 0 0 0' }}>{toolDetails.desc}</p>
                      </div>
                      
                      {/* Slider switch toggle */}
                      <label style={{ position:'relative', display:'inline-block', width:'42px', height:'22px', flexShrink:0, cursor:'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={features[key]} 
                          onChange={() => toggleFeature(key)}
                          style={{ opacity:0, width:0, height:0 }} 
                        />
                        <span style={{
                          position:'absolute',
                          top:0, left:0, right:0, bottom:0,
                          borderRadius:'22px',
                          background: features[key] ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#334155',
                          transition:'0.3s'
                        }}>
                          <span style={{
                            position:'absolute',
                            height:'16px', width:'16px',
                            left:'3px', bottom:'3px',
                            borderRadius:'50%',
                            background:'#ffffff',
                            transform: features[key] ? 'translateX(20px)' : 'translateX(0px)',
                            transition:'0.3s',
                            boxShadow:'0 1px 3px rgba(0,0,0,0.3)'
                          }} />
                        </span>
                      </label>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Admins list */}
          <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'16px', overflow:'hidden', marginBottom:'20px' }}>
            <div style={{ padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,0.06)', background:'rgba(255,255,255,0.02)' }}>
              <span style={{ fontSize:'12px', color:'#475569', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.05em' }}>
                {admins.length} Admin Account{admins.length !== 1 ? 's' : ''}
              </span>
            </div>

            {loading ? (
              <div style={{ padding:'48px', textAlign:'center' }}>
                <Loader2 size={32} style={{ color:'#6366f1', margin:'0 auto 10px', display:'block' }} className="animate-spin" />
                <p style={{ color:'#64748b', fontSize:'13px' }}>Loading...</p>
              </div>
            ) : (
              admins.map((a, i) => (
                <div
                  key={a.id}
                  style={{ padding:'18px 20px', borderBottom: i < admins.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', transition:'background 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background='transparent'}
                >
                  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'16px', flexWrap:'wrap' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'14px' }}>
                      {/* Avatar */}
                      <div style={{ width:'46px', height:'46px', borderRadius:'50%', background:'linear-gradient(135deg,#8b5cf6,#6366f1)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'18px', flexShrink:0 }}>
                        {a.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'3px' }}>
                          <span style={{ color:'#f1f5f9', fontSize:'14px', fontWeight:700 }}>{a.name}</span>
                          {i === 0 && (
                            <span style={{ fontSize:'11px', color:'#f59e0b', background:'rgba(245,158,11,0.1)', border:'1px solid rgba(245,158,11,0.2)', padding:'2px 8px', borderRadius:'999px', fontWeight:600 }}>
                              Super Admin
                            </span>
                          )}
                        </div>
                        <p style={{ color:'#64748b', fontSize:'13px', marginBottom:'2px' }}>{a.email}</p>
                        {a.phone && <p style={{ color:'#475569', fontSize:'12px', marginBottom:'2px' }}>{a.phone}</p>}
                        <p style={{ color:'#334155', fontSize:'11px' }}>Created {formatDate(a.created_at)}</p>
                      </div>
                    </div>

                    {/* Reset password */}
                    <div style={{ display:'flex', alignItems:'center', gap:'8px', flexWrap:'wrap' }}>
                      {resetId === a.id ? (
                        <>
                          <input
                            type="password"
                            value={resetPw}
                            onChange={e => setResetPw(e.target.value)}
                            className="input-field"
                            style={{ width:'160px', padding:'7px 12px', fontSize:'13px' }}
                            placeholder="New password"
                          />
                          <button onClick={() => resetPassword(a.id)} className="btn-primary"
                            style={{ padding:'7px 14px', fontSize:'12px' }}>
                            <span style={{ position:'relative', zIndex:1 }}>Save</span>
                          </button>
                          <button onClick={() => { setResetId(null); setResetPw('') }} className="btn-secondary"
                            style={{ padding:'7px 14px', fontSize:'12px' }}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => setResetId(a.id)}
                          style={{ display:'flex', alignItems:'center', gap:'6px', fontSize:'12px', color:'#64748b', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', padding:'7px 14px', borderRadius:'9px', cursor:'pointer', transition:'all 0.2s' }}
                          onMouseEnter={e => { e.currentTarget.style.color='#818cf8'; e.currentTarget.style.borderColor='rgba(99,102,241,0.3)' }}
                          onMouseLeave={e => { e.currentTarget.style.color='#64748b'; e.currentTarget.style.borderColor='rgba(255,255,255,0.1)' }}
                        >
                          <Key size={13} /> Reset Password
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Security notice */}
          <div style={{ background:'rgba(245,158,11,0.05)', border:'1px solid rgba(245,158,11,0.18)', borderRadius:'14px', padding:'18px 20px' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'10px' }}>
              <AlertTriangle size={15} style={{ color:'#f59e0b' }} />
              <span style={{ color:'#fbbf24', fontSize:'13px', fontWeight:700 }}>Admin Account Security</span>
            </div>
            <ul style={{ color:'#94a3b8', fontSize:'12px', lineHeight:1.8, paddingLeft:'16px' }}>
              <li>All admins have full access to projects, users, and settings</li>
              <li>Default admin credentials are set in the server <code style={{ color:'#818cf8' }}>.env</code> file</li>
              <li>Change default passwords immediately after first login</li>
              <li>New admin accounts created here are stored securely in the database</li>
            </ul>
          </div>

        </motion.div>
      </main>
    </div>
  )
}
