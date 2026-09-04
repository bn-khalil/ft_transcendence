import { useEffect, useState, type ChangeEvent, type FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE, EMPLOYEE_OPTIONS, INDUSTRY_OPTIONS, SOCIAL_PLATFORMS } from './constants';
import { SectionHeader, SelectField, TextField } from './shared-components';
import { Toast } from './toast';
import { Icon } from './icons'; // Added Icon tool for the clickable boxes
import type { CompanyData, ToastType, ToastState } from './types';

// Creates a blank template for a new company
const createEmptyCompany = (): CompanyData => ({
    name: '', description: '', logoUrl: '', url: '', bio: '', companyOffers: '',
    companyTeam: '', companyContact: '', socialLinks: [], photoUrls: ['', '', ''], industry: 'Technology',
    employees: '1 - 50', foundedDate: new Date().toISOString().split('T')[0],
    locations: [], techStack: [],
});

interface CompanyOnboardingProps {
    companyId?: string;
}

const CompanyOnboarding: FC<CompanyOnboardingProps> = ({ companyId }) => {
    const navigate = useNavigate();
    const [company, setCompany] = useState<CompanyData>(createEmptyCompany());
    const [activeCompanyId, setActiveCompanyId] = useState(companyId);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });

    // Pop-up message tool
    const showToast = (message: string, type: ToastType = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
    };

    // Loads whatever data the new company might already have in the database
    useEffect(() => {
        const loadCompany = async () => {
            try {
                let res = await fetch(companyId ? `${API_BASE}/${companyId}` : `${API_BASE}/current`);
                if (!res.ok && !companyId && res.status === 404) {
                    res = await fetch(`${API_BASE}/draft`, { method: 'POST' });
                }
                if (!res.ok) throw new Error('Failed to fetch company');
                const data = await res.json();
                setActiveCompanyId(data.id);
                
                // Ensure there are exactly 3 photo slots even if the database returns fewer
                const loadedPhotos = data.photoUrls || [];
                const safePhotos = [loadedPhotos[0] || '', loadedPhotos[1] || '', loadedPhotos[2] || ''];
                
                setCompany((prev) => ({ ...prev, ...data, photoUrls: safePhotos }));
            } catch (err: any) {
                console.warn('Using empty data:', err.message);
            } finally {
                setLoading(false);
            }
        };
        loadCompany();
    }, [companyId]);

    // Standard tool to update text boxes
    const handleFieldChange = (field: string, value: any) =>
        setCompany((prev) => ({ ...prev, [field]: value }));

    const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !activeCompanyId) return;

        const originalLogo = company.logoUrl;
        const localPreview = URL.createObjectURL(file);
        handleFieldChange('logoUrl', localPreview);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch(`${API_BASE}/${activeCompanyId}/upload-logo`, {
                method: 'POST',
                body: formData,
            });
            if (!res.ok) {
                const body = await res.json().catch(() => null);
                throw new Error(body?.message || `Logo upload failed (${res.status})`);
            }

            const uploadedLogoUrl = (await res.text()).trim().replace(/^"|"$/g, '');
            handleFieldChange('logoUrl', uploadedLogoUrl);
            showToast('Logo uploaded successfully!', 'success');
        } catch (err) {
            console.error('Logo upload error:', err);
            handleFieldChange('logoUrl', originalLogo);
            showToast('Failed to upload logo', 'error');
        } finally {
            URL.revokeObjectURL(localPreview);
        }
    };

    const photos = company.photoUrls.length === 3 ? company.photoUrls : ['', '', ''];
    
    const handlePhotoUpload = async (index: number, e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !activeCompanyId) return;

        // 1. Create a local preview so the user sees the image instantly
        const localPreview = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (ev) => resolve(ev.target?.result as string);
            reader.onerror = () => reject(new Error('Could not read the selected file'));
            reader.readAsDataURL(file);
        });

        // Temporarily save the preview picture
        const newPhotos = [...photos];
        newPhotos[index] = localPreview;
        handleFieldChange('photoUrls', newPhotos);

        // 2. Package the file and send it to your server (like the logo)
        const formData = new FormData();
        formData.append('file', file);

        try {
            // Note: Make sure your Java backend has this /upload-photo endpoint ready!
            const res = await fetch(`${API_BASE}/${activeCompanyId}/upload-photo`, {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                const body = await res.json().catch(() => null);
                throw new Error(body?.message || `Photo upload failed (${res.status})`);
            }

            const uploadedUrl = (await res.text()).trim().replace(/^"|"$/g, '');
            
            // Save the real web link from the server
            newPhotos[index] = uploadedUrl;
            handleFieldChange('photoUrls', newPhotos);
            showToast(`Photo ${index + 1} uploaded successfully!`, 'success');
        } catch (err) {
            console.error('Photo upload error:', err);
            showToast(`Failed to upload Photo ${index + 1}`, 'error');
            // Remove the preview if the upload failed
            newPhotos[index] = '';
            handleFieldChange('photoUrls', newPhotos);
        }
    };

    // Tool to update the social media list specifically
    const links = company.socialLinks.length ? company.socialLinks : Array(5).fill('');
    const updateLink = (index: number, value: string) => {
        const newLinks = [...links];
        newLinks[index] = value;
        handleFieldChange('socialLinks', newLinks);
    };

    // --- ENFORCING THE EXACTLY 3 RULE ---
    const validPhotoCount = photos.filter(url => url && url.trim() !== '').length;
    const isSaveLocked = saving || !company.name || validPhotoCount !== 3;

    // Sends the final merged data to your server
    const handleSave = async () => {
        if (!activeCompanyId) return;
        setSaving(true);
        setError(null);

        // Clean social links before sending
        const cleanData = {
            name: company.name.trim(),
            description: company.description.trim(),
            logoUrl: company.logoUrl.trim(),
            bio: company.bio.trim(),
            url: company.url.trim(),
            companyOffers: company.companyOffers.trim(),
            companyTeam: company.companyTeam.trim(),
            companyContact: company.companyContact?.trim() || '',
            industry: company.industry.trim(),
            employees: company.employees.trim(),
            foundedDate: company.foundedDate.trim(),
            socialLinks: company.socialLinks.filter((link) => link.trim() !== ''),
            photoUrls: photos.filter((photo) => photo.trim() !== ''),
        };

        try {
            const res = await fetch(`${API_BASE}/${activeCompanyId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cleanData),
            });

            if (!res.ok) {
                const body = await res.json().catch(() => null);
                throw new Error(body?.message || `Update failed (${res.status})`);
            }

            const data = await res.json();
            setCompany((prev) => ({ ...prev, ...data }));
            showToast('Profile completed successfully!', 'success');

            // Redirect the user to the main dashboard ONLY after they save successfully
            setTimeout(() => {
                navigate('/settings', { state: { company: data } });
            }, 1500);

        } catch (err: any) {
            setError(err.message);
            showToast(`Failed to save: ${err.message}`, 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        // A clean, distraction-free background layout
        <div className="min-h-screen bg-[#FFFBF7] py-10 px-4 sm:px-6 flex flex-col items-center justify-center">

            <div className="w-full max-w-3xl bg-white rounded-xl shadow-lg border border-gray-200 p-6 sm:p-10">

                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-[#1a1a2e] mb-2">Welcome to HirePath</h1>
                    <p className="text-gray-500">Please complete your company profile to continue.</p>
                </div>

                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-8 h-8 border-4 border-[#FF8C42] border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="space-y-10">

                        {/* Merged Field: Company Details */}
                        <div>
                            <SectionHeader title="Company Details" subtitle="Introduce your company core info quickly to users." />
                            <div className="mt-6">
                                <TextField label="Company Name" value={company.name} onChange={(v) => handleFieldChange('name', v)} />
                                <label className="mb-2 block text-sm font-semibold text-gray-700">Company Logo</label>
                                <label className="mb-6 flex min-h-28 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-[#FF8C42] p-4 hover:bg-[#FFF8F0]">
                                    {company.logoUrl ? <img src={company.logoUrl} alt="Company logo preview" className="h-20 w-20 rounded-lg object-cover" /> : <><Icon.Image /><span className="mt-2 text-sm text-[#FF8C42]">Choose logo from computer</span></>}
                                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                                </label>
                                <TextField label="Website" value={company.url} onChange={(v) => handleFieldChange('url', v)} placeholder="https://www.company.com" />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <SelectField label="Employees" value={company.employees} onChange={(v) => handleFieldChange('employees', v)} options={EMPLOYEE_OPTIONS} />
                                    <SelectField label="Industry" value={company.industry} onChange={(v) => handleFieldChange('industry', v)} options={INDUSTRY_OPTIONS} />
                                </div>
                            </div>
                        </div>

                        {/* Merged Field: About Company */}
                        <div className="pt-8 border-t border-gray-100">
                            <SectionHeader title="About Company" subtitle="Brief description for your company." />
                            <div className="mt-6">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                                <textarea
                                    value={company.description}
                                    onChange={(e) => handleFieldChange('description', e.target.value)}
                                    rows={5}
                                    maxLength={500}
                                    placeholder="Tell us what makes your company special..."
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#FF8C42] focus:ring-1 focus:ring-[#FF8C42] transition-colors resize-none placeholder-gray-400"
                                />
                            </div>
                        </div>

                        {/* --- NEW SECTION: Clickable Company Photos --- */}
                        <div className="pt-8 border-t border-gray-100">
                            <SectionHeader title="Company Photos" subtitle="You must upload exactly 3 photos of your workspace or team." />
                            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {[0, 1, 2].map((index) => (
                                    <div key={`photo-${index}`} className="flex flex-col items-center">
                                        <div
                                            onClick={() => document.getElementById(`photo-upload-${index}`)?.click()}
                                            className="w-full border-2 border-dashed border-[#FF8C42] rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-[#FFF8F0] transition-colors h-32 relative overflow-hidden"
                                        >
                                            {photos[index] ? (
                                                <img src={photos[index]} alt={`Preview ${index + 1}`} className="w-full h-full object-cover absolute inset-0" />
                                            ) : (
                                                <>
                                                    <Icon.Image />
                                                    <span className="text-xs text-[#FF8C42] font-medium mt-2">Upload Photo {index + 1}</span>
                                                </>
                                            )}
                                            <input
                                                id={`photo-upload-${index}`}
                                                type="file"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => handlePhotoUpload(index, e)}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {validPhotoCount < 3 && (
                                <p className="text-red-500 text-xs mt-2 font-semibold">
                                    * {3 - validPhotoCount} more photo(s) required to save.
                                </p>
                            )}
                        </div>

                        {/* Merged Field: Social Links */}
                        <div className="pt-8 border-t border-gray-100">
                            <SectionHeader title="Social Links" subtitle="Add elsewhere links to your company profile." />
                            <div className="mt-6 space-y-6">
                                {SOCIAL_PLATFORMS.map((platform) => (
                                    <TextField
                                        key={platform.key}
                                        label={platform.label}
                                        value={links[platform.index] || ''}
                                        onChange={(v) => updateLink(platform.index, v)}
                                        placeholder={platform.placeholder}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Single Final Save Button */}
                        <div className="flex justify-end pt-8 border-t border-gray-200">
                            <button
                                onClick={handleSave}
                                disabled={isSaveLocked}
                                className="w-full sm:w-auto bg-[#FF8C42] hover:bg-[#e67d3a] disabled:opacity-60 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg text-sm font-semibold transition-colors min-w-[160px]"
                            >
                                {saving ? 'Saving...' : 'Complete Profile'}
                            </button>
                        </div>

                    </div>
                )}
            </div>
            <Toast toast={toast} />
        </div>
    );
};

export default CompanyOnboarding;