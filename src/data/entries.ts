import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";

type Entry = CollectionEntry<"projects">;

/** Work experience and projects share one format but have their own addresses. */
export const entryPath = ({ id, data }: Entry) => `/${data.kind === "experience" ? "experience" : "projects"}/${id}`;

/** A collection with nothing listed in it yet stays off the site. */
export const getEntries = async (kind: Entry["data"]["kind"]) =>
  (await getCollection("projects", ({ data }) => data.kind === kind && data.collection?.length !== 0)).sort(
    (a, b) => a.data.order - b.data.order,
  );

/** One page per entry of this kind. Projects link to the previous and next project. Jobs are reached only from the resume. */
export async function getEntryPages(kind: Entry["data"]["kind"]) {
  const entries = await getEntries(kind);
  return entries.map((project, index) => ({
    params: { id: project.id },
    props: kind === "project" ? { project, previous: entries[index - 1], next: entries[index + 1] } : { project },
  }));
}
