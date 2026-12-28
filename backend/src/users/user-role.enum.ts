/**
 * super_admin: administra empresas y usuarios; no pertenece a ninguna empresa ni ve sus movimientos.
 * manager (gerente): registra ingresos y gastos, y ve todo lo de su empresa.
 * employee (registrador): solo registra gastos y ve únicamente los suyos.
 */
export enum UserRole {
  SuperAdmin = 'super_admin',
  Manager = 'manager',
  Employee = 'employee',
}
