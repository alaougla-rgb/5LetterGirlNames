import Link from "next/link";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/name", label: "All Names" },
  { href: "/popular", label: "Popular" },
  { href: "/search", label: "Search" },
  { href: "/recent", label: "Recent" }
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand">
          5LetterGirlNames<span>.com</span>
        </Link>
        <nav aria-label="Primary">
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
