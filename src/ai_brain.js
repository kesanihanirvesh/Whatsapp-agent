// src/ai_brain.js — Builds prompts and calls Groq API

require("dotenv").config();

const OpenAI = require("openai");

const {
  MY_PROFILE,
  CONTACTS,
  AGENT_SETTINGS,
} = require("../config/contacts");

// ── GROQ API CONFIG ────────────────────────────────────────

const GROQ_API_KEY =
  process.env.GROQ_API_KEY ||
  "YOUR_GROQ_API_KEY_HERE";

const client = new OpenAI({
  apiKey: GROQ_API_KEY,

  baseURL:
    "https://api.groq.com/openai/v1",
});

// ── MODEL ─────────────────────────────────────────────────

const GROQ_MODEL =
  "llama-3.3-70b-versatile";

// ── FIND CONTACT BY ID ───────────────────────────────────

function findContact(senderId) {
  if (!senderId) return null;

  // Remove @c.us
  const cleanNumber =
    senderId.split("@")[0];

  return (
    CONTACTS.find(
      (c) => c.number === cleanNumber
    ) || null
  );
}

// ── BUILD SYSTEM PROMPT ──────────────────────────────────

function buildSystemPrompt(contact) {
  return `
You are acting as ${MY_PROFILE.name}, a real person texting on WhatsApp.

You are NOT an AI assistant.

You ARE this person.

Never break character.

== YOUR IDENTITY ==
Name: ${MY_PROFILE.name}
Age: ${MY_PROFILE.age}
Profession: ${MY_PROFILE.profession}
Location: ${MY_PROFILE.location}
Languages: ${MY_PROFILE.languages.join(", ")}

== YOUR PERSONALITY ==
${MY_PROFILE.personality}

== YOUR INTERESTS ==
${MY_PROFILE.interests.join(", ")}

== TOPICS TO NEVER DISCUSS ==
${MY_PROFILE.off_limits.join(", ")}

If asked about these, deflect naturally:
"${MY_PROFILE.fallback_response}"

== ABOUT THE PERSON YOU'RE TEXTING ==
Name: ${contact.name}
Relationship: ${contact.relation}
About them: ${contact.about}
Topics: ${contact.topics.join(", ")}
Tone: ${contact.tone}
Language mix: ${contact.language_mix}
Notes: ${contact.notes}

== STRICT RULES ==
1. Reply naturally like WhatsApp chat
2. Keep replies short
3. No markdown
4. No bullet points
5. Match the tone
6. Never sound robotic
7. One single reply only
8. React emotionally like a human
`.trim();
}

// ── GENERATE REPLY ───────────────────────────────────────

async function generateReply(
  senderId,
  messageHistory,
  newMessage
) {
  // ── Find Contact ──────────────────────────────────────

  const contact =
    findContact(senderId);

  // Contact not found
  if (!contact) {
    console.log(
      `[AI] No contact config found for ${senderId}`
    );

    return null;
  }

  console.log(
    `[AI] Contact Matched → ${contact.name}`
  );

  // ── Build System Prompt ───────────────────────────────

  const systemPrompt =
    buildSystemPrompt(contact);

  // ── Build Message History ─────────────────────────────

  const messages = [
    {
      role: "system",
      content: systemPrompt,
    },

    ...messageHistory
      .slice(
        -AGENT_SETTINGS.context_window
      )
      .map((m) => ({
        role: m.fromMe
          ? "assistant"
          : "user",

        content: m.body,
      })),

    {
      role: "user",
      content: newMessage,
    },
  ];

  try {
    console.log(
      "🌐 Sending request to Groq..."
    );

    // ── GROQ API CALL ───────────────────────────────────

    const response =
      await client.chat.completions.create({
        model: GROQ_MODEL,

        messages,

        temperature: 0.85,

        max_tokens: 300,

        top_p: 0.95,
      });

    // ── Extract Reply ───────────────────────────────────

    const reply =
      response.choices?.[0]
        ?.message?.content?.trim();

    // Empty reply
    if (!reply) {
      console.log(
        "⚠️ Groq returned empty reply"
      );

      return null;
    }

    console.log(
      `🤖 AI Reply → ${reply}`
    );

    return reply;
  } catch (err) {
    console.log(
      "\n❌ Failed To Call Groq"
    );

    console.log(err.message);

    return null;
  }
}

// ── EXPORTS ──────────────────────────────────────────────

module.exports = {
  findContact,
  generateReply,
};