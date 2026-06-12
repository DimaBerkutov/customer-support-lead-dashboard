"use client";

import * as React from 'react';
import { BarChart3, Inbox, Activity, Flame } from 'lucide-react';

import { useTicketStore } from '@/store/useTicketStore';

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
}

function StatCard({ label, value, icon }: StatCardProps) {
  return (
    <div className="glass p-6 rounded-xl border border-white/5 hover:border-white/10 transition-all duration-300 hover:scale-[1.02]">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-white/50">{label}</p>
        <div className="w-9 h-9 rounded-lg glass border border-white/5 flex items-center justify-center">{icon}</div>
      </div>
      <h3 className="text-3xl font-bold text-white">{value}</h3>
    </div>
  );
}

const statusOrder = ['New', 'In Progress', 'Resolved'] as const;

export function AnalyticsScreen() {
  const tickets = useTicketStore((s) => s.tickets);

  const metrics = React.useMemo(() => {
    const total = tickets.length;
    const active = tickets.filter((t) => t.status !== 'Resolved').length;
    const highPriority = tickets.filter((t) => t.priority === 'High').length;

    const byStatus = statusOrder.map((status) => ({
      status,
      count: tickets.filter((t) => t.status === status).length,
    }));

    return { total, active, highPriority, byStatus };
  }, [tickets]);

  return (
    <div className="h-full overflow-y-auto p-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Analytics</h1>
        <p className="text-white/50">Live ticket statistics and agent activity</p>
      </header>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <StatCard label="Total tickets" value={String(metrics.total)} icon={<Inbox className="w-4 h-4 text-indigo-400" />} />
        <StatCard label="Active now" value={String(metrics.active)} icon={<Activity className="w-4 h-4 text-emerald-400" />} />
        <StatCard label="High priority" value={String(metrics.highPriority)} icon={<Flame className="w-4 h-4 text-rose-400" />} />
      </div>

      <div className="glass p-6 rounded-xl border border-white/5">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-semibold text-white">Status distribution</h2>
        </div>

        {metrics.total === 0 ? (
          <p className="text-sm text-white/40 py-8 text-center">No tickets to analyze yet</p>
        ) : (
          <div className="space-y-4">
            {metrics.byStatus.map(({ status, count }) => {
              const share = metrics.total > 0 ? Math.round((count / metrics.total) * 100) : 0;
              return (
                <div key={status}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-white/70">{status}</span>
                    <span className="text-white/40">{count} · {share}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
