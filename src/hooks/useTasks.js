import { useState, useEffect, useCallback } from 'react';
import {
  getAllTasks,
  addTask,
  updateTask,
  deleteTask,
  getTaskStats,
  getTasksByStatus,
  getTasksByPriority
} from '../data/db.js';

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const allTasks = await getAllTasks();

      // Sort tasks by creation date (newest first)
      const sortedTasks = allTasks.sort((a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
      );

      setTasks(sortedTasks);
    } catch (err) {
      console.error('Error loading tasks:', err);
      setError('Gagal memuat tasks. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }, []);


  const createTask = useCallback(async (taskData) => {
    try {
      setError(null);
      const taskId = await addTask(taskData);


      await loadTasks();

      return taskId;
    } catch (err) {
      console.error('Error creating task:', err);
      setError('Gagal membuat task. Silakan coba lagi.');
      throw err;
    }
  }, [loadTasks]);

  const editTask = useCallback(async (taskId, updates) => {
    const numericId = Number(taskId);
    if (isNaN(numericId) || numericId <= 0) {
      throw new Error('Invalid task ID');
    }

    let originalTask = null;

    setTasks(prevTasks => {
      originalTask = prevTasks.find(t => t.id === numericId);
      if (!originalTask) {
        return prevTasks;
      }
      return prevTasks.map(task =>
        task.id === numericId ? { ...task, ...updates, updatedAt: new Date().toISOString() } : task
      );
    });

    if (!originalTask) {
      throw new Error(`Task with ID ${taskId} not found`);
    }

    try {
      setError(null);
      const updatedTask = await updateTask(numericId, updates);

      setTasks(prevTasks =>
        prevTasks.map(task =>
          task.id === numericId ? updatedTask : task
        )
      );

      return updatedTask;
    } catch (err) {
      setTasks(prevTasks =>
        prevTasks.map(task =>
          task.id === numericId ? originalTask : task
        )
      );

      console.error('Error updating task:', err);
      setError('Gagal mengupdate task. Silakan coba lagi.');
      throw err;
    }
  }, []);

  const removeTask = useCallback(async (taskId) => {
    console.log('🗑️ Remove task called with ID:', taskId, 'Type:', typeof taskId);
    const numericId = Number(taskId);
    if (isNaN(numericId) || numericId <= 0) {
      console.error('❌ Invalid task ID for delete:', taskId);
      throw new Error('Invalid task ID');
    }
    let taskToRemove = null;

    setTasks(prevTasks => {
      taskToRemove = prevTasks.find(task => task.id === numericId);
      console.log('🔍 Task found in state for deletion:', !!taskToRemove);
      if (!taskToRemove) {
        console.log('⚠️ Task not found in local state for deletion');
        return prevTasks;
      }
      return prevTasks.filter(task => task.id !== numericId);
    });

    if (!taskToRemove) {
      console.log('🔄 Task not in state, attempting direct database delete...');
      try {
        const { getTask } = await import('../data/db.js');
        taskToRemove = await getTask(numericId);
        if (!taskToRemove) {
          throw new Error(`Task with ID ${taskId} not found in database`);
        }
        console.log('✅ Found task in database for deletion:', taskToRemove.title);
      } catch (dbError) {
        console.error('❌ Database lookup for delete failed:', dbError);
        await loadTasks();
        throw new Error(`Task with ID ${taskId} not found`);
      }
    }

    try {
      setError(null);
      await deleteTask(numericId);
      return true;
    } catch (err) {
      setTasks(prevTasks => [...prevTasks, taskToRemove].sort((a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
      ));

      console.error('Error deleting task:', err);
      setError('Gagal menghapus task. Silakan coba lagi.');
      throw err;
    }
  }, []);

  const toggleTaskComplete = useCallback(async (taskId) => {
    console.log('🔄 Toggle task called with ID:', taskId, 'Type:', typeof taskId);
    const numericId = Number(taskId);
    if (isNaN(numericId) || numericId <= 0) {
      console.error('❌ Invalid task ID:', taskId);
      throw new Error('Invalid task ID');
    }

    let currentTask = null;
    let updates = null;

    setTasks(prevTasks => {
      currentTask = prevTasks.find(task => task.id === numericId);
      console.log('🔍 Task found in state:', !!currentTask);
      console.log('📊 Current tasks in state:', prevTasks.map(t => ({ id: t.id, title: t.title })));

      if (!currentTask) {
        console.log('⚠️ Task not found in local state, will check database');
        return prevTasks;
      }

      const newStatus = currentTask.status === 'done' ? 'todo' : 'done';

      // Simpan progress asli sebelum mark done, restore saat un-done
      let newProgress;
      if (newStatus === 'done') {
        // Mark as done: simpan progress asli di field khusus, set progress jadi 100
        newProgress = 100;
        updates = {
          status: newStatus,
          progress: newProgress,
          progressBeforeDone: currentTask.progress || 0, // Simpan progress asli
          completedAt: new Date().toISOString()
        };
      } else {
        // Un-done: restore progress asli dari field khusus
        newProgress = currentTask.progressBeforeDone !== undefined ? currentTask.progressBeforeDone : 0;
        updates = {
          status: newStatus,
          progress: newProgress,
          progressBeforeDone: undefined, // Hapus field temporary
          completedAt: null
        };
      }

      return prevTasks.map(task =>
        task.id === numericId ? { ...task, ...updates } : task
      );
    });

    if (!currentTask) {
      console.log('🔄 Task not in state, fetching from database...');
      try {
        const { getTask } = await import('../data/db.js');
        currentTask = await getTask(numericId);
        if (!currentTask) {
          throw new Error(`Task with ID ${taskId} not found in database either`);
        }
        console.log('✅ Found task in database:', currentTask.title);

        const newStatus = currentTask.status === 'done' ? 'todo' : 'done';

        let newProgress;
        if (newStatus === 'done') {
          newProgress = 100;
          updates = {
            status: newStatus,
            progress: newProgress,
            progressBeforeDone: currentTask.progress || 0,
            completedAt: new Date().toISOString()
          };
        } else {
          newProgress = currentTask.progressBeforeDone !== undefined ? currentTask.progressBeforeDone : 0;
          updates = {
            status: newStatus,
            progress: newProgress,
            progressBeforeDone: undefined,
            completedAt: null
          };
        }
      } catch (dbError) {
        console.error('❌ Database lookup failed:', dbError);
        await loadTasks();
        throw new Error(`Task with ID ${taskId} not found`);
      }
    }

    try {
      setError(null);
      const updatedTask = await updateTask(numericId, updates);
      console.log('✅ Database update successful:', updatedTask);

      setTasks(prevTasks => {
        const taskExists = prevTasks.find(t => t.id === numericId);
        if (!taskExists) {
          console.log('🔄 Task not in state after update, reloading all tasks...');
          loadTasks();
          return prevTasks;
        }
        return prevTasks.map(task =>
          task.id === numericId ? updatedTask : task
        );
      });

      return updatedTask;
    } catch (err) {
      if (currentTask) {
        setTasks(prevTasks =>
          prevTasks.map(task =>
            task.id === numericId ? currentTask : task
          )
        );
      } else {
        console.log('🔄 Rollback failed, reloading tasks...');
        loadTasks();
      }

      console.error('Error toggling task completion:', err);
      setError('Gagal mengubah status task. Silakan coba lagi.');
      throw err;
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  return {
    tasks,
    loading,
    error,
    createTask,
    editTask,
    removeTask,
    toggleTaskComplete,
    refreshTasks: loadTasks,
    clearError: () => setError(null)
  };
}

export function useTaskStats() {
  const [stats, setStats] = useState({
    total: 0,
    completed: 0, // Match Statistics.jsx expectation
    todo: 0,
    inProgress: 0,
    overdue: 0,
    dueToday: 0,
    highPriority: 0,
    completionRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const taskStats = await getTaskStats();
      // Map 'done' to 'completed' for consistency
      setStats({
        ...taskStats,
        completed: taskStats.done
      });
    } catch (err) {
      console.error('Error loading task stats:', err);
      setError('Gagal memuat statistik.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();

    // Refresh stats every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, [loadStats]);

  return {
    stats,
    loading,
    error,
    refreshStats: loadStats
  };
}

/**
 * Hook for filtered tasks
 * @param {string} filterType - Filter type ('status', 'priority', 'all')
 * @param {string} filterValue - Filter value
 * @returns {Object} Filtered tasks and operations
 */
export function useFilteredTasks(filterType = 'all', filterValue = null) {
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFilteredTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let tasks = [];

      switch (filterType) {
        case 'status':
          if (filterValue) {
            tasks = await getTasksByStatus(filterValue);
          }
          break;
        case 'priority':
          if (filterValue) {
            tasks = await getTasksByPriority(filterValue);
          }
          break;
        default:
          tasks = await getAllTasks();
          break;
      }

      // Sort tasks by creation date (newest first)
      const sortedTasks = tasks.sort((a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
      );

      setFilteredTasks(sortedTasks);
    } catch (err) {
      console.error('Error loading filtered tasks:', err);
      setError('Gagal memuat tasks.');
    } finally {
      setLoading(false);
    }
  }, [filterType, filterValue]);

  useEffect(() => {
    loadFilteredTasks();
  }, [loadFilteredTasks]);

  return {
    tasks: filteredTasks,
    loading,
    error,
    refreshTasks: loadFilteredTasks
  };
}

/**
 * Hook for task form state management
 * @param {Object} initialTask - Initial task data for editing
 * @returns {Object} Form state and handlers
 */
export function useTaskForm(initialTask = null) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    category: '',
    deadline: '', // Changed from dueDate to deadline
    status: 'todo', // Changed from pending to todo
    progress: 0, // Added progress field
    ...initialTask
  });

  const [errors, setErrors] = useState({});
  const [isDirty, setIsDirty] = useState(false);

  const updateField = useCallback((field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setIsDirty(true);

    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  }, [errors]);

  const validateForm = useCallback(() => {
    const newErrors = {};

    if (!formData.title?.trim()) {
      newErrors.title = 'Judul task harus diisi';
    }

    if (formData.title?.length > 100) {
      newErrors.title = 'Judul tidak boleh lebih dari 100 karakter';
    }

    if (formData.description?.length > 500) {
      newErrors.description = 'Deskripsi tidak boleh lebih dari 500 karakter';
    }

    if (formData.deadline && new Date(formData.deadline) < new Date()) {
      newErrors.deadline = 'Tanggal deadline tidak boleh di masa lalu';
    }

    if (formData.progress < 0 || formData.progress > 100) {
      newErrors.progress = 'Progress harus antara 0-100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const resetForm = useCallback(() => {
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      category: '',
      deadline: '',
      status: 'todo',
      progress: 0,
      ...initialTask
    });
    setErrors({});
    setIsDirty(false);
  }, [initialTask]);

  return {
    formData,
    errors,
    isDirty,
    updateField,
    validateForm,
    resetForm,
    setFormData
  };
}

/**
 * Hook for task search and filtering
 * @returns {Object} Search state and functions
 */
export function useTaskSearch() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const searchTasks = useCallback(async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      setIsSearching(true);
      const allTasks = await getAllTasks();

      const filteredTasks = allTasks.filter(task => {
        const searchText = query.toLowerCase();
        return (
          task.title?.toLowerCase().includes(searchText) ||
          task.description?.toLowerCase().includes(searchText) ||
          task.category?.toLowerCase().includes(searchText)
        );
      });

      setSearchResults(filteredTasks);
    } catch (err) {
      console.error('Error searching tasks:', err);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const updateSearchQuery = useCallback((query) => {
    setSearchQuery(query);
    searchTasks(query);
  }, [searchTasks]);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchResults([]);
  }, []);

  return {
    searchQuery,
    searchResults,
    isSearching,
    updateSearchQuery,
    clearSearch
  };
}
