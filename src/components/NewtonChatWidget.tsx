import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, X, Loader2 } from 'lucide-react';
import type { AppView, ChatMessage, PhysicsQuestion } from '../types/kinematics';
import { NewtonAvatar } from './NewtonAvatar';

interface Props {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  studentName: string;
  activeView: AppView;
  masteryPercent: number;
  flaggedTopics: string[];
  activeQuestion: PhysicsQuestion | null;
  isCurrentQuestionSubmitted: boolean;
}

export const NewtonChatWidget: React.FC<Props> = ({
  isOpen,
  onToggle,
  studentName,
  activeView,
  masteryPercent,
  flaggedTopics,
  activeQuestion,
  isCurrentQuestionSubmitted,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I am Newton AI, your Grade 11 IEB Kinematics tutor. Ask me about formulas, velocity-time graphs, or any concept you want to master.',
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/newton/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          context: {
            studentName,
            activeView,
            masteryPercent,
            flaggedTopics,
            activeQuestion: activeQuestion
              ? {
                  slotIndex: activeQuestion.slotIndex,
                  topicName: activeQuestion.topicName,
                  prompt: activeQuestion.prompt,
                  isSubmitted: isCurrentQuestionSubmitted,
                  correctAnswerDisplay: isCurrentQuestionSubmitted
                    ? activeQuestion.correctAnswerDisplay
                    : undefined,
                }
              : null,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Chat error');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          timestamp: Date.now(),
        },
      ]);
    } catch {
      const offlineReply = buildOfflineTutorReply(trimmed, activeQuestion, isCurrentQuestionSubmitted);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: offlineReply,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const quickPrompts = activeQuestion && !isCurrentQuestionSubmitted
    ? [
        'Which formula fits this question?',
        'Give me a small hint without spoiling the answer.',
        'How do I check the direction or SI units?',
      ]
    : [
        'Explain gradients vs areas on v–t graphs.',
        'How do I convert km·h⁻¹ to m·s⁻¹?',
        'Give me an IEB exam strategy for braking problems.',
      ];

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="flex h-[500px] max-h-[78vh] w-[92vw] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-slate-700 bg-[#080F24] shadow-2xl"
          >
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#0B132B] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <NewtonAvatar size="sm" />
                <div>
                  <div className="font-display text-sm font-bold text-white">Newton AI Tutor</div>
                  <div className="text-[11px] text-sky-300">
                    {activeQuestion && !isCurrentQuestionSubmitted
                      ? `Hint Mode · Slot ${activeQuestion.slotIndex}`
                      : 'IEB Kinematics Coach'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label="Close Newton AI chat"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-sky-500 text-slate-950 font-medium'
                        : 'border border-slate-800 bg-[#0E1836] text-slate-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex items-center gap-2 text-xs text-sky-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Newton AI is thinking…</span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick Prompts */}
            <div className="border-t border-slate-800/80 bg-[#070E23] px-3 py-2 flex gap-1.5 overflow-x-auto">
              {quickPrompts.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => sendMessage(qp)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] text-slate-300 hover:border-sky-400/50 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {qp}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2 border-t border-slate-800 bg-[#0B132B] p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Newton AI about kinematics…"
                className="flex-1 rounded-xl border border-slate-700 bg-[#060B19] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-slate-950 hover:bg-sky-400 disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => onToggle(!isOpen)}
        className="inline-flex items-center gap-2.5 rounded-full border border-sky-400/40 bg-gradient-to-r from-sky-500 to-violet-600 px-4 py-3 text-xs font-bold text-white shadow-xl shadow-sky-500/20 hover:from-sky-400 hover:to-violet-500 transition-all cursor-pointer whitespace-nowrap shrink-0"
      >
        <MessageSquare className="h-4 w-4" />
        <span>{isOpen ? 'Hide Newton AI' : 'Ask Newton AI'}</span>
      </button>
    </div>
  );
};

function buildOfflineTutorReply(
  questionText: string,
  activeQ: PhysicsQuestion | null,
  isSubmitted: boolean
): string {
  const lower = questionText.toLowerCase();
  if (activeQ && !isSubmitted) {
    return `Here is a Socratic hint for "${activeQ.topicName}":\n${activeQ.hint}\n\nList your known values with SI units first, then pick the formula from the Formula Sheet that connects them!`;
  }
  if (activeQ && isSubmitted) {
    return `For "${activeQ.topicName}", the key equation is ${activeQ.workedSolution.step4Formula}. Substituting gives ${activeQ.workedSolution.step5Substitute}, leading to ${activeQ.workedSolution.step7FinalAnswer}.`;
  }
  if (lower.includes('km') || lower.includes('convert')) {
    return 'To convert km·h⁻¹ to m·s⁻¹, divide by 3,6 (because 1 000 m ÷ 3 600 s = 1 ÷ 3,6). To convert m·s⁻¹ to km·h⁻¹, multiply by 3,6.';
  }
  if (lower.includes('graph') || lower.includes('area') || lower.includes('gradient')) {
    return 'Quick graph rule:\n• x–t graph: Gradient = velocity.\n• v–t graph: Gradient = acceleration, and Area under the curve = displacement (Δx).';
  }
  return 'Great question! Always start every Grade 11 IEB kinematics problem by choosing a positive direction, listing v_i, v_f, a, Δx, and Δt, and selecting the equation that omits the unused variable.';
}
