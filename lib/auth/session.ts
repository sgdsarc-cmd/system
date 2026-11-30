import { getServerSession } from "next-auth";
import { authOptions } from "./auth-options";
import { Role } from "@prisma/client";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user as
    | {
        id: string;
        name: string;
        email: string;
        role: Role;
        areaId: number;
        nivelId: number;
      }
    | undefined;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireRole(...roles: Role[]) {
  const user = await requireAuth();
  if (!roles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}

export function isAdmin(role: Role) {
  return role === "ADMIN";
}

export function isGestorOrAbove(role: Role) {
  return role === "ADMIN" || role === "GESTOR";
}

export function isAnalistaOrAbove(role: Role) {
  return role === "ADMIN" || role === "GESTOR" || role === "ANALISTA";
}
