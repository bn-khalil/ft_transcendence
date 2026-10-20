import type { CompanyData as Company } from '../../../Services/Types';

export type CompanyData = Company & { id: string; isComplete?: boolean };
