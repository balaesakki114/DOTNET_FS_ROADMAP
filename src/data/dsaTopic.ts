import { Topic } from "../types/roadmap";
import { DSA_PHASE_1 } from "./dsa/phase1_linear_hashing";
import { DSA_PHASE_2 } from "./dsa/phase2_algorithmic_techniques";
import { DSA_PHASE_3 } from "./dsa/phase3_trees_heaps_graphs";
import { DSA_PHASE_4 } from "./dsa/phase4_backtracking_dp_advanced";

export const DSA_TOPIC: Topic = {
  id: "dsa",
  icon: "⚡",
  name: "Data Structures & Algorithms",
  desc: "Arrays, Trees, Graphs, Sorting & Dynamic Programming",
  color: "#38bdf8",
  level: "Algorithms",
  topCert: { 
    n: "NeetCode 150 & Algorithms Specialization — NeetCode.io", 
    u: "https://neetcode.io/roadmap" 
  },
  phases: [
    DSA_PHASE_1,
    DSA_PHASE_2,
    DSA_PHASE_3,
    DSA_PHASE_4
  ]
};
