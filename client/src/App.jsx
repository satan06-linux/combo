import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import './index.css'

// Import all the pages we need
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SubmitProjectPage from './pages/SubmitProjectPage'
import ClientDashboard from './pages/ClientDashboard'
import ProjectDetailPage from './pages/ProjectDetailPage'

// Admin pages
import AdminDashboard from './pages/AdminDashboard'
import AdminProjectsPage from './pages/AdminProjectsPage'
import AdminUsersPage from './pages/AdminUsersPage'
import AdminManagePage from './pages/AdminManagePage'
import NotFoundPage from './pages/NotFoundPage'

// AI Tools (free, no auth required)
import RoadmapBuilderPage from './pages/tools/RoadmapBuilderPage'
import ArchitecturePage from './pages/tools/ArchitecturePage'
import DocsGeneratorPage from './pages/tools/DocsGeneratorPage'
import VivaPrepPage from './pages/tools/VivaPrepPage'
import AIChatPage from './pages/tools/AIChatPage'
import MessagesPage from './pages/MessagesPage'
import AdminMessagesPage from './pages/AdminMessagesPage'
import ProfilePage from './pages/ProfilePage'

// Wrapper component to protect routes that need authentication
function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin } = useAuth()
  
  // redirect to login if not authenticated
  if (!isAuthenticated()) return <Navigate to="/login" replace />
  
  // if admin-only route, redirect regular users to their dashboard
  if (adminOnly && !isAdmin()) return <Navigate to="/dashboard" replace />
  
  return children
}

// For login/register pages - redirect if already logged in
function PublicRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()
  
  if (isAuthenticated()) {
    // send them to the right dashboard based on role
    return <Navigate to={isAdmin() ? '/admin' : '/dashboard'} replace />
  }
  
  return children
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes - anyone can access */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Free AI Tools - no auth required */}
      <Route path="/tools/roadmap-builder" element={<RoadmapBuilderPage />} />
      <Route path="/tools/architecture"    element={<ArchitecturePage />} />
      <Route path="/tools/docs-generator"  element={<DocsGeneratorPage />} />
      <Route path="/tools/viva-prep"       element={<VivaPrepPage />} />
      <Route path="/tools/ai-chat"         element={<AIChatPage />} />

      {/* Client routes - need to be logged in */}
      <Route path="/dashboard"      element={<ProtectedRoute><ClientDashboard /></ProtectedRoute>} />
      <Route path="/messages"       element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />
      <Route path="/profile"        element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/submit-project" element={<ProtectedRoute><SubmitProjectPage /></ProtectedRoute>} />
      <Route path="/project/:id"    element={<ProtectedRoute><ProjectDetailPage /></ProtectedRoute>} />

      {/* Admin only routes */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/projects" element={<ProtectedRoute adminOnly><AdminProjectsPage /></ProtectedRoute>} />
      <Route path="/admin/messages" element={<ProtectedRoute adminOnly><AdminMessagesPage /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute adminOnly><AdminUsersPage /></ProtectedRoute>} />
      <Route path="/admin/manage" element={<ProtectedRoute adminOnly><AdminManagePage /></ProtectedRoute>} />

      {/* 404 catch-all */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

import WhatsAppButton from './components/WhatsAppButton'
import { AnimatePresence } from 'framer-motion'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Toast notifications - styled to match our dark theme */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: { 
              background: '#141830', 
              color: '#e2e8f0', 
              border: '1px solid rgba(255,255,255,0.1)' 
            },
            success: { 
              iconTheme: { primary: '#06d6a0', secondary: '#141830' } 
            },
            error: { 
              iconTheme: { primary: '#ef4444', secondary: '#141830' } 
            },
          }}
        />
        <AppRoutes />
        <WhatsAppButton />
      </BrowserRouter>
    </AuthProvider>
  )
}
