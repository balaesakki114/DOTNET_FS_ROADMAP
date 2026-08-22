import { Topic } from "../types/roadmap";
import { OOPS_PHASE_1 } from "./oops/phase1_pillars";
import { OOPS_PHASE_2 } from "./oops/phase2_advanced_principles";
import { OOPS_PHASE_3 } from "./oops/phase3_solid_clean_code";
import { OOPS_PHASE_4 } from "./oops/phase4_design_patterns_system_design";

export const OOPS_TOPIC: Topic = {
  id: "oops",
  icon: "🧩",
  name: "OOP & Software Design",
  desc: "4 Pillars, SOLID, GoF Patterns & Clean Architecture",
  color: "#a78bfa",
  level: "Software Design",
  topCert: { 
    n: "Principles of Object-Oriented Design & SOLID — Pluralsight", 
    u: "https://www.pluralsight.com/courses/principles-oo-design" 
  },
  phases: [
    OOPS_PHASE_1,
    OOPS_PHASE_2,
    OOPS_PHASE_3,
    OOPS_PHASE_4
  ]
};
