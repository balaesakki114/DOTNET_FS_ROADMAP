import { Resource, Practice, Cert } from "../../types/roadmap";

export const AI = (n: string, scenario: string, analogy: string, code: string, tip: string): Resource => ({
  t: "AI",
  n,
  u: "",
  b: "AI System Architect",
  scenario,
  analogy,
  code,
  tip
});

export const YT = (n: string, u: string, b: string): Resource => ({ t: "V", n, u, b });
export const DC = (n: string, u: string, b: string): Resource => ({ t: "D", n, u, b });
export const CR = (n: string, u: string, b: string): Resource => ({ t: "C", n, u, b });
export const RD = (n: string, u: string, b: string): Resource => ({ t: "R", n, u, b });

export const SB = (n: string, u: string, b: string, d: string): Practice => ({ t: "SB", n, u, b, d });
export const EX = (n: string, u: string, b: string, d: string): Practice => ({ t: "EX", n, u, b, d });
export const QZ = (n: string, u: string, b: string, d: string): Practice => ({ t: "QZ", n, u, b, d });
export const CH = (n: string, u: string, b: string, d: string): Practice => ({ t: "CH", n, u, b, d });

export const CF = (n: string, u: string, b: string, d: string): Cert => ({ t: "CF", n, u, b, d });
export const CO = (n: string, u: string, b: string, d: string): Cert => ({ t: "CO", n, u, b, d });
export const CP = (n: string, u: string, b: string, d: string): Cert => ({ t: "CP", n, u, b, d });
