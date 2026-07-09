import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import Sidebar from '../components/Sidebar'
import { StatusBadge, formatDate } from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'
import { MessagesSquare, Send, Bot, Loader2, Inbox, FolderOpen } from 'lucide-react'

export default function MessagesPage() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [selected, setSelected] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMsg, setNewMsg] = useState('')
  const [loadingProjects, setLoadingProjects] = useState(true)
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [sending, setSending] = useState(false)
  const chatRef = useRef()
  const pollRef = useRef()

  // load all client projects
  useEffect(() => {
    API.get('/api/projects/my-projects')
      .then(r => {
        setProjects(r.data)
        if (r.data.length > 0) selectProject(r.data[0])
      })
      .finally(() => setLoadingProjects(false))
  }, [])

  const selectProject = async (p) => {
    setSelected(p)
    setMessages([])
    setLoadingMsgs(true)
    clearInterval(pollRef.current)
    try {
      const { data } = await API.get(`/api/chat/${p.id}/messages`)
      setMessages(data)
    } finally {
      setLoadingMsgs(false)
    }
    // poll every 5s for new messages
    pollRef.current = setInterval(async () => {
      try {
        const { data } = await API.get(`/api/chat/${p.id}/messages`)
        setMessages(data)
      } catch {}
    }, 5000)
  }

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  useEffect(() => () => clearInterval(pollRef.current), [])

  const send = async (e) => {
    e.preventDefault()
    if (!newMsg.trim() || !selected) return
    setSending(true)
    try {
      const { data } = await API.post(`/api/chat/${selected.id}/messages`, { message: newMsg })
      setMessages(prev => [...prev, data])
      setNewMsg('')
    } finally {
      setSending(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#060818' }}>
      <Sidebar />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ padding: '28px 32px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MessagesSquare size={22} style={{ color: '#818cf8' }} />
            <h1 className="gradient-text" style={{ fontSize: '26px', fontWeight: 800, fontFamily: 'Inter,sans-serif' }}>Messages</h1>
          </div>
          <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>Chat directly with the NexaBuild team about your projects</p>
        </div>

        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

          {/* Project list — left panel */}
          <div style={{ width: '280px', borderRight: '1px solid rgba(255,255,255,0.06)', overflowY: 'auto', flexShrink: 0 }}>
            {loadingProjects ? (
              <div style={{ padding: '32px', textAlign: 'center' }}>
                <Loader2 size={24} style={{ color: '#6366f1', margin: '0 auto', display: 'block' }} className="animate-spin" />
              </div>
            ) : projects.length === 0 ? (
              <div style={{ padding: '32px 20px', textAlign: 'center' }}>
                <FolderOpen size={32} style={{ color: '#334155', margin: '0 auto 10px', display: 'block' }} />
                <p style={{ color: '#475569', fontSize: '13px' }}>No projects yet</p>
              </div>
            ) : (
              projects.map(p => (
                <div
                  key={p.id}
                  onClick={() => selectProject(p)}
                  style={{
                    padding: '14px 16px',
                    cursor: 'pointer',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    background: selected?.id === p.id ? 'rgba(99,102,241,0.12)' : 'transparent',
                    borderLeft: selected?.id === p.id ? '3px solid #6366f1' : '3px solid transparent',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { if (selected?.id !== p.id) e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
                  onMouseLeave={e => { if (selected?.id !== p.id) e.currentTarget.style.background = 'transparent' }}
                >
                  <p style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: 600, marginBottom: '5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <StatusBadge status={p.status} />
                    <span style={{ color: '#475569', fontSize: '11px' }}>{formatDate(p.created_at)}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Chat area — right panel */}
          {!selected ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '12px' }}>
              <Inbox size={40} style={{ color: '#334155' }} />
              <p style={{ color: '#475569', fontSize: '14px' }}>Select a project to view messages</p>
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

              {/* Chat header */}
              <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div>
                  <p style={{ color: '#f1f5f9', fontSize: '14px', fontWeight: 700 }}>{selected.title}</p>
                  <p style={{ color: '#475569', fontSize: '12px' }}>Project chat · replies from NexaBuild team</p>
                </div>
              </div>

              {/* Messages */}
              <div ref={chatRef} style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {loadingMsgs ? (
                  <div style={{ textAlign: 'center', paddingTop: '40px' }}>
                    <Loader2 size={24} style={{ color: '#6366f1', margin: '0 auto', display: 'block' }} className="animate-spin" />
                  </div>
                ) : messages.length === 0 ? (
                  <div style={{ textAlign: 'center', paddingTop: '60px' }}>
                    <MessagesSquare size={36} style={{ color: '#334155', margin: '0 auto 10px', display: 'block' }} />
                    <p style={{ color: '#475569', fontSize: '14px' }}>No messages yet. Say hi!</p>
                  </div>
                ) : (
                  messages.map(m => (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{ display: 'flex', justifyContent: m.sender_id === user?.id ? 'flex-end' : 'flex-start' }}
                    >
                      <div style={{
                        maxWidth: '68%',
                        padding: '10px 14px',
                        borderRadius: m.sender_id === user?.id ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        background: m.sender_id === user?.id ? 'rgba(99,102,241,0.25)' : 'rgba(255,255,255,0.05)',
                        border: m.sender_id === user?.id ? '1px solid rgba(99,102,241,0.35)' : '1px solid rgba(255,255,255,0.08)',
                        fontSize: '13px',
                        lineHeight: 1.6,
                        color: '#e2e8f0',
                      }}>
                        {m.sender_id !== user?.id && (
                          <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'4px', flexWrap:'wrap' }}>
                            <span style={{ fontSize: '11px', color: '#818cf8', fontWeight: 700 }}>
                              {m.sender_name}
                            </span>
                            {/* Show Creator/Worker label for admin messages */}
                            {m.sender_role === 'admin' && (
                              <span style={{
                                fontSize:'10px', fontWeight:700, padding:'1px 6px', borderRadius:'999px',
                                background: m.sender_name === 'Super Admin' ? 'rgba(245,158,11,0.12)' : 'rgba(99,102,241,0.12)',
                                color: m.sender_name === 'Super Admin' ? '#f59e0b' : '#818cf8',
                                border: m.sender_name === 'Super Admin' ? '1px solid rgba(245,158,11,0.3)' : '1px solid rgba(99,102,241,0.3)',
                              }}>
                                {m.sender_name === 'Super Admin' ? '👑 Creator' : '🔧 Worker'}
                              </span>
                            )}
                          </div>
                        )}
                        <p>{m.message}</p>
                        <p style={{ fontSize: '10px', color: m.sender_id === user?.id ? 'rgba(165,180,252,0.6)' : '#475569', marginTop: '4px', textAlign: 'right' }}>
                          {new Date(m.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Input */}
              <form onSubmit={send} style={{ padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: '10px' }}>
                <input
                  value={newMsg}
                  onChange={e => setNewMsg(e.target.value)}
                  placeholder="Type a message..."
                  className="input-field"
                  style={{ flex: 1, padding: '10px 14px', fontSize: '13px' }}
                />
                <button
                  type="submit"
                  disabled={sending || !newMsg.trim()}
                  className="btn-primary"
                  style={{ padding: '10px 18px', fontSize: '13px', gap: '6px', opacity: (!newMsg.trim() || sending) ? 0.5 : 1 }}
                >
                  <Send size={14} style={{ position: 'relative', zIndex: 1 }} />
                  <span style={{ position: 'relative', zIndex: 1 }}>Send</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
