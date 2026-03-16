# LetterForge AI ⚡

### The Autonomous Newsletter Engine

A fully autonomous newsletter creation platform powered by a multi-agent AI orchestration system. LetterForge AI acts as your digital editorial team — discovering trends, researching topics, generating content, creating media, and delivering newsletters — all on autopilot.

![LetterForge AI](https://img.shields.io/badge/version-2.0-f5a623?style=flat-square&labelColor=0c0c0e)
![License](https://img.shields.io/badge/license-MIT-34d399?style=flat-square&labelColor=0c0c0e)
![Status](https://img.shields.io/badge/status-active-34d399?style=flat-square&labelColor=0c0c0e)

---

## ✨ Features

### 🤖 9-Agent Orchestration Network
- **Trend Agent** — Real-time monitoring of 40+ sources (Reddit, HackerNews, ArXiv, GitHub, TechCrunch, Medium, Twitter/X)
- **Market Intelligence Agent** — Tracks industry signals, funding rounds, and competitive landscape
- **Topic Selection Agent** — Scores and selects the best newsletter topics using the Trend Score formula
- **Research Agent** — Autonomously crawls and synthesizes information from multiple web sources
- **Writer Agent** — Generates full newsletter content: hook, analysis, insights, expert commentary, CTA
- **Media Agent** — Creates visual assets using Stable Diffusion, AnimateDiff, and RunwayML
- **Layout Agent** — Intelligently selects and assembles the best template for the content
- **Delivery Agent** — Handles multi-channel distribution with AI-optimized send timing
- **Analytics Agent** — Tracks engagement, runs A/B tests, and provides optimization signals

### 📊 Trend Intelligence Engine
- Real-time trend scoring: `Score = Popularity × Growth × Engagement × Freshness`
- Source health monitoring with latency tracking
- Category-level trend clustering and ranking

### 🎨 AI Studio
- Full pipeline visualization with step-by-step execution
- Live generation log with agent activity stream
- Multi-view newsletter preview (Email / Web / Mobile)
- Topic AI suggestion powered by trend data

### 🔄 Automation DSL
```
WORKFLOW WeeklyAI
TRIGGER weekly Monday 9AM
STEP detect_trends
STEP select_topic
STEP research_topic
STEP generate_content
STEP generate_media
STEP assemble_template
STEP schedule_delivery
END
```

### 📈 Analytics & A/B Testing
- Open rate, click rate, read time, scroll depth tracking
- Autonomous A/B testing with automatic winner deployment
- Device breakdown and audience segmentation
- Smart scheduling based on historical engagement patterns

### 📬 Multi-Channel Distribution
Email · Blog · LinkedIn · Twitter/X · Telegram · RSS Feed

---

## 🚀 Getting Started

No build step required. Pure HTML/CSS/JS — zero dependencies.

```bash
# Clone the repo
git clone https://github.com/yourusername/letterforge-ai.git

# Open in browser
cd letterforge-ai
open index.html

# Or with a local server (recommended)
npx serve .
# or
python -m http.server 8080
```

Navigate to `http://localhost:8080` (or `http://localhost:3000` with serve).

---

## 📁 Project Structure

```
letterforge-ai/
├── index.html                    # Main entry point (all pages)
├── public/
│   └── favicon.svg               # SVG favicon
├── src/
│   ├── styles/
│   │   ├── tokens.css            # Design tokens (colors, fonts, spacing)
│   │   ├── reset.css             # CSS reset & base styles
│   │   ├── layout.css            # App shell & page layout
│   │   ├── sidebar.css           # Sidebar navigation
│   │   ├── topbar.css            # Top bar & trend ticker
│   │   ├── components.css        # Shared UI components
│   │   ├── dashboard.css         # Dashboard / Command Center
│   │   ├── studio.css            # AI Studio & pipeline
│   │   ├── trends.css            # Trend Intelligence
│   │   ├── agents.css            # Agent Network map
│   │   ├── automation.css        # Automation workflows
│   │   ├── analytics.css         # Analytics, Subscribers, Settings
│   │   ├── animations.css        # All animations & transitions
│   │   └── modal.css             # Modal & toast system
│   ├── scripts/
│   │   ├── app.js                # Main app: router, nav, event wiring
│   │   ├── pages.js              # Page content renderers
│   │   ├── pipeline.js           # Pipeline simulation engine
│   │   ├── agents-map.js         # Agent network SVG visualization
│   │   ├── charts.js             # SVG charts (sparkline, bar, mini)
│   │   └── utils.js              # Shared utilities & helpers
│   └── data/
│       └── mock-data.js          # All application mock data
└── README.md
```

---

## 🎨 Design System

| Token        | Value              | Usage            |
|--------------|--------------------|------------------|
| `--bg`       | `#0c0c0e`          | App background   |
| `--accent`   | `#f5a623`          | Primary actions  |
| `--emerald`  | `#34d399`          | Success / active |
| `--sky`      | `#38bdf8`          | Info / secondary |
| `--violet`   | `#a78bfa`          | Special metrics  |
| `--rose`     | `#fb7185`          | Alerts / errors  |

**Fonts:** Syne (display) · DM Mono (data/code) · Lora (body)

---

## 🔌 Connecting Real AI

To connect real AI agents, replace the mock data and pipeline simulation with API calls:

```javascript
// In src/scripts/pipeline.js — replace Pipeline.runStep() with:
const response = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'x-api-key': YOUR_KEY },
  body: JSON.stringify({
    model: 'claude-opus-4-6',
    messages: [{ role: 'user', content: researchPrompt }]
  })
});
```

**Recommended integrations:**
- **AI Models:** Anthropic Claude, OpenAI GPT
- **Email Delivery:** Beehiiv, Mailchimp, ConvertKit
- **Media Generation:** Stable Diffusion XL, RunwayML
- **Data Sources:** Reddit API, HackerNews API, ArXiv RSS, GitHub API

---

## 📋 Spec Reference

Built from the **AI Newsletter Automation Engine V2** master specification (2026).

Key spec sections implemented:
- §2 Core Concept — Multi-agent editorial team architecture
- §3 Agentic Architecture — Full orchestration pipeline
- §7-9 Trend Intelligence — Scoring model & bot network
- §12 Autonomous Generation — Full workflow automation
- §22 Automation DSL — Workflow language & visual builder
- §23-25 Analytics & A/B Testing — Intelligence engine
- §27 Multi-Channel Distribution — 6 channel support
- §28-29 Dashboard UX — All 8 sections implemented

---

## 📄 License

MIT — free to use, modify, and distribute.

---

*Built with ⚡ by LetterForge AI — The Autonomous Newsletter Engine*
