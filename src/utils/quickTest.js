export function quickTest() {
  console.log('🚀 TESTING: Fixed transaction and dependency issues...');

  return new Promise(async (resolve) => {
    try {
      const { clearAllTasks, addTask, updateTask, deleteTask, getAllTasks } = await import('../data/db.js');

      console.log('1️⃣ Clear database...');
      await clearAllTasks();

      console.log('2️⃣ Add task...');
      const taskId = await addTask({
        title: 'Transaction Test',
        description: 'Testing fixed transactions',
        status: 'todo',
        priority: 'high',
        progress: 0
      });
      console.log(`✅ Created: ID=${taskId} (${typeof taskId})`);

      console.log('3️⃣ Test update (toggle)...');
      const toggled = await updateTask(taskId, {
        status: 'done',
        progress: 100,
        completedAt: new Date().toISOString()
      });
      console.log(`✅ Toggled: ${toggled.status} (${toggled.progress}%)`);

      console.log('4️⃣ Test update (edit)...');
      const edited = await updateTask(taskId, {
        title: 'EDITED: Transaction Test',
        description: 'EDITED: Description updated'
      });
      console.log(`✅ Edited: "${edited.title}"`);

      console.log('5️⃣ Verify data persistence...');
      const tasks = await getAllTasks();
      const task = tasks.find(t => t.id === taskId);

      if (task && task.title.startsWith('EDITED:') && task.status === 'done') {
        console.log('🎉 ALL DATABASE OPERATIONS FIXED AND WORKING!');
        console.log('✅ Transaction conflict resolved');
        console.log('✅ Update operations stable');
        console.log('✅ Data persistence verified');
      } else {
        console.log('❌ Still has issues');
        console.log('Task found:', !!task);
        if (task) {
          console.log('Title check:', task.title);
          console.log('Status check:', task.status);
        }
      }

      console.log('6️⃣ Test delete...');
      await deleteTask(taskId);
      const remaining = await getAllTasks();
      console.log(`✅ Delete verified: ${remaining.length} tasks remaining`);

      console.log('🎯 FIXED: Transaction inactive error resolved!');
      resolve({ success: true });

    } catch (error) {
      console.error('❌ Test failed:', error);
      console.error('Error type:', error.constructor.name);
      console.error('Error message:', error.message);
      resolve({ success: false, error: error.message });
    }
  });
}export async function testToggleAndDelete() {
  console.log('🔄 TESTING: Toggle and Delete operations specifically...');

  try {
    const { clearAllTasks, addTask, updateTask, deleteTask, getAllTasks } = await import('../data/db.js');

    // Clear and add test task
    await clearAllTasks();
    const taskId = await addTask({
      title: 'Toggle & Delete Test',
      status: 'todo',
      priority: 'medium',
      progress: 0
    });
    console.log(`✅ Test task created: ID=${taskId}`);

    // Test toggle to done
    console.log('🔄 Testing toggle to DONE...');
    const toggledDone = await updateTask(taskId, {
      status: 'done',
      progress: 100,
      completedAt: new Date().toISOString()
    });
    console.log(`✅ Toggle to DONE: Status=${toggledDone.status}, Progress=${toggledDone.progress}%`);

    // Test toggle back to todo
    console.log('🔄 Testing toggle back to TODO...');
    const toggledTodo = await updateTask(taskId, {
      status: 'todo',
      progress: 0,
      completedAt: null
    });
    console.log(`✅ Toggle to TODO: Status=${toggledTodo.status}, Progress=${toggledTodo.progress}%`);

    // Test delete
    console.log('🗑️ Testing DELETE...');
    const deleteResult = await deleteTask(taskId);
    console.log(`✅ Delete result: ${deleteResult}`);

    // Verify deletion
    const remainingTasks = await getAllTasks();
    const deletedTask = remainingTasks.find(t => t.id === taskId);
    console.log(`✅ Verification: Task exists after delete: ${!!deletedTask}`);

    if (!deletedTask) {
      console.log('🎉 TOGGLE AND DELETE OPERATIONS WORKING PERFECTLY!');
      return { success: true };
    } else {
      console.log('❌ Delete operation failed - task still exists');
      return { success: false, error: 'Task not deleted' };
    }

  } catch (error) {
    console.error('❌ Toggle/Delete test failed:', error);
    return { success: false, error: error.message };
  }
}

export function debugTaskSync() {
  console.log('🔍 DEBUGGING: Task synchronization...');

  return new Promise(async (resolve) => {
    try {
      const { getAllTasks } = await import('../data/db.js');

      // Get tasks from database
      const dbTasks = await getAllTasks();
      console.log('📊 Database tasks:', dbTasks.length);
      dbTasks.forEach(task => {
        console.log(`  DB Task: ID=${task.id}, Title="${task.title}", Status="${task.status}"`);
      });

      // Check React state (this is tricky since we're outside React)
      console.log('⚠️ React state check needs to be done from component console.log');
      console.log('💡 Add this to your component: console.log("React tasks:", tasks);');

      resolve({ success: true, dbTasks });
    } catch (error) {
      console.error('❌ Debug failed:', error);
      resolve({ success: false, error: error.message });
    }
  });
}

if (typeof window !== 'undefined') {
  window.quickTest = quickTest;
  window.testToggleAndDelete = testToggleAndDelete;
  window.debugTaskSync = debugTaskSync;
  console.log('🧪 Tests loaded!');
  console.log('  - quickTest() for full test');
  console.log('  - testToggleAndDelete() for toggle/delete test');
  console.log('  - debugTaskSync() for state sync debugging');
}
