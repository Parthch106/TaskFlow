'use client';

import React, { useMemo } from 'react';
import { Card } from '@/components/ui/platform/Card';
import { Badge } from '@/components/ui/platform/Badge';
import { 
    Users, 
    Target, 
    CheckCircle2, 
    AlertCircle, 
    Search,
    TrendingUp,
    ShieldAlert
} from 'lucide-react';
import { motion } from 'framer-motion';

interface MonitoringDashboardProps {
    employees: any[];
    tasks: any[];
    userRole: string;
}

export const MonitoringDashboard: React.FC<MonitoringDashboardProps> = ({ employees, tasks, userRole }) => {
    const stats = useMemo(() => {
        return employees.map(emp => {
            const empTasks = tasks.filter(t => t.assignee_id === emp.id);
            const completed = empTasks.filter(t => t.status === 'done').length;
            const rate = empTasks.length > 0 ? Math.round((completed / empTasks.length) * 100) : 0;
            return {
                ...emp,
                completed,
                total: empTasks.length,
                rate
            };
        }).sort((a, b) => b.rate - a.rate);
    }, [employees, tasks]);

    const averageRate = useMemo(() => {
        if (stats.length === 0) return 0;
        const total = stats.reduce((acc, s) => acc + s.rate, 0);
        return Math.round(total / stats.length);
    }, [stats]);

    return (
        <div className="space-y-10 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter text-foreground mb-2 text-glow">TACTICAL Monitoring</h1>
                    <p className="text-muted-foreground font-medium italic">High-level oversight of mission completion rates across all active agents.</p>
                </div>
                <div className="bg-primary/10 border border-primary/20 px-6 py-4 rounded-[2rem] flex items-center gap-4 shadow-xl shadow-primary/5">
                    <div className="p-3 bg-primary rounded-2xl shadow-lg shadow-primary/20">
                        <TrendingUp className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <div className="text-[10px] font-black uppercase tracking-widest text-primary/70">Average Deployment Rate</div>
                        <div className="text-2xl font-black text-foreground">{averageRate}%</div>
                    </div>
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card variant="gradient" className="border-emerald-500/20 shadow-emerald-500/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-emerald-500">
                            <CheckCircle2 size={24} />
                        </div>
                        <div>
                            <h3 className="font-heading font-black truncate text-foreground tracking-tighter text-lg uppercase">Missions Accomplished</h3>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Across all sectors</p>
                        </div>
                    </div>
                    <div className="text-4xl font-black text-foreground">
                        {tasks.filter(t => t.status === 'done').length}
                    </div>
                </Card>

                <Card variant="gradient" className="border-blue-500/20 shadow-blue-500/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 text-blue-500">
                            <Target size={24} />
                        </div>
                        <div>
                            <h3 className="font-heading font-black truncate text-foreground tracking-tighter text-lg uppercase">Active Objectives</h3>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Currently deployed</p>
                        </div>
                    </div>
                    <div className="text-4xl font-black text-foreground">
                        {tasks.filter(t => ['todo', 'in_progress', 'review'].includes(t.status)).length}
                    </div>
                </Card>

                <Card variant="gradient" className="border-purple-500/20 shadow-purple-500/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20 text-purple-500">
                            <Users size={24} />
                        </div>
                        <div>
                            <h3 className="font-heading font-black truncate text-foreground tracking-tighter text-lg uppercase">Active Agents</h3>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Deployed in field</p>
                        </div>
                    </div>
                    <div className="text-4xl font-black text-foreground">
                        {employees.length}
                    </div>
                </Card>
            </div>

            {/* Detailed Table */}
            <Card title="AGENT STATUS REPORT" subtitle="Tactical efficiency metrics by personnel" padding="none">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-muted/30 border-b border-border/50">
                                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Agent Name</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Team Unit</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Mission Status</th>
                                <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Deployment Rate</th>
                                <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            {stats.length > 0 ? stats.map((emp, idx) => (
                                <motion.tr 
                                    key={emp.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="group hover:bg-muted/20 transition-all font-medium"
                                >
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl border border-border/50 bg-card overflow-hidden transition-transform group-hover:scale-110">
                                                {emp.avatar_url ? (
                                                    <img src={emp.avatar_url} alt={emp.full_name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-primary font-black bg-primary/5">
                                                        {emp.full_name?.[0]}
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <div className="text-sm font-black text-foreground group-hover:text-primary transition-colors tracking-tight">{emp.full_name}</div>
                                                <div className="text-[10px] font-bold text-muted-foreground italic uppercase opacity-60 tracking-tighter">{emp.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2">
                                            <Badge variant="info" className="font-bold tracking-tighter">
                                                {emp.team?.name || 'GEN-OPS'}
                                            </Badge>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col gap-1.5 min-w-[120px]">
                                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                                <span className="text-muted-foreground/60">{emp.completed}/{emp.total} Targets</span>
                                                <span className={emp.rate > 80 ? 'text-emerald-500' : 'text-primary'}>{emp.rate}%</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden shadow-inner border border-border/20">
                                                <div 
                                                    className={`h-full transition-all duration-1000 ${
                                                        emp.rate > 80 ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]' :
                                                        emp.rate > 40 ? 'bg-primary shadow-[0_0_10px_rgba(99,102,241,0.3)]' :
                                                        'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                                                    }`}
                                                    style={{ width: `${emp.rate}%` }}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        {emp.rate >= 90 ? (
                                            <Badge variant="success" withDot pulse>Elite Performer</Badge>
                                        ) : emp.rate >= 50 ? (
                                            <Badge variant="info" withDot>Standard Deployment</Badge>
                                        ) : emp.total > 0 ? (
                                            <Badge variant="warning" withDot pulse>Delayed Deployment</Badge>
                                        ) : (
                                            <Badge variant="default">Unassigned</Badge>

                                        )}
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <button className="p-2.5 rounded-xl border border-border hover:bg-primary/10 hover:border-primary/30 transition-all group/btn">
                                            <Search className="w-4 h-4 text-muted-foreground group-hover/btn:text-primary" />
                                        </button>
                                    </td>
                                </motion.tr>
                            )) : (
                                <tr>
                                    <td colSpan={5} className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <ShieldAlert className="w-12 h-12 text-muted-foreground/30" />
                                            <p className="text-muted-foreground font-medium italic">No agent data identified in this tactical sector.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};
