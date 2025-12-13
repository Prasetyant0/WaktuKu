import React, { useState, useEffect } from 'react';
import Layout from './components/layout/Layout';
import { TaskList, TaskForm } from './components/tasks';
import { useTasks, useTaskStats } from './hooks/useTasks';
import { useAlert } from './hooks/useAlert';
import { useProfile } from './hooks/useProfile';
import Alert from './components/ui/Alert';
import Statistics from './pages/Statistics';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Onboarding from './pages/Onboarding';
import { setupNotificationScheduler } from './utils/notifications';
import './index.css';

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedTask, setSelectedTask] = useState(null);

  // Hooks
  const { profile, loading: profileLoading } = useProfile();
  const {
    tasks,
    loading: tasksLoading,
    error: tasksError,
    createTask,
    editTask,
    removeTask,
    toggleTaskComplete
  } = useTasks();

  // Setup notification scheduler
  useEffect(() => {
    if (profile.notifications && tasks.length > 0) {
      const intervalId = setupNotificationScheduler(() => tasks);
      return () => clearInterval(intervalId);
    }
  }, [profile.notifications, tasks]);

  const {
    stats,
    loading: statsLoading
  } = useTaskStats();

  const { alert, showConfirm, showSuccess, showError } = useAlert();

  // Event handlers
  const handleCreateTask = async (taskData) => {
    try {
      await createTask(taskData);
      setActiveView('tasks');
      await showSuccess('Tugas berhasil dibuat!');
    } catch (error) {
      console.error('Create error:', error);
      await showError('Gagal membuat tugas. Silakan coba lagi.');
    }
  };

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setActiveView('editTask');
  };

  const handleUpdateTask = async (taskData) => {
    if (selectedTask) {
      try {
        await editTask(selectedTask.id, taskData);
        setSelectedTask(null);
        setActiveView('tasks');
        await showSuccess('Tugas berhasil diperbarui!');
      } catch (error) {
        console.error('Update error:', error);
        await showError('Gagal memperbarui tugas. Silakan coba lagi.');
      }
    }
  };

  const handleDeleteTask = async (taskId) => {
    console.log('🗑️ App: handleDeleteTask called with:', taskId, 'Type:', typeof taskId);
    const confirmed = await showConfirm(
      'Tugas akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.',
      'Hapus Tugas?'
    );
    if (confirmed) {
      console.log('🗑️ App: User confirmed deletion, calling removeTask...');
      try {
        await removeTask(taskId);
        console.log('✅ App: removeTask completed successfully');
        await showSuccess('Tugas berhasil dihapus!');
      } catch (error) {
        console.error('❌ App: Delete task error:', error);
        await showError('Gagal menghapus tugas. Silakan coba lagi.');
      }
    } else {
      console.log('❌ App: User cancelled deletion');
    }
  };

  const handleCancelForm = () => {
    setSelectedTask(null);
    setActiveView(tasks.length > 0 ? 'tasks' : 'dashboard');
  };

  const handleNavigation = (view) => {
    setActiveView(view);
    setSelectedTask(null);
  };

  const handleToggleComplete = async (taskId) => {
    console.log('🔄 App: handleToggleComplete called with:', taskId, 'Type:', typeof taskId);
    console.log('📊 App: Current tasks in state:', tasks.map(t => ({ id: t.id, title: t.title, status: t.status })));

    // Cari task untuk cek status
    const task = tasks.find(t => t.id === Number(taskId));
    if (!task) {
      await showError('Task tidak ditemukan.');
      return;
    }

    // Jika mau mark done, tanya konfirmasi dulu
    if (task.status !== 'done') {
      const confirmed = await showConfirm(
        'Yakin semua pekerjaan sudah selesai?',
        'Tandai Selesai?'
      );
      if (!confirmed) {
        return; // User cancel, tidak jadi mark done
      }
    }

    try {
      console.log('🔄 App: Calling toggleTaskComplete...');
      await toggleTaskComplete(taskId);
      console.log('✅ App: toggleTaskComplete completed successfully');
    } catch (error) {
      console.error('❌ App: Toggle complete error:', error);
      await showError('Gagal mengubah status tugas. Silakan coba lagi.');
    }
  };

  const handleTaskUpdate = async (taskId, updates) => {
    console.log('📝 App: handleTaskUpdate called with:', taskId, updates);
    try {
      const result = await editTask(taskId, updates);
      console.log('✅ App: editTask successful:', result);
      return result;
    } catch (error) {
      console.error('❌ App: Update task error:', error);
      await showError('Gagal memperbarui progress tugas.');
      throw error; // Re-throw agar SubtaskManager tahu ada error
    }
  };

  const renderContent = () => {
    switch (activeView) {
      case 'tasks':
        return (
          <div className="animate-fade-in">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Daftar Tugas</h2>
              <p className="text-slate-300">Kelola dan pantau semua tugas Anda</p>
            </div>

            {/* Task Count Summary */}
            {tasks.length > 0 && (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-4 mb-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-300">Total Tugas:</span>
                  <span className="text-white font-medium">{tasks.length}</span>
                </div>
                <div className="flex justify-between items-center text-sm mt-2">
                  <span className="text-slate-300">Selesai:</span>
                  <span className="text-green-400 font-medium">{tasks.filter(t => t.status === 'done').length}</span>
                </div>
              </div>
            )}

            <TaskList
              tasks={tasks}
              loading={tasksLoading}
              error={tasksError}
              onToggleComplete={handleToggleComplete}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
              onUpdateTask={handleTaskUpdate}
              onAddTask={() => setActiveView('addTask')}
              showStats={false}
            />
          </div>
        );

      case 'addTask':
        return (
          <div>
            <TaskForm
              onSubmit={handleCreateTask}
              onCancel={handleCancelForm}
              loading={tasksLoading}
            />
          </div>
        );

      case 'editTask':
        return (
          <div>
            <TaskForm
              initialTask={selectedTask}
              onSubmit={handleUpdateTask}
              onCancel={handleCancelForm}
              loading={tasksLoading}
            />
          </div>
        );

      case 'stats':
        return <Statistics />;

      case 'profile':
        return <Profile />;

      case 'settings':
        return <Settings />;

      case 'dashboard':
      default:
        return (
          <div className="space-y-6">
            {/* Welcome Section */}
            <div className="text-center">
              <h1 className="text-2xl font-bold text-white mb-2">Dashboard</h1>
              <p className="text-slate-300">
                Selamat datang! Berikut ringkasan tugas dan produktivitas Anda.
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up">
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-slate-600/30 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-slate-300" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/>
                    </svg>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-2xl font-bold text-white">
                    {tasks.filter(t => t.status === 'done').length}
                  </div>
                  <div className="text-slate-300 text-sm">Tugas Selesai</div>
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-slate-600/30 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-slate-300" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                    </svg>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-2xl font-bold text-white">
                    {tasks.length}
                  </div>
                  <div className="text-slate-300 text-sm">Total Tugas</div>
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-slate-600/30 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-slate-300" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 00-2 2v6a2 2 0 00-2 2zm0-10V9a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                    </svg>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-2xl font-bold text-white">
                    {tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100) : 0}%
                  </div>
                  <div className="text-slate-300 text-sm">Tingkat Progres</div>
                </div>
                <div className="mt-4">
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="h-2 bg-slate-400 rounded-full transition-all"
                      style={{ width: `${tasks.length > 0 ? (tasks.filter(t => t.status === 'done').length / tasks.length) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Tasks */}
            {tasks.length > 0 ? (
              <div className="space-y-4 animate-slide-up">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold text-white">Tugas Terbaru</h3>
                  <button
                    onClick={() => setActiveView('tasks')}
                    className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-4 py-2 rounded-lg transition-colors animate-pulse-hover"
                  >
                    Lihat Semua
                  </button>
                </div>
                <TaskList
                  tasks={tasks.slice(0, 3)}
                  loading={tasksLoading}
                  error={tasksError}
                  onToggleComplete={handleToggleComplete}
                  onEditTask={handleEditTask}
                  onDeleteTask={handleDeleteTask}
                  onUpdateTask={handleTaskUpdate}
                  onAddTask={() => setActiveView('addTask')}
                  showStats={false}
                />
              </div>
            ) : (
              /* Empty State */
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-12 h-12 text-slate-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/>
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Siap untuk Memulai?</h3>
                <p className="text-slate-300 mb-6 max-w-md mx-auto">
                  Buat tugas pertama Anda dan mulai kelola produktivitas dengan efektif.
                </p>
                <button
                  onClick={() => setActiveView('addTask')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 mx-auto transition-colors"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                  </svg>
                  Buat Tugas Pertama
                </button>
              </div>
            )}
          </div>
        );
    }
  };

  // Show onboarding if user hasn't completed it
  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-pulse text-slate-400 text-lg">Memuat...</div>
      </div>
    );
  }

  if (!profile.onboardingCompleted) {
    return <Onboarding onComplete={() => window.location.reload()} />;
  }

  return (
    <Layout
      activeView={activeView}
      onNavigate={handleNavigation}
      taskCount={tasks.filter(t => t.status !== 'done').length}
      userName={profile.name}
      userAvatar={profile.avatar}
      userProfile={profile}
    >
      {renderContent()}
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
    </Layout>
  );
}

export default App;
