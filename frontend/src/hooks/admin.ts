import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/endpoints';
import type { CompanyInput, CompanyUserInput } from '../types';

const companiesKey = ['admin', 'companies'] as const;
const usersKey = (companyId: string) => ['admin', 'users', companyId] as const;

export const useCompanies = () => useQuery({ queryKey: companiesKey, queryFn: adminApi.companies });

export const useCompanyUsers = (companyId: string) =>
  useQuery({ queryKey: usersKey(companyId), queryFn: () => adminApi.users(companyId) });

export function useSaveCompany() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: Partial<CompanyInput> & { name: string } }) =>
      id ? adminApi.updateCompany(id, data) : adminApi.createCompany(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: companiesKey }),
  });
}

export function useSaveCompanyUser(companyId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: Partial<CompanyUserInput> }) =>
      id ? adminApi.updateUser(id, data) : adminApi.createUser(companyId, data),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: usersKey(companyId) }),
        qc.invalidateQueries({ queryKey: companiesKey }), // cambia la cantidad de usuarios
      ]),
  });
}
