/** "1 project", "2 projects". Pass `plural` when adding "s" is not enough. */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
