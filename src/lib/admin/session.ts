"use client";

import { useEffect, useState } from "react";

/**
 * Session flag for the demo console.
 *
 * sessionStorage (not localStorage) so the gate closes when the tab closes.
 * This is a browser-side convenience check only — see credentials.ts.
 */
export const SESSION_KEY = "mah.admin.session";

export function signIn(username: string) {
  try {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ username, at: Date.now() }),
    );
  } catch {
    /* private mode / storage disabled — the gate simply will not persist */
  }
}

export function signOut() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* no-op */
  }
}

export function isSignedIn(): boolean {
  try {
    return Boolean(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return false;
  }
}

/**
 * Reads the session after mount so server and client render the same thing.
 * `ready` is false during the first paint — never render protected UI before it
 * flips, otherwise content flashes for signed-out visitors.
 */
export function useAdminSession() {
  const [state, setState] = useState<{ signedIn: boolean; ready: boolean }>({
    signedIn: false,
    ready: false,
  });

  useEffect(() => {
    // Reading sessionStorage must happen after mount: the server has no storage
    // and rendering the real value during hydration would mismatch. This is the
    // hydration-safe read, not a render loop.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ signedIn: isSignedIn(), ready: true });
  }, []);

  return state;
}
