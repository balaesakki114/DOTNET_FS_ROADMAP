import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./frontendHelpers";

export const FE_PHASE_6: Phase = {
  label: "Phase 6 — Core Frontend Engineering: Performance, Security, Tooling & Testing",
  subs: [
    {
      title: "1. Critical Rendering Path & Browser Rendering Pipeline",
      detail: "Master what happens from URL entry to pixels on screen: DNS resolution, TCP 3-way handshake, TLS 1.3 negotiation, HTTP/2 & HTTP/3 multiplexing, HTML parsing, Incremental DOM Tree construction, CSSOM (CSS Object Model) construction, Render Tree computation (excluding display: none and invisible head tags), Layout (Reflow geometry calculations), Paint (Rasterization), GPU Compositing, and eliminating Render-Blocking Resources ('async' vs 'defer' script tags, inline critical CSS, font-display: swap).",
      tags: ["Critical Rendering Path", "Browser Pipeline", "DOM", "CSSOM", "Render Tree", "Reflow", "Repaint", "Compositing", "async vs defer", "HTTP/3"],
      key: ["The 6 CRP Stages", "Render Tree vs DOM Tree", "async vs defer Script Loading", "Eliminating Render-Blocking CSS/JS"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Slashing First Contentful Paint (FCP) from 4.2s to 0.7s on an Enterprise Media App",
          "Auditing a slow media publishing app on mobile 4G networks: The browser was blocking initial paint because 5 large synchronous `<script>` tags sat in the `<head>`, and 4 external Google Fonts stylesheets halted the HTML parser. Extracting above-the-fold Critical CSS directly into an inline `<style>` tag, adding 'defer' to non-critical bundles, and setting 'font-display: swap' on web fonts allows the browser to parse the DOM and paint pixels in 700ms with zero parser blocking.",
          "Analogy: The Critical Rendering Path is like building and furnishing a custom house before the grand opening. The DOM is the structural framing (studs and walls), the CSSOM is the interior design blueprint (colors and textures), the Render Tree is the actual visible rooms (ignoring hidden storage behind closed doors), Layout is placing the furniture in exact 3D coordinates, Paint is coating the surfaces, and Compositing is turning on the room lights for the guests!",
          `<!-- High Performance Document Head Optimizing the Critical Rendering Path -->
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Critical Rendering Path Optimized</title>

  <!-- 1. Preconnect to critical third-party origins (DNS + TCP + TLS early!) -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

  <!-- 2. Preload high-priority Critical LCP Font -->
  <link rel="preload" href="/fonts/inter-bold.woff2" as="font" type="font/woff2" crossorigin>

  <!-- 3. Inlined Critical Above-the-Fold CSS (Zero network roundtrip to paint!) -->
  <style>
    /* Critical Hero styles needed for instant First Contentful Paint */
    body { font-family: system-ui, sans-serif; margin: 0; background: #0f172a; color: #fff; }
    .hero-banner { min-height: 60vh; display: grid; place-content: center; text-align: center; }
  </style>

  <!-- 4. Asynchronous Non-Critical Stylesheet (Preload + onload swap trick) -->
  <link rel="preload" href="/css/full-app.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="/css/full-app.css"></noscript>

  <!-- 5. 'defer': Downloads in background during HTML parsing; executes AFTER DOM is fully built in exact order! -->
  <script src="/js/analytics.js" defer></script>
  <script src="/js/app-bundle.js" defer></script>
</head>
<body>
  <div class="hero-banner">
    <h1>Instant Paint at 60 FPS</h1>
  </div>
</body>
</html>`,
          "Pro tip: Know the difference between `async` and `defer`! `async` downloads in parallel and executes IMMEDIATELY as soon as downloaded (interrupting HTML parsing). `defer` downloads in parallel but waits to execute until HTML parsing is completely finished, preserving script execution order!"),
        DC("MDN Critical Rendering Path", "https://developer.mozilla.org/en-US/docs/Web/Performance/Critical_rendering_path", "MDN"),
        YT("How Browsers Work: The Rendering Engine — Paul Irish", "https://www.youtube.com/watch?v=SmE4OwHztCc", "Google Chrome"),
        CR("Web.dev: Understanding the Critical Path — Google", "https://web.dev/critical-rendering-path/", "Google Web.dev")
      ],
      prac: [
        EX("Inspect the Rendering Waterfall in Chrome DevTools Performance Panel", "https://developer.chrome.com/docs/devtools/performance", "Chrome DevTools", "Performance Waterfall"),
        CH("Eliminate Render-Blocking Resources on a Slow Site", "https://web.dev/render-blocking-resources/", "Google Web.dev", "CRP Challenge")
      ],
      cert: [
        CO("Web Performance Masterclass — Todd Gardner", "https://frontendmasters.com/courses/web-performance-fundamentals/", "Frontend Masters", "Course"),
        CF("Google Web Performance Certification", "https://web.dev/", "Google", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The 6 Steps of the Critical Rendering Path",
          subtitle: "From Network Bytes to Pixels on the Screen",
          content: `The Critical Rendering Path (CRP) is the sequence of steps the browser undergoes to convert HTML, CSS, and JavaScript into pixels on screen.\n\nThe 6 Stages:\n1. Constructing the DOM Tree: Incremental tokenization and tree construction from raw HTML bytes.\n2. Constructing the CSSOM Tree: CSS is render-blocking. The browser blocks rendering until all linked CSS stylesheets are parsed into the CSSOM.\n3. Constructing the Render Tree: Combines visible DOM nodes with their computed CSSOM styles. Elements with 'display: none' or <head> tags are completely excluded from the Render Tree.\n4. Layout (Reflow): Calculates the exact geometry (x, y, width, height) of every visible box.\n5. Paint: Rasterizes the visual boxes into pixel layers.\n6. Composite: Blends layers on the GPU and displays them to the screen.\n\nScript Execution ('async' vs 'defer'):\n- Standard '<script src=\"...\">': Halts HTML parsing completely while downloading AND executing.\n- '<script async src=\"...\">': Downloads in background; executes IMMEDIATELY when downloaded (halts HTML parsing at random arrival time, no guaranteed order).\n- '<script defer src=\"...\">': Downloads in background; executes only AFTER HTML parsing finishes, in strict document order.`,
          codeSnippet: `// Measuring Navigation Timing via Performance API:
const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
console.log('DNS Lookup:', nav.domainLookupEnd - nav.domainLookupStart);
console.log('TCP Handshake:', nav.connectEnd - nav.connectStart);
console.log('DOM Content Loaded:', nav.domContentLoadedEventEnd - nav.startTime);`,
          keyTakeaways: [
            "CSS is render-blocking by default; keep critical CSS lean and inline if necessary.",
            "Use 'defer' for scripts that depend on the full DOM or execution order.",
            "Elements with 'display: none' are omitted from the Render Tree; 'visibility: hidden' elements remain in the Render Tree and occupy layout space."
          ],
          proTip: "Never place synchronous `<script>` tags in the `<head>` without `defer` or `async`—it halts the browser's HTML tokenizer and causes white-screen delays on slow mobile devices."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the key difference between 'async' and 'defer' attributes on a <script> tag?", options: ["async is for CSS, defer is for JS", "Both download in the background, but 'async' executes immediately upon download (interrupting parsing), while 'defer' waits until HTML parsing is complete and executes in document order", "defer only works in Node.js", "There is no difference"], correctAnswer: 1 },
          { id: "q2", question: "Why is external CSS considered 'render-blocking' by browsers?", options: ["Because CSS files are encrypted", "Because the browser refuses to render any content until the CSSOM is fully built to prevent Flash of Unstyled Content (FOUC)", "Because CSS uses the GPU", "Because CSS requires JavaScript"], correctAnswer: 1 },
          { id: "q3", question: "Does an element with 'display: none' participate in the computed Render Tree?", options: ["Yes, with 0 opacity", "No, 'display: none' elements and <head> tags are completely excluded from the Render Tree and take zero layout space", "Only on mobile devices", "Yes, always"], correctAnswer: 1 },
          { id: "q4", question: "How does 'visibility: hidden' differ from 'display: none' in the Render Tree?", options: ["They are identical", "'visibility: hidden' elements are invisible but STILL participate in the Render Tree and occupy geometric layout space on screen", "visibility: hidden deletes the element from the DOM", "display: none triggers an alert"], correctAnswer: 1 },
          { id: "q5", question: "What happens during the 'Layout (Reflow)' stage of the Critical Rendering Path?", options: ["Colors are painted onto pixels", "The browser calculates the exact geometric position, coordinates (x, y), and dimensions (width, height) of every visible node in the Render Tree", "Network packets are received", "JavaScript functions are compiled"], correctAnswer: 1 },
          { id: "q6", question: "What is 'Critical CSS'?", options: ["CSS with '!important' flags only", "The minimal set of CSS styles required to render the above-the-fold visible content, typically inlined directly in a <style> tag in the HTML <head>", "CSS required for printing", "A CSS validation tool"], correctAnswer: 1 },
          { id: "q7", question: "What does 'font-display: swap' prevent during web font loading?", options: ["CSS grid overflow", "Flash of Invisible Text (FOIT) by immediately rendering fallback system fonts until the custom font file finishes downloading", "Font piracy", "Memory leaks in Chrome"], correctAnswer: 1 },
          { id: "q8", question: "What is the DOMContentLoaded event?", options: ["Fired when all images and external ads have finished downloading", "Fired when the initial HTML document has been completely parsed into the DOM tree, without waiting for stylesheets or images to finish loading", "Fired when the user closes the tab", "Fired on page scroll"], correctAnswer: 1 },
          { id: "q9", question: "What protocol advancement in HTTP/2 and HTTP/3 eliminates TCP Head-of-Line blocking and enables parallel asset downloads over a single connection?", options: ["Multiplexing over Streams (and QUIC over UDP in HTTP/3)", "Base64 encoding", "FTP bridging", "Cookie compression only"], correctAnswer: 0 },
          { id: "q10", question: "Which browser subsystem translates vector render tree layers into bitmap surfaces (pixels) before GPU compositing?", options: ["V8 Interpreter", "Rasterizer (Paint Engine)", "Garbage Collector", "Network Fetcher"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Core Web Vitals & Real-World Web Performance Optimization",
      detail: "Master Google's Core Web Vitals and advanced web performance engineering: The 3 Core Web Vitals metrics (Largest Contentful Paint — LCP < 2.5s, Interaction to Next Paint — INP < 200ms [replacing FID], Cumulative Layout Shift — CLS < 0.1), Time to First Byte (TTFB < 800ms), First Contentful Paint (FCP), Image & Media optimization (next-gen AVIF / WebP compression, responsive srcset, native lazy loading, explicit aspect-ratio), Code Splitting and Dynamic Imports ('import()'), Resource Hints (preload, prefetch, preconnect), and Font Optimization (subsetting, WOFF2, font-display: swap).",
      tags: ["Core Web Vitals", "LCP", "INP", "CLS", "TTFB", "Performance", "Image Optimization", "AVIF", "Code Splitting", "Lighthouse"],
      key: ["The 3 Core Web Vitals (LCP, INP, CLS)", "INP (Interaction to Next Paint) Optimization", "CLS Prevention with aspect-ratio", "Dynamic Imports & Code Splitting"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Fixing a Failing Interaction to Next Paint (INP) on an Enterprise E-Commerce Filter",
          "Auditing an e-commerce catalog with 5,000 products: Clicking the 'Price: Low to High' filter button caused a 650ms UI freeze (failing Google's 200ms INP threshold) because JavaScript was sorting 5,000 objects synchronously on the main thread and re-rendering 500 DOM elements in one frame. Yielding execution to the main thread with 'scheduler.yield()' (or `await new Promise(r => setTimeout(r, 0))`), virtualizing the list, and marking the state update with `useTransition` reduced INP to 48ms, earning a Green 100% Core Web Vitals score.",
          "Analogy: LCP is the time it takes for the headline story on the front page of a newspaper to be printed. CLS is like trying to read a newspaper where photos and ads keep shifting the text up and down while you are reading. INP is how fast the page reacts when you tap or click an article headline—if you tap and nothing happens for half a second, the page feels broken!",
          `// 1. Measuring Core Web Vitals in Real-Time (RUM - Real User Monitoring)
import { onLCP, onINP, onCLS, onTTFB } from 'web-vitals';

function sendAnalyticsMetric(metric: any) {
  const payload = JSON.stringify({
    name: metric.name,
    value: metric.value,
    rating: metric.rating, // 'good' | 'needs-improvement' | 'poor'
    id: metric.id,
    navigationType: metric.navigationType
  });

  // navigator.sendBeacon guarantees transmission even if user closes tab!
  navigator.sendBeacon('/api/telemetry/web-vitals', payload);
}

onLCP(sendAnalyticsMetric);
onINP(sendAnalyticsMetric);
onCLS(sendAnalyticsMetric);
onTTFB(sendAnalyticsMetric);

// 2. Yielding to Main Thread to Optimize INP (Interaction to Next Paint)
async function processHeavyFilter(items: any[]) {
  // Break heavy tasks into chunked slices so browser can paint user clicks immediately!
  for (let i = 0; i < items.length; i += 100) {
    processBatch(items.slice(i, i + 100));
    
    // Yield to main thread
    if ('scheduler' in window && 'yield' in (window as any).scheduler) {
      await (window as any).scheduler.yield();
    } else {
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }
}

// 3. Dynamic Import for Route-Based Code Splitting
const AdminDashboard = React.lazy(() => import('./AdminDashboard'));`,
          "Pro tip: INP (Interaction to Next Paint) replaced FID in 2024. INP measures ALL user interactions (clicks, taps, keypresses) throughout the ENTIRE page lifecycle, taking the worst 98th percentile latency. Long JavaScript tasks running on the main thread are the #1 cause of failing INP!"),
        DC("Google Web.dev: Core Web Vitals Guide", "https://web.dev/vitals/", "Google Web.dev"),
        YT("Optimizing INP (Interaction to Next Paint) — Chrome for Developers", "https://www.youtube.com/watch?v=F0MSJBOs7A8", "Google Chrome"),
        CR("Web Vitals JavaScript Library Documentation — GitHub", "https://github.com/GoogleChrome/web-vitals", "GoogleChrome")
      ],
      prac: [
        EX("Run a Production Lighthouse & WebPageTest Audit", "https://pagespeed.web.dev/", "PageSpeed Insights", "Web Vitals Audit"),
        CH("Optimize an LCP Hero Image using AVIF & Preload", "https://web.dev/optimize-lcp/", "Google Web.dev", "LCP Challenge")
      ],
      cert: [
        CO("Web Performance Engineering Certification", "https://frontendmasters.com/", "Frontend Masters", "Course"),
        CF("Google Mobile Web Specialist", "https://developers.google.com/", "Google", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Core Web Vitals Standards & Targets",
          subtitle: "LCP (<2.5s), INP (<200ms), CLS (<0.1), and TTFB (<800ms)",
          content: `Core Web Vitals are the standardized set of user-centric performance metrics established by Google and W3C:\n\n1. Largest Contentful Paint (LCP):\n   - Measures: Perceived loading speed. The time when the largest visible image or text block in the viewport finishes rendering.\n   - Target: < 2.5 seconds (Good).\n   - Common Fixes: Preload hero image, compress via AVIF/WebP, eliminate render-blocking CSS, host assets on a global CDN.\n\n2. Interaction to Next Paint (INP):\n   - Measures: Page responsiveness across all user interactions (clicks, taps, keypresses).\n   - Target: < 200 milliseconds (Good).\n   - Common Fixes: Break long tasks (>50ms) with 'scheduler.yield()', avoid synchronous layout recalculations in event handlers, use React 'useTransition'.\n\n3. Cumulative Layout Shift (CLS):\n   - Measures: Visual stability. The sum of all unexpected layout shifts during page lifecycle.\n   - Target: < 0.1 (Good).\n   - Common Fixes: Always set explicit 'width'/'height' or 'aspect-ratio' on images/embeds, reserve space for dynamic ads/banners, avoid inserting content above existing content.`,
          codeSnippet: `/* CSS aspect-ratio prevents CLS layout shift before image loads! */
.responsive-card-image {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}`,
          keyTakeaways: [
            "Good Core Web Vitals targets: LCP < 2.5s, INP < 200ms, CLS < 0.1.",
            "Always reserve aspect ratio for images and embeds to eliminate CLS.",
            "Use 'navigator.sendBeacon()' to report performance analytics without blocking page unload."
          ],
          proTip: "Never use `loading='lazy'` on the above-the-fold hero image (the LCP element)! Applying lazy-loading to the LCP image delays its download and harms your LCP score by 1-2 seconds."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What are the 3 Core Web Vitals metrics recognized by Google for search ranking and UX?", options: ["CPU, RAM, Disk", "Largest Contentful Paint (LCP), Interaction to Next Paint (INP), and Cumulative Layout Shift (CLS)", "Ping, Jitter, Packet Loss", "HTML, CSS, JavaScript"], correctAnswer: 1 },
          { id: "q2", question: "What is the recommended threshold for a 'Good' Largest Contentful Paint (LCP) score?", options: ["< 1.0 second", "< 2.5 seconds", "< 5.0 seconds", "< 100ms"], correctAnswer: 1 },
          { id: "q3", question: "What is the recommended threshold for a 'Good' Interaction to Next Paint (INP) score?", options: ["< 200 milliseconds", "< 1.5 seconds", "< 500ms", "< 10ms"], correctAnswer: 0 },
          { id: "q4", question: "What is the primary cause of high Cumulative Layout Shift (CLS)?", options: ["Slow server response time", "Images, ads, or dynamically injected elements rendering without reserved width/height dimensions or aspect-ratio, causing content below them to jump", "High CSS specificity", "Large fonts"], correctAnswer: 1 },
          { id: "q5", question: "Why should you NEVER put 'loading=\"lazy\"' on the main hero banner (LCP element)?", options: ["It crashes the browser", "It delays the browser from downloading the highest-priority image until after layout calculation, hurting the LCP metric", "It converts the image to grayscale", "It is invalid HTML"], correctAnswer: 1 },
          { id: "q6", question: "Which modern image format generally provides the highest compression efficiency (smallest byte size at equal visual quality) compared to WebP and JPEG?", options: ["GIF", "BMP", "AVIF", "TIFF"], correctAnswer: 2 },
          { id: "q7", question: "What is a 'Long Task' in browser main-thread performance monitoring?", options: ["Any task that executes on the main thread for longer than 50 milliseconds", "A download that takes 1 hour", "A long CSS file", "A script with more than 100 lines"], correctAnswer: 0 },
          { id: "q8", question: "Why is 'navigator.sendBeacon(url, data)' preferred over 'fetch()' for sending analytics during page unload?", options: ["It uses less bandwidth", "It is queued asynchronously by the browser and guaranteed to complete in the background without delaying page teardown or navigation", "It bypasses HTTPS", "It supports WebSockets"], correctAnswer: 1 },
          { id: "q9", question: "What does 'Code Splitting' via dynamic 'import()' do in frontend bundlers?", options: ["Deletes duplicate code", "Splits the monolithic bundle into smaller on-demand chunks that are loaded only when the respective route or component is requested", "Minifies CSS", "Converts code to WebAssembly"], correctAnswer: 1 },
          { id: "q10", question: "What is 'Time to First Byte' (TTFB)?", options: ["The time from when the client makes an HTTP request until the first byte of response data is received from the server/CDN", "The time to download all images", "The time to click a button", "The typing latency"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. Frontend Web Security & Client-Side Storage Architecture",
      detail: "Master enterprise web security and browser data persistence: The 3 vectors of Cross-Site Scripting (XSS — Stored XSS, Reflected XSS, DOM-based XSS) and sanitization strategies (DOMPurify, Trusted Types), Cross-Site Request Forgery (CSRF) defenses (SameSite=Strict/Lax cookies, Anti-CSRF tokens), Content Security Policy (CSP headers, script-src 'self' 'nonce-...', frame-ancestors 'none'), Cross-Origin Resource Sharing (CORS preflight OPTIONS requests, allowed origins, Access-Control-Allow-Credentials), Clickjacking defense (X-Frame-Options), and Client Storage comparison (LocalStorage vs SessionStorage vs IndexedDB vs HttpOnly Secure SameSite Cookies).",
      tags: ["Web Security", "XSS", "CSRF", "CSP", "CORS", "SameSite", "LocalStorage", "IndexedDB", "Cookies", "Trusted Types"],
      key: ["XSS Prevention & DOMPurify", "CSRF Defenses & SameSite Cookies", "Content Security Policy (CSP)", "Client Storage: LocalStorage vs IndexedDB vs Cookies"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Securing an Enterprise Banking Single-Page App against XSS, CSRF & Token Theft",
          "Building a regulated fintech dashboard handling financial transactions: Storing JWT tokens in 'localStorage' leaves them vulnerable to instant exfiltration if any third-party npm package executes an XSS payload. Refactoring token storage to use 'HttpOnly, Secure, SameSite=Strict' cookies makes the authentication token completely invisible and unreachable to JavaScript. A strict Content Security Policy (CSP) with nonces blocks unauthorized external script injection, and all user input is sanitized via DOMPurify before rendering.",
          "Analogy: Storing sensitive auth tokens in 'localStorage' is like leaving your gold credit card sitting on top of your open office desk—anyone who walks into the room (any rogue script) can pick it up and copy the numbers. Storing tokens in 'HttpOnly' cookies is like having the bank's courier carry a locked diplomatic briefcase directly to the vault—the client JavaScript can never open or read the briefcase; the browser simply presents it to the bank server automatically!",
          `// 1. Safe HTML Rendering & XSS Sanitization with DOMPurify
import DOMPurify from 'dompurify';

export function renderUserMarkdownComment(rawUserInput: string) {
  // CRITICAL: Sanitize untrusted input before rendering!
  const sanitizedHtml = DOMPurify.sanitize(rawUserInput, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'code'],
    ALLOWED_ATTR: ['href', 'title', 'target'],
  });

  return <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />;
}

// 2. High-Performance Client Database Storage using IndexedDB (via 'idb')
import { openDB } from 'idb';

export async function initOfflineStorage() {
  const db = await openDB('EnterpriseAppDB', 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('offlineDrafts')) {
        const store = db.createObjectStore('offlineDrafts', { keyPath: 'id' });
        store.createIndex('by-date', 'createdAt');
      }
    }
  });

  return {
    async saveDraft(draft: { id: string; content: string; createdAt: number }) {
      await db.put('offlineDrafts', draft);
    },
    async getDraft(id: string) {
      return await db.get('offlineDrafts', id);
    }
  };
}

// 3. Recommended Production CSP Header (Configured on Server/Reverse Proxy)
// Content-Security-Policy:
//   default-src 'self';
//   script-src 'self' 'nonce-rAnd0m123';
//   style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
//   img-src 'self' data: https://images.enterprise.com;
//   frame-ancestors 'none';
//   connect-src 'self' https://api.enterprise.com;`,
          "Pro tip: NEVER store sensitive access tokens, refresh tokens, or user secrets in `localStorage` or `sessionStorage`—any XSS vulnerability in any dependency can read them via `localStorage.getItem()`. Store authentication tokens in `HttpOnly, Secure, SameSite=Strict` cookies!"),
        DC("MDN Web Security & Content Security Policy (CSP)", "https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP", "MDN"),
        YT("Web Security Fundamentals (XSS, CSRF, CORS) — Fireship", "https://www.youtube.com/watch?v=g_j6IDP5Zf4", "Fireship"),
        CR("OWASP Top 10 Web Application Security Risks", "https://owasp.org/www-project-top-ten/", "OWASP")
      ],
      prac: [
        EX("Configure a Content Security Policy (CSP) in an Express/Vite App", "https://csp-evaluator.withgoogle.com/", "Google CSP Evaluator", "CSP Practice"),
        CH("Build an Offline Data Synchronization Engine with IndexedDB", "https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB", "MDN", "IndexedDB Challenge")
      ],
      cert: [
        CO("Web Security & OWASP Top 10 for Developers", "https://www.udemy.com/", "Udemy", "Course"),
        CF("CompTIA Security+ / Web App Security Certification", "https://www.comptia.org/", "CompTIA", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Client Security & Storage Matrix",
          subtitle: "XSS, CSRF, CSP, CORS, and Browser Storage Mechanisms",
          content: `Web Security is a non-negotiable responsibility for frontend developers.\n\nKey Vulnerability Vectors:\n1. Cross-Site Scripting (XSS):\n   - Stored XSS: Malicious script saved in database and served to other users.\n   - Reflected XSS: Malicious payload reflected from URL search parameters into page HTML.\n   - DOM-based XSS: Client JS evaluates untrusted strings into executable contexts (e.g. 'eval()', 'innerHTML = location.hash').\n2. Cross-Site Request Forgery (CSRF):\n   - Malicious site tricks the user's browser into sending an authenticated request to a vulnerable backend.\n   - Primary Defense: 'SameSite=Strict' or 'SameSite=Lax' cookies and anti-CSRF challenge tokens.\n\nBrowser Storage Comparison:\n- LocalStorage: ~5MB synchronous key-value string storage. Persists forever. Vulnerable to XSS. (Use for theme preferences, UI state only).\n- SessionStorage: ~5MB synchronous storage. Cleared when tab closes.\n- Cookies: ~4KB sent automatically on every HTTP request. If 'HttpOnly', cannot be accessed by JS.\n- IndexedDB: Hundreds of megabytes / gigabytes of structured, asynchronous, transactional NoSQL object storage with indexing. (Use for offline databases, large cached files).`,
          codeSnippet: `// Setting secure cookie attributes on server:
// Set-Cookie: token=xyz; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600`,
          keyTakeaways: [
            "Never store auth tokens in localStorage; use HttpOnly Secure cookies.",
            "Always sanitize untrusted user markup with DOMPurify before inserting into innerHTML.",
            "Use IndexedDB for storing large offline datasets and structured application state."
          ],
          proTip: "Use 'frame-ancestors 'none'' in your Content-Security-Policy header to completely protect your website against Clickjacking attacks (preventing attackers from embedding your app inside a transparent iframe)."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Why is storing JWT access tokens in 'localStorage' considered a significant security risk?", options: ["LocalStorage is limited to 1KB", "Any Cross-Site Scripting (XSS) vulnerability in your app or third-party npm libraries can access 'localStorage' and immediately exfiltrate the token", "LocalStorage deletes data every hour", "LocalStorage is visible in network tabs"], correctAnswer: 1 },
          { id: "q2", question: "What does the 'HttpOnly' flag on a cookie prevent?", options: ["Prevents the cookie from being sent over HTTPS", "Prevents client-side JavaScript (like document.cookie) from reading or accessing the cookie, mitigating token theft via XSS", "Disables cookies on mobile", "Encrypts the database"], correctAnswer: 1 },
          { id: "q3", question: "What is the primary purpose of a Content Security Policy (CSP)?", options: ["To style CSS fonts", "To restrict the resources (scripts, images, styles, iframes, connections) that the browser is allowed to load and execute for a given page", "To compile TypeScript", "To manage user passwords"], correctAnswer: 1 },
          { id: "q4", question: "What does 'SameSite=Strict' on a cookie ensure?", options: ["The cookie is only sent on HTTPS", "The cookie is never sent in cross-site requests (e.g. following a link from an external site), effectively eliminating CSRF attacks", "The cookie cannot be deleted", "The cookie is encrypted with AES-256"], correctAnswer: 1 },
          { id: "q5", question: "What is a 'CORS Preflight' request?", options: ["An initial HTTP OPTIONS request sent automatically by the browser to verify if the server permits the cross-origin request method and headers", "A DNS lookup", "A user login request", "A WebSocket handshake"], correctAnswer: 0 },
          { id: "q6", question: "Which client-side storage API is asynchronous, transactional, supports secondary indexing, and can store gigabytes of structured data for offline apps?", options: ["LocalStorage", "SessionStorage", "IndexedDB", "Memory Cookies"], correctAnswer: 2 },
          { id: "q7", question: "What is 'DOM-based XSS'?", options: ["A server database injection", "An XSS vulnerability where client-side JavaScript reads data from an untrusted source (like location.search) and writes it directly to an unsafe sink (like innerHTML or eval())", "An error in CSS Grid", "A broken HTML tag"], correctAnswer: 1 },
          { id: "q8", question: "Which library is the industry standard for sanitizing untrusted HTML strings before inserting them into the DOM?", options: ["Lodash", "DOMPurify", "Axios", "Babel"], correctAnswer: 1 },
          { id: "q9", question: "What CSP directive prevents other malicious websites from embedding your app inside an <iframe> (Clickjacking defense)?", options: ["frame-ancestors 'none'", "script-src 'self'", "sandbox-allow", "img-src 'none'"], correctAnswer: 0 },
          { id: "q10", question: "What is the storage capacity limit of standard browser 'localStorage' per origin?", options: ["100 MB", "Typically 5 MB (synchronous string storage)", "Unlimited", "4 KB"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. Build Tooling, Bundlers, Progressive Web Apps (PWA) & Testing Pyramid",
      detail: "Master the frontend development toolchain, testing strategy, and offline application capabilities: Evolution of build tools and module bundlers (Vite with native ESM dev server & Rollup/esbuild production builds, Webpack chunking and module federation), Tree-shaking mechanics (ESM static analysis, 'sideEffects: false' in package.json), Progressive Web Apps (PWA Service Worker lifecycle: install, activate, fetch, Cache API caching strategies [Cache-First, Network-First, Stale-While-Revalidate], Web App Manifest), and the Frontend Testing Pyramid (Unit testing with Vitest/Jest, Component integration testing with React Testing Library / Angular Component Harness, and End-to-End [E2E] testing with Playwright and Cypress).",
      tags: ["Build Tools", "Vite", "Webpack", "Tree-Shaking", "PWA", "Service Workers", "Cache API", "Vitest", "Testing Library", "Playwright", "Cypress"],
      key: ["Vite vs Webpack Architecture", "Tree-Shaking & sideEffects", "Service Worker Lifecycle & Cache API", "The Testing Pyramid (Vitest, RTL, Playwright)"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Offline-First Progressive Web App with Vite, Service Worker & Playwright E2E Suite",
          "Building a mission-critical field logistics inspection app: Technicians work inside underground storage facilities with zero cell coverage. Using Vite and Workbox, a Service Worker intercepts fetch requests and serves cached application shells and dynamic form schemas using a Cache-First strategy. Inspection data is queued in IndexedDB and synchronized with the cloud once network reconnects. A full Playwright E2E suite runs headless in CI/CD, testing offline mode, form submissions, and visual regressions across Chromium, Firefox, and WebKit.",
          "Analogy: A Service Worker is like a personal proxy server living right inside the user's browser. Every time your web app asks for an image, stylesheet, or API response, the request passes through the Service Worker first. It can check its local cache shelf, return cached data instantly without touching the internet, or fetch from the network in the background.",
          `// 1. Service Worker Registration & Offline Cache-First Strategy
// sw.js:
const CACHE_NAME = 'app-v1';
const STATIC_ASSETS = ['/', '/index.html', '/css/styles.css', '/js/bundle.js'];

self.addEventListener('install', (event: any) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event: any) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
});

// Intercept Network Requests: Stale-While-Revalidate Strategy
self.addEventListener('fetch', (event: any) => {
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      const fetchPromise = fetch(event.request).then(networkResponse => {
        if (networkResponse.ok) {
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, networkResponse.clone()));
        }
        return networkResponse;
      });
      return cachedResponse || fetchPromise;
    })
  );
});

// 2. Playwright End-to-End (E2E) Test Suite
import { test, expect } from '@playwright/test';

test.describe('E-Commerce Checkout Flow', () => {
  test('should allow user to add item to cart and complete checkout', async ({ page }) => {
    await page.goto('https://myapp.dev/products');
    
    // Test user interaction
    const addToCartBtn = page.getByRole('button', { name: /add to cart/i });
    await addToCartBtn.first().click();

    // Verify badge update
    const cartBadge = page.getByTestId('cart-count');
    await expect(cartBadge).toHaveText('1');

    // Navigate to checkout
    await page.getByRole('link', { name: /checkout/i }).click();
    await expect(page).toHaveURL(/.*checkout/);
  });
});`,
          "Pro tip: In package.json, always specify `\"sideEffects\": false` (or an array of files like `[\"*.css\"]` that have side effects). This informs bundlers like Vite, Rollup, and Webpack that unused exports from your module can be safely Tree-Shaken and deleted from production bundles!"),
        DC("MDN Progressive Web Apps (PWA) & Service Workers", "https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps", "MDN"),
        YT("Vite in 100 Seconds — Fireship", "https://www.youtube.com/watch?v=KCrXgy8qtjM", "Fireship"),
        CR("Playwright End-to-End Testing Documentation", "https://playwright.dev/docs/intro", "Playwright")
      ],
      prac: [
        EX("Write Unit & Component Tests with Vitest & React Testing Library", "https://vitest.dev/guide/", "Vitest", "Testing Practice"),
        CH("Build an Offline PWA with Service Worker & Web Manifest", "https://web.dev/learn/pwa", "Google Web.dev", "PWA Challenge")
      ],
      cert: [
        CO("Automated Software Testing with Playwright", "https://www.udemy.com/", "Udemy", "Course"),
        CF("PWA Mastery Certification", "https://web.dev/", "Google", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Modern Tooling & Testing Ecosystem",
          subtitle: "Vite Architecture, Tree-Shaking, Service Workers, and Playwright E2E",
          content: `Modern frontend development relies on rapid tooling and comprehensive automated testing.\n\nVite Architecture vs Webpack:\n- Webpack: Bundles the entire application code and node_modules into static bundle files before starting the dev server (slow cold start on large apps).\n- Vite: Serves source code over native browser ES Modules (ESM) during development, using esbuild (written in Go) for pre-bundling dependencies 10-100x faster than JS bundlers. Uses Rollup for optimized production builds.\n\nTree-Shaking:\n- Static dead-code elimination relying on ES Modules ('import' / 'export').\n- The bundler constructs an AST graph, analyzes imported vs exported identifiers, and removes any unreferenced functions or variables from the final production bundle.\n\nThe Testing Pyramid:\n1. Unit Tests (Base - Fast, inexpensive): Test individual pure functions, reducers, custom hooks (Vitest / Jest).\n2. Integration / Component Tests (Middle): Test component interactions, accessibility, user events without rendering the entire browser (React Testing Library / Angular Component Harness).\n3. End-to-End (E2E) Tests (Top - Slow, realistic): Drive a real headless browser to test complete end-to-end user workflows (Playwright / Cypress).`,
          codeSnippet: `// React Testing Library: Test what the user sees and does!
import { render, screen, fireEvent } from '@testing-library/react';
import { Counter } from './Counter';

test('increments count on click', () => {
  render(<Counter />);
  const button = screen.getByRole('button', { name: /increment/i });
  fireEvent.click(button);
  expect(screen.getByText(/count: 1/i)).toBeInTheDocument();
});`,
          keyTakeaways: [
            "Vite leverages native browser ESM and esbuild for instant Hot Module Replacement (HMR).",
            "Mark 'sideEffects: false' in package.json to enable aggressive tree-shaking.",
            "Write tests focusing on user behavior and accessible roles, not implementation details."
          ],
          proTip: "Never test component implementation details (like internal state variable names). Test what the user perceives (accessible roles, text, button clicks) using `@testing-library/react` and `getByRole()`."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Why is Vite significantly faster than traditional Webpack during local development?", options: ["It uses Python", "It serves source code via native browser ES Modules (ESM) without bundling upfront, and uses esbuild (written in Go) for lightning-fast dependency pre-bundling", "It disables CSS", "It runs without a web server"], correctAnswer: 1 },
          { id: "q2", question: "What is 'Tree-Shaking' in JavaScript build systems?", options: ["Re-arranging file folders", "The process of eliminating unused code from the final production bundle through static analysis of ES Module 'import' and 'export' statements", "Compiling images", "Deleting comments only"], correctAnswer: 1 },
          { id: "q3", question: "What does specifying '\"sideEffects\": false' in a package's package.json indicate to bundlers?", options: ["The package has no bugs", "No files in the package produce side effects on import, allowing the bundler to safely drop any unused exports during tree-shaking", "The package is private", "It disables React hooks"], correctAnswer: 1 },
          { id: "q4", question: "Where does a Service Worker execute in the browser?", options: ["On the main UI thread", "On an isolated background worker thread independent of web pages, acting as a programmable network proxy", "Inside the GPU", "Inside the DOM"], correctAnswer: 1 },
          { id: "q5", question: "Which Service Worker caching strategy returns cached content immediately while fetching an update from the network in the background for next time?", options: ["Network-Only", "Cache-Only", "Stale-While-Revalidate", "Cache-First"], correctAnswer: 2 },
          { id: "q6", question: "What is the 'Web App Manifest' (manifest.json) used for in Progressive Web Apps (PWAs)?", options: ["To define database schema", "To provide metadata (app name, icons, theme color, display mode 'standalone') allowing the user to install the website as a native-like app on their home screen", "To store passwords", "To list npm dependencies"], correctAnswer: 1 },
          { id: "q7", question: "What are the 3 tiers of the standard Frontend Testing Pyramid from bottom (most numerous) to top?", options: ["CSS -> HTML -> JS", "Unit Tests -> Integration / Component Tests -> End-to-End (E2E) Tests", "Manual Tests -> Beta Tests -> Production Tests", "Database -> Server -> Client"], correctAnswer: 1 },
          { id: "q8", question: "Why is React Testing Library recommended over Enzyme for testing React components?", options: ["Enzyme is faster", "React Testing Library encourages testing accessible user behavior and DOM outputs rather than internal implementation details and component state", "Enzyme is for Angular only", "RTL compiles to WebAssembly"], correctAnswer: 1 },
          { id: "q9", question: "Which modern End-to-End (E2E) testing framework provides out-of-the-box cross-browser testing (Chromium, WebKit, Firefox), auto-waiting, and fast trace viewers?", options: ["Playwright", "Mocha", "QUnit", "Jasmine"], correctAnswer: 0 },
          { id: "q10", question: "What event in a Service Worker's lifecycle is the ideal place to clean up outdated caches from previous versions of your app?", options: ["fetch event", "activate event", "install event", "message event"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
