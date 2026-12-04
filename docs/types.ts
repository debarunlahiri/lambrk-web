export type GuideSection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  code?: { language: string; filename: string; value: string };
};

export type Guide = {
  slug: string;
  title: string;
  category: string;
  description: string;
  prerequisites: string;
  imageAlt: string;
  caption: string;
  sections: GuideSection[];
  resources: { title: string; href: string }[];
};
