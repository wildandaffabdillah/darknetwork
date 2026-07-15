import React from 'react';

const statusConfig = {
  online: {
    color: 'emerald',
    border: 'border-l-emerald-500',
    dot: 'bg-emerald-400 status-dot-online',
    badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    glow: 'shadow-emerald-500/5',
  },
  offline: {
    color: 'red',
    border: 'border-l-red-500',
    dot: 'bg-red-400 status-dot-offline',
    badge: 'bg-red-500/15 text-red-400 border-red-500/30',
    glow: 'shadow-red-500/5',
  },
  warning: {
    color: 'amber',
    border: 'border-l-amber-500',
    dot: 'bg-amber-400 status-dot-warning',
    badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    glow: 'shadow-amber-500/5',
  },
  loading: {
    color: 'gray',
    border: 'border-l-gray-600',
    dot: 'bg-gray-500 animate-pulse',
    badge: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
    glow: '',
  },
};

const defaultIcons = {
  online: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  offline: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  warning: (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
  ),
  loading: (
    <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
    </svg>
  ),
};

export default function StatusCard({ title, value, subtitle, status = 'loading', icon }) {
  const config = statusConfig[status] || statusConfig.loading;
  const displayIcon = icon || defaultIcons[status] || defaultIcons.loading;

  return (
    <div className={`glass-card border-l-4 ${config.border} ${config.glow} animate-fade-in`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${config.dot}`} />
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider truncate">{title}</p>
          </div>
          <p className="text-2xl font-bold text-gray-100 mt-2 truncate">{value ?? '—'}</p>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1.5 truncate">{subtitle}</p>
          )}
        </div>
        <div className={`p-2.5 rounded-xl bg-${config.color}-500/10 text-${config.color}-400 flex-shrink-0 ml-3`}>
          {displayIcon}
        </div>
      </div>
    </div>
  );
}
