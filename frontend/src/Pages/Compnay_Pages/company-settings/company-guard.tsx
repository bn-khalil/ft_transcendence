import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { API_BASE, isCompanyProfileComplete } from './constants';

export function CompanyGuard() {
  const [loading, setLoading] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/current`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && isCompanyProfileComplete(data)) {
          setIsComplete(true);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF8C42]" />
      </div>
    );
  }

  if (isComplete) {
    return <Navigate to="/company/profile" replace />;
  }

  return <Outlet />;
}