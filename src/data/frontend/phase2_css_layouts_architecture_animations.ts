import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./frontendHelpers";

export const FE_PHASE_2: Phase = {
  label: "Phase 2 — CSS3 Architecture, Modern Layouts & GPU Performance",
  subs: [
    {
      title: "1. CSS Box Model, Specificity, Cascade Layers & Stacking Contexts",
      detail: "Master the foundational mechanics of the CSS rendering engine: Box-sizing ('content-box' vs 'border-box'), margin collapsing rules and Block Formatting Contexts (BFC), the Specificity calculation hierarchy (Inline styles 1000 > IDs 100 > Classes/Attributes/Pseudo-classes 10 > Elements/Pseudo-elements 1), Cascade Layers (@layer base, components, utilities), ':where()' (0 specificity) vs ':is()' (highest argument specificity), and Stacking Context formation rules (z-index with position, opacity < 1, transform/filter/will-change, and 'isolation: isolate').",
      tags: ["CSS3", "Box Model", "Specificity", "Cascade Layers", "@layer", "Stacking Context", "z-index", "Margin Collapsing", "isolation: isolate"],
      key: ["box-sizing: border-box & BFC", "Specificity Math & :is()/:where()", "Cascade Layers (@layer)", "Stacking Context Triggers & z-index"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Resolving Multi-Team CSS Specificity Wars with Cascade Layers (@layer)",
          "Scaling CSS across a large enterprise portal with 50+ micro-frontend packages: Legacy third-party widget styles with '#app .container button' were overriding design-system utility classes. Refactoring the global stylesheet architecture into Cascade Layers ('@layer reset, base, themes, components, utilities') guarantees that utility and theme layers ALWAYS win against component layers regardless of selector specificity without using toxic '!important' flags.",
          "Analogy: Specificity is like passport clearance tiers. A regular tourist ticket (element) is outranked by a resident visa (class), which is outranked by a diplomat passport (ID). Cascade Layers are like airport terminals: everything inside Terminal 3 (Utilities) gets processed ahead of Terminal 2 (Components), even if someone in Terminal 2 brought five diplomat badges!",
          `/* Modern CSS Reset & Cascade Layers Architecture */
@layer reset, base, components, utilities;

@layer reset {
  /* 1. Global Box-Sizing Reset */
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  img, picture, video, canvas, svg {
    display: block;
    max-width: 100%;
  }
}

@layer base {
  :root {
    --color-primary: #3b82f6;
    --color-surface: #ffffff;
    --color-text: #0f172a;
  }
}

@layer components {
  /* High selector specificity (ID + Class) */
  #main-nav .nav-button {
    background: #e2e8f0;
    color: #334155;
    padding: 0.5rem 1rem;
    border-radius: 6px;
  }

  /* Creating an isolated Stacking Context to prevent z-index leaks */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 100;
    isolation: isolate; /* Clamps all child z-indexes strictly within this overlay! */
  }
}

@layer utilities {
  /* Low specificity class in utilities layer ALWAYS overrides component layer! */
  .bg-primary {
    background: var(--color-primary);
    color: #ffffff;
  }
}`,
          "Pro tip: Whenever you build a component with internal `z-index` values (like dropdowns or badges inside a card), apply `isolation: isolate` to the parent card container. This prevents internal z-indexes from bleeding out and clashing with global modals or headers!"),
        DC("MDN CSS Cascade and Inheritance", "https://developer.mozilla.org/en-US/docs/Web/CSS/Cascade", "MDN"),
        YT("Stacking Context & z-index Deep Dive — Kevin Powell", "https://www.youtube.com/watch?v=uS8l4YRXbaw", "Kevin Powell"),
        CR("CSS Cascade Layers Specification & Guide — CSS-Tricks", "https://css-tricks.com/css-cascade-layers/", "CSS-Tricks")
      ],
      prac: [
        SB("Stacking Context & z-index Sandbox", "https://codepen.io/pen/", "CodePen", "Debug z-index and isolation"),
        CH("Refactor a Legacy CSS Specificity Conflict with @layer", "https://web.dev/learn/css/cascade-layers", "Google Web.dev", "Cascade Challenge")
      ],
      cert: [
        CP("Advanced CSS and Sass — Jonas Schmedtmann", "https://www.udemy.com/course/advanced-css-and-sass/", "Udemy", "Best-Selling CSS Course"),
        CF("freeCodeCamp Responsive Web Design", "https://www.freecodecamp.org/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The CSS Cascade, Specificity & Stacking Contexts",
          subtitle: "Mastering the Mathematical Order of Rule Precedence and 3D Layering",
          content: `Understanding how browsers resolve competing styles is essential for scalable web architecture.\n\nSpecificity Calculation Hierarchy:\n1. Inline styles: (1, 0, 0, 0)\n2. ID Selectors (#header): (0, 1, 0, 0)\n3. Classes (.btn), Attributes ([type=\"text\"]), and Pseudo-classes (:hover, :nth-child): (0, 0, 1, 0)\n4. Elements (h1, p) and Pseudo-elements (::before, ::after): (0, 0, 0, 1)\n5. Universal selector (*), Combinators (+, >, ~), and ':where()': (0, 0, 0, 0) — Zero specificity!\n\nNote on ':is()' vs ':where()':\n- ':is(.card, #hero)' takes the specificity of its most specific argument (0, 1, 0, 0).\n- ':where(.card, #hero)' ALWAYS has (0, 0, 0, 0) specificity, making it ideal for default CSS reset rules that are trivially easy to override.\n\nStacking Context Triggers:\nA stacking context forms a self-contained 3D coordinate system where child z-indexes cannot escape. Formed by:\n- Root <html> element\n- 'position: relative | absolute | fixed | sticky' with 'z-index' other than 'auto'\n- 'opacity' < 1\n- 'transform', 'filter', 'perspective', or 'clip-path' other than 'none'\n- 'will-change' specifying any stacking context property\n- 'isolation: isolate' (the cleanest, most explicit way to trigger a stacking context).`,
          codeSnippet: `/* Specificity comparison */
:where(header, main, footer) a {
  /* Specificity is (0, 0, 0, 1) because :where has zero specificity */
  color: #3b82f6;
}

.nav-link {
  /* Specificity is (0, 0, 1, 0) -> Easily overrides the :where rule above! */
  color: #ef4444;
}`,
          keyTakeaways: [
            "Use 'box-sizing: border-box' globally so padding and border are included in total width and height.",
            "Use '@layer' to define explicit layer precedence and eradicate specificity wars without '!important'.",
            "Use 'isolation: isolate' to encapsulate internal z-indexes within component boundaries."
          ],
          proTip: "Vertical margins collapse between adjacent block elements in the normal document flow. To prevent margin collapse, create a Block Formatting Context (e.g. 'display: flex', 'grid', or 'overflow: hidden') or use 'padding' / 'gap'."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary difference between 'box-sizing: content-box' and 'box-sizing: border-box'?", options: ["Border-box adds a 3D shadow", "In border-box, padding and border widths are included inside the declared width and height", "Content-box is only for mobile", "Border-box disables margins"], correctAnswer: 1 },
          { id: "q2", question: "Which selector syntax has EXACTLY ZERO (0, 0, 0, 0) specificity regardless of the arguments inside it?", options: [":is(.btn, #id)", ":where(.btn, #id)", ":not(.btn)", ":has(.btn)"], correctAnswer: 1 },
          { id: "q3", question: "What is the primary benefit of CSS Cascade Layers ('@layer')?", options: ["Compiles CSS into WebAssembly", "Defines explicit ordering precedence among style groups so higher layers always override lower layers regardless of selector specificity", "Replaces JavaScript animations", "Enables multithreading in CSS"], correctAnswer: 1 },
          { id: "q4", question: "What happens when two adjacent vertical margins (e.g. margin-bottom: 30px and margin-top: 20px) meet in normal block flow?", options: ["They sum to 50px", "They collapse into a single margin of 30px (the larger value)", "The browser throws a CSS parse error", "They cancel each other out to 0px"], correctAnswer: 1 },
          { id: "q5", question: "Which CSS property provides a clean, side-effect-free way to create a new Stacking Context without altering position or opacity?", options: ["z-index: 9999", "isolation: isolate", "display: inline", "float: left"], correctAnswer: 1 },
          { id: "q6", question: "Why does a child element with 'z-index: 9999' fail to appear above a sibling container with 'z-index: 2'?", options: ["The child's z-index exceeds the browser 32-bit limit", "The child is trapped inside a parent Stacking Context whose overall z-index is lower than the sibling's context", "The browser ignores z-index on children", "z-index only works on images"], correctAnswer: 1 },
          { id: "q7", question: "What is the specificity calculation for the selector 'nav ul.menu li#active > a:hover'?", options: ["(0, 1, 2, 3)", "(0, 1, 1, 3)", "(1, 0, 2, 2)", "(0, 2, 1, 1)"], correctAnswer: 0 },
          { id: "q8", question: "Which of the following will NOT create a new Block Formatting Context (BFC)?", options: ["overflow: hidden", "display: flow-root", "display: flex", "display: inline"], correctAnswer: 3 },
          { id: "q9", question: "In modern CSS '@layer reset, components, utilities;', which layer has the highest priority?", options: ["reset", "components", "utilities", "They all have equal priority"], correctAnswer: 2 },
          { id: "q10", question: "What does ':not(.active)' contribute to specificity calculation?", options: ["Zero specificity", "The specificity of its argument (.active = 0, 0, 1, 0)", "Element specificity (0, 0, 0, 1)", "Infinite specificity"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Modern Layout Engines: Deep Flexbox & CSS Grid Mastery",
      detail: "Master the twin layout engines powering modern web design: Flexbox for 1D flow layouts (main axis vs cross axis, flex-grow, flex-shrink, flex-basis calculations, flex-wrap, auto margins for flexible alignment) and CSS Grid for 2D matrix layouts (grid-template-columns, grid-template-areas, repeat(auto-fit | auto-fill, minmax()), subgrid for nested alignment inheritance, explicit vs implicit tracks, auto-flow, and modern centering methods).",
      tags: ["Flexbox", "CSS Grid", "subgrid", "minmax()", "auto-fit", "Layouts", "Responsive Design", "Centering"],
      key: ["Flexbox 1D Axis Mechanics", "CSS Grid 2D & minmax(auto-fit)", "CSS Subgrid for Nested Alignments", "Intrinsic Sizing & Alignment Algorithms"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Responsive Multi-Tier SaaS Dashboard Layout with CSS Grid & Subgrid",
          "Building an analytics dashboard with a collapsible sidebar, sticky top header, KPI metric cards, and a multi-column data grid. Using CSS Grid with 'grid-template-columns: 280px 1fr' and 'grid-template-areas' defines clean landmark zones. Card items inside the dashboard use 'grid-template-rows: subgrid' so card headers, charts, and action footers align across adjacent columns without fixed heights.",
          "Analogy: Flexbox is like passengers sitting in a single row or column on a train—they can squeeze (flex-shrink) or stretch (flex-grow) along that row. CSS Grid is like an entire architectural floor plan with rooms, hallways, and multi-story columns where elements can occupy any 2D coordinate box.",
          `/* Enterprise Responsive Dashboard Layout using CSS Grid + Subgrid */
.dashboard-container {
  display: grid;
  grid-template-columns: 260px 1fr;
  grid-template-rows: 64px 1fr 48px;
  grid-template-areas:
    "sidebar header"
    "sidebar main"
    "sidebar footer";
  min-height: 100vh;
}

.sidebar { grid-area: sidebar; background: #0f172a; color: #fff; }
.header  { grid-area: header;  background: #ffffff; border-bottom: 1px solid #e2e8f0; }
.main    { grid-area: main;    padding: 2rem; background: #f8fafc; overflow-y: auto; }
.footer  { grid-area: footer;  background: #ffffff; border-top: 1px solid #e2e8f0; }

/* Responsive Auto-Fitting Bento Grid with ZERO Media Queries! */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 1.5rem;
}

/* Card using Subgrid so headers and footers align horizontally across rows */
.card {
  display: grid;
  grid-template-rows: auto 1fr auto;
  grid-row: span 3; /* Spans 3 rows in parent subgrid context */
  background: #ffffff;
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

/* Flexbox Navbar with Space-Between and Auto Margins */
.header-nav {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 1.5rem;
  gap: 1rem;
}

.header-nav .search-bar {
  flex: 1 1 300px; /* grow: 1, shrink: 1, basis: 300px */
}

.header-nav .user-profile {
  margin-left: auto; /* Pushes profile strictly to the far right! */
}`,
          "Pro tip: Instead of `minmax(300px, 1fr)`, always write `minmax(min(100%, 300px), 1fr)`. This prevents horizontal overflow and unwanted scrollbars on small mobile devices with viewports narrower than 300px!"),
        DC("MDN CSS Grid Layout Guide", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout", "MDN"),
        YT("CSS Grid vs Flexbox: When to Use Which — Kevin Powell", "https://www.youtube.com/watch?v=3elGSZSWTbM", "Kevin Powell"),
        CR("A Complete Guide to CSS Grid — CSS-Tricks", "https://css-tricks.com/snippets/css/complete-guide-grid/", "CSS-Tricks")
      ],
      prac: [
        CH("Flexbox Froggy Game", "https://flexboxfroggy.com/", "Codepip", "Interactive Flexbox"),
        CH("Grid Garden Game", "https://cssgridgarden.com/", "Codepip", "Interactive CSS Grid")
      ],
      cert: [
        CF("freeCodeCamp Responsive CSS Layouts", "https://www.freecodecamp.org/", "freeCodeCamp", "Certification"),
        CO("Frontend Masters: CSS Grid & Flexbox", "https://frontendmasters.com/courses/css-grid-flexbox-v2/", "Frontend Masters", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Mathematics of Flexbox & Grid Sizing",
          subtitle: "Understanding flex-basis, Free Space Distribution, and Subgrid Alignments",
          content: `Flexbox Algorithm:\n1. 'flex-basis': Defines the default initial size along the main axis before remaining space is distributed.\n2. 'flex-grow': Proportional share of positive free space allocated to items.\n3. 'flex-shrink': Proportional contraction factor when items overflow the container.\n4. Formula for shrink: (Item Basis * Shrink Factor) / Sum of (All Items Basis * Shrink Factor).\n\nCSS Grid Auto-Placement (auto-fit vs auto-fill):\n- 'repeat(auto-fill, minmax(200px, 1fr))': Creates as many 200px column tracks as can physically fit in the container, even if there are no items to fill them (leaving empty grid slots).\n- 'repeat(auto-fit, minmax(200px, 1fr))': Collapses any empty tracks to 0px width and stretches the populated items to fill the remaining width.\n\nSubgrid ('grid-template-columns: subgrid'):\nAllows a nested child grid element to directly participate in and inherit the track sizing defined on its parent grid container, solving the classic card alignment problem.`,
          codeSnippet: `/* Ultimate 1-line modern CSS Centering */
.perfect-center {
  display: grid;
  place-content: center; /* Centers along both horizontal and vertical axes! */
}`,
          keyTakeaways: [
            "Use Flexbox for 1-dimensional components (navbars, button groups, chip lists).",
            "Use CSS Grid for 2-dimensional layouts (pages, galleries, bento grids, dashboards).",
            "Use CSS Subgrid to align nested card titles and buttons across rows."
          ],
          proTip: "Using `margin-left: auto` or `margin: auto` on a flex item automatically absorbs all remaining free space along that axis, making it ideal for push-buttons or right-aligned avatar menus."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the key difference between 'auto-fit' and 'auto-fill' in CSS Grid repeat()?", options: ["auto-fit only works on mobile", "auto-fit collapses empty column tracks to 0px and expands existing items to fill the row, while auto-fill preserves empty tracks", "auto-fill is faster", "auto-fit requires JavaScript"], correctAnswer: 1 },
          { id: "q2", question: "What does 'display: grid; place-items: center;' accomplish on a container?", options: ["It centers child elements both horizontally and vertically", "It only centers text", "It centers elements in 3D WebGL", "It sets margin to 0"], correctAnswer: 0 },
          { id: "q3", question: "What is the purpose of 'subgrid' in CSS Grid?", options: ["To create an iframe inside a grid", "To allow a nested grid item to inherit and align directly with the row and column tracks of its parent grid", "To animate grid tracks with WebGL", "To style sub-menus"], correctAnswer: 1 },
          { id: "q4", question: "In Flexbox, what does setting 'flex: 1 1 0%' on all child items guarantee?", options: ["All items take exactly equal width regardless of their internal text content size", "Items wrap onto new lines", "Items will not shrink", "Items disappear"], correctAnswer: 0 },
          { id: "q5", question: "How can you push a single navigation item to the far right inside a flex container with 'flex-direction: row'?", options: ["float: right", "margin-left: auto", "align-self: flex-end", "position: absolute"], correctAnswer: 1 },
          { id: "q6", question: "Why is 'grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr))' safer on mobile than 'minmax(250px, 1fr)'?", options: ["It loads faster", "It prevents horizontal layout overflow on screens narrower than 250px", "It disables zoom", "It converts the layout to Flexbox"], correctAnswer: 1 },
          { id: "q7", question: "Which Flexbox property aligns items along the CROSS axis?", options: ["justify-content", "align-items", "flex-direction", "flex-wrap"], correctAnswer: 1 },
          { id: "q8", question: "What does 'grid-area: 1 / 2 / 3 / 4;' specify?", options: ["grid-row-start / grid-column-start / grid-row-end / grid-column-end", "top / right / bottom / left margin", "width / height / gap / radius", "RGB and alpha color channels"], correctAnswer: 0 },
          { id: "q9", question: "What is the default value of 'flex-shrink' on a flex item?", options: ["0", "1", "auto", "-1"], correctAnswer: 1 },
          { id: "q10", question: "Which CSS Grid property defines named layout areas like '\"header header\" \"sidebar main\"'?", options: ["grid-template-names", "grid-template-areas", "grid-areas-map", "grid-layout"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. CSS Architecture, Custom Properties, Native Nesting & Container Queries",
      detail: "Architect scalable enterprise CSS systems: CSS Custom Properties (runtime CSS variables with JS interaction and fallback values), Native CSS Nesting (& selector rules), CSS Architecture methodologies (BEM — Block Element Modifier, CSS Modules for scoped styles, Utility-First Tailwind CSS JIT compilation), Container Queries (@container (min-width: ...)) for component-driven responsive design independent of viewport width, and Logical Properties (margin-inline, padding-block, inset-inline-start) for international multi-directional layout support (LTR / RTL).",
      tags: ["CSS Variables", "CSS Nesting", "Container Queries", "@container", "BEM", "Tailwind CSS", "CSS Modules", "Logical Properties", "RTL"],
      key: ["CSS Custom Properties & Theming", "Native CSS Nesting (&)", "Container Queries (@container)", "Logical Properties & RTL"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Component-Driven Design System with Container Queries & Dynamic CSS Variable Theming",
          "Building a modular micro-frontend design system widget (e.g. a Product Card): When placed in a narrow 300px sidebar, the card displays a stacked vertical layout with a compact button. When placed in a wide 800px hero container, it automatically switches to a horizontal layout with expanded metadata. Instead of relying on brittle viewport media queries (@media (min-width: 1024px)), modern '@container' queries allow the card to adapt dynamically based purely on its immediate parent container's width.",
          "Analogy: Viewport Media Queries are like checking the weather outside the entire city building before deciding what clothes to wear. Container Queries are like checking the room temperature inside your specific office room before adjusting the thermostat!",
          `/* Enterprise Design System: Container Queries, Custom Properties & Logical Properties */

/* 1. Define Container Context on Parent */
.card-wrapper {
  container-type: inline-size;
  container-name: product-card;
}

/* 2. Component Defined with CSS Custom Properties and Logical Properties */
.product-card {
  --card-bg: #ffffff;
  --card-border: #e2e8f0;
  --card-radius: 12px;

  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--card-radius);
  padding-block: 1.5rem;    /* Logical: top and bottom padding */
  padding-inline: 1.5rem;   /* Logical: left and right in LTR, mirrors in RTL! */

  display: flex;
  flex-direction: column;
  gap: 1rem;

  /* Native CSS Nesting */
  & .product-title {
    font-size: 1.25rem;
    color: var(--color-text, #0f172a);
  }

  & .product-cta {
    margin-inline-start: auto; /* Works identically in English and Arabic! */
  }

  &:hover {
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  }
}

/* 3. Container Query: Responsive based on container width, NOT viewport! */
@container product-card (min-width: 500px) {
  .product-card {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;

    & .product-image {
      width: 140px;
      height: 140px;
    }
  }
}`,
          "Pro tip: Always use CSS Logical Properties (`margin-inline`, `padding-block`, `inset-inline-start`) instead of physical directions (`margin-left`, `padding-top`). This guarantees instant zero-code support for Right-To-Left (RTL) languages like Arabic and Hebrew!"),
        DC("MDN CSS Container Queries", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries", "MDN"),
        YT("Container Queries are finally here! — Kevin Powell", "https://www.youtube.com/watch?v=2rlWBZ17Wes", "Kevin Powell"),
        CR("Tailwind CSS Documentation & JIT Engine", "https://tailwindcss.com/docs", "Tailwind CSS")
      ],
      prac: [
        SB("Container Queries Playground", "https://codepen.io/pen/", "CodePen", "Build a container query card"),
        EX("Convert a Physical CSS Layout to Logical Properties", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values", "MDN", "Logical Properties")
      ],
      cert: [
        CP("Modern CSS with Tailwind CSS", "https://www.udemy.com/", "Udemy", "Course"),
        CF("Responsive Design Certification", "https://www.freecodecamp.org/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Modern CSS Architecture",
          subtitle: "Custom Properties, Container Queries, and Native Nesting Rules",
          content: `CSS has evolved into a fully capable, dynamic layout language.\n\nCSS Custom Properties (Variables):\n- Declared via '--variable-name: value;' in any selector.\n- Inherited down the DOM tree dynamically.\n- Can be read and modified in runtime JavaScript via 'element.style.setProperty(\"--primary\", \"#10b981\")'.\n\nContainer Queries:\n- 'container-type: inline-size': Tells the browser to track width changes of this container element.\n- '@container (min-width: 400px)': Applies responsive rules when the container is at least 400px wide, regardless of whether the user is on a phone, tablet, or 4K monitor.\n\nLogical Properties:\n- 'margin-block': Vertical top/bottom margin.\n- 'margin-inline': Horizontal start/end margin (automatically flips from left-to-right to right-to-left in RTL).\n- 'inset-inline-start': Replaces 'left' in LTR and 'right' in RTL.`,
          codeSnippet: `// Dynamic Theme Switcher via CSS Variables in JS
function setTheme(theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.style.setProperty('--bg-surface', '#0f172a');
    root.style.setProperty('--text-primary', '#f8fafc');
  } else {
    root.style.setProperty('--bg-surface', '#ffffff');
    root.style.setProperty('--text-primary', '#0f172a');
  }
}`,
          keyTakeaways: [
            "Use Container Queries to create truly reusable, portable responsive UI components.",
            "CSS Custom Properties enable instant runtime theming with zero CSS recompilation.",
            "Use Logical Properties (margin-inline, padding-block) for seamless internationalization."
          ],
          proTip: "Unlike SASS variables which compile away at build time, CSS Custom Properties exist in the browser runtime and can be scoped dynamically to specific DOM subtrees."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What property must be declared on a parent element before using '@container' queries on its children?", options: ["display: container", "container-type: inline-size (or normal/size)", "box-sizing: container", "query-scope: active"], correctAnswer: 1 },
          { id: "q2", question: "How do you read a CSS Custom Property '--accent-color' in JavaScript?", options: ["document.getCssVariable('--accent-color')", "getComputedStyle(element).getPropertyValue('--accent-color')", "element.style['--accent-color']", "CSS.getVar('--accent-color')"], correctAnswer: 1 },
          { id: "q3", question: "What is the equivalent CSS Logical Property for 'margin-left: 1rem' in a standard Left-To-Right (LTR) language?", options: ["margin-start: 1rem", "margin-inline-start: 1rem", "margin-block-start: 1rem", "margin-x: 1rem"], correctAnswer: 1 },
          { id: "q4", question: "In native CSS nesting, what does the '&' symbol represent?", options: ["A logical AND operator", "The parent selector reference", "An ID selector", "A background image"], correctAnswer: 1 },
          { id: "q5", question: "What is the main benefit of Container Queries over Viewport Media Queries?", options: ["They run in WebAssembly", "Components adapt according to the width of their immediate parent container rather than the global browser window width", "They disable CSS caching", "They reduce JavaScript bundle size"], correctAnswer: 1 },
          { id: "q6", question: "What is the BEM naming convention syntax for a disabled button modifier?", options: ["button.disabled", "button--disabled (or button_disabled)", "button-is-disabled", "disabled-button"], correctAnswer: 1 },
          { id: "q7", question: "What is the difference between SASS variables ($color) and CSS Custom Properties (--color)?", options: ["SASS variables are faster", "SASS variables compile into static values at build time, while CSS Custom Properties are dynamic DOM-scoped variables accessible at runtime by JS", "CSS Custom Properties only work in Chrome", "There is no difference"], correctAnswer: 1 },
          { id: "q8", question: "Which logical property replaces 'padding-top' and 'padding-bottom'?", options: ["padding-x", "padding-block", "padding-inline", "padding-vertical"], correctAnswer: 1 },
          { id: "q9", question: "What happens when you reference 'var(--unknown-var, #ff0000)' in CSS?", options: ["The browser crashes", "It falls back to the default value '#ff0000'", "It outputs transparent", "It throws a syntax error"], correctAnswer: 1 },
          { id: "q10", question: "What does the JIT (Just-In-Time) compiler in Tailwind CSS do?", options: ["Compiles JS to C++", "Generates utility CSS classes on-demand at build time based on the exact classes used in your templates", "Minifies HTML", "Replaces the browser DOM engine"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. CSS Transitions, Keyframe Animations & GPU Compositing Performance",
      detail: "Master high-performance web animations and the browser rendering pipeline: CSS transitions (duration, timing functions, cubic-bezier curves), @keyframes animations (animation-fill-mode, iteration-count, direction), hardware-accelerated properties (transform and opacity on separate GPU compositor layers), avoiding costly Layout Reflow and Paint cycles, 'will-change' performance optimization and memory trade-offs, and modern Scroll-Driven Animations ('animation-timeline: scroll()').",
      tags: ["CSS Animations", "Transitions", "@keyframes", "GPU Acceleration", "will-change", "Compositor", "Scroll-Driven Animations", "cubic-bezier"],
      key: ["Hardware-Accelerated Properties", "cubic-bezier Timing Functions", "will-change & GPU Memory", "Scroll-Driven Animations API"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: 60 FPS Micro-Interactions & Scroll-Driven Progress Indicator on GPU Compositor",
          "Building a high-performance mobile checkout flow with swipeable sheet modals and scroll-driven reading bars. Animating 'height' or 'top' causes 60 FPS frame drops because it triggers Layout and Paint recalculations on the CPU main thread on every frame. Refactoring animations to use 'transform: translateY()' and 'opacity' offloads calculation entirely to the GPU compositor thread, guaranteeing butter-smooth 120Hz refresh rates with zero main-thread jank.",
          "Analogy: Layout properties (width, top, margin) are like demolishing and rebuilding the walls of a house on every animation frame. Transform and Opacity are like projecting an optical laser hologram or shining a spotlight—the physical walls never move, so the GPU can move the visual projection at zero computational cost!",
          `/* 60 FPS Hardware-Accelerated Animation & Modern Scroll-Driven Timeline */

/* 1. Scroll-Driven Progress Bar using Native CSS (Zero JS!) */
@keyframes grow-progress {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}

.scroll-progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: #3b82f6;
  transform-origin: left center;

  /* Native CSS Scroll Timeline */
  animation: grow-progress auto linear;
  animation-timeline: scroll(root block);
  z-index: 999;
}

/* 2. High-Performance Drawer Modal with Hardware Acceleration */
.drawer-modal {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  border-radius: 20px 20px 0 0;
  box-shadow: 0 -10px 25px rgba(0, 0, 0, 0.15);

  /* Start off-screen via transform */
  transform: translateY(100%);
  opacity: 0;

  /* Snappy cubic-bezier spring curve */
  transition: transform 350ms cubic-bezier(0.16, 1, 0.3, 1),
              opacity 200ms ease-out;

  /* Inform browser to promote element to dedicated GPU layer before interaction */
  will-change: transform, opacity;
}

.drawer-modal.is-open {
  transform: translateY(0);
  opacity: 1;
}

/* Accessible reduced-motion preference */
@media (prefers-reduced-motion: reduce) {
  .drawer-modal, .scroll-progress-bar {
    animation: none !important;
    transition: none !important;
  }
}`,
          "Pro tip: Never animate `top`, `left`, `width`, or `height`. Only animate `transform` (translate, scale, rotate) and `opacity`—these are the ONLY two CSS properties guaranteed to run on the GPU Compositor thread without triggering Reflow or Repaint!"),
        DC("MDN CSS Animations Guide", "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations/Using_CSS_animations", "MDN"),
        YT("CSS Animations and the GPU — Google Chrome Developers", "https://www.youtube.com/watch?v=ThDvyWwJ5fU", "Google Chrome Developers"),
        CR("High Performance Animations — HTML5 Rocks & Web.dev", "https://web.dev/animations-guide/", "Google Web.dev")
      ],
      prac: [
        SB("Cubic-Bezier Spring Animation Sandbox", "https://cubic-bezier.com/", "Lea Verou", "Interactive Easing Curves"),
        EX("Build a Pure CSS Scroll-Driven Parallax Header", "https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline", "MDN", "Scroll Timeline Practice")
      ],
      cert: [
        CF("Responsive Web Design Animations", "https://www.freecodecamp.org/", "freeCodeCamp", "Certification"),
        CO("Creative CSS Animations", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Browser Rendering Pipeline & GPU Compositing",
          subtitle: "Understanding Reflow, Repaint, and Hardware-Accelerated Layers",
          content: `The browser rendering pipeline consists of 3 distinct stages:\n1. Layout (Reflow): Calculates the geometric position and dimensions of every visible box. Triggered by changing: 'width', 'height', 'margin', 'padding', 'top', 'left', 'font-size'. (Most expensive!)\n2. Paint (Repaint): Fills in pixel colors, shadows, borders, and text glyphs into bitmap surfaces. Triggered by changing: 'color', 'background-color', 'box-shadow', 'visibility'.\n3. Composite: Assembles pre-painted bitmap layers on the GPU and draws them to the screen. Triggered by changing: 'transform' and 'opacity'.\n\n'will-change' Rules:\n- Informs the browser to allocate a dedicated GPU compositor layer for the element ahead of time.\n- Golden rule: Apply 'will-change: transform' on hover or just before animation, and remove it after animation completes. Excessive permanent 'will-change' burns massive GPU memory (VRAM).`,
          codeSnippet: `/* Proper animation-fill-mode */
.toast-banner {
  animation: slide-in 400ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
  /* 'forwards' retains the final keyframe (100%) styles when animation finishes */
}`,
          keyTakeaways: [
            "Stick strictly to 'transform' and 'opacity' for 60 FPS/120 FPS performance.",
            "Always respect 'prefers-reduced-motion: reduce' media query for vestibular accessibility.",
            "Use 'animation-fill-mode: forwards' to retain the final state of keyframe animations."
          ],
          proTip: "Use the Chrome DevTools Performance panel and 'Rendering -> Paint Flashing' tab to visually verify that your animations are not triggering green paint flash rectangles during animation frames."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Which two CSS properties are processed exclusively on the GPU Compositor thread without triggering Layout or Paint?", options: ["top and left", "transform and opacity", "width and height", "margin and background-color"], correctAnswer: 1 },
          { id: "q2", question: "What does the browser 'Layout (Reflow)' stage calculate?", options: ["The colors and gradients", "The exact geometric dimensions and positions of elements on screen", "The JavaScript AST", "The network TCP handshake"], correctAnswer: 1 },
          { id: "q3", question: "What does 'animation-fill-mode: forwards' do?", options: ["Plays the animation forward and backward", "Retains the computed CSS styles defined in the final keyframe (100%) after the animation finishes", "Loops the animation forever", "Skips the first frame"], correctAnswer: 1 },
          { id: "q4", question: "Why should you avoid applying 'will-change: transform' permanently on every single element?", options: ["It breaks HTML parsing", "It forces the GPU to allocate dedicated composite layers in VRAM, causing memory exhaustion and battery drain", "It disables click events", "It slows down CSS downloads"], correctAnswer: 1 },
          { id: "q5", question: "Which CSS media query should always be used to respect users who suffer from vestibular motion sensitivity?", options: ["@media (motion: none)", "@media (prefers-reduced-motion: reduce)", "@media (no-animations)", "@media (accessibility: quiet)"], correctAnswer: 1 },
          { id: "q6", question: "What does 'animation-timeline: scroll()' enable in modern CSS?", options: ["Scrolls the page via JavaScript", "Binds an animation's progress directly to the user's scroll position without requiring JS scroll event listeners", "Disables scrolling", "Records mouse wheel speed"], correctAnswer: 1 },
          { id: "q7", question: "What does a cubic-bezier curve 'cubic-bezier(0.25, 0.1, 0.25, 1)' define?", options: ["The 3D angle of a box", "The mathematical acceleration and deceleration rate of a transition over time", "The color palette gradient", "The font kerning"], correctAnswer: 1 },
          { id: "q8", question: "What is the benefit of animating 'transform: translateX(100px)' over 'left: 100px'?", options: ["It uses less CSS code", "It avoids triggering main-thread Layout (Reflow) on every frame and runs at 60+ FPS on the GPU compositor", "It works in Internet Explorer 6", "It changes the element's HTML ID"], correctAnswer: 1 },
          { id: "q9", question: "What is 'Layout Thrashing' in web performance?", options: ["Deleting the DOM tree", "Repeatedly reading layout properties (like offsetHeight) and then immediately modifying styles in a tight JavaScript loop, forcing synchronous reflows", "Resizing the browser window rapidly", "Crashing the CSS parser"], correctAnswer: 1 },
          { id: "q10", question: "Which CSS animation property controls how many times an animation cycle repeats?", options: ["animation-repeat", "animation-iteration-count", "animation-cycles", "animation-count"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
