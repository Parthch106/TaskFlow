'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
    MessageSquare, X, Send, Bot, User, 
    ChevronDown, Maximize2, Minimize2, 
    Sparkles, RefreshCw, AlertCircle, Loader2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { createClient } from '@/lib/supabase/client';
import { Button } from './Button';

interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
}

export const FloatingAIChatbot: React.FC = () => {
    const supabase = createClient();
    const [user, setUser] = useState<any>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const getUser = async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser();
            if (authUser) {
                setUser(authUser);
                setMessages([
                    {
                        role: 'assistant',
                        content: `Hello! I'm your AI Mission Assistant. How can I help you deploy objectives and manage tasks today?`,
                        timestamp: new Date()
                    }
                ]);
            }
        };
        getUser();
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen && !isMinimized) {
            scrollToBottom();
        }
    }, [messages, isOpen, isMinimized]);

    const handleSendMessage = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            role: 'user',
            content: input.trim(),
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);
        setError(null);

        try {
            const history = messages
                .filter(m => m.role !== 'system')
                .slice(-10)
                .map(m => ({
                    role: m.role,
                    content: m.content
                }));

            const response = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMessage.content,
                    history: history
                })
            });

            const data = await response.json();

            if (data && data.response) {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: data.response,
                    timestamp: new Date()
                }]);
            } else {
                throw new Error("Invalid response from assistant");
            }
        } catch (err: any) {
            console.error("Chat error:", err);
            setError("Failed to get response. Please try again.");
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "I'm having trouble connecting to my central intelligence. Please check your connection or try again in a moment.",
                timestamp: new Date()
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const clearChat = () => {
        setMessages([
            {
                role: 'assistant',
                content: "Chat history cleared. How can I assist you with the mission now?",
                timestamp: new Date()
            }
        ]);
    };

    if (!user) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end pointer-events-none">
            {/* Chat Window */}
            {isOpen && (
                <div 
                    className={`
                        pointer-events-auto mb-4 w-96 max-w-[calc(100vw-3rem)] 
                        glass border border-border/50
                        rounded-[32px] overflow-hidden shadow-2xl transition-all duration-300 origin-bottom-right
                        ${isMinimized ? 'h-16' : 'h-[600px] max-h-[calc(100vh-8rem)]'}
                    `}
                >
                    {/* Header */}
                    <div className="p-4 bg-gradient-to-r from-purple-600/10 to-indigo-600/10 border-b border-border/10 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                                <Bot className="text-white" size={20} />
                            </div>
                            <div>
                                <h3 className="text-xs font-black text-foreground tracking-tight">MISSION CONTROL</h3>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500/80">Active</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            <button 
                                onClick={clearChat}
                                className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-xl hover:bg-muted/50"
                                title="Clear History"
                            >
                                <RefreshCw size={16} />
                            </button>
                            <button 
                                onClick={() => setIsMinimized(!isMinimized)}
                                className="p-2 text-muted-foreground hover:text-foreground transition-colors rounded-xl hover:bg-muted/50"
                            >
                                {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
                            </button>
                            <button 
                                onClick={() => setIsOpen(false)}
                                className="p-2 text-muted-foreground hover:text-red-400 transition-colors rounded-xl hover:bg-muted/50"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    </div>

                    {!isMinimized && (
                        <div className="flex flex-col h-[calc(100%-4.5rem)]">
                            {/* Messages Area */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                                {messages.map((msg, idx) => (
                                    <div 
                                        key={idx} 
                                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                            <div className={`
                                                w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center
                                                ${msg.role === 'user' 
                                                    ? 'bg-muted text-muted-foreground' 
                                                    : 'bg-primary/10 text-primary border border-primary/20'}
                                            `}>
                                                {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                                            </div>
                                            <div className={`
                                                p-3 rounded-2xl text-xs leading-relaxed font-medium shadow-sm transition-all
                                                ${msg.role === 'user' 
                                                    ? 'bg-primary text-primary-foreground rounded-tr-none' 
                                                    : 'bg-muted/50 text-foreground border border-border/50 rounded-tl-none'}
                                            `}>
                                                {msg.role === 'user' ? (
                                                    msg.content
                                                ) : (
                                                    <div className="prose prose-invert prose-xs max-w-none">
                                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                            {msg.content}
                                                        </ReactMarkdown>
                                                    </div>
                                                )}
                                                <div className={`text-[8px] mt-1.5 opacity-40 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {isLoading && (
                                    <div className="flex justify-start">
                                        <div className="flex gap-3 max-w-[85%]">
                                            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center animate-pulse">
                                                <Bot size={14} />
                                            </div>
                                            <div className="p-3 rounded-2xl bg-muted/50 border border-border/50 flex items-center gap-1.5">
                                                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {error && (
                                    <div className="flex justify-center">
                                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-bold px-3 py-1.5 rounded-full flex items-center gap-2">
                                            <AlertCircle size={12} />
                                            {error}
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Area */}
                            <form 
                                onSubmit={handleSendMessage}
                                className="p-4 border-t border-border/10 bg-muted/30 flex items-center gap-2"
                            >
                                <input 
                                    type="text" 
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Enter mission query..."
                                    className="flex-1 bg-background border border-border/50 rounded-2xl px-4 py-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                                />
                                <button 
                                    disabled={!input.trim() || isLoading}
                                    className="p-3 bg-primary text-primary-foreground rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:scale-100"
                                >
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            )}

            {/* Toggle Button */}
            <button 
                onClick={() => {
                    setIsOpen(!isOpen);
                    setIsMinimized(false);
                }}
                className={`
                    pointer-events-auto p-4 rounded-[24px] shadow-2xl transition-all duration-500 group relative
                    ${isOpen ? 'bg-red-500 hover:bg-red-600 rotate-90 scale-90' : 'bg-primary hover:scale-110 active:scale-90'}
                `}
            >
                <div className="absolute -inset-2 bg-primary rounded-[32px] blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                {isOpen ? (
                    <X className="text-white relative z-10" />
                ) : (
                    <div className="flex items-center gap-2 relative z-10">
                        <MessageSquare className="text-white" />
                        <Sparkles className="text-yellow-300 animate-pulse absolute -top-1 -right-1" size={14} />
                    </div>
                )}
                {!isOpen && (
                    <div className="absolute bottom-full right-0 mb-4 glass px-4 py-2 rounded-2xl opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 pointer-events-none whitespace-nowrap shadow-xl">
                        <p className="text-[10px] font-black uppercase tracking-widest text-foreground">Mission Assistant</p>
                    </div>
                )}
            </button>
        </div>
    );
};
