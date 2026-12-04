import { createFileRoute, Navigate } from "@tanstack/react-router";
import { AuthSheet } from "@/components/auth/AuthSheet";
import { pageHead } from "@/lib/head";
import { useHydrated, useStore } from "@/lib/store";

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>): { mode?: "signup" | "login" } => (s["mode"] === "login" || s["mode"] === "signup" ? { mode: s["mode"] } : {}),
  head: () => pageHead("Log in | NextIntern", "Log in to the NextIntern student portal."),
  component: LoginPage,
});

function LoginPage() {
  const hydrated = useHydrated();
  const { student } = useStore();
  const { mode = "login" } = Route.useSearch();
  if (!hydrated) return null;
  if (student) return <Navigate to="/" replace />;
  return (
    <main className="grid min-h-[calc(100dvh-4rem)] place-items-center px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-lift sm:p-8">
        <AuthSheet key={mode} intent={{ mode }} />
      </div>
    </main>
  );
}
