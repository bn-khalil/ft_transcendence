import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { API_BASE } from './constants';

export function CompanyGuard() {
  const [loading, setLoading] = useState(true);
  const [hasCompany, setHasCompany] = useState(false);

  useEffect(() => {
    async function checkCompany() {
      try {
        const response = await fetch(`${API_BASE}/current`);

        if (response.ok) {
          const data = await response.json(); // ichange the check to the websites because  i have always name and company so he always find the company
          if (data && data.website) {
            setHasCompany(true);
          }
        }
      } catch {
        setHasCompany(false);
      } finally {
        setLoading(false);
      }
    }

    checkCompany();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#FF8C42] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (hasCompany) {
    return <Navigate to="/company/setting" replace />; // ineed to rederect the use to the profile not settings  idont have right now the company profile page
  }

  return <Outlet />;
}