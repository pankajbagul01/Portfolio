import { useEffect, useRef, useState } from "react";
import "./Terminal.css";

const commandDescriptions = [
  ["help", "Show available commands"],
  ["about", "A short introduction"],
  ["skills", "List portfolio technologies"],
  ["projects", "List projects and repository links"],
  ["github", "Show the GitHub profile"],
  ["contact", "Show contact information"],
  ["resume", "Open the resume"],
  ["clear", "Clear terminal output"],
  ["whoami", "Show the portfolio owner and role"],
  ["education", "Show education information"],
];

const githubUrl = "https://github.com/pankajbagul01";
const contactEmail = "contact.with.pankaj01@gmail.com";

function getCommandOutput(command, technologyCategories, projects) {
  switch (command) {
    case "help":
      return commandDescriptions
        .map(([name, description]) => `${name.padEnd(10)} ${description}`)
        .join("\n");
    case "about":
      return "I'm a 3rd-year B.Tech student at VIT Pune building full-stack applications and ML-powered tools. I've published 2 research papers and earned 12 Google Cloud badges.";
    case "skills":
      return [...new Set(technologyCategories.flatMap((category) => category.items))].join(" · ");
    case "projects":
      return projects
        .map(({ title, links }) => `${title} — ${links?.github || "No repository link available"}`)
        .join("\n");
    case "github":
      return githubUrl;
    case "contact":
      return `Email: ${contactEmail}`;
    case "resume":
      return "Opening the resume in a new tab.";
    case "whoami":
      return "Pankaj Bagul — Full Stack Developer, ML Enthusiast, Published Researcher.";
    case "education":
      return "B.Tech — Computer Science Engineering (AI & ML)\nVishwakarma Institute of Technology, Pune\n2024–2028 · CGPA: 8.21/10";
    default:
      return "Command not found. Type 'help' to see available commands.";
  }
}

export default function Terminal({ technologyCategories, projects }) {
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState([]);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [historyDraft, setHistoryDraft] = useState("");
  const [showWelcome, setShowWelcome] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const terminalRef = useRef(null);
  const outputRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const terminal = terminalRef.current;
    if (!terminal) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });

    observer.observe(terminal);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const output = outputRef.current;
    if (output) output.scrollTop = output.scrollHeight;
  }, [entries]);

  function submitCommand(event) {
    event.preventDefault();
    const command = input.trim().toLowerCase();
    if (!command) return;

    setHistory((previous) => [...previous, command]);
    setHistoryIndex(-1);
    setHistoryDraft("");
    setInput("");

    if (command === "clear") {
      setShowWelcome(false);
      setEntries([]);
      return;
    }

    const output = getCommandOutput(command, technologyCategories, projects);
    setEntries((previous) => [...previous, { command, output }]);

    if (command === "resume") {
      window.open(
        "https://drive.google.com/file/d/1I2sjIKs3IXjrMwwqNmpRfXiyX4a7BNz2/view",
        "_blank",
        "noopener,noreferrer",
      );
    }
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (history.length === 0) return;
      if (historyIndex === -1) setHistoryDraft(input);
      const nextIndex = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex]);
    } else if (event.key === "ArrowDown" && historyIndex !== -1) {
      event.preventDefault();
      const nextIndex = historyIndex + 1;
      if (nextIndex >= history.length) {
        setHistoryIndex(-1);
        setInput(historyDraft);
      } else {
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
    }
  }

  function clearOutput() {
    setShowWelcome(false);
    setEntries([]);
    inputRef.current?.focus();
  }

  return (
    <section className="developer-terminal-section" aria-label="Interactive developer terminal">
      <div
        ref={terminalRef}
        className={`developer-terminal${isVisible ? " developer-terminal--visible" : ""}`}
      >
        <header className="developer-terminal__header">
          <div className="developer-terminal__window">
            <span className="developer-terminal__dot developer-terminal__dot--close" />
            <span className="developer-terminal__dot developer-terminal__dot--minimize" />
            <span className="developer-terminal__dot developer-terminal__dot--maximize" />
          </div>
          <span className="developer-terminal__title">chetan@portfolio:~</span>
          <button className="developer-terminal__clear" type="button" onClick={clearOutput}>
            Clear
          </button>
        </header>

        <div className="developer-terminal__body">
          <div className="developer-terminal__output" ref={outputRef} role="log" aria-live="polite">
            {showWelcome && (
              <p className="developer-terminal__welcome">
                Interactive portfolio terminal. Type <code>help</code> to see available commands.
              </p>
            )}
            {entries.map((entry, index) => (
              <div className="developer-terminal__entry" key={`${entry.command}-${index}`}>
                <div className="developer-terminal__command">
                  <span aria-hidden="true">$</span> {entry.command}
                </div>
                <pre className="developer-terminal__result">{entry.output}</pre>
              </div>
            ))}
          </div>

          <form className="developer-terminal__prompt" onSubmit={submitCommand}>
            <label className="developer-terminal__prompt-label" htmlFor="developer-terminal-input">
              <span aria-hidden="true">$</span>
              <span className="developer-terminal__visually-hidden">Enter a terminal command</span>
            </label>
            <input
              ref={inputRef}
              id="developer-terminal-input"
              type="text"
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                setHistoryIndex(-1);
              }}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck="false"
              aria-label="Terminal command"
            />
          </form>
        </div>
      </div>
    </section>
  );
}
