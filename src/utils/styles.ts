/**
 * Custom light-weight style utility to avoid external dependencies like clsx/tailwind-merge
 * if they cause issues in the environment.
 */
export function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}
