"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, roleHome } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const { login, loggingIn } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const user = await login(username, password);
      router.replace(roleHome[user.role]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "로그인에 실패했습니다.",
      );
      setPassword("");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex items-center gap-2 text-2xl font-bold">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
              E
            </span>
            Edu<span className="-ml-2 text-primary">Nexus</span>
          </div>
          <p className="text-sm text-muted-foreground">
            계정으로 로그인하세요
          </p>
        </div>

        <form
          onSubmit={submit}
          className="space-y-4 rounded-xl border border-border bg-surface p-6"
        >
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-medium">
              아이디
            </label>
            <input
              id="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              placeholder="student"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
              비밀번호
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-struggling/10 px-3 py-2 text-sm text-struggling">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={loggingIn || !username || !password}
          >
            {loggingIn ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> 확인 중…
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" /> 로그인
              </>
            )}
          </Button>
        </form>

        <div className="mt-4 rounded-lg border border-dashed border-border bg-surface-muted/50 p-3 text-xs text-muted-foreground">
          <p className="mb-1 font-semibold text-foreground">데모 계정</p>
          <p>
            학생 · <code className="font-mono">student</code> /{" "}
            <code className="font-mono">student!2026</code>
          </p>
          <p>
            교사 · <code className="font-mono">teacher</code> /{" "}
            <code className="font-mono">teacher!2026</code>
          </p>
        </div>

        <p className="mt-3 text-center text-xs text-muted-foreground">
          역할은 서버가 발급한 토큰에서 결정됩니다
        </p>
      </div>
    </div>
  );
}
