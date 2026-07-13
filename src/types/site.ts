export type SectionId = "home" | "about" | "works" | "contact";

export interface SectionItem {
  id: SectionId;
  label: string;
  index: string;
  subtitle: string;
}

export interface AboutCardItem {
  title: string;
  description: string;
  accent: string;
}

export interface WorkItem {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  href: string;
  cover: string;
  year: string;
}
