import { Topic } from "../types/roadmap";
import { EF_PHASE_1 } from "./ef/phase1_architecture_modeling_migrations";
import { EF_PHASE_2 } from "./ef/phase2_querying_tracking_loading";
import { EF_PHASE_3 } from "./ef/phase3_performance_dapper_concurrency";
import { EF_PHASE_4 } from "./ef/phase4_enterprise_caching_multitenancy";

export const EF_TOPIC: Topic = {
  id: "ef",
  icon: "🗄️",
  name: "EF Core & Database Mastery",
  desc: "DbContext, Migrations, Query Tuning & Dapper",
  color: "#ff8c42",
  level: "Data & ORM",
  topCert: { 
    n: "Microsoft Certified: Azure Database Administrator Associate (DP-300) & Azure Developer (AZ-204)", 
    u: "https://learn.microsoft.com/en-us/credentials/certifications/azure-database-administrator-associate/" 
  },
  phases: [
    EF_PHASE_1,
    EF_PHASE_2,
    EF_PHASE_3,
    EF_PHASE_4
  ]
};
