import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, Type } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const docsDir = path.resolve(process.cwd(), 'docs');
  const referencePreviewDir = path.resolve(process.cwd(), 'reference/preview');

  if (fs.existsSync(docsDir)) {
    app.use('/docs', express.static(docsDir));
  }
  if (fs.existsSync(referencePreviewDir)) {
    app.use('/reference/preview', express.static(referencePreviewDir));
  }

  app.post('/api/chvai', async (req, res) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const project = req.body?.project ?? null;

    if (!query) {
      res.status(400).json({ error: 'Query text is required.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.json({
        mode: 'demo-preview',
        summary:
          'GEMINI_API_KEY is not configured in server secrets yet. Returning a deterministic structured preview so you can inspect the CHVAi 4-part contract.',
        facts: [
          {
            statement: project
              ? `${project.name} is tagged as ${project.provenance} in ${project.category} (${project.network}).`
              : 'CHVerse Drops runs walletless by default and never asks for seed phrases or private keys.',
            source: 'CHVerse Local Blueprint Registry',
            checkedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
          },
        ],
        estimates: [
          {
            statement:
              'Live AI synthesis requires GEMINI_API_KEY configured via AI Studio Secrets; estimates shown here are structural placeholders.',
            method: 'Local deterministic fallback',
            uncertainty: 'High — no live LLM inference occurred.',
          },
        ],
        suggestions: [
          {
            action: 'Verify primary domains and smart contract audit reports before interacting.',
            rationale: 'Prevents phishing exposure and unverified token approvals.',
          },
        ],
        missingData: [
          {
            field: 'Server-side GEMINI_API_KEY',
            whyItMatters: 'Required on the Express backend to generate live Gemini 4 Hydrogen research briefs.',
          },
        ],
        disclaimer:
          'Analytical research output only. Not investment advice, eligibility guarantee, or token valuation.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'You are CHVAi, the non-financial Web3 airdrop research analyst inside CHVerse Drops.',
        'Strict Rules:',
        '1. Never promise rewards, eligibility, token value, or financial returns.',
        '2. Never invent funding numbers, TVL, deadlines, or contract addresses.',
        '3. If a field is unknown or missing, explicitly list it under missingData and explain why it matters.',
        '4. Separate Observed Facts, Model Estimates, and Actionable Non-Financial Suggestions.',
      ].join('\n');

      const promptText = project
        ? `User question: ${query}\n\nProject context JSON:\n${JSON.stringify(project, null, 2)}`
        : `User question: ${query}`;

      const result = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              facts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    statement: { type: Type.STRING },
                    source: { type: Type.STRING },
                    checkedAt: { type: Type.STRING },
                  },
                  required: ['statement', 'source', 'checkedAt'],
                },
              },
              estimates: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    statement: { type: Type.STRING },
                    method: { type: Type.STRING },
                    uncertainty: { type: Type.STRING },
                  },
                  required: ['statement', 'method', 'uncertainty'],
                },
              },
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    action: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                  },
                  required: ['action', 'rationale'],
                },
              },
              missingData: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    field: { type: Type.STRING },
                    whyItMatters: { type: Type.STRING },
                  },
                  required: ['field', 'whyItMatters'],
                },
              },
              disclaimer: { type: Type.STRING },
            },
            required: ['summary', 'facts', 'estimates', 'suggestions', 'missingData', 'disclaimer'],
          },
        },
      });

      const parsed = JSON.parse(result.text || '{}');
      res.json({
        mode: 'live-gemini',
        ...parsed,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown Gemini server error';
      res.status(502).json({
        error: `CHVAi backend error: ${message}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CHVerse Drops server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
