import { isAxiosError } from 'axios';

export function serviceFailure(error: unknown): unknown {
  return isAxiosError<unknown>(error) && error.response?.data
    ? error.response.data
    : 'Internal Server Error';
}
