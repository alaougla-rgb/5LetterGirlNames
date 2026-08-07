import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main>
      <h1>Page Not Found</h1>
      <p>The page you requested could not be found. Explore indexed name categories below.</p>
      <ul>
        <li>
          <Link href="/">Home</Link>
        </li>
        <li>
          <Link href="/popular">Popular Names</Link>
        </li>
        <li>
          <Link href="/search">Search Names</Link>
        </li>
      </ul>
    </main>
  );
}
