import { useEffect, useRef, useState } from "react";
import { projects } from "./data/projects";

const GITHUB = "https://github.com/pankajbagul01";
const LINKEDIN = "https://www.linkedin.com/in/pankajbagul01/";
const EMAIL = "contact.with.pankaj01@gmail.com";
const RESUME = "https://drive.google.com/file/d/1I2sjIKs3IXjrMwwqNmpRfXiyX4a7BNz2/view";

const NAV = [
  ["about", "About"], ["skills", "Skills"], ["projects", "Projects"],
  ["engineering", "Architecture"], ["publications", "Research"], ["dsa", "DSA"],
  ["education", "Education"], ["contact", "Contact"],
];

function Icon({ name, size = 18 }) {
  const paths = {
    arrow: "M5 19 19 5m-8 0h8v8",
    download: "M12 3v12m0 0 5-5m-5 5-5-5M5 21h14",
    github: "M12 .7a11.3 11.3 0 0 0-3.57 22c.57.1.78-.24.78-.54v-2.1c-3.18.69-3.85-1.35-3.85-1.35-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.74 2.67 1.24 3.32.95.1-.74.4-1.24.72-1.52-2.54-.29-5.21-1.27-5.21-5.66 0-1.25.44-2.27 1.17-3.07-.12-.29-.51-1.45.11-3.03 0 0 .96-.31 3.13 1.17A10.9 10.9 0 0 1 12 5.77c.97 0 1.93.13 2.84.38 2.17-1.48 3.12-1.17 3.12-1.17.62 1.58.23 2.74.11 3.03.73.8 1.17 1.82 1.17 3.07 0 4.4-2.68 5.37-5.23 5.65.41.35.78 1.05.78 2.12v3.14c0 .3.21.65.79.54A11.3 11.3 0 0 0 12 .7Z",
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={name === "github" ? "currentColor" : "none"} stroke="currentColor" strokeWidth={name === "github" ? 0 : 1.8} aria-hidden="true"><path d={paths[name]} /></svg>;
}

function SectionTitle({ eyebrow, title, accent }) {
  return <header className="section-heading"><p>{eyebrow}</p><h2>{title} {accent && <span>{accent}</span>}</h2></header>;
}

function Navbar({ active, scrolled, mobileOpen, setMobileOpen, navigate }) {
  return (
    <nav className={`navbar ${scrolled ? "scrolled" : ""}`} aria-label="Primary navigation">
      <button className="brand" onClick={() => navigate("hero")} aria-label="Back to top">Pankaj<span>.</span></button>
      <button className="nav-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-label="Toggle navigation"><span /><span /></button>
      <div className={`nav-links ${mobileOpen ? "open" : ""}`}>
        {NAV.map(([id, label]) => <button key={id} className={active === id ? "active" : ""} onClick={() => navigate(id)}>{label}</button>)}
        <button className="nav-resume" onClick={() => navigate("resume")}>Resume</button>
      </div>
    </nav>
  );
}

function Architecture({ steps, compact = false }) {
  return (
    <div className={`architecture ${compact ? "compact" : ""}`} aria-label="Project architecture">
      {steps.map((step, index) => <div className="architecture-step-wrap" key={step}><div className="architecture-step"><span>{String(index + 1).padStart(2, "0")}</span>{step}</div>{index < steps.length - 1 && <div className="architecture-arrow">↓</div>}</div>)}
    </div>
  );
}

function ProjectCard({ project, openCaseStudy }) {
  return (
    <article className="project-card" id={`project-${project.slug}`}>
      <div className="project-preview">
        <div className="preview-chrome"><span /><span /><span /></div>
        <div className="preview-grid">
          <div className="preview-sidebar"><strong>{project.title[0]}</strong><i /><i /><i /></div>
          <div className="preview-main"><span>Repository preview</span><h3>{project.title}</h3><div className="preview-lines"><i /><i /><i /></div><div className="preview-results">{project.features.slice(0, 3).map((feature) => <b key={feature}>{feature}</b>)}</div></div>
        </div>
      </div>
      <div className="project-content">
        <p className="project-category">{project.category}</p>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="tag-list">{project.stack.slice(0, 7).map((tag) => <span key={tag}>{tag}</span>)}</div>
        <div className="project-actions">
          <a href={project.github} target="_blank" rel="noreferrer"><Icon name="github" /> GitHub</a>
          {project.live && <a href={project.live} target="_blank" rel="noreferrer"><Icon name="arrow" /> Live demo</a>}
          <button onClick={() => openCaseStudy(project.slug)}>Case study</button>
        </div>
      </div>
    </article>
  );
}

function Terminal() {
  const [value, setValue] = useState("");
  const [history, setHistory] = useState([{ type: "output", text: "Pankaj's portfolio shell. Type 'help' to begin." }]);
  const inputRef = useRef(null);
  const run = (command) => {
    const clean = command.trim().toLowerCase();
    if (!clean) return;
    if (clean === "clear") { setHistory([]); return; }
    const responses = {
      help: "Available: help, about, projects, skills, research, github, contact, resume, clear",
      about: "Pankaj Bagul — Computer Science (AI & ML) student at VIT Pune.",
      projects: "QueryMind · DawaSafe · TruthLens · Movie Recommendation",
      skills: "Python, Java, JavaScript, TypeScript, React, FastAPI, Flask, SQL, ML/NLP",
      research: "SmartLearn AI Extension · SmartBin Using IoT",
      github: "github.com/pankajbagul01",
      contact: EMAIL,
      resume: "Opening the resume page.",
    };
    setHistory((items) => [...items, { type: "command", text: command }, { type: "output", text: responses[clean] || `Command not found: ${clean}. Type 'help'.` }]);
    if (clean === "resume") {
      window.history.pushState({}, "", "#resume");
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };
  return (
    <div className="terminal" onClick={() => inputRef.current?.focus()}>
      <div className="terminal-bar"><span /><span /><span /><strong>portfolio — bash</strong></div>
      <div className="terminal-body" role="log" aria-live="polite">{history.map((item, index) => <div className={item.type} key={index}>{item.type === "command" && <b>$ </b>}{item.text}</div>)}</div>
      <form onSubmit={(event) => { event.preventDefault(); run(value); setValue(""); }}>
        <label htmlFor="terminal-command">$</label><input ref={inputRef} id="terminal-command" value={value} onChange={(event) => setValue(event.target.value)} autoComplete="off" spellCheck="false" />
      </form>
    </div>
  );
}

function GitHubActivity() {
  const [repos, setRepos] = useState(() => {
    try { return JSON.parse(localStorage.getItem("github-repos-v1")) || []; } catch { return []; }
  });
  const [status, setStatus] = useState(() => {
    try { return JSON.parse(localStorage.getItem("github-repos-v1")) ? "ready" : "loading"; } catch { return "loading"; }
  });
  useEffect(() => {
    fetch("https://api.github.com/users/pankajbagul01/repos?per_page=100&sort=updated")
      .then((response) => { if (!response.ok) throw new Error("GitHub API unavailable"); return response.json(); })
      .then((data) => {
        const publicRepos = data.filter((repo) => !repo.fork).sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
        setRepos(publicRepos); localStorage.setItem("github-repos-v1", JSON.stringify(publicRepos)); setStatus("ready");
      })
      .catch(() => setStatus((current) => current === "ready" ? "ready" : "error"));
  }, []);
  const languageCounts = repos.reduce((acc, repo) => { if (repo.language) acc[repo.language] = (acc[repo.language] || 0) + 1; return acc; }, {});
  const languages = Object.entries(languageCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return (
    <section id="github" className="section">
      <SectionTitle eyebrow="Open source profile" title="GitHub" accent="activity" />
      <div className="github-layout">
        <div className="github-summary">
          <a href={GITHUB} target="_blank" rel="noreferrer" className="github-profile-link"><span className="github-avatar">PB</span><span><strong>@pankajbagul01</strong><small>Public repositories</small></span><Icon name="arrow" /></a>
          {status === "loading" && <p className="muted">Loading recent repositories…</p>}
          {status === "error" && <p className="github-fallback">Live activity is unavailable. Visit GitHub for repository updates.</p>}
          {languages.length > 0 && <div className="language-list">{languages.map(([language, count]) => <div key={language}><span>{language}</span><strong>{count} repos</strong></div>)}</div>}
        </div>
        <div className="recent-repos">{repos.slice(0, 5).map((repo) => <a className="repo-row" href={repo.html_url} target="_blank" rel="noreferrer" key={repo.id || repo.name}><span>{repo.name}</span><small>{repo.language || "Repository"} · Updated {new Date(repo.pushed_at).toLocaleDateString()}</small><Icon name="arrow" /></a>)}{repos.length === 0 && status !== "loading" && <a className="repo-row" href={GITHUB} target="_blank" rel="noreferrer"><span>GitHub profile</span><small>View repositories and commits</small><Icon name="arrow" /></a>}</div>
      </div>
    </section>
  );
}

function CaseStudy({ project, onBack }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const c = project.caseStudy;
  return (
    <main className="case-study">
      <div className="case-hero"><button className="back-button" onClick={onBack}>← Back to portfolio</button><p>{project.category}</p><h1>{project.title}</h1><p>{project.description}</p><div className="project-actions"><a href={project.github} target="_blank" rel="noreferrer"><Icon name="github" /> Repository</a>{project.live && <a href={project.live} target="_blank" rel="noreferrer"><Icon name="arrow" /> Live demo</a>}</div></div>
      <div className="case-grid">
        <aside><h2>Project stack</h2><div className="tag-list">{project.stack.map((tag) => <span key={tag}>{tag}</span>)}</div></aside>
        <article>
          <section><h2>Overview</h2><p>{c.overview}</p></section>
          <section><h2>Problem statement</h2><p>{project.problem}</p></section>
          <section><h2>Goals</h2><ul>{c.goals.map((goal) => <li key={goal}>{goal}</li>)}</ul></section>
          <section><h2>Technical architecture</h2><Architecture steps={project.architecture} /></section>
          <section><h2>Development workflow</h2><p>{c.workflow}</p></section>
          <section><h2>Implementation details</h2><p>{c.implementation}</p></section>
          <section><h2>Challenge and solution</h2><p><strong>Challenge:</strong> {c.challenges}</p><p><strong>Solution:</strong> {c.solutions}</p></section>
          <section><h2>Testing and evaluation</h2><p>{c.evaluation}</p></section>
          <section><h2>Results and limitations</h2><p>{c.limitations}</p></section>
        </article>
      </div>
    </main>
  );
}

function ResumePage({ onBack }) {
  return <main className="resume-page"><button className="back-button" onClick={onBack}>← Back to portfolio</button><div className="resume-shell"><iframe src="https://drive.google.com/file/d/1I2sjIKs3IXjrMwwqNmpRfXiyX4a7BNz2/preview" title="Pankaj Bagul resume" /></div><a className="button button-primary" href={RESUME} target="_blank" rel="noreferrer"><Icon name="download" /> Open resume</a></main>;
}

function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState("");
  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) || !form.subject.trim() || form.message.trim().length < 10) { setStatus("Please complete all fields and enter a valid email."); return; }
    const body = encodeURIComponent(`From: ${form.name} <${form.email}>\n\n${form.message}`);
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(form.subject)}&body=${body}`;
    setStatus("Your email application has been opened. Send the draft to complete your message.");
  };
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  return <form className="contact-form" onSubmit={submit} noValidate><div className="form-row"><label>Name<input name="name" value={form.name} onChange={update} required /></label><label>Email<input type="email" name="email" value={form.email} onChange={update} required /></label></div><label>Subject<input name="subject" value={form.subject} onChange={update} required /></label><label>Message<textarea name="message" rows="5" value={form.message} onChange={update} required /></label><button className="button button-primary" type="submit">Prepare email <Icon name="arrow" /></button>{status && <p className="form-status" role="status">{status}</p>}<small>This form opens your email application; it does not claim to send through a backend.</small></form>;
}

export default function Portfolio() {
  const [active, setActive] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [route, setRoute] = useState(window.location.hash);

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    const onPop = () => setRoute(window.location.hash);
    const onScroll = () => setScrolled(window.scrollY > 32);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: "-20% 0px -65%", threshold: [0.05, 0.25] });
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onPop);
    window.addEventListener("scroll", onScroll, { passive: true });
    NAV.forEach(([id]) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => { window.removeEventListener("hashchange", onHash); window.removeEventListener("popstate", onPop); window.removeEventListener("scroll", onScroll); observer.disconnect(); };
  }, []);

  const navigate = (id) => {
    setMobileOpen(false);
    if (id === "resume") {
      window.history.pushState({}, "", "#resume");
      setRoute("#resume");
      return;
    }
    window.history.pushState({}, "", window.location.pathname);
    setRoute("");
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }));
  };
  const openCaseStudy = (slug) => {
    window.history.pushState({}, "", `#project/${slug}`);
    setRoute(`#project/${slug}`);
  };
  const slug = route.startsWith("#project/") ? route.replace("#project/", "") : null;
  const routeProject = projects.find((project) => project.slug === slug);
  if (route === "#resume") return <ResumePage onBack={() => { window.history.pushState({}, "", window.location.pathname); setRoute(""); window.scrollTo(0, 0); }} />;
  if (routeProject) return <CaseStudy project={routeProject} onBack={() => { window.history.pushState({}, "", "#projects"); setRoute("#projects"); requestAnimationFrame(() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })); }} />;

  const technologyCategories = [
    ["Programming", ["Python", "JavaScript", "TypeScript", "Java"]],
    ["AI & Machine Learning", ["Scikit-learn", "LightGBM", "NumPy", "Pandas", "NLTK", "Sentence Transformers", "FAISS", "Gemini API", "NLP", "RAG", "OCR", "Cosine Similarity"]],
    ["Backend & Databases", ["FastAPI", "Flask", "REST APIs", "SQLite", "SQLAlchemy", "MySQL", "JSON", "Node.js", "Express.js"]],
    ["Frontend & Development", ["React", "HTML5", "CSS3", "Tailwind CSS", "Vite", "Streamlit", "Git", "GitHub", "Pytest"]],
  ];
  const capabilities = [
    ["AI Application Development", "RAG pipelines, provider integration, and citation-aware document workflows.", "QueryMind"],
    ["Machine Learning & NLP", "Similarity analysis, text classification, feature engineering, and explainable models.", "DawaSafe · TruthLens"],
    ["Data Structures & Algorithms", "Java practice across arrays, trees, graphs, heaps, tries, and search problems.", "LeetCode"],
    ["Backend Engineering", "REST APIs, persistent models, and application data flows.", "MessMate · QueryMind"],
    ["Full-Stack Development", "Responsive interfaces connected to APIs and databases.", "MessMate · QueryMind"],
    ["Data Processing & Analysis", "Tabular preprocessing, text features, and model evaluation.", "DawaSafe · Movie Recommender"],
  ];
  const papers = [
    { title: "SmartLearn AI Extension — Intelligent Quiz Generator via YouTube Interaction Tracking", status: "Published", publication: "SSRN", date: "April 2026", link: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6503701", abstract: "A browser extension study that tracks viewing micro-interactions to identify confusion zones and generate personalized quizzes with Gemini AI.", methodology: "Interaction tracking, heatmap analysis, quiz generation, and a 30-student pilot." },
    { title: "SmartBin Using IoT — Sensor-Based Urban Waste Collection Optimization", status: "Published", publication: "IJIRT", date: "September 2025", link: "https://ijirt.org/publishedpaper/IJIRT184529_PAPER.pdf", abstract: "An IoT-enabled smart waste monitoring concept using sensor-based fill detection and proposed route optimization.", methodology: "Sensor-based monitoring and route-optimization proposal." },
  ];

  return (
    <div className="app-shell">
      <Navbar active={active} scrolled={scrolled} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} navigate={navigate} />
      <main>
        <section id="hero" className="hero">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="status-line"><span /> Open to internships and engineering opportunities</div>
              <p className="hero-kicker">PANKAJ BAGUL / SOFTWARE ENGINEER</p>
              <h1>Building intelligent software that solves <span>real problems.</span></h1>
              <p className="hero-subline">AI. Engineering. Algorithms.</p>
              <p className="hero-description">I build AI-powered applications, machine learning systems, and full-stack products, combining practical engineering with algorithmic thinking.</p>
              <div className="hero-actions"><button className="button button-primary" onClick={() => navigate("projects")}>Explore projects <Icon name="arrow" /></button><button className="button button-secondary" onClick={() => navigate("resume")}><Icon name="download" /> Download resume</button></div>
              <div className="hero-links"><a href={GITHUB} target="_blank" rel="noreferrer"><Icon name="github" /> GitHub</a><a href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn <Icon name="arrow" /></a></div>
            </div>
            <Terminal />
          </div>
        </section>

        <section id="about" className="section about-section">
          <SectionTitle eyebrow="Profile" title="Engineering with" accent="intent" />
          <div className="about-grid"><div className="about-copy"><p>I am a Computer Science (AI & ML) undergraduate at Vishwakarma Institute of Technology, Pune. I enjoy turning well-defined problems into dependable software—from retrieval pipelines and machine-learning systems to complete web applications.</p><p>My engineering approach starts with the problem, then pairs a simple architecture with measurable implementation choices. I am especially interested in AI applications, NLP, backend systems, and algorithmic problem solving.</p></div><dl className="profile-facts"><div><dt>Education</dt><dd>B.Tech, Computer Science Engineering (AI & ML)</dd></div><div><dt>Institution</dt><dd>Vishwakarma Institute of Technology, Pune</dd></div><div><dt>Academic status</dt><dd>2024–2028 · Active</dd></div><div><dt>Current focus</dt><dd>AI applications · NLP · Backend engineering · DSA</dd></div></dl></div>
        </section>

        <section id="skills" className="section">
          <SectionTitle eyebrow="Technologies" title="Skills organized by" accent="practice" />
          <div className="skills-grid">{technologyCategories.map(([title, items], index) => <article className="skill-category" key={title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><div className="skill-tags">{items.map((item) => <b key={item}>{item}</b>)}</div></article>)}</div>
          <div className="capability-header"><p>Capabilities</p><span>Connected to implementation work</span></div>
          <div className="capability-grid">{capabilities.map(([title, description, used], index) => <article key={title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{description}</p><small>{used}</small></article>)}</div>
        </section>

        <section id="projects" className="section projects-section">
          <div className="section-heading-row"><SectionTitle eyebrow="Selected work" title="Featured" accent="projects" /><a href={GITHUB} target="_blank" rel="noreferrer">All repositories <Icon name="arrow" /></a></div>
          <div className="projects-grid">{projects.map((project) => <ProjectCard project={project} openCaseStudy={openCaseStudy} key={project.slug} />)}</div>
          <div className="more-projects"><h3>Other projects</h3>{[["MessMate", "MERN · meal booking and administration", "https://github.com/pankajbagul01/MessMate"],["GoalPulse", "Python · ML productivity tracking", "https://github.com/pankajbagul01/GoalPulse"],["SmartLearn Extension", "JavaScript · Gemini-powered learning", "https://github.com/pankajbagul01/SmartLearn-Extension"],["CivicPulse", "Python · civic-service data application", "https://github.com/pankajbagul01/CivicPulse"]].map(([title, detail, link]) => <a href={link} target="_blank" rel="noreferrer" key={title}><span>{title}</span><small>{detail}</small><Icon name="arrow" /></a>)}</div>
        </section>

        <section id="engineering" className="section">
          <SectionTitle eyebrow="How the systems work" title="Project" accent="architecture" />
          <div className="architecture-grid">{projects.slice(0, 3).map((project) => <article key={project.slug}><div className="architecture-card-heading"><div><span>{project.category}</span><h3>{project.title}</h3></div><button onClick={() => openCaseStudy(project.slug)}>Case study <Icon name="arrow" /></button></div><Architecture steps={project.architecture} compact /></article>)}</div>
        </section>

        <GitHubActivity />

        <section id="publications" className="section research-section">
          <SectionTitle eyebrow="Research" title="Selected" accent="publications" />
          <div className="research-grid">{papers.map((paper) => <article className="research-card" key={paper.title}><div><span>{paper.status}</span><time>{paper.date}</time></div><h3>{paper.title}</h3><p><strong>Abstract</strong>{paper.abstract}</p><p><strong>Methodology</strong>{paper.methodology}</p><footer><span>{paper.publication}</span><a href={paper.link} target="_blank" rel="noreferrer">Official paper <Icon name="arrow" /></a></footer></article>)}</div>
        </section>

        <section id="dsa" className="section dsa-section">
          <SectionTitle eyebrow="Problem solving" title="DSA &" accent="coding" />
          <div className="dsa-layout"><div className="dsa-profile"><span>LeetCode profile</span><h3>Java</h3><p>Topics practiced include arrays, strings, linked lists, stacks, queues, hash maps, binary trees, heaps, graphs, tries, recursion, sorting, and binary search.</p><a className="button button-secondary" href="https://leetcode.com/pankajbagul/" target="_blank" rel="noreferrer">Open LeetCode profile <Icon name="arrow" /></a></div><div className="topic-grid">{["Arrays", "Strings", "Linked Lists", "Stacks", "Queues", "Hash Maps", "Binary Trees", "BST", "Heaps", "Graphs", "Tries", "Recursion", "Sorting", "Binary Search"].map((topic) => <span key={topic}>{topic}</span>)}</div></div>
        </section>

        <section id="education" className="section">
          <SectionTitle eyebrow="Education" title="Academic" accent="foundation" />
          <div className="education-grid"><article className="education-card"><span>2024 — 2028</span><h3>B.Tech — Computer Science Engineering (AI & ML)</h3><p>Vishwakarma Institute of Technology, Pune</p><dl><div><dt>Status</dt><dd>Active</dd></div><div><dt>Qualification</dt><dd>Bachelor of Technology</dd></div><div><dt>CGPA</dt><dd>8.21 / 10</dd></div></dl></article><article className="coursework-card"><h3>Relevant coursework</h3><div>{["Data Structures & Algorithms", "Object-Oriented Programming", "Database Management Systems", "Web Technologies", "Machine Learning", "Deep Learning Fundamentals"].map((course) => <span key={course}>{course}</span>)}</div></article></div>
        </section>

        <section id="contact" className="section contact-section">
          <SectionTitle eyebrow="Get in touch" title="Let’s build" accent="something useful" />
          <div className="contact-grid"><div className="contact-copy"><p>I am open to internship opportunities and technical projects in software engineering, AI/ML, Python, and full-stack development.</p><a href={`mailto:${EMAIL}`}>{EMAIL}</a><div className="contact-links"><a href={GITHUB} target="_blank" rel="noreferrer">GitHub <Icon name="arrow" /></a><a href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn <Icon name="arrow" /></a><button onClick={() => navigate("resume")}>Resume <Icon name="download" /></button></div></div><ContactForm /></div>
        </section>
      </main>
      <footer><p>© {new Date().getFullYear()} Pankaj Bagul</p><p>Built with React + Vite</p></footer>
    </div>
  );
}
