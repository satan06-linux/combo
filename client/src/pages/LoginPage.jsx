
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Mail, Lock, LogIn, Eye, EyeOff, ArrowRight } from 'lucide-react'
import logo from '../assets/logo.png'

/* ── shared inline style tokens ─────────────────────────────────────────────── */
const S = {
  page: {
    minHeight: '100vh',
    background: '#060818',
    backgroundImage: 'linear-gradient(rgba(99,102,241,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.06) 1px, transparent 1px)',
    backgroundSize: '50px 50px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem 1.25rem',
    position: 'relative',
    overflow: 'hidden',
  },
  orb1: { position:'absolute', top:'20%', left:'10%', width:'320px', height:'320px', background:'rgba(99,102,241,0.1)', borderRadius:'50%', filter:'blur(80px)', pointerEvents:'none' },
  orb2: { position:'absolute', bottom:'20%', right:'10%', width:'260px', height:'260px', background:'rgba(139,92,246,0.1)', borderRadius:'50%', filter:'blur(80px)', pointerEvents:'none' },
  wrap: { width:'100%', maxWidth:'440px', position:'relative', zIndex:1 },
  logoRow: { display:'flex', alignItems:'center', justifyContent:'center', gap:'0.625rem', marginBottom:'1.5rem', textDecoration:'none' },
  logoBox: { width:'44px', height:'44px', borderRadius:'0.75rem', background:'linear-gradient(135deg,#6366f1,#7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:900, fontSize:'0.875rem', boxShadow:'0 8px 24px rgba(99,102,241,0.4)' },
  logoText: { fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:'1.25rem', background:'linear-gradient(135deg,#6366f1,#a78bfa,#06d6a0)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' },
  heading: { textAlign:'center', marginBottom:'2rem' },
  h1: { fontSize:'1.625rem', fontWeight:700, color:'#f1f5f9', margin:'0 0 0.375rem' },
  sub: { fontSize:'0.875rem', color:'#94a3b8', margin:0 },
  card: { background:'rgba(255,255,255,0.05)', backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'1.25rem', padding:'2rem' },
  fieldWrap: { marginBottom:'1.25rem' },
  label: { display:'block', fontSize:'0.875rem', fontWeight:500, color:'#cbd5e1', marginBottom:'0.5rem' },
  inputWrap: { position:'relative' },
  iconLeft: { position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'#64748b', pointerEvents:'none', display:'flex', alignItems:'center' },
  iconRight: { position:'absolute', right:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'#64748b', cursor:'pointer', background:'none', border:'none', padding:0, display:'flex', alignItems:'center' },
  input: { width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'0.75rem', padding:'0.75rem 0.875rem 0.75rem 2.75rem', color:'#e2e8f0', fontSize:'0.9rem', outline:'none', fontFamily:'Inter,sans-serif', boxSizing:'border-box', transition:'border-color 0.2s, box-shadow 0.2s' },
  inputR: { paddingRight:'2.75rem' },
  errBox: { display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:'0.75rem', padding:'0.75rem 1rem', color:'#f87171', fontSize:'0.875rem', marginBottom:'1rem' },
  errDot: { width:'6px', height:'6px', borderRadius:'50%', background:'#f87171', flexShrink:0 },
  submitBtn: { width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', background:'linear-gradient(135deg,#6366f1,#4f46e5)', color:'white', fontWeight:600, fontSize:'1rem', padding:'0.875rem', borderRadius:'0.75rem', border:'none', cursor:'pointer', transition:'all 0.3s', position:'relative', overflow:'hidden', marginTop:'0.5rem' },
  footer: { textAlign:'center', marginTop:'1.25rem', fontSize:'0.875rem', color:'#64748b' },
  link: { color:'#818cf8', fontWeight:500, textDecoration:'none', display:'inline-flex', alignItems:'center', gap:'0.25rem' },
  divider: { height:'1px', background:'rgba(255,255,255,0.07)', margin:'1rem 0' },
  hint: { textAlign:'center', fontSize:'0.75rem', color:'#475569' },
  spinner: { width:'16px', height:'16px', border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'white', borderRadius:'50%', animation:'spin 0.7s linear infinite', flexShrink:0 },
}

export default function LoginPage() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [err, setErr] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [focused, setFocused] = useState('')

  const focusStyle = { borderColor:'#6366f1', boxShadow:'0 0 0 3px rgba(99,102,241,0.15)', background:'rgba(99,102,241,0.05)' }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErr('')
    const res = await login(form.email, form.password)
    if (res.success) {
      toast.success(`Welcome back, ${res.user.name}!`)
      navigate(res.user.role === 'admin' ? '/admin' : '/dashboard')
    } else {
      setErr(res.error)
    }
  }

  return (
    <div style={S.page}>
      <div style={S.orb1} />
      <div style={S.orb2} />

      <motion.div initial={{ opacity:0, y:28 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.45 }} style={S.wrap}>
        {/* Logo */}
        <Link to="/" style={S.logoRow}>
          <img src={logo} alt="NexaBuild Studio Logo" style={{ height:'44px', width:'auto', filter:'drop-shadow(0 8px 24px rgba(99,102,241,0.4))' }} />
          <span style={S.logoText}>NexaBuild Studio</span>
        </Link>

        {/* Heading */}
        <div style={S.heading}>
          <h1 style={S.h1}>Welcome back</h1>
          <p style={S.sub}>Sign in to your account to continue</p>
        </div>

        {/* Card */}
        <div style={S.card}>
          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={S.fieldWrap}>
              <label style={S.label}>Email address</label>
              <div style={S.inputWrap}>
                <span style={S.iconLeft}><Mail size={15} /></span>
                <input
                  type="email" required value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  onFocus={() => setFocused('email')} onBlur={() => setFocused('')}
                  style={{ ...S.input, ...(focused === 'email' ? focusStyle : {}) }}
                  placeholder="you@example.com" autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div style={S.fieldWrap}>
              <label style={S.label}>Password</label>
              <div style={S.inputWrap}>
                <span style={S.iconLeft}><Lock size={15} /></span>
                <input
                  type={showPass ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  onFocus={() => setFocused('pass')} onBlur={() => setFocused('')}
                  style={{ ...S.input, ...S.inputR, ...(focused === 'pass' ? focusStyle : {}) }}
                  placeholder="••••••••" autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={S.iconRight} aria-label="Toggle password">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {err && (
              <motion.div initial={{ opacity:0, y:-6 }} animate={{ opacity:1, y:0 }} style={S.errBox}>
                <span style={S.errDot} />{err}
              </motion.div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading} style={{ ...S.submitBtn, opacity: loading ? 0.7 : 1 }}>
              {loading
                ? <><span style={S.spinner} /> Signing in...</>
                : <><LogIn size={16} /> Sign In</>
              }
            </button>
          </form>

          {/* Footer */}
          <div style={S.footer}>
            Don't have an account?{' '}
            <Link to="/register" style={S.link}>Create one free <ArrowRight size={12} /></Link>
          </div>

          <div style={S.divider} />
          <p style={S.hint}>Admin? Use your admin credentials to access the admin panel.</p>
        </div>
      </motion.div>
    </div>
  )
}
