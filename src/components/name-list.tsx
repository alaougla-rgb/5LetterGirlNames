import Link from "next/link";
import type { GirlNameRecord } from "@/types";

type NameListProps = {
  items: GirlNameRecord[];
  emptyText?: string;
};

export function NameList({ items, emptyText = "No names found." }: NameListProps) {
  if (!items.length) {
    return <p className="empty-state">{emptyText}</p>;
  }

  return (
    <ul className="name-grid" aria-label="Names list">
      {items.map((item) => (
        <li key={item.id} className="name-card-item">
          <article className="name-card">
            <div className="name-card-head">
              <h3>
                <Link href={`/name/${item.slug}`}>{item.name}</Link>
              </h3>
              <span className={`pill popularity-${item.popularity.toLowerCase()}`}>{item.popularity}</span>
            </div>
            <p>{item.meaning}</p>
            <ul className="name-card-meta" aria-label={`${item.name} details`}>
              <li>{item.origin}</li>
              <li>{item.letters} letters</li>
              <li>{item.syllables} syllables</li>
            </ul>
          </article>
        </li>
      ))}
    </ul>
  );
}
