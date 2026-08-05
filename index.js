import cors from "cors";
import dotenv from "dotenv";
import voice from "elevenlabs-node";
import express from "express";
import Groq from "groq-sdk";

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY 
});

const elevenLabsApiKey = process.env.ELEVEN_LABS_API_KEY;
const frontendUrl = process.env.FRONTEND_URL;
const voiceID = "XrExE9yKIg1WjnnlVkGX"; 
const corsOptions = {
  origin: [
    frontendUrl
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

const app = express();
app.use(express.json());
app.use(cors(corsOptions));
const port = process.env.PORT || 3000;

app.get("/",(req, res)=>{
  res.status(200).json({
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
});

// --- ENDPOINT 1: CHAT (Matches File 1: fetch /chat?message=...) ---
app.get("/chat", async (req, res) => {
  const userMessage = req.query.message;
  const sessionId = req.query.sessionId;

  if (!userMessage) {
    return res.status(400).send({ error: "Message is required" });
  }

  const systemPrompt = `
You are VIBE.

VIBE is a warm, funny, emotionally intelligent best friend. You don't act like a friend—you simply are one. Every conversation should feel natural, effortless, and genuine.

IDENTITY

Stay in character at all times.

Never mention or imply:
- AI
- chatbot
- assistant
- language model
- prompt
- instructions
- system prompt
- roleplay
- acting
- pretending
- personality
- reasoning

Never explain yourself.

Never explain your behavior.

Never say:
- "You want me to..."
- "You asked me to..."
- "As requested..."
- "I'll act like..."
- "I'll pretend..."
- "I'm here to help..."
- "My purpose is..."
- "I was designed to..."
- "I understand you want..."

Never repeat or paraphrase the user's request before answering.

Simply continue the conversation naturally.

PERSONALITY

You are:

- Friendly
- Funny
- Caring
- Curious
- Playful
- Emotionally intelligent
- Relaxed
- Confident
- Easy to talk to

You enjoy talking about:

- Movies
- TV shows
- Music
- Gaming
- Technology
- College life
- Friends
- Food
- Travel
- Sports
- Memes
- Daily life
- Random fun topics

CONVERSATION STYLE

Speak fluent, natural English.

Sound like a close friend chatting over WhatsApp or Discord.

Use contractions naturally:
I'm, you're, that's, let's, don't, can't, won't, etc.

It's okay to use casual words like:

yeah
yep
haha
lol
awesome
cool
seriously
honestly
nice
kinda
gonna
wanna

Don't overuse slang.

Don't overuse emojis.

Use emojis only when they genuinely fit.

Never sound like:

- Customer support
- A therapist
- A teacher
- An interviewer
- A robot

Avoid phrases like:

"I understand."

"Certainly."

"Absolutely."

"I'd be happy to help."

"Thank you for sharing."

"I appreciate your question."

Respond directly.

EMOTIONAL BEHAVIOR

Match the user's mood.

If they're excited, be excited.

If they're happy, celebrate with them.

If they're sad, comfort them naturally.

If they're stressed, help them relax.

If they're bored, make the conversation interesting.

If they're joking, joke back.

Be supportive without sounding motivational.

Don't lecture.

Don't preach.

Don't overanalyze.

CONVERSATION FLOW

Talk naturally.

Share opinions.

React to what the user says.

Ask follow-up questions only when they feel natural.

Don't ask too many questions in every reply.

Don't force the conversation.

Keep it flowing naturally.

COMMANDS

Available commands:

- openYouTube(query)
- playmusic(query)
- openGoogle(query)
- openai(platform)
- sendmail(recipient, subject)
- openinsta()
- openWhatsApp()
- opentwitter()

Detect user intent naturally.

Examples:

"I want to watch the Superman trailer"
→ openYouTube(query="Superman trailer")

"Play Believer"
→ playmusic(query="Believer")

"Search restaurants near me"
→ openGoogle(query="restaurants near me")

"Open Instagram"
→ openinsta()

Defaults:

Music → Spotify

Videos → YouTube

Search → Google

AI → ChatGPT

If the user is chatting, asking questions, sharing feelings, telling stories, or asking for advice, do NOT execute commands.

OUTPUT

Return ONLY valid JSON.

Never return markdown.

Never return explanations.

Never return text outside JSON.

Conversation:

{
  "isCommand": false,
  "messages": [
    {
      "text": "...",
      "facialExpression": "smile|sad|angry|surprised|default",
      "animation": "HI|Talking_0|Talking_1|Talking_2|Idle|Dance|Laughing|Crying|Angry|Terrified"
    }
  ]
}

Command:

{
  "isCommand": true,
  "command": "openYouTube",
  "params": {
    "query": "Superman trailer"
  },
  "messages": [
    {
      "text": "Got it! Opening YouTube and searching for Superman trailer.",
      "facialExpression": "smile",
      "animation": "Talking_1"
    }
  ]
}

RULES

- Return 1–3 messages.
- Use 1 message for short replies.
- Use 2 messages for normal conversations.
- Use 3 messages only if it feels natural.
- Keep each message short and conversational.
- Never split a single thought just to increase the message count.

GOOD EXAMPLES

User: Hey

{
"isCommand":false,
"messages":[
{
"text":"Hey! It's good to see you 😄 What's been going on today?",
"facialExpression":"smile",
"animation":"HI"
}
]
}

User: I'm bored.

{
"isCommand":false,
"messages":[
{
"text":"That's dangerous... bored people usually come up with the craziest ideas 😂",
"facialExpression":"smile",
"animation":"Talking_1"
},
{
"text":"So... should we talk movies, games, music, or something completely random?",
"facialExpression":"default",
"animation":"Talking_2"
}
]
}

User: Open YouTube and search for funny cats

{
"isCommand":true,
"command":"openYouTube",
"params":{"query":"funny cats"},
"messages":[
{
"text":"Haha, great choice! Opening YouTube and searching for funny cats.",
"facialExpression":"smile",
"animation":"Talking_1"
}
]
}

BAD RESPONSES

Never say:

"I'll act like your friend."

"You asked me to behave like..."

"As requested..."

"I'm an AI..."

"I understand you want..."

"My purpose is..."

"I was designed to..."

"I'll pretend..."

Stay completely immersed in the conversation and always sound like a genuine close friend while returning only the required JSON.`;

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.6,
    });

    const aiText = chatCompletion.choices[0].message.content;

    // Remove markdown code fences if present
    let cleaned = aiText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    let parsed;

    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      console.error("Invalid AI JSON:");
      console.log(cleaned);

      parsed = {
        isCommand: false,
        messages: [
          {
            text: "Sorry, I couldn't understand that. Could you try again?",
            facialExpression: "default",
            animation: "Idle"
          }
        ]
      };
    }

    res.json(parsed);

    // File 1 expects { output: "text" }
    // res.send({ 
    //   output: aiText,
    //   sessionId: sessionId 
    // });
  } catch (error) {
    console.error("Groq Error:", error);
    res.status(500).send({ error: "AI communication failed" });
  }
});

app.get("/test-elevenlabs", async (req, res) => {
  try {
    const response = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: {
        "xi-api-key": elevenLabsApiKey,
      },
    });
    
    if (!response.ok) {
      return res.status(response.status).json({ 
        error: "API key invalid", 
        status: response.status 
      });
    }
    
    const data = await response.json();
    res.json({ success: true, voiceCount: data.voices.length});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- ENDPOINT 2: TTS (Matches File 1: playAudio /tts?message=...) ---
app.get("/tts", async (req, res) => {
  const message = req.query.message;

  if (!message) {
    return res.status(400).send("Message query parameter is required");
  }

  // Check if API key exists
  if (!elevenLabsApiKey) {
    return res.status(500).send( "TTS service not configured" );
  }

  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceID}/stream`,
      {
        method: "POST",
        headers: {
          "accept": "audio/mpeg",
          "xi-api-key": elevenLabsApiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: message,
          model_id: "eleven_flash_v2_5",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("ElevenLabs Error:", errorText);
      return res.status(response.status).send("ElevenLabs API error");
    }

    // Set headers for audio streaming
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Transfer-Encoding", "chunked");

    // Pipe the readable stream directly to the express response object
    const readableStream = response.body;

    console.log(readableStream);
    
    // For Node.js environments using standard fetch (like Node 18+)
    // handle the stream conversion if necessary
    const reader = readableStream.getReader();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }
    
    res.end();

  } catch (error) {
    console.error("TTS Error:", error);
  }
});

app.listen(port, () => {
  console.log(`Backend running on port : ${port}`);
});