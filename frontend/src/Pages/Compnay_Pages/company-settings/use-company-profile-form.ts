import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  companySchema,
  createCompanyProfileValues,
  type CompanyProfileValues,
} from './constants';

type CompanyProfileSource = Partial<CompanyProfileValues> & { id?: string };

export function useCompanyProfileForm(company: CompanyProfileSource | null | undefined) {
  const form = useForm<CompanyProfileValues>({
    defaultValues: createCompanyProfileValues(company ?? {}),
    mode: 'onBlur',
    resolver: zodResolver(companySchema),
  });
  const { reset } = form;

  useEffect(() => {
    if (company?.id) {
      reset(createCompanyProfileValues(company));
    }
  }, [company, reset]);

  return form;
}
