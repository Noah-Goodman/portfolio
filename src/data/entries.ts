import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";

type Entry = CollectionEntry<"projects">;

/** Work experience and projects share one format but have their own addresses. */
export const entryPath = ({ id, data }: Entry) => `/${data.kind === "experience" ? "experience" : "projects"}/${id}`;

export const getEntries = async () => (await getCollection("projects")).sort((a, b) => a.data.order - b.data.order);

/** One page per entry of this kind. Previous and next run through every entry, like the home page. */
export async function getEntryPages(kind: Entry["data"]["kind"]) {
  const entries = await getEntries();
  return entries
    .map((project, index) => ({
      params: { id: project.id },
      props: { project, previous: entries[index - 1], next: entries[index + 1] },
    }))
    .filter(({ props }) => props.project.data.kind === kind);
}
