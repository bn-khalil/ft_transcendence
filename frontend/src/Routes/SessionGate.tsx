import { isAxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import PageLoading from '../Components/Loadings/PageLoading';
import { applyAccountSession, clearAccountSession, readAccountSession } from '../Pages/AuthPages/accountSession';
import useUserStore from '../Pages/AuthPages/userStore';

export default function SessionGate() {
  const user = useUserStore((state) => state.user);
  const token = localStorage.getItem('token');
  const [verifiedToken, setVerifiedToken] = useState<string>();
  const [failedToken, setFailedToken] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token || token === verifiedToken) return;
    let active = true;
    const isCurrent = () => active && token === localStorage.getItem('token');
    void readAccountSession().then((session) => {
      if (!isCurrent()) return;
      setVerifiedToken(token);
      applyAccountSession(session);
    }).catch((error: unknown) => {
      if (!isCurrent()) return;
      if (isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 403)) {
        clearAccountSession();
        return;
      }
      setFailedToken(token);
    });
    return () => { active = false; };
  }, [attempt, token, verifiedToken]);

  if (!token || token === verifiedToken) return <Outlet />;

  // While login is completing, the account store has yet to publish the latest user.
  if (failedToken !== token) return <PageLoading />;

  return (
    <main className="mx-auto grid min-h-dvh max-w-lg content-center p-5">
      <div className="hp-panel p-6 sm:p-8">
        <h1 className="hp-heading">We couldn’t load your session</h1>
        <p className="mt-3 text-sm text-[var(--hp-muted)]">Check your connection and try again.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" className="hp-primary" onClick={() => {
            setFailedToken(undefined);
            setAttempt((previous) => previous + 1);
          }}>Try again</button>
          <button type="button" className="hp-secondary" onClick={() => {
            clearAccountSession();
            setVerifiedToken(undefined);
            setFailedToken(undefined);
          }}>{user.role ? 'Sign out' : 'Back to sign-in'}</button>
        </div>
      </div>
    </main>
  );
}
