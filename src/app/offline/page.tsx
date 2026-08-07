import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Offline",
  description: "Offline fallback page for unavailable network connections.",
  path: "/offline",
  robots: {
    index: false,
    follow: false
  }
});

export default function OfflinePage() {
  return (
    <main>
      <h1>You Are Offline</h1>
      <p>Your connection appears to be unavailable. Cached pages may still work.</p>
      <p>
        <Link href="/">Try Home Again</Link>
      </p>
    </main>
  );
}
