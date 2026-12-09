import TopBarCompany from './TopBarCompany';
import CompanySideBar from './CompanySideBar';
import WorkspaceLayout from './WorkspaceLayout';

export default function CompanyLayout() {
  return <WorkspaceLayout Sidebar={CompanySideBar} TopBar={TopBarCompany} />;
}
