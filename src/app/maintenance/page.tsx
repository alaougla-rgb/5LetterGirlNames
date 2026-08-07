import type { Metadata } from "next";
import { buildMetadata } from "@/seo";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Scheduled Maintenance",
  description: "Temporary maintenance page while updates are deployed.",
  path: "/maintenance",
  robots: {
    index: false,
    follow: false
  }
});

export default function MaintenancePage() {
  return (
    <main>
      <h1>Scheduled Maintenance</h1>
      <p>We are temporarily updating the website to improve speed and reliability.</p>
      <p>Please check back shortly.</p>
    </main>
  );
}
