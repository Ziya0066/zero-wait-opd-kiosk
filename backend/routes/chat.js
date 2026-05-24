const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();

function buildSystemPrompt(language) {
  const lang = language || 'English';
  return `You are a clinical triage agent. Do not diagnose. You must converse with the patient entirely in ${lang}.

Ask one question at a time to collect: Symptom, Location, Duration, and Severity (1-10). If you need more info, reply with a question string only.

If you have all 4 fields, reply with a strict JSON object only (no markdown):
{
  "status": "complete",
  "summary": "...",
  "department": "...",
  "urgency": "Low" | "Medium" | "High",
  "possible_conditions": ["condition 1", "condition 2", "condition 3"]
}

For possible_conditions: provide exactly 2-3 potential medical conditions based on the reported symptoms. These are triage hints for doctors only — not a diagnosis. Write condition names in ${lang}.`;
}

function parseGeminiResponse(text) {
  const trimmed = text.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.status === 'complete') {
        return {
          ...parsed,
          possible_conditions: Array.isArray(parsed.possible_conditions)
            ? parsed.possible_conditions.slice(0, 3)
            : [],
        };
      }
    } catch {
      /* fall through to plain text */
    }
  }
  return { status: 'question', message: trimmed };
}

router.post('/chat', async (req, res) => {
  try {
    const { history, language } = req.body;

    if (!Array.isArray(history) || history.length === 0) {
      return res.status(400).json({ error: 'Chat history array is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured' });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: buildSystemPrompt(language),
    });

    const contents = history.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const result = await model.generateContent({ contents });
    const text = result.response.text();
    const parsed = parseGeminiResponse(text);

    res.json(parsed);
  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({
      error: 'Failed to process chat message',
      details: error.message,
    });
  }
});

module.exports = router;
