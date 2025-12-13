import React from 'react';
import useTaskStats from '../hooks/useTaskStats';

const Statistics = () => {
  const { stats, isLoading } = useTaskStats();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-pulse text-slate-400 text-lg">Memuat statistik...</div>
      </div>
    );
  }

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  const inProgressRate = stats.total > 0 ? Math.round((stats.inProgress / stats.total) * 100) : 0;

  const chartData = [
    { label: 'Selesai', value: stats.completed, color: 'bg-emerald-500' },
    { label: 'Dalam Proses', value: stats.inProgress, color: 'bg-blue-500' },
    { label: 'Belum Mulai', value: stats.todo, color: 'bg-purple-500' },
  ];

  const maxChartValue = Math.max(stats.completed, stats.inProgress, stats.todo);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-20">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700/50 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-white">Statistik</h1>
          <p className="text-slate-400 mt-1">Ringkasan produktivitas Anda</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Main Stats - Simple Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-6 hover:bg-slate-800/40 hover:scale-105 transition-all duration-300">
            <div className="text-3xl font-bold text-white mb-1">{stats.total}</div>
            <div className="text-sm text-slate-400">Total</div>
          </div>
          <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-6 hover:bg-slate-800/40 hover:scale-105 transition-all duration-300">
            <div className="text-3xl font-bold text-emerald-400 mb-1">{stats.completed}</div>
            <div className="text-sm text-slate-400">Selesai</div>
          </div>
          <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-6 hover:bg-slate-800/40 hover:scale-105 transition-all duration-300">
            <div className="text-3xl font-bold text-blue-400 mb-1">{stats.inProgress}</div>
            <div className="text-sm text-slate-400">Proses</div>
          </div>
          <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-6 hover:bg-slate-800/40 hover:scale-105 transition-all duration-300">
            <div className="text-3xl font-bold text-slate-400 mb-1">{stats.todo}</div>
            <div className="text-sm text-slate-400">Pending</div>
          </div>
        </div>

        {/* Progress Section */}
        <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-8 hover:bg-slate-800/40 transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-lg font-semibold text-white">Tingkat Penyelesaian</div>
              <div className="text-sm text-slate-400 mt-1">{stats.completed} dari {stats.total} tugas selesai</div>
            </div>
            <div className="text-4xl font-bold text-white">{completionRate}%</div>
          </div>
          <div className="w-full bg-slate-700/30 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        {/* Breakdown */}
        <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-2xl p-8 hover:bg-slate-800/40 transition-all duration-300">
          <div className="text-lg font-semibold text-white mb-6">Detail Status</div>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-300">Selesai</span>
                <span className="text-sm font-semibold text-emerald-400">{stats.completed}</span>
              </div>
              <div className="w-full bg-slate-700/30 rounded-full h-2">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-700 ease-out"
                  style={{ width: stats.total > 0 ? `${(stats.completed / stats.total) * 100}%` : '0%' }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-300">Dalam Proses</span>
                <span className="text-sm font-semibold text-blue-400">{stats.inProgress}</span>
              </div>
              <div className="w-full bg-slate-700/30 rounded-full h-2">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all duration-700 ease-out"
                  style={{ width: stats.total > 0 ? `${(stats.inProgress / stats.total) * 100}%` : '0%' }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-300">Belum Mulai</span>
                <span className="text-sm font-semibold text-slate-400">{stats.todo}</span>
              </div>
              <div className="w-full bg-slate-700/30 rounded-full h-2">
                <div
                  className="h-full bg-slate-500 rounded-full transition-all duration-700 ease-out"
                  style={{ width: stats.total > 0 ? `${(stats.todo / stats.total) * 100}%` : '0%' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        {stats.overdue > 0 && (
          <div className="bg-red-500/10 backdrop-blur-sm border border-red-500/20 rounded-2xl p-6 hover:bg-red-500/15 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-red-400 font-medium">Tugas Terlambat</div>
                <div className="text-xs text-red-300/70 mt-1">Perlu segera diselesaikan</div>
              </div>
              <div className="text-2xl font-bold text-red-400">{stats.overdue}</div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {stats.total === 0 && (
          <div className="mt-12 text-center">
            <div className="text-6xl mb-4">📈</div>
            <h3 className="text-xl font-semibold text-white mb-2">Belum Ada Data Statistik</h3>
            <p className="text-slate-400">Mulai tambahkan tugas untuk melihat statistik Anda!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Statistics;
