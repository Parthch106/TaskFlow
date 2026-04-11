'use client';

import React from 'react';
import { Bell, Mail, Monitor, MessageSquare, Zap, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

interface NotificationSettingsProps {
    preferences: any;
    onUpdate: (section: string, field: string, value: boolean) => void;
}

export function NotificationSettings({ preferences, onUpdate }: NotificationSettingsProps) {
    const sections = [
        {
            id: 'channels',
            title: 'Delivery Channels',
            description: 'Where should strategic intel be delivered?',
            items: [
                { id: 'email', label: 'Email Uplink', icon: Mail, field: 'email' },
                { id: 'browser', label: 'Push Notifications', icon: Monitor, field: 'browser' },
                { id: 'slack', label: 'Slack Protocol', icon: MessageSquare, field: 'slack', disabled: true, note: 'Future Integration' },
            ]
        },
        {
            id: 'events',
            title: 'Operational Events',
            description: 'Which mission events trigger a report?',
            items: [
                { id: 'assignments', label: 'New Mission Assignments', icon: Zap, field: 'task_assignments' },
                { id: 'intel', label: 'Weekly Intel Reports', icon: ShieldCheck, field: 'weekly_intel' },
                { id: 'updates', label: 'System Policy Updates', icon: Bell, field: 'system_updates' },
            ]
        }
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {sections.map((section) => (
                <section key={section.id} className="space-y-6">
                    <div className="space-y-1">
                        <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                            {section.title}
                        </h3>
                        <p className="text-xs text-muted-foreground font-medium italic">{section.description}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {section.items.map((item) => (
                            <div 
                                key={item.id}
                                className={`flex items-center justify-between p-4 rounded-[1.5rem] border transition-all ${
                                    item.disabled ? 'opacity-50 bg-muted/30 border-border' : 'bg-card hover:border-primary/50 border-border'
                                }`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="p-2.5 rounded-xl bg-muted border border-border">
                                        <item.icon className="w-4 h-4 text-muted-foreground" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-foreground">{item.label}</p>
                                        {item.note && <p className="text-[10px] font-black uppercase tracking-widest text-primary/70">{item.note}</p>}
                                    </div>
                                </div>

                                <button
                                    disabled={item.disabled}
                                    onClick={() => onUpdate('notifications', item.field, !preferences.notifications?.[item.field])}
                                    className={`relative w-12 h-6 rounded-full transition-colors duration-300 outline-none focus:ring-2 focus:ring-primary/20 ${
                                        preferences.notifications?.[item.field] ? 'bg-primary' : 'bg-muted'
                                    }`}
                                >
                                    <motion.div 
                                        animate={{ x: preferences.notifications?.[item.field] ? 26 : 2 }}
                                        className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-sm"
                                    />
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}
