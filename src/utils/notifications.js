// Notification Utility for WaktuKu App

/**
 * Request notification permission from the user
 * @returns {Promise<boolean>} true if permission granted
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

/**
 * Show a notification
 * @param {string} title - Notification title
 * @param {Object} options - Notification options
 */
export function showNotification(title, options = {}) {
  if (Notification.permission === 'granted') {
    const notification = new Notification(title, {
      icon: '/WaktuKuLogo.png',
      badge: '/WaktuKuLogo.png',
      ...options
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    return notification;
  }
}

/**
 * Check if a task deadline is approaching and show notification
 * @param {Object} task - Task object
 * @param {number} hoursBeforeDeadline - Hours before deadline to notify
 */
export function checkTaskDeadline(task, hoursBeforeDeadline = 24) {
  if (!task.deadline || task.status === 'done') return;

  const deadline = new Date(task.deadline);
  const now = new Date();
  const hoursUntilDeadline = (deadline - now) / (1000 * 60 * 60);

  if (hoursUntilDeadline > 0 && hoursUntilDeadline <= hoursBeforeDeadline) {
    const hoursText = Math.floor(hoursUntilDeadline);
    showNotification('⏰ Deadline Mendekat!', {
      body: `"${task.title}" akan berakhir dalam ${hoursText} jam`,
      tag: `deadline-${task.id}`,
      requireInteraction: true
    });
  }
}

/**
 * Schedule notification check for all tasks
 * @param {Array} tasks - Array of task objects
 */
export function scheduleTaskNotifications(tasks) {
  if (Notification.permission !== 'granted') return;

  tasks.forEach(task => {
    checkTaskDeadline(task, 24); // 24 hours before
    checkTaskDeadline(task, 2);  // 2 hours before
  });
}

/**
 * Setup periodic notification checks
 * @param {Function} getTasksFn - Function to get tasks
 * @returns {number} Interval ID
 */
export function setupNotificationScheduler(getTasksFn) {
  // Check every hour
  return setInterval(() => {
    const tasks = getTasksFn();
    scheduleTaskNotifications(tasks);
  }, 60 * 60 * 1000);
}
