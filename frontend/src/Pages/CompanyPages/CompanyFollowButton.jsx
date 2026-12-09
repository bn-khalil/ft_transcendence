import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UserPlus, UserCheck } from 'lucide-react';
import { followCompany, getCompanyFollowStatus, unfollowCompany } from '../../network/lib/company';
import { sendNotification } from '../../network/lib/user';
import useUserStore from '../AuthPages/userStore';

export default function CompanyFollowButton({ companyId }) {
  const userId = useUserStore((state) => state.user.id);
  const queryClient = useQueryClient();
  const queryKey = ['company-follow-status', userId, companyId];
  const status = useQuery({
    queryKey,
    queryFn: async () => (await getCompanyFollowStatus(companyId)).data === 'ACCEPTED',
    retry: false,
  });
  const follow = useMutation({
    mutationFn: async (next) => {
      if (next) await followCompany(companyId);
      else await unfollowCompany(companyId);
      return next;
    },
    onSuccess: (next) => {
      queryClient.setQueryData(queryKey, next);
      if (next) void sendNotification({ recipientId: companyId, type: 'FOLLOW', message: 'Followed you' }).catch(() => {});
    },
  });
  const unavailable = status.isError || follow.isError;
  const busy = status.isFetching || follow.isPending;

  async function act() {
    if (unavailable) {
      follow.reset();
      await status.refetch();
      return;
    }
    if (typeof status.data === 'boolean') follow.mutate(!status.data);
  }

  return (
    <div className="flex min-w-0 flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => void act()}
        disabled={busy || status.isPending}
        className={status.data ? 'hp-secondary' : 'hp-primary'}
      >
        {status.data ? <UserCheck size={17} aria-hidden="true" /> : <UserPlus size={17} aria-hidden="true" />}
        {busy ? 'Please wait…' : unavailable ? 'Retry follow status' : status.data ? 'Unfollow company' : 'Follow company'}
      </button>
      {unavailable && <p role="alert" className="max-w-xs text-sm text-[var(--hp-danger)]">Couldn’t confirm your follow status.</p>}
    </div>
  );
}
