import { createContext, useContext, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import useUserStore from '../AuthPages/store';
import { getCompanyProfile } from '../../network/lib/company';

const CompanyContext = createContext(null);

export function useCompany() {
  return useContext(CompanyContext);
}

export function CompanyProvider() {

  
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function fetchCompany() {
    try {
      const { data } = await getCompanyProfile();
      setCompany(data);
      useUserStore.getState().setUserValue('isComplete', data.isComplete);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function loadCompany() {
    fetchCompany();
  }

  function reloadPage() {
    window.location.reload();
  }

  useEffect(loadCompany, []);

  if (loading) return <div className="p-6">Loading your company profile...</div>;
  if (error) {
    return (
      <div role="alert" className="p-6">
        Could not load your company profile.
        <button onClick={reloadPage}>Try again</button>
      </div>
    );
  }

  return (
    <CompanyContext.Provider value={{ company, setCompany }}>
      <Outlet />
    </CompanyContext.Provider>
  );
}

