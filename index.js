// index.js — WhatsApp Agent Entry Point
// Run: node index.js

const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode");
const http = require("http");


const { generateReply } = require("./src/ai_brain");
const { AGENT_SETTINGS, CONTACTS } = require("./config/contacts");

// ─── QR HTTP SERVER ───────────────────────────────────────────

let currentQR = null;
let isReady = false;

const server = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "text/html");

  // Connected
  if (isReady) {
    res.end(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>WhatsApp Agent</title>
      <style>
        body{
          font-family:sans-serif;
          display:flex;
          align-items:center;
          justify-content:center;
          height:100vh;
          background:#f0fdf4;
          color:#166534;
          flex-direction:column;
        }
      </style>
    </head>
    <body>
      <h1>✅ WhatsApp Connected</h1>
      <p>Watching ${CONTACTS.length} contacts</p>
    </body>
    </html>
    `);

    return;
  }

  // Waiting QR
  if (!currentQR) {
    res.end(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta http-equiv="refresh" content="2">
      <style>
        body{
          font-family:sans-serif;
          display:flex;
          align-items:center;
          justify-content:center;
          height:100vh;
          flex-direction:column;
        }
      </style>
    </head>
    <body>
      <h2>⏳ Generating QR...</h2>
    </body>
    </html>
    `);

    return;
  }

  // QR IMAGE
  const qrImage = await qrcode.toDataURL(currentQR, {
    width: 300,
  });

  res.end(`
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta http-equiv="refresh" content="30">
    <title>WhatsApp QR</title>

    <style>
      body{
        font-family:sans-serif;
        display:flex;
        justify-content:center;
        align-items:center;
        min-height:100vh;
        background:#f7f7f7;
      }

      .card{
        background:white;
        padding:40px;
        border-radius:20px;
        box-shadow:0 4px 20px rgba(0,0,0,0.1);
        text-align:center;
      }

      img{
        border-radius:12px;
        border:4px solid #25D366;
      }
    </style>
  </head>

  <body>
    <div class="card">
      <h1>📱 Scan WhatsApp QR</h1>

      <br>

      <img src="${qrImage}" width="280" />

      <br><br>

      <p>Open WhatsApp → Linked Devices → Link Device</p>
    </div>
  </body>
  </html>
  `);
});

const PORT = 3000;

server.listen(PORT, () => {
  console.log("\n🌐 Open Browser:");
  console.log(`👉 http://localhost:${PORT}\n`);
});

// ─── MEMORY ──────────────────────────────────────────────────

const conversationHistory = {};

// ─── WHATSAPP CLIENT ─────────────────────────────────────────

const client = new Client({
  authStrategy: new LocalAuth({
    dataPath: "./.session",
  }),

  puppeteer: {
    headless: false,

    executablePath:
      "C:/Program Files/Google/Chrome/Application/chrome.exe",

    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
    ],
  },
});

// ─── EVENTS ──────────────────────────────────────────────────

// QR
client.on("qr", (qr) => {
  currentQR = qr;

  console.log(
    "📲 QR READY → http://localhost:3000"
  );
});

// AUTH
client.on("authenticated", () => {
  currentQR = null;

  console.log(
    "✅ WhatsApp authenticated successfully"
  );
});

// READY
client.on("ready", () => {
  isReady = true;

  console.clear();

  console.log(
    "╔══════════════════════════════════════════════╗"
  );
  console.log(
    "║          🤖 WHATSAPP AGENT ONLINE           ║"
  );
  console.log(
    "╚══════════════════════════════════════════════╝"
  );

  console.log("\n📋 Watching Contacts:\n");

  CONTACTS.forEach((c) => {
    console.log(`   • ${c.name}`);
  });

  console.log("\n✅ Waiting for messages...\n");
});

// AUTH FAILURE
client.on("auth_failure", () => {
  console.log(
    "❌ Authentication Failed"
  );
});

// ─── MESSAGE HANDLER ─────────────────────────────────────────

client.on("message", async (msg) => {
  try {
    // Ignore groups/status/self
    if (
      msg.fromMe ||
      msg.from === "status@broadcast" ||
      msg.isGroupMsg
    ) {
      return;
    }

    console.log(
      "\n════════════════ NEW MESSAGE ════════════════"
    );

    // Contact info
    const waContact = await msg.getContact();

    const senderId = msg.from;

    const senderNumber =
      senderId.split("@")[0];

    const senderName =
      waContact.name ||
      waContact.pushname ||
      senderNumber;

    const messageText =
      msg.body?.trim();

    console.log(`👤 Name    : ${senderName}`);
    console.log(`📱 Number  : ${senderNumber}`);
    console.log(`💬 Message : ${messageText}`);

    if (!messageText) {
      console.log("⚠️ Empty message");

      return;
    }

    // ─── CONTACT MATCH ───────────────────────

    const contact = CONTACTS.find((c) => {
      const savedName =
        (c.name || "").toLowerCase();

      const incomingName =
        (senderName || "").toLowerCase();

      return savedName === incomingName;
    });

    // Unknown
    if (!contact) {
      console.log("🚫 Unknown Contact");

      if (
        AGENT_SETTINGS.unknown_contact_action ===
        "polite_reply"
      ) {
        await msg.reply(
          `Hey ${senderName}! 😊`
        );
      }

      return;
    }

    console.log(
      `✅ Verified Contact: ${contact.name}`
    );

    // ─── MEMORY ─────────────────────────────

    if (!conversationHistory[senderId]) {
      conversationHistory[senderId] = [];
    }

    conversationHistory[senderId].push({
      fromMe: false,
      body: messageText,
      timestamp: Date.now(),
    });

    // ─── DELAY ──────────────────────────────

    const delay =
      Math.floor(
        Math.random() *
          (
            AGENT_SETTINGS.reply_delay_max_ms -
            AGENT_SETTINGS.reply_delay_min_ms
          )
      ) +
      AGENT_SETTINGS.reply_delay_min_ms;

    console.log(
      `⏳ Thinking ${(delay / 1000).toFixed(1)}s`
    );

    // ─── TYPING ────────────────────────────

    const chat = await msg.getChat();

    try {
      await chat.sendStateTyping();
    } catch {
      console.log(
        "⚠️ Typing indicator failed"
      );
    }

    await new Promise((r) =>
      setTimeout(r, delay)
    );

    // ─── AI REPLY ──────────────────────────

    console.log("🧠 Generating AI reply...");

const reply = await Promise.race([
  generateReply(
    senderId,   // ✅ FIX: use senderId, NOT senderName
    conversationHistory[senderId],
    messageText
  ),

  new Promise((_, reject) =>
    setTimeout(() => {
      reject(new Error("AI response timeout"));
    }, 30000)
  ),
]);

    // Empty reply
    if (!reply) {
      console.log("⚠️ Empty AI reply");

      return;
    }

    // ─── SEND REPLY ────────────────────────

    console.log(`🤖 Reply : ${reply}`);

    await msg.reply(reply);

    console.log("✅ Reply Sent");

    // Save reply
    conversationHistory[senderId].push({
      fromMe: true,
      body: reply,
      timestamp: Date.now(),
    });

    // Trim memory
    if (
      conversationHistory[senderId].length >
      AGENT_SETTINGS.context_window * 2
    ) {
      conversationHistory[senderId] =
        conversationHistory[senderId].slice(
          -AGENT_SETTINGS.context_window
        );
    }

    console.log(
      "══════════════════════════════════════════════"
    );
  } catch (error) {
    console.log(
      "\n════════════════ ERROR ════════════════"
    );

    console.error(error);

    console.log(
      "═══════════════════════════════════════\n"
    );
  }
});

// ─── START ───────────────────────────────────────────────────

client.initialize();