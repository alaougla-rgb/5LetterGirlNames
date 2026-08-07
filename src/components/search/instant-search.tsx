"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type AutocompleteResponse = {
  query: string;
  suggestions: string[];
};

type InstantSearchProps = {
  initialQuery?: string;
  className?: string;
};

export function InstantSearch({ initialQuery = "", className = "" }: InstantSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const trimmed = useMemo(() => query.trim(), [query]);

  useEffect(() => {
    const activeQuery = trimmed;

    if (!activeQuery) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/autocomplete?q=${encodeURIComponent(activeQuery)}&limit=8`);
        if (!response.ok) {
          setSuggestions([]);
          return;
        }

        const payload = (await response.json()) as AutocompleteResponse;
        setSuggestions(payload.suggestions);
        setOpen(payload.suggestions.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 160);

    return () => clearTimeout(timeout);
  }, [trimmed]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = query.trim();
    if (!value) {
      router.push("/search");
      return;
    }

    router.push(`/search?q=${encodeURIComponent(value)}`);
    setOpen(false);
  }

  function chooseSuggestion(value: string) {
    setQuery(value);
    router.push(`/search?q=${encodeURIComponent(value)}`);
    setOpen(false);
  }

  return (
    <div className={`search-shell ${className}`.trim()}>
      <form role="search" onSubmit={handleSubmit} className="search-form" aria-label="Search names">
        <label htmlFor="instant-name-search" className="sr-only">
          Search five-letter girl names
        </label>
        <input
          id="instant-name-search"
          type="search"
          autoComplete="off"
          name="q"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (suggestions.length > 0) {
              setOpen(true);
            }
          }}
          placeholder="Search by name, meaning, or origin"
        />
        <button type="submit">Search</button>
      </form>

      {open ? (
        <div className="suggestions-panel" role="listbox" aria-label="Autocomplete suggestions">
          {loading ? <p>Loading suggestions...</p> : null}
          {!loading && suggestions.length === 0 ? <p>No suggestions yet.</p> : null}
          {!loading && suggestions.length > 0 ? (
            <ul>
              {suggestions.map((item) => (
                <li key={item}>
                  <button type="button" onClick={() => chooseSuggestion(item)}>
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
