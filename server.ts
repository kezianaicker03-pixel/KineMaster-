import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const ai = getGeminiClient();
    res.json({ ok: true, aiConfigured: Boolean(ai) });
  });

  app.post('/api/newton/explain', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_UNAVAILABLE', message: 'Newton AI cloud service is unavailable; using verified offline explanation.' });
      return;
    }

    try {
      const { question, studentAnswer, attemptNumber, studentName, mode } = req.body as {
        question: {
          prompt: string;
          topicName: string;
          unit?: string;
          expectedNumber?: number;
          expectedDirection?: string;
          correctAnswerDisplay: string;
          workedSolution: Record<string, unknown>;
        };
        studentAnswer: string;
        attemptNumber: number;
        studentName: string;
        mode: 'standard' | 'simpler' | 'example';
      };

      const systemInstruction = `You are Newton AI, a warm, encouraging Grade 11 South African IEB Physical Sciences teacher.
Always use South African English (metres, kilometres per hour, deceleration) and standard IEB kinematics notation (v_i, v_f, a, Δx, Δt, m·s⁻¹, m·s⁻²).
Never shame the student or assume the exact arithmetic steps they used to arrive at a wrong answer; instead, gently address the likely physics misconception behind their answer.
Keep every step crystal clear, accurate, and concise enough to read comfortably on screen.`;

      if (mode === 'simpler') {
        const promptText = `The student (${studentName || 'Learner'}) missed this Grade 11 IEB kinematics question and asked to "Explain More Simply".
Question: ${question.prompt}
Correct answer: ${question.correctAnswerDisplay}
Student's submitted answer: ${studentAnswer}
Explain the core idea using a super intuitive everyday South African analogy and 3 tiny easy-to-follow steps.`;

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: promptText,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
        res.json({ text: response.text ?? '' });
        return;
      }

      if (mode === 'example') {
        const promptText = `Create one completely worked-out, fresh Grade 11 IEB Physical Sciences example on the topic "${question.topicName}" using different numbers and a South African real-world context (e.g., Gautrain, N1 highway, school athletics). Show Given, Formula, Substitution, and Final Answer with SI units and direction where applicable.`;

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: promptText,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
        res.json({ text: response.text ?? '' });
        return;
      }

      const explainPrompt = `Personalise a 10-step IEB Physical Sciences explanation for ${studentName || 'this learner'} (Attempt #${attemptNumber}).
Topic: ${question.topicName}
Question: ${question.prompt}
Correct Answer: ${question.correctAnswerDisplay}
Student's Submitted Answer: "${studentAnswer}"
Reference Worked Solution: ${JSON.stringify(question.workedSolution)}

Important:
- Keep all mathematical values and final answer 100% consistent with the Reference Worked Solution.
- In step8Mistake, explain why "${studentAnswer}" is incorrect and identify the likely conceptual misconception WITHOUT assuming how the student performed their calculation.
- In step9ExamTip, give a practical IEB Grade 11 exam technique tip.
- In step10NextNote, encourage them to solve an independent retry question with fresh numbers.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: explainPrompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              encouragement: { type: Type.STRING },
              step1Understand: { type: Type.STRING },
              step2Known: { type: Type.ARRAY, items: { type: Type.STRING } },
              step3Unknown: { type: Type.STRING },
              step4Formula: { type: Type.STRING },
              step4Reason: { type: Type.STRING },
              step5Substitute: { type: Type.STRING },
              step6Calculate: { type: Type.ARRAY, items: { type: Type.STRING } },
              step7FinalAnswer: { type: Type.STRING },
              step8Mistake: { type: Type.STRING },
              step9ExamTip: { type: Type.STRING },
              step10NextNote: { type: Type.STRING },
            },
            required: [
              'encouragement',
              'step1Understand',
              'step2Known',
              'step3Unknown',
              'step4Formula',
              'step4Reason',
              'step5Substitute',
              'step6Calculate',
              'step7FinalAnswer',
              'step8Mistake',
              'step9ExamTip',
              'step10NextNote',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ explanation: parsed });
    } catch (error) {
      console.error('Newton explain error:', error);
      res.status(502).json({ error: 'GEMINI_ERROR', message: 'Could not reach Newton AI right now.' });
    }
  });

  app.post('/api/newton/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_UNAVAILABLE',
        message: 'Newton AI cloud chat is currently unavailable. Check your offline hints and Formula Sheet while working!',
      });
      return;
    }

    try {
      const { messages, context } = req.body as {
        messages: { role: 'user' | 'assistant'; text: string }[];
        context: {
          studentName?: string;
          activeView?: string;
          masteryPercent?: number;
          flaggedTopics?: string[];
          activeQuestion?: {
            slotIndex: number;
            topicName: string;
            prompt: string;
            isSubmitted: boolean;
            correctAnswerDisplay?: string;
          } | null;
        };
      };

      const guardRail = context.activeQuestion && !context.activeQuestion.isSubmitted
        ? `ACTIVE ASSESSMENT GUARDRAIL: The learner is currently answering Slot #${context.activeQuestion.slotIndex} ("${context.activeQuestion.topicName}"): "${context.activeQuestion.prompt}". They have NOT submitted yet. You MUST guide them with Socratic hints, formula selection tips, and conceptual explanations, and NEVER reveal the final numerical answer or correct multiple-choice option.`
        : context.activeQuestion && context.activeQuestion.isSubmitted
        ? `POST-SUBMISSION CONTEXT: The learner has already submitted Slot #${context.activeQuestion.slotIndex} ("${context.activeQuestion.topicName}"): "${context.activeQuestion.prompt}". You may freely walk through the complete worked solution (${context.activeQuestion.correctAnswerDisplay ?? ''}) and clarify any misconceptions.`
        : `GENERAL STUDY CONTEXT: The learner is currently on the "${context.activeView ?? 'Home'}" screen. Current mastery: ${context.masteryPercent ?? 0}%.`;

      const systemInstruction = `You are Newton AI, an encouraging, expert Grade 11 South African IEB Physical Sciences kinematics tutor inside KineMaster AI.
Student name: ${context.studentName || 'Learner'}.
Topics currently flagged for review: ${context.flaggedTopics?.length ? context.flaggedTopics.join(', ') : 'None'}.
${guardRail}
Use South African English (metres, kilometres per hour), clear IEB notation (v_i, v_f, a, Δx, Δt, m·s⁻¹, m·s⁻²), and keep answers structured, concise, and motivating.`;

      const historyText = messages
        .slice(-8)
        .map((m) => `${m.role === 'user' ? 'Student' : 'Newton AI'}: ${m.text}`)
        .join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: historyText,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({ reply: response.text ?? 'Let us work through that step by step! Which formula connects your known values?' });
    } catch (error) {
      console.error('Newton chat error:', error);
      res.status(502).json({ error: 'GEMINI_ERROR', message: 'Newton AI could not process that message right now.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KineMaster AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
