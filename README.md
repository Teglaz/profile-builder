# System Profile Builder

A universal, language-aware system prompt generator for any AI assistant. Build custom profiles (system prompts) for Claude, ChatGPT, Gemini, or any LLM in seconds.

**Live demo:** [profile-builder](https://teglaz.github.io/profile-builder) (coming soon)

## Features

✨ **10 Pre-built Templates**
- AI Creator / Prompt Engineer
- Senior Dev Mentor
- Writer / Copywriter
- AI Automation Engineer
- Researcher / Analyst
- Customer Support
- Social Media Manager
- Teacher / Tutor
- Data Analyst
- Blank canvas

🌐 **Bilingual UI** — Switch between English and Serbian in real-time

📋 **7-Layer Architecture**
- Role & Goal
- Context
- How It Thinks
- Output Format
- Constraints
- Depth Level
- Self-Check + Specialist Layers

⚙️ **Automation Engineer Mode**
- 8 automation-specific rules
- 10 tool/platform options (n8n, Zapier, Make, Python, etc.)
- Complete automation layer in generated profiles

🎯 **Smart Generation**
- Profiles always output in English (optimal for all AI models)
- Communication language separately selectable
- Copy or download as .txt
- Refusal gate automatically included

## Tech Stack

- **React** 18 — Component architecture
- **Vite** — Lightning-fast dev server
- **Vanilla CSS** — Clean, maintainable styling
- **No external APIs** — Everything runs locally

## Getting Started

### Prerequisites
- Node.js v23+
- npm

### Installation

```bash
git clone https://github.com/Teglaz/profile-builder.git
cd profile-builder
npm install
npm run dev
```

Visit `http://localhost:5173` → builder loads instantly.

### Build for Production

```bash
npm run build
```

Output in `dist/` — ready to deploy.

## Usage

1. **Select a template** or start blank
2. **Toggle EN/SR** for UI language
3. **Fill in Role, Goal, Context** — your AI's identity
4. **Check options** for thinking style, output format, constraints
5. **Generate** — click, copy, paste into your AI
6. **Done** — your custom system prompt is ready

### Example Workflow

Template: "Senior Dev Mentor" → Auto-fills role, goal, context → Adjust tone, depth, reasoning style → Generate → Copy full profile → Paste as system prompt in Claude / ChatGPT / Gemini

## Architecture

src/
├── App.jsx          # Core builder logic + i18n
├── App.css          # Styling
└── main.jsx         # React entry

**Key Design:**
- State management: React `useState`
- i18n: `UI` object with en/sr translations
- Profile building: `buildProfile()` — always outputs English structure
- Templates: Language-independent (indices), auto-translate UI labels

## Why This Matters

System prompts are invisible instructions that shape how AI behaves. Most people use defaults. This builder lets you:
- **Define exactly how your AI thinks and responds**
- **Switch between AI tools** with consistent, portable prompts
- **Specialize for automation, mentoring, analysis, or any role**
- **Work in your language** while maintaining universal AI compatibility

## Roadmap

- [ ] Deploy to GitHub Pages / Vercel
- [ ] Dark/Light theme toggle
- [ ] Export as JSON / PDF
- [ ] Community template sharing
- [ ] API mode (programmatic profile generation)

## License

MIT — Free to use, modify, distribute.

## Author

**Milan** — AI Creator, Prompt Engineer, Automation Specialist  
[GitHub](https://github.com/Teglaz) | [Portfolio](#)

---

*Built with precision. Used with purpose.*