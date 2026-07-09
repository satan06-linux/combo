import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AppLayout from '../../components/AppLayout'
import FeatureLockOverlay from '../../components/FeatureLockOverlay'
import ToolCTA from '../../components/ToolCTA'
import { useSEO } from '../../hooks/useSEO'
import API from '../../api/axios'
import { MessageSquare, Send, RefreshCw, Bot, User, Sparkles } from 'lucide-react'

const suggestions = [
  'Explain how JWT authentication works',
  'What is the difference between SQL and NoSQL?',
  'How do I implement pagination in React?',
  'Explain REST API best practices',
  'What is Docker and how do I use it?',
  'How does React useEffect work?',
  'What is database indexing?',
  'Explain the MVC pattern',
]

const aiResponses = {
  'jwt': `**JWT (JSON Web Token) Authentication** works in 3 steps:

**1. Login Flow:**
- User sends credentials (email + password) to server
- Server verifies credentials against database
- Server creates a JWT token: \`header.payload.signature\`
- Token is sent back to client

**2. Token Structure:**
\`\`\`
Header: { "alg": "HS256", "typ": "JWT" }
Payload: { "sub": "user_id", "exp": 1234567890 }
Signature: HMACSHA256(base64(header) + "." + base64(payload), secret)
\`\`\`

**3. Authenticated Requests:**
- Client stores token (localStorage or httpOnly cookie)
- Sends token in every request: \`Authorization: Bearer <token>\`
- Server verifies signature and extracts user info
- No database lookup needed — stateless!

**Key advantage:** Stateless — server doesn't need to store sessions. Works great for microservices and mobile apps.`,

  'sql nosql': `**SQL vs NoSQL — Key Differences:**

**SQL (Relational):**
- Structured tables with fixed schema
- ACID transactions (Atomicity, Consistency, Isolation, Durability)
- Best for: Complex queries, financial data, relationships
- Examples: PostgreSQL, MySQL, SQLite

**NoSQL:**
- Flexible schema (document, key-value, graph, column)
- Horizontally scalable
- Best for: Unstructured data, high write loads, real-time apps
- Examples: MongoDB (document), Redis (key-value), Cassandra

**When to use what:**
- Use SQL when: Data has clear relationships, need ACID, complex queries
- Use NoSQL when: Need to scale horizontally, flexible schema, high throughput

For most academic projects, **PostgreSQL** is the best choice — it's powerful, free, and supports both relational and JSON data.`,

  'pagination react': `**Implementing Pagination in React:**

**Simple approach with useState:**
\`\`\`jsx
const [page, setPage] = useState(1)
const [data, setData] = useState([])
const ITEMS_PER_PAGE = 10

useEffect(() => {
  fetch(\`/api/items?page=\${page}&limit=\${ITEMS_PER_PAGE}\`)
    .then(r => r.json())
    .then(setData)
}, [page])

return (
  <div>
    {data.items.map(item => <ItemCard key={item.id} item={item} />)}
    <div>
      <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>
        Previous
      </button>
      <span>Page {page} of {data.totalPages}</span>
      <button onClick={() => setPage(p => p + 1)} disabled={page === data.totalPages}>
        Next
      </button>
    </div>
  </div>
)
\`\`\`

**Backend (FastAPI):**
\`\`\`python
@app.get("/api/items")
def get_items(page: int = 1, limit: int = 10, db: Session = Depends(get_db)):
    offset = (page - 1) * limit
    items = db.query(Item).offset(offset).limit(limit).all()
    total = db.query(Item).count()
    return { "items": items, "total": total, "totalPages": ceil(total/limit) }
\`\`\`

This is the standard approach used in production apps!`,

  'rest api': `**REST API Best Practices:**

**1. Use proper HTTP methods:**
- GET — retrieve data (idempotent)
- POST — create new resource
- PUT — full update
- PATCH — partial update
- DELETE — remove resource

**2. Meaningful URL structure:**
\`\`\`
GET    /api/users          → list users
POST   /api/users          → create user
GET    /api/users/:id      → get user
PUT    /api/users/:id      → update user
DELETE /api/users/:id      → delete user
\`\`\`

**3. Consistent response format:**
\`\`\`json
{
  "success": true,
  "data": { ... },
  "message": "User created successfully",
  "pagination": { "page": 1, "total": 100 }
}
\`\`\`

**4. Use proper HTTP status codes:**
- 200 OK, 201 Created, 204 No Content
- 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found
- 500 Internal Server Error

**5. Always validate input and handle errors gracefully!**`,

  'docker': `**Docker — Containerization Made Simple:**

**What is Docker?**
Docker packages your app + all dependencies into a container that runs identically everywhere. Solves "works on my machine" problem.

**Key concepts:**
- **Image** — Blueprint (like a class)
- **Container** — Running instance (like an object)
- **Dockerfile** — Instructions to build image
- **Docker Compose** — Run multiple containers

**Basic Dockerfile:**
\`\`\`dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
\`\`\`

**Docker Compose (frontend + backend):**
\`\`\`yaml
services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
    environment:
      - DATABASE_URL=postgresql://...
  frontend:
    build: ./frontend
    ports: ["5173:5173"]
\`\`\`

**Run with:** \`docker-compose up --build\`

For academic projects, Docker shows you understand modern deployment practices — examiners love it!`,

  'useeffect': `**React useEffect — Complete Guide:**

**Basic syntax:**
\`\`\`jsx
useEffect(() => {
  // side effect code here
  return () => {
    // cleanup (optional)
  }
}, [dependencies])
\`\`\`

**Dependency array controls when it runs:**
\`\`\`jsx
useEffect(() => { ... })           // Runs after EVERY render
useEffect(() => { ... }, [])       // Runs ONCE on mount
useEffect(() => { ... }, [count])  // Runs when 'count' changes
\`\`\`

**Common use cases:**
\`\`\`jsx
// 1. Fetch data on mount
useEffect(() => {
  fetch('/api/data').then(r => r.json()).then(setData)
}, [])

// 2. Subscribe to events
useEffect(() => {
  window.addEventListener('resize', handleResize)
  return () => window.removeEventListener('resize', handleResize) // cleanup!
}, [])

// 3. React to state changes
useEffect(() => {
  document.title = \`You have \${count} messages\`
}, [count])
\`\`\`

**Common mistake:** Forgetting cleanup — always return a cleanup function for subscriptions and timers to prevent memory leaks!`,

  'default': `That's a great question! Here's what I can help you with:

**I can explain:**
- React concepts (hooks, state, props, lifecycle)
- Backend development (FastAPI, Node.js, Express)
- Database design (SQL, NoSQL, indexing, normalization)
- Authentication (JWT, OAuth, sessions)
- System design and architecture
- DevOps basics (Docker, CI/CD, deployment)
- ML/AI concepts (if your project involves it)
- Data structures and algorithms

**Try asking me:**
- "How does [specific technology] work?"
- "What's the difference between X and Y?"
- "How do I implement [feature] in [language]?"
- "Explain [concept] with an example"

I'll give you clear, practical answers with code examples where helpful!`,
}

const getResponse = (message) => {
  const lower = message.toLowerCase()
  if (lower.includes('jwt') || lower.includes('token') || lower.includes('auth')) return aiResponses['jwt']
  if (lower.includes('sql') && lower.includes('nosql')) return aiResponses['sql nosql']
  if (lower.includes('pagination')) return aiResponses['pagination react']
  if (lower.includes('rest') || lower.includes('api')) return aiResponses['rest api']
  if (lower.includes('docker')) return aiResponses['docker']
  if (lower.includes('useeffect') || lower.includes('use effect')) return aiResponses['useeffect']
  return aiResponses['default']
}

const formatMessage = (text) => {
  return text.split('\n').map((line, i) => {
    if (line.startsWith('**') && line.endsWith('**')) {
      return <p key={i} style={{ fontWeight:700, color:'#e2e8f0', marginBottom:'0.375rem' }}>{line.replace(/\*\*/g, '')}</p>
    }
    if (line.startsWith('```')) return null
    if (line.startsWith('- ')) {
      return <p key={i} style={{ color:'#94a3b8', paddingLeft:'1rem', marginBottom:'0.2rem' }}>• {line.slice(2)}</p>
    }
    if (line.trim() === '') return <br key={i} />
    return <p key={i} style={{ color:'#94a3b8', marginBottom:'0.2rem', lineHeight:1.65 }}>{line}</p>
  })
}

export default function AIChatPage() {
  useSEO(
    'Free AI Chat Assistant for Students & Developers — NexaBuild Studio',
    'Ask anything about your project — concepts, code, architecture, Docker, React, FastAPI, databases. Free AI assistant with instant answers.',
    ['AI chat for developers', 'coding assistant AI', 'project help AI', 'programming Q&A', 'software development AI chat']
  )
  const [messages, setMessages] = useState([
    { role: 'ai', text: "Hi! I'm your AI project assistant. Ask me anything about your project — concepts, code, architecture, or viva prep. What do you need help with?" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    API.get('/api/ai/features')
      .then(r => {
        if (r.data?.ai_chat === false) {
          setIsLocked(true)
        }
      })
      .catch(err => {
        if (err.response?.status === 503) {
          setIsLocked(true)
        }
      })
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg) return
    setInput('')
    
    // Add user message immediately
    const userMsg = { role: 'user', text: msg }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    // Build history matching ChatRequest schema in ai_tools.py
    const history = [
      ...messages.map(m => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.text
      })),
      { role: 'user', content: msg }
    ].slice(-6) // Limit to last 6 messages for context protection

    try {
      const { data } = await API.post('/api/ai/chat', {
        message: msg,
        history: history,
        project_context: ""
      })
      setMessages(prev => [...prev, { role: 'ai', text: data.reply }])
    } catch (err) {
      if (err.response?.status === 503) {
        setIsLocked(true)
      } else {
        // Safe, smart fallback using local presets
        setMessages(prev => [...prev, { role: 'ai', text: getResponse(msg) }])
      }
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <AppLayout>
      <div style={{ position: 'relative', minHeight: 'calc(100vh - 100px)' }}>
        {isLocked && <FeatureLockOverlay featureName="AI Chat" />}
        <div style={{ filter: isLocked ? 'blur(5px)' : 'none', pointerEvents: isLocked ? 'none' : 'auto', display: 'flex', flexDirection: 'column', height: '100vh' }}>
          <div style={{ maxWidth: '860px', margin: '0 auto', padding: '2rem 1.5rem 2rem', flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '0.875rem', background: 'rgba(14,165,233,0.12)', border: '1px solid rgba(14,165,233,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MessageSquare size={22} style={{ color: '#0ea5e9' }} />
                </div>
                <div>
                  <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: '1.75rem', fontWeight: 800, color: '#f1f5f9', lineHeight: 1.1 }}>AI Chat Assistant</h1>
                  <p style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.25rem' }}>Ask anything about your project — concepts, code, architecture</p>
                </div>
              </div>
              <div style={{ height: '1px', background: 'linear-gradient(90deg, rgba(14,165,233,0.4), transparent)' }} />
            </motion.div>

            {/* Suggestions */}
            {messages.length <= 1 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                {suggestions.map(s => (
                  <button key={s} onClick={() => send(s)}
                    style={{ padding: '0.4rem 0.875rem', borderRadius: '9999px', border: '1px solid rgba(14,165,233,0.25)', background: 'rgba(14,165,233,0.06)', cursor: 'pointer', fontSize: '0.78rem', color: '#94a3b8', transition: 'all 0.2s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(14,165,233,0.5)'; e.currentTarget.style.color = '#38bdf8' } }
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(14,165,233,0.25)'; e.currentTarget.style.color = '#94a3b8' } }>
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Chat window */}
            <div style={{ flex: 1, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1.25rem', overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: '400px' }}>
              <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {messages.map((msg, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: msg.role === 'ai' ? 'rgba(14,165,233,0.15)' : 'rgba(99,102,241,0.15)', border: msg.role === 'ai' ? '1px solid rgba(14,165,233,0.3)' : '1px solid rgba(99,102,241,0.3)' }}>
                      {msg.role === 'ai' ? <Bot size={16} style={{ color: '#0ea5e9' }} /> : <User size={16} style={{ color: '#818cf8' }} />}
                    </div>
                    <div style={{ maxWidth: '80%', padding: '0.875rem 1.125rem', borderRadius: msg.role === 'ai' ? '0.875rem 0.875rem 0.875rem 0.25rem' : '0.875rem 0.875rem 0.25rem 0.875rem', background: msg.role === 'ai' ? 'rgba(14,165,233,0.06)' : 'rgba(99,102,241,0.08)', border: msg.role === 'ai' ? '1px solid rgba(14,165,233,0.15)' : '1px solid rgba(99,102,241,0.2)', fontSize: '0.875rem', lineHeight: 1.65 }}>
                      {msg.role === 'ai' ? formatMessage(msg.text) : <p style={{ color: '#e2e8f0' }}>{msg.text}</p>}
                    </div>
                  </motion.div>
                ))}
                {loading && (
                  <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(14,165,233,0.15)', border: '1px solid rgba(14,165,233,0.3)' }}>
                      <Bot size={16} style={{ color: '#0ea5e9' }} />
                    </div>
                    <div style={{ padding: '0.875rem 1.125rem', borderRadius: '0.875rem 0.875rem 0.875rem 0.25rem', background: 'rgba(14,165,233,0.06)', border: '1px solid rgba(14,165,233,0.15)', display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                      {[0, 1, 2].map(i => <span key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0ea5e9', animation: `bounce 1.2s ${i * 0.2}s infinite` }} />)}
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
                <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey}
                  placeholder="Ask about your project, concepts, or code..." rows={1}
                  style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem', padding: '0.75rem 1rem', color: '#e2e8f0', outline: 'none', resize: 'none', fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', lineHeight: 1.5, transition: 'border-color 0.2s' }}
                  onFocus={e => e.target.style.borderColor = 'rgba(14,165,233,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                <button onClick={() => send()} disabled={!input.trim() || loading}
                  style={{ width: '42px', height: '42px', borderRadius: '0.75rem', background: input.trim() ? 'rgba(14,165,233,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${input.trim() ? 'rgba(14,165,233,0.4)' : 'rgba(255,255,255,0.08)'}`, cursor: input.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', flexShrink: 0 }}>
                  <Send size={16} style={{ color: input.trim() ? '#0ea5e9' : '#334155' }} />
                </button>
              </div>
            </div>
          </div>

          {/* CTA — nudge chat users to submit a project */}
          <ToolCTA
            toolName="your project"
            message="Discussed your project idea here? Take the next step — submit a project request and get a fixed quote within 24 hours."
            accentColor="#0ea5e9"
          />
        </div>
      </div>
      <style>{`@keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }`}</style>
    </AppLayout>
  )
}
