import { createContext, useContext, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { z } from 'zod';
import useUserStore from '../AuthPages/store';
import { getCompanyProfile } from '../../network/lib/company';

export const companyRequiredFields = z.object({
  name: z.string().trim()
    .min(3, 'Company name must be at least 3 characters')
    .max(20, 'Company name must be at most 20 characters'),
  logoUrl: z.string().trim().min(1, 'Company logo is required'),
});

export function isCompanyProfileComplete(company) {
  return companyRequiredFields.safeParse(company).success;
}

const CompanyContext = createContext(null);

export function useCompany() {
  return useContext(CompanyContext);
}

export function CompanyProvider() {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getCompanyProfile()
      .then(({ data }) => {
        if (!active) return;
        setCompany(data);
        if (data.isComplete || isCompanyProfileComplete(data)) {
          useUserStore.getState().setUserValue('isComplete', true);
        }
      })
      .catch(() => {
        if (active) setError('Could not load your company profile.');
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

