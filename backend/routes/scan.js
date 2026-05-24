const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const upload = require('../middleware/upload');

const router = express.Router();

const ID_PROMPT =
  'Analyze this ID card. Extract the Name, Age, and Gender. Return ONLY a valid JSON object in this exact format: { "name": "string", "age": number, "gender": "string" }. Do not include markdown formatting or backticks.';

function parseIdResponse(text) {
  const trimmed = text.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('No JSON found in model response');
  }
  const parsed = JSON.parse(jsonMatch[0]);
  if (!parsed.name || parsed.age == null || !parsed.gender) {
    throw new Error('Incomplete ID data extracted');
  }
  return {
    name: String(parsed.name),
    age: Number(parsed.age),
    gender: String(parsed.gender),
  };
}

router.post('/scan', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Image file is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured' });
    }

    const base64Image = req.file.buffer.toString('base64');
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const result = await model.generateContent([
      { text: ID_PROMPT },
      {
        inlineData: {
          mimeType: req.file.mimetype,
          data: base64Image,
        },
      },
    ]);

    const text = result.response.text();
    const patient = parseIdResponse(text);

    res.json(patient);
  } catch (error) {
    console.error('ID scan error:', error);
    res.status(500).json({
      error: 'Failed to scan ID card',
      details: error.message,
    });
  }
});

module.exports = router;
