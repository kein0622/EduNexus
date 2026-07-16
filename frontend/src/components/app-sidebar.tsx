"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  GraduationCap,
  LayoutDashboard,
  Network,
  MessagesSquare,
  ClipboardCheck,
  Compass,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, roleLabel, type Role } from "@/lib/auth";
import { ThemePicker } from "@/components/theme-picker";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const navByRole: Record<Role, NavItem[]> = {
  teacher: [
    { href: "/teacher", label: "교사 대시보드", icon: LayoutDashboard },
    { href: "/havruta", label: "하브루타 모니터링", icon: MessagesSquare },
  ],
  student: [
    { href: "/student", label: "학습 홈", icon: GraduationCap },
    { href: "/student/knowledge-map", label: "지식 노드 맵", icon: Network },
    { href: "/havruta", label: "하브루타 토론", icon: MessagesSquare },
    { href: "/test", label: "A-RED 절대평가", icon: ClipboardCheck },
    { href: "/career", label: "진로 큐레이션", icon: Compass },
  ],
};

export function AppSidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const items = navByRole[role];

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface md:flex">
      <Link
        href={role === "teacher" ? "/teacher" : "/student"}
        className="flex items-center gap-2 px-5 py-5 text-lg font-bold"
      >
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
          E
        </span>
        <span>
          Edu<span className="text-primary">Nexus</span>
        </span>
      </Link>

      <nav className="flex-1 px-3 py-2">
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {roleLabel[role]}
        </p>
        <ul className="space-y-1">
          {items.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-border p-3">
        <ThemePicker />
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div
            className={cn(
              "grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white",
              role === "teacher" ? "bg-accent" : "bg-primary",
            )}
          >
            {user?.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user?.name}</p>
            <p className="text-xs text-muted-foreground">{roleLabel[role]}</p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg p-2 text-muted-foreground hover:bg-surface-muted hover:text-foreground"
            aria-label="로그아웃"
            title="로그아웃"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
