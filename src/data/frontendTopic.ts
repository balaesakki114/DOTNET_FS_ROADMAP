import { Topic } from "../types/roadmap";
import { FE_PHASE_1 } from "./frontend/phase1_html_accessibility_forms";
import { FE_PHASE_2 } from "./frontend/phase2_css_layouts_architecture_animations";
import { FE_PHASE_3 } from "./frontend/phase3_js_engine_async_dom";
import { FE_PHASE_4 } from "./frontend/phase4_react_ecosystem_state_rsc";
import { FE_PHASE_5 } from "./frontend/phase5_angular_enterprise_signals_di";
import { FE_PHASE_6 } from "./frontend/phase6_frontend_engineering_security_performance";

export const FE_TOPIC: Topic = {
  id: "fe",
  icon: "🌐",
  name: "Frontend & Web Engineering",
  desc: "HTML5, Modern CSS, JS Engine, React 19 & Angular 18",
  color: "#22d3ee",
  level: "Frontend",
  topCert: {
    n: "Meta Front-End Developer Certificate & Google Web Specialist",
    u: "https://www.coursera.org/professional-certificates/meta-front-end-developer"
  },
  phases: [
    FE_PHASE_1,
    FE_PHASE_2,
    FE_PHASE_3,
    FE_PHASE_4,
    FE_PHASE_5,
    FE_PHASE_6,
  ]
};
