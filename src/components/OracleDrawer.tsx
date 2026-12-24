import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, User, X } from 'lucide-react';
import type { BotMessage, MoveItem, RoundCommitment, RoundResult } from '../types/game';
import { answerQuestion, buildDefaultSuggestions } from '../game/oracle';

interface OracleDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  moves: MoveItem[];
  currentCommitment: RoundCommitment | null;
  lastResult: RoundResult | null;
}

/**
 * Lightweight safe inline markdown renderer supporting **bold**, *italic*, `code`,
 * and bullet lists without dangerouslySetInnerHTML.
 */
function RichMessage({ text }: { text: string }) {
  const renderInline = (line: string, keyPrefix: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
    return parts.map((part, idx) => {
      const k = `${keyPrefix}_${idx}`;
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={k} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={k}
            className="rounded bg-slate-950/80 px-1.5 py-0.5 font-mono text-[11px] text-cyan-300 border border-slate-700/60"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <em key={k} className="italic text-slate-300">
            {part.slice(1, -1)}
          </em>
        );
      }
      return <span key={k}>{part}</span>;
    });
  };

  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith('- ')) {
          return (
            <div key={i} className="flex gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/80" />
              <span>{renderInline(trimmed.slice(2), `li_${i}`)}</span>
            </div>
          );
        }
        return <p key={i}>{renderInline(trimmed, `p_${i}`)}</p>;
      })}
    </div>
  );
}

export function OracleDrawer({
  isOpen,
  onClose,
  moves,
  currentCommitment,
  lastResult,
}: OracleDrawerProps) {
  const [messages, setMessages] = useState<BotMessage[]>(() => [
    {
      id: 'welcome',
      role: 'bot',
      tag: 'Oracle Online',
      text: `Ask me anything about this **${moves.length}-move** arena in plain English! I track your custom move list & drag-and-drop order live.`,
      timestamp: Date.now(),
      suggestions: buildDefaultSuggestions(moves),
    },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync welcome suggestion chips when moves change and user hasn't chatted yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [
          {
            ...prev[0],
            text: `Ask me anything about this **${moves.length}-move** arena in plain English! I track your custom move list & drag-and-drop order live.`,
            suggestions: buildDefaultSuggestions(moves),
          },
        ];
      }
      return prev;
    });
  }, [moves]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [isOpen]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, thinking]);

  const ask = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || thinking) return;

    const userMsg: BotMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    // Subtle natural response beat
    setTimeout(() => {
      const reply = answerQuestion(trimmed, { moves, currentCommitment, lastResult });
      const botMsg: BotMessage = {
        id: `b_${Date.now()}`,
        role: 'bot',
        tag: reply.tag,
        text: reply.text,
        suggestions: reply.suggestions,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setThinking(false);
    }, 240);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      {/* Backdrop click to close */}
      <button
        type="button"
        aria-label="Close AI Oracle"
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      <aside className="animate-slide-in-right flex h-full w-full max-w-md flex-col border-l border-cyan-500/25 bg-[#0b1020]/95 shadow-2xl shadow-cyan-950/50 backdrop-blur-xl">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/70 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 shadow-lg shadow-cyan-500/20">
              <Sparkles className="h-5 w-5 text-white" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-900 bg-emerald-400" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold tracking-wide text-white">AI Oracle</h2>
              <p className="text-[11px] font-medium text-cyan-300/85">
                Live synced • {moves.length} active moves
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700/70 text-slate-400 transition hover:border-slate-500 hover:bg-slate-800 hover:text-white"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Active lineup pill bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-800/60 bg-slate-950/40 px-4 py-2 text-[10.5px]">
          <span className="shrink-0 font-mono uppercase tracking-wider text-slate-500">Ring:</span>
          {moves.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => ask(`What wins against ${m.name}?`)}
              className="shrink-0 cursor-pointer rounded-full border border-slate-700/70 bg-slate-900/70 px-2 py-0.5 font-semibold text-slate-200 transition hover:border-cyan-400/60 hover:text-cyan-200"
              title={`Ask what wins against ${m.name}`}
            >
              {idx + 1}. {m.name}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {messages.map((msg) => {
            const isBot = msg.role === 'bot';
            return (
              <div
                key={msg.id}
                className={`animate-slide-in-up flex gap-2.5 ${isBot ? '' : 'flex-row-reverse'}`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                    isBot
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                      : 'bg-purple-500/20 text-purple-200 border border-purple-500/30'
                  }`}
                >
                  {isBot ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>
                <div className={`max-w-[85%] space-y-2 ${isBot ? '' : 'items-end flex flex-col'}`}>
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-xs ${
                      isBot
                        ? 'rounded-tl-sm border border-slate-800 bg-slate-900/85 text-slate-200'
                        : 'rounded-tr-sm bg-gradient-to-r from-cyan-600/85 to-indigo-600/85 text-white font-medium'
                    }`}
                  >
                    {isBot && msg.tag && (
                      <div className="mb-1 inline-block rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-cyan-300">
                        {msg.tag}
                      </div>
                    )}
                    <RichMessage text={msg.text} />
                  </div>

                  {isBot && msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggestions.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => ask(s)}
                          className="cursor-pointer rounded-full border border-cyan-500/25 bg-cyan-500/5 px-2.5 py-1 text-[10.5px] font-medium text-cyan-200 transition hover:border-cyan-400/60 hover:bg-cyan-500/15"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {thinking && (
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/15 text-cyan-300">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-slate-800 bg-slate-900/85 px-3.5 py-3">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400" />
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="border-t border-slate-800/80 bg-slate-950/70 p-3"
        >
          <div className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/90 p-1.5 focus-within:border-cyan-400/70">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask e.g. "What wins against ${moves[moves.length - 1]?.name ?? 'Scissors'}?"`}
              className="flex-1 bg-transparent px-2 py-1.5 text-xs text-white placeholder-slate-500 outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || thinking}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-indigo-500 text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send question"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
