import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AppLayout from '../../components/AppLayout'
import FeatureLockOverlay from '../../components/FeatureLockOverlay'
import ToolCTA from '../../components/ToolCTA'
import { useSEO } from '../../hooks/useSEO'
import API from '../../api/axios'
import { Brain, RefreshCw, ChevronDown, ChevronUp, CheckCircle2, BookOpen, Sparkles, AlertCircle, Trash2, Upload, FileArchive } from 'lucide-react'

const categories = [
  { value: 'general', label: 'General CS Concepts', color: '#6366f1' },
  { value: 'web', label: 'Web Development', color: '#06d6a0' },
  { value: 'ml', label: 'Machine Learning / AI', color: '#a78bfa' },
  { value: 'db', label: 'Database & SQL', color: '#f59e0b' },
  { value: 'security', label: 'Security & Auth', color: '#f43f5e' },
  { value: 'devops', label: 'DevOps & Deployment', color: '#0ea5e9' },
]

const questionBank = {
  general: [
    { q: 'What is the difference between a process and a thread?', a: 'A process is an independent program in execution with its own memory space. A thread is a lightweight unit of execution within a process that shares the same memory. Processes are isolated; threads share resources. Context switching between threads is faster than between processes.', concept: 'Operating Systems' },
    { q: 'Explain the concept of RESTful API and its principles.', a: 'REST (Representational State Transfer) is an architectural style for APIs. Key principles: Stateless (each request contains all info), Client-Server separation, Uniform Interface (standard HTTP methods: GET, POST, PUT, DELETE), Cacheable responses, Layered system. REST APIs use HTTP and return JSON/XML.', concept: 'Web Architecture' },
    { q: 'What is the difference between SQL and NoSQL databases?', a: 'SQL databases are relational, use structured tables with fixed schemas, support ACID transactions, and are best for complex queries (MySQL, PostgreSQL). NoSQL databases are non-relational, flexible schema, horizontally scalable, and best for unstructured data (MongoDB, Redis). Choose SQL for consistency, NoSQL for scalability.', concept: 'Databases' },
    { q: 'What is JWT and how does authentication work?', a: 'JWT (JSON Web Token) is a compact, self-contained token for authentication. It has three parts: Header (algorithm), Payload (user data/claims), Signature (verification). Flow: User logs in → Server creates JWT → Client stores it → Client sends JWT in headers → Server verifies signature → Access granted. Stateless — no server-side session storage needed.', concept: 'Security' },
    { q: 'Explain the MVC architecture pattern.', a: 'MVC separates application into three components: Model (data and business logic), View (UI presentation), Controller (handles user input, updates Model and View). Benefits: Separation of concerns, easier testing, parallel development. Used in Django, Rails, Spring MVC. React uses a component-based approach similar to MVC.', concept: 'Design Patterns' },
    { q: 'What is the difference between synchronous and asynchronous programming?', a: 'Synchronous: Code executes line by line, blocking until each operation completes. Simple but slow for I/O operations. Asynchronous: Operations run without blocking — callbacks, Promises, async/await in JavaScript. Essential for web apps to handle multiple requests. Node.js uses event loop for async I/O.', concept: 'Programming Concepts' },
  ],
  web: [
    { q: 'What is the difference between useState and useEffect in React?', a: 'useState manages component state — returns [value, setter], triggers re-render on change. useEffect handles side effects (API calls, subscriptions, DOM manipulation) — runs after render. Dependency array controls when it runs: [] = once on mount, [dep] = when dep changes, no array = every render.', concept: 'React Hooks' },
    { q: 'Explain how CORS works and why it exists.', a: 'CORS (Cross-Origin Resource Sharing) is a browser security mechanism that restricts web pages from making requests to a different domain. It exists to prevent malicious sites from stealing data. Server sends Access-Control-Allow-Origin headers to permit specific origins. Preflight OPTIONS request checks permissions before actual request.', concept: 'Web Security' },
    { q: 'What is the difference between localStorage, sessionStorage, and cookies?', a: 'localStorage: Persists until manually cleared, ~5MB, accessible via JS, not sent to server. sessionStorage: Cleared when tab closes, ~5MB, tab-specific. Cookies: Sent with every HTTP request, ~4KB, can be HttpOnly (no JS access), can have expiry. Use cookies for auth tokens (HttpOnly), localStorage for user preferences.', concept: 'Browser Storage' },
    { q: 'How does the React virtual DOM work?', a: 'React maintains a virtual DOM (lightweight JS object copy of real DOM). On state change: 1) New virtual DOM created, 2) Diffing algorithm compares old vs new virtual DOM, 3) Only changed elements updated in real DOM (reconciliation). This minimizes expensive real DOM operations, improving performance significantly.', concept: 'React Internals' },
    { q: 'What is the difference between GET and POST HTTP methods?', a: 'GET: Retrieves data, parameters in URL, cached, bookmarkable, idempotent, limited data size. POST: Sends data in request body, not cached, not bookmarkable, used for creating/updating resources, no size limit. Also: PUT (full update), PATCH (partial update), DELETE (remove resource).', concept: 'HTTP Methods' },
  ],
  ml: [
    { q: 'What is the difference between supervised and unsupervised learning?', a: 'Supervised: Training data has labeled outputs. Model learns input→output mapping. Examples: Classification (spam detection), Regression (price prediction). Unsupervised: No labels. Model finds patterns/structure. Examples: Clustering (K-means), Dimensionality reduction (PCA). Semi-supervised uses both labeled and unlabeled data.', concept: 'ML Fundamentals' },
    { q: 'Explain overfitting and how to prevent it.', a: 'Overfitting: Model memorizes training data but fails on new data (high variance). Signs: Low training error, high test error. Prevention: Regularization (L1/L2), Dropout (neural networks), Cross-validation, More training data, Feature selection, Early stopping, Ensemble methods (Random Forest).', concept: 'Model Evaluation' },
    { q: 'What is the difference between precision and recall?', a: 'Precision = TP/(TP+FP) — of all predicted positives, how many are actually positive? (Minimize false positives). Recall = TP/(TP+FN) — of all actual positives, how many did we catch? (Minimize false negatives). F1 Score = harmonic mean of both. Use precision for spam detection, recall for disease detection.', concept: 'Evaluation Metrics' },
    { q: 'How does a neural network learn?', a: 'Forward pass: Input → layers → prediction. Loss function measures error. Backpropagation: Calculates gradient of loss w.r.t. each weight using chain rule. Gradient descent updates weights: w = w - learning_rate × gradient. Repeated over many epochs until loss minimizes. Activation functions (ReLU, sigmoid) add non-linearity.', concept: 'Deep Learning' },
    { q: 'What is the purpose of train/validation/test split?', a: 'Training set (70%): Model learns from this data. Validation set (15%): Tune hyperparameters, prevent overfitting, select best model. Test set (15%): Final unbiased evaluation — never used during training. Never use test set for decisions. Cross-validation (k-fold) is better for small datasets.', concept: 'Data Splitting' },
  ],
  db: [
    { q: 'What are ACID properties in databases?', a: 'Atomicity: Transaction is all-or-nothing. Consistency: Database moves from one valid state to another. Isolation: Concurrent transactions don\'t interfere. Durability: Committed transactions persist even after crashes. These properties ensure reliable database transactions. NoSQL databases often sacrifice some ACID for performance.', concept: 'Database Theory' },
    { q: 'Explain database indexing and when to use it.', a: 'Index is a data structure (B-tree) that speeds up data retrieval. Without index: Full table scan O(n). With index: O(log n). Use indexes on: Frequently queried columns, JOIN columns, WHERE clause columns, ORDER BY columns. Avoid over-indexing — indexes slow down INSERT/UPDATE/DELETE and use storage.', concept: 'Performance' },
    { q: 'What is database normalization?', a: '1NF: Atomic values, no repeating groups. 2NF: No partial dependencies (non-key columns depend on full primary key). 3NF: No transitive dependencies (non-key columns depend only on primary key). BCNF: Every determinant is a candidate key. Normalization reduces redundancy and anomalies but may require more JOINs.', concept: 'Schema Design' },
    { q: 'What is the difference between INNER JOIN and LEFT JOIN?', a: 'INNER JOIN: Returns only rows where condition matches in BOTH tables. LEFT JOIN: Returns ALL rows from left table + matching rows from right (NULL if no match). RIGHT JOIN: Opposite of LEFT. FULL OUTER JOIN: All rows from both tables. Use LEFT JOIN when you want all records from one table regardless of matches.', concept: 'SQL Joins' },
  ],
  security: [
    { q: 'What is SQL injection and how do you prevent it?', a: 'SQL injection: Attacker inserts malicious SQL code into input fields to manipulate database queries. Example: username = \' OR 1=1 --. Prevention: Parameterized queries/prepared statements (NEVER string concatenation), Input validation, ORM usage, Principle of least privilege for DB user, WAF.', concept: 'Web Security' },
    { q: 'Explain the difference between authentication and authorization.', a: 'Authentication: Verifying WHO you are (login with credentials). Authorization: Verifying WHAT you can do (permissions/roles). Example: Authentication = showing ID at door. Authorization = which rooms you can enter. Implement: Auth = JWT/sessions. Authorization = RBAC (Role-Based Access Control), middleware checks.', concept: 'Security Concepts' },
    { q: 'What is bcrypt and why use it for passwords?', a: 'bcrypt is a password hashing function designed to be slow (computationally expensive). Features: Built-in salt (prevents rainbow table attacks), Work factor (adjustable cost), One-way hash (cannot be reversed). Never store plain text passwords. bcrypt is preferred over MD5/SHA because it\'s intentionally slow, making brute force attacks impractical.', concept: 'Password Security' },
  ],
  devops: [
    { q: 'What is Docker and why is it used?', a: 'Docker is a containerization platform that packages applications with all dependencies into containers. Benefits: Consistency across environments ("works on my machine" problem solved), Isolation, Lightweight (vs VMs), Fast deployment, Easy scaling. Key concepts: Image (blueprint), Container (running instance), Dockerfile (build instructions), Docker Compose (multi-container apps).', concept: 'Containerization' },
    { q: 'What is CI/CD and how does it work?', a: 'CI (Continuous Integration): Automatically build and test code on every commit. CD (Continuous Deployment/Delivery): Automatically deploy to staging/production after tests pass. Pipeline: Code push → Build → Test → Deploy. Tools: GitHub Actions, Jenkins, GitLab CI. Benefits: Faster releases, early bug detection, reduced manual errors.', concept: 'DevOps Practices' },
    { q: 'What is the difference between horizontal and vertical scaling?', a: 'Vertical scaling (Scale Up): Add more resources (CPU/RAM) to existing server. Simple but has limits and single point of failure. Horizontal scaling (Scale Out): Add more servers and distribute load. More complex but unlimited scale, high availability. Use load balancer for horizontal scaling. Cloud services make horizontal scaling easy.', concept: 'System Design' },
  ],
}

export default function VivaPrepPage() {
  useSEO(
    'Free Viva Preparation Tool — Project Viva Questions & Answers — NexaBuild Studio',
    'AI-generated viva questions with model answers for your final year project. Upload your ZIP or enter your project title to get 8 custom Q&As. Free.',
    ['viva preparation', 'viva questions for project', 'final year viva questions', 'project viva answers', 'engineering viva prep']
  )
  const [category, setCategory] = useState('general')
  const [projectTitle, setProjectTitle] = useState('')
  const [techStack, setTechStack] = useState('')
  const [customQuestions, setCustomQuestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState({})
  const [mastered, setMastered] = useState({})
  const [isLocked, setIsLocked] = useState(false)
  // ZIP upload state
  const [zipFile, setZipFile] = useState(null)
  const [zipMode, setZipMode] = useState(false) // false = title mode, true = zip mode
  const [dragging, setDragging] = useState(false)
  const zipRef = useRef()

  useEffect(() => {
    API.get('/api/ai/features')
      .then(r => {
        if (r.data?.viva_prep === false) {
          setIsLocked(true)
        }
      })
      .catch(err => {
        if (err.response?.status === 503) {
          setIsLocked(true)
        }
      })
  }, [])

  const generateCustomQuestions = async () => {
    if (zipMode) {
      if (!zipFile) return
      setLoading(true); setError(''); setCustomQuestions([]); setExpanded({}); setMastered({})
      try {
        // Extract zip summary client-side via /api/verify endpoint (reuse) OR use ai/viva with zip
        // We send to a dedicated endpoint that reads the zip and returns viva questions
        const form = new FormData()
        form.append('file', zipFile)
        if (projectTitle.trim()) form.append('project_title', projectTitle)
        if (techStack.trim()) form.append('tech_stack', techStack)
        form.append('category', category)
        const { data } = await API.post('/api/ai/viva-from-zip', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 60000,
        })
        setCustomQuestions(data.questions || [])
        if (data.detected_title) setProjectTitle(data.detected_title)
        setExpanded({ 0: true })
      } catch (err) {
        if (err.response?.status === 503) setIsLocked(true)
        else setError(err.response?.data?.detail || 'Failed to analyse ZIP. Check file and try again.')
      } finally { setLoading(false) }
    } else {
      if (!projectTitle.trim()) return
      setLoading(true); setError(''); setCustomQuestions([]); setExpanded({}); setMastered({})
      try {
        const { data } = await API.post('/api/ai/viva', {
          project_title: projectTitle, tech_stack: techStack, category,
        })
        setCustomQuestions(data.questions || [])
        setExpanded({ 0: true })
      } catch (err) {
        if (err.response?.status === 503) setIsLocked(true)
        else setError(err.response?.data?.detail || 'Failed to generate questions.')
      } finally { setLoading(false) }
    }
  }

  const clearCustom = () => {
    setCustomQuestions([])
    setProjectTitle('')
    setTechStack('')
    setZipFile(null)
    setExpanded({})
    setMastered({})
    setError('')
  }

  // Active question set
  const questions = customQuestions.length > 0 ? customQuestions : (questionBank[category] || [])
  const masteredCount = Object.values(mastered).filter(Boolean).length

  return (
    <AppLayout>
      <div style={{ position: 'relative', minHeight: 'calc(100vh - 100px)' }}>
        {isLocked && <FeatureLockOverlay featureName="Viva Prep" />}
        <div style={{ filter: isLocked ? 'blur(5px)' : 'none', pointerEvents: isLocked ? 'none' : 'auto', maxWidth: '860px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>

        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} style={{ marginBottom: '2.5rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1rem' }}>
            <div style={{ width:'48px', height:'48px', borderRadius:'0.875rem', background:'rgba(244,63,94,0.12)', border:'1px solid rgba(244,63,94,0.25)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Brain size={22} style={{ color:'#f43f5e' }} />
            </div>
            <div>
              <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:'1.75rem', fontWeight:800, color:'#f1f5f9', lineHeight:1.1 }}>Viva Preparation</h1>
              <p style={{ color:'#64748b', fontSize:'0.85rem', marginTop:'0.25rem' }}>Project-based viva questions with model answers and key concepts</p>
            </div>
          </div>
          <div style={{ height:'1px', background:'linear-gradient(90deg, rgba(244,63,94,0.4), transparent)' }} />
        </motion.div>

        {/* Custom Project Viva Builder */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
          style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1.25rem', padding:'1.75rem', marginBottom:'2rem' }}>

          {/* Mode toggle */}
          <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.25rem' }}>
            <button onClick={() => { setZipMode(false); setZipFile(null); setCustomQuestions([]); setError('') }}
              style={{ flex:1, padding:'0.5rem 0.75rem', borderRadius:'0.75rem', fontSize:'0.82rem', fontWeight:600, cursor:'pointer', transition:'all 0.18s', border: !zipMode ? '1px solid rgba(244,63,94,0.5)' : '1px solid rgba(255,255,255,0.1)', background: !zipMode ? 'rgba(244,63,94,0.12)' : 'transparent', color: !zipMode ? '#f43f5e' : '#64748b' }}>
              <Sparkles size={13} style={{ display:'inline', marginRight:'5px', verticalAlign:'middle' }} />
              By Project Title
            </button>
            <button onClick={() => { setZipMode(true); setCustomQuestions([]); setError('') }}
              style={{ flex:1, padding:'0.5rem 0.75rem', borderRadius:'0.75rem', fontSize:'0.82rem', fontWeight:600, cursor:'pointer', transition:'all 0.18s', border: zipMode ? '1px solid rgba(244,63,94,0.5)' : '1px solid rgba(255,255,255,0.1)', background: zipMode ? 'rgba(244,63,94,0.12)' : 'transparent', color: zipMode ? '#f43f5e' : '#64748b' }}>
              <Upload size={13} style={{ display:'inline', marginRight:'5px', verticalAlign:'middle' }} />
              Upload ZIP File
            </button>
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1.25rem' }}>
            <Sparkles size={15} style={{ color:'#f43f5e' }} />
            <h3 style={{ fontSize:'0.875rem', fontWeight:700, color:'#e2e8f0', textTransform:'uppercase', letterSpacing:'0.05em' }}>
              {zipMode ? 'Generate Questions from Your ZIP' : 'AI Custom Viva Question Builder'}
            </h3>
          </div>

          {zipMode ? (
            /* ── ZIP upload mode ── */
            <>
              {/* Drop zone */}
              <div
                onClick={() => zipRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f?.name.endsWith('.zip')) setZipFile(f); else setError('Please drop a .zip file') }}
                style={{ border:`2px dashed ${dragging ? 'rgba(244,63,94,0.7)' : zipFile ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.12)'}`, borderRadius:'1rem', padding:'1.5rem', textAlign:'center', cursor:'pointer', background: dragging ? 'rgba(244,63,94,0.05)' : zipFile ? 'rgba(16,185,129,0.04)' : 'transparent', transition:'all 0.2s', marginBottom:'1rem' }}
              >
                <input ref={zipRef} type="file" accept=".zip" style={{ display:'none' }} onChange={e => { const f = e.target.files[0]; if (f) setZipFile(f); e.target.value='' }} />
                {zipFile ? (
                  <>
                    <FileArchive size={26} style={{ color:'#10b981', margin:'0 auto 0.5rem', display:'block' }} />
                    <p style={{ color:'#10b981', fontWeight:600, fontSize:'0.875rem' }}>{zipFile.name}</p>
                    <p style={{ color:'#64748b', fontSize:'0.75rem', marginTop:'0.25rem' }}>{(zipFile.size/1024/1024).toFixed(2)} MB · Click to change</p>
                  </>
                ) : (
                  <>
                    <Upload size={24} style={{ color:'#475569', margin:'0 auto 0.5rem', display:'block' }} />
                    <p style={{ color:'#94a3b8', fontSize:'0.875rem', fontWeight:600 }}>Drop your project ZIP here or click to browse</p>
                    <p style={{ color:'#475569', fontSize:'0.75rem', marginTop:'0.25rem' }}>AI reads your code and generates viva questions from it · Max 50 MB</p>
                  </>
                )}
              </div>

              {/* Optional hints */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1rem' }}>
                <div>
                  <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.4rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Project Title (optional)</label>
                  <input value={projectTitle} onChange={e => setProjectTitle(e.target.value)} placeholder="e.g. Resume AI Screener" className="input-field" />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.4rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Tech Stack (optional)</label>
                  <input value={techStack} onChange={e => setTechStack(e.target.value)} placeholder="e.g. React, Python, Groq" className="input-field" />
                </div>
              </div>
            </>
          ) : (
            /* ── Title mode ── */
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.25rem', marginBottom:'1.25rem' }}>
              <div>
                <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Project Title *</label>
                <input value={projectTitle} onChange={e => setProjectTitle(e.target.value)} placeholder="e.g. Resume AI Screener" className="input-field" />
              </div>
              <div>
                <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Tech Stack</label>
                <input value={techStack} onChange={e => setTechStack(e.target.value)} placeholder="e.g. React, Python, Groq" className="input-field" />
              </div>
            </div>
          )}

          {error && (
            <div style={{ display:'flex', alignItems:'flex-start', gap:'0.625rem', padding:'0.875rem 1rem', borderRadius:'0.75rem', background:'rgba(244,63,94,0.08)', border:'1px solid rgba(244,63,94,0.25)', marginBottom:'1rem' }}>
              <AlertCircle size={15} style={{ color:'#f43f5e', flexShrink:0, marginTop:'1px' }} />
              <p style={{ fontSize:'0.82rem', color:'#f43f5e' }}>{error}</p>
            </div>
          )}

          <div style={{ display:'flex', gap:'0.75rem' }}>
            <button
              onClick={generateCustomQuestions}
              disabled={zipMode ? (!zipFile || loading) : (!projectTitle.trim() || loading)}
              className="btn-primary"
              style={{ flex:1, padding:'0.75rem', fontSize:'0.875rem', gap:'0.5rem' }}
            >
              {loading ? (
                <><RefreshCw size={15} style={{ animation:'spin 1s linear infinite' }} /><span>Analysing with AI…</span></>
              ) : (
                <><Brain size={15} /><span>{zipMode ? 'Generate from ZIP' : 'Generate AI Questions'}</span></>
              )}
            </button>
            {customQuestions.length > 0 && (
              <button onClick={clearCustom} style={{ padding:'0.75rem 1rem', borderRadius:'0.75rem', border:'1px solid rgba(244,63,94,0.3)', background:'rgba(244,63,94,0.08)', color:'#f43f5e', cursor:'pointer', display:'flex', alignItems:'center', gap:'0.375rem', transition:'all 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(244,63,94,0.15)'}
                onMouseLeave={e => e.currentTarget.style.background='rgba(244,63,94,0.08)'}>
                <Trash2 size={15} /><span>Reset</span>
              </button>
            )}
          </div>
        </motion.div>

        {/* Progress */}
        <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1rem', padding:'1.25rem 1.5rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
          <div>
            <p style={{ fontSize:'0.85rem', fontWeight:600, color:'#f1f5f9' }}>
              {customQuestions.length > 0 ? "🎯 Custom Project Readiness" : "Readiness Score"}
            </p>
            <p style={{ fontSize:'0.75rem', color:'#64748b', marginTop:'0.2rem' }}>{masteredCount} of {questions.length} questions mastered</p>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
            <div style={{ width:'120px', height:'6px', borderRadius:'9999px', background:'rgba(255,255,255,0.08)', overflow:'hidden' }}>
              <div style={{ height:'100%', borderRadius:'9999px', background:'linear-gradient(90deg, #f43f5e, #f59e0b)', width:`${questions.length > 0 ? (masteredCount/questions.length)*100 : 0}%`, transition:'width 0.5s ease' }} />
            </div>
            <span style={{ fontSize:'0.875rem', fontWeight:700, color:'#f43f5e' }}>{questions.length > 0 ? Math.round((masteredCount/questions.length)*100) : 0}%</span>
          </div>
        </div>

        {/* Category selector (only shown when not showing custom questions to prevent UI clutter) */}
        {customQuestions.length === 0 && (
          <div style={{ display:'flex', gap:'0.625rem', flexWrap:'wrap', marginBottom:'1.5rem' }}>
            {categories.map(cat => (
              <button key={cat.value} onClick={() => { setCategory(cat.value); setExpanded({}); setMastered({}) }}
                style={{ padding:'0.5rem 1rem', borderRadius:'0.75rem', border:`1px solid ${category===cat.value ? cat.color+'55' : 'rgba(255,255,255,0.1)'}`, background: category===cat.value ? `${cat.color}15` : 'transparent', cursor:'pointer', fontSize:'0.82rem', fontWeight:600, color: category===cat.value ? cat.color : '#94a3b8', transition:'all 0.2s' }}>
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Questions */}
        <div style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
          {questions.map((item, i) => {
            const isOpen = expanded[i]
            const isMastered = mastered[i]
            const catColor = customQuestions.length > 0 ? '#f43f5e' : (categories.find(c => c.value === category)?.color || '#6366f1')
            return (
              <motion.div key={i} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.05 }}
                style={{ background:'rgba(255,255,255,0.03)', border:`1px solid ${isMastered ? catColor+'40' : 'rgba(255,255,255,0.08)'}`, borderRadius:'1rem', overflow:'hidden', transition:'border-color 0.3s' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'0.875rem', padding:'1.125rem 1.25rem', cursor:'pointer' }}
                  onClick={() => setExpanded(prev => ({ ...prev, [i]: !prev[i] }))}>
                  <button onClick={e => { e.stopPropagation(); setMastered(prev => ({ ...prev, [i]: !prev[i] })) }}
                    style={{ background:'transparent', border:'none', cursor:'pointer', flexShrink:0, padding:0 }}>
                    <CheckCircle2 size={20} style={{ color: isMastered ? catColor : '#334155', transition:'color 0.2s' }} />
                  </button>
                  <div style={{ flex:1 }}>
                    <p style={{ fontSize:'0.9rem', fontWeight:600, color: isMastered ? '#64748b' : '#e2e8f0', lineHeight:1.4 }}>Q{i+1}. {item.q}</p>
                    <span style={{ fontSize:'0.7rem', fontWeight:600, color:catColor, marginTop:'0.25rem', display:'inline-block', padding:'0.15rem 0.5rem', borderRadius:'0.25rem', background:`${catColor}15`, border:`1px solid ${catColor}25` }}>{item.concept || "Custom Viva concept"}</span>
                  </div>
                  {isOpen ? <ChevronUp size={16} style={{ color:'#64748b', flexShrink:0 }} /> : <ChevronDown size={16} style={{ color:'#64748b', flexShrink:0 }} />}
                </div>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }} exit={{ height:0, opacity:0 }} transition={{ duration:0.2 }}
                      style={{ overflow:'hidden', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ padding:'1.125rem 1.25rem 1.25rem', paddingLeft:'3.5rem' }}>
                        <div style={{ display:'flex', alignItems:'flex-start', gap:'0.625rem', marginBottom:'0.75rem' }}>
                          <BookOpen size={14} style={{ color:catColor, flexShrink:0, marginTop:'2px' }} />
                          <p style={{ fontSize:'0.85rem', fontWeight:600, color:catColor }}>Model Answer:</p>
                        </div>
                        <p style={{ fontSize:'0.875rem', color:'#94a3b8', lineHeight:1.75 }}>{item.a}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>

        {/* CTA — convert viva prep users into project clients */}
        <ToolCTA
          toolName="your final year project"
          message="Need your project built with full viva support — docs, setup notes, and Q&A coaching? Submit a request and we'll handle everything."
          accentColor="#f43f5e"
        />
      </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </AppLayout>
  )
}
