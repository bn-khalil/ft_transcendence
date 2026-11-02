import { createContext, useContext, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { getCompanyProfile } from '../../network/lib/company';
import useUserStore from "./../AuthPages/userStore.ts";

const CompanyContext = createContext(null);

export function useCompany() {
  return useContext(CompanyContext);
}

export function CompanyProvider() {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    getCompanyProfile()
      .then(({ data }) => {
        if (!active) return;
        setCompany(data);
        useUserStore.getState().setUserValue('isComplete', data.isComplete);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  if (loading) return <div className="p-6">Loading your company profile...</div>;
  if (error || !company) {
    return (
      <div role="alert" className="p-6">
        Could not load your company profile.
        <button onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  }

  return (
    <CompanyContext.Provider value={{ company, setCompany }}>
      <Outlet />
    </CompanyContext.Provider>
  );
}

