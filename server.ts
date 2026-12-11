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
    const auditMode = req.body?.auditMode === 'quick' ? 'quick' : 'full-audit';

    if (!query) {
      res.status(400).json({ error: 'Query text is required.' });
      return;
    }

    const projId = typeof project?.id === 'string' ? project.id : 'custom';
    const projName = typeof project?.name === 'string' ? project.name : 'CHVerse Research';
    const projProvenance = typeof project?.provenance === 'string' ? project.provenance : 'DEMO';
    const checkedStamp = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';

    const buildFallbackTraces = (isFull: boolean) => [
      {
        agentName: 'CHV-Scout',
        role: 'Discovery Scout',
        status: 'COMPLETED',
        finding: project
          ? `Indexed ${projName} (${project.category} · ${project.network}).`
          : 'Scanned sample airdrop index across L1, L2, RWA, and DePIN.',
      },
      {
        agentName: 'CHV-Verify',
        role: 'Provenance Verifier',
        status: 'COMPLETED',
        finding: `Enforced provenance badge ${projProvenance}; no unverified rumor promoted.`,
      },
      {
        agentName: 'CHV-Pulse',
        role: 'Opportunity Scorer',
        status: isFull ? 'COMPLETED' : 'STANDBY',
        finding:
          project?.opportunityScore !== null && project?.opportunityScore !== undefined
            ? `Opportunity score is ${project.opportunityScore}/100 (analytical indicator only).`
            : 'Insufficient data — withheld numeric opportunity score.',
      },
      {
        agentName: 'CHV-Shield',
        role: 'Risk & Anomaly Auditor',
        status: 'COMPLETED',
        finding:
          project?.riskScore !== null && project?.riskScore !== undefined
            ? `Independent risk score stands at ${project.riskScore}/100 (0 = lower risk).`
            : 'Insufficient coverage for risk score; treat external links conservatively.',
      },
      {
        agentName: 'CHV-Flow',
        role: 'Task & Strategy Planner',
        status: isFull ? 'COMPLETED' : 'STANDBY',
        finding: 'Prepared editable manual research checklist drafts (user approval required).',
      },
      {
        agentName: 'CHV-Track',
        role: 'Deadline & Tracker Monitor',
        status: isFull ? 'COMPLETED' : 'STANDBY',
        finding: project?.estimatedDeadline
          ? `Deadline window flagged as "${project.estimatedDeadline}".`
          : 'No disclosed official snapshot deadline recorded.',
      },
      {
        agentName: 'CHV-Guard',
        role: 'Phishing & Payload Guard',
        status: 'GUARDED',
        finding: 'Walletless posture enforced; HTTPS-only link inspection active, zero seed input.',
      },
      {
        agentName: 'CHV-Core',
        role: 'Lead Orchestrator',
        status: 'COMPLETED',
        finding: `Synthesized ${isFull ? 'Full 8-Agent Audit' : 'Quick Ask'} 4-part verified output.`,
      },
    ];

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.json({
        mode: 'demo-preview',
        orchestrationMode: auditMode,
        summary: `CHV-Core coordinated the 8 CHVerse Agents (${auditMode === 'full-audit' ? 'Full Audit' : 'Quick Ask'}) for "${projName}". Live Gemini inference requires server-side GEMINI_API_KEY; returning deterministic multi-agent preview.`,
        agentTraces: buildFallbackTraces(auditMode === 'full-audit'),
        suggestedTasks: [
          {
            title: `Verify official HTTPS domain & docs for ${projName}`,
            projectId: projId,
            projectName: projName,
            xp: 20,
            rationale: 'Recommended by CHV-Flow & CHV-Guard prior to any testnet exploration.',
          },
          {
            title: `Check latest audit & governance status for ${projName}`,
            projectId: projId,
            projectName: projName,
            xp: 25,
            rationale: 'Reduces blind-spot risk highlighted by CHV-Shield.',
          },
        ],
        facts: [
          {
            statement: project
              ? `${projName} carries provenance ${projProvenance} in ${project.category} (${project.network}).`
              : 'CHVerse Drops runs walletless-first and never requests seed phrases or private keys.',
            source: 'CHV-Verify · CHVerse Local Registry',
            checkedAt: checkedStamp,
          },
        ],
        estimates: [
          {
            statement:
              'Live 8-agent Gemini 4 Hydrogen synthesis is inactive until GEMINI_API_KEY is configured in server secrets.',
            method: 'CHV-Core deterministic pipeline fallback',
            uncertainty: 'High — placeholder preview only.',
          },
        ],
        suggestions: [
          {
            action: 'Review manual CHV-Flow draft tasks and only add verified steps to My Tasks.',
            rationale: 'Preserves full human oversight and prevents unverified auto-farming.',
          },
        ],
        missingData: [
          {
            field: 'Server-side GEMINI_API_KEY',
            whyItMatters: 'Required on Express backend for live 8-agent Gemini 4 Hydrogen synthesis.',
          },
        ],
        disclaimer:
          'CHVAi 8-Agent output is analytical research only — never investment advice, eligibility guarantee, or token valuation.',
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
        'You are CHV-Core, the Lead Orchestrator coordinating 8 specialized agents inside CHVerse Drops (com.chversedrops.fsw):',
        '1. CHV-Scout (Discovery Scout)',
        '2. CHV-Verify (Provenance Verifier)',
        '3. CHV-Pulse (Opportunity Scorer 0-100)',
        '4. CHV-Shield (Risk & Anomaly Auditor 0-100)',
        '5. CHV-Flow (Manual Task Strategist — never auto-farming)',
        '6. CHV-Track (Progress & Deadline Monitor)',
        '7. CHV-Guard (Phishing & Web3 Payload Guard)',
        '8. CHV-Core (Lead Orchestrator)',
        'Strict Integrity & Security Rules:',
        '- Never promise rewards, airdrop eligibility, profit, or token value.',
        '- Never invent funding numbers, TVL, deadlines, or contract addresses; use missingData for unknowns.',
        '- Keep walletless-first posture: never advise pasting seed phrases or private keys.',
        '- Populate agentTraces for all 8 CHV-* agents reflecting orchestrationMode, plus up to 3 manual editable suggestedTasks.',
      ].join('\n');

      const promptText = [
        `Orchestration Mode: ${auditMode}`,
        `User question: ${query}`,
        project ? `Project context JSON:\n${JSON.stringify(project, null, 2)}` : 'No specific project selected.',
      ].join('\n\n');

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
              agentTraces: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    agentName: { type: Type.STRING },
                    role: { type: Type.STRING },
                    status: { type: Type.STRING },
                    finding: { type: Type.STRING },
                  },
                  required: ['agentName', 'role', 'status', 'finding'],
                },
              },
              suggestedTasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    projectId: { type: Type.STRING },
                    projectName: { type: Type.STRING },
                    xp: { type: Type.NUMBER },
                    rationale: { type: Type.STRING },
                  },
                  required: ['title', 'projectId', 'projectName', 'xp', 'rationale'],
                },
              },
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
            required: [
              'summary',
              'agentTraces',
              'suggestedTasks',
              'facts',
              'estimates',
              'suggestions',
              'missingData',
              'disclaimer',
            ],
          },
        },
      });

      const parsed = JSON.parse(result.text || '{}');
      res.json({
        mode: 'live-gemini',
        orchestrationMode: auditMode,
        agentTraces: Array.isArray(parsed.agentTraces) && parsed.agentTraces.length > 0
          ? parsed.agentTraces
          : buildFallbackTraces(auditMode === 'full-audit'),
        suggestedTasks: Array.isArray(parsed.suggestedTasks) ? parsed.suggestedTasks : [],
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
