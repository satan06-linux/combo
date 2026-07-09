import { motion } from 'framer-motion'
import { Lock, ArrowLeft, MessageCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function FeatureLockOverlay({ featureName }) {
  const navigate = useNavigate()
  const phoneNumber = '919999999999'
  const message = `Hi NexaBuild Studio! I tried to use the AI ${featureName} tool and want direct custom assistance for my project. Can you help me?`
  const encodedText = encodeURIComponent(message)
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedText}`

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(6, 8, 24, 0.75)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderRadius: '1.25rem',
        padding: '2rem',
        minHeight: '480px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, type: 'spring', stiffness: 100 }}
        style={{
          width: '100%',
          maxWidth: '480px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '1.5rem',
          padding: '2.5rem 2rem',
          textAlign: 'center',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.6), 0 0 30px rgba(99, 102, 241, 0.05)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle top glow line */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg, transparent, #818cf8, transparent)' }} />
        
        {/* Pulsing Lock Icon Container */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.75rem' }}>
          <div 
            className="relative"
            style={{ 
              width: '76px', 
              height: '76px', 
              borderRadius: '50%', 
              background: 'rgba(245, 158, 11, 0.1)', 
              border: '1px solid rgba(245, 158, 11, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(245, 158, 11, 0.15)',
            }}
          >
            {/* Ping animation effect */}
            <span 
              className="absolute inset-0 rounded-full animate-ping" 
              style={{ background: 'rgba(245, 158, 11, 0.2)', animationDuration: '3s' }} 
            />
            <Lock size={32} style={{ color: '#f59e0b' }} />
          </div>
        </div>

        {/* Header Title */}
        <h2 
          style={{ 
            fontFamily: "'Syne', sans-serif", 
            fontSize: '1.5rem', 
            fontWeight: 800, 
            color: '#f1f5f9',
            marginBottom: '1rem',
            lineHeight: 1.2
          }}
        >
          Peak Season Protection Active
        </h2>

        {/* Status Badge */}
        <div style={{ display: 'inline-block', marginBottom: '1.25rem' }}>
          <span 
            style={{ 
              fontSize: '11px', 
              color: '#f59e0b', 
              background: 'rgba(245, 158, 11, 0.1)', 
              border: '1px solid rgba(245, 158, 11, 0.2)', 
              padding: '4px 12px', 
              borderRadius: '999px', 
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            Under Heavy Load / Maintenance
          </span>
        </div>

        {/* High reassurance message */}
        <p 
          style={{ 
            color: '#94a3b8', 
            fontSize: '0.875rem', 
            lineHeight: 1.6, 
            marginBottom: '2rem',
            padding: '0 0.5rem'
          }}
        >
          To ensure guaranteed server performance and instant delivery for active engineering projects, this AI engine has entered auto-throttling mode.
        </p>

        {/* Call to Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            style={{ 
              padding: '0.875rem 1.5rem', 
              fontSize: '0.9rem', 
              gap: '0.625rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              textDecoration: 'none',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              border: 'none',
              color: 'white',
              borderRadius: '0.75rem',
              fontWeight: 600,
              boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 12px 28px rgba(16, 185, 129, 0.45)'
              e.currentTarget.style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.3)'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            <MessageCircle size={18} style={{ position: 'relative', zIndex: 1 }} />
            <span style={{ position: 'relative', zIndex: 1 }}>Chat on WhatsApp for Direct Help</span>
          </a>

          <button
            onClick={() => navigate('/dashboard')}
            className="btn-secondary"
            style={{ 
              padding: '0.875rem 1.5rem', 
              fontSize: '0.9rem', 
              gap: '0.5rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: '#cbd5e1',
              borderRadius: '0.75rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
              e.currentTarget.style.color = '#ffffff'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'
              e.currentTarget.style.color = '#cbd5e1'
            }}
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>
        </div>
      </motion.div>
    </div>
  )
}
