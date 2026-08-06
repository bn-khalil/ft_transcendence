import React, { useState, useEffect } from 'react';
import { API_BASE } from '../../config';
import { SectionHeader } from '../../components/ui/SectionHeader';

type TeamTabProps = {
  companyId?: string | number;
  showToast: (message: string, type?: string) => void;
};

type Member = { id?: string | number; userId?: string };

export const TeamTab: React.FC<TeamTabProps> = ({ companyId, showToast }) => {
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [fetchLoading, setFetchLoading] = useState(true);

  const fetchMembers = async () => {
    try {
      const res = await fetch(`${API_BASE}/${companyId}/members`);
      if (!res.ok) throw new Error('Failed to fetch members');
      setMembers(await res.json());
    } catch (err) {
      console.error('Failed to fetch members:', err);
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    if (!companyId) return;
    fetchMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  const handleHire = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/${companyId}/members/${userId}`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to hire employee');
      showToast(await res.text(), 'success');
      setUserId('');
      setFetchLoading(true);
      fetchMembers();
    } catch {
      showToast('Failed to hire employee', 'error');
    } finally { setLoading(false); }
  };

  const handleFire = async (memberUserId: string | number) => {
    if (!window.confirm('Are you sure you want to remove this employee?')) return;
    try {
      const res = await fetch(`${API_BASE}/${companyId}/members/${memberUserId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to remove employee');
      showToast('Employee removed successfully', 'success');
      setFetchLoading(true);
      fetchMembers();
    } catch {
      showToast('Failed to remove employee', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
        <SectionHeader title="Team Management" subtitle="Hire or remove employees from your company. Enter a user UUID to hire." />
        <div className="flex-1 w-full space-y-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <input type="text" value={userId} onChange={(e) => setUserId((e.target as HTMLInputElement).value)} placeholder="Enter user UUID to hire..." className="flex-1 w-full border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#FF8C42] focus:ring-1 focus:ring-[#FF8C42]" />
            <button onClick={handleHire} disabled={loading || !userId} className="w-full sm:w-auto bg-[#5DD39E] hover:bg-[#4cc48d] disabled:opacity-60 text-white px-6 py-3 rounded-lg text-sm font-semibold transition-colors shrink-0">{loading ? 'Hiring...' : 'Hire Employee'}</button>
          </div>
          <div className="bg-gray-50 rounded-xl p-4 sm:p-6 border border-gray-200 overflow-hidden">
            <h4 className="text-sm font-bold text-gray-800 mb-4">Current Team Members</h4>
            {fetchLoading ? (
              <p className="text-gray-500 text-sm text-center py-4">Loading members...</p>
            ) : members.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">No team members hired yet.</p>
            ) : (
              <ul className="space-y-3">
                {members.map((member) => (
                  <li key={member.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white p-4 rounded-lg border border-gray-200 shadow-sm gap-4 sm:gap-0">
                    <div className="min-w-0 w-full">
                      <p className="text-sm font-semibold text-gray-800">User ID:</p>
                      <p className="text-xs text-gray-500 font-mono truncate">{member.userId}</p>
                    </div>
                    <button onClick={() => handleFire(member.userId as string)} className="w-full sm:w-auto text-red-500 hover:text-red-700 text-sm font-medium transition-colors px-3 py-2 sm:py-1 rounded-md hover:bg-red-50 shrink-0">Remove</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
