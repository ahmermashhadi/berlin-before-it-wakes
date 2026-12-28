/** The house of the story, from top to bottom. Chapters and drawings both follow this order. */
export const levels = ['Roof', 'Sixth floor', 'Fifth to third floor', 'Second floor', 'Stairs', 'Ground floor', 'Below'] as const;
export type Level = (typeof levels)[number];
