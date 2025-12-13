import React, { useState, useCallback } from 'react';

const SubtaskManager = ({ task, onUpdate }) => {
  const [subtasks, setSubtasks] = useState(task.subtasks || []);
  const [newSubtask, setNewSubtask] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState(null);

  const updateTaskProgress = useCallback(async (updatedSubtasks) => {
    const progress = calculateProgress(updatedSubtasks);

    console.log('🔄 SubtaskManager: Updating task with:', {
      subtaskCount: updatedSubtasks.length,
      progress
    });

    setIsUpdating(true);
    setUpdateError(null);
    try {
      await onUpdate?.({
        subtasks: updatedSubtasks,
        progress
      });
      console.log('✅ SubtaskManager: Update successful');
    } catch (error) {
      console.error('❌ SubtaskManager: Failed to update subtasks:', error);
      setUpdateError('Gagal menyimpan. Coba lagi.');
      throw error;
    } finally {
      setIsUpdating(false);
    }
  }, [onUpdate]);

  const calculateProgress = (subtaskList) => {
    if (subtaskList.length === 0) return 0;
    const completed = subtaskList.filter(st => st.completed).length;
    return Math.round((completed / subtaskList.length) * 100);
  };

  const handleAddSubtask = async () => {
    if (!newSubtask.trim()) return;

    const updatedSubtasks = [
      ...subtasks,
      {
        id: Date.now(),
        text: newSubtask.trim(),
        completed: false,
        createdAt: new Date().toISOString()
      }
    ];

    setSubtasks(updatedSubtasks);
    setNewSubtask('');
    setIsAdding(false);

    await updateTaskProgress(updatedSubtasks);
  };

  const handleToggleSubtask = async (subtaskId) => {
    const updatedSubtasks = subtasks.map(st =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );

    setSubtasks(updatedSubtasks);
    await updateTaskProgress(updatedSubtasks);
  };

  const handleDeleteSubtask = async (subtaskId) => {
    const updatedSubtasks = subtasks.filter(st => st.id !== subtaskId);
    setSubtasks(updatedSubtasks);
    await updateTaskProgress(updatedSubtasks);
  };

  const currentProgress = calculateProgress(subtasks);
  const completedCount = subtasks.filter(st => st.completed).length;

  return (
    <div className="space-y-4">
      {/* Error Message */}
      {updateError && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs px-3 py-2 rounded-lg flex items-center justify-between">
          <span>{updateError}</span>
          <button onClick={() => setUpdateError(null)} className="text-red-400 hover:text-red-300">
            ✕
          </button>
        </div>
      )}

      {/* Progress Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h4 className="text-sm font-semibold text-white">Progress Tugas</h4>
          <span className="text-xs text-slate-400">
            {completedCount} / {subtasks.length} selesai
          </span>
          {isUpdating && (
            <span className="text-xs text-blue-400 animate-pulse">💾 Menyimpan...</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-blue-400">{currentProgress}%</span>
        </div>
      </div>

      {/* Progress Bar */}
      {subtasks.length > 0 && (
        <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-500 rounded-full"
            style={{ width: `${currentProgress}%` }}
          />
        </div>
      )}

      {/* Subtasks List */}
      <div className="space-y-2">
        {subtasks.map((subtask) => (
          <div
            key={subtask.id}
            className="flex items-center gap-3 p-3 bg-slate-700/30 hover:bg-slate-700/50 rounded-lg transition-all group"
          >
            {/* Checkbox */}
            <button
              onClick={() => handleToggleSubtask(subtask.id)}
              className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                subtask.completed
                  ? 'bg-blue-500 border-blue-500'
                  : 'border-slate-500 hover:border-blue-400'
              }`}
            >
              {subtask.completed && (
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </button>

            {/* Text */}
            <span
              className={`flex-1 text-sm transition-all ${
                subtask.completed
                  ? 'line-through text-slate-500'
                  : 'text-slate-200'
              }`}
            >
              {subtask.text}
            </span>

            {/* Delete Button */}
            <button
              onClick={() => handleDeleteSubtask(subtask.id)}
              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 rounded transition-all"
            >
              <svg className="w-4 h-4 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Add Subtask */}
      {isAdding ? (
        <div className="flex flex-col sm:flex-row gap-2 animate-slide-up">
          <input
            type="text"
            value={newSubtask}
            onChange={(e) => setNewSubtask(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddSubtask()}
            placeholder="Misalnya: Manasin air"
            className="flex-1 bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddSubtask}
              className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium text-white transition-colors"
            >
              Tambah
            </button>
            <button
              onClick={() => {
                setIsAdding(false);
                setNewSubtask('');
              }}
              className="flex-1 sm:flex-none px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-medium text-slate-300 transition-colors"
            >
              Batal
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsAdding(true)}
          className="w-full p-3 border-2 border-dashed border-slate-600 hover:border-blue-500/50 rounded-lg text-sm text-slate-400 hover:text-blue-400 transition-all flex items-center justify-center gap-2 group"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
              clipRule="evenodd"
            />
          </svg>
          <span className="font-medium">Tambah Progress Baru</span>
        </button>
      )}

      {/* Helper Text */}
      {subtasks.length === 0 && !isAdding && (
        <p className="text-xs text-slate-500 text-center py-2">
          💡 Tambahkan langkah-langkah yang perlu dilakukan untuk menyelesaikan tugas ini
        </p>
      )}
    </div>
  );
};

export default SubtaskManager;
