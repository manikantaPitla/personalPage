import { useCallback, useState } from "react";

/**
 * State and actions for editing an ordered list in a CMS form.
 * Shared by every page that manages repeatable entries (experience, education, projects, skills).
 */
export function useListEditor<T>(initial: T[]) {
  const [items, setItems] = useState<T[]>(initial);

  const update = useCallback(<K extends keyof T>(index: number, field: K, value: T[K]) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  }, []);

  const patch = useCallback((index: number, partial: Partial<T>) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...partial } : item)));
  }, []);

  const add = useCallback((item: T, position: "start" | "end" = "start") => {
    setItems((prev) => (position === "start" ? [item, ...prev] : [...prev, item]));
  }, []);

  const remove = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const duplicate = useCallback((index: number, transform?: (item: T) => T) => {
    setItems((prev) => {
      const source = prev[index];
      if (source === undefined) return prev;
      const copy = transform ? transform(source) : { ...source };
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
  }, []);

  const move = useCallback((from: number, to: number) => {
    setItems((prev) => {
      if (to < 0 || to >= prev.length || from === to) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  return { items, setItems, update, patch, add, remove, duplicate, move };
}
