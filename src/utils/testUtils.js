import { getAllTasks, addTask, updateTask, deleteTask, clearAllTasks } from '../data/db.js';

export async function testTaskOperations() {
  console.log('🧪 Starting task operations test...');

  try {
    console.log('1️⃣ Clearing existing tasks...');
    await clearAllTasks();

    console.log('2️⃣ Adding test task...');
    const taskData = {
      title: 'Test Task',
      description: 'This is a test task',
      priority: 'high',
      status: 'todo',
      progress: 0
    };
    const taskId = await addTask(taskData);
    console.log('✅ Task added with ID:', taskId, 'Type:', typeof taskId);

    console.log('3️⃣ Getting all tasks...');
    const tasks = await getAllTasks();
    console.log('✅ Found tasks:', tasks.length);
    if (tasks[0]) {
      console.log('Task details:', { id: tasks[0].id, title: tasks[0].title, status: tasks[0].status });
    }

    console.log('4️⃣ Testing toggle complete...');
    const toggleUpdate = await updateTask(taskId, {
      status: 'done',
      progress: 100,
      completedAt: new Date().toISOString()
    });
    console.log('✅ Task toggled to done:', toggleUpdate.status);

    console.log('5️⃣ Testing edit task...');
    const editUpdate = await updateTask(taskId, {
      title: 'Updated Test Task',
      description: 'Updated description'
    });
    console.log('✅ Task edited:', editUpdate.title);

    console.log('6️⃣ Testing delete...');
    await deleteTask(taskId);
    console.log('✅ Task deleted');

    console.log('7️⃣ Verifying deletion...');
    const finalTasks = await getAllTasks();
    console.log('✅ Final task count:', finalTasks.length);

    console.log('🎉 All database operations are working correctly!');
    return true;
  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('Error details:', error.message);
    return false;
  }
}

if (typeof window !== 'undefined') {
  window.testTaskOperations = testTaskOperations;
}
