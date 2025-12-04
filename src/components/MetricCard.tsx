import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  color: 'blue' | 'orange' | 'purple' | 'yellow' | 'green' | 'cyan' | 'red' | 'pink';
  chart?: ReactNode;
  status?: 'normal' | 'warning' | 'critical';
}

const colorClasses = {
  blue: 'from-blue-500/10 to-cyan-500/5 border-blue-500/20',
  orange: 'from-orange-500/10 to-red-500/5 border-orange-500/20',
  purple: 'from-purple-500/10 to-pink-500/5 border-purple-500/20',
  yellow: 'from-yellow-500/10 to-amber-500/5 border-yellow-500/20',
  green: 'from-green-500/10 to-emerald-500/5 border-green-500/20',
  cyan: 'from-cyan-500/10 to-blue-500/5 border-cyan-500/20',
  red: 'from-red-500/10 to-pink-500/5 border-red-500/20',
  pink: 'from-pink-500/10 to-purple-500/5 border-pink-500/20',
};

const iconColorClasses = {
  blue: 'bg-blue-500/20 text-blue-400',
  orange: 'bg-orange-500/20 text-orange-400',
  purple: 'bg-purple-500/20 text-purple-400',
  yellow: 'bg-yellow-500/20 text-yellow-400',
  green: 'bg-green-500/20 text-green-400',
  cyan: 'bg-cyan-500/20 text-cyan-400',
  red: 'bg-red-500/20 text-red-400',
  pink: 'bg-pink-500/20 text-pink-400',
};

export function MetricCard({ title, value, subtitle, icon: Icon, color, chart, status = 'normal' }: MetricCardProps) {
  return (
    <div className={`bg-gradient-to-br ${colorClasses[color]} border rounded-2xl p-6 shadow-xl backdrop-blur-xl`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-slate-400 text-sm mb-2">{title}</div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl text-${color}-400">{value}</span>
            {subtitle && <span className="text-slate-500 text-sm">{subtitle}</span>}
          </div>
        </div>
        <div className={`w-12 h-12 ${iconColorClasses[color]} rounded-xl flex items-center justify-center`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      
      {chart && (
        <div className="h-16">
          {chart}
        </div>
      )}
      
      {status === 'warning' && (
        <div className="mt-3 text-xs text-orange-400">⚠ Warning: High temperature</div>
      )}
      {status === 'critical' && (
        <div className="mt-3 text-xs text-red-400">🔥 Critical: Temperature too high</div>
      )}
    </div>
  );
}