import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = process.env.PORT || 8080;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/healthz', (_req, res) => res.json({ ok: true }));

app.post('/api/analyze', async (req, res) => {
  const text = String(req.body?.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Missing text' });
  if (!process.env.OPENROUTER_API_KEY || !process.env.OPENROUTER_MODEL) {
    return res.status(500).json({ error: 'Missing OpenRouter configuration' });
  }

  const prompt = `You are Reality Checkpoint, an AI auditor for AI-generated updates and plans.
Analyze the user's text and return strict JSON with this schema:
{
  "headline": string,
  "trustScore": number, // 0-100
  "summary": string,
  "riskyClaims": [{"claim": string, "risk": "low"|"medium"|"high", "why": string, "proofNeeded": string}],
  "missingChecks": [string],
  "nextActions": [string],
  "markdownReport": string
}
Focus on overclaims, hidden assumptions, fake certainty, missing metrics, missing verification commands, deployment gaps, and AI-agent failure modes. Be concrete and useful. If the text is already cautious, say so.`;

  const r = await fetch(`${process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'HTTP-Referer': process.env.APP_BASE_URL || 'https://reality-checkpoint.invalid',
      'X-Title': 'Reality Checkpoint'
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: text }
      ]
    })
  });

  const raw = await r.text();
  if (!r.ok) {
    return res.status(502).json({ error: 'Upstream AI request failed', details: raw.slice(0, 1200) });
  }

  try {
    const parsed = JSON.parse(raw);
    const content = parsed?.choices?.[0]?.message?.content;
    const data = typeof content === 'string' ? JSON.parse(content) : content;
    return res.json(data);
  } catch (err) {
    return res.status(502).json({ error: 'Failed to parse model output', details: raw.slice(0, 1200) });
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
  console.log(`Reality Checkpoint listening on ${port}`);
});
