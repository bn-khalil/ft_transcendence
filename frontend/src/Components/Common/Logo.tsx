import { Link } from 'react-router-dom';
import useUserStore from '../../Pages/AuthPages/userStore';

function Logo({ className, onClick }: { className?: string; onClick?: () => void }) {
    const role = useUserStore((s) => s.user.role);
    const home = role === 'COMPANY' ? '/company/dashboard' : role === 'USER' ? '/home' : '/';

    return (
        <Link to={home} onClick={onClick} className={`inline-flex w-fit items-center gap-2.5 rounded-md font-display text-[1.28rem] font-bold tracking-[-0.045em] ${className ?? ''}`}>
            <img src="/favicon.svg" alt="" width={32} height={32} className="size-8 shrink-0" />
            <span>HirePath</span>
        </Link>
    );
}

export default Logo;
