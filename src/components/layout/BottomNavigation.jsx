import React from 'react';

export default function BottomNavigation({ activeView, onNavigate, taskCount = 0 }) {
  const navItems = [
    { icon: 'home', label: 'Beranda', view: 'dashboard', count: null },
    { icon: 'tasks', label: 'Tugas', view: 'tasks', count: taskCount },
    { icon: 'add', label: 'Tambah', view: 'addTask', count: null },
    { icon: 'chart', label: 'Statistik', view: 'stats', count: null },
  ];

  const getIcon = (type) => {
    const icons = {
      home: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
        </svg>
      ),
      tasks: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
        </svg>
      ),
      add: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
        </svg>
      ),
      chart: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 00-2 2v6a2 2 0 00-2 2zm0-10V9a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
        </svg>
      )
    };
    return icons[type];
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-800/90 backdrop-blur-sm border-t border-slate-700/50 px-4 py-2 z-50 safe-area-bottom">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map((item, index) => (
          <button
            key={item.label}
            onClick={() => onNavigate?.(item.view)}
            className={`flex flex-col items-center gap-1 py-2 px-3 rounded-xl transition-all animate-pulse-hover ${
              activeView === item.view
                ? 'text-blue-400 bg-blue-500/20'
                : 'text-slate-300 hover:text-blue-400 hover:bg-white/5'
            }`}
          >
            <div className="relative">
              {getIcon(item.icon)}
              {item.count !== null && item.count > 0 && (
                <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs font-medium rounded-full h-4 min-w-[17px] flex items-center justify-center px-1">
                  {item.count}
                </span>
              )}
            </div>
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
