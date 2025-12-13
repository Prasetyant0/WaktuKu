import React, { useState } from 'react';
import SubtaskManager from './SubtaskManager';

const TaskCard = ({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
  onUpdate,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!task) return null;

  const {
    id,
    title,
    description,
    priority = 'medium',
    status = 'todo',
    deadline,
    dueDate,
    category,
    progress = 0,
    subtasks = [],
    createdAt,
    completedAt
  } = task;

  const taskDeadline = deadline || dueDate;

  // Dark theme priority config
  const getPriorityConfig = (priority) => {
    const configs = {
      high: {
        color: 'text-red-400',
        bg: 'bg-red-500/20',
        label: 'Tinggi'
      },
      medium: {
        color: 'text-yellow-400',
        bg: 'bg-yellow-500/20',
        label: 'Sedang'
      },
      low: {
        color: 'text-green-400',
        bg: 'bg-green-500/20',
        label: 'Rendah'
      }
    };
    return configs[priority] || configs.medium;
  };

  // Dark theme status config
  const getStatusConfig = (status) => {
    const configs = {
      todo: {
        color: 'text-slate-300',
        bg: 'bg-slate-500/20',
        label: 'Belum Mulai'
      },
      'in-progress': {
        color: 'text-blue-400',
        bg: 'bg-blue-500/20',
        label: 'Sedang Dikerjakan'
      },
      done: {
        color: 'text-green-400',
        bg: 'bg-green-500/20',
        label: 'Selesai'
      }
    };
    return configs[status] || configs.todo;
  };

  const priorityConfig = getPriorityConfig(priority);
  const statusConfig = getStatusConfig(status);

  // Format dates cleanly
  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isOverdue = taskDeadline && new Date(taskDeadline) < new Date() && status !== 'done';
  const isCompleted = status === 'done';

  const handleSubtaskUpdate = async (updates) => {
    try {
      await onUpdate?.(Number(id), updates);
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const hasSubtasks = subtasks && subtasks.length > 0;
  const completedSubtasks = subtasks?.filter(st => st.completed).length || 0;

  return (
    <div className={`bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6 animate-fade-in hover:bg-slate-700/50 transition-all ${className} ${isCompleted ? 'opacity-75' : ''} ${isOverdue ? 'border-red-500/50 bg-red-900/20' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className={`font-semibold text-white mb-2 ${isCompleted ? 'line-through text-slate-400' : ''}`}>
            {title}
          </h3>

          {/* Badges */}
          <div className="flex items-center gap-2 mb-3">
            <span className={`badge ${priorityConfig.bg} ${priorityConfig.color}`}>
              {priorityConfig.label}
            </span>
            <span className={`badge ${statusConfig.bg} ${statusConfig.color}`}>
              {statusConfig.label}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleComplete?.(Number(id))}
            className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all ${
              isCompleted
                ? 'bg-green-500 border-green-500 text-white'
                : 'border-slate-600 hover:border-green-400 hover:bg-green-500/20 text-slate-300 hover:text-green-400'
            }`}
            title={isCompleted ? '✓ Selesai - Klik untuk batalkan' : '○ Belum selesai - Klik untuk tandai selesai'}
          >
            {isCompleted ? (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/>
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" strokeWidth="2"/>
              </svg>
            )}
          </button>

          <button
            onClick={() => onEdit?.(task)}
            className="w-8 h-8 rounded-lg border border-slate-600 flex items-center justify-center text-slate-300 hover:border-blue-400 hover:bg-blue-500/20 hover:text-blue-400 transition-all"
            title="Edit tugas"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
            </svg>
          </button>

          <button
            onClick={() => onDelete?.(Number(id))}
            className="w-8 h-8 rounded-lg border border-slate-600 flex items-center justify-center text-slate-300 hover:border-red-400 hover:bg-red-500/20 hover:text-red-400 transition-all"
            title="Hapus tugas"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Description */}
      {description && (
        <p className={`text-slate-300 mb-4 ${isCompleted ? 'line-through' : ''}`}>
          {description}
        </p>
      )}

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-slate-200">Progres</span>
          <div className="flex items-center gap-2">
            {hasSubtasks && (
              <span className="text-xs text-slate-400">
                {completedSubtasks}/{subtasks.length} langkah
              </span>
            )}
            <span className="text-sm text-slate-400">{progress}%</span>
          </div>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Expand Button for Subtasks */}
      {!isCompleted && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full mb-4 p-3 bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600/50 rounded-lg transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
            </svg>
            <span className="text-sm font-medium text-slate-200">
              {hasSubtasks ? 'Kelola Progress' : 'Tambah Progress'}
            </span>
            {hasSubtasks && (
              <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">
                {completedSubtasks}/{subtasks.length}
              </span>
            )}
          </div>
          <svg
            className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      )}

      {/* Subtask Manager - Expandable */}
      {isExpanded && !isCompleted && (
        <div className="mb-4 p-4 bg-slate-900/50 rounded-lg border border-slate-600/30 animate-slide-up">
          <SubtaskManager task={task} onUpdate={handleSubtaskUpdate} />
        </div>
      )}

      {/* Category */}
      {category && (
        <div className="mb-4">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-500/20 text-slate-300">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M10 4H4c-1.11 0-2 .89-2 2v6c0 1.11.89 2 2 2h6c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm10 0h-6c-1.11 0-2 .89-2 2v6c0 1.11.89 2 2 2h6c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zM4 18h6c1.11 0 2-.89 2-2v-6c0-1.11-.89-2-2-2H4c-1.11 0-2 .89-2 2v6c0 1.11.89 2 2 2zm16-6h-6c-1.11 0-2 .89-2 2v6c0 1.11.89 2 2 2h6c1.1 0 2-.89 2-2v-6c0-1.11-.89-2-2-2z"/>
            </svg>
            {category}
          </span>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-sm text-slate-400 pt-4 border-t border-slate-700/50">
        {/* Due Date */}
        <div>
          {taskDeadline ? (
            <span className={isOverdue ? 'text-red-400 font-medium' : ''}>
              Tenggat: {formatDate(taskDeadline)}
            </span>
          ) : (
            <span>Tanpa tenggat</span>
          )}
        </div>

        {/* Created/Completed */}
        <div>
          {isCompleted && completedAt ? (
            <span className="text-green-400">
              Selesai: {formatDate(completedAt)}
            </span>
          ) : (
            <span>
              Dibuat: {formatDate(createdAt)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
