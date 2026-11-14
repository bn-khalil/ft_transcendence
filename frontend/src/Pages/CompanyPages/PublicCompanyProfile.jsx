import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getCompanyById } from '../../network/lib/company';
import { CompanyProfileView } from './CompanyProfile';

export default function PublicCompanyProfile() {
  const { companyId } = useParams();
  const [company, setCompany] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setCompany(null);
    setError(false);
    getCompanyById(companyId)
      .then(({ data }) => {
        if (!active) return;
        setCompany(data);
        setError(!data);
      })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [companyId]);

  if (error) return <div className="p-6">Could not load this company profile.</div>;
  if (!company) return <div className="p-6">Loading company profile...</div>;
  return <CompanyProfileView company={company} viewer="user" />;
}
