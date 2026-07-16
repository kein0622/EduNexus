"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { useAuth, roleHome } from "@/lib/auth";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // redirect unauthenticated users to the login screen
  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  // keep each role inside its own home: block cross-role dashboards
  useEffect(() => {
    if (!user) return;
    if (user.role === "student" && pathname.startsWith("/teacher")) {
      router.replace(roleHome.student);
    }
    if (user.role === "teacher" && pathname.startsWith("/student")) {
      router.replace(roleHome.teacher);
    }
  }, [user, pathname, router]);

  if (!ready || !user) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
        불러오는 중…
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <AppSidebar role={user.role} />
      <main className="flex-1 overflow-x-hidden">{children}</main>
    </div>
  );
}
