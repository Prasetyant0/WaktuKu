/**
 * Debug utilities for WaktuKu App
 * These functions can be used in browser console for debugging
 */

import { getAllTasks, clearAllTasks, addTask } from '../data/db.js';

/**
 * Debug function to inspect all tasks in database
 */
export async function debugShowAllTasks() {
  try {
    const tasks = await getAllTasks();
    console.log('📋 All tasks in database:');
    console.table(tasks);
    return tasks;
  } catch (error) {
    console.error('❌ Error getting tasks:', error);
    return [];
  }
}

/**
 * Debug function to clear all tasks
 */
export async function debugClearAllTasks() {
  try {
    await clearAllTasks();
    console.log('🗑️ All tasks cleared from database');
    return true;
  } catch (error) {
    console.error('❌ Error clearing tasks:', error);
    return false;
  }
}

/**
 * Debug function to add sample tasks
 */
export async function debugAddSampleTasks() {
  try {
    const sampleTasks = [
      {
        title: 'Sample Task 1',
        description: 'This is a test task',
        priority: 'high',
        status: 'todo',
        progress: 0
      },
      {
        title: 'Sample Task 2',
        description: 'Another test task',
        priority: 'medium',
        status: 'in-progress',
        progress: 50
      },
      {
        title: 'Sample Task 3',
        description: 'Completed test task',
        priority: 'low',
        status: 'done',
        progress: 100
      }
    ];

    const results = [];
    for (const taskData of sampleTasks) {
      const id = await addTask(taskData);
      results.push({ ...taskData, id });
    }

    console.log('✅ Sample tasks added:');
    console.table(results);
    return results;
  } catch (error) {
    console.error('❌ Error adding sample tasks:', error);
    return [];
  }
}

/**
 * Expose debug functions to window for console access
 */
if (typeof window !== 'undefined') {
  window.WaktuKuDebug = {
    showAllTasks: debugShowAllTasks,
    clearAllTasks: debugClearAllTasks,
    addSampleTasks: debugAddSampleTasks,

    // Quick helpers
    reset: async () => {
      await debugClearAllTasks();
      return await debugAddSampleTasks();
    },

    inspect: debugShowAllTasks
  };

  console.log('🔧 Debug utilities loaded! Use WaktuKuDebug.* functions in console');
}
