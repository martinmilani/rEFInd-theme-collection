import popularity from "@src/data/popularity.json";
import { themeSlug } from "@src/utils/themeSlug";
import type { CollectionEntry } from "astro:content";

const POPULAR_COUNT = 12;
const POPULAR_MIN_SCORE = 20;
// Copying an install command says much more than just opening the page
const COPY_WEIGHT = 5;

const statsBySlug: Record<string, { visitors: number; copiers: number }> =
  popularity.themes;

export type Popularity = {
  // Theme page visitors plus weighted command copies from GA over
  // `popularity.days`, keyed by theme id
  scores: Record<string, number>;
  // Ids of the highest scoring themes, which get the "Popular" badge
  popularIds: string[];
};

export function getPopularity(themes: CollectionEntry<"themes">[]): Popularity {
  const scores: Record<string, number> = {};
  for (const theme of themes) {
    const stats = statsBySlug[themeSlug(theme.data.link)];
    scores[theme.id] = stats ? stats.visitors + COPY_WEIGHT * stats.copiers : 0;
  }

  const popularIds = themes
    .filter((theme) => scores[theme.id] >= POPULAR_MIN_SCORE)
    .sort((a, b) => scores[b.id] - scores[a.id])
    .slice(0, POPULAR_COUNT)
    .map((theme) => theme.id);

  return { scores, popularIds };
}
