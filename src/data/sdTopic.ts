import { Topic } from "../types/roadmap";
import { SD_PHASE_1 } from "./sd/phase1_distributed_foundations_networking_traffic";
import { SD_PHASE_2 } from "./sd/phase2_data_caching_nosql_scaling";
import { SD_PHASE_3 } from "./sd/phase3_distributed_theory_consensus_messaging";
import { SD_PHASE_4 } from "./sd/phase4_microservices_api_security_resilience";
import { SD_PHASE_5 } from "./sd/phase5_real_world_blueprints_scale_architectures";

export const SD_TOPIC: Topic = {
  id: "sd",
  icon: "🏗️",
  name: "System Design & Architecture",
  desc: "High-Scale Systems, Caching, Consensus & Blueprints",
  color: "#f87171",
  level: "Distributed",
  topCert: {
    n: "Grokking Modern System Design & Distributed Systems — Educative.io / ByteByteGo",
    u: "https://www.educative.io/courses/grokking-the-system-design-interview"
  },
  phases: [
    SD_PHASE_1,
    SD_PHASE_2,
    SD_PHASE_3,
    SD_PHASE_4,
    SD_PHASE_5
  ]
};
