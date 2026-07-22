import React from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  isPositive?: boolean;
  icon?: React.FC<{ className?: string }>;
  accentColor?: 'emerald' | 'amber' | 'blue' | 'purple';
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  isPositive = true,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-gray-100 dark:border-slate-800 shadow-xs flex flex-col justify-between">
      <p className="text-xs text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">
        {title}
      </p>
      <div className="flex items-end justify-between mt-1">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-slate-100 tracking-tight">
          {value}
        </h3>
        {trend && (
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded ${
              isPositive
                ? 'bg-green-50 dark:bg-green-950/60 text-green-600 dark:text-green-300'
                : 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-300'
            }`}
          >
            {trend}
          </span>
        )}
      </div>
      {subtitle && (
        <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-2 font-medium">
          {subtitle}
        </p>
      )}
    </div>
  );
};

