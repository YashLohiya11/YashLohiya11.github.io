import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

// Every project page, in the site's order.
export const getProjects = async (): Promise<Project[]> =>
  (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);

// Link to a project's demo from anywhere on the site.
export const demoLink = ({ id, data }: Project) => (data.demo?.startsWith('#') ? `/work/${id}/${data.demo}` : data.demo);
