// @ts-nocheck
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { API_BASE } from './constants';
import { OverviewTab } from './overview-tab';

function CompanyOnboarding() {
  let navigate = useNavigate();
  let { id } = useParams(); // 1. Check the URL for an ID
  let token = localStorage.getItem('token'); // 2. Get the VIP wristband

  let [company, setCompany] = useState({ name: '', description: '' });
  let [loading, setLoading] = useState(!!id); // Only show loading if an ID exists

  useEffect(function() {
    if (!id) return; // If URL is /company/new, stop here. Form stays blank.

    async function fetchCompany() {
      let res = await fetch(`${API_BASE}/companies/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` } // Show wristband
      });
      let data = await res.json();
      setCompany(data);
      setLoading(false);
    }
    fetchCompany();
  }, [id, token]);

  function handleChange(field, value) {
    setCompany(prev => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    // 3. Smart saving based on the URL
    let url = id ? `${API_BASE}/companies/${id}` : `${API_BASE}/companies`;
    let method = id ? 'PUT' : 'POST';

    let res = await fetch(url, {
      method: method,
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` // Show wristband to save
      },
      body: JSON.stringify(company)
    });
    
    let savedData = await res.json();
    
    // Redirect to the profile using the backend's official ID
    navigate(`/company/profile/${savedData.id}`); 
  }

  if (loading) return <div>Loading...</div>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        {id ? "Edit Company" : "Create New Company"}
      </h1>
      
      <OverviewTab data={company} onChange={handleChange} hideSaveButton />
      
      <button onClick={handleSave} className="mt-6 px-6 py-2 bg-[#FF8C42] text-white">
        Save Profile
      </button>
    </div>
  );
}

export default CompanyOnboarding;