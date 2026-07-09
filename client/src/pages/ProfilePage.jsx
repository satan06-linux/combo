import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'
import {
  User, Mail, Phone, Camera, Save, Loader2,
  Shield, Key, Eye, EyeOff, Trash2, CheckCircle2,
} from 'lucide-react'

const label = { display:'block', fontSize:'12px', fontWeight:600, color:'#94a3b8', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'0.06em' }
const card  = { background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'16px', padding:'24px', marginBottom:'20px' }

export default function ProfilePage() {
  const { user, updateUser, isSuperAdmin, isAdmin } = useAuth()
  const fileRef = useRef()

  // profile form
  const [form, setForm]         = useState({ name: user?.name || '', phone: user?.phone || '' })
  const [saving, setSaving]     = useState(false)
  const [uploading, setUploading] = useState(false)

  // password form
  const [pwForm, setPwForm]     = useState({ current: '', newPw: '', confirm: '' })
  const [showPw, setShowPw]     = useState({ current: false, newPw: false, confirm: false })
  const [savingPw, setSavingPw] = useState(false)

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const setPw = k => e => setPwForm(f => ({ ...f, [k]: e.target.value }))

  const saveProfile = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('Name is required'); return }
    setSaving(true)
    try {
      const { data } = await API.put('/api/users/profile', { name: form.name, phone: form.phone })
      updateUser(data)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const { data } = await API.post('/api/users/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      updateUser(data)
      toast.success('Avatar updated!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const removeAvatar = async () => {
    try {
      await API.delete('/api/users/avatar')
      updateUser({ avatar: '' })
      toast.success('Avatar removed')
    } catch {
      toast.error('Failed to remove avatar')
    }
  }

  const changePassword = async (e) => {
    e.preventDefault()
    if (pwForm.newPw !== pwForm.confirm) { toast.error('Passwords do not match'); return }
    if (pwForm.newPw.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setSavingPw(true)
    try {
      await API.put('/api/auth/profile', { name: user.name })
      // Use the change-password endpoint
      await API.post('/api/auth/change-password', { current_password: pwForm.current, new_password: pwForm.newPw })
      toast.success('Password changed!')
      setPwForm({ current: '', newPw: '', confirm: '' })
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to change password')
    } finally {
      setSavingPw(false)
    }
  }

  const roleLabel = isSuperAdmin() ? 'Super Admin · Creator' : isAdmin() ? 'Admin · Worker' : 'Client'
  const roleBg    = isSuperAdmin() ? 'rgba(245,158,11,0.12)' : isAdmin() ? 'rgba(99,102,241,0.12)' : 'rgba(16,185,129,0.12)'
  const roleColor = isSuperAdmin() ? '#f59e0b' : isAdmin() ? '#818cf8' : '#10b981'

  const avatarUrl = user?.avatar
    ? (user.avatar.startsWith('http') ? user.avatar : `http://localhost:8000${user.avatar}`)
    : null

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#060818' }}>
      <Sidebar />
      <main style={{ flex:1, padding:'36px 40px', overflowY:'auto', maxWidth:'760px' }}>
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>

          {/* Header */}
          <div style={{ marginBottom:'28px' }}>
            <h1 className="gradient-text" style={{ fontSize:'28px', fontWeight:800, fontFamily:'Inter,sans-serif', lineHeight:1.1 }}>My Profile</h1>
            <p style={{ color:'#64748b', fontSize:'13px', marginTop:'4px' }}>Manage your account details and preferences</p>
          </div>

          {/* ── Avatar + Name card ── */}
          <div style={card}>
            <h2 style={{ color:'#f1f5f9', fontSize:'15px', fontWeight:700, marginBottom:'20px' }}>Profile Picture</h2>
            <div style={{ display:'flex', alignItems:'center', gap:'20px', flexWrap:'wrap' }}>

              {/* Avatar */}
              <div style={{ position:'relative' }}>
                <div style={{ width:'80px', height:'80px', borderRadius:'50%', overflow:'hidden', border:'2px solid rgba(99,102,241,0.4)', flexShrink:0 }}>
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  ) : (
                    <div style={{ width:'100%', height:'100%', background:'linear-gradient(135deg,#6366f1,#8b5cf6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'28px', fontWeight:800, color:'white' }}>
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                {uploading && (
                  <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.5)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <Loader2 size={20} style={{ color:'white' }} className="animate-spin" />
                  </div>
                )}
              </div>

              <div>
                <div style={{ display:'flex', gap:'10px', flexWrap:'wrap', marginBottom:'8px' }}>
                  <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.gif,.webp" style={{ display:'none' }} onChange={handleAvatarChange} />
                  <button
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    style={{ display:'flex', alignItems:'center', gap:'6px', padding:'8px 16px', borderRadius:'10px', background:'rgba(99,102,241,0.12)', border:'1px solid rgba(99,102,241,0.3)', color:'#818cf8', cursor:'pointer', fontSize:'13px', fontWeight:600 }}
                  >
                    <Camera size={14} />
                    {uploading ? 'Uploading…' : 'Change Photo'}
                  </button>
                  {user?.avatar && (
                    <button
                      onClick={removeAvatar}
                      style={{ display:'flex', alignItems:'center', gap:'6px', padding:'8px 14px', borderRadius:'10px', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', color:'#f87171', cursor:'pointer', fontSize:'13px', fontWeight:600 }}
                    >
                      <Trash2 size={13} />
                      Remove
                    </button>
                  )}
                </div>
                <p style={{ color:'#475569', fontSize:'12px' }}>JPG, PNG, GIF, or WebP · Max 5 MB</p>
              </div>

              {/* Role badge */}
              <span style={{ marginLeft:'auto', padding:'5px 14px', borderRadius:'999px', background:roleBg, color:roleColor, fontSize:'12px', fontWeight:700, border:`1px solid ${roleColor}33` }}>
                {roleLabel}
              </span>
            </div>
          </div>

          {/* ── Profile form ── */}
          <form onSubmit={saveProfile} style={card}>
            <h2 style={{ color:'#f1f5f9', fontSize:'15px', fontWeight:700, marginBottom:'20px' }}>Personal Information</h2>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'16px' }}>
              <div>
                <label style={label}>
                  <User size={11} style={{ display:'inline', marginRight:'4px', verticalAlign:'middle' }} />
                  Full Name *
                </label>
                <input
                  value={form.name}
                  onChange={set('name')}
                  className="input-field"
                  placeholder="Your name"
                  required
                />
              </div>
              <div>
                <label style={label}>
                  <Mail size={11} style={{ display:'inline', marginRight:'4px', verticalAlign:'middle' }} />
                  Email Address
                </label>
                <input
                  value={user?.email || ''}
                  className="input-field"
                  disabled
                  style={{ opacity:0.5, cursor:'not-allowed' }}
                />
              </div>
            </div>

            <div style={{ marginBottom:'20px' }}>
              <label style={label}>
                <Phone size={11} style={{ display:'inline', marginRight:'4px', verticalAlign:'middle' }} />
                Phone / WhatsApp
              </label>
              <input
                value={form.phone}
                onChange={set('phone')}
                className="input-field"
                placeholder="+91 99999 99999"
              />
            </div>

            <button type="submit" disabled={saving} className="btn-primary" style={{ display:'flex', alignItems:'center', gap:'7px', padding:'10px 22px', fontSize:'13px' }}>
              {saving
                ? <><Loader2 size={14} style={{ animation:'spin 1s linear infinite', position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Saving…</span></>
                : <><Save size={14} style={{ position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Save Changes</span></>
              }
            </button>
          </form>

          {/* ── Change Password ── */}
          <form onSubmit={changePassword} style={card}>
            <h2 style={{ color:'#f1f5f9', fontSize:'15px', fontWeight:700, marginBottom:'4px', display:'flex', alignItems:'center', gap:'8px' }}>
              <Shield size={16} style={{ color:'#818cf8' }} />
              Change Password
            </h2>
            <p style={{ color:'#64748b', fontSize:'12px', marginBottom:'20px' }}>Leave blank if you don't want to change it.</p>

            <div style={{ display:'flex', flexDirection:'column', gap:'14px', marginBottom:'20px' }}>
              {[
                { key:'current', label:'Current Password' },
                { key:'newPw',   label:'New Password' },
                { key:'confirm', label:'Confirm New Password' },
              ].map(({ key, label: lbl }) => (
                <div key={key}>
                  <label style={label}>{lbl}</label>
                  <div style={{ position:'relative' }}>
                    <input
                      type={showPw[key] ? 'text' : 'password'}
                      value={pwForm[key]}
                      onChange={setPw(key)}
                      className="input-field"
                      placeholder="••••••••"
                      style={{ paddingRight:'40px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(s => ({ ...s, [key]: !s[key] }))}
                      style={{ position:'absolute', right:'12px', top:'50%', transform:'translateY(-50%)', background:'transparent', border:'none', cursor:'pointer', color:'#475569' }}
                    >
                      {showPw[key] ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={savingPw || !pwForm.current || !pwForm.newPw || !pwForm.confirm}
              className="btn-primary"
              style={{ display:'flex', alignItems:'center', gap:'7px', padding:'10px 22px', fontSize:'13px', opacity:(!pwForm.current || !pwForm.newPw || !pwForm.confirm) ? 0.5 : 1 }}
            >
              {savingPw
                ? <><Loader2 size={14} style={{ animation:'spin 1s linear infinite', position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Changing…</span></>
                : <><Key size={14} style={{ position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Change Password</span></>
              }
            </button>
          </form>

        </motion.div>
      </main>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
