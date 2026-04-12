'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
    MessageSquare, X, Send, Bot, User, 
    Maximize2, Minimize2, 
    Sparkles, RefreshCw, AlertCircle, Loader2,
    Target, Zap, Shield, ChevronRight, Terminal
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
}

interface TacticalSummary {
    projectCount: number;
    taskCount: number;
    nextDeadline: string | null;
    role: string | null;
}

export const FloatingAIChatbot: React.FC = () => {
    const supabase = createClient();
    const [user, setUser] = useState<any>(null);
    const [summary, setSummary] = useState<TacticalSummary | null>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const guestSuggestions = [
        { label: "What is TaskFlow?", icon: <Target className="w-3 h-3" /> },
        { label: "How does AI help?", icon: <Zap className="w-3 h-3" /> },
        { label: "Security & RBAC?", icon: <Shield className="w-3 h-3" /> }
    ];

    const userSuggestions = [
        { label: "My Next Deadline?", icon: <Target className="w-3 h-3" /> },
        { label: "Task Summary?", icon: <Terminal className="w-3 h-3" /> },
        { label: "Analyze Workload", icon: <Zap className="w-3 h-3" /> }
    ];

    useEffect(() => {
        const init = async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser();
            setUser(authUser);
            
            if (authUser) {
                // Fetch Tactical Summary
                const { data: projects } = await supabase.from('projects').select('id', { count: 'exact' });
                const { data: tasks } = await supabase.from('tasks').select('id, due_date', { count: 'exact' }).eq('assignee_id', authUser.id);
                const { data: profile } = await supabase.from('profiles').select('role, full_name').eq('id', authUser.id).single();
                
                const nextTask = (tasks as any[])?.filter((t: any) => t.due_date).sort((a: any, b: any) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime())[0];

                setSummary({
                    projectCount: projects?.length || 0,
                    taskCount: tasks?.length || 0,
                    nextDeadline: nextTask?.due_date || null,
                    role: profile?.role || 'Agent'
                });

                setMessages([
                    {
                        role: 'assistant',
                        content: `**Mission Link Established.** Welcome back, ${profile?.full_name || 'Agent'}. I'm synced with your dashboard. How can I assist with your deployment today?`,
                        timestamp: new Date()
                    }
                ]);
            } else {
                setMessages([
                    {
                        role: 'assistant',
                        content: "Hello! I'm the **TaskFlow Explorer Guide**. I can help you understand how our AI-driven platform revolutionizes mission planning and team execution. What would you like to know?",
                        timestamp: new Date()
                    }
                ]);
            }
        };
        init();
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen && !isMinimized) {
            scrollToBottom();
        }
    }, [messages, isOpen, isMinimized]);

    const handleSendMessage = async (text: string) => {
        if (!text.trim() || isLoading) return;

        const userMessage: Message = {
            role: 'user',
            content: text.trim(),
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
                    history: history,
                    context: summary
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
            setError("Tactical link failed. Retrying...");
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "I've lost synchronization with Mission Control. Please check your data link and try again.",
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
                content: "Local buffer purged. Standby for new objectives.",
                timestamp: new Date()
            }
        ]);
    };

    return (
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end">
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 20, transformOrigin: 'bottom right' }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className={cn(
                            "mb-4 w-[420px] max-w-[calc(100vw-3rem)] overflow-hidden flex flex-col transition-all duration-500",
                            "bg-background/80 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)]",
                            isMinimized ? 'h-20' : 'h-[650px] max-h-[calc(100vh-8rem)]'
                        )}
                    >
                        {/* Header */}
                        <div className="p-6 bg-gradient-to-r from-primary/20 via-transparent to-primary/20 flex items-center justify-between border-b border-white/5 relative">
                            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
                            
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-xl shadow-primary/20 ring-1 ring-white/20">
                                        <Bot className="text-white w-6 h-6" />
                                    </div>
                                    <div className={cn(
                                        "absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-background flex items-center justify-center",
                                        user ? "bg-emerald-500" : "bg-blue-500"
                                    )}>
                                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                                    </div>
                                </div>
                                <div className="text-left">
                                    <h3 className="text-sm font-black text-foreground tracking-tighter uppercase">Mission Assistant</h3>
                                    <div className="flex items-center gap-1.5 opacity-60">
                                        <div className={cn("w-1 h-1 rounded-full", user ? "bg-emerald-500" : "bg-blue-500")}></div>
                                        <span className="text-[9px] font-black uppercase tracking-[0.2em]">
                                            {user ? `Link: ${summary?.role || 'Secure'}` : 'Public Link Active'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button onClick={() => setIsMinimized(!isMinimized)} className="p-2 text-muted-foreground hover:text-foreground transition-all rounded-xl hover:bg-white/5">
                                    {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
                                </button>
                                <button onClick={() => setIsOpen(false)} className="p-2 text-muted-foreground hover:text-red-500 transition-all rounded-xl hover:bg-white/5">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {!isMinimized && (
                            <div className="flex flex-col flex-1 h-full relative overflow-hidden">
                                {/* Messages Container */}
                                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scroll-smooth">
                                    {messages.map((msg, idx) => (
                                        <motion.div 
                                            initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            key={idx} 
                                            className={cn("flex", msg.role === 'user' ? 'justify-end' : 'justify-start')}
                                        >
                                            <div className={cn("flex flex-col max-w-[85%] gap-2", msg.role === 'user' ? 'items-end' : 'items-start')}>
                                                <div className={cn(
                                                    "p-4 rounded-[1.5rem] text-sm leading-relaxed shadow-sm relative group transition-all",
                                                    msg.role === 'user' 
                                                        ? 'bg-primary text-primary-foreground rounded-br-none shadow-primary/20' 
                                                        : 'bg-muted/40 text-foreground border border-white/5 rounded-tl-none backdrop-blur-md'
                                                )}>
                                                    {msg.role === 'assistant' && (
                                                        <div className="prose prose-invert prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10 prose-table:border prose-table:border-white/10 prose-th:bg-white/5 prose-td:p-2 prose-xs max-w-none">
                                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                                {msg.content}
                                                            </ReactMarkdown>
                                                        </div>
                                                    )}
                                                    {msg.role === 'user' && <p className="font-medium">{msg.content}</p>}
                                                </div>
                                                <span className="text-[8px] font-black uppercase tracking-widest opacity-30 px-1">
                                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • MISSION {msg.role === 'user' ? 'AGENT' : 'GUIDE'}
                                                </span>
                                            </div>
                                        </motion.div>
                                    ))}
                                    {isLoading && (
                                        <div className="flex justify-start">
                                            <div className="p-4 rounded-[1.5rem] bg-muted/40 border border-white/5 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
                                                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
                                                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
                                            </div>
                                        </div>
                                    )}
                                    {error && (
                                        <div className="flex justify-center border-t border-white/5 pt-4">
                                            <div className="text-[10px] font-black uppercase text-red-500 tracking-widest bg-red-500/10 px-4 py-2 rounded-full border border-red-500/20 flex items-center gap-2 animate-pulse">
                                                <AlertCircle size={12} /> {error}
                                            </div>
                                        </div>
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Quick Suggestions Buffer */}
                                <div className="px-6 pb-2 overflow-x-auto no-scrollbar flex items-center gap-2 flex-nowrap">
                                    {(user ? userSuggestions : guestSuggestions).map((item, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => handleSendMessage(item.label)}
                                            className="whitespace-nowrap flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-primary/20 border border-white/10 rounded-full transition-all text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary active:scale-95 shrink-0"
                                        >
                                            {item.icon}
                                            {item.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Controller Input */}
                                <div className="p-6 pt-2">
                                    <form 
                                        onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }}
                                        className="relative group"
                                    >
                                        <div className="absolute inset-0 bg-primary/5 rounded-2xl blur group-focus-within:bg-primary/10 transition-all duration-500" />
                                        <input 
                                            type="text" 
                                            value={input}
                                            onChange={(e) => setInput(e.target.value)}
                                            placeholder="Transmit mission query..."
                                            className="w-full bg-background/50 border border-white/10 rounded-2xl pl-5 pr-14 py-4 text-xs text-foreground focus:outline-none focus:border-primary/50 transition-all font-bold tracking-tight relative z-10"
                                        />
                                        <button 
                                            disabled={!input.trim() || isLoading}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-primary text-primary-foreground rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg z-20 disabled:opacity-50"
                                        >
                                            <Send size={16} />
                                        </button>
                                    </form>
                                    <p className="text-[8px] text-center mt-4 text-muted-foreground/30 font-black uppercase tracking-[0.3em]">
                                        Mission Assistance Engine v4.0 • Secured by Supabase
                                    </p>
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Tactical Toggle */}
            <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setIsOpen(!isOpen); setIsMinimized(false); }}
                className={cn(
                    "relative group p-5 rounded-[2rem] shadow-2xl transition-all duration-500 overflow-hidden",
                    isOpen ? "bg-background border border-white/10" : "bg-primary"
                )}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
                {isOpen ? (
                    <X className="text-foreground" size={24} />
                ) : (
                    <div className="flex items-center gap-3">
                        <MessageSquare className="text-primary-foreground animate-in slide-in-from-left-2 duration-300" />
                        <Sparkles className="text-yellow-300 absolute -top-1 -right-1 animate-pulse" size={14} />
                    </div>
                )}
                {!isOpen && (
                    <div className="absolute inset-0 bg-white/10 animate-pulse pointer-events-none" />
                )}
            </motion.button>
        </div>
    );
};
