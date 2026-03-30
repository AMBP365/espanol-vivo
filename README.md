# Español Vivo 🇲🇽

**Learn Spanish in 20 minutes a day** — powered by Mexican art, music, literature, and history.

## Features

- 📚 **Structured 4-week curriculum** — greetings, family, colors, music, food
- 🎨 **Cultural immersion** — Frida Kahlo, Diego Rivera, mariachi, Mexican history
- 🔊 **Text-to-speech** — hear authentic Mexican Spanish pronunciation  
- 🎯 **Flashcards & quizzes** — spaced repetition practice
- 💬 **AI Tutor "Quetzal"** — powered by Claude, bilingual support
- 🔥 **Streak tracking** — stay motivated with daily progress
- 📱 **Mobile-first PWA** — works beautifully on phone or desktop

---

## Deploy to Netlify

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit — Español Vivo"
git remote add origin https://github.com/YOUR_USERNAME/espanol-vivo.git
git push -u origin main
```

### Step 2 — Connect to Netlify
1. Go to [app.netlify.com](https://app.netlify.com)
2. Click **"Add new site" → "Import an existing project"**
3. Connect your GitHub repo
4. Build settings (auto-detected from `netlify.toml`):
   - **Publish directory:** `.`
   - **Functions directory:** `netlify/functions`
5. Click **Deploy site**

### Step 3 — Add your Anthropic API Key
1. In Netlify dashboard → **Site settings → Environment variables**
2. Add variable:
   - **Key:** `ANTHROPIC_API_KEY`
   - **Value:** `sk-ant-...` (your key from [console.anthropic.com](https://console.anthropic.com))
3. Redeploy the site (Deploys tab → "Trigger deploy")

That's it! Your AI tutor "Quetzal" will now work on your live site.

---

## Project Structure

```
espanol-vivo/
├── index.html                  # Main app shell
├── css/
│   └── styles.css              # Mexican art-inspired dark theme
├── js/
│   └── app.js                  # Full SPA logic
├── data/
│   └── curriculum.js           # 4-week lesson curriculum
├── netlify/
│   └── functions/
│       └── chat.js             # Secure API proxy (keeps key server-side)
├── netlify.toml                # Netlify config + redirects
└── README.md
```

---

## Curriculum Overview

| Week | Theme | Culture |
|------|-------|---------|
| 1 | Greetings | Frida Kahlo |
| 2 | Family & Age | Diego Rivera |
| 3 | Colors & Music | Mariachi |
| 4 | Food | Mexican Cuisine (UNESCO) |

Each lesson includes:
- 6 vocabulary words with pronunciation
- A cultural phrase from the week's artist/theme
- A grammar tip
- A 2-question quiz

---

## Local Development

Since this is a static site, you can open `index.html` directly in a browser.  
For the AI chat feature, you'll need the Netlify CLI:

```bash
npm install -g netlify-cli
netlify dev
```

Then set your API key in a `.env` file:
```
ANTHROPIC_API_KEY=sk-ant-...
```

---

## Extending the App

**Add more lessons:** Edit `data/curriculum.js` — add entries to `weeks[].days[]`

**Add more weeks:** Add a new week object to the `weeks` array with:
- `theme`, `themeEn`, `culture` (artist info)
- `days` array of lesson objects

**Customize the AI tutor:** Edit the `system` prompt in `netlify/functions/chat.js` 
or in `js/app.js` (the `sendChat` method)

---

## License
MIT — free to use, modify, and share. ¡Buena suerte!
