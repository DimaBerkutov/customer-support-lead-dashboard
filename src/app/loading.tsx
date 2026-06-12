import { Loader2 } from 'lucide-react';

import { UI } from '@/constants/uiStrings';

export default function DashboardLoading() {
  return (
    <div className="h-full flex flex-col items-center justify-center bg-surface">
      <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mb-4" />
      <p className="text-sm text-white/40">{UI.loadingDashboard}</p>
    </div>
  );
}
