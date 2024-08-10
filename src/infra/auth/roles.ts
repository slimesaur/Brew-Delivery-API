import { SetMetadata } from '@nestjs/common';

export type RolesProps = 'admin' | 'employee' | 'user';

export const ROLES_KEY = 'roles';
export const Roles = (roles: RolesProps[]) => SetMetadata(ROLES_KEY, roles);
