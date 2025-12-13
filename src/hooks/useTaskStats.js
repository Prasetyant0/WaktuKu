import { useState, useEffect } from 'react';
import { getTaskStats } from '../data/db';

const useTaskStats = () => {
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    todo: 0,
    inProgress: 0,
    overdue: 0,
    dueToday: 0,
    highPriority: 0,
    completionRate: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = async () => {
    try {
      setIsLoading(true);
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
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();

    // Refresh stats every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  return {
    stats,
    isLoading,
    error,
    refreshStats: loadStats
  };
};

export default useTaskStats;
