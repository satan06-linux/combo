
import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { User, Mail, Lock, Eye, EyeOff, UserPlus, ArrowRight, CheckCircle, Search, ChevronDown } from 'lucide-react'
import logo from '../assets/logo.png'

/* ─── Country data ────────────────────────────────────────────────────────────
   flag | name | dial | iso2 | maxDigits (local number without dial code)
──────────────────────────────────────────────────────────────────────────── */
const COUNTRIES = [
  { flag:'🇮🇳', name:'India',               dial:'+91',  iso:'IN', max:10 },
  { flag:'🇺🇸', name:'United States',        dial:'+1',   iso:'US', max:10 },
  { flag:'🇬🇧', name:'United Kingdom',       dial:'+44',  iso:'GB', max:10 },
  { flag:'🇦🇺', name:'Australia',            dial:'+61',  iso:'AU', max:9  },
  { flag:'🇨🇦', name:'Canada',               dial:'+1',   iso:'CA', max:10 },
  { flag:'🇩🇪', name:'Germany',              dial:'+49',  iso:'DE', max:11 },
  { flag:'🇫🇷', name:'France',               dial:'+33',  iso:'FR', max:9  },
  { flag:'🇯🇵', name:'Japan',                dial:'+81',  iso:'JP', max:10 },
  { flag:'🇨🇳', name:'China',                dial:'+86',  iso:'CN', max:11 },
  { flag:'🇧🇷', name:'Brazil',               dial:'+55',  iso:'BR', max:11 },
  { flag:'🇲🇽', name:'Mexico',               dial:'+52',  iso:'MX', max:10 },
  { flag:'🇿🇦', name:'South Africa',         dial:'+27',  iso:'ZA', max:9  },
  { flag:'🇳🇬', name:'Nigeria',              dial:'+234', iso:'NG', max:10 },
  { flag:'🇰🇪', name:'Kenya',                dial:'+254', iso:'KE', max:9  },
  { flag:'🇵🇰', name:'Pakistan',             dial:'+92',  iso:'PK', max:10 },
  { flag:'🇧🇩', name:'Bangladesh',           dial:'+880', iso:'BD', max:10 },
  { flag:'🇱🇰', name:'Sri Lanka',            dial:'+94',  iso:'LK', max:9  },
  { flag:'🇳🇵', name:'Nepal',                dial:'+977', iso:'NP', max:10 },
  { flag:'🇦🇪', name:'UAE',                  dial:'+971', iso:'AE', max:9  },
  { flag:'🇸🇦', name:'Saudi Arabia',         dial:'+966', iso:'SA', max:9  },
  { flag:'🇸🇬', name:'Singapore',            dial:'+65',  iso:'SG', max:8  },
  { flag:'🇲🇾', name:'Malaysia',             dial:'+60',  iso:'MY', max:10 },
  { flag:'🇮🇩', name:'Indonesia',            dial:'+62',  iso:'ID', max:12 },
  { flag:'🇵🇭', name:'Philippines',          dial:'+63',  iso:'PH', max:10 },
  { flag:'🇹🇭', name:'Thailand',             dial:'+66',  iso:'TH', max:9  },
  { flag:'🇻🇳', name:'Vietnam',              dial:'+84',  iso:'VN', max:10 },
  { flag:'🇰🇷', name:'South Korea',          dial:'+82',  iso:'KR', max:10 },
  { flag:'🇷🇺', name:'Russia',               dial:'+7',   iso:'RU', max:10 },
  { flag:'🇺🇦', name:'Ukraine',              dial:'+380', iso:'UA', max:9  },
  { flag:'🇵🇱', name:'Poland',               dial:'+48',  iso:'PL', max:9  },
  { flag:'🇮🇹', name:'Italy',                dial:'+39',  iso:'IT', max:10 },
  { flag:'🇪🇸', name:'Spain',                dial:'+34',  iso:'ES', max:9  },
  { flag:'🇳🇱', name:'Netherlands',          dial:'+31',  iso:'NL', max:9  },
  { flag:'🇸🇪', name:'Sweden',               dial:'+46',  iso:'SE', max:9  },
  { flag:'🇳🇴', name:'Norway',               dial:'+47',  iso:'NO', max:8  },
  { flag:'🇩🇰', name:'Denmark',              dial:'+45',  iso:'DK', max:8  },
  { flag:'🇫🇮', name:'Finland',              dial:'+358', iso:'FI', max:10 },
  { flag:'🇨🇭', name:'Switzerland',          dial:'+41',  iso:'CH', max:9  },
  { flag:'🇦🇹', name:'Austria',              dial:'+43',  iso:'AT', max:11 },
  { flag:'🇧🇪', name:'Belgium',              dial:'+32',  iso:'BE', max:9  },
  { flag:'🇵🇹', name:'Portugal',             dial:'+351', iso:'PT', max:9  },
  { flag:'🇬🇷', name:'Greece',               dial:'+30',  iso:'GR', max:10 },
  { flag:'🇹🇷', name:'Turkey',               dial:'+90',  iso:'TR', max:10 },
  { flag:'🇮🇱', name:'Israel',               dial:'+972', iso:'IL', max:9  },
  { flag:'🇪🇬', name:'Egypt',                dial:'+20',  iso:'EG', max:10 },
  { flag:'🇲🇦', name:'Morocco',              dial:'+212', iso:'MA', max:9  },
  { flag:'🇦🇷', name:'Argentina',            dial:'+54',  iso:'AR', max:10 },
  { flag:'🇨🇱', name:'Chile',                dial:'+56',  iso:'CL', max:9  },
  { flag:'🇨🇴', name:'Colombia',             dial:'+57',  iso:'CO', max:10 },
  { flag:'🇵🇪', name:'Peru',                 dial:'+51',  iso:'PE', max:9  },
  { flag:'🇳🇿', name:'New Zealand',          dial:'+64',  iso:'NZ', max:9  },
]

/* ─── Styles ──────────────────────────────────────────────────────────────── */
const S = {
  page: { minHeight:'100vh', background:'#060818', backgroundImage:'linear-gradient(rgba(99,102,241,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,0.06) 1px,transparent 1px)', backgroundSize:'50px 50px', display:'flex', alignItems:'center', justifyContent:'center', padding:'2.5rem 1.25rem', position:'relative', overflow:'hidden' },
  orb1: { position:'absolute', top:'15%', left:'8%', width:'320px', height:'320px', background:'rgba(99,102,241,0.1)', borderRadius:'50%', filter:'blur(80px)', pointerEvents:'none' },
  orb2: { position:'absolute', bottom:'15%', right:'8%', width:'260px', height:'260px', background:'rgba(139,92,246,0.1)', borderRadius:'50%', filter:'blur(80px)', pointerEvents:'none' },
  wrap: { width:'100%', maxWidth:'460px', position:'relative', zIndex:1 },
  logoRow: { display:'flex', alignItems:'center', justifyContent:'center', gap:'0.625rem', marginBottom:'1.5rem', textDecoration:'none' },
  logoBox: { width:'44px', height:'44px', borderRadius:'0.75rem', background:'linear-gradient(135deg,#6366f1,#7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:900, fontSize:'0.875rem', boxShadow:'0 8px 24px rgba(99,102,241,0.4)' },
  logoText: { fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:'1.25rem', background:'linear-gradient(135deg,#6366f1,#a78bfa,#06d6a0)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' },
  heading: { textAlign:'center', marginBottom:'1.75rem' },
  h1: { fontSize:'1.625rem', fontWeight:700, color:'#f1f5f9', margin:'0 0 0.375rem' },
  sub: { fontSize:'0.875rem', color:'#94a3b8', margin:0 },
  card: { background:'rgba(255,255,255,0.05)', backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'1.25rem', padding:'2rem' },
  row2: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.875rem', marginBottom:'1.125rem' },
  fieldWrap: { marginBottom:'1.125rem' },
  label: { display:'block', fontSize:'0.8rem', fontWeight:600, color:'#cbd5e1', marginBottom:'0.4rem', letterSpacing:'0.01em' },
  inputWrap: { position:'relative' },
  iconLeft: { position:'absolute', left:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'#64748b', pointerEvents:'none', display:'flex', alignItems:'center' },
  iconRight: { position:'absolute', right:'0.875rem', top:'50%', transform:'translateY(-50%)', color:'#64748b', cursor:'pointer', background:'none', border:'none', padding:0, display:'flex', alignItems:'center' },
  input: { width:'100%', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'0.75rem', padding:'0.7rem 0.875rem 0.7rem 2.625rem', color:'#e2e8f0', fontSize:'0.875rem', outline:'none', fontFamily:'Inter,sans-serif', boxSizing:'border-box', transition:'border-color 0.2s, box-shadow 0.2s' },
  inputR: { paddingRight:'2.625rem' },
  focusStyle: { borderColor:'#6366f1', boxShadow:'0 0 0 3px rgba(99,102,241,0.15)', background:'rgba(99,102,241,0.05)' },
  errBox: { display:'flex', alignItems:'center', gap:'0.5rem', background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:'0.75rem', padding:'0.7rem 1rem', color:'#f87171', fontSize:'0.85rem', marginBottom:'1rem' },
  errDot: { width:'6px', height:'6px', borderRadius:'50%', background:'#f87171', flexShrink:0 },
  submitBtn: { width:'100%', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem', background:'linear-gradient(135deg,#6366f1,#4f46e5)', color:'white', fontWeight:600, fontSize:'1rem', padding:'0.875rem', borderRadius:'0.75rem', border:'none', cursor:'pointer', transition:'all 0.3s', position:'relative', overflow:'hidden', marginTop:'0.75rem' },
  footer: { textAlign:'center', marginTop:'1.25rem', fontSize:'0.875rem', color:'#64748b' },
  link: { color:'#818cf8', fontWeight:500, textDecoration:'none', display:'inline-flex', alignItems:'center', gap:'0.25rem' },
  trustNote: { textAlign:'center', fontSize:'0.75rem', color:'#475569', marginTop:'1rem' },
  spinner: { width:'16px', height:'16px', border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'white', borderRadius:'50%', animation:'spin 0.7s linear infinite', flexShrink:0 },
}

/* ─── Country Phone Picker ────────────────────────────────────────────────── */
function PhonePicker({ value, onChange, country, onCountryChange }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const dropRef = useRef(null)
  const searchRef = useRef(null)

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Focus search when dropdown opens
  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 50)
  }, [open])

  const filtered = search.trim()
    ? COUNTRIES.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.dial.includes(search) ||
        c.iso.toLowerCase().includes(search.toLowerCase())
      )
    : COUNTRIES

  const handleSelect = (c) => {
    onCountryChange(c)
    setOpen(false)
    setSearch('')
  }

  // Only allow digits, auto-limit to country max
  const handlePhoneInput = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, country.max)
    onChange(digits)
  }

  return (
    <div style={{ position:'relative' }} ref={dropRef}>
      <div style={{ display:'flex', gap:'0.5rem' }}>
        {/* Country selector button */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          style={{
            display:'flex', alignItems:'center', gap:'0.375rem',
            background:'rgba(255,255,255,0.05)',
            border:`1px solid ${open ? '#6366f1' : 'rgba(255,255,255,0.1)'}`,
            borderRadius:'0.75rem',
            padding:'0.7rem 0.75rem',
            color:'#e2e8f0', fontSize:'0.875rem',
            cursor:'pointer', whiteSpace:'nowrap',
            flexShrink:0, minWidth:'100px',
            transition:'border-color 0.2s',
            boxShadow: open ? '0 0 0 3px rgba(99,102,241,0.15)' : 'none',
          }}
        >
          <span style={{ fontSize:'1.1rem', lineHeight:1 }}>{country.flag}</span>
          <span style={{ color:'#94a3b8', fontWeight:500 }}>{country.dial}</span>
          <ChevronDown size={13} style={{ color:'#64748b', marginLeft:'auto', transform: open ? 'rotate(180deg)' : 'none', transition:'transform 0.2s' }} />
        </button>

        {/* Phone number input */}
        <div style={{ position:'relative', flex:1 }}>
          <input
            type="tel"
            value={value}
            onChange={handlePhoneInput}
            placeholder={`${country.max} digit number`}
            style={{
              width:'100%', background:'rgba(255,255,255,0.05)',
              border:'1px solid rgba(255,255,255,0.1)',
              borderRadius:'0.75rem',
              padding:'0.7rem 0.875rem',
              color:'#e2e8f0', fontSize:'0.875rem',
              outline:'none', fontFamily:'Inter,sans-serif',
              boxSizing:'border-box', transition:'border-color 0.2s, box-shadow 0.2s',
              letterSpacing:'0.05em',
            }}
            onFocus={e => { e.target.style.borderColor='#6366f1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,0.15)'; e.target.style.background='rgba(99,102,241,0.05)' }}
            onBlur={e => { e.target.style.borderColor='rgba(255,255,255,0.1)'; e.target.style.boxShadow='none'; e.target.style.background='rgba(255,255,255,0.05)' }}
          />
          {/* Character count */}
          {value.length > 0 && (
            <span style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)', fontSize:'0.7rem', color: value.length === country.max ? '#06d6a0' : '#64748b' }}>
              {value.length}/{country.max}
            </span>
          )}
        </div>
      </div>

      {/* Country name + full number preview */}
      {value.length > 0 && (
        <div style={{ marginTop:'0.375rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
          <span style={{ fontSize:'0.7rem', color:'#64748b' }}>{country.name}</span>
          <span style={{ fontSize:'0.7rem', color:'#475569' }}>·</span>
          <span style={{ fontSize:'0.7rem', color:'#818cf8', fontFamily:'monospace' }}>
            {country.dial} {value}
          </span>
          {value.length === country.max && (
            <span style={{ display:'flex', alignItems:'center', gap:'0.2rem', fontSize:'0.7rem', color:'#06d6a0' }}>
              <CheckCircle size={10} /> Valid
            </span>
          )}
        </div>
      )}

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity:0, y:-8, scale:0.97 }}
            animate={{ opacity:1, y:0, scale:1 }}
            exit={{ opacity:0, y:-8, scale:0.97 }}
            transition={{ duration:0.15 }}
            style={{
              position:'absolute', top:'calc(100% + 6px)', left:0, right:0, zIndex:100,
              background:'#141830',
              border:'1px solid rgba(255,255,255,0.12)',
              borderRadius:'0.875rem',
              overflow:'hidden',
              boxShadow:'0 20px 60px rgba(0,0,0,0.6)',
            }}
          >
            {/* Search */}
            <div style={{ padding:'0.625rem', borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ position:'relative' }}>
                <Search size={13} style={{ position:'absolute', left:'0.625rem', top:'50%', transform:'translateY(-50%)', color:'#64748b' }} />
                <input
                  ref={searchRef}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search country or code..."
                  style={{
                    width:'100%', background:'rgba(255,255,255,0.06)',
                    border:'1px solid rgba(255,255,255,0.08)',
                    borderRadius:'0.5rem',
                    padding:'0.5rem 0.75rem 0.5rem 2rem',
                    color:'#e2e8f0', fontSize:'0.8rem',
                    outline:'none', fontFamily:'Inter,sans-serif',
                    boxSizing:'border-box',
                  }}
                />
              </div>
            </div>

            {/* List */}
            <div style={{ maxHeight:'220px', overflowY:'auto' }}>
              {filtered.length === 0 ? (
                <div style={{ padding:'1rem', textAlign:'center', color:'#64748b', fontSize:'0.8rem' }}>
                  No countries found
                </div>
              ) : filtered.map(c => (
                <button
                  key={c.iso}
                  type="button"
                  onClick={() => handleSelect(c)}
                  style={{
                    width:'100%', display:'flex', alignItems:'center', gap:'0.625rem',
                    padding:'0.6rem 0.875rem',
                    background: c.iso === country.iso ? 'rgba(99,102,241,0.15)' : 'transparent',
                    border:'none', cursor:'pointer',
                    transition:'background 0.15s',
                    textAlign:'left',
                  }}
                  onMouseEnter={e => { if (c.iso !== country.iso) e.currentTarget.style.background='rgba(255,255,255,0.05)' }}
                  onMouseLeave={e => { if (c.iso !== country.iso) e.currentTarget.style.background='transparent' }}
                >
                  <span style={{ fontSize:'1.1rem', lineHeight:1, flexShrink:0 }}>{c.flag}</span>
                  <span style={{ flex:1, fontSize:'0.82rem', color: c.iso === country.iso ? '#a5b4fc' : '#cbd5e1', fontWeight: c.iso === country.iso ? 600 : 400 }}>
                    {c.name}
                  </span>
                  <span style={{ fontSize:'0.78rem', color:'#64748b', fontFamily:'monospace', flexShrink:0 }}>{c.dial}</span>
                  {c.iso === country.iso && (
                    <CheckCircle size={12} style={{ color:'#818cf8', flexShrink:0 }} />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─── Password strength meter ─────────────────────────────────────────────── */
function PasswordStrength({ password }) {
  if (!password) return null
  const checks = [
    { label:'8+ chars', ok: password.length >= 8 },
    { label:'Uppercase', ok: /[A-Z]/.test(password) },
    { label:'Number', ok: /\d/.test(password) },
  ]
  const score = checks.filter(c => c.ok).length
  const barColors = ['','#ef4444','#f59e0b','#06d6a0']
  const labels = ['','Weak','Fair','Strong']
  const labelColors = ['','#f87171','#fbbf24','#34d399']

  return (
    <div style={{ marginTop:'0.5rem' }}>
      <div style={{ display:'flex', gap:'4px', alignItems:'center', marginBottom:'0.375rem' }}>
        {[1,2,3].map(i => (
          <div key={i} style={{ flex:1, height:'3px', borderRadius:'9999px', background: i <= score ? barColors[score] : 'rgba(255,255,255,0.08)', transition:'background 0.3s' }} />
        ))}
        {score > 0 && <span style={{ fontSize:'0.7rem', fontWeight:600, color:labelColors[score], marginLeft:'0.375rem', whiteSpace:'nowrap' }}>{labels[score]}</span>}
      </div>
      <div style={{ display:'flex', flexWrap:'wrap', gap:'0.625rem' }}>
        {checks.map(c => (
          <span key={c.label} style={{ display:'flex', alignItems:'center', gap:'0.25rem', fontSize:'0.7rem', color: c.ok ? '#34d399' : '#475569', transition:'color 0.2s' }}>
            <CheckCircle size={10} style={{ color: c.ok ? '#34d399' : '#374151' }} />
            {c.label}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ─── Main component ──────────────────────────────────────────────────────── */
export default function RegisterPage() {
  const { register, loading } = useAuth()
  const navigate = useNavigate()

  const defaultCountry = COUNTRIES.find(c => c.iso === 'IN')
  const [form, setForm] = useState({ name:'', email:'', password:'', confirm:'' })
  const [phoneNumber, setPhoneNumber] = useState('')       // digits only
  const [country, setCountry] = useState(defaultCountry)  // selected country
  const [err, setErr] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [focused, setFocused] = useState('')

  const f = k => e => setForm({ ...form, [k]: e.target.value })
  const focus = k => () => setFocused(k)
  const blur = () => setFocused('')
  const iStyle = k => ({ ...S.input, ...(focused === k ? S.focusStyle : {}) })
  const iStyleR = k => ({ ...S.input, ...S.inputR, ...(focused === k ? S.focusStyle : {}) })

  const confirmBorder = form.confirm
    ? form.confirm === form.password
      ? { borderColor:'rgba(6,214,160,0.5)' }
      : { borderColor:'rgba(239,68,68,0.5)' }
    : {}

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErr('')
    if (form.password !== form.confirm) { setErr('Passwords do not match'); return }
    if (form.password.length < 8) { setErr('Password must be at least 8 characters'); return }
    if (phoneNumber && phoneNumber.length < 6) { setErr('Please enter a valid phone number'); return }

    // Build full phone string: +91 9876543210
    const fullPhone = phoneNumber ? `${country.dial} ${phoneNumber}` : ''

    const res = await register(form.name, form.email, form.password, fullPhone)
    if (res.success) {
      toast.success('Account created! Welcome to NexaBuild Studio')
      navigate('/dashboard')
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
          <h1 style={S.h1}>Create your account</h1>
          <p style={S.sub}>Submit projects and track progress in real-time</p>
        </div>

        {/* Card */}
        <div style={S.card}>
          <form onSubmit={handleSubmit}>

            {/* Full Name */}
            <div style={S.fieldWrap}>
              <label style={S.label}>Full Name *</label>
              <div style={S.inputWrap}>
                <span style={S.iconLeft}><User size={14} /></span>
                <input required value={form.name} onChange={f('name')} onFocus={focus('name')} onBlur={blur}
                  style={iStyle('name')} placeholder="John Doe" autoComplete="name" />
              </div>
            </div>

            {/* Email */}
            <div style={S.fieldWrap}>
              <label style={S.label}>Email Address *</label>
              <div style={S.inputWrap}>
                <span style={S.iconLeft}><Mail size={14} /></span>
                <input type="email" required value={form.email} onChange={f('email')} onFocus={focus('email')} onBlur={blur}
                  style={iStyle('email')} placeholder="you@example.com" autoComplete="email" />
              </div>
            </div>

            {/* Phone with country picker */}
            <div style={S.fieldWrap}>
              <label style={S.label}>
                Phone Number
                <span style={{ color:'#475569', fontWeight:400, marginLeft:'0.375rem' }}>(optional)</span>
              </label>
              <PhonePicker
                value={phoneNumber}
                onChange={setPhoneNumber}
                country={country}
                onCountryChange={c => { setCountry(c); setPhoneNumber('') }}
              />
            </div>

            {/* Password */}
            <div style={S.fieldWrap}>
              <label style={S.label}>Password *</label>
              <div style={S.inputWrap}>
                <span style={S.iconLeft}><Lock size={14} /></span>
                <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={f('password')}
                  onFocus={focus('pass')} onBlur={blur}
                  style={iStyleR('pass')} placeholder="Min. 8 characters" autoComplete="new-password" />
                <button type="button" onClick={() => setShowPass(!showPass)} style={S.iconRight} aria-label="Toggle">
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <PasswordStrength password={form.password} />
            </div>

            {/* Confirm password */}
            <div style={S.fieldWrap}>
              <label style={S.label}>Confirm Password *</label>
              <div style={S.inputWrap}>
                <span style={S.iconLeft}><Lock size={14} /></span>
                <input type={showConfirm ? 'text' : 'password'} required value={form.confirm} onChange={f('confirm')}
                  onFocus={focus('confirm')} onBlur={blur}
                  style={{ ...iStyleR('confirm'), ...confirmBorder }} placeholder="Repeat your password" autoComplete="new-password" />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={S.iconRight} aria-label="Toggle">
                  {showConfirm ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {form.confirm && form.confirm === form.password && (
                <div style={{ display:'flex', alignItems:'center', gap:'0.25rem', marginTop:'0.375rem', fontSize:'0.75rem', color:'#34d399' }}>
                  <CheckCircle size={11} /> Passwords match
                </div>
              )}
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
                ? <><span style={S.spinner} /> Creating account...</>
                : <><UserPlus size={16} /> Create Account</>
              }
            </button>
          </form>

          {/* Footer */}
          <div style={S.footer}>
            Already have an account?{' '}
            <Link to="/login" style={S.link}>Sign in <ArrowRight size={12} /></Link>
          </div>
        </div>

        <p style={S.trustNote}>Free to register · No credit card required · Cancel anytime</p>
      </motion.div>
    </div>
  )
}
