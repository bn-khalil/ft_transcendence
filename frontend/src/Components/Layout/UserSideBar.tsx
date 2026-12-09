import { sidebarItems } from '../../constants/NavItems';
import useUserStore from '../../Pages/AuthPages/userStore';
import { BACK_URL } from '../../Pages/AuthPages/global';
import { useChat } from '../../context/useChat';
import WorkspaceSidebar from './WorkspaceSidebar';

export default function UserSideBar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const user = useUserStore((state) => state.user);
  const { hasUnreadMessages } = useChat();

  return (
    <WorkspaceSidebar isOpen={isOpen} onClose={onClose} links={sidebarItems}
      settings="/settings" help="/help-center" hasUnreadMessages={hasUnreadMessages}
      profile={{
        name: user.username || 'Your profile',
        detail: user.email,
        image: user.image ? `${BACK_URL}/public/${user.image}` : '/profile.jpeg',
        url: '/@me/profile',
      }}
    />
  );
}
