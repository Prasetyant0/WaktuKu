const DB_NAME = 'WaktuKuDB';
const DB_VERSION = 2;
const STORE_NAME = 'tasks';

export function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true
        });

        store.createIndex('status', 'status', { unique: false });
        store.createIndex('priority', 'priority', { unique: false });
        store.createIndex('deadline', 'deadline', { unique: false });
        store.createIndex('dueDate', 'dueDate', { unique: false });
        store.createIndex('createdAt', 'createdAt', { unique: false });
        store.createIndex('category', 'category', { unique: false });
        store.createIndex('progress', 'progress', { unique: false });
      }
    };
  });
}

export async function getAllTasks() {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error getting all tasks:', error);
    throw error;
  }
}

export async function getTask(id) {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);

    const numericId = Number(id);
    if (isNaN(numericId) || numericId <= 0) {
      throw new Error(`Invalid task ID: ${id}`);
    }

    return new Promise((resolve, reject) => {
      const request = store.get(numericId);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error getting task:', error);
    throw error;
  }
}

export async function addTask(taskData) {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    const task = {
      title: taskData.title,
      description: taskData.description || '',
      deadline: taskData.deadline || taskData.dueDate || null,
      status: taskData.status || 'todo',
      progress: taskData.progress || 0,
      priority: taskData.priority || 'medium',
      category: taskData.category || '',
      subtasks: taskData.subtasks || [],
      progressBeforeDone: taskData.progressBeforeDone,
      createdAt: taskData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const request = store.add(task);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error adding task:', error);
    throw error;
  }
}

export async function updateTask(id, updates) {
  try {
    const numericId = Number(id);
    if (isNaN(numericId) || numericId <= 0) {
      throw new Error(`Invalid task ID: ${id}`);
    }

    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const getRequest = store.get(numericId);
      getRequest.onsuccess = () => {
        const existingTask = getRequest.result;
        if (!existingTask) {
          reject(new Error(`Task with ID ${numericId} not found`));
          return;
        }

        const updatedTask = {
          ...existingTask,
          ...updates,
          id: numericId,
          updatedAt: new Date().toISOString()
        };

        const putRequest = store.put(updatedTask);
        putRequest.onsuccess = () => resolve(updatedTask);
        putRequest.onerror = () => reject(putRequest.error);
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  } catch (error) {
    console.error('Error updating task:', error);
    throw error;
  }
}

export async function deleteTask(id) {
  try {
    const numericId = Number(id);
    if (isNaN(numericId) || numericId <= 0) {
      throw new Error(`Invalid task ID: ${id}`);
    }

    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.delete(numericId);
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
}

export async function getTasksByStatus(status) {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('status');

    return new Promise((resolve, reject) => {
      const request = index.getAll(status);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error getting tasks by status:', error);
    throw error;
  }
}

export async function getTasksByPriority(priority) {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('priority');

    return new Promise((resolve, reject) => {
      const request = index.getAll(priority);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error getting tasks by priority:', error);
    throw error;
  }
}

export async function clearAllTasks() {
  try {
    const db = await openDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.clear();
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error clearing tasks:', error);
    throw error;
  }
}

export async function getTaskStats() {
  try {
    const tasks = await getAllTasks();
    const today = new Date().toDateString();

    const stats = {
      total: tasks.length,
      done: tasks.filter(task => task.status === 'done').length,
      todo: tasks.filter(task => task.status === 'todo').length,
      inProgress: tasks.filter(task => task.status === 'in-progress').length,
      overdue: tasks.filter(task => {
        const deadline = task.deadline || task.dueDate;
        if (!deadline) return false;
        return new Date(deadline) < new Date() && task.status !== 'done';
      }).length,
      dueToday: tasks.filter(task => {
        const deadline = task.deadline || task.dueDate;
        if (!deadline) return false;
        return new Date(deadline).toDateString() === today;
      }).length,
      highPriority: tasks.filter(task => task.priority === 'high').length,
      averageProgress: tasks.length > 0
        ? Math.round(tasks.reduce((sum, task) => sum + (task.progress || 0), 0) / tasks.length)
        : 0
    };
    stats.completionRate = stats.total > 0
      ? Math.round((stats.done / stats.total) * 100)
      : 0;

    return stats;
  } catch (error) {
    console.error('Error getting task statistics:', error);
    throw error;
  }
}

export default {
  openDB,
  getAllTasks,
  getTask,
  addTask,
  updateTask,
  deleteTask,
  getTasksByStatus,
  getTasksByPriority,
  clearAllTasks,
  getTaskStats
};
