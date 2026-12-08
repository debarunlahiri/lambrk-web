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
  concepts?: {
    title: string;
    paragraphs: string[];
    keyPoints?: string[];
    example?: NonNullable<GuideSection["code"]>;
    pitfall?: string;
  }[];
  links?: { title: string; href: string; description?: string }[];
  examples?: {
    title: string;
    description: string;
    files: NonNullable<GuideSection["code"]>[];
    result: string;
    discussion: string[];
  }[];
  notes?: string[];
  approach?: {
    description: string;
    steps: { title: string; description: string }[];
    tables: {
      title: string;
      description: string;
      columns: string[];
      rows: string[][];
    }[];
  };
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
  sections: GuideSection[];
  resources: { title: string; href: string }[];
};
