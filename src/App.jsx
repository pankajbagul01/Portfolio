import { useState, useEffect, useRef } from "react";
import Terminal from "./Terminal.jsx";

// ─── Matrix Rain Canvas ───────────────────────────────────────────────────────
function MatrixRain() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const chars = "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ{}[]<>/\\;:=+*#@";
    let cols, drops;
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.floor(canvas.width / 18);
      drops = Array(cols).fill(1);
    }
    resize();
    window.addEventListener("resize", resize);
    function draw() {
      ctx.fillStyle = "rgba(6,6,14,0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drops.forEach((y, i) => {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        const brightness = Math.random();
        ctx.font = `${12 + Math.floor(brightness * 4)}px 'Courier New', monospace`;
        if (brightness > 0.97) {
          ctx.fillStyle = "#ffffff";
        } else if (brightness > 0.85) {
          ctx.fillStyle = "#b7ff4a";
        } else {
          ctx.fillStyle = `rgba(183,255,74,${0.12 + brightness * 0.28})`;
        }
        ctx.fillText(ch, i * 18, y * 18);
        if (y * 18 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
    }
    const interval = setInterval(draw, 40);
    return () => { clearInterval(interval); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, opacity: 0.18, pointerEvents: "none" }} />;
}

// ─── Animated Counter ─────────────────────────────────────────────────────────
function Counter({ target, suffix = "" }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        let start = 0;
        const step = Math.ceil(target / 60);
        const t = setInterval(() => {
          start += step;
          if (start >= target) { setCount(target); clearInterval(t); }
          else setCount(start);
        }, 20);
        obs.disconnect();
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target]);
  return <span ref={ref}>{count}{suffix}</span>;
}

// ─── Typewriter ───────────────────────────────────────────────────────────────
function Typewriter({ texts }) {
  const [display, setDisplay] = useState("");
  const [idx, setIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const current = texts[idx];
    let timeout;
    if (!deleting) {
      if (display.length < current.length) {
        timeout = setTimeout(() => setDisplay(current.slice(0, display.length + 1)), 80);
      } else {
        timeout = setTimeout(() => setDeleting(true), 2000);
      }
    } else {
      if (display.length > 0) {
        timeout = setTimeout(() => setDisplay(display.slice(0, -1)), 40);
      } else {
        timeout = setTimeout(() => {
          setDeleting(false);
          setIdx((idx + 1) % texts.length);
        }, 40);
      }
    }
    return () => clearTimeout(timeout);
  }, [display, deleting, idx, texts]);
  return (
    <span style={{ color: "#a78bfa", fontWeight: 700 }}>
      {display}<span style={{ animation: "blink 1s step-end infinite", borderRight: "2px solid #a78bfa", marginLeft: 2 }}>&nbsp;</span>
    </span>
  );
}

// ─── Skill Badge ──────────────────────────────────────────────────────────────
function SkillBadge({ name, accent }) {
  const mark = name
    .split(/[\s.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="technology-chip" style={{ "--chip-accent": accent }}>
      <span className="technology-mark" aria-hidden="true">{mark}</span>
      <span>{name}</span>
    </div>
  );
}

function CapabilityCard({ index, title, implementation, technologies, projects }) {
  return (
    <article className="capability-card">
      <div className="capability-index">{String(index).padStart(2, "0")}</div>
      <div>
        <h3>{title}</h3>
        <p>{implementation}</p>
        <div className="capability-meta">
          <span>Stack</span>
          <strong>{technologies.join(" · ")}</strong>
        </div>
        <div className="capability-projects">
          {projects.map((project) => (
            <a key={project.title} href={`#project-${project.slug}`}>
              {project.title} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}

// ─── Section Wrapper ──────────────────────────────────────────────────────────
function Section({ id, children, style = {} }) {
  return (
    <section id={id} style={{
      position: "relative", zIndex: 1, padding: "100px 60px",
      maxWidth: 1200, margin: "0 auto", ...style
    }}>
      {children}
    </section>
  );
}

function SectionLabel({ children }) {
  return <div style={{ fontSize: 11, letterSpacing: 4, textTransform: "uppercase", color: "#a78bfa", fontWeight: 700, marginBottom: 12 }}>{children}</div>;
}

function SectionTitle({ children }) {
  return <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(32px,5vw,52px)", fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, marginBottom: 48, color: "#f0eeff" }}>{children}</h2>;
}

// ─── Project Card ─────────────────────────────────────────────────────────────
function ProjectCard({ emoji, illustration, title, category, desc, problem, tags, featured, links, gradient, features }) {
  const [hov, setHov] = useState(false);
  const [showProblem, setShowProblem] = useState(false);
  const projectSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      id={`project-${projectSlug}`}
      tabIndex={-1}
      className={featured ? "project-featured-card" : undefined}
      style={{
        background: "#0d0d1a", border: `1px solid ${hov ? (featured ? "#7c6aff" : "rgba(124,106,255,0.4)") : "rgba(255,255,255,0.07)"}`,
        borderRadius: 20, overflow: "hidden", display: "flex", flexDirection: "column",
        transition: "all 0.3s", transform: hov ? "translateY(-6px)" : "none",
        boxShadow: hov ? "0 24px 60px rgba(0,0,0,0.5), 0 0 40px rgba(124,106,255,0.1)" : "none",
        position: "relative",
        ...(featured ? { gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "1fr 1fr", minHeight: 380 } : {})
      }}>
      {featured && <div style={{ position: "absolute", top: 16, right: 16, background: "linear-gradient(135deg,#7c6aff,#a78bfa)", color: "#fff", fontSize: 10, fontWeight: 700, padding: "4px 12px", borderRadius: 20, letterSpacing: 1, zIndex: 2, textTransform: "uppercase" }}>⭐ Featured Project</div>}
      <div style={{
        background: gradient, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: featured ? 80 : 56, position: "relative", overflow: "hidden",
        minHeight: featured ? "auto" : 180, padding: featured ? 0 : 0
      }} className={featured ? "project-featured-art" : undefined}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 24px,rgba(255,255,255,0.03) 24px,rgba(255,255,255,0.03) 25px),repeating-linear-gradient(90deg,transparent,transparent 24px,rgba(255,255,255,0.03) 24px,rgba(255,255,255,0.03) 25px)" }} />
        {illustration ? (
          <svg aria-label={`${title} document research illustration`} role="img" viewBox="0 0 220 200" width="220" height="200" style={{ position: "relative", maxWidth: "75%", height: "auto", filter: "drop-shadow(0 0 30px rgba(255,255,255,0.18))" }}>
            <path d="M56 25h75l30 30v104a12 12 0 0 1-12 12H56a12 12 0 0 1-12-12V37a12 12 0 0 1 12-12Z" fill="#201746" stroke="#c4b5fd" strokeWidth="3" />
            <path d="M131 26v28a4 4 0 0 0 4 4h27" fill="#34216b" stroke="#c4b5fd" strokeWidth="3" />
            <rect x="64" y="77" width="64" height="6" rx="3" fill="#a78bfa" opacity=".9" />
            <rect x="64" y="93" width="48" height="5" rx="2.5" fill="#c4b5fd" opacity=".55" />
            <rect x="64" y="107" width="54" height="5" rx="2.5" fill="#c4b5fd" opacity=".55" />
            <rect x="64" y="121" width="36" height="5" rx="2.5" fill="#c4b5fd" opacity=".55" />
            <circle cx="142" cy="126" r="29" fill="#21134f" stroke="#e9d5ff" strokeWidth="6" />
            <path d="m163 147 20 20" stroke="#e9d5ff" strokeWidth="9" strokeLinecap="round" />
            <path d="m177 49 4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" fill="#f5d0fe" />
            <circle cx="35" cy="69" r="4" fill="#c4b5fd" />
            <circle cx="188" cy="102" r="3" fill="#e9d5ff" />
          </svg>
        ) : (
          <span style={{ position: "relative", filter: "drop-shadow(0 0 30px rgba(255,255,255,0.25))" }}>{emoji}</span>
        )}
      </div>
      <div style={{ padding: featured ? "40px 36px" : "24px", display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: featured ? 26 : 18, fontWeight: 800, color: "#f0eeff", letterSpacing: -0.5 }}>{title}</div>
        {category && <div style={{ color: "#a78bfa", fontSize: 11, fontWeight: 600, letterSpacing: 0.4, marginTop: -10 }}>{category}</div>}
        <div>
          <p style={{ color: "#8b84b0", fontSize: 14, lineHeight: 1.8, margin: 0 }}>{desc}</p>
          {problem && (
            <button 
              onClick={() => setShowProblem(!showProblem)}
              style={{ background: "transparent", border: "none", color: "#a78bfa", fontSize: 12, cursor: "pointer", marginTop: 8, display: "flex", alignItems: "center", gap: 4 }}
            >
              {showProblem ? "📖 Hide problem statement" : "📖 View problem statement"}
            </button>
          )}
          {showProblem && problem && (
            <div style={{ marginTop: 12, padding: 12, background: "rgba(124,106,255,0.08)", borderRadius: 12, borderLeft: `3px solid #a78bfa` }}>
              <div style={{ fontSize: 12, color: "#c3bde8", lineHeight: 1.7, whiteSpace: "pre-line" }}>💡 {problem}</div>
            </div>
          )}
        </div>
        {featured && features && (
          <div className="project-featured-features" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, margin: "8px 0" }}>
            {features.map((f, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13, color: "#c3bde8" }}>
                <span style={{ color: "#22d3a5", marginTop: 2 }}>✓</span>{f}
              </div>
            ))}
          </div>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {tags.map(t => (
            <span key={t.name} style={{ padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: t.bg || "rgba(124,106,255,0.1)", color: t.color || "#a78bfa", border: `1px solid ${t.border || "rgba(124,106,255,0.2)"}` }}>{t.name}</span>
          ))}
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: "auto" }}>
          {links?.github && <a href={links.github} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#8b84b0", textDecoration: "none", padding: "8px 16px", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 30, transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#a78bfa"; e.currentTarget.style.color = "#a78bfa"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "#8b84b0"; }}>
            <svg viewBox="0 0 24 24" fill="currentColor" width={14} height={14}><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" /></svg>
            GitHub
          </a>}
          {links?.live && <a href={links.live} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#22d3a5", textDecoration: "none", padding: "8px 16px", background: "rgba(34,211,165,0.08)", border: "1px solid rgba(34,211,165,0.2)", borderRadius: 30 }}>
            ↗ Live Demo
          </a>}
          {links?.paper && <a href={links.paper} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#fbbf24", textDecoration: "none", padding: "8px 16px", background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)", borderRadius: 30 }}>
            📄 Paper
          </a>}
        </div>
      </div>
    </div>
  );
}

// ─── Research Paper Card ──────────────────────────────────────────────────────
function ResearchCard({ title, authors, conference, date, link, description, impact }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background: "#0d0d1a", border: `1px solid ${hov ? "#7c6aff" : "rgba(124,106,255,0.15)"}`,
        borderRadius: 16, padding: "24px", transition: "all 0.3s",
        transform: hov ? "translateY(-4px)" : "none",
        boxShadow: hov ? "0 12px 30px rgba(0,0,0,0.4), 0 0 20px rgba(124,106,255,0.1)" : "none",
      }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 12 }}>
        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 700, color: "#f0eeff" }}>{title}</div>
        {impact && <span style={{ background: "rgba(34,211,165,0.1)", color: "#22d3a5", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{impact}</span>}
      </div>
      <div style={{ fontSize: 13, color: "#a78bfa", marginBottom: 12 }}>{authors} · {conference} · {date}</div>
      <p style={{ fontSize: 13, color: "#8b84b0", lineHeight: 1.7, marginBottom: 16 }}>{description}</p>
      {link && (
        <a href={link} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "#22d3a5", textDecoration: "none" }}>
          Read paper ↗
        </a>
      )}
    </div>
  );
}

// ─── Resume Page with Google Drive Embed ──────────────────────────────────────
function ResumePage({ onBack }) {
  const resumeDriveUrl = "https://drive.google.com/file/d/1I2sjIKs3IXjrMwwqNmpRfXiyX4a7BNz2/preview";
  
  return (
    <div style={{ minHeight: "100vh", background: "#06060e", color: "#f0eeff", padding: "80px 40px 60px", position: "relative", zIndex: 1 }}>
      <MatrixRain />
      <div style={{ maxWidth: 1000, margin: "0 auto", position: "relative", zIndex: 1 }}>
        <button onClick={onBack} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.12)", color: "#8b84b0", padding: "10px 24px", borderRadius: 30, cursor: "pointer", marginBottom: 24, fontSize: 14, display: "flex", alignItems: "center", gap: 8, transition: "all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#a78bfa"; e.currentTarget.style.color = "#a78bfa"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; e.currentTarget.style.color = "#8b84b0"; }}>
          ← Back to Portfolio
        </button>
        
        <div style={{ background: "#0d0d1a", border: "1px solid rgba(124,106,255,0.2)", borderRadius: 24, overflow: "hidden", boxShadow: "0 0 80px rgba(124,106,255,0.08)" }}>
          <iframe 
            src={resumeDriveUrl}
            style={{ width: "100%", height: "85vh", border: "none", background: "#fff" }}
            title="Resume"
          />
        </div>
        
        <div style={{ textAlign: "center", marginTop: 24, color: "#8b84b0", fontSize: 13 }}>
          <a href="https://drive.google.com/file/d/1I2sjIKs3IXjrMwwqNmpRfXiyX4a7BNz2/view" target="_blank" rel="noreferrer" style={{ background: "linear-gradient(135deg,#7c6aff,#a78bfa)", color: "#fff", border: "none", padding: "12px 32px", borderRadius: 30, cursor: "pointer", fontSize: 14, fontWeight: 600, textDecoration: "none", display: "inline-block" }}>
            📄 Open in Google Drive
          </a>
        </div>
      </div>
    </div>
  );
}

// ─── LeetCode Live Stats Card ─────────────────────────────────────────────────
function LeetCodeWidget() {
  const username = "pankajbagul";
  return (
    <div style={{ background: "linear-gradient(135deg,#0f0f1a,#1a1030)", border: "1px solid rgba(124,106,255,0.25)", borderRadius: 20, padding: 32, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -20, right: -20, width: 120, height: 120, borderRadius: "50%", background: "radial-gradient(circle,rgba(124,106,255,0.2),transparent)", filter: "blur(30px)" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <div style={{ fontSize: 28 }}>⚡</div>
        <div>
          <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 18, fontWeight: 800, color: "#f0eeff" }}>LeetCode Progress</div>
          <div style={{ fontSize: 12, color: "#8b84b0" }}>Live stats from LeetCode · Java</div>
        </div>
      </div>
      
      {/* Live LeetCode Stats Card */}
      <div style={{ marginBottom: 20, borderRadius: 12, overflow: "hidden", background: "#0a0a12" }}>
        <img 
          src={`https://leetcard.jacoblin.cool/${username}?theme=dark&font=Space%20Grotesk&ext=heatmap`}
          alt="LeetCode Stats"
          style={{ width: "100%", display: "block" }}
          onError={(e) => {
            e.target.style.display = "none";
            e.target.nextSibling.style.display = "block";
          }}
        />
        <div style={{ display: "none", textAlign: "center", padding: 20, color: "#8b84b0", fontSize: 14 }}>
          Loading stats from LeetCode...
        </div>
      </div>
      
      <div style={{ fontSize: 12, color: "#8b84b0", lineHeight: 1.7, marginBottom: 16 }}>
        80+ problems solved across: <span style={{ color: "#c3bde8" }}>Arrays · Strings · Linked Lists · Stacks · Queues · Hash Tables / Maps · Binary Trees, BSTs, AVL & Red-Black Trees · Heaps / Priority Queues · Graphs · Tries</span>
      </div>
      <div style={{ marginTop: 16, textAlign: "center" }}>
        <a href={`https://leetcode.com/${username}/`} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: "#a78bfa", textDecoration: "none" }}>
          View full profile on LeetCode ↗
        </a>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function Portfolio() {
  const [page, setPage] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState("hero");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50);
      const sections = ["hero", "about", "skills", "projects", "publications", "dsa", "education", "contact"];
      for (const id of sections.reverse()) {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 100) { setActiveNav(id); break; }
      }
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (page === "resume") return <ResumePage onBack={() => setPage("home")} />;

  const navLinks = [
    { href: "#about", label: "About" },
    { href: "#skills", label: "Skills" },
    { href: "#projects", label: "Projects" },
    { href: "#publications", label: "Research" },
    { href: "#dsa", label: "DSA" },
    { href: "#education", label: "Education" },
    { href: "#contact", label: "Contact" },
  ];

  const technologyCategories = [
    {
      title: "AI & Machine Learning",
      eyebrow: "Applied intelligence",
      accent: "#b7ff4a",
      items: ["Python", "NumPy", "Pandas", "Scikit-learn", "LightGBM", "NLTK", "Sentence Transformers", "FAISS", "Gemini API", "LLM Integration", "OCR", "NLP", "RAG"],
    },
    {
      title: "Programming Languages",
      eyebrow: "Core languages",
      accent: "#9c8cff",
      items: ["Python", "JavaScript", "TypeScript", "Java"],
    },
    {
      title: "Backend & Databases",
      eyebrow: "Systems & storage",
      accent: "#69e7bd",
      items: ["FastAPI", "Flask", "REST APIs", "SQLite", "SQLAlchemy", "JSON", "Node.js", "Express.js", "MySQL"],
    },
    {
      title: "Frontend & Development Tools",
      eyebrow: "Interfaces & workflow",
      accent: "#ffb86b",
      items: ["React", "HTML5", "CSS3", "Tailwind CSS", "Vite", "Streamlit", "Git", "GitHub", "Pytest"],
    },
  ];

  const capabilities = [
    {
      title: "AI Application Development",
      implementation: "Built document research and learning workflows that combine LLM providers, semantic retrieval, source grounding and user-facing interfaces.",
      technologies: ["FastAPI", "React", "Gemini API", "RAG", "FAISS"],
      projects: [{ title: "QueryMind", slug: "querymind" }, { title: "SmartLearn", slug: "smartlearn-extension" }],
    },
    {
      title: "Machine Learning & NLP",
      implementation: "Implemented text classification, similarity search, embedding pipelines and model evaluation across fact-checking and productivity use cases.",
      technologies: ["Python", "Scikit-learn", "NLTK", "Sentence Transformers"],
      projects: [{ title: "GoalPulse", slug: "goalpulse" }, { title: "TruthLens", slug: "truthlens-v2-0" }, { title: "Movie Recommender", slug: "movie-recommender" }],
    },
    {
      title: "Data Structures & Algorithms",
      implementation: "Practiced algorithmic problem solving in Java and applied structured search and indexing concepts in application features.",
      technologies: ["Java", "Arrays", "Trees", "Hash Tables / Maps", "Heaps", "Graphs", "Tries"],
      projects: [{ title: "LeetCode Practice", slug: "dsa" }, { title: "TruthLens", slug: "truthlens-v2-0" }],
    },
    {
      title: "Backend Engineering",
      implementation: "Designed REST APIs, authentication flows, database models and role-based application logic for web systems.",
      technologies: ["Node.js", "Express.js", "FastAPI", "SQLite", "SQLAlchemy"],
      projects: [{ title: "MessMate", slug: "messmate" }, { title: "QueryMind", slug: "querymind" }],
    },
    {
      title: "Full-Stack Development",
      implementation: "Connected responsive React interfaces to API services and persistent storage for complete user workflows.",
      technologies: ["React", "JavaScript", "TypeScript", "REST APIs"],
      projects: [{ title: "MessMate", slug: "messmate" }, { title: "QueryMind", slug: "querymind" }],
    },
    {
      title: "Data Processing & Analysis",
      implementation: "Processed tabular and document data, evaluated ML results and built practical analytics for reporting and recommendations.",
      technologies: ["Python", "NumPy", "Pandas", "Scikit-learn", "SQLite"],
      projects: [{ title: "GoalPulse", slug: "goalpulse" }, { title: "Movie Recommender", slug: "movie-recommender" }],
    },
  ];

  const projects = [
    {
      emoji: "🍽️", title: "MessMate", featured: true,
      gradient: "linear-gradient(135deg,#1a1a3e 0%,#2d1b4e 50%,#1a0d3e 100%)",
      desc: "A full-stack hostel mess management platform built with the MERN stack. Handles meal booking, attendance tracking, and reduces food wastage by showing exact counts before cooking.",
      problem: "Every day at college mess, hundreds of meals were prepared without knowing how many students would actually show up. Students forgot to cancel meals, admins had zero visibility into demand, and everything was tracked on paper registers. This led to massive food wastage daily.",
      features: [
        "JWT Auth with Role-based Access (Student / Admin)",
        "Real-time Meal Booking & Menu Management",
        "Auto-booking via cron jobs",
        "Digital fee management system",
        "15+ REST APIs built with Express.js",
        "MongoDB Atlas with Mongoose ODM",
      ],
      tags: [
        { name: "MongoDB", bg: "rgba(34,211,165,0.1)", color: "#22d3a5", border: "rgba(34,211,165,0.2)" },
        { name: "Express.js", bg: "rgba(124,106,255,0.1)", color: "#a78bfa", border: "rgba(124,106,255,0.2)" },
        { name: "React.js", bg: "rgba(97,218,251,0.1)", color: "#61dafb", border: "rgba(97,218,251,0.2)" },
        { name: "Node.js", bg: "rgba(34,211,165,0.1)", color: "#22d3a5", border: "rgba(34,211,165,0.2)" },
      ],
      links: { github: "https://github.com/pankajbagul01/MessMate" },
    },
    {
      title: "QueryMind", category: "AI / Full-Stack Development", featured: true, illustration: true,
      gradient: "linear-gradient(135deg,#21164b 0%,#3b2473 50%,#1d1245 100%)",
      desc: "An AI-powered document research workspace built using React, FastAPI and Retrieval-Augmented Generation (RAG). Upload PDFs, search document contents and ask questions with AI-generated answers grounded in retrieved evidence and page-level source citations.",
      problem: "Traditional document research involves manually reading large PDF files, searching for relevant information and switching between documents to verify facts.\n\nGeneral-purpose AI chatbots can generate answers without directly grounding them in a user's own documents, making it difficult to verify where information comes from.\n\nQueryMind addresses this problem by combining document processing, semantic retrieval and LLM-powered generation into one research workspace.",
      features: [
        "PDF Upload and Text Extraction",
        "Retrieval-Augmented Generation (RAG)",
        "Local Semantic Embeddings",
        "FAISS Vector Similarity Search",
        "Gemini and OpenAI-Compatible Providers",
        "Page-Level Source Citations",
        "Persistent AI Conversations",
        "Document Collections and Semantic Search",
        "Structured Research Summaries and FAQs",
        "Analytics and Configurable Retrieval Settings",
      ],
      tags: [
        { name: "React", bg: "rgba(97,218,251,0.1)", color: "#61dafb", border: "rgba(97,218,251,0.2)" },
        { name: "TypeScript", bg: "rgba(96,165,250,0.1)", color: "#60a5fa", border: "rgba(96,165,250,0.2)" },
        { name: "Python", bg: "rgba(96,165,250,0.1)", color: "#60a5fa", border: "rgba(96,165,250,0.2)" },
        { name: "FastAPI", bg: "rgba(34,211,165,0.1)", color: "#22d3a5", border: "rgba(34,211,165,0.2)" },
        { name: "Gemini API", bg: "rgba(139,92,246,0.1)", color: "#8b5cf6", border: "rgba(139,92,246,0.2)" },
        { name: "LangChain", bg: "rgba(124,106,255,0.1)", color: "#a78bfa", border: "rgba(124,106,255,0.2)" },
        { name: "FAISS", bg: "rgba(56,189,248,0.1)", color: "#38bdf8", border: "rgba(56,189,248,0.2)" },
        { name: "Sentence Transformers", bg: "rgba(56,189,248,0.1)", color: "#38bdf8", border: "rgba(56,189,248,0.2)" },
        { name: "SQLite", bg: "rgba(34,211,165,0.1)", color: "#22d3a5", border: "rgba(34,211,165,0.2)" },
      ],
      links: { github: "https://github.com/pankajbagul01/Querymind-AI-research-assistant" },
    },
    {
      emoji: "🔍", title: "TruthLens v2.0",
      gradient: "linear-gradient(135deg,#1a0d2e,#2e1a4e)",
      desc: "AI-powered fact checker using Groq's Llama 3.3 and NewsAPI. Features semantic similarity analysis and custom DSA implementations.",
      problem: "In the age of misinformation, people struggle to verify claims quickly. Existing fact-checkers are slow or rely on pre-labeled datasets. TruthLens fetches live news articles and uses LLMs to determine if a claim is supported, contradicted, or unverified in real-time.",
      tags: [
        { name: "Python", bg: "rgba(96,165,250,0.1)", color: "#60a5fa", border: "rgba(96,165,250,0.2)" },
        { name: "Groq", bg: "rgba(139,92,246,0.1)", color: "#8b5cf6", border: "rgba(139,92,246,0.2)" },
        { name: "Streamlit", bg: "rgba(255,75,75,0.1)", color: "#ff4b4b", border: "rgba(255,75,75,0.2)" },
      ],
      links: { github: "https://github.com/pankajbagul01/TruthLens-v2.0-AI-Powered-Fact-Checker" },
    },
    {
      emoji: "🎯", title: "GoalPulse",
      gradient: "linear-gradient(135deg,#0d2818,#143825)",
      desc: "ML-powered productivity tracker that measures focus, drift, and consistency over time. TF-IDF + Logistic Regression for task classification.",
      problem: "People struggle to track productivity objectively. Existing tools don't provide ML-powered insights about focus patterns, drift between tasks, or consistency scores. GoalPulse solves this with zero cloud dependency.",
      tags: [
        { name: "Python", bg: "rgba(96,165,250,0.1)", color: "#60a5fa", border: "rgba(96,165,250,0.2)" },
        { name: "scikit-learn", bg: "rgba(124,106,255,0.1)", color: "#a78bfa", border: "rgba(124,106,255,0.2)" },
        { name: "SQLite", bg: "rgba(34,211,165,0.1)", color: "#22d3a5", border: "rgba(34,211,165,0.2)" },
      ],
      links: { github: "https://github.com/pankajbagul01/goalpulse" },
    },
    {
      emoji: "🎬", title: "Movie Recommender",
      gradient: "linear-gradient(135deg,#2e1a0d,#4e2a0d)",
      desc: "Content-based movie recommendation system using CountVectorizer and Cosine Similarity on TMDB 5000 dataset.",
      problem: "With thousands of movies across streaming platforms, users struggle to find content matching their interests. Traditional search relies on exact keywords. This system recommends movies based on content similarity (genres, cast, plot).",
      tags: [
        { name: "Python", bg: "rgba(96,165,250,0.1)", color: "#60a5fa", border: "rgba(96,165,250,0.2)" },
        { name: "Flask", bg: "rgba(34,211,165,0.1)", color: "#22d3a5", border: "rgba(34,211,165,0.2)" },
        { name: "scikit-learn", bg: "rgba(124,106,255,0.1)", color: "#a78bfa", border: "rgba(124,106,255,0.2)" },
      ],
      links: { github: "https://github.com/pankajbagul01/movie-recommendation-system" },
    },
    {
      emoji: "🎓", title: "SmartLearn Extension",
      gradient: "linear-gradient(135deg,#0d1e2e,#1a2e48)",
      desc: "Chrome extension for YouTube that tracks micro-interactions and generates personalized quizzes using Gemini AI.",
      problem: "Students watching educational videos on YouTube often struggle with passive learning. There's no way to test understanding or identify confusion points. SmartLearn tracks viewer interactions to generate personalized quizzes.",
      tags: [
        { name: "JavaScript", bg: "rgba(251,191,36,0.1)", color: "#fbbf24", border: "rgba(251,191,36,0.2)" },
        { name: "Gemini AI", bg: "rgba(139,92,246,0.1)", color: "#8b5cf6", border: "rgba(139,92,246,0.2)" },
        { name: "Chrome API", bg: "rgba(34,211,165,0.1)", color: "#22d3a5", border: "rgba(34,211,165,0.2)" },
      ],
      links: { github: "https://github.com/pankajbagul01/SmartLearn-Extension", paper: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6503701" },
    },
  ];

  const researchPapers = [
    {
      title: "SmartLearn AI Extension — Intelligent Quiz Generator via YouTube Interaction Tracking",
      authors: "Pankaj Bagul",
      conference: "SSRN",
      date: "April 2026",
      link: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6503701",
      description: "Chrome extension tracking micro-interactions (pauses, rewinds, speed changes) to generate heatmaps of confusion zones. Achieved F1 score of 0.78 with 90%+ peak detection stability. Auto-generates personalized quizzes using Gemini AI; validated on 30-student pilot with measurable learning improvement.",
      impact: "F1: 0.78"
    },
    {
      title: "SmartBin Using IoT — Sensor-Based Urban Waste Collection Optimization",
      authors: "Pankaj Bagul",
      conference: "IJIRT (International Journal of Innovative Research in Technology)",
      date: "September 2025",
      link: "https://ijirt.org/publishedpaper/IJIRT184529_PAPER.pdf",
      description: "Designed an IoT-enabled smart waste monitoring system using sensor-based fill-level detection. Proposed route optimization to reduce collection costs and prevent bin overflow in urban areas.",
      impact: "IF: 8.017"
    }
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#06060e", color: "#f0eeff", fontFamily: "'DM Sans', sans-serif", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,400&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        @keyframes blink { 0%,100%{opacity:1}50%{opacity:0} }
        @keyframes float { 0%,100%{transform:translateY(0)}50%{transform:translateY(-24px)} }
        @keyframes floatR { 0%,100%{transform:translateY(0)}50%{transform:translateY(24px)} }
        @keyframes pulse { 0%,100%{opacity:1}50%{opacity:0.3} }
        @keyframes slideUp { from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:translateY(0)} }
        .hero-animate { animation: slideUp 0.8s ease forwards; }
        .hero-animate-2 { animation: slideUp 0.8s 0.15s ease both; }
        .hero-animate-3 { animation: slideUp 0.8s 0.3s ease both; }
        .hero-animate-4 { animation: slideUp 0.8s 0.45s ease both; }
        @media (max-width: 768px) {
          .about-grid { grid-template-columns: 1fr !important; }
          .hero-section { padding: 120px 24px 80px !important; }
          nav { padding: 16px 24px !important; }
          .section-inner { padding: 80px 24px !important; }
          #projects { padding: 80px 24px !important; }
          .projects-grid { grid-template-columns: 1fr !important; }
          .project-featured-card { grid-template-columns: 1fr !important; }
          .project-featured-art { min-height: 220px !important; }
          .project-featured-card > div:nth-child(3) { padding: 32px 24px !important; }
          .stats-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (max-width: 480px) {
          .project-featured-features { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <MatrixRain />

      {/* Ambient blobs */}
      <div style={{ position: "fixed", width: 700, height: 700, borderRadius: "50%", filter: "blur(140px)", opacity: 0.12, top: -200, right: -200, background: "radial-gradient(circle,#7c6aff,#4f3ff0,transparent)", animation: "float 10s ease-in-out infinite", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", width: 500, height: 500, borderRadius: "50%", filter: "blur(120px)", opacity: 0.08, bottom: 0, left: -150, background: "radial-gradient(circle,#22d3a5,transparent)", animation: "floatR 12s ease-in-out infinite", pointerEvents: "none", zIndex: 0 }} />

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        padding: "18px 60px", display: "flex", justifyContent: "space-between", alignItems: "center",
        backdropFilter: "blur(24px)", background: scrolled ? "rgba(6,6,14,0.9)" : "rgba(6,6,14,0.5)",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.07)" : "1px solid transparent",
        transition: "all 0.3s",
      }}>
        <a href="#hero" style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 20, fontWeight: 800, color: "#f0eeff", textDecoration: "none", letterSpacing: -0.5 }}>
          Pankaj<span style={{ color: "#a78bfa" }}>.</span>
        </a>
        <div style={{ display: "flex", gap: 32, listStyle: "none", alignItems: "center", flexWrap: "wrap" }}>
          {navLinks.map(l => (
            <a key={l.href} href={l.href} style={{ color: activeNav === l.href.slice(1) ? "#f0eeff" : "#8b84b0", textDecoration: "none", fontSize: 13, fontWeight: 500, letterSpacing: 0.3, transition: "color 0.2s", borderBottom: activeNav === l.href.slice(1) ? "2px solid #7c6aff" : "2px solid transparent", paddingBottom: 2 }}>{l.label}</a>
          ))}
          <button onClick={() => setPage("resume")} style={{ background: "linear-gradient(135deg,#7c6aff,#a78bfa)", color: "#fff", border: "none", padding: "8px 20px", borderRadius: 30, fontSize: 13, fontWeight: 600, cursor: "pointer", letterSpacing: 0.3 }}>Resume</button>
        </div>
      </nav>

      {/* HERO */}
      <section id="hero" className="hero-section" style={{ minHeight: "100vh", display: "flex", alignItems: "center", padding: "140px 60px 80px", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 820 }}>
          <div className="hero-animate" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(124,106,255,0.1)", border: "1px solid rgba(124,106,255,0.25)", borderRadius: 30, padding: "6px 16px", fontSize: 12, color: "#c4b5fd", marginBottom: 28, letterSpacing: 0.5, fontFamily: "'JetBrains Mono', monospace" }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#22d3a5", display: "inline-block", animation: "pulse 2s infinite", boxShadow: "0 0 8px #22d3a5" }} />
            Available for Internships · 2 Research Papers · 12 Google Cloud Badges
          </div>
          <h1 className="hero-animate-2" style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: "clamp(54px,9vw,96px)", fontWeight: 800, lineHeight: 0.92, letterSpacing: -4, marginBottom: 20 }}>
            <span style={{ display: "block", color: "#f0eeff" }}>Pankaj</span>
            <span style={{ display: "block", background: "linear-gradient(135deg,#b7ff4a,#69e7bd,#9c8cff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Bagul</span>
          </h1>
          <div className="hero-animate-3" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, marginBottom: 24, minHeight: 30, color: "#a78bfa" }}>
            <span style={{ color: "#8b84b0" }}>&gt;&nbsp;</span>
            <Typewriter texts={["Full Stack Developer", "ML Enthusiast", "Published Researcher", "DSA Problem Solver (Java)", "3rd Year @ VIT Pune"]} />
          </div>
          <p className="hero-animate-3" style={{ fontSize: 17, color: "#8b84b0", maxWidth: 580, lineHeight: 1.8, marginBottom: 44 }}>
            3rd-year B.Tech student at <strong style={{ color: "#c3bde8" }}>VIT Pune</strong> with <strong style={{ color: "#c3bde8" }}>2 published research papers</strong> and <strong style={{ color: "#c3bde8" }}>12 Google Cloud badges</strong>. I build full-stack apps and ML-powered tools — from mess management systems to AI fact checkers.
          </p>
          <div className="hero-animate-4" style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 56 }}>
            <a href="#projects" style={{ padding: "14px 32px", background: "#b7ff4a", color: "#0b0d0c", borderRadius: 50, fontSize: 14, fontWeight: 700, textDecoration: "none", transition: "all 0.25s", boxShadow: "0 8px 30px rgba(183,255,74,0.18)" }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "none"}>
              View Projects →
            </a>
            <button onClick={() => setPage("resume")} style={{ padding: "13px 30px", border: "1px solid rgba(255,255,255,0.12)", color: "#c3bde8", borderRadius: 50, fontSize: 14, fontWeight: 500, background: "transparent", cursor: "pointer", transition: "all 0.25s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#a78bfa"; e.currentTarget.style.color = "#a78bfa"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; e.currentTarget.style.color = "#c3bde8"; }}>
              📄 View Resume
            </button>
            <a href="https://github.com/pankajbagul01" target="_blank" rel="noreferrer" style={{ padding: "13px 30px", border: "1px solid rgba(255,255,255,0.12)", color: "#c3bde8", borderRadius: 50, fontSize: 14, fontWeight: 500, textDecoration: "none", transition: "all 0.25s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#a78bfa"; e.currentTarget.style.color = "#a78bfa"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; e.currentTarget.style.color = "#c3bde8"; }}>
              GitHub ↗
            </a>
          </div>

          {/* Quick stats */}
          <div className="hero-animate-4" style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
            {[
              { num: 6, suf: "+", label: "Projects Built" },
              { num: 80, suf: "+", label: "LeetCode Solved" },
              { num: 2, suf: "", label: "Research Papers" },
              { num: 12, suf: "", label: "Cloud Badges" },
            ].map(s => (
              <div key={s.label}>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 36, fontWeight: 800, color: "#a78bfa", lineHeight: 1 }}>
                  <Counter target={s.num} suffix={s.suf} />
                </div>
                <div style={{ fontSize: 12, color: "#8b84b0", marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating code snippet */}
        <div style={{ position: "absolute", right: 60, top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: 12, opacity: 0.6, animation: "float 6s ease-in-out infinite" }}>
          {["const pankaj = {", "  role: 'Dev + ML',", "  papers: 2,", "  cloud: '12 badges',", "  status: 'open for work'", "};"].map((line, i) => (
            <div key={i} style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 13, color: i === 0 || i === 5 ? "#a78bfa" : i === 2 || i === 3 || i === 4 ? "#22d3a5" : "#8b84b0", whiteSpace: "nowrap" }}>{line}</div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <div style={{ background: "rgba(15,15,26,0.7)", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <Section id="about" className="section-inner">
          <SectionLabel>Who I Am</SectionLabel>
          <SectionTitle>About <span style={{ color: "#a78bfa" }}>Me</span></SectionTitle>
          <div className="about-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "start" }}>
            <div>
              <p style={{ color: "#8b84b0", fontSize: 15, lineHeight: 1.9, marginBottom: 20 }}>
                Hey! I'm <strong style={{ color: "#f0eeff" }}>Pankaj Bagul</strong> — a 3rd-year B.Tech student pursuing <strong style={{ color: "#a78bfa" }}>Computer Science (AI & ML)</strong> at Vishwakarma Institute of Technology, Pune. I'm passionate about building things that actually work and solve real problems.
              </p>
              <p style={{ color: "#8b84b0", fontSize: 15, lineHeight: 1.9, marginBottom: 20 }}>
                My work spans <strong style={{ color: "#f0eeff" }}>full-stack development and machine learning</strong>. I've published <strong style={{ color: "#c3bde8" }}>2 research papers</strong> (SmartLearn AI Extension & SmartBin IoT), earned <strong style={{ color: "#c3bde8" }}>12 Google Cloud badges</strong>, and built projects from mess management systems to AI-powered fact checkers.
              </p>
              <p style={{ color: "#8b84b0", fontSize: 15, lineHeight: 1.9, marginBottom: 28 }}>
                Outside of building projects, I've solved <strong style={{ color: "#fbbf24" }}>80+ LeetCode problems in Java</strong> across major data-structure and algorithm topics, and continue sharpening my problem-solving fundamentals.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {["🏙 VIT Pune", "🤖 AI & ML Branch", "📚 2 Research Papers", "☁️ 12 Cloud Badges", "⚡ Full-Stack + ML", "🔭 Open to Internships"].map(chip => (
                  <span key={chip} style={{ padding: "6px 16px", border: "1px solid rgba(124,106,255,0.2)", borderRadius: 30, fontSize: 13, color: "#c3bde8", background: "rgba(124,106,255,0.06)" }}>{chip}</span>
                ))}
              </div>
            </div>
            <div>
              <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
                {[
                  { num: 6, suf: "+", label: "Projects\nCompleted", color: "#a78bfa" },
                  { num: 80, suf: "+", label: "LeetCode\nProblems", color: "#22d3a5" },
                  { num: 2, suf: "", label: "Research\nPapers", color: "#fbbf24" },
                  { num: 12, suf: "", label: "Google Cloud\nBadges", color: "#f87171" },
                ].map(s => (
                  <div key={s.label} style={{ background: "#0d0d1a", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "24px 20px" }}>
                    <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 42, fontWeight: 800, color: s.color, lineHeight: 1, marginBottom: 8 }}>
                      <Counter target={s.num} suffix={s.suf} />
                    </div>
                    <div style={{ fontSize: 12, color: "#8b84b0", whiteSpace: "pre-line", lineHeight: 1.5 }}>{s.label}</div>
                  </div>
                ))}
              </div>
              <div style={{ background: "#0d0d1a", border: "1px solid rgba(34,211,165,0.15)", borderRadius: 16, padding: "20px 24px" }}>
                <div style={{ fontSize: 12, color: "#22d3a5", fontWeight: 700, letterSpacing: 2, marginBottom: 12, textTransform: "uppercase" }}>Current Focus</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    "Building production-grade MERN + ML applications",
                    "Solving DSA problems daily in Java",
                    "Expanding Google Cloud & MLOps skills",
                    "Preparing for research publications",
                  ].map((item, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, fontSize: 13, color: "#c3bde8" }}>
                      <span style={{ color: "#22d3a5", marginTop: 2 }}>→</span>{item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Section>
      </div>

      {/* SKILLS */}
      <Section id="skills" className="section-inner">
        <SectionLabel>My Toolkit</SectionLabel>
        <SectionTitle>Skills & <span style={{ color: "#a78bfa" }}>Technologies</span></SectionTitle>
        <div className="technology-grid">
          {technologyCategories.map((category, categoryIndex) => (
            <article className={`technology-category technology-category-${categoryIndex + 1}`} key={category.title} style={{ "--category-accent": category.accent }}>
              <header>
                <span>{category.eyebrow}</span>
                <h3>{category.title}</h3>
              </header>
              <div className="technology-chips">
                {category.items.map((item) => <SkillBadge key={item} name={item} accent={category.accent} />)}
              </div>
            </article>
          ))}
        </div>

        <div className="capability-heading">
          <SectionLabel>Applied practice</SectionLabel>
          <h3>How I use the stack</h3>
        </div>
        <div className="capability-grid">
          {capabilities.map((capability, index) => (
            <CapabilityCard key={capability.title} index={index + 1} {...capability} />
          ))}
        </div>
      </Section>

      {/* PROJECTS */}
      <div style={{ background: "rgba(15,15,26,0.7)", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <Section id="projects" className="section-inner">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 52, flexWrap: "wrap", gap: 16 }}>
            <div>
              <SectionLabel>What I've Built</SectionLabel>
              <SectionTitle style={{ marginBottom: 0 }}>Featured <span style={{ color: "#a78bfa" }}>Projects</span></SectionTitle>
            </div>
            <a href="https://github.com/pankajbagul01" target="_blank" rel="noreferrer" style={{ fontSize: 13, color: "#8b84b0", textDecoration: "none", border: "1px solid rgba(255,255,255,0.1)", padding: "10px 20px", borderRadius: 30 }}>All on GitHub ↗</a>
          </div>
          <div className="projects-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(340px,1fr))", gap: 24 }}>
            {[...projects].sort((a, b) => (a.title === "QueryMind" ? -1 : b.title === "QueryMind" ? 1 : 0)).map(p => <ProjectCard key={p.title} {...p} />)}
          </div>
        </Section>
      </div>

      {/* RESEARCH PUBLICATIONS SECTION */}
      <Section id="publications" className="section-inner">
        <SectionLabel>Research & Publications</SectionLabel>
        <SectionTitle>Published <span style={{ color: "#a78bfa" }}>Papers</span></SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(400px,1fr))", gap: 24 }}>
          {researchPapers.map((paper, idx) => (
            <ResearchCard key={idx} {...paper} />
          ))}
        </div>
        <div style={{ marginTop: 32, textAlign: "center" }}>
          <a href="https://scholar.google.com/" target="_blank" rel="noreferrer" style={{ fontSize: 13, color: "#8b84b0", textDecoration: "none", border: "1px solid rgba(255,255,255,0.1)", padding: "10px 20px", borderRadius: 30, display: "inline-flex", alignItems: "center", gap: 8 }}>
            📚 View all publications on Google Scholar ↗
          </a>
        </div>
      </Section>

      {/* DSA */}
      <div style={{ background: "rgba(15,15,26,0.7)", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <Section id="dsa" className="section-inner">
          <SectionLabel>Problem Solving</SectionLabel>
          <SectionTitle>DSA & <span style={{ color: "#a78bfa" }}>LeetCode</span></SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>
            <LeetCodeWidget />
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ background: "#0d0d1a", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 24 }}>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 16, fontWeight: 700, color: "#f0eeff", marginBottom: 16 }}>Topics I've Mastered</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {["Arrays", "Strings", "Linked Lists", "Stacks", "Queues", "Hash Tables / Maps", "Binary Trees", "BSTs", "AVL Trees", "Red-Black Trees", "Heaps / Priority Queues", "Graphs", "Tries", "Recursion", "Sorting", "Binary Search", "Two Pointers", "Sliding Window"].map(t => (
                    <span key={t} style={{ padding: "5px 12px", background: "rgba(124,106,255,0.07)", border: "1px solid rgba(124,106,255,0.15)", borderRadius: 20, fontSize: 12, color: "#c3bde8" }}>{t}</span>
                  ))}
                </div>
              </div>
              <div style={{ background: "#0d0d1a", border: "1px solid rgba(251,191,36,0.15)", borderRadius: 16, padding: 24 }}>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 16, fontWeight: 700, color: "#f0eeff", marginBottom: 12 }}>Why Java for DSA?</div>
                <p style={{ color: "#8b84b0", fontSize: 13, lineHeight: 1.8 }}>
                  Java's strong typing and OOP fundamentals make it excellent for DSA practice. From ArrayList to HashMap, PriorityQueue to TreeMap — Java's rich Collections framework aligns perfectly with algorithmic thinking. It also prepares me for enterprise-level backend development.
                </p>
              </div>
              <div style={{ background: "linear-gradient(135deg,rgba(34,211,165,0.06),rgba(124,106,255,0.06))", border: "1px solid rgba(34,211,165,0.15)", borderRadius: 16, padding: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <span style={{ fontSize: 24 }}>🎯</span>
                  <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 16, fontWeight: 700, color: "#22d3a5" }}>Current Goal</div>
                </div>
                <p style={{ color: "#8b84b0", fontSize: 13, lineHeight: 1.8 }}>
                  Reaching <strong style={{ color: "#f0eeff" }}>100+ problems solved</strong> by end of semester, covering all major data structures and moving into Graphs and Dynamic Programming. Consistent daily practice is the key.
                </p>
              </div>
            </div>
          </div>
        </Section>
      </div>

      {/* EDUCATION */}
      <Section id="education" className="section-inner">
        <SectionLabel>Where I'm Learning</SectionLabel>
        <SectionTitle>Education</SectionTitle>
        <div style={{ background: "#0d0d1a", border: "1px solid rgba(124,106,255,0.2)", borderRadius: 20, padding: "36px 40px", display: "flex", gap: 28, alignItems: "flex-start", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, right: 0, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle,rgba(124,106,255,0.12),transparent)", filter: "blur(50px)" }} />
          <div style={{ width: 56, height: 56, background: "linear-gradient(135deg,#7c6aff,#a78bfa)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0 }}>🎓</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 22, fontWeight: 800, color: "#f0eeff", marginBottom: 6 }}>B.Tech — Computer Science Engineering (AI &amp; ML)</div>
            <div style={{ fontSize: 16, color: "#a78bfa", marginBottom: 12, fontWeight: 500 }}>Vishwakarma Institute of Technology, Pune</div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
              <span style={{ fontSize: 13, color: "#8b84b0" }}>📅 2024 – 2028</span>
              <span style={{ fontSize: 13, color: "#8b84b0" }}>📚 3rd Year</span>
              <span style={{ fontSize: 13, color: "#8b84b0" }}>📊 CGPA: 8.21/10</span>
              <span style={{ padding: "3px 12px", background: "rgba(34,211,165,0.1)", border: "1px solid rgba(34,211,165,0.25)", borderRadius: 20, fontSize: 12, color: "#22d3a5", fontWeight: 600 }}>Active</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 8 }}>
              {["Data Structures & Algorithms", "Object-Oriented Programming", "Database Management Systems", "Web Technologies", "Machine Learning", "Deep Learning Fundamentals"].map(c => (
                <div key={c} style={{ display: "flex", gap: 8, fontSize: 13, color: "#c3bde8" }}>
                  <span style={{ color: "#7c6aff" }}>▸</span>{c}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* CONTACT */}
      <Section id="contact" className="section-inner">
        <div style={{ textAlign: "center", maxWidth: 600, margin: "0 auto" }}>
          <SectionLabel>Let's Connect</SectionLabel>
          <SectionTitle>Got an <span style={{ color: "#a78bfa" }}>Opportunity?</span></SectionTitle>
          <p style={{ color: "#8b84b0", fontSize: 16, lineHeight: 1.8, marginBottom: 40 }}>
            I'm actively looking for <strong style={{ color: "#c3bde8" }}>internship opportunities</strong>. Whether it's full-stack development, ML engineering, or research collaboration — I'm always open!
          </p>
          <a href="mailto:contact.with.pankaj01@gmail.com" style={{ display: "inline-block", fontFamily: "'Space Grotesk',sans-serif", fontSize: 22, fontWeight: 700, color: "#a78bfa", textDecoration: "none", border: "1px solid rgba(124,106,255,0.3)", padding: "16px 36px", borderRadius: 60, marginBottom: 40, transition: "all 0.25s", background: "rgba(124,106,255,0.05)" }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(124,106,255,0.12)"; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 0 40px rgba(124,106,255,0.2)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(124,106,255,0.05)"; e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
            contact.with.pankaj01@gmail.com
          </a>
          <div style={{ display: "flex", justifyContent: "center", gap: 16 }}>
            {[
              { href: "https://github.com/pankajbagul01", label: "GitHub", icon: <svg viewBox="0 0 24 24" fill="currentColor" width={18} height={18}><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" /></svg> },
              { href: "https://www.linkedin.com/in/pankajbagul01/", label: "LinkedIn", icon: <svg viewBox="0 0 24 24" fill="currentColor" width={18} height={18}><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg> },
              { href: "https://www.instagram.com/pankajbagul01", label: "Instagram", icon: <svg viewBox="0 0 24 24" fill="currentColor" width={18} height={18}><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" /></svg> },
            ].map(s => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" title={s.label}
                style={{ width: 46, height: 46, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#8b84b0", textDecoration: "none", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#a78bfa"; e.currentTarget.style.color = "#a78bfa"; e.currentTarget.style.background = "rgba(124,106,255,0.08)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#8b84b0"; e.currentTarget.style.background = "transparent"; }}>
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </Section>

      <Terminal technologyCategories={technologyCategories} projects={projects} />

      {/* FOOTER */}
      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "28px 60px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, position: "relative", zIndex: 1 }}>
        <span style={{ color: "#8b84b0", fontSize: 13 }}>© 2025 Pankaj Bagul — Built with React & passion 🚀</span>
        <span style={{ color: "#a78bfa", fontSize: 13, fontFamily: "'JetBrains Mono',monospace" }}>2 Research Papers · 12 Cloud Badges · VIT Pune</span>
      </footer>
    </div>
  );
}