import { prisma } from "../lib/prisma.js";

interface RoleRow {
  name: string;
}

interface PermissionRow {
  key: string;
}

interface PermissionExistsRow {
  allowed: boolean;
}

function validateUserId(userId: number): void {
  if (!Number.isSafeInteger(userId) || userId <= 0)
  {
    throw new Error("El identificador del usuario no es válido");
  }
}

export const rbacService = {
  async getUserRoles(userId: number): Promise<string[]> {
    validateUserId(userId);

    const roles = await prisma.$queryRaw<RoleRow[]>`
      SELECT DISTINCT
        r.nombre AS name
      FROM public.roles r
      INNER JOIN public.roles_usuario ur
        ON ur.id_rol = r.id_rol
      INNER JOIN public.usuarios u
        ON u.id_usuario = ur.id_usuario
      WHERE u.id_usuario = ${userId}
        AND u.estado = 'activo'
        AND r.estado = 'activo'
      ORDER BY r.nombre
    `;

    return roles.map((role) => role.name);
  },

  async getUserPermissions(userId: number): Promise<string[]> {
    validateUserId(userId);

    const permissions = await prisma.$queryRaw<PermissionRow[]>`
      SELECT DISTINCT
        p.clave AS key
      FROM public.permisos p
      INNER JOIN public.roles_permisos rp
        ON rp.id_permiso = p.id_permiso
      INNER JOIN public.roles r
        ON r.id_rol = rp.id_rol
      INNER JOIN public.roles_usuario ur
        ON ur.id_rol = r.id_rol
      INNER JOIN public.usuarios u
        ON u.id_usuario = ur.id_usuario
      WHERE u.id_usuario = ${userId}
        AND u.estado = 'activo'
        AND r.estado = 'activo'
      ORDER BY p.clave
    `;

    return permissions.map((permission) =>
      permission.key);
  },

  async hasPermission(
    userId: number,
    permission: string
  ): Promise<boolean> {
    validateUserId(userId);

    if (!permission.trim()) {
      return false;
    }

    const result = await prisma.$queryRaw<PermissionExistsRow[]>`
      SELECT EXISTS (
        SELECT 1
        FROM public.usuarios u
        INNER JOIN public.roles_usuario ur
          ON ur.id_usuario = u.id_usuario
        INNER JOIN public.roles r
          ON r.id_rol = ur.id_rol
        INNER JOIN public.roles_permisos rp
          ON rp.id_rol = r.id_rol
        INNER JOIN public.permisos p
          ON p.id_permiso = rp.id_permiso
        WHERE u.id_usuario = ${userId}
          AND u.estado = 'activo'
          AND r.estado = 'activo'
          AND p.clave = ${permission}
      ) AS allowed
    `;

    return result[0]?.allowed === true;
  },
};