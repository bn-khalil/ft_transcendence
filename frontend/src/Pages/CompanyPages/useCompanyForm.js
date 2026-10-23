import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  companySchema,
  createCompanyProfileValues,
} from './companyForm';

export function useCompanyForm(company) {
  const form = useForm({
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
