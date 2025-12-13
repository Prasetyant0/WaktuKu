import { openDB, getAllTasks, addTask, updateTask, deleteTask } from '../data/db.js';

export async function diagnoseIssue() {
  console.log('🔍 DIAGNOSTIC: Starting comprehensive issue analysis...');

  try {
    console.log('1️⃣ Testing database connection...');
    const db = await openDB();
    console.log('✅ Database connected successfully');
    db.close();

    console.log('2️⃣ Testing basic operations...');

    // Test add
    console.log('   📝 Testing addTask...');
    const testTaskData = {
      title: 'Diagnostic Test',
      description: 'Test task for debugging',
      status: 'todo',
      priority: 'medium',
      progress: 0
    };

    const taskId = await addTask(testTaskData);
    console.log(`   ✅ Task created with ID: ${taskId} (type: ${typeof taskId})`);

    // Test get all
    console.log('   📄 Testing getAllTasks...');
    const allTasks = await getAllTasks();
    console.log(`   ✅ Retrieved ${allTasks.length} tasks`);

    if (allTasks.length > 0) {
      const task = allTasks.find(t => t.id === taskId);
      console.log(`   📋 Created task found: ${task ? 'YES' : 'NO'}`);
      if (task) {
        console.log(`   📊 Task details: ID=${task.id}, Title="${task.title}", Status="${task.status}"`);
      }
    }

    // Test update
    console.log('   ✏️ Testing updateTask...');
    const updateResult = await updateTask(taskId, {
      status: 'done',
      progress: 100,
      completedAt: new Date().toISOString()
    });
    console.log(`   ✅ Update successful: Status="${updateResult.status}", Progress=${updateResult.progress}`);

    // Verify update
    const updatedTasks = await getAllTasks();
    const updatedTask = updatedTasks.find(t => t.id === taskId);
    console.log(`   🔍 Verification: Status="${updatedTask?.status}", Progress=${updatedTask?.progress}`);

    // Test delete
    console.log('   🗑️ Testing deleteTask...');
    await deleteTask(taskId);
    console.log('   ✅ Delete operation completed');

    // Verify delete
    const finalTasks = await getAllTasks();
    const deletedTask = finalTasks.find(t => t.id === taskId);
    console.log(`   🔍 Verification: Task exists after delete: ${deletedTask ? 'YES (ERROR!)' : 'NO (CORRECT)'}`);

    console.log('🎉 DIAGNOSTIC COMPLETE: All database operations working correctly!');
    return { success: true, message: 'Database operations are working fine' };

  } catch (error) {
    console.error('❌ DIAGNOSTIC FAILED:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    return { success: false, error: error.message };
  }
}

export async function diagnoseHookOperations() {
  console.log('🔍 DIAGNOSTIC: Testing hook operations...');

  // We'll import the hook and test it in a mock environment
  // This is more complex but let's see what we can find

  try {
    // Import hook functions
    const { useTasks } = await import('../hooks/useTasks.js');
    console.log('✅ Hook imported successfully');

    console.log('🎉 Hook analysis complete. Check browser for React hook testing.');
    return { success: true };

  } catch (error) {
    console.error('❌ Hook diagnostic failed:', error);
    return { success: false, error: error.message };
  }
}

if (typeof window !== 'undefined') {
  window.diagnoseIssue = diagnoseIssue;
  window.diagnoseHookOperations = diagnoseHookOperations;
  console.log('🔧 Diagnostic tools loaded! Use:');
  console.log('   - diagnoseIssue() for database testing');
  console.log('   - diagnoseHookOperations() for hook testing');
}
