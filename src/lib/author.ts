/** The catalog identifies authors by their credited name. "Unknown" is a placeholder. */
export function authorKey(name: string): string {
  const key = name.trim().toLowerCase();
  return key === "unknown" ? "" : key;
}

export function authorUrl(name: string): string | undefined {
  if (!authorKey(name)) return undefined;
  return `/?${new URLSearchParams({ author: name.trim() })}`;
}
