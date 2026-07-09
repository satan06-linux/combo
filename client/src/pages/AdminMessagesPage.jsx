import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from '../components/Sidebar'
import { StatusBadge, formatDate, formatAmount } from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'
import {
  MessagesSquare, Send, Loader2, Inbox, Search, User,
  X, Crown, Wrench, Tag, IndianRupee, Calendar, Clock,
  Layers, FileText, ChevronDown,
} from 'lucide-react'

const SUPERADMIN_EMAIL = 'admin@nexafian.tech'

// ── Project Detail Popup ──────────────────────────────────────────────────────
function ProjectDetailPopup({ project, onClose, onReview, onEdit }) {
  if (!project) return null
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.8)', zIndex:9000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0, scale:0.95 }}
        style={{ background:'#0d1026', border:'1px solid rgba(99,102,241,0.3)', borderRadius:'1.25rem', width:'100%', maxWidth:'620px', maxHeight:'88vh', overflowY:'auto', padding:'1.75rem', position:'relative' }}>
        <button onClick={onClose} style={{ position:'absolute', top:'1rem', right:'1rem', background:'transparent', border:'none', cursor:'pointer', color:'#475569' }}><X size={18} /></button>
        <div style={{ marginBottom:'1.25rem', paddingRight:'2rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap', marginBottom:'6px' }}>
            <h2 style={{ color:'#f1f5f9', fontSize:'18px', fontWeight:800, margin:0 }}>{project.title}</h2>
            <StatusBadge status={project.status} />
          </div>
          <p style={{ color:'#64748b', fontSize:'12px' }}>{project.category} · Submitted {formatDate(project.created_at)}{project.reviewed_by && ` · Reviewed by ${project.reviewed_by}`}</p>
        </div>
        <div style={{ background:'rgba(99,102,241,0.06)', border:'1px solid rgba(99,102,241,0.18)', borderRadius:'0.875rem', padding:'14px 16px', marginBottom:'14px' }}>
          <p style={{ fontSize:'11px', color:'#818cf8', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'8px' }}>Client</p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'12px', fontSize:'13px', color:'#cbd5e1' }}>
            <span><span style={{ color:'#64748b' }}>Name: </span>{project.client_name}</span>
            <span><span style={{ color:'#64748b' }}>Email: </span>{project.client_email}</span>
            {project.client_phone && <span><span style={{ color:'#64748b' }}>Phone: </span>{project.client_phone}</span>}
          </div>
        </div>
        <div style={{ marginBottom:'14px' }}>
          <p style={{ fontSize:'11px', color:'#64748b', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'6px' }}>Description</p>
          <p style={{ color:'#94a3b8', fontSize:'13px', lineHeight:1.7, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'0.75rem', padding:'12px 14px' }}>{project.description}</p>
        </div>
        {project.requirements && (
          <div style={{ marginBottom:'14px' }}>
            <p style={{ fontSize:'11px', color:'#64748b', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'6px' }}>Requirements</p>
            <p style={{ color:'#94a3b8', fontSize:'13px', lineHeight:1.7, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'0.75rem', padding:'12px 14px' }}>{project.requirements}</p>
          </div>
        )}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', marginBottom:'14px' }}>
          {[
            { label:'Budget', value:`${formatAmount(project.budget_min)} – ${formatAmount(project.budget_max)}` },
            { label:'Deadline', value: formatDate(project.deadline) || '—' },
            { label:'Tech Stack', value: (project.tech_stack||[]).join(', ') || '—' },
            { label:'Submitted', value: formatDate(project.created_at) },
          ].map(({ label, value }) => (
            <div key={label} style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:'0.75rem', padding:'10px 14px' }}>
              <p style={{ fontSize:'11px', color:'#475569', fontWeight:600, marginBottom:'4px' }}>{label}</p>
              <p style={{ fontSize:'13px', color:'#e2e8f0', fontWeight:500 }}>{value}</p>
            </div>
          ))}
        </div>
        {project.total_amount && (
          <div style={{ background:'rgba(16,185,129,0.05)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:'0.875rem', padding:'14px 16px', marginBottom:'12px' }}>
            <p style={{ fontSize:'11px', color:'#10b981', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'8px' }}>Payment</p>
            <div style={{ display:'flex', flexWrap:'wrap', gap:'16px', fontSize:'13px' }}>
              <span style={{ color:'#cbd5e1' }}>Total: <strong style={{ color:'#f1f5f9' }}>{formatAmount(project.total_amount)}</strong></span>
              <span style={{ color: project.advance_paid ? '#10b981' : '#f59e0b' }}>Advance: <strong>{formatAmount(project.advance_amount)}</strong> · {project.advance_paid ? '✓ Paid' : 'Pending'}</span>
              <span style={{ color: project.final_paid ? '#10b981' : '#64748b' }}>Final: <strong>{formatAmount(project.final_amount || project.advance_amount)}</strong> · {project.final_paid ? '✓ Paid' : 'Pending'}</span>
            </div>
            {project.payment_notes && <p style={{ color:'#64748b', fontSize:'12px', marginTop:'8px' }}>{project.payment_notes}</p>}
          </div>
        )}
        {project.admin_notes && (
          <div style={{ background:'rgba(99,102,241,0.05)', border:'1px solid rgba(99,102,241,0.15)', borderRadius:'0.75rem', padding:'12px 14px', marginBottom:'12px' }}>
            <p style={{ fontSize:'11px', color:'#818cf8', fontWeight:700, marginBottom:'4px' }}>Note to Client</p>
            <p style={{ color:'#94a3b8', fontSize:'13px' }}>{project.admin_notes}</p>
          </div>
        )}
        <div style={{ display:'flex', gap:'10px', flexWrap:'wrap', marginTop:'4px' }}>
          {project.status === 'pending' && onReview && (
            <button onClick={() => onReview(project)} className="btn-primary" style={{ padding:'8px 18px', fontSize:'13px' }}>
              <span style={{ position:'relative', zIndex:1 }}>Review Project</span>
            </button>
          )}
          {onEdit && <button onClick={() => onEdit(project)} className="btn-secondary" style={{ padding:'8px 18px', fontSize:'13px' }}>Update</button>}
          <button onClick={onClose} style={{ padding:'8px 18px', fontSize:'13px', borderRadius:'10px', border:'1px solid rgba(255,255,255,0.1)', background:'transparent', color:'#64748b', cursor:'pointer' }}>Close</button>
        </div>
      </motion.div>
    </div>
  )
}

// ── Role badge helpers ────────────────────────────────────────────────────────
function RoleBadge({ label }) {
  const isCreator = label === 'Creator'
  return (
    <span style={{
      fontSize:'10px', fontWeight:700, padding:'1px 7px', borderRadius:'999px',
      background: isCreator ? 'rgba(245,158,11,0.15)' : 'rgba(99,102,241,0.15)',
      color: isCreator ? '#f59e0b' : '#818cf8',
      border: isCreator ? '1px solid rgba(245,158,11,0.3)' : '1px solid rgba(99,102,241,0.3)',
      display:'inline-flex', alignItems:'center', gap:'3px',
    }}>
      {isCreator ? <Crown size={9} /> : <Wrench size={9} />}
      {isCreator ? 'Creator' : 'Worker'}
    </span>
  )
}

// Determine Creator/Worker from sender name
// SuperAdmin is seeded as "Super Admin" — everything else is Worker
const getAdminLabel = (senderName) => senderName === 'Super Admin' ? 'Creator' : 'Worker'

export default function AdminMessagesPage() {
  const { user } = useAuth()
  const isSuperAdmin = user?.email === SUPERADMIN_EMAIL
  // SuperAdmin = Creator (fixed), Admin = Worker (fixed)
  const myLabel = isSuperAdmin ? 'Creator' : 'Worker'

  const [projects, setProjects]       = useState([])
  const [filtered, setFiltered]       = useState([])
  const [search, setSearch]           = useState('')
  const [selected, setSelected]       = useState(null)
  const [messages, setMessages]       = useState([])
  const [newMsg, setNewMsg]           = useState('')
  const [loadingProjects, setLoadingProjects] = useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [sending, setSending]         = useState(false)
  const [detailProject, setDetailProject] = useState(null)
  // SuperAdmin can choose to notify a specific admin worker; defaults to "All"
  const [admins, setAdmins]           = useState([])
  const [notifyAdmin, setNotifyAdmin] = useState('all')  // 'all' or admin id
  const [dropOpen, setDropOpen]       = useState(false)
  const chatRef  = useRef()
  const pollRef  = useRef()

  // load projects + admin list on mount
  useEffect(() => {
    API.get('/api/admin/projects?limit=200')
      .then(r => {
        const list = r.data.projects || []
        setProjects(list); setFiltered(list)
        if (list.length > 0) selectProject(list[0])
      })
      .finally(() => setLoadingProjects(false))

    // Only SuperAdmin needs the admin list for the notify selector
    if (isSuperAdmin) {
      API.get('/api/admin/admins')
        .then(r => setAdmins((r.data || []).filter(a => a.email !== SUPERADMIN_EMAIL)))
        .catch(() => {})
    }
  }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(projects.filter(p =>
      p.title.toLowerCase().includes(q) ||
      (p.client_name || '').toLowerCase().includes(q) ||
      (p.client_email || '').toLowerCase().includes(q)
    ))
  }, [search, projects])

  const selectProject = async (p) => {
    setSelected(p); setMessages([]); setLoadingMsgs(true)
    clearInterval(pollRef.current)
    try { const { data } = await API.get(`/api/chat/${p.id}/messages`); setMessages(data) }
    finally { setLoadingMsgs(false) }
    pollRef.current = setInterval(async () => {
      try { const { data } = await API.get(`/api/chat/${p.id}/messages`); setMessages(data) } catch {}
    }, 4000)
  }

  useEffect(() => { chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior:'smooth' }) }, [messages])
  useEffect(() => () => clearInterval(pollRef.current), [])

  const send = async (e) => {
    e.preventDefault()
    if (!newMsg.trim() || !selected) return
    setSending(true)
    try {
      const { data } = await API.post(`/api/chat/${selected.id}/messages`, { message: newMsg })
      setMessages(prev => [...prev, data])
      setNewMsg('')
    } finally { setSending(false) }
  }

  const S = {
    page:    { display:'flex', minHeight:'100vh', background:'#060818' },
    main:    { flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 },
    header:  { padding:'22px 28px 14px', borderBottom:'1px solid rgba(255,255,255,0.06)', flexShrink:0 },
    body:    { display:'flex', flex:1, overflow:'hidden' },
    sidebar: { width:'300px', borderRight:'1px solid rgba(255,255,255,0.06)', display:'flex', flexDirection:'column', flexShrink:0 },
    chat:    { flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 },
  }

  // label of currently selected notify target
  const notifyLabel = notifyAdmin === 'all'
    ? 'All Admins'
    : admins.find(a => a.id === notifyAdmin)?.name || 'Admin'

  return (
    <div style={S.page}>
      <Sidebar />
      <AnimatePresence>
        {detailProject && (
          <ProjectDetailPopup
            project={detailProject}
            onClose={() => setDetailProject(null)}
          />
        )}
      </AnimatePresence>
      <main style={S.main}>
        {/* Header */}
        <div style={S.header}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <MessagesSquare size={20} style={{ color:'#818cf8' }} />
            <h1 className="gradient-text" style={{ fontSize:'24px', fontWeight:800, fontFamily:'Inter,sans-serif', margin:0 }}>Messages</h1>
            <RoleBadge label={myLabel} />
          </div>
          <p style={{ color:'#64748b', fontSize:'12px', marginTop:'3px' }}>All project chats — click a project title to view full details</p>
        </div>

        <div style={S.body}>
          {/* ── Project List ── */}
          <div style={S.sidebar}>
            <div style={{ padding:'10px 12px', borderBottom:'1px solid rgba(255,255,255,0.05)', flexShrink:0 }}>
              <div style={{ position:'relative' }}>
                <Search size={12} style={{ position:'absolute', left:'9px', top:'50%', transform:'translateY(-50%)', color:'#475569' }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects or clients…"
                  style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'8px', padding:'7px 10px 7px 26px', color:'#e2e8f0', fontSize:'12px', outline:'none', boxSizing:'border-box' }} />
              </div>
            </div>
            <div style={{ overflowY:'auto', flex:1 }}>
              {loadingProjects ? (
                <div style={{ padding:'32px', textAlign:'center' }}><Loader2 size={22} style={{ color:'#6366f1', margin:'0 auto', display:'block' }} className="animate-spin" /></div>
              ) : filtered.length === 0 ? (
                <div style={{ padding:'28px 16px', textAlign:'center' }}><Inbox size={26} style={{ color:'#334155', margin:'0 auto 8px', display:'block' }} /><p style={{ color:'#475569', fontSize:'12px' }}>No projects found</p></div>
              ) : filtered.map(p => (
                <div key={p.id} onClick={() => selectProject(p)}
                  style={{ padding:'12px 14px', cursor:'pointer', borderBottom:'1px solid rgba(255,255,255,0.04)', background: selected?.id===p.id ? 'rgba(99,102,241,0.12)' : 'transparent', borderLeft: selected?.id===p.id ? '3px solid #6366f1' : '3px solid transparent', transition:'all 0.15s' }}
                  onMouseEnter={e => { if(selected?.id!==p.id) e.currentTarget.style.background='rgba(255,255,255,0.03)' }}
                  onMouseLeave={e => { if(selected?.id!==p.id) e.currentTarget.style.background='transparent' }}>
                  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'6px', marginBottom:'4px' }}>
                    <p style={{ color:'#e2e8f0', fontSize:'12px', fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', flex:1, lineHeight:1.4 }}>{p.title}</p>
                    <div style={{ flexShrink:0 }}><StatusBadge status={p.status} /></div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:'4px', marginBottom:'3px' }}>
                    <User size={10} style={{ color:'#475569', flexShrink:0 }} />
                    <p style={{ color:'#64748b', fontSize:'11px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.client_name}</p>
                  </div>
                  <button onClick={e => { e.stopPropagation(); setDetailProject(p) }}
                    style={{ fontSize:'10px', color:'#6366f1', background:'transparent', border:'none', cursor:'pointer', padding:0, textDecoration:'underline' }}>
                    View details
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* ── Chat Area ── */}
          {!selected ? (
            <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'12px' }}>
              <MessagesSquare size={40} style={{ color:'#334155' }} />
              <p style={{ color:'#475569', fontSize:'14px' }}>Select a project to view and reply</p>
            </div>
          ) : (
            <div style={S.chat}>
              {/* Chat header */}
              <div style={{ padding:'12px 18px', borderBottom:'1px solid rgba(255,255,255,0.06)', background:'rgba(99,102,241,0.04)', flexShrink:0 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'10px' }}>
                  <div style={{ minWidth:0 }}>
                    <p style={{ color:'#f1f5f9', fontSize:'14px', fontWeight:700, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{selected.title}</p>
                    <p style={{ color:'#475569', fontSize:'11px', marginTop:'2px' }}>{selected.client_name} · {selected.client_email}{selected.client_phone && ` · ${selected.client_phone}`}</p>
                  </div>
                  <button onClick={() => setDetailProject(selected)}
                    style={{ fontSize:'12px', color:'#818cf8', background:'rgba(99,102,241,0.1)', border:'1px solid rgba(99,102,241,0.25)', borderRadius:'8px', padding:'5px 12px', cursor:'pointer', flexShrink:0, fontWeight:600, whiteSpace:'nowrap' }}>
                    View Project
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div ref={chatRef} style={{ flex:1, overflowY:'auto', padding:'16px 20px', display:'flex', flexDirection:'column', gap:'10px' }}>
                {loadingMsgs ? (
                  <div style={{ textAlign:'center', paddingTop:'40px' }}><Loader2 size={22} style={{ color:'#6366f1', margin:'0 auto', display:'block' }} className="animate-spin" /></div>
                ) : messages.length === 0 ? (
                  <div style={{ textAlign:'center', paddingTop:'60px' }}>
                    <MessagesSquare size={34} style={{ color:'#334155', margin:'0 auto 10px', display:'block' }} />
                    <p style={{ color:'#475569', fontSize:'13px' }}>No messages yet</p>
                  </div>
                ) : messages.map(m => {
                  const isAdminMsg = m.sender_role === 'admin'
                  const adminLabel = isAdminMsg ? getAdminLabel(m.sender_name) : null
                  return (
                    <motion.div key={m.id} initial={{ opacity:0, y:5 }} animate={{ opacity:1, y:0 }}
                      style={{ display:'flex', justifyContent: isAdminMsg ? 'flex-end' : 'flex-start' }}>
                      <div style={{ maxWidth:'70%', padding:'9px 13px', borderRadius: isAdminMsg ? '14px 14px 3px 14px' : '14px 14px 14px 3px', background: isAdminMsg ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)', border: isAdminMsg ? '1px solid rgba(99,102,241,0.35)' : '1px solid rgba(255,255,255,0.1)', fontSize:'13px', lineHeight:1.6, color:'#e2e8f0' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'4px', flexWrap:'wrap' }}>
                          <span style={{ fontSize:'11px', color: isAdminMsg ? '#a5b4fc' : '#94a3b8', fontWeight:700 }}>{m.sender_name}</span>
                          {isAdminMsg && <RoleBadge label={adminLabel} />}
                          {!isAdminMsg && <span style={{ fontSize:'10px', color:'#475569', fontWeight:600 }}>Client</span>}
                        </div>
                        <p>{m.message}</p>
                        <p style={{ fontSize:'10px', color:'#475569', marginTop:'3px', textAlign:'right' }}>
                          {new Date(m.created_at).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })} · {formatDate(m.created_at)}
                        </p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>

              {/* ── Reply input ── */}
              <form onSubmit={send} style={{ padding:'12px 16px', borderTop:'1px solid rgba(255,255,255,0.06)', background:'rgba(255,255,255,0.01)', flexShrink:0 }}>
                {/* Role info row */}
                <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'8px', flexWrap:'wrap' }}>
                  <span style={{ fontSize:'11px', color:'#475569', fontWeight:600 }}>Sending as:</span>
                  <RoleBadge label={myLabel} />
                  <span style={{ fontSize:'11px', color:'#475569' }}>{user?.name}</span>

                  {/* SuperAdmin only: pick which admin worker to notify (optional) */}
                  {isSuperAdmin && admins.length > 0 && (
                    <>
                      <span style={{ fontSize:'11px', color:'#334155', marginLeft:'8px' }}>Notify:</span>
                      <div style={{ position:'relative' }}>
                        <button type="button" onClick={() => setDropOpen(o => !o)}
                          style={{ display:'flex', alignItems:'center', gap:'5px', padding:'3px 10px 3px 8px', borderRadius:'999px', background:'rgba(99,102,241,0.1)', border:'1px solid rgba(99,102,241,0.3)', color:'#818cf8', fontSize:'11px', fontWeight:600, cursor:'pointer' }}>
                          <Wrench size={10} />{notifyLabel}<ChevronDown size={10} />
                        </button>
                        <AnimatePresence>
                          {dropOpen && (
                            <motion.div initial={{ opacity:0, y:-4 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-4 }}
                              style={{ position:'absolute', bottom:'calc(100% + 6px)', left:0, background:'#0d1026', border:'1px solid rgba(255,255,255,0.12)', borderRadius:'10px', overflow:'hidden', zIndex:100, minWidth:'150px', boxShadow:'0 8px 24px rgba(0,0,0,0.5)' }}>
                              <button type="button" onClick={() => { setNotifyAdmin('all'); setDropOpen(false) }}
                                style={{ width:'100%', display:'flex', alignItems:'center', gap:'7px', padding:'9px 14px', background: notifyAdmin==='all' ? 'rgba(99,102,241,0.1)' : 'transparent', border:'none', cursor:'pointer', fontSize:'12px', color:'#94a3b8', textAlign:'left' }}>
                                All Admins
                              </button>
                              {admins.map(a => (
                                <button key={a.id} type="button" onClick={() => { setNotifyAdmin(a.id); setDropOpen(false) }}
                                  style={{ width:'100%', display:'flex', alignItems:'center', gap:'7px', padding:'9px 14px', background: notifyAdmin===a.id ? 'rgba(99,102,241,0.1)' : 'transparent', border:'none', cursor:'pointer', fontSize:'12px', color:'#818cf8', textAlign:'left' }}>
                                  <Wrench size={11} />{a.name}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </>
                  )}
                  <span style={{ fontSize:'10px', color:'#334155', marginLeft:'auto' }}>All admins see this chat</span>
                </div>

                <div style={{ display:'flex', gap:'8px' }}>
                  <input value={newMsg} onChange={e => setNewMsg(e.target.value)}
                    onKeyDown={e => { if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); send(e) } }}
                    placeholder={`Reply to ${selected.client_name}…`}
                    className="input-field" style={{ flex:1, padding:'9px 13px', fontSize:'13px' }} />
                  <button type="submit" disabled={sending || !newMsg.trim()} className="btn-primary"
                    style={{ padding:'9px 16px', fontSize:'13px', gap:'6px', opacity:(!newMsg.trim()||sending)?0.5:1 }}>
                    <Send size={14} style={{ position:'relative', zIndex:1 }} />
                    <span style={{ position:'relative', zIndex:1 }}>Send</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
