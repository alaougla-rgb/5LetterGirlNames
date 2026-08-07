"use client";

import Link from "next/link";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <main>
      <h1>Something Went Wrong</h1>
      <p>We could not complete your request right now. Please try again.</p>
      <p>
        <button type="button" onClick={reset}>
          Retry
        </button>
      </p>
      <p>
        <Link href="/">Return Home</Link>
      </p>
    </main>
  );
}
