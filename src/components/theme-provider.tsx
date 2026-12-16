"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

// next-themes injects an inline <script> to set the theme before paint. On the
// server it must stay executable; when React re-creates it on the client
// (e.g. the [locale] layout remounting on a language switch) it never runs
// anyway, so mark it as a data block there to avoid React 19's
// "Encountered a script tag" console error. next-themes already suppresses the
// resulting hydration attribute mismatch on this element.
const scriptProps =
  typeof window === "undefined" ? undefined : { type: "text/plain" };

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider scriptProps={scriptProps} {...props}>
      {children}
    </NextThemesProvider>
  );
}
