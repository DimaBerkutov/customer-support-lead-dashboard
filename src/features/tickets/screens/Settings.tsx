"use client";

import * as React from 'react';
import { User, Bell, Globe, Shield } from 'lucide-react';

interface SectionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function SettingsSection({ icon, title, description }: SectionProps) {
  return (
    <div className="glass p-6 rounded-xl border border-white/5 hover:border-white/10 transition-all duration-300">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 shrink-0 glass rounded-lg flex items-center justify-center border border-white/5">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-white mb-2">{title}</h3>
          <p className="text-sm text-white/40">{description}</p>
        </div>
      </div>
    </div>
  );
}

export function SettingsScreen() {
  return (
    <div className="h-full overflow-y-auto p-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-white/50">Manage your dashboard preferences</p>
      </header>

      <div className="space-y-6 max-w-2xl">
        <SettingsSection
          icon={<User className="w-6 h-6 text-indigo-400" />}
          title="Agent profile"
          description="Name, email and contact details shown in chats"
        />
        <SettingsSection
          icon={<Bell className="w-6 h-6 text-indigo-400" />}
          title="Notification preferences"
          description="Choose when to be alerted about new tickets"
        />
        <SettingsSection
          icon={<Globe className="w-6 h-6 text-indigo-400" />}
          title="Interface language"
          description="Switch between available display languages"
        />
        <SettingsSection
          icon={<Shield className="w-6 h-6 text-indigo-400" />}
          title="AI integrations"
          description="Configure API keys for insight generation"
        />
      </div>
    </div>
  );
}