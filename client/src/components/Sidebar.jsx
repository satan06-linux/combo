import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'
import API from '../api/axios'
import {
  LayoutDashboard,
  PlusCircle,
  FolderKanban,
  Users,
  ShieldCheck,
  LogOut,
  ChevronRight,
  Target,
  Cpu,
  FileText,
  Brain,
  MessageSquare,
  MessagesSquare,
  UserCircle,
  X,
} from 'lucide-react'
import logo from '../assets/logo.png'

const clientLinks = [
  { to: '/dashboard',      icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/submit-project', icon: PlusCircle,      label: 'Submit Project' },
  { to: '/messages',       icon: MessagesSquare,  label: 'Messages' },
  { to: '/profile',        icon: UserCircle,      label: 'My Profile' },
]

const toolLinks = [
  { to: '/tools/roadmap-builder', icon: Target,         label: 'Roadmap Builder',   color: '#06d6a0', key: 'roadmap_builder' },
  { to: '/tools/architecture',    icon: Cpu,            label: 'Architecture',      color: '#a78bfa', key: 'architecture' },
  { to: '/tools/docs-generator',  icon: FileText,       label: 'Docs Generator',    color: '#f59e0b', key: 'docs_generator' },
  { to: '/tools/viva-prep',       icon: Brain,          label: 'Viva Prep',         color: '#f43f5e', key: 'viva_prep' },
  { to: '/tools/ai-chat',         icon: MessageSquare,  label: 'AI Chat',           color: '#0ea5e9', key: 'ai_chat' },
]

const adminLinks = [
  { to: '/admin',           icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/projects',  icon: FolderKanban,    label: 'All Projects' },
  { to: '/admin/messages',  icon: MessagesSquare,  label: 'Messages' },
  { to: '/admin/users',     icon: Users,           label: 'Users' },
  { to: '/admin/manage',    icon: ShieldCheck,     label: 'Admin Accounts' },
  { to: '/profile',         icon: UserCircle,      label: 'My Profile' },
]

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const links = isAdmin() ? adminLinks : clientLinks
  const [showLogoModal, setShowLogoModal] = useState(false)

  const [features, setFeatures] = useState({
    idea_generator: true,
    roadmap_builder: true,
    architecture: true,
    docs_generator: true,
    viva_prep: true,
    ai_chat: true
  })

  useEffect(() => {
    API.get('/api/ai/features')
      .then(r => setFeatures(r.data))
      .catch(err => console.error("Error loading features:", err))
  }, [])

  const activeToolLinks = toolLinks.filter(link => features[link.key] !== false)

  const isActive = (to) => location.pathname === to

  return (
    <aside className="w-64 min-h-screen glass border-r border-white/5 flex flex-col py-6 px-3" style={{ overflowY: 'auto' }}>
      {/* Logo */}
      <div 
        onClick={() => setShowLogoModal(true)} 
        className="flex items-center gap-2.5 px-3 mb-6 group cursor-pointer"
      >
        <img 
          src={logo} 
          alt="NexaBuild Studio Logo" 
          className="h-9 w-auto transition-all duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_12px_rgba(99,102,241,0.4)]"
        />
        <div>
          <p className="font-display font-bold text-sm gradient-text leading-tight">NexaBuild Studio</p>
          <p className="text-xs text-slate-500 capitalize mt-0.5">{user?.role} Panel</p>
        </div>
      </div>

      {/* Nav links */}
      <nav className="space-y-0.5 mb-4">
        {links.map((link, i) => {
          const Icon = link.icon
          const active = isActive(link.to)
          return (
            <motion.div key={link.to} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to={link.to} className={`sidebar-item group ${active ? 'active' : ''}`}>
                <Icon size={17} className={`flex-shrink-0 transition-colors ${active ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-400'}`} />
                <span className="flex-1">{link.label}</span>
                {active && <ChevronRight size={13} className="text-indigo-400 opacity-60" />}
              </Link>
            </motion.div>
          )
        })}
      </nav>

      {/* AI Tools section */}
      {!isAdmin() && (
        <>
          <div className="divider mb-3" />
          <p className="px-3 text-xs font-bold text-slate-600 uppercase tracking-widest mb-2">Free AI Tools</p>
          <nav className="space-y-0.5 flex-1">
            {activeToolLinks.map((link, i) => {
              const Icon = link.icon
              const active = isActive(link.to)
              return (
                <motion.div key={link.to} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: (i + 2) * 0.05 }}>
                  <Link to={link.to} className={`sidebar-item group ${active ? 'active' : ''}`}
                    style={active ? { borderColor: link.color + '44', background: link.color + '15', color: link.color } : {}}>
                    <Icon size={16} style={{ color: active ? link.color : undefined }} className={`flex-shrink-0 transition-colors ${!active ? 'text-slate-500 group-hover:text-slate-300' : ''}`} />
                    <span className="flex-1 text-xs">{link.label}</span>
                    {active && <ChevronRight size={12} style={{ color: link.color, opacity: 0.6 }} />}
                  </Link>
                </motion.div>
              )
            })}
          </nav>
        </>
      )}
      {isAdmin() && (
        <>
          <div className="divider mb-3" />
          <p className="px-3 text-xs font-bold text-slate-600 uppercase tracking-widest mb-2">Free AI Tools</p>
          <nav className="space-y-0.5 flex-1">
            {activeToolLinks.map((link, i) => {
              const Icon = link.icon
              const active = isActive(link.to)
              return (
                <motion.div key={link.to} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: (i + 4) * 0.05 }}>
                  <Link to={link.to} className={`sidebar-item group ${active ? 'active' : ''}`}
                    style={active ? { borderColor: link.color + '44', background: link.color + '15', color: link.color } : {}}>
                    <Icon size={16} style={{ color: active ? link.color : undefined }} className={`flex-shrink-0 transition-colors ${!active ? 'text-slate-500 group-hover:text-slate-300' : ''}`} />
                    <span className="flex-1 text-xs">{link.label}</span>
                    {active && <ChevronRight size={12} style={{ color: link.color, opacity: 0.6 }} />}
                  </Link>
                </motion.div>
              )
            })}
          </nav>
        </>
      )}

      {/* Divider */}
      <div className="divider my-4" />

      {/* User footer */}
      <div className="px-1">
        <div className="flex items-center gap-3 px-2 py-2 mb-2 rounded-xl hover:bg-white/3 transition-all">
          <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-md">
            {user?.avatar ? (
              <img
                src={user.avatar.startsWith('http') ? user.avatar : `http://localhost:8000${user.avatar}`}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              user?.name?.[0]?.toUpperCase()
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-200 truncate leading-tight">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate('/') }}
          className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-slate-500 hover:text-red-400 hover:bg-red-500/8 rounded-xl transition-all font-medium"
        >
          <LogOut size={15} />
          Sign Out
        </button>
      </div>

      {/* Logo Modal Pop-up */}
      <AnimatePresence>
        {showLogoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowLogoModal(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-lg z-[99999] flex items-center justify-center p-4 cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full bg-dark-800/90 border border-white/10 p-8 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] cursor-default overflow-hidden flex flex-col items-center"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 pointer-events-none" />
              
              <button
                onClick={() => setShowLogoModal(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                aria-label="Close modal"
              >
                <X size={20} strokeWidth={2.5} />
              </button>

              <img
                src={logo}
                alt="NexaBuild Studio Logo Large"
                className="w-72 h-72 md:w-80 md:h-80 object-contain drop-shadow-[0_0_35px_rgba(99,102,241,0.35)]"
              />

              <h3 className="mt-4 font-sans font-extrabold text-2xl tracking-tight gradient-text">
                NexaBuild Studio
              </h3>
              <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-mono">
                Visual Identity
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  )
}
