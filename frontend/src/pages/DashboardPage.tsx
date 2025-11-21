import { useState, useEffect } from 'react';
import { apiClient } from '@/api/client';

type HealthStatus = {
  status: string;
  timestamp: string;
  message: string;
};

export const DashboardPage = () => {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const response = await apiClient.get('/api/health');
        setHealth(response.data);
      } catch (error) {
        console.error('Failed to fetch health status:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchHealth();
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 mb-6">Dashboard</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Backend Health Status</h2>
        {loading ? (
          <p className="text-slate-500">Loading...</p>
        ) : health ? (
          <div className="space-y-2">
            <p className="text-sm">
              <span className="font-medium">Status:</span>{' '}
              <span className="text-green-600">{health.status}</span>
            </p>
            <p className="text-sm">
              <span className="font-medium">Message:</span> {health.message}
            </p>
            <p className="text-sm text-slate-500">
              Last checked: {new Date(health.timestamp).toLocaleString()}
            </p>
          </div>
        ) : (
          <p className="text-red-600">Failed to fetch health status</p>
        )}
      </div>
    </div>
  );
};
