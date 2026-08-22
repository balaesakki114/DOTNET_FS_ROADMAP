import { Topic } from "../types/roadmap";
import { ASPNET_PHASE_1 } from "./aspnet/phase1_hosting_middleware_di";
import { ASPNET_PHASE_2 } from "./aspnet/phase2_controllers_routing_validation";
import { ASPNET_PHASE_3 } from "./aspnet/phase3_security_auth_protection";
import { ASPNET_PHASE_4 } from "./aspnet/phase4_performance_realtime_microservices";

export const ASPNET_TOPIC: Topic = {
  id: "aspnet",
  icon: "🖥",
  name: "ASP.NET Core & Web APIs",
  desc: "Kestrel, Middleware, Minimal APIs, Auth & Microservices",
  color: "#00e589",
  level: "Web & Backend",
  topCert: { 
    n: "Microsoft Certified: Azure Developer Associate (AZ-204) — Official .NET Cloud Certification", 
    u: "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/" 
  },
  phases: [
    ASPNET_PHASE_1,
    ASPNET_PHASE_2,
    ASPNET_PHASE_3,
    ASPNET_PHASE_4
  ]
};

