"use client";

import { signOut } from "next-auth/react";
import { LogOut, User } from "lucide-react";
import { ROLE_LABELS } from "@/lib/utils";
import { Role } from "@prisma/client";
import Link from "next/link";

interface HeaderProps {
  user: {
    name: string;
    email: string;
    role: Role;
  };
}

export function Header({ user }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <div />
      <div className="flex items-center gap-4">
        <Link
          href="/perfil"
          className="flex items-center gap-2 hover:bg-gray-50 px-2 py-1 rounded-lg transition-colors"
        >
          <div className="bg-blue-900 rounded-full p-1.5">
            <User className="h-4 w-4 text-white" />
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900 leading-none">
              {user.name}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {ROLE_LABELS[user.role]}
            </p>
          </div>
        </Link>

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600
            transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
          title="Sair"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </div>
    </header>
  );
}
