import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, Mail, HelpCircle, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function WhatsAppButton() {
  const { isAuthenticated } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [isWhatsappHovered, setIsWhatsappHovered] = useState(false)
  const [isEmailHovered, setIsEmailHovered] = useState(false)
  const [isMainHovered, setIsMainHovered] = useState(false)

  // WhatsApp Config
  const phoneNumber = '919999999999' // Custom support number
  const whatsappMessage = 'Hello NexaBuild Studio! I want to discuss a website, AI tool, or MVP project. Can we chat?'
  const encodedWhatsappText = encodeURIComponent(whatsappMessage)
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedWhatsappText}`

  // Email Config
  const emailAddress = 'support@nexafian.tech'
  const emailSubject = 'New NexaBuild Studio Project Request'
  const emailBody = `Hi NexaBuild Studio Team,

I want to discuss a project request:

- Project Name/Topic:
- Project Type:
- Budget Range:
- Deadline: 
- Brief Description: 

Please let me know how we can proceed!

Thanks.`
  const mailtoUrl = `mailto:${emailAddress}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`

  // Radial positions (r = 76px)
  // WhatsApp: 105 degrees -> x = -20px, y = -73px
  // Email: 165 degrees -> x = -73px, y = -20px
  const childVariants = {
    whatsapp: {
      closed: { x: 0, y: 0, scale: 0, opacity: 0, pointerEvents: 'none' },
      open: { 
        x: -20, 
        y: -73, 
        scale: 1, 
        opacity: 1, 
        pointerEvents: 'auto',
        transition: { type: 'spring', stiffness: 300, damping: 20 } 
      }
    },
    email: {
      closed: { x: 0, y: 0, scale: 0, opacity: 0, pointerEvents: 'none' },
      open: { 
        x: -73, 
        y: -20, 
        scale: 1, 
        opacity: 1, 
        pointerEvents: 'auto',
        transition: { type: 'spring', stiffness: 300, damping: 20, delay: 0.05 } 
      }
    }
  }

  // Click-away listener to close the menu when clicking outside
  useEffect(() => {
    if (!isOpen) return
    const handleDocumentClick = (e) => {
      const widget = document.getElementById('support-fab-widget')
      if (widget && !widget.contains(e.target)) {
        setIsOpen(false)
        setIsWhatsappHovered(false)
        setIsEmailHovered(false)
      }
    }
    document.addEventListener('click', handleDocumentClick)
    return () => document.removeEventListener('click', handleDocumentClick)
  }, [isOpen])

  return (
    <div
      id="support-fab-widget"
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'fixed',
        right: '24px',
        bottom: '36px',
        zIndex: 9999,
        width: '56px',
        height: '56px',
      }}
    >
      {/* 1. Email Button (Secondary, Radial Left-most) */}
      <motion.div
        variants={childVariants.email}
        initial="closed"
        animate={isOpen ? "open" : "closed"}
        onMouseEnter={() => setIsEmailHovered(true)}
        onMouseLeave={() => setIsEmailHovered(false)}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      >
        <a
          href={mailtoUrl}
          className="w-12 h-12 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 shadow-2xl relative group bg-gradient-to-br from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500"
          style={{
            boxShadow: '0 0 15px rgba(99, 102, 241, 0.4), 0 0 30px rgba(99, 102, 241, 0.2)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.1) rotate(-8deg)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1) rotate(0deg)'
          }}
        >
          {/* Inner circle glow */}
          <span className="absolute inset-1 rounded-full bg-indigo-500 opacity-20 filter blur-md" />
          <Mail size={20} className="text-white relative z-10" strokeWidth={2.2} />
        </a>

        {/* Email Tooltip */}
        <AnimatePresence>
          {isEmailHovered && (
            <motion.span
              initial={{ opacity: 0, x: 10, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute top-1/2 -translate-y-1/2 right-[calc(100%+12px)] font-semibold shadow-2xl border border-indigo-500/20 bg-indigo-950/90 text-indigo-200 text-[11px] px-3 py-1.5 rounded-xl whitespace-nowrap z-[10000]"
              style={{
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 20px rgba(99, 102, 241, 0.15)',
              }}
            >
              Email Support Fallback
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* 2. WhatsApp Button (Primary, Radial Top-most) */}
      <motion.div
        variants={childVariants.whatsapp}
        initial="closed"
        animate={isOpen ? "open" : "closed"}
        onMouseEnter={() => setIsWhatsappHovered(true)}
        onMouseLeave={() => setIsWhatsappHovered(false)}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      >
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-12 h-12 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 shadow-2xl relative group bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500"
          style={{
            boxShadow: '0 0 15px rgba(16, 185, 129, 0.4), 0 0 30px rgba(16, 185, 129, 0.2)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.1) rotate(8deg)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1) rotate(0deg)'
          }}
        >
          {/* Pulsing ring */}
          <span className="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping duration-[2000ms]" />
          {/* Inner circle glow */}
          <span className="absolute inset-1 rounded-full bg-emerald-500 opacity-20 filter blur-md" />
          <MessageCircle size={22} className="text-white relative z-10" strokeWidth={2.2} />
        </a>

        {/* WhatsApp Tooltip */}
        <AnimatePresence>
          {isWhatsappHovered && (
            <motion.span
              initial={{ opacity: 0, x: 10, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute top-1/2 -translate-y-1/2 right-[calc(100%+12px)] font-semibold shadow-2xl border border-emerald-500/20 bg-emerald-950/90 text-emerald-200 text-[11px] px-3 py-1.5 rounded-xl whitespace-nowrap z-[10000]"
              style={{
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 20px rgba(16, 185, 129, 0.15)',
              }}
            >
              Chat on WhatsApp (Instant)
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* 3. Main Help & Support Trigger FAB */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsMainHovered(true)}
        onMouseLeave={() => setIsMainHovered(false)}
        className="w-14 h-14 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 shadow-2xl relative z-20 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500"
        style={{
          boxShadow: '0 0 20px rgba(99, 102, 241, 0.5), 0 0 40px rgba(236, 72, 153, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          outline: 'none',
        }}
        whileTap={{ scale: 0.92 }}
        animate={{ scale: isOpen ? 1.05 : 1 }}
      >
        {/* Pulsing ring around main FAB (only when closed) */}
        {!isOpen && (
          <span className="absolute inset-0 rounded-full bg-purple-500/25 animate-ping duration-[2500ms]" />
        )}

        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="flex items-center justify-center text-white"
        >
          {isOpen ? (
            <X size={26} strokeWidth={2.5} />
          ) : (
            <HelpCircle size={26} strokeWidth={2.2} />
          )}
        </motion.div>

        {/* Main FAB Tooltip */}
        <AnimatePresence>
          {isMainHovered && !isOpen && (
            <motion.span
              initial={{ opacity: 0, x: 10, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute top-1/2 -translate-y-1/2 right-[calc(100%+16px)] font-bold shadow-2xl border border-purple-500/30 bg-purple-950/95 text-purple-200 text-xs px-3.5 py-2 rounded-xl whitespace-nowrap"
              style={{
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 20px rgba(168, 85, 247, 0.2)',
              }}
            >
              Help & Support
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  )
}
