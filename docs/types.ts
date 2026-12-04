export type CodeExplanation = {
  lines: string;
  statement?: string;
  explanation: string;
};

export type GuideSection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  notes?: string[];
  code?: {
    language: string;
    filename: string;
    value: string;
    startLine?: number;
  };
  walkthrough?: CodeExplanation[];
  dryRun?: {
    columns: string[];
    rows: string[][];
  };
  complexity?: { time: string; space: string; note?: string };
  pitfalls?: string[];
};

export type Guide = {
  slug: string;
  title: string;
  category: string;
  description: string;
  prerequisites: string;
  image?: string;
  imageAlt: string;
  caption: string;
  source?: { filename: string; lineCount: number; downloadHref: string };
  relatedGuides?: string[];
  sections: GuideSection[];
  resources: { title: string; href: string }[];
};
