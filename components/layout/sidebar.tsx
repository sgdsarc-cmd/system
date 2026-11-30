"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  GitBranch,
  BarChart3,
  Settings,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Role } from "@prisma/client";

import Image from "next/image";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["ADMIN", "GESTOR", "ANALISTA", "USUARIO"],
  },
  {
    label: "Demandas",
    href: "/demandas",
    icon: ClipboardList,
    roles: ["ADMIN", "GESTOR", "ANALISTA", "USUARIO"],
  },
  {
    label: "Processos",
    href: "/processos",
    icon: GitBranch,
    roles: ["ADMIN", "GESTOR", "ANALISTA"],
  },
  {
    label: "Relatórios",
    href: "/relatorios",
    icon: BarChart3,
    roles: ["ADMIN", "GESTOR"],
  },
  {
    label: "Usuários",
    href: "/admin/usuarios",
    icon: Users,
    roles: ["ADMIN", "GESTOR"],
  },
  {
    label: "Meu Perfil",
    href: "/perfil",
    icon: Settings,
    roles: ["ADMIN", "GESTOR", "ANALISTA", "USUARIO"],
  },
];

interface SidebarProps {
  role: Role;
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const itemsVisiveis = navItems.filter((item) =>
    item.roles.includes(role)
  );

  return (
    <aside className="w-64 bg-blue-950 text-white flex flex-col">
      <div className="inline-flex items-center justify-center rounded-xl p-3 mb-6 shadow-lg border-t">
           <Image
               src="/seduc_logo.png"
               alt="Logo Governo de Mato Grosso"
               width={220}
               height={64}
               className="h-18 w-auto object-contain"
               priority
             />
         </div>

      <div className="p-5 border-b border-blue-900">
        <h1 className="font-bold text-base leading-tight">
          SISTEMA DE GESTÃO<br />
          <span className="text-blue-300 text-sm font-normal">de Demandas e Processos</span>
        </h1>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {itemsVisiveis.map((item) => {
          const ativo =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                ativo
                  ? "bg-blue-800 text-white"
                  : "text-blue-200 hover:bg-blue-900 hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>  
      
      <div className="p-3 border-t border-blue-900">
        <p className="text-xs text-blue-400 text-center">V.0.1.0 — SGD</p>
        <p className="text-xs p-1"></p>
        <p className="text-xs text-blue-300 text-center">SEC. ADJUNTA DE REGIME DE COLABORAÇÃO</p>
        <p className="text-xs text-blue-200 text-center p-2">Núcleo Educa-MT</p>
      </div>
      
    </aside>
  );
}
