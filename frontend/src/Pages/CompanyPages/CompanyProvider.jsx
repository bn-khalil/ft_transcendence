import { createContext, useContext, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { getCompanyProfile } from '../../network/lib/company';
import useCompanyStore from '../AuthPages/Companystore';
import useUserStore from "./../AuthPages/userStore.ts";

/** @typedef {import('../../Services/Types').CompanyData & { id: string, ownerId: string, isComplete: boolean }} CompanyProfile */
/** @typedef {{ company: CompanyProfile, setCompany: (company: CompanyProfile) => void }} CompanyContextValue */
/** @type {import('react').Context<CompanyContextValue | null>} */
const CompanyContext = createContext(null);

export function useCompany() {
  const context = useContext(CompanyContext);
  if (!context) throw new Error('useCompany must be used inside CompanyProvider');
  return context;
}

export function CompanyProvider() {

  
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function fetchCompany() {
    try {
      const { data } = await getCompanyProfile();
      setCompany(data);
      useCompanyStore.setState({ company: data });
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
  if (error || !company) {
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

