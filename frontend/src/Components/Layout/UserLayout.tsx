import UserSideBar from './UserSideBar';
import TopBarUser from './TopBarUser';
import WorkspaceLayout from './WorkspaceLayout';

export default function UserLayout() {
  return <WorkspaceLayout Sidebar={UserSideBar} TopBar={TopBarUser} />;
}
