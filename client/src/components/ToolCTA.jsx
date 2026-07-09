import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Rocket, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

/**
 * Reusable CTA banner shown at the bottom of every free AI tool.
 * Nudges visitors to submit a project after using the tool.
 *
 * Props:
 *  - toolName  : string — e.g. "your roadmap"
 *  - message   : string — optional override for the body text
 *  - accentColor: hex   — optional colour accent (defaults to indigo)
 */
export default function ToolCTA({ toolName = 'your idea', message, accentColor = '#6366f1' }) {
  const { isAuthenticated } = useAuth()
  const dest = isAuthenticated() ? '/submit-project' : '/register'

  const body = message || `Want us to build ${toolName} for you? Submit a project request — free to ask, no upfront payment, 24h response.`

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      style={{
        margin: '2.5rem 0 0',
        borderRadius: '1.25rem',
        border: `1px solid ${accentColor}33`,
        background: `linear-gradient(135deg, ${accentColor}0d 0%, rgba(255,255,255,0.02) 100%)`,
        padding: '1.75rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.25rem',
      }}
    >
      {/* Left — icon + text */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flex: 1, minWidth: 0 }}>
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '0.75rem',
            background: `${accentColor}1a`,
            border: `1px solid ${accentColor}44`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Rocket size={20} style={{ color: accentColor }} />
        </div>
        <div>
          <p style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '0.25rem' }}>
            Ready to build this for real?
          </p>
          <p style={{ fontSize: '0.82rem', color: '#64748b', lineHeight: 1.6 }}>{body}</p>
        </div>
      </div>

      {/* Right — CTA button */}
      <Link
        to={dest}
        className="btn-primary"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.7rem 1.4rem',
          fontSize: '0.875rem',
          flexShrink: 0,
          borderColor: `${accentColor}66`,
        }}
      >
        <span style={{ position: 'relative', zIndex: 1 }}>Submit a Project</span>
        <ArrowRight size={15} style={{ position: 'relative', zIndex: 1 }} />
      </Link>
    </motion.div>
  )
}
