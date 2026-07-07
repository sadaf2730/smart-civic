'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, Copy, Check, Bot, User, Trash2, ArrowUpRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/components/ui/Toast';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

// Simple custom component to render basic markdown safely and beautifully
function RenderMarkdown({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-3 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        // Headers
        if (line.startsWith('### ')) {
          return <h3 key={idx} className="text-base font-bold text-slate-800 dark:text-slate-100 pt-2">{line.replace('### ', '')}</h3>;
        }
        if (line.startsWith('#### ')) {
          return <h4 key={idx} className="text-sm font-bold text-slate-700 dark:text-slate-200 pt-1">{line.replace('#### ', '')}</h4>;
        }

        // Bullet items
        if (line.startsWith('* ') || line.startsWith('- ')) {
          const text = line.substring(2);
          return (
            <ul key={idx} className="list-disc pl-5 space-y-1">
              <li>{parseInlineMarkdown(text)}</li>
            </ul>
          );
        }

        // Numbered lists
        if (/^\d+\.\s/.test(line)) {
          const text = line.replace(/^\d+\.\s/, '');
          return (
            <ol key={idx} className="list-decimal pl-5 space-y-1">
              <li>{parseInlineMarkdown(text)}</li>
            </ol>
          );
        }

        // Standard line
        return <p key={idx}>{parseInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

// Parse bold (`**text**`) and links (`[text](url)`)
function parseInlineMarkdown(text: string) {
  if (!text) return '';
  
  // Format bold text
  const parts: React.ReactNode[] = [];
  const currentText = text;
  
  // Basic bold markdown parser
  const boldRegex = /\*\*(.*?)\*\*/g;
  let match;
  let lastIndex = 0;
  let keyIdx = 0;

  while ((match = boldRegex.exec(currentText)) !== null) {
    // Add text before match
    if (match.index > lastIndex) {
      parts.push(currentText.substring(lastIndex, match.index));
    }
    // Add bold text
    parts.push(
      <strong key={`bold-${keyIdx++}`} className="font-semibold text-slate-900 dark:text-white">
        {match[1]}
      </strong>
    );
    lastIndex = boldRegex.lastIndex;
  }
  
  if (lastIndex < currentText.length) {
    parts.push(currentText.substring(lastIndex));
  }

  // Combine and format links if any
  const combined = parts.map((part, pIdx) => {
    if (typeof part !== 'string') return part;
    
    const linkRegex = /\[(.*?)\]\((.*?)\)/g;
    const subParts: React.ReactNode[] = [];
    const subText = part;
    let subMatch;
    let subLastIndex = 0;
    let linkKey = 0;

    while ((subMatch = linkRegex.exec(subText)) !== null) {
      if (subMatch.index > subLastIndex) {
        subParts.push(subText.substring(subLastIndex, subMatch.index));
      }
      subParts.push(
        <a
          key={`link-${linkKey++}`}
          href={subMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 dark:text-blue-400 hover:underline font-medium inline-flex items-center gap-0.5"
        >
          {subMatch[1]}
          <ArrowUpRight className="w-3 h-3" />
        </a>
      );
      subLastIndex = linkRegex.lastIndex;
    }
    
    if (subLastIndex < subText.length) {
      subParts.push(subText.substring(subLastIndex));
    }
    
    return <span key={pIdx}>{subParts}</span>;
  });

  return combined;
}

export default function AssistantPage() {
  const toast = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const MOCK_HISTORY_KEY = 'smart_bharat_assistant_history';

  // Load chat history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(MOCK_HISTORY_KEY);
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (_e) {
        console.error('Failed to load history');
      }
    } else {
      // Welcome message
      const welcome: Message = {
        id: 'welcome',
        role: 'model',
        content: `### Namaste! Welcome to Smart Bharat AI Assistant.

I am your civic companion. You can ask me how to obtain essential government documents, find registration eligibility details, or check procedures.

For example, try asking:
* **"How do I apply for a Passport?"**
* **"What documents do I need to renew my Driving License?"**
* **"How to register for a PAN Card online?"**
* **"How to apply for a Birth Certificate?"**`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([welcome]);
    }
  }, []);

  // Save history
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(MOCK_HISTORY_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const presetQuestions = [
    { text: 'Apply for Passport', query: 'How to apply for Passport in India?' },
    { text: 'Aadhaar Card Help', query: 'What is the process to get an Aadhaar card or update it?' },
    { text: 'Get PAN Card', query: 'How to register for a PAN card online?' },
    { text: 'Driving License', query: 'What is the procedure to apply for a Learner\'s and permanent Driving License?' },
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMessage: Message = {
      id: Math.random().toString(36).substring(2, 9),
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Format chat history for Gemini API
      const apiHistory = messages.map(msg => ({
        role: msg.role,
        parts: [msg.content]
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: textToSend, history: apiHistory }),
      });

      if (!res.ok) {
        throw new Error('Failed to get response');
      }

      const data = await res.json();
      
      const botMessage: Message = {
        id: Math.random().toString(36).substring(2, 9),
        role: 'model',
        content: data.responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      toast.error('Could not connect to Gemini service. Please check connection.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Response copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear your conversation history?')) {
      localStorage.removeItem(MOCK_HISTORY_KEY);
      const welcome: Message = {
        id: 'welcome-' + Date.now(),
        role: 'model',
        content: `### Namaste! History Cleared.

How can I help you today with government documents or services?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([welcome]);
      toast.info('Chat history cleared.');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] max-w-4xl mx-auto space-y-4">
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-slate-200/50 pb-4 dark:border-slate-800/50">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Smart Bharat AI Assistant</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-500" /> Powered by Gemini API
            </p>
          </div>
        </div>
        
        {messages.length > 1 && (
          <button
            onClick={clearHistory}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-950/20 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear History
          </button>
        )}
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-6">
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isBot = msg.role === 'model';
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 items-start ${isBot ? '' : 'flex-row-reverse'}`}
              >
                {/* Avatar */}
                <div className={`p-2 rounded-xl shrink-0 shadow-sm ${
                  isBot 
                    ? 'bg-blue-50 border border-blue-200 text-blue-600 dark:bg-blue-950/40 dark:border-blue-900/50 dark:text-blue-400' 
                    : 'bg-orange-50 border border-orange-200 text-orange-600 dark:bg-orange-950/40 dark:border-orange-900/50 dark:text-orange-400'
                }`}>
                  {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Bubble */}
                <div className={`group relative max-w-[85%] rounded-2xl border px-4 py-3.5 shadow-sm ${
                  isBot 
                    ? 'bg-white border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-800/80' 
                    : 'bg-gradient-to-br from-orange-500/5 to-amber-500/5 border-orange-200/50 dark:from-orange-500/10 dark:to-amber-500/10 dark:border-orange-900/30'
                }`}>
                  <RenderMarkdown content={msg.content} />
                  
                  {/* Footer message state */}
                  <div className="flex items-center justify-between gap-4 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/50 text-[10px] text-slate-400">
                    <span>{msg.timestamp}</span>
                    
                    {isBot && (
                      <button
                        onClick={() => copyToClipboard(msg.id, msg.content)}
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200"
                        title="Copy Response"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copy
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
          
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3 items-start"
            >
              <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 dark:bg-blue-950/40 dark:border-blue-900/50 dark:text-blue-400 shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white border border-slate-200/80 rounded-2xl px-5 py-4 dark:bg-slate-900/50 dark:border-slate-800/80 flex items-center gap-2 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </div>

      {/* Preset prompt helper chips (only display if conversation is empty/just welcome) */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 pt-2">
          {presetQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q.query)}
              className="text-xs px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:border-blue-300 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-900 dark:hover:text-blue-400 shadow-sm transition-all duration-200 hover:scale-[1.01]"
            >
              {q.text}
            </button>
          ))}
        </div>
      )}

      {/* Input box form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="flex items-center gap-2 border border-slate-200/80 bg-white p-2 rounded-2xl dark:border-slate-800/85 dark:bg-slate-900/40 shadow-sm"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about passport, driving license, birth certificate..."
          className="flex-1 bg-transparent border-0 outline-none text-sm px-3 text-slate-800 placeholder-slate-400 dark:text-slate-100"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="p-2.5 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/10 hover:shadow-lg hover:bg-blue-700 disabled:opacity-40 disabled:hover:shadow-none disabled:hover:bg-blue-600 transition-all duration-200 shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
