import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { API_BASE } from './constants';

export function CompanyGuard() {
  const [status, setStatus] = useState<'loading' | 'new' | 'existing'>('loading');

  useEffect(() => {
    fetch(`${API_BASE}/current`)
      .then(async (res) => {
        if (!res.ok) {
          setStatus('new');
          return;
        }
        const company = await res.json();
        const completed = Boolean(company.name?.trim())
          && (company.photoUrls ?? []).filter((url: string) => url?.trim()).length === 3;
        setStatus(completed ? 'existing' : 'new');
      })
      .catch(() => setStatus('new'));
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#FF8C42] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return status === 'existing' ? <Navigate to="/company/setting" replace /> : <Outlet />;
}