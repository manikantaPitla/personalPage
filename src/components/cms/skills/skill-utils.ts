/** Splits "React, Next.js" into trimmed entries and drops empties and duplicates already in `existing`. */
export function parseNewSkills(raw: string, existing: string[]): string[] {
  const known = new Set(existing);
  const added: string[] = [];
  for (const part of raw.split(",")) {
    const skill = part.trim();
    if (skill && !known.has(skill)) {
      known.add(skill);
      added.push(skill);
    }
  }
  return added;
}
