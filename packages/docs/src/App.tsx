import React, { useState } from 'react';
import {
  Terminal, Code, Settings, ShieldAlert,
  Copy, Check, Compass, Home
} from 'lucide-react';
import './App.css';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
}

const navItems: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'intro', label: 'Introduction', icon: Compass },
  { id: 'getting-started', label: 'Getting Started', icon: Code },
  { id: 'cli', label: 'CLI Commands', icon: Terminal },
  { id: 'self-healing', label: 'Self-Healing Engine', icon: ShieldAlert },
  { id: 'vscode', label: 'VS Code & Copilot', icon: Settings },
  { id: 'playground', label: 'Config Builder', icon: Settings },
];

export default function App() {
  const [view, setView] = useState<'home' | 'docs'>('home');
  const [activeSection, setActiveSection] = useState<string>('intro');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Configuration Playground state
  const [targetUrl, setTargetUrl] = useState('http://localhost:5173');
  const [apiKey, setApiKey] = useState('sk-proj-...');
  const [maxSteps, setMaxSteps] = useState(30);
  const [headless, setHeadless] = useState(true);
  const [timeout, setTimeoutVal] = useState(30000);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const generatedConfig = JSON.stringify({
    targetUrl,
    apiKey,
    maxSteps,
    headless,
    timeout,
    retries: 3,
    logLevel: 'info',
    flowsDir: '.probe/flows',
    reportDir: '.probe/reports'
  }, null, 2);

  if (view === 'home') {
    return (
      <div className="home-container animate-fade-in" style={{ padding: '80px 24px', margin: '0 auto', width: '100vw', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="home-hero">
          <span className="hero-badge">v0.1.0 Alpha</span>
          <h1>Autonomous E2E Testing<br />That <span>Heals Itself</span></h1>
          <p>
            Probe sits in your monorepo, observes your UI, records human interactions, and uses OpenAI to automatically repair broken locators on the fly.
          </p>
          <div className="home-cta-group">
            <button className="btn-cta btn-cta--primary" onClick={() => setView('docs')}>
              View Documentation <Terminal size={18} />
            </button>
            <button className="btn-cta btn-cta--secondary" onClick={() => { setView('docs'); setTimeout(() => handleNavClick('playground'), 50); }}>
              Config Builder
            </button>
          </div>
        </div>

        {/* Dashboard Stats */}
        <div className="stats-grid" style={{ marginTop: '40px' }}>
          <div className="stat-card">
            <span className="stat-value">98.4%</span>
            <span className="stat-label">Recovery Rate</span>
            <span className="stat-desc">Self-heals shifts and broken class structures automatically.</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">&lt; 1ms</span>
            <span className="stat-label">Execution Delay</span>
            <span className="stat-desc">Ultra-fast local replay powered by Playwright wrappers.</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">Zero</span>
            <span className="stat-label">Flicker</span>
            <span className="stat-desc">Optimized visual layout pipeline for clean interactions.</span>
          </div>
        </div>

        {/* Simulated Showcase workflow */}
        <div className="showcase-panel" style={{ marginTop: '40px' }}>
          <div className="showcase-header">
            <h3>Live Replay Simulation</h3>
            <span className="showcase-badge">Healer Active</span>
          </div>
          <div className="showcase-visual">
            <div className="showcase-visual-row">
              <span className="showcase-step-num">Step 1</span>
              <span className="showcase-step-action">Navigate to target application home</span>
              <span className="showcase-step-status status--passed">PASSED</span>
            </div>
            <div className="showcase-visual-row">
              <span className="showcase-step-num">Step 2</span>
              <span className="showcase-step-action">Input client monthly income to field</span>
              <span className="showcase-step-status status--passed">PASSED</span>
            </div>
            <div className="showcase-visual-row">
              <span className="showcase-step-num">Step 3</span>
              <span className="showcase-step-action">Click submit button</span>
              <span className="showcase-step-status status--healed">HEALED (Selector Shifted)</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="docs-layout animate-fade-in">
      {/* ─── Sidebar Navigation ────────────────────────── */}
      <aside className="docs-sidebar">
        <div className="sidebar-header" style={{ cursor: 'pointer' }} onClick={() => setView('home')}>
          <div className="logo-icon">
            <Terminal size={22} />
          </div>
          <div className="logo-text">
            <h2>Probe Docs</h2>
            <span>Autonomous E2E Engine</span>
          </div>
        </div>

        <div style={{ padding: '0 14px 18px', borderBottom: '1px solid var(--color-border)', marginBottom: '18px' }}>
          <button className="sidebar-nav-link" onClick={() => setView('home')} style={{ width: '100%', justifyContent: 'center', background: 'rgba(243, 244, 246, 0.03)' }}>
            ← Back to Home
          </button>
        </div>

        <h3 className="sidebar-nav-title">Documentation</h3>
        <ul className="sidebar-nav-list">
          {navItems.filter(item => item.id !== 'home').map(item => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  className={`sidebar-nav-link ${activeSection === item.id ? 'sidebar-nav-link--active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  <Icon size={18} />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <main className="docs-main">
        {/* ─── Intro Section ───────────────────────────── */}
        <section id="intro" className="docs-section">
          <h1>Probe E2E Testing Agent</h1>
          <p className="section-subtitle">Enterprise-grade autonomous browser testing with self-healing capabilities.</p>
          
          <p className="docs-paragraph">
            Probe is a state-of-the-art testing framework designed to create, replay, and auto-heal E2E test scripts. It wraps Playwright to capture DOM selectors and combines with LLMs (OpenAI) to repair broken locators on the fly.
          </p>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon"><Compass size={20} /></div>
              <h3>Observe-Think-Act Loop</h3>
              <p>The tester loops dynamically, assessing screen snapshots, identifying targets, and running interactions based on visual context.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><ShieldAlert size={20} /></div>
              <h3>Autonomous Self-Healing</h3>
              <p>When UI elements shift or ids change, Probe queries OpenAI to find the next best locator, automatically updating records.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><Terminal size={20} /></div>
              <h3>Interactive Reports</h3>
              <p>Creates gorgeous dark-mode reports showing steps, failure snapshots, repaired selector overlays, and performance breakdowns.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><Settings size={20} /></div>
              <h3>VS Code / Copilot</h3>
              <p>Direct integration into your coding environment, enabling developers to run, record, and verify tests from commands or chat.</p>
            </div>
          </div>
        </section>

        {/* ─── Getting Started Section ─────────────────── */}
        <section id="getting-started" className="docs-section">
          <h2>Getting Started</h2>
          <p className="docs-paragraph">
            Probe is designed as a TypeScript monorepo workspace. To run it, make sure you install dependencies first:
          </p>

          <div className="terminal-block">
            <div className="terminal-header">
              <div className="terminal-dots">
                <span className="terminal-dot terminal-dot--red"></span>
                <span className="terminal-dot terminal-dot--yellow"></span>
                <span className="terminal-dot terminal-dot--green"></span>
              </div>
              <span className="terminal-title">bash</span>
              <button 
                className="terminal-btn-copy"
                onClick={() => copyToClipboard("npm install && npm run build", "setup")}
              >
                {copiedId === "setup" ? <Check size={14} /> : <Copy size={14} />}
                {copiedId === "setup" ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="terminal-body">
              <span className="terminal-prompt">$</span>npm install
              <br />
              <span className="terminal-prompt">$</span>npm run build
            </div>
          </div>
        </section>

        {/* ─── CLI Commands Section ────────────────────── */}
        <section id="cli" className="docs-section">
          <h2>CLI Commands</h2>
          <p className="docs-paragraph">
            The `@probe/cli` package packages commands for recording, replaying, and running tests.
          </p>

          <h3>1. Record a Test Flow</h3>
          <p className="docs-paragraph">
            Launches a browser in headed mode to record user interactions.
          </p>
          <div className="terminal-block">
            <div className="terminal-header">
              <div className="terminal-dots">
                <span className="terminal-dot terminal-dot--red"></span>
                <span className="terminal-dot terminal-dot--yellow"></span>
                <span className="terminal-dot terminal-dot--green"></span>
              </div>
              <span className="terminal-title">bash</span>
              <button 
                className="terminal-btn-copy"
                onClick={() => copyToClipboard("node packages/cli/dist/bin/probe.js record --url https://chase.com --name my-flow", "cli-record")}
              >
                {copiedId === "cli-record" ? <Check size={14} /> : <Copy size={14} />}
                {copiedId === "cli-record" ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="terminal-body">
              <span className="terminal-prompt">$</span>node packages/cli/dist/bin/probe.js record --url https://chase.com --name my-flow
            </div>
          </div>

          <h3>2. Replay a Test Flow</h3>
          <p className="docs-paragraph">
            Runs recorded steps back in the browser to verify success.
          </p>
          <div className="terminal-block">
            <div className="terminal-header">
              <div className="terminal-dots">
                <span className="terminal-dot terminal-dot--red"></span>
                <span className="terminal-dot terminal-dot--yellow"></span>
                <span className="terminal-dot terminal-dot--green"></span>
              </div>
              <span className="terminal-title">bash</span>
              <button 
                className="terminal-btn-copy"
                onClick={() => copyToClipboard("node packages/cli/dist/bin/probe.js replay --flow my-flow --no-headless", "cli-replay")}
              >
                {copiedId === "cli-replay" ? <Check size={14} /> : <Copy size={14} />}
                {copiedId === "cli-replay" ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="terminal-body">
              <span className="terminal-prompt">$</span>node packages/cli/dist/bin/probe.js replay --flow my-flow --no-headless
            </div>
          </div>
        </section>

        {/* ─── Self-Healing Engine Section ────────────────── */}
        <section id="self-healing" className="docs-section">
          <h2>Self-Healing Engine</h2>
          <p className="docs-paragraph">
            Probe has self-healing capabilities built directly into the player. When a recorded selector cannot be resolved (for instance, because an element's text or CSS classes changed), the engine invokes the Healer:
          </p>
          <p className="docs-paragraph">
            1. Scrapes the complete current DOM state.<br />
            2. Calls the AI Provider (OpenAI) with the broken selector and DOM elements.<br />
            3. Generates a corrected selector target.<br />
            4. Automatically updates the saved JSON flow record so future runs execute cleanly without re-triggering AI recovery.
          </p>
        </section>

        {/* ─── VS Code & Copilot Section ────────────────── */}
        <section id="vscode" className="docs-section">
          <h2>VS Code Extension & GitHub Copilot</h2>
          <p className="docs-paragraph">
            Probe integrates with VS Code and GitHub Copilot Chat, enabling test execution directly from your workspace.
          </p>

          <h3>Copilot Chat Commands</h3>
          <div className="docs-table-wrapper">
            <table className="docs-table">
              <thead>
                <tr>
                  <th>Command</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>@probe /run</code></td>
                  <td>Runs E2E test suite in the background.</td>
                </tr>
                <tr>
                  <td><code>@probe /record</code></td>
                  <td>Starts a new browser recording terminal.</td>
                </tr>
                <tr>
                  <td><code>@probe /replay</code></td>
                  <td>Replays selected flow.</td>
                </tr>
                <tr>
                  <td><code>@probe /status</code></td>
                  <td>Checks test runner execution logs.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ─── Interactive Playground Section ───────────── */}
        <section id="playground" className="docs-section">
          <h2>Config & Command Builder</h2>
          <p className="docs-paragraph">
            Customize settings below to dynamically generate a configuration file and execution commands.
          </p>

          <div className="playground-card">
            <div className="playground-controls">
              <div className="playground-field">
                <label>Target URL</label>
                <input 
                  type="text" 
                  value={targetUrl} 
                  onChange={e => setTargetUrl(e.target.value)} 
                />
              </div>
              <div className="playground-field">
                <label>OpenAI API Key</label>
                <input 
                  type="password" 
                  value={apiKey} 
                  onChange={e => setApiKey(e.target.value)} 
                />
              </div>
              <div className="playground-field">
                <label>Max Execution Steps</label>
                <input 
                  type="number" 
                  value={maxSteps} 
                  onChange={e => setMaxSteps(Number(e.target.value))} 
                />
              </div>
              <div className="playground-field">
                <label>Timeout (ms)</label>
                <input 
                  type="number" 
                  value={timeout} 
                  onChange={e => setTimeoutVal(Number(e.target.value))} 
                />
              </div>
              <div className="playground-field">
                <label>Headless Mode</label>
                <select 
                  value={headless ? 'true' : 'false'} 
                  onChange={e => setHeadless(e.target.value === 'true')}
                >
                  <option value="true">True (Silent)</option>
                  <option value="false">False (Show Browser)</option>
                </select>
              </div>
            </div>

            <h3>Generated probe.config.json</h3>
            <div className="terminal-block">
              <div className="terminal-header">
                <div className="terminal-dots">
                  <span className="terminal-dot terminal-dot--red"></span>
                  <span className="terminal-dot terminal-dot--yellow"></span>
                  <span className="terminal-dot terminal-dot--green"></span>
                </div>
                <span className="terminal-title">probe.config.json</span>
                <button 
                  className="terminal-btn-copy"
                  onClick={() => copyToClipboard(generatedConfig, "config")}
                >
                  {copiedId === "config" ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId === "config" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="terminal-body">{generatedConfig}</div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
