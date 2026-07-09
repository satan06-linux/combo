import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AppLayout from '../../components/AppLayout'
import FeatureLockOverlay from '../../components/FeatureLockOverlay'
import ToolCTA from '../../components/ToolCTA'
import { useSEO } from '../../hooks/useSEO'
import API from '../../api/axios'
import { FileText, RefreshCw, Copy, Check, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react'

const docTypes = [
  { value: 'abstract', label: 'Abstract', desc: '250-word project summary' },
  { value: 'synopsis', label: 'Synopsis', desc: 'Detailed 1-page overview' },
  { value: 'readme', label: 'README.md', desc: 'GitHub-ready documentation' },
  { value: 'ppt', label: 'PPT Points', desc: 'Slide-by-slide content' },
  { value: 'report', label: 'Report Structure', desc: 'Full report outline' },
]

const generateDoc = (type, title, desc, stack) => {
  const t = title || 'Your Project'
  const d = desc || 'A software project built to solve real-world problems.'
  const s = stack || 'React, Node.js, MongoDB'

  const docs = {
    abstract: `ABSTRACT

${t} is a software application designed to ${d.toLowerCase().replace(/\.$/, '')}. The system leverages modern technologies including ${s} to deliver a robust, scalable, and user-friendly solution.

The primary objective of this project is to address the challenges faced by users in the target domain by providing an automated, efficient, and reliable platform. The system incorporates key features such as user authentication, data management, and an intuitive interface.

The proposed system follows a client-server architecture with a RESTful API backend and a responsive frontend. The database layer ensures data integrity and efficient retrieval. Security measures including input validation, authentication, and authorization are implemented throughout.

The project demonstrates the practical application of software engineering principles including requirement analysis, system design, implementation, testing, and deployment. Results indicate significant improvement in efficiency and user experience compared to existing solutions.

Keywords: ${s.split(',').slice(0,4).join(', ')}, Web Application, Software Engineering`,

    synopsis: `PROJECT SYNOPSIS

Title: ${t}
Technology Stack: ${s}
Duration: 8–12 weeks

1. INTRODUCTION
${t} is a comprehensive software solution that addresses ${d} The system is designed to provide an efficient, scalable, and user-friendly platform for the target audience.

2. PROBLEM STATEMENT
Current solutions in this domain suffer from limitations such as manual processes, lack of automation, poor user experience, and scalability issues. This project aims to solve these challenges through modern software development practices.

3. OBJECTIVES
• Develop a fully functional web application with core features
• Implement secure user authentication and authorization
• Create an intuitive and responsive user interface
• Ensure data integrity and efficient database operations
• Deploy a production-ready application with documentation

4. PROPOSED SYSTEM
The proposed system uses a three-tier architecture:
• Frontend: ${s.split(',')[0]?.trim()} for responsive UI
• Backend: ${s.split(',')[1]?.trim() || 'Node.js'} for API services
• Database: ${s.split(',')[2]?.trim() || 'MongoDB'} for data storage

5. FEATURES
• User registration and authentication
• Core business logic implementation
• Data management and CRUD operations
• Admin panel for system management
• Reports and analytics dashboard

6. EXPECTED OUTCOMES
The system will reduce manual effort by 70%, improve data accuracy, and provide real-time insights to stakeholders.`,

    readme: `# ${t}

> ${d}

![Tech Stack](https://img.shields.io/badge/Stack-${s.split(',')[0]?.trim().replace(' ', '_')}-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## 🚀 Features

- ✅ User authentication and authorization (JWT)
- ✅ RESTful API with full CRUD operations
- ✅ Responsive UI with modern design
- ✅ Real-time data updates
- ✅ Admin dashboard and analytics
- ✅ Comprehensive error handling

## 🛠️ Tech Stack

**Frontend:** ${s.split(',').slice(0, 2).join(', ')}
**Backend:** ${s.split(',').slice(1, 3).join(', ')}
**Database:** ${s.split(',').slice(-1)[0]}

## 📦 Installation

\`\`\`bash
# Clone the repository
git clone https://github.com/yourusername/${t.toLowerCase().replace(/\s+/g, '-')}.git
cd ${t.toLowerCase().replace(/\s+/g, '-')}

# Install dependencies
npm install        # Frontend
pip install -r requirements.txt  # Backend

# Set up environment variables
cp .env.example .env

# Run the application
npm run dev        # Frontend (port 5173)
python main.py     # Backend (port 8000)
\`\`\`

## 🔧 Environment Variables

\`\`\`env
DATABASE_URL=your_database_url
SECRET_KEY=your_secret_key
FRONTEND_URL=http://localhost:5173
\`\`\`

## 📁 Project Structure

\`\`\`
${t.toLowerCase().replace(/\s+/g, '-')}/
├── frontend/          # React application
├── backend/           # API server
├── docs/              # Documentation
└── README.md
\`\`\`

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (\`git checkout -b feature/AmazingFeature\`)
3. Commit your changes (\`git commit -m 'Add AmazingFeature'\`)
4. Push to the branch (\`git push origin feature/AmazingFeature\`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.`,

    ppt: `PRESENTATION OUTLINE — ${t.toUpperCase()}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SLIDE 1 — TITLE SLIDE
• Project Title: ${t}
• Team Members: [Your Names]
• Institution: [Your College]
• Guide: [Guide Name]
• Date: ${new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}

SLIDE 2 — AGENDA
• Problem Statement
• Objectives
• Existing System vs Proposed System
• System Architecture
• Technologies Used
• Key Features
• Demo Screenshots
• Results & Conclusion

SLIDE 3 — PROBLEM STATEMENT
• Current challenges in the domain
• Limitations of existing solutions
• Why this project is needed
• Target users and their pain points

SLIDE 4 — OBJECTIVES
• Primary objective: ${d.split('.')[0]}
• Develop a scalable and secure web application
• Automate manual processes
• Improve user experience and efficiency
• Provide real-time data and analytics

SLIDE 5 — SYSTEM ARCHITECTURE
• Three-tier architecture diagram
• Frontend → Backend → Database flow
• API communication layer
• Security and authentication flow

SLIDE 6 — TECHNOLOGIES USED
• Frontend: ${s.split(',').slice(0,2).join(', ')}
• Backend: ${s.split(',').slice(1,3).join(', ')}
• Database: ${s.split(',').slice(-1)[0]}
• Tools: Git, Docker, VS Code

SLIDE 7 — KEY FEATURES
• Feature 1: User Authentication & Authorization
• Feature 2: Core Business Logic Module
• Feature 3: Data Management Dashboard
• Feature 4: Admin Control Panel
• Feature 5: Reports & Analytics

SLIDE 8 — DEMO / SCREENSHOTS
• Home page / Landing screen
• User registration and login
• Main dashboard view
• Core feature demonstration
• Admin panel view

SLIDE 9 — RESULTS
• Performance metrics
• User testing feedback
• Comparison with existing systems
• Achieved objectives checklist

SLIDE 10 — CONCLUSION & FUTURE SCOPE
• Summary of achievements
• Limitations of current system
• Future enhancements planned
• Real-world deployment potential

SLIDE 11 — REFERENCES
• IEEE/ACM papers cited
• Official documentation links
• Books and online resources`,

    report: `PROJECT REPORT STRUCTURE — ${t.toUpperCase()}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

FRONT MATTER
• Title Page
• Certificate (Guide + HOD signature)
• Declaration by Students
• Acknowledgement
• Abstract (250 words)
• Table of Contents
• List of Figures
• List of Tables
• List of Abbreviations

CHAPTER 1 — INTRODUCTION (8–10 pages)
1.1 Background and Motivation
1.2 Problem Statement
1.3 Objectives of the Project
1.4 Scope of the Project
1.5 Organization of the Report

CHAPTER 2 — LITERATURE SURVEY (10–12 pages)
2.1 Review of Existing Systems
2.2 Comparative Analysis
2.3 Research Gap Identification
2.4 Summary

CHAPTER 3 — SYSTEM ANALYSIS (8–10 pages)
3.1 Existing System
3.2 Proposed System
3.3 Feasibility Study
  3.3.1 Technical Feasibility
  3.3.2 Economic Feasibility
  3.3.3 Operational Feasibility
3.4 Functional Requirements
3.5 Non-Functional Requirements

CHAPTER 4 — SYSTEM DESIGN (12–15 pages)
4.1 System Architecture
4.2 Database Design
  4.2.1 ER Diagram
  4.2.2 Schema Description
4.3 UML Diagrams
  4.3.1 Use Case Diagram
  4.3.2 Class Diagram
  4.3.3 Sequence Diagram
  4.3.4 Activity Diagram
4.4 Interface Design

CHAPTER 5 — IMPLEMENTATION (15–20 pages)
5.1 Technology Stack
5.2 Module-wise Implementation
5.3 Code Snippets (key algorithms)
5.4 Screenshots

CHAPTER 6 — TESTING (8–10 pages)
6.1 Testing Strategy
6.2 Unit Testing
6.3 Integration Testing
6.4 System Testing
6.5 Test Cases and Results

CHAPTER 7 — RESULTS AND DISCUSSION (5–8 pages)
7.1 Output Screenshots
7.2 Performance Analysis
7.3 Comparison with Existing Systems

CHAPTER 8 — CONCLUSION AND FUTURE SCOPE (3–5 pages)
8.1 Conclusion
8.2 Limitations
8.3 Future Enhancements

REFERENCES (IEEE Format)
APPENDICES
• Source Code (selected modules)
• Installation Guide`,
  }
  return docs[type] || ''
}

export default function DocsGeneratorPage() {
  useSEO(
    'Free Project Documentation Generator — Abstract, README, PPT & Report — NexaBuild Studio',
    'Generate project abstract, synopsis, GitHub README, PPT slide content, or full report structure in seconds. Free AI tool for engineering students.',
    ['project documentation generator', 'abstract generator for project', 'README generator', 'project synopsis generator', 'engineering report template']
  )
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [stack, setStack] = useState('')
  const [selectedType, setSelectedType] = useState('abstract')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isLocked, setIsLocked] = useState(false)

  useEffect(() => {
    API.get('/api/ai/features')
      .then(r => {
        if (r.data?.docs_generator === false) {
          setIsLocked(true)
        }
      })
      .catch(err => {
        if (err.response?.status === 503) {
          setIsLocked(true)
        }
      })
  }, [])

  const generate = async () => {
    setLoading(true)
    setOutput('')
    try {
      const { data } = await API.post('/api/ai/docs', {
        doc_type: selectedType,
        project_title: title,
        description,
        tech_stack: stack,
      })
      setOutput(data.content || '')
    } catch (err) {
      if (err.response?.status === 503) {
        setIsLocked(true)
      } else {
        // Safe sandbox local fallback
        setOutput(generateDoc(selectedType, title, description, stack))
      }
    } finally {
      setLoading(false)
    }
  }

  const copy = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <AppLayout>
      <div style={{ position: 'relative', minHeight: 'calc(100vh - 100px)' }}>
        {isLocked && <FeatureLockOverlay featureName="Docs Generator" />}
        <div style={{ filter: isLocked ? 'blur(5px)' : 'none', pointerEvents: isLocked ? 'none' : 'auto', maxWidth: '900px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>

        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
          style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1.25rem', padding:'2rem', marginBottom:'2rem' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.25rem', marginBottom:'1.25rem' }}>
            <div>
              <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Project Title</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Smart Attendance System" className="input-field" />
            </div>
            <div>
              <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Tech Stack</label>
              <input value={stack} onChange={e => setStack(e.target.value)} placeholder="e.g. React, FastAPI, PostgreSQL" className="input-field" />
            </div>
          </div>
          <div style={{ marginBottom:'1.5rem' }}>
            <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Project Description (optional)</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Briefly describe what your project does..." className="input-field" style={{ minHeight:'80px' }} />
          </div>

          {/* Doc type selector */}
          <div style={{ marginBottom:'1.5rem' }}>
            <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#94a3b8', marginBottom:'0.75rem', textTransform:'uppercase', letterSpacing:'0.06em' }}>Document Type</label>
            <div style={{ display:'flex', gap:'0.625rem', flexWrap:'wrap' }}>
              {docTypes.map(dt => (
                <button key={dt.value} onClick={() => setSelectedType(dt.value)}
                  style={{ padding:'0.625rem 1rem', borderRadius:'0.75rem', border:`1px solid ${selectedType===dt.value ? 'rgba(245,158,11,0.5)' : 'rgba(255,255,255,0.1)'}`, background: selectedType===dt.value ? 'rgba(245,158,11,0.1)' : 'transparent', cursor:'pointer', textAlign:'left', transition:'all 0.2s' }}>
                  <div style={{ fontSize:'0.82rem', fontWeight:600, color: selectedType===dt.value ? '#f59e0b' : '#94a3b8' }}>{dt.label}</div>
                  <div style={{ fontSize:'0.7rem', color:'#64748b', marginTop:'0.15rem' }}>{dt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <button onClick={generate} disabled={loading} className="btn-primary" style={{ width:'100%', padding:'0.875rem', fontSize:'0.95rem', gap:'0.5rem' }}>
            {loading ? <><RefreshCw size={16} style={{ animation:'spin 1s linear infinite', position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Generating...</span></> : <><FileText size={16} style={{ position:'relative', zIndex:1 }} /><span style={{ position:'relative', zIndex:1 }}>Generate {docTypes.find(d=>d.value===selectedType)?.label}</span></>}
          </button>
        </motion.div>

        <AnimatePresence>
          {output && (
            <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>
              {/* CTA */}
              <ToolCTA
                toolName="this project"
                message="Need the actual project built — not just the docs? Submit a request and we'll deliver working code with documentation and setup support."
                accentColor="#f59e0b"
              />
            <div style={{ marginTop:'1.5rem', background:'rgba(11,14,20,0.8)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1.25rem', overflow:'hidden' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'1rem 1.5rem', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize:'0.85rem', fontWeight:600, color:'#f59e0b' }}>{docTypes.find(d=>d.value===selectedType)?.label} — {title || 'Your Project'}</span>
                <button onClick={copy} style={{ display:'flex', alignItems:'center', gap:'0.375rem', padding:'0.375rem 0.875rem', borderRadius:'0.5rem', border:'1px solid rgba(255,255,255,0.1)', background:'transparent', cursor:'pointer', fontSize:'0.8rem', color: copied ? '#06d6a0' : '#64748b', transition:'all 0.2s' }}>
                  {copied ? <><Check size={13} />Copied</> : <><Copy size={13} />Copy All</>}
                </button>
              </div>
              <pre style={{ padding:'1.5rem', fontSize:'0.82rem', color:'#94a3b8', lineHeight:1.8, overflowX:'auto', margin:0, whiteSpace:'pre-wrap', fontFamily:"'Fira Code', monospace", maxHeight:'600px', overflowY:'auto' }}>{output}</pre>
            </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </AppLayout>
  )
}
