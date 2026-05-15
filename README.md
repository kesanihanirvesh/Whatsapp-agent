# 🤖 WhatsApp AI Agent

A personal WhatsApp agent powered by Claude AI that impersonates you and replies to specific contacts based on your relationship context.

---

## 📁 Project Structure

```
whatsapp-agent/
├── index.js                  ← Main agent (run this)
├── config/
│   └── contacts.js           ← ✏️  EDIT THIS to add/change contacts & your profile
├── src/
│   └── ai_brain.js           ← AI logic (prompt building + Claude API)
├── package.json
└── .session/                 ← Auto-created: saves your WhatsApp login
```

---

## ⚙️ Setup (One Time)

### 1. Install Node.js 18+
Download from https://nodejs.org

### 2. Install dependencies
```bash
cd whatsapp-agent
npm install
```

> Installing `whatsapp-web.js` also installs Chromium (used to run WhatsApp Web). This may take a few minutes.

### 3. Get & add your Gemini API key
1. Go to https://aistudio.google.com/app/apikey
2. Click **"Create API Key"** — it's free!
3. Export it in your terminal:

```bash
export GEMINI_API_KEY=AIzaSy_xxxxxxxxxxxxxxxx
```

Or on Windows:
```cmd
set GEMINI_API_KEY=AIzaSy_xxxxxxxxxxxxxxxx
```

---

## ✏️ Configure Your Contacts

Open `config/contacts.js` and:

1. Fill in **MY_PROFILE** with your real info and personality
2. Edit/add contacts in the **CONTACTS** array
3. Each contact needs:
   - `name` — their name
   - `number` — their number with country code, no + (e.g. `"919876543210"`)
   - `relation` — your relationship
   - `about` — key facts about them
   - `topics` — what you usually talk about
   - `tone` — how to speak with them
   - `language_mix` — language style
   - `notes` — any special instructions

The agent **only responds to numbers in this list**. Everyone else is ignored.

---

## 🚀 Run the Agent

```bash
node index.js
```

The terminal will print:
```
🌐 Open this in your browser to scan the QR:
   👉  http://localhost:3000
```

**Open http://localhost:3000 in your browser** — a clean QR code page will appear.

**On your phone:**
- Open WhatsApp → tap ⋮ Menu → **Linked Devices** → **Link a Device**
- Point your camera at the QR on the browser page

Once scanned, the browser shows a ✅ success page and the agent starts watching your contacts.

Your session is saved in `.session/` — you won't need to scan again unless you log out.

---

## 🔄 Updating Contacts

Just edit `config/contacts.js` and restart the agent:
```bash
# Stop with Ctrl+C, then:
node index.js
```

No code changes needed — the config file is the single source of truth.

---

## ⚠️ Important Notes

- This uses your **personal WhatsApp account** via WhatsApp Web
- WhatsApp ToS technically prohibits automation — use responsibly
- Don't use for bulk/spam messaging
- Keep your API key secret — never commit it to git

---

## 🛑 Stop the Agent

Press `Ctrl+C` in the terminal.
