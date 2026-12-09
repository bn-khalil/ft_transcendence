import { sidebarItemsCompany } from '../../constants/NavItems';
import useCompanyStore from '../../Pages/AuthPages/Companystore';
import { DEFAULT_LOGO } from '../../Pages/CompanyPages/SharedCompanyForm';
import WorkspaceSidebar from './WorkspaceSidebar';

export default function CompanySideBar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const company = useCompanyStore((state) => state.company);

  return (
    <WorkspaceSidebar isOpen={isOpen} onClose={onClose} links={sidebarItemsCompany}
      settings="/company/settings" help="/company/help-center"
      profile={{
        name: company.name || 'Company profile',
        detail: 'Company workspace',
        image: company.logoUrl || DEFAULT_LOGO,
        url: '/company/profile',
      }}
    />
  );
}
