import type { ComponentType } from 'react';
import { SectionHeader, SelectField, TextField } from '../Shared_components/shared-components';

type TextFieldProps = {
  error?: string;
  label?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  value?: string;
};

type SelectOption = {
  label: string;
  value: string;
};

type SelectFieldProps = {
  error?: string;
  label?: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  value?: string;
};

export { SectionHeader };
export const FormTextField = TextField as ComponentType<TextFieldProps>;
export const FormSelectField = SelectField as ComponentType<SelectFieldProps>;
