/**
 * TaskList Component - Display Collection of Tasks
 * Mobile-first responsive list with sorting and filtering
 */

import React, { useMemo } from 'react';
import TaskCard from './TaskCard';

const TaskList = ({
  tasks = [],
  loading = false,
  error = null,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onUpdateTask,
  onAddTask,
  sortBy = 'createdAt',
  sortOrder = 'desc',
  groupBy = null,
  showStats = true,
  emptyMessage = 'Belum ada task yang dibuat',
  className = ''
}) => {

  // Sort and group tasks
  const processedTasks = useMemo(() => {
    let sortedTasks = [...tasks];

    // Sort tasks
    sortedTasks.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      // Handle date sorting
      if (sortBy.includes('Date') || sortBy.includes('At')) {
        aValue = new Date(aValue || 0);
        bValue = new Date(bValue || 0);
      }

      // Handle priority sorting (high > medium > low)
      if (sortBy === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        aValue = priorityOrder[aValue] || 0;
        bValue = priorityOrder[bValue] || 0;
      }

      let comparison = 0;
      if (aValue < bValue) comparison = -1;
      if (aValue > bValue) comparison = 1;

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    // Group tasks if specified
    if (groupBy) {
      const grouped = {};

      sortedTasks.forEach(task => {
        let groupKey = task[groupBy];

        // Special handling for different group types
        if (groupBy === 'dueDate') {
          if (!groupKey) {
            groupKey = 'Tanpa Deadline';
          } else {
            const dueDate = new Date(groupKey);
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(today.getDate() + 1);

            if (dueDate.toDateString() === today.toDateString()) {
              groupKey = 'Hari Ini';
            } else if (dueDate.toDateString() === tomorrow.toDateString()) {
              groupKey = 'Besok';
            } else if (dueDate < today) {
              groupKey = 'Terlambat';
            } else {
              groupKey = dueDate.toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long'
              });
            }
          }
        }

        if (groupBy === 'status') {
          const statusLabels = {
            todo: 'To Do',
            'in-progress': 'In Progress',
            done: 'Done'
          };
          groupKey = statusLabels[groupKey] || groupKey;
        }

        if (groupBy === 'priority') {
          const priorityLabels = {
            high: 'Prioritas Tinggi',
            medium: 'Prioritas Sedang',
            low: 'Prioritas Rendah'
          };
          groupKey = priorityLabels[groupKey] || groupKey;
        }

        if (!grouped[groupKey]) {
          grouped[groupKey] = [];
        }
        grouped[groupKey].push(task);
      });

      return grouped;
    }

    return sortedTasks;
  }, [tasks, sortBy, sortOrder, groupBy]);

  // Calculate quick stats
  const stats = useMemo(() => {
    if (!showStats || tasks.length === 0) return null;

    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'done').length;
    const todo = tasks.filter(t => t.status === 'todo').length;
    const inProgress = tasks.filter(t => t.status === 'in-progress').length;
    const overdue = tasks.filter(t => {
      const deadline = t.deadline || t.dueDate; // Support both naming
      if (!deadline || t.status === 'done') return false;
      return new Date(deadline) < new Date();
    }).length;

    return { total, done, todo, inProgress, overdue };
  }, [tasks, showStats]);

  // Loading state
  if (loading) {
    return (
      <div className={`${className}`}>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-neutral-200/60 p-4 animate-pulse">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="h-4 bg-neutral-200 rounded w-3/4 mb-2"></div>
                  <div className="flex gap-2">
                    <div className="h-6 bg-neutral-200 rounded-full w-16"></div>
                    <div className="h-6 bg-neutral-200 rounded-full w-20"></div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <div className="w-8 h-8 bg-neutral-200 rounded-full"></div>
                  <div className="w-8 h-8 bg-neutral-200 rounded-full"></div>
                  <div className="w-8 h-8 bg-neutral-200 rounded-full"></div>
                </div>
              </div>
              <div className="h-3 bg-neutral-200 rounded w-full mb-2"></div>
              <div className="h-3 bg-neutral-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={`${className}`}>
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
          <div className="text-red-500 text-4xl mb-3">⚠️</div>
          <h3 className="font-semibold text-red-800 mb-2">Terjadi Kesalahan</h3>
          <p className="text-red-600 text-sm mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  // Empty state
  if (!tasks.length) {
    return (
      <div className={`${className}`}>
        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-slate-700/50 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Belum Ada Tugas</h3>
          <p className="text-slate-300 text-sm mb-6">{emptyMessage}</p>
          <button
            onClick={() => onAddTask?.()}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Buat Tugas Pertama
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      {/* Stats Summary */}
      {stats && (
        <div className="bg-white rounded-2xl border border-neutral-200/60 p-4 mb-6">
          <h3 className="font-semibold text-neutral-800 mb-3">Ringkasan</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">{stats.total}</div>
              <div className="text-xs text-neutral-500">Total</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">{stats.done}</div>
              <div className="text-xs text-neutral-500">Done</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-amber-600">{stats.inProgress}</div>
              <div className="text-xs text-neutral-500">In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-gray-600">{stats.todo}</div>
              <div className="text-xs text-neutral-500">To Do</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-red-600">{stats.overdue}</div>
              <div className="text-xs text-neutral-500">Terlambat</div>
            </div>
          </div>
        </div>
      )}

      {/* Task List */}
      <div className="space-y-4">
        {groupBy ? (
          // Grouped display
          Object.entries(processedTasks).map(([groupName, groupTasks]) => (
            <div key={groupName}>
              <h4 className="font-semibold text-neutral-700 mb-3 flex items-center gap-2">
                <span>{groupName}</span>
                <span className="bg-neutral-200 text-neutral-600 px-2 py-1 rounded-full text-xs">
                  {groupTasks.length}
                </span>
              </h4>
              <div className="space-y-3 mb-6">
                {groupTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleComplete={onToggleComplete}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                    onUpdate={onUpdateTask}
                  />
                ))}
              </div>
            </div>
          ))
        ) : (
          // Regular display
          processedTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={onToggleComplete}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onUpdate={onUpdateTask}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default TaskList;
