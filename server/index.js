import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import OpenAI from 'openai';

const app = express();
const port = process.env.PORT || 5178;

app.use(cors({ origin: ['http://localhost:5173'] }));
app.use(bodyParser.json());

const apiKey = process.env.GIGACHAT_API_KEY || process.env.OPENAI_API_KEY;
if (!apiKey) {
    console.warn('Warning: GIGACHAT_API_KEY / OPENAI_API_KEY is not set. Proxy will return 500 on requests.');
}

const client = new OpenAI({ apiKey });

app.post('/api/gigachat', async (req, res) => {
    const { messages = [], options = {} } = req.body;
    const model = options.model || process.env.GIGACHAT_MODEL || 'gpt-4o-mini';

    if (!apiKey) {
        return res.status(500).json({ error: 'Missing server API key: set GIGACHAT_API_KEY or OPENAI_API_KEY' });
    }

    try {
        const chatResp = await client.chat.completions.create({
            model,
            messages: messages.map(m => ({ role: m.role, content: m.content })),
            temperature: options.temperature ?? 0.2,
            max_tokens: options.max_tokens ?? 800
        });

        // Pass through the response structure so the frontend can consume it similarly to the mock
        return res.json(chatResp);
    } catch (err) {
        console.error('Gigachat proxy error:', err);
        return res.status(500).json({ error: String(err) });
    }
});

app.listen(port, () => {
    console.log(`Gigachat proxy listening at http://localhost:${port}`);
});
