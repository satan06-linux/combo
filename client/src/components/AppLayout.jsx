import Sidebar from './Sidebar'
import Navbar from './Navbar'
import { useAuth } from '../context/AuthContext'

/**
 * Shared layout wrapper.
 * - Logged in  → shows Sidebar on the left, content on the right
 * - Not logged in → shows top Navbar, full-width content
 */
export default function AppLayout({ children }) {
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated()) {
    return (
      <div style={{ minHeight: '100vh', background: '#060818' }}>
        <Navbar />
        {children}
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#060818' }}>
      <Sidebar />
      <main style={{ flex: 1, overflowY: 'auto', minWidth: 0 }}>
        {children}
      </main>
    </div>
  )
}
