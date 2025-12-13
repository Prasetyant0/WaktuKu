/**
 * TaskForm Component - Modern Task Form
 * User-friendly form with clean design
 */

import React, { useEffect } from 'react';
import { useTaskForm } from '../../hooks/useTasks';
import { useAlert } from '../../hooks/useAlert';
import Alert from '../ui/Alert';

const TaskForm = ({
  initialTask = null,
  onSubmit,
  onCancel,
  loading = false,
  className = ''
}) => {
  const {
    formData,
    errors,
    isDirty,
    updateField,
    validateForm,
    resetForm
  } = useTaskForm(initialTask);

  const { alert, showConfirm } = useAlert();
  const isEditing = !!initialTask;

  // Reset form when initialTask changes
  useEffect(() => {
    resetForm();
  }, [initialTask, resetForm]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit?.(formData);
      if (!isEditing) {
        resetForm();
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleCancel = async () => {
    if (isDirty) {
      const confirmed = await showConfirm(
        'Ada perubahan yang belum disimpan. Yakin ingin membatalkan?',
        'Batalkan Perubahan?'
      );
      if (confirmed) {
        resetForm();
        onCancel?.();
      }
    } else {
      onCancel?.();
    }
  };

  return (
    <div className={`space-y-6 animate-slide-up ${className}`}>
      {/* Header */}
      <div className="relative">
        {/* Back Button */}
        <button
          onClick={onCancel}
          className="absolute left-0 top-0 w-10 h-10 bg-slate-700/50 hover:bg-slate-600/50 rounded-lg flex items-center justify-center transition-colors mb-6"
        >
          <svg className="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
          </svg>
        </button>

        <div className="text-center">
          <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4 mt-12">
            <svg className="w-8 h-8 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
              {isEditing ? (
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
              ) : (
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
              )}
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            {isEditing ? 'Edit Tugas' : 'Buat Tugas Baru'}
          </h2>
          <p className="text-slate-300">
            {isEditing ? 'Perbarui informasi tugas Anda' : 'Isi detail tugas yang ingin dikerjakan'}
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Judul Tugas <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="Masukkan judul tugas..."
              className={`w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                errors.title ? 'border-red-400 bg-red-900/20' : ''
              }`}
              disabled={loading}
            />
            {errors.title && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Deskripsi
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Tambahkan deskripsi tugas (opsional)..."
              rows={3}
              className={`w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none ${
                errors.description ? 'border-red-400 bg-red-900/20' : ''
              }`}
              disabled={loading}
            />
            {errors.description && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
                {errors.description}
              </p>
            )}
          </div>

          {/* Priority & Category Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">Prioritas</label>
              <select
                value={formData.priority}
                onChange={(e) => updateField('priority', e.target.value)}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                disabled={loading}
              >
                <option value="low">🟢 Rendah</option>
                <option value="medium">🟡 Sedang</option>
                <option value="high">🔴 Tinggi</option>
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">Kategori</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => updateField('category', e.target.value)}
                placeholder="Kategori (opsional)"
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                disabled={loading}
              />
            </div>
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Tenggat Waktu
            </label>
            <input
              type="datetime-local"
              value={formData.deadline}
              onChange={(e) => updateField('deadline', e.target.value)}
              className={`w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                errors.deadline ? 'border-red-400 bg-red-900/20' : ''
              }`}
              disabled={loading}
            />
            {errors.deadline && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
                {errors.deadline}
              </p>
            )}
          </div>

          {/* Progress (only for editing) */}
          {isEditing && (
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Progres ({formData.progress}%)
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={formData.progress}
                onChange={(e) => updateField('progress', parseInt(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider accent-blue-500"
                disabled={loading}
              />
              <div className="flex justify-between text-sm text-slate-400 mt-2">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pb-5">
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            disabled={loading}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
            Batal
          </button>

          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            disabled={loading || !formData.title.trim()}
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Menyimpan...
              </div>
            ) : (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z"/>
                </svg>
                {isEditing ? 'Update Tugas' : 'Simpan Tugas'}
              </>
            )}
          </button>
        </div>
      </form>

      <Alert
        isOpen={alert.isOpen}
        onClose={alert.onCancel}
        onConfirm={alert.onConfirm}
        title={alert.title}
        message={alert.message}
        type={alert.type}
        confirmText={alert.confirmText}
        cancelText={alert.cancelText}
      />
    </div>
  );
};

export default TaskForm;
