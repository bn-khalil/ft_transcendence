import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getCompanyById } from '../../Services/CompanyService';
import { CompanyProfileView } from './CompanyProfile';

export default function PublicCompanyProfile() {

    const { companyId } = useParams();
    const [company, setCompany] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    async function fetchCompany() {
        setLoading(true);
        setError(false);

        try {
            const response = await getCompanyById(companyId);
            setCompany(response.data);
        }

        catch {
            setError(true);
        }

        finally {
            setLoading(false);
        }
    }

    function loadCompany() {
        fetchCompany();
    }

    useEffect(loadCompany, [companyId]);

    if (loading == true) {
        return (

        <div className="p-6">

            Loading company profile...

        </div>
        );
    }
    if (error == true || company == null) {
        return (

        <div className="p-6">

            Could not load this company profile.

        </div>
        );
    }
    return <CompanyProfileView company={company} viewer="user" />;
}
