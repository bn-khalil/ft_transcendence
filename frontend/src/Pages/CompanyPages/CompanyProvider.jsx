import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getCompanyProfile } from '../../network/lib/company';
import useCompanyStore from '../AuthPages/Companystore';
import useUserStore from '../AuthPages/userStore';

export function CompanyProvider() {
  const token = localStorage.getItem('token');
  const company = useCompanyStore((state) => state.company);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    if (!token) return;
    let active = true;
    getCompanyProfile()
      .then(({ data }) => {
        if (!active) return;
        useCompanyStore.setState({ company: data });
        useUserStore.getState().setUserValue('isComplete', data.isComplete);
        setStatus('ready');
      })
      .catch(() => {
        if (active) setStatus('error');
      });
    return () => { active = false; };
  }, [token]);

  if (!token) return <Navigate to="/accounts/login" replace />;

  if (status === 'loading') return <div className="p-6">Loading your company profile...</div>;
  if (status === 'error' || !company.id) {
    return (
      <div role="alert" className="p-6">
        Could not load your company profile.
        <button onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  }
  return <Outlet />;
}
