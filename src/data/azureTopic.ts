import { Topic } from "../types/roadmap";
import { AZURE_PHASE_1 } from "./azure/phase1_compute_paas_serverless_containers";
import { AZURE_PHASE_2 } from "./azure/phase2_data_storage_caching_databases";
import { AZURE_PHASE_3 } from "./azure/phase3_messaging_eventing_integration";
import { AZURE_PHASE_4 } from "./azure/phase4_security_identity_governance";
import { AZURE_PHASE_5 } from "./azure/phase5_devops_iac_monitoring_observability";

export const AZURE_TOPIC: Topic = {
  id: "azure",
  icon: "☁️",
  name: "Azure Cloud Mastery",
  desc: "PaaS, Serverless, AKS, Cosmos DB, Security & DevOps",
  color: "#0089d6",
  level: "Cloud",
  topCert: {
    n: "AZ-204: Developing Solutions for Microsoft Azure / AZ-305 Solutions Architect",
    u: "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/"
  },
  phases: [
    AZURE_PHASE_1,
    AZURE_PHASE_2,
    AZURE_PHASE_3,
    AZURE_PHASE_4,
    AZURE_PHASE_5
  ]
};
