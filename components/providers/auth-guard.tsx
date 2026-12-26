"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button.ui";
import { useAuth } from "@/components/providers/auth.provider";
import { useAuthCopy } from "@/hooks/useAuthCopy.hook";
import { restoreSession } from "@/lib/axios/refresh-access-token";

/**
 * Protects the authenticated `(app)` route group.
 *
 * - Renders the app shell optimistically as soon as an `accessToken` exists, so
 *   the UI is never blocked behind a background session-verify round-trip (which
 *   would hang on a slow or unreachable backend).
 * - Session validity is verified in the background by `AuthProvider`; the axios
 *   401 interceptor clears auth and redirects when the token is actually invalid.
 * - When the session could not be restored because of a temporary failure (network, 429, 5xx), show a
 *   retry screen: the session may still be valid, so this is not a sign-out.
 * - With no token at all (once `isAuthReady`), redirect to `/login`.
 */
export const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const { accessToken, isAuthReady, sessionRestoreFailed } = useAuth();
  const { shared } = useAuthCopy();

  useEffect(() => {
    if (isAuthReady && !accessToken && !sessionRestoreFailed) {
      router.replace("/login");
    }
  }, [isAuthReady, accessToken, sessionRestoreFailed, router]);

  if (!accessToken && isAuthReady && sessionRestoreFailed) {
    return (
      <div
        className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-background p-4 text-center"
        role="alert"
      >
        <h1 className="text-xl font-semibold text-foreground">{shared.restoreFailedTitle}</h1>
        <p className="max-w-sm text-sm text-muted-foreground">{shared.restoreFailedMessage}</p>
        <Button type="button" className="px-5" onClick={() => void restoreSession()}>
          {shared.retry}
        </Button>
        <Link
          href="/login"
          className="text-sm text-muted-foreground transition hover:text-foreground"
        >
          {shared.backToLogin}
        </Link>
      </div>
    );
  }

  if (!accessToken) {
    return (
      <div
        className="flex min-h-screen w-full items-center justify-center bg-background"
        role="status"
        aria-live="polite"
      >
        <span className="sr-only">{shared.checkingSession}</span>
        <span className="size-6 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </div>
    );
  }

  return <>{children}</>;
};
