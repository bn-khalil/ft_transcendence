import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from './constants';
import { Toast } from './toast';
import type { CompanyData, ToastState } from './types';

function CompanyOnboarding() {
  const navigate = useNavigate();

  const [company, setCompany] = useState<CompanyData>({
    name: '',
    description: '',
    logoUrl: '',
    bio: '',
    url: '',
    companyOffers: '',
    companyTeam: '',
    companyContact: '',
    industry: '',
    employees: '',
    foundedDate: '',
    socialLinks: [],
    photoUrls: [],
    locations: [],
    techStack: [],
  });

  const [activeCompanyId, setActiveCompanyId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });

  // Show a message popup
  const showToast = (message: string, type: ToastState['type'] = 'success') => {
    setToast({ show: true, message, type });
    window.setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  // Load company data when page opens
  useEffect(() => {
    const loadCompany = async () => {
      try {
        let res = await fetch(`${API_BASE}/current`);
        if (!res.ok) {
          res = await fetch(`${API_BASE}/draft`, { method: "POST" });
        }
        if (!res.ok) throw new Error("Could not load company");

        const data = await res.json();
        setActiveCompanyId(data.id);
        setCompany((prev) => ({ ...prev, ...data }));
      } catch (err) {
        showToast((err as Error).message, "error");
      } finally {
        setLoading(false);
      }
    };

    loadCompany();
  }, []);

  // Handle typing in input boxes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCompany((prev) => ({ ...prev, [name]: value }));
  };

  // Save changes to backend
  const handleSave = async () => {
    if (!activeCompanyId) return;
    setSaving(true);

    try {
      const res = await fetch(`${API_BASE}/${activeCompanyId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(company),
      });

      if (!res.ok) throw new Error('Failed to save company');

      showToast('Saved successfully!', 'success');
      window.setTimeout(() => navigate('/company/setting'), 1200);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow mt-10">
      <h1 className="text-2xl font-bold mb-4">Complete your company profile</h1>

      {/* Simple Input Fields */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Company Name</label>
          <input
            type="text"
            name="name"
            value={company.name || ''}
            onChange={handleChange}
            className="w-full border p-2 rounded mt-1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Description</label>
          <textarea
            name="description"
            value={company.description || ''}
            onChange={handleChange}
            className="w-full border p-2 rounded mt-1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Logo URL</label>
          <input
            type="text"
            name="logoUrl"
            value={company.logoUrl || ''}
            onChange={handleChange}
            className="w-full border p-2 rounded mt-1"
          />
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-orange-500 text-white p-2 rounded font-semibold hover:bg-orange-600 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      <Toast toast={toast} />
    </div>
  );
}

export default CompanyOnboarding;