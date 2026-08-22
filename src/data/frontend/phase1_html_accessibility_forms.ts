import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./frontendHelpers";

export const FE_PHASE_1: Phase = {
  label: "Phase 1 — HTML5, Semantic Web, A11y & Form Architecture",
  subs: [
    {
      title: "1. Semantic HTML5, Document Lifecycle & Web Components",
      detail: "Master the foundation of the modern web: Semantic landmark architecture (<header>, <nav>, <main>, <article>, <section>, <aside>, <footer>), document outline algorithms, head metadata (Open Graph, Twitter Cards, responsive viewport meta, canonical URLs), resource hints (<link rel='preload' | 'prefetch' | 'preconnect' | 'dns-prefetch'>), native dialog modals (<dialog showModal()>), template slots (<template>, <slot>), and the Custom Elements v1 / Shadow DOM specification for framework-agnostic Web Components.",
      tags: ["HTML5", "Semantic HTML", "DOM", "Resource Hints", "Open Graph", "Shadow DOM", "Custom Elements", "Web Components", "dialog"],
      key: ["Semantic Landmarks", "Resource Preloading & Hints", "Native <dialog> API", "Shadow DOM & Custom Elements"],
      diff: "easy",
      level: "Basic",
      res: [
        AI("Real-World: Enterprise Accessible News & Media Portal Architecture",
          "Building a high-traffic media publication (e.g., BBC or Medium style): Search engines, RSS syndicators, and screen readers require clear document landmarks. Replacing nested <div> soup with hierarchical <main>, <article>, <section>, and <aside> elements improves Google SEO indexing score, satisfies WCAG landmark requirements, enables reader mode on iOS Safari/Android Chrome, and uses <link rel='preload'> to render critical fonts and LCP hero banners with zero layout shift.",
          "Analogy: HTML without semantic tags is like a book printed with all text in identical size and font without chapter titles, paragraphs, or footnotes. Semantic HTML is like adding structured typography, table of contents, headers, callout boxes, and an index so humans and machine scanners immediately understand content hierarchy.",
          `<!-- Modern Semantic HTML5 Page Structure with Critical Performance Tags -->
<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>Deep Dive: Web Platform Architecture</title>
  
  <!-- SEO & Social Sharing (Open Graph & Twitter) -->
  <meta name="description" content="Master modern frontend development from HTML to React and Angular.">
  <link rel="canonical" href="https://frontendmastery.dev/articles/web-platform">
  <meta property="og:title" content="Deep Dive: Web Platform Architecture">
  <meta property="og:type" content="article">
  <meta property="og:image" content="https://frontendmastery.dev/og-cover.png">
  
  <!-- Critical Resource Hints for Performance -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <header role="banner">
    <nav aria-label="Primary Navigation">
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/guides">Guides</a></li>
      </ul>
    </nav>
  </header>

  <main id="main-content" tabindex="-1">
    <article itemscope itemtype="https://schema.org/TechArticle">
      <header>
        <h1 itemprop="headline">Modern Frontend Architecture</h1>
        <time datetime="2026-08-17" itemprop="datePublished">August 17, 2026</time>
      </header>

      <section aria-labelledby="section-core">
        <h2 id="section-core">Core Principles</h2>
        <p>Semantic markup provides structured meaning rather than mere visual presentation.</p>
      </section>

      <aside aria-label="Related Reading">
        <h3>Related Resources</h3>
        <p>Check out our CSS Grid deep dive.</p>
      </aside>
    </article>

    <!-- Native Accessible Dialog with Backdrop -->
    <dialog id="subscribe-dialog" aria-labelledby="dialog-title">
      <h2 id="dialog-title">Subscribe to Newsletter</h2>
      <p>Get weekly high-performance frontend tutorials.</p>
      <form method="dialog">
        <button type="submit" value="cancel">Close</button>
      </form>
    </dialog>
  </main>

  <footer role="contentinfo">
    <p>&copy; 2026 Frontend Mastery. All rights reserved.</p>
  </footer>

  <script>
    const dialog = document.getElementById('subscribe-dialog');
    // Calling showModal() automatically renders a top-layer backdrop and manages focus trap!
    // dialog.showModal();
  </script>
</body>
</html>`,
          "Pro tip: Always use `<dialog>.showModal()` instead of `<dialog>.show()`. `showModal()` automatically creates a non-scrollable top-layer stacking context, renders the `::backdrop` pseudo-element, traps keyboard focus, and handles the ESC key natively."),
        DC("MDN HTML Reference & Guide", "https://developer.mozilla.org/en-US/docs/Web/HTML", "MDN"),
        YT("Semantic HTML Full Guide — Kevin Powell", "https://www.youtube.com/watch?v=kGW8Al_cga4", "Kevin Powell"),
        CR("Web.dev: Learn HTML by Google", "https://web.dev/learn/html", "Google Web.dev")
      ],
      prac: [
        SB("HTML5 Semantic Landmarks Playground", "https://codepen.io/pen/", "CodePen", "Build an accessible semantic document"),
        EX("Build a Framework-Agnostic Web Component with Shadow DOM", "https://developer.mozilla.org/en-US/docs/Web/API/Web_components", "MDN", "Web Component Exercise")
      ],
      cert: [
        CF("Responsive Web Design Certification", "https://www.freecodecamp.org/learn/2022/responsive-web-design/", "freeCodeCamp", "Free Certification"),
        CO("Meta Front-End Developer Professional Certificate", "https://www.coursera.org/professional-certificates/meta-front-end-developer", "Meta / Coursera", "Professional Certificate")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Semantic Web & Document Landmark Architecture",
          subtitle: "Structuring Meaningful Content for Humans, Crawlers, and Assistive Tech",
          content: `HTML (HyperText Markup Language) is the structural foundation of the web. Modern HTML5 prioritizes semantic markup—using elements that describe their meaning to both the browser and assistive technologies.\n\nKey Landmark Elements:\n1. <header>: Introductory content or navigational aids for a page or <article>.\n2. <nav>: Major navigation link blocks (primary, pagination, breadcrumbs).\n3. <main>: The primary, non-repeated content of the <body>. There must only be one visible <main> per document.\n4. <article>: Self-contained, syndicatable compositions (blog post, forum thread, product card).\n5. <section>: Thematic grouping of content, typically introduced with a heading (<h2>-<h6>).\n6. <aside>: Tangentially related content (sidebars, callouts, pull quotes).\n7. <footer>: Concluding content (copyright, legal links, author metadata).\n\nResource Hints:\n- <link rel="preload" href="..." as="font">: High priority fetch for immediate above-the-fold assets.\n- <link rel="preconnect" href="https://api.example.com">: Early DNS lookup, TCP handshake, and TLS negotiation.\n- <link rel="prefetch" href="/next-page.js">: Low-priority background fetch for future page navigations.`,
          codeSnippet: `// Web Components: Custom Elements + Shadow DOM
class UserCardComponent extends HTMLElement {
  constructor() {
    super();
    // Attach an isolated Shadow Root (encapsulates CSS & DOM)
    const shadow = this.attachShadow({ mode: 'open' });

    const wrapper = document.createElement('div');
    wrapper.setAttribute('class', 'card');

    const style = document.createElement('style');
    style.textContent = \`
      .card {
        padding: 1.5rem;
        border-radius: 8px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        font-family: system-ui, sans-serif;
      }
      ::slotted(h3) {
        color: #0f172a;
        margin-top: 0;
      }
    \`;

    wrapper.innerHTML = \`
      <slot name="title"><h3>Default User</h3></slot>
      <slot name="bio"><p>No biography provided.</p></slot>
    \`;

    shadow.appendChild(style);
    shadow.appendChild(wrapper);
  }
}

customElements.define('user-card', UserCardComponent);`,
          keyTakeaways: [
            "Semantic elements (<main>, <article>, <section>, <nav>) provide native screen reader landmarks without needing redundant ARIA roles.",
            "Resource hints like 'preload' and 'preconnect' directly optimize Core Web Vitals (LCP and TTFB).",
            "Shadow DOM enables complete CSS and DOM tree encapsulation for reusable custom elements."
          ],
          proTip: "Never use `<section>` purely as a styling container. If you just need a box for layout or flex/grid wrapper without a semantic heading, use a `<div>`."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Which HTML5 element represents the central unique content of a document and should only appear once per page?", options: ["<section>", "<article>", "<main>", "<content>"], correctAnswer: 2 },
          { id: "q2", question: "What is the primary benefit of '<link rel=\"preconnect\" href=\"https://api.domain.com\">'?", options: ["It immediately executes the API script", "It performs early DNS resolution, TCP handshake, and TLS negotiation", "It downloads the entire API response into localStorage", "It blocks the HTML parser until loaded"], correctAnswer: 1 },
          { id: "q3", question: "What happens when you invoke 'dialogElement.showModal()' instead of 'dialogElement.show()'?", options: ["It renders in an iframe", "It opens as a top-layer modal, traps focus, renders ::backdrop, and supports ESC key closing", "It disables all JavaScript on the page", "It opens a new browser window"], correctAnswer: 1 },
          { id: "q4", question: "Which semantic tag should wrap an independent, self-contained piece of content that could be distributed in an RSS reader or social card?", options: ["<aside>", "<section>", "<article>", "<div>"], correctAnswer: 2 },
          { id: "q5", question: "What is the purpose of the 'viewport-fit=cover' meta tag property on mobile devices?", options: ["It forces landscape orientation", "It disables pinch-to-zoom", "It expands the viewport to cover the entire device screen, including notch safe areas", "It scales fonts up by 200%"], correctAnswer: 2 },
          { id: "q6", question: "Which attribute tells search engine crawlers and social share bots the authoritative canonical URL of a page?", options: ["<meta name='canonical'>", "<link rel='canonical' href='...'>", "<a rel='canonical'>", "<base href='...'>"], correctAnswer: 1 },
          { id: "q7", question: "What is the primary purpose of Shadow DOM in Web Components?", options: ["To hide secret passwords from hackers", "To provide scoped CSS styles and isolated DOM subtrees that do not leak or collide with outer document styles", "To speed up WebGL 3D rendering", "To replace SQL databases"], correctAnswer: 1 },
          { id: "q8", question: "Which resource hint is used to fetch assets with low priority that are likely needed for the NEXT user navigation?", options: ["preload", "prefetch", "preconnect", "prerender-now"], correctAnswer: 1 },
          { id: "q9", question: "Which element is used to define placeholder content inside a Web Component template that will be replaced by user markup?", options: ["<portal>", "<yield>", "<slot>", "<outlet>"], correctAnswer: 2 },
          { id: "q10", question: "Why is an 'empty alt' attribute ('alt=\"\"') used on certain <img> elements?", options: ["It is a syntax error and breaks HTML parsing", "It marks the image as purely decorative so screen readers skip it without reading the raw filename", "It triggers high-resolution image upscaling", "It removes the image from the DOM"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Web Accessibility (A11y), WCAG 2.2 Standards & ARIA Architecture",
      detail: "Architect accessible, inclusive web experiences complying with WCAG 2.2 AA/AAA guidelines: Screen reader navigation mechanics (NVDA, JAWS, VoiceOver), keyboard focus management, skip links, focus traps inside modals, color contrast ratios (4.5:1 text, 3:1 UI components), WAI-ARIA roles, states, and properties (aria-expanded, aria-controls, aria-live='polite' | 'assertive', aria-describedby, aria-hidden), accessible forms, and landmark regions.",
      tags: ["Accessibility", "A11y", "WCAG 2.2", "ARIA", "Screen Readers", "Focus Management", "Keyboard Navigation", "Color Contrast"],
      key: ["WCAG 2.2 AA Compliance", "Focus Traps & Keyboard Navigation", "ARIA Roles & Live Regions", "Accessible Forms & Error Messaging"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Accessible Multi-Step Checkout Modal with Focus Trapping & Live Error Announcements",
          "Building an enterprise e-commerce checkout dialog: When a user triggers the 'Open Checkout' modal via keyboard, focus must immediately shift inside the modal container. Tabbing must cycle strictly within the modal (focus trap) without escaping to the obscured background page. Dynamic credit card validation errors are announced immediately via an 'aria-live=\"polite\"' status region so blind screen reader users understand why submission failed without losing their input position.",
          "Analogy: Accessibility is like constructing a public building with ramps, tactile paving, high-contrast signage, automatic doors, and braille elevator buttons. It allows everyone—whether temporarily injured (broken wrist), situational (glare in direct sunlight), or permanently disabled—to navigate seamlessly without barriers.",
          `// Accessible Focus Trap & Live Region Pattern
class AccessibleModal {
  constructor(modalElement) {
    this.modal = modalElement;
    this.focusableElements = [];
    this.firstFocusable = null;
    this.lastFocusable = null;
    this.previouslyFocusedElement = null;
    this.liveRegion = document.getElementById('a11y-announcer');
  }

  open() {
    this.previouslyFocusedElement = document.activeElement;
    this.modal.setAttribute('aria-hidden', 'false');
    this.modal.classList.add('is-open');

    // Query all natively interactive elements
    const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    this.focusableElements = Array.from(this.modal.querySelectorAll(focusableSelectors))
      .filter(el => !el.hasAttribute('disabled'));

    this.firstFocusable = this.focusableElements[0];
    this.lastFocusable = this.focusableElements[this.focusableElements.length - 1];

    // Set initial focus
    this.firstFocusable?.focus();
    this.modal.addEventListener('keydown', this.handleKeyDown.bind(this));
    this.announce('Checkout dialog opened. Press Escape to cancel.');
  }

  handleKeyDown(e) {
    if (e.key === 'Escape') {
      this.close();
      return;
    }

    if (e.key === 'Tab') {
      if (e.shiftKey) { // Shift + Tab (Backward)
        if (document.activeElement === this.firstFocusable) {
          e.preventDefault();
          this.lastFocusable?.focus();
        }
      } else { // Tab (Forward)
        if (document.activeElement === this.lastFocusable) {
          e.preventDefault();
          this.firstFocusable?.focus();
        }
      }
    }
  }

  close() {
    this.modal.setAttribute('aria-hidden', 'true');
    this.modal.classList.remove('is-open');
    this.modal.removeEventListener('keydown', this.handleKeyDown.bind(this));
    // Restore focus to the triggering element
    this.previouslyFocusedElement?.focus();
  }

  announce(message, priority = 'polite') {
    if (this.liveRegion) {
      this.liveRegion.setAttribute('aria-live', priority);
      this.liveRegion.textContent = message;
    }
  }
}`,
          "Pro tip: The first rule of ARIA is: 'Don't use ARIA if a native HTML element already exists with that built-in behavior and semantics.' Use `<button>` instead of `<div role='button'>`!"),
        DC("W3C WAI-ARIA Authoring Practices Guide (APG)", "https://www.w3.org/WAI/ARIA/apg/", "W3C"),
        YT("Accessibility in Modern Web Apps — Web Dev Simplified", "https://www.youtube.com/watch?v=2ohwuTxsA6M", "Web Dev Simplified"),
        CR("Google Web.dev: Learn Accessibility", "https://web.dev/learn/accessibility", "Google")
      ],
      prac: [
        EX("Audit an App with Axe Core & Lighthouse A11y", "https://www.deque.com/axe/", "Axe DevTools", "A11y Audit"),
        CH("Build an Accessible Accordion with Keyboard Navigation (Home, End, Up/Down)", "https://www.w3.org/WAI/ARIA/apg/patterns/accordion/", "W3C APG", "Accessible Accordion")
      ],
      cert: [
        CO("Web Accessibility Certification (IAAP CPACC)", "https://www.accessibilityassociation.org/page/CPACC", "IAAP", "Professional Certification"),
        CF("freeCodeCamp A11y Curriculum", "https://www.freecodecamp.org/", "freeCodeCamp", "Free Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The WCAG 2.2 Principles & ARIA Roles",
          subtitle: "Perceivable, Operable, Understandable, and Robust (POUR)",
          content: `Web Content Accessibility Guidelines (WCAG 2.2) define the international legal and functional standards for digital inclusion.\n\nThe 4 POUR Principles:\n1. Perceivable: Information and UI components must be presentable to users in ways they can perceive (e.g., text alternatives for images, captions for audio, 4.5:1 minimum color contrast).\n2. Operable: UI components and navigation must be operable via keyboard, switch device, or screen reader (e.g., no keyboard traps, 44x44px minimum target sizes for touch, skip links).\n3. Understandable: Information and operation must be clear (e.g., meaningful error messages, predictable navigation, clear language attributes).\n4. Robust: Content must be interpretable reliably by a wide variety of user agents, including assistive technologies.\n\nARIA Live Regions:\n- 'aria-live=\"polite\"': Screen readers announce changes when the user is idle (ideal for toast notifications, chat messages, search results count).\n- 'aria-live=\"assertive\"': Screen readers interrupt ongoing speech immediately (reserved for emergency alerts, session timeout countdowns).`,
          codeSnippet: `<!-- Accessible Form Input with Explicit Labeling and Error Association -->
<div class="form-group">
  <label for="user-email">Email Address <span aria-hidden="true">*</span></label>
  <input 
    type="email" 
    id="user-email" 
    name="email" 
    required
    aria-required="true"
    aria-invalid="true"
    aria-describedby="email-hint email-error"
    autocomplete="email"
  />
  <p id="email-hint" class="hint">We'll never share your email with third parties.</p>
  <p id="email-error" class="error" role="alert">Please enter a valid company email address.</p>
</div>`,
          keyTakeaways: [
            "Use native HTML elements (<button>, <select>, <dialog>) first before adding ARIA attributes.",
            "Always associate input fields with their descriptions and error messages using 'aria-describedby'.",
            "Ensure interactive elements have visible focus rings and a minimum touch target size of 44x44 CSS pixels."
          ],
          proTip: "Never use 'outline: none' in your CSS without providing an equivalent high-contrast custom focus indicator (e.g., 'focus-visible: ring-2 ring-primary')."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the minimum WCAG AA color contrast ratio required for normal body text against its background?", options: ["2:1", "3:1", "4.5:1", "7:1"], correctAnswer: 2 },
          { id: "q2", question: "What is the primary purpose of a 'Skip Link' at the top of a webpage?", options: ["To skip video ads", "To allow keyboard and screen reader users to bypass repetitive header navigation and jump straight to the <main> content", "To reload the page faster", "To skip cookie banners"], correctAnswer: 1 },
          { id: "q3", question: "What happens when an element has 'aria-live=\"polite\"'?", options: ["It disables all sounds on the device", "Screen readers announce the updated content when the user is currently idle without interrupting speech", "It immediately interrupts any speech in progress", "It sends an email notification"], correctAnswer: 1 },
          { id: "q4", question: "Which ARIA attribute connects an input element with its accompanying error message element ID?", options: ["aria-labelledby", "aria-controls", "aria-describedby", "aria-details"], correctAnswer: 2 },
          { id: "q5", question: "Why is '<div onclick=\"...\">Click me</div>' an accessibility violation compared to '<button>'?", options: ["It cannot be styled with CSS", "It is not keyboard focusable via Tab, does not respond to Enter/Space keys natively, and lacks button role semantics", "It causes memory leaks in V8", "It is deprecated in HTML5"], correctAnswer: 1 },
          { id: "q6", question: "What does 'aria-hidden=\"true\"' do to an element?", options: ["It applies 'display: none' in CSS", "It hides the element from screen reader accessibility trees while keeping it visually present on screen", "It encrypts the text", "It removes the element from the DOM"], correctAnswer: 1 },
          { id: "q7", question: "Which CSS pseudo-class should be used to style focus rings only when navigating via keyboard (and not mouse clicks)?", options: [":hover", ":focus", ":focus-visible", ":active"], correctAnswer: 2 },
          { id: "q8", question: "What is the recommended minimum touch target size under WCAG 2.2 for mobile interactive elements?", options: ["24x24 px", "32x32 px", "44x44 px (or 24px with adequate spacing)", "60x60 px"], correctAnswer: 2 },
          { id: "q9", question: "What is the First Rule of ARIA use?", options: ["Always add role='button' to all links", "If you can use a native HTML element or attribute with the semantics and behavior you require, do so instead of re-purposing an element and adding ARIA", "Never use HTML5 tags", "All inputs must have aria-label"], correctAnswer: 1 },
          { id: "q10", question: "What should happen to keyboard focus when an accessible modal dialog is closed?", options: ["Focus should jump to the bottom of the page", "Focus should return to the element that triggered the modal to open", "Focus should be cleared entirely (blur)", "Focus should always go to the address bar"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Modern HTML5 Forms, Constraint Validation & Responsive Media APIs",
      detail: "Master interactive web inputs and media: The native HTML5 Constraint Validation API (required, pattern, minlength/maxlength, min/max, step, type='email'|'url'|'tel'|'date'), custom validation using 'element.setCustomValidity()', CSS validation pseudo-classes (:valid, :invalid, :user-valid, :user-invalid), FormData API for multipart AJAX uploads, Drag-and-Drop File API, responsive images with <picture>, srcset and sizes for responsive art direction, and native <video> / <audio> media streams with text tracks (<track kind='subtitles'>).",
      tags: ["HTML Forms", "Validation API", "FormData", "File API", "Responsive Images", "picture", "srcset", "video", "Drag and Drop"],
      key: ["Constraint Validation API", "FormData & File Uploads", "Responsive <picture> & srcset", "Custom Validity & :user-invalid"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Enterprise Multi-File Drag-and-Drop Upload with Instant Client Validation",
          "Building a cloud storage document upload portal: Users drag and drop multiple PDF/PNG files. Using the HTML5 Drag and Drop API and File API, the frontend immediately inspects file MIME types, byte sizes (capping at 25MB), and dimensions before network transmission. Files are bundled into a native 'FormData' instance and uploaded via Fetch with upload progress tracking via Streams or XMLHttpRequest.",
          "Analogy: Form validation is like the bouncer and ID scanner at an airport check-in desk. Rather than flying all the way to your destination only to be turned away at passport control (server-side error), client-side constraint validation checks your tickets, luggage weight, and passport expiration before you even step through security.",
          `<!-- Responsive Art Direction with <picture> and Modern AVIF/WebP Formats -->
<picture>
  <!-- Serve AVIF to cutting-edge browsers on wide screens -->
  <source 
    media="(min-width: 1024px)" 
    srcset="/images/hero-large.avif 1200w, /images/hero-xlarge.avif 2000w" 
    sizes="100vw" 
    type="image/avif"
  />
  <!-- Serve WebP to modern mobile browsers -->
  <source 
    media="(max-width: 768px)" 
    srcset="/images/hero-mobile.webp 600w, /images/hero-mobile-2x.webp 1200w" 
    sizes="100vw" 
    type="image/webp"
  />
  <!-- Fallback optimized JPG for older devices -->
  <img 
    src="/images/hero-fallback.jpg" 
    alt="Developer building high-performance web applications" 
    width="1200" 
    height="600" 
    loading="lazy" 
    decoding="async"
  />
</picture>

<!-- Interactive Drag and Drop File Upload with Constraint Validation in JS -->
<form id="upload-form" novalidate>
  <div id="drop-zone" tabindex="0" role="button" aria-label="Drop files here or click to browse">
    <p>Drag & drop invoices here (PDF, max 10MB)</p>
    <input type="file" id="file-input" name="invoices" multiple accept=".pdf" class="sr-only">
  </div>
  <button type="submit">Upload Files</button>
</form>

<script>
  const form = document.getElementById('upload-form');
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-active');
  });

  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-active'));

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-active');
    const files = e.dataTransfer.files;
    validateAndUpload(files);
  });

  async function validateAndUpload(files) {
    const formData = new FormData();
    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        alert(\`File \${file.name} exceeds 10MB limit!\`);
        return;
      }
      formData.append('documents', file);
    }
    
    // Submit via Fetch
    const response = await fetch('/api/documents/upload', {
      method: 'POST',
      body: formData
    });
    console.log('Upload complete', response.status);
  }
</script>`,
          "Pro tip: Always include explicit `width` and `height` attributes on `<img>` tags even when using responsive CSS. Browsers calculate the aspect ratio before image assets download, completely preventing Cumulative Layout Shift (CLS)!"),
        DC("MDN Form Validation Guide", "https://developer.mozilla.org/en-US/docs/Learn/Forms/Form_validation", "MDN"),
        YT("HTML5 Form Validation Deep Dive — Dave Gray", "https://www.youtube.com/watch?v=In0nB0ABaUk", "Dave Gray"),
        CR("Responsive Images Guide — Web.dev", "https://web.dev/learn/design/responsive-images", "Google Web.dev")
      ],
      prac: [
        SB("Custom Constraint Validation Sandbox", "https://codepen.io/pen/", "CodePen", "Build custom validity forms"),
        EX("Build a Drag & Drop File Uploader with Preview", "https://developer.mozilla.org/en-US/docs/Web/API/File_API/Using_files_from_web_applications", "MDN", "File API Practice")
      ],
      cert: [
        CF("Web Design & Form Certification", "https://www.freecodecamp.org/", "freeCodeCamp", "Certification"),
        CO("Meta Advanced HTML & CSS", "https://www.coursera.org/", "Coursera", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Constraint Validation API & Modern Forms",
          subtitle: "Native Browser Validation, ValidityState, and FormData Pipelines",
          content: `Modern browsers provide comprehensive client-side form validation mechanisms that operate before any JavaScript submit handler runs.\n\nValidityState Interface:\nEvery HTML form control element exposes a 'validity' object with boolean properties:\n1. 'valueMissing': True if 'required' is not met.\n2. 'typeMismatch': True if syntax violates type (e.g. 'type=\"email\"').\n3. 'patternMismatch': True if string fails regex 'pattern=\"...\"'.\n4. 'tooShort' / 'tooLong': Length bounds violations.\n5. 'rangeUnderflow' / 'rangeOverflow': Numeric or date bounds violations.\n6. 'customError': Set via 'input.setCustomValidity(\"Custom error message\")'.\n7. 'valid': True if ALL constraints pass.\n\nModern CSS Validation Selectors:\n- ':user-invalid': Styles an invalid input ONLY AFTER the user has interacted with it and blurred (preventing jarring red outlines when page loads!).\n- ':valid' / ':invalid': Real-time constraint state.`,
          codeSnippet: `// Advanced Custom Password Confirmation Validation
const password = document.getElementById('pass');
const confirm = document.getElementById('pass-confirm');

function checkPasswordsMatch() {
  if (confirm.value !== password.value) {
    // Sets custom error message and triggers :invalid state
    confirm.setCustomValidity("Passwords do not match!");
  } else {
    // Passing empty string clears the custom error
    confirm.setCustomValidity("");
  }
}

password.addEventListener('input', checkPasswordsMatch);
confirm.addEventListener('input', checkPasswordsMatch);`,
          keyTakeaways: [
            "Use 'setCustomValidity(\"\")' with an empty string to mark a custom-validated field as valid.",
            "Prefer ':user-invalid' over ':invalid' to avoid showing validation errors before the user has touched the field.",
            "Use FormData with Fetch to upload multi-part binary files with native browser boundary headers."
          ],
          proTip: "Never manually set the 'Content-Type: multipart/form-data' header when passing a `FormData` object to `fetch()`. The browser must auto-generate the header with the unique multi-part boundary string!"
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Which method is used on an HTML input element to set a custom validation error message?", options: ["input.setError()", "input.setCustomValidity('error')", "input.validity.setMessage()", "input.addConstraint()"], correctAnswer: 1 },
          { id: "q2", question: "Why is the modern CSS pseudo-class ':user-invalid' superior to ':invalid' for UX?", options: ["It runs on the GPU", "It only applies invalid styles after the user has interacted with the input, preventing immediate red error states on blank initial forms", "It automatically fixes typos", "It bypasses required attributes"], correctAnswer: 1 },
          { id: "q3", question: "What does the browser do when you pass a 'FormData' object to 'fetch(url, { method: 'POST', body: formData })' without setting headers?", options: ["It crashes with 400 Bad Request", "The browser automatically sets 'Content-Type: multipart/form-data' along with the required boundary string", "It converts the data to XML", "It encrypts the payload with RSA"], correctAnswer: 1 },
          { id: "q4", question: "Why should 'width' and 'height' attributes always be specified on responsive <img> tags?", options: ["To force fixed non-responsive dimensions", "To allow the browser to calculate aspect ratio and reserve layout space, preventing Cumulative Layout Shift (CLS)", "To speed up JavaScript execution", "To enable WebGL acceleration"], correctAnswer: 1 },
          { id: "q5", question: "Which element provides responsive art direction by allowing different image sources based on media queries?", options: ["<figure>", "<canvas>", "<picture>", "<svg>"], correctAnswer: 2 },
          { id: "q6", question: "What does 'loading=\"lazy\"' on an <img> or <iframe> do?", options: ["Loads images at 50% opacity", "Defers loading of off-screen images until the user scrolls near them", "Compresses images with lossy encoding", "Disables caching"], correctAnswer: 1 },
          { id: "q7", question: "Which property in the 'element.validity' object is true if a required field is left empty?", options: ["validity.typeMismatch", "validity.valueMissing", "validity.badInput", "validity.rangeUnderflow"], correctAnswer: 1 },
          { id: "q8", question: "How do you clear a custom error set via 'element.setCustomValidity(\"...\")'?", options: ["element.setCustomValidity(null)", "element.setCustomValidity(\"\")", "element.resetValidity()", "element.clearError()"], correctAnswer: 1 },
          { id: "q9", question: "Which attribute on a <form> disables native browser validation popups so custom JS validation UI can run?", options: ["no-check", "disabled-validation", "novalidate", "bypass"], correctAnswer: 2 },
          { id: "q10", question: "Which HTML5 tag is used inside a <video> element to provide subtitles or closed captions?", options: ["<caption>", "<track kind=\"subtitles\" ...>", "<subtitle>", "<audio>"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
