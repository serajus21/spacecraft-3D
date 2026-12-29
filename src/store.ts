/** The browser's own small store. It may be full or forbidden; the program must go on without it. */
export function keep(name: string, text: string): boolean {
  try {
    localStorage.setItem(`spacecraft-3d.${name}`, text);
    return true;
  } catch {
    return false;
  }
}

export function recall(name: string): string | null {
  try {
    return localStorage.getItem(`spacecraft-3d.${name}`);
  } catch {
    return null;
  }
}
