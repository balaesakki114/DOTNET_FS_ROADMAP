import { Topic } from "../types/roadmap";
import { CS_PHASE_1 } from "./cs/phase1_foundations";
import { CS_PHASE_2 } from "./cs/phase2_oop_collections";
import { CS_PHASE_3 } from "./cs/phase3_linq_events_meta";
import { CS_PHASE_4 } from "./cs/phase4_async_memory";

export const CS_TOPIC: Topic = {
  id: "cs",
  icon: "⚙️",
  name: "C# .NET Core Mastery",
  desc: "Syntax, CLR, Memory, Concurrency & Span<T>",
  color: "#4d9fff",
  level: "Language Core",
  topCert: { n: "Microsoft Foundational C# — freeCodeCamp (FREE)", u: "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/" },
  phases: [
    CS_PHASE_1,
    CS_PHASE_2,
    CS_PHASE_3,
    CS_PHASE_4
  ]
};
