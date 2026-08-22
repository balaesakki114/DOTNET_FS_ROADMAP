export type ResourceType = "V" | "D" | "R" | "C" | "G" | "AI";
export type PracticeType = "SB" | "QZ" | "EX" | "CH";
export type CertType = "CF" | "CP" | "CO";

export interface Resource {
  t: ResourceType;
  n: string;
  u?: string;
  b?: string;
  scenario?: string;
  analogy?: string;
  code?: string;
  tip?: string;
}

export interface Practice {
  t: PracticeType;
  n: string;
  u: string;
  b: string;
  d: string;
}

export interface Cert {
  t: CertType;
  n: string;
  u: string;
  b: string;
  d: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface QuizData {
  questions: QuizQuestion[];
}

export interface BookPage {
  pageNumber: number;
  chapterTitle: string;
  subtitle?: string;
  content: string;
  codeSnippet?: string;
  keyTakeaways?: string[];
  proTip?: string;
}

export interface SubTopic {
  title: string;
  detail: string;
  tags: string[];
  key: string[];
  diff: "easy" | "med" | "hard";
  level: "Basic" | "Intermediate" | "Advanced";
  res: Resource[];
  prac: Practice[];
  cert: Cert[];
  quiz?: QuizData;
  bookPages?: BookPage[];
}

export interface Phase {
  label: string;
  subs: SubTopic[];
}

export interface Topic {
  id: string;
  icon: string;
  name: string;
  desc: string;
  color: string;
  level: string;
  topCert?: { n: string; u: string };
  phases: Phase[];
}
