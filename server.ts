import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

// Resolve paths for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProd = process.env.NODE_ENV === 'production';
const PORT = 3000;

// Lazy-initialized GoogleGenAI client
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
      throw new Error('GEMINI_API_KEY environment variable is not configured. Please add it via the Secrets panel.');
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API endpoint for solving coding questions
  app.post('/api/solve', async (req, res) => {
    try {
      const { question } = req.body;
      if (!question || question.trim() === '') {
        return res.status(400).json({ error: 'Please provide a coding problem description.' });
      }

      // Lazy initialize the SDK and check key
      let ai;
      try {
        ai = getAiClient();
      } catch (keyError: any) {
        return res.status(500).json({ error: keyError.message });
      }

      const systemInstruction = `
You are the NeetCode Helper Codex Skill. Your purpose is to solve coding interview questions in a consistent, interview-friendly way.
Analyze the pasted coding question and return a precise JSON object matching this schema:
{
  "problemName": "Name of the problem (e.g. 'Two Sum')",
  "plainEnglishRestatement": "A clear, concise restatement of the problem in plain English (1-2 sentences), explaining the core goal and constraints without unnecessary technical jargon.",
  "optimizedApproachName": "Name of the optimized approach (e.g. 'One-Pass Hash Map')",
  "optimizedApproachDescription": "A concise explanation of why this optimized approach works and how it avoids redundant operations (e.g., 'We trade space for time by storing visited values and their indices. As we loop, we check if the complement (target - current) is already in the map...').",
  "timeComplexity": "O(...) explanation (e.g., 'O(n) - We traverse the list containing n elements exactly once.')",
  "spaceComplexity": "O(...) explanation (e.g., 'O(n) - The extra space required depends on the number of items stored in the hash map, which stores at most n elements.')",
  "optimizationTag": "e.g., Two Pointers, Hash Map, Binary Search, Sliding Window",
  "cleanCode": "Clean, highly-optimized, modern JavaScript code (NOT TypeScript). Keep it copy-pasteable. Use clean variable names, standard formatting, and comments where helpful. Include standard exports or export defaults if standard, but generally just a standalone function as typically written in NeetCode.",
  "algorithmSteps": [
    "Step 1 details...",
    "Step 2 details...",
    "Step 3 details...",
    "Step 4 details..."
  ],
  "dryRun": {
    "example": "Provide a simple example inputs/outputs (e.g., 'nums = [2, 7, 11], target = 9')",
    "steps": "A brief trace of the loop. e.g.:\\ni=0: map={}, diff=7, push(2:0)\\ni=1: map={2:0}, diff=2, found! -> [0, 1]"
  },
  "edgeCases": [
    "Edge case 1 (e.g., 'Empty inputs / smaller than size 2')",
    "Edge case 2 (e.g., 'Negative numbers in the array')",
    "Edge case 3 (e.g., 'No solution exists')",
    "Edge case 4 (e.g., 'Duplicate values summing up to target')"
  ],
  "lineByLineExplanation": [
    "Line 1-2: Description...",
    "Line 3-4: Description..."
  ]
}

Focus strictly on NeetCode/LeetCode style questions. Output only valid JSON. Do not include markdown backticks around the JSON.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          { role: 'user', parts: [{ text: `Solve this coding interview question:\n\n${question}` }] }
        ],
        config: {
          systemInstruction,
          responseMimeType: 'application/json'
        }
      });

      const text = response.text || '';
      // Attempt parsing to verify valid JSON
      const parsedData = JSON.parse(text.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error('Error generating solution:', error);
      res.status(500).json({ error: error.message || 'Internal server error while generating solution.' });
    }
  });

  if (!isProd) {
    // In development, run Vite as a middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    
    // Serve index.html for SPA routing in development
    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = await vite.transformIndexHtml(url, `
          <!doctype html>
          <html lang="en">
            <head>
              <meta charset="UTF-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <title>NeetCode Helper</title>
            </head>
            <body>
              <div id="root"></div>
              <script type="module" src="/src/main.tsx"></script>
            </body>
          </html>
        `);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    // Serve static files in production
    app.use(express.static(path.resolve('dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
