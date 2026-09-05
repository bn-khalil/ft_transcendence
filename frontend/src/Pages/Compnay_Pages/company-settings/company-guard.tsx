import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { API_BASE } from './constants';

export function CompanyGuard() {
  const [status, setStatus] = useState<'loading' | 'new' | 'existing'>('loading');

  useEffect(() => {
    fetch(`${API_BASE}/current`)
      .then((res) => setStatus(res.ok ? 'existing' : 'new'))
      .catch(() => setStatus('new'));
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#FF8C42] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return status === 'existing' ? <Navigate to="/settings" replace /> : <Outlet />;
}