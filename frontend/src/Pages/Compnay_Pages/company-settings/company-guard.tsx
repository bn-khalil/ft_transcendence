import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { API_BASE } from './constants';

export function CompanyGuard() {
  const [hasCompany, setHasCompany] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/current`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && (data.url || data.website)) {
          setHasCompany(true);
        }
      })
      .catch(() => {})
  }, []);

  if (hasCompany)
    return <Navigate to="/company/setting" replace />;

  return <Outlet />;
}