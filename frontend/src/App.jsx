
import { useState } from "react";
import axios from "axios";
import Editor from "@monaco-editor/react";
import { motion } from "framer-motion";
import {
  Code2,
  ShieldCheck,
  Sparkles,
  Bug,
  Zap,
  Clock3,
  Play,
  CheckCircle2,
  AlertTriangle,
  LoaderCircle,
  FileCode2,
  Terminal,
} from "lucide-react";
import "./App.css";

// Use the local API during development and the deployed Render API in production.
// VITE_API_URL can override either default through the environment configuration.
const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://127.0.0.1:8000"
    : "https://codesense-backend-zr1c.onrender.com")
).replace(/\/+$/, "");

function App() {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(
    'def add(a, b):\n    return a + b\n\nprint(add(10, 20))'
  );
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyzeCode = async () => {
    if (!code.trim()) {
      setError("Please enter some code before starting the review.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      console.log("Connecting to CodeSense backend:", API_BASE_URL);

      const response = await axios.post(
        `${API_BASE_URL}/api/v1/review/`,
        {
          language,
          code,
        },
        {
          timeout: 120000,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      setResult(response.data);
    } catch (err) {
      console.error("CodeSense API Error:", err);

      if (err.response) {
        const detail = err.response.data?.detail;
        const message =
          typeof detail === "string"
            ? detail
            : detail
              ? JSON.stringify(detail)
              : err.response.statusText || "The backend returned an error.";

        setError(`Backend error (${err.response.status}): ${message}`);
      } else if (err.code === "ECONNABORTED") {
        setError("The review request timed out. Please try again in a moment.");
      } else {
        setError(
          `Cannot reach the backend at ${API_BASE_URL}. Check the API URL and make sure the backend is available.`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const findings = result?.security_scan?.findings || [];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Code2 size={23} />
          </div>
          <div>
            <h2>Code<span>Sense</span></h2>
            <p>AI CODE REVIEWER</p>
          </div>
        </div>

        <nav className="nav-links">
          <a href="#workspace">Workspace</a>
          <a href="#features">Features</a>
        </nav>

        <div className="topbar-right">
          <span className="status-dot"></span>
          <span className="server-status">Backend Ready</span>
          <a
            className="github-link"
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <Code2  size={19} />
          </a>
        </div>
      </header>

      <main>
        <section className="hero">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="hero-badge">
              <Sparkles size={15} />
              AI-POWERED CODE INTELLIGENCE
            </div>

            <h1>
              Write better code.
              <br />
              <span>Ship with confidence.</span>
            </h1>

            <p>
              Analyze your code with AI. Detect bugs, identify security
              vulnerabilities, and improve code quality in seconds.
            </p>

            <div className="hero-stats">
              <div>
                <ShieldCheck size={17} />
                <span>Security Analysis</span>
              </div>
              <div>
                <Bug size={17} />
                <span>Bug Detection</span>
              </div>
              <div>
                <Zap size={17} />
                <span>AI Optimization</span>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="workspace" id="workspace">
          <div className="section-heading">
            <div>
              <span className="eyebrow">YOUR WORKSPACE</span>
              <h2>Code Analysis Studio</h2>
              <p>Paste your source code and let AI inspect it.</p>
            </div>
            <div className="engine-label">
              <span className="status-dot"></span>
              Gemini + Semgrep
            </div>
          </div>

          <div className="studio">
            <div className="editor-panel">
              <div className="panel-toolbar">
                <div className="file-name">
                  <FileCode2 size={16} />
                  <span>main.{language === "python" ? "py" : language}</span>
                </div>

                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="language-select"
                >
                  <option value="python">Python</option>
                  <option value="javascript">JavaScript</option>
                  <option value="typescript">TypeScript</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                  <option value="c">C</option>
                  <option value="go">Go</option>
                  <option value="php">PHP</option>
                  <option value="ruby">Ruby</option>
                  <option value="sql">SQL</option>
                </select>
              </div>

              <div className="editor-container">
                <Editor
                  height="390px"
                  language={language}
                  theme="vs-dark"
                  value={code}
                  onChange={(value) => setCode(value || "")}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: "on",
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                    padding: { top: 18 },
                    wordWrap: "on",
                  }}
                />
              </div>

              <div className="editor-footer">
                <div>
                  <span className="footer-indicator"></span>
                  Ready to analyze
                </div>
                <span>{code.split("\n").length} lines</span>
              </div>

              <div className="analyze-area">
                <div className="analyze-note">
                  <ShieldCheck size={16} />
                  Your code is analyzed by Gemini AI and Semgrep.
                </div>

                <button
                  className="analyze-button"
                  onClick={analyzeCode}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <LoaderCircle className="spin" size={18} />
                      Analyzing Code...
                    </>
                  ) : (
                    <>
                      <Play size={17} fill="currentColor" />
                      Analyze My Code
                    </>
                  )}
                </button>
              </div>

              {error && (
                <div className="error-message">
                  <AlertTriangle size={18} />
                  {error}
                </div>
              )}
            </div>

            <aside className="side-panel">
              <div className="side-card">
                <div className="side-icon purple">
                  <Sparkles size={20} />
                </div>
                <h3>AI Code Review</h3>
                <p>
                  Understand your code, discover logical bugs, and receive
                  practical improvement suggestions.
                </p>
              </div>

              <div className="side-card">
                <div className="side-icon green">
                  <ShieldCheck size={20} />
                </div>
                <h3>Security Scanner</h3>
                <p>
                  Find potentially dangerous patterns and security
                  vulnerabilities with Semgrep.
                </p>
              </div>

              <div className="side-card">
                <div className="side-icon blue">
                  <Clock3 size={20} />
                </div>
                <h3>Performance Insights</h3>
                <p>
                  Get time complexity, space complexity, and optimization
                  recommendations.
                </p>
              </div>

              <div className="tip-card">
                <Terminal size={19} />
                <div>
                  <strong>Developer tip</strong>
                  <p>Use clean, complete code for more accurate reviews.</p>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {result && (
          <motion.section
            className="results-section"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="section-heading">
              <div>
                <span className="eyebrow">ANALYSIS COMPLETE</span>
                <h2>Review Results</h2>
                <p>Your AI and security analysis is ready.</p>
              </div>
              <div className="success-label">
                <CheckCircle2 size={17} />
                Review completed
              </div>
            </div>

            <div className="result-summary">
              <div className="result-stat">
                <Sparkles size={21} />
                <span>AI Review</span>
                <strong>Completed</strong>
              </div>
              <div className="result-stat">
                <ShieldCheck size={21} />
                <span>Security Findings</span>
                <strong>{result.security_scan?.total_findings ?? findings.length}</strong>
              </div>
              <div className="result-stat">
                <Code2 size={21} />
                <span>Language</span>
                <strong>{result.language}</strong>
              </div>
            </div>

            <div className="result-card">
              <h3><Sparkles size={19} /> Detailed AI Review</h3>
              <pre className="review-text">{result.review}</pre>
            </div>

            <div className="result-card">
              <h3><ShieldCheck size={19} /> Security Scan Results</h3>

              {findings.length === 0 ? (
                <div className="no-findings">
                  <CheckCircle2 size={20} />
                  No security findings were reported by the scanner.
                </div>
              ) : (
                findings.map((finding, index) => (
                  <div className="finding" key={index}>
                    <div className="finding-heading">
                      <AlertTriangle size={18} />
                      <strong>{finding.rule_id}</strong>
                      <span>{finding.severity}</span>
                    </div>
                    <p>{finding.message}</p>
                    <small>Line: {finding.line}</small>
                  </div>
                ))
              )}
            </div>
          </motion.section>
        )}

        <section className="features" id="features">
          <div className="features-heading">
            <span className="eyebrow">BUILT FOR DEVELOPERS</span>
            <h2>Everything you need to write better code.</h2>
          </div>

          <div className="feature-grid">
            <div className="feature-card">
              <Bug size={22} />
              <h3>Bug Detection</h3>
              <p>Identify potential coding errors and logical problems.</p>
            </div>
            <div className="feature-card">
              <ShieldCheck size={22} />
              <h3>Security Analysis</h3>
              <p>Detect insecure coding patterns and vulnerabilities.</p>
            </div>
            <div className="feature-card">
              <Zap size={22} />
              <h3>Code Optimization</h3>
              <p>Get suggestions to improve performance and readability.</p>
            </div>
            <div className="feature-card">
              <Clock3 size={22} />
              <h3>Complexity Analysis</h3>
              <p>Understand estimated time and space complexity.</p>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-brand">
          <Code2 size={19} />
          CodeSense
        </div>
        <p>AI-powered code intelligence for developers.</p>
        <span>Built with React, FastAPI, Gemini AI & Semgrep</span>
      </footer>
    </div>
  );
}

export default App;
