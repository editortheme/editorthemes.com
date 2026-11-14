/** Value of `--name value` on the command line, or the fallback. */
export function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`);
  const value = i >= 0 ? process.argv[i + 1] : undefined;
  return value ?? fallback;
}

export function flag(name: string): boolean {
  return process.argv.includes(`--${name}`);
}
