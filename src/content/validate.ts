import { z } from "zod";
import { experience } from "./experience";
import { now } from "./now";
import { profile } from "./profile";
import { projects } from "./projects";
import {
  experienceSchema,
  nowSchema,
  profileSchema,
  projectSchema,
  topicSchema,
  usesSchema,
} from "./schema";
import { topics } from "./topics";
import { uses } from "./uses";

/**
 * Validates every content file against its schema.
 * Imported by the root layout (a server module) so `next build` and `next dev`
 * fail loudly on bad content, while zod stays out of the client bundle.
 */
profileSchema.parse(profile);
experienceSchema.parse(experience);
nowSchema.parse(now);
usesSchema.parse(uses);
z.array(projectSchema).parse(projects);
z.array(topicSchema).parse(topics);

const slugs = new Set<string>();
for (const project of projects) {
  if (slugs.has(project.slug)) throw new Error(`Duplicate project slug: ${project.slug}`);
  slugs.add(project.slug);
}
const topicSlugs = new Set(topics.map((topic) => topic.slug));
if (topicSlugs.size !== topics.length) throw new Error("Duplicate topic slug");
for (const project of projects) {
  for (const topic of project.topics) {
    if (!topicSlugs.has(topic)) throw new Error(`${project.slug} references unknown topic ${topic}`);
  }
}
