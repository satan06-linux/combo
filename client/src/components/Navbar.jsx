import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState, useEffect } from 'react'
import API from '../api/axios'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Menu, X, LayoutDashboard, LogOut, ChevronRight } from 'lucide-react'
import logo from '../assets/logo.png'

export default function Navbar() {
  const { user, logout, isAuthenticated, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const [showLogoModal, setShowLogoModal] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (isAuthenticated()) {
      API.get('/api/notifications/unread-count')
        .then(r => setUnread(r.data.count))
        .catch(() => {})
    }
  }, [location.pathname])

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  const handleLogout = () => { logout(); navigate('/') }

  const navLinks = [
    { href: '/#services', label: 'Services' },
    { href: '/#how-it-works', label: 'How It Works' },
    { href: '/#pricing', label: 'Pricing' },
    { href: '/#portfolio', label: 'Work' },
    { href: '/tools/idea-generator', label: 'Free Tools' },
    { href: '/#inquiry', label: 'Enquire' },
  ]

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'glass shadow-2xl border-b border-white/5' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <div 
            onClick={() => setShowLogoModal(true)} 
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <img 
              src={logo} 
              alt="NexaBuild Studio Logo" 
              className="h-10 w-auto transition-all duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]"
            />
            <span className="font-display font-bold text-lg gradient-text hidden sm:block">NexaBuild Studio</span>
          </div>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map(l => (
              <a key={l.href} href={l.href}
                className="px-3 py-2 text-sm text-slate-400 hover:text-indigo-300 rounded-lg hover:bg-indigo-500/10 transition-all duration-200 font-medium">
                {l.label}
              </a>
            ))}
          </div>

          {/* Auth area */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated() ? (
              <>
                {/* Notification bell */}
                <div className="relative tooltip-wrapper">
                  <button className="relative p-2 text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg transition-all">
                    <Bell size={18} />
                    {unread > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold leading-none">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </button>
                  <span className="tooltip">Notifications</span>
                </div>

                {/* Dashboard link */}
                <Link to={isAdmin() ? '/admin' : '/dashboard'}
                  className="flex items-center gap-2 text-sm text-slate-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-all">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white font-bold text-xs">
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="font-medium">{user?.name?.split(' ')[0]}</span>
                </Link>

                <button onClick={handleLogout}
                  className="flex items-center gap-1.5 btn-secondary text-sm py-2 px-3">
                  <LogOut size={14} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm text-slate-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-all font-medium">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">
                  Start Project
                  <ChevronRight size={14} className="ml-1 relative z-10" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden glass border-t border-white/5 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map(l => (
                <a key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 text-sm text-slate-300 hover:text-indigo-300 rounded-xl hover:bg-indigo-500/10 transition-all font-medium">
                  {l.label}
                  <ChevronRight size={14} className="text-slate-600" />
                </a>
              ))}

              <div className="pt-3 mt-2 border-t border-white/5 space-y-2">
                {isAuthenticated() ? (
                  <>
                    <div className="flex items-center gap-3 px-3 py-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white font-bold text-sm">
                        {user?.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-200">{user?.name}</p>
                        <p className="text-xs text-slate-500">{user?.email}</p>
                      </div>
                    </div>
                    <Link to={isAdmin() ? '/admin' : '/dashboard'} onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-300 hover:text-indigo-300 rounded-xl hover:bg-indigo-500/10 transition-all">
                      <LayoutDashboard size={15} />
                      Dashboard
                    </Link>
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-400 hover:text-red-300 rounded-xl hover:bg-red-500/10 transition-all">
                      <LogOut size={15} />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)}
                      className="block text-center btn-secondary text-sm py-2.5">
                      Sign In
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)}
                      className="block text-center btn-primary text-sm py-2.5">
                      Start Project
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
    </nav>
  )
}
