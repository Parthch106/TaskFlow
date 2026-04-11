'use client';

import React from 'react';
import { Monitor, Moon, Sun, Layout, ZapOff, Eye, Smartphone, Palette } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';

interface DisplaySettingsProps {
    preferences: any;
    onUpdate: (section: string, field: string, value: any) => void;
}

export function DisplaySettings({ preferences, onUpdate }: DisplaySettingsProps) {
    const { theme, setTheme } = useTheme();

    const themes = [
        { id: 'light', label: 'Stardust Protocol', icon: Sun, color: 'bg-white', description: 'Optimal for daylight ops.' },
        { id: 'dark', label: 'Midnight Command', icon: Moon, color: 'bg-slate-950', description: 'Default tactical stealth.' },
        { id: 'system', label: 'System Sync', icon: Monitor, color: 'bg-gradient-to-br from-slate-200 to-slate-950', description: 'Follows host OS protocol.' },
    ];

    const densities = [
        { id: 'relaxed', label: 'Relaxed Ops', icon: Layout, description: 'Increased breathing room (Default).' },
        { id: 'compact', label: 'Compact Matrix', icon: Smartphone, description: 'Data-dense tactical view.' },
    ];

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
            {/* Theme Matrix */}
            <section className="space-y-6">
                <div className="space-y-1">
                    <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        Aesthetic Matrix
                    </h3>
                    <p className="text-xs text-muted-foreground font-medium italic">Select your preferred visualization protocol.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {themes.map((t) => (
                        <button
                            key={t.id}
                            onClick={() => setTheme(t.id)}
                            className={`p-6 rounded-[2rem] border text-left transition-all relative group overflow-hidden ${
                                theme === t.id ? 'border-primary bg-primary/5 shadow-lg shadow-primary/5' : 'bg-card border-border hover:border-primary/50'
                            }`}
                        >
                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${
                                    theme === t.id ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                                }`}>
                                    <t.icon className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-black uppercase tracking-tight mb-1">{t.label}</p>
                                    <p className="text-[10px] text-muted-foreground font-medium leading-relaxed">{t.description}</p>
                                </div>
                            </div>
                            <div className={`absolute top-0 right-0 w-24 h-24 blur-3xl opacity-10 group-hover:opacity-20 transition-opacity ${t.color}`} />
                            {theme === t.id && (
                                <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-primary animate-pulse" />
                            )}
                        </button>
                    ))}
                </div>
            </section>

            {/* Interface Density */}
            <section className="space-y-6">
                <div className="space-y-1">
                    <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        Density Protocol
                    </h3>
                    <p className="text-xs text-muted-foreground font-medium italic">Adjust the information density of your workspace.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {densities.map((d) => (
                        <button
                            key={d.id}
                            onClick={() => onUpdate('display', 'density', d.id)}
                            className={`flex items-center gap-4 p-5 rounded-[1.8rem] border text-left transition-all ${
                                preferences.display?.density === d.id ? 'border-primary bg-primary/5' : 'bg-card border-border hover:border-primary/50'
                            }`}
                        >
                             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                                preferences.display?.density === d.id ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                            }`}>
                                <d.icon className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-black uppercase tracking-tight">{d.label}</p>
                                <p className="text-[10px] text-muted-foreground font-medium">{d.description}</p>
                            </div>
                            {preferences.display?.density === d.id && (
                                <div className="h-2 w-2 rounded-full bg-primary" />
                            )}
                        </button>
                    ))}
                </div>
            </section>

            {/* Accessibility Protocols */}
            <section className="space-y-6">
                <div className="space-y-1">
                    <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        Accessibility Protocols
                    </h3>
                    <p className="text-xs text-muted-foreground font-medium italic">Optimize the interface for your operational needs.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                        { id: 'motion', label: 'Reduced Motion', icon: ZapOff, field: 'reduced_motion', description: 'Minimize tactical animations.' },
                        { id: 'contrast', label: 'High Contrast', icon: Eye, field: 'high_contrast', description: 'Enhance visibility in extreme glare.' },
                    ].map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-5 rounded-[1.8rem] bg-card border border-border">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-muted border border-border flex items-center justify-center">
                                    <item.icon className="w-4 h-4 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-foreground">{item.label}</p>
                                    <p className="text-[10px] text-muted-foreground font-medium">{item.description}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => onUpdate('display', item.field, !preferences.display?.[item.field])}
                                className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                                    preferences.display?.[item.field] ? 'bg-primary' : 'bg-muted'
                                }`}
                            >
                                <motion.div 
                                    animate={{ x: preferences.display?.[item.field] ? 26 : 2 }}
                                    className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full"
                                />
                            </button>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
