// @ts-nocheck
import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { API_BASE, isCompanyProfileComplete, getAuthHeaders } from './constants';

export function CompanyGuard() {
  const [loading, setLoading] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    async function fetchCurrentData() {
      try {
        const res = await fetch(`${API_BASE}/current`, {
          headers: getAuthHeaders()
        });
        const data = res.ok ? await res.json() : null;

        setIsComplete(isCompanyProfileComplete(data));
      } catch (error) {
        console.error("Failed to fetch current data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchCurrentData();
  }, []);



  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF8C42]" />
      </div>
    );
  }

  return isComplete ? <Navigate to="/company/profile" replace /> : <Outlet />;
}