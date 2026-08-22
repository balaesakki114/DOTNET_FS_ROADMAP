import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./frontendHelpers";

export const FE_PHASE_3: Phase = {
  label: "Phase 3 — JavaScript Core Internals, Asynchronous Mastery & DOM APIs",
  subs: [
    {
      title: "1. V8 Engine Internals, Execution Context, Scope Chain & Memory Management",
      detail: "Master how JavaScript runs under the hood: The V8 engine pipeline (Parser, AST generation, Ignition bytecode interpreter, TurboFan JIT compiler, inline caches), Execution Contexts (Creation Phase vs Execution Phase, Variable Environment, Lexical Environment), the Scope Chain, Lexical Scoping and Closures with real-world private data encapsulation and memoization, Variable Hoisting and the Temporal Dead Zone (TDZ with let/const), Call Stack execution limits (Maximum call stack size exceeded), and Garbage Collection algorithms (Generational Mark-and-Sweep, Scavenger/Orinoco, and debugging detached DOM memory leaks).",
      tags: ["JavaScript", "V8 Engine", "Execution Context", "Closures", "Scope Chain", "Hoisting", "TDZ", "Garbage Collection", "Memory Leaks", "JIT"],
      key: ["V8 Ignition & TurboFan Pipeline", "Execution Context & Scope Chain", "Closures & Memory Encapsulation", "Mark-and-Sweep Garbage Collection"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Diagnosing a Critical Single-Page App Memory Leak in Chrome DevTools Heap Snapshot",
          "Operating an enterprise trading dashboard running 8 hours continuously: The browser tab memory climbs from 50MB to 1.8GB, eventually crashing with 'Out of Memory'. Profiling via Chrome DevTools Memory Heap Snapshot reveals 10,000 detached DOM elements and uncollected closures. Event listeners attached to 'window.addEventListener' captured references to stale component scope and were never removed on unmount. Refactoring to use 'AbortController' or explicit cleanup prevents closure retention.",
          "Analogy: Closures are like a backpack you carry with you when you leave home. Even if your childhood home (outer function) is demolished and wiped from memory, any items (variables) you packed into your backpack (retained in the closure) stay with you wherever you travel.",
          `// 1. Production Memoization Closure with WeakMap for Auto-Garbage Collection
function createSecureCache() {
  // Encapsulated private state inside closure - unreachable from outside!
  const cache = new Map();
  let hits = 0;
  let misses = 0;

  return {
    getOrCompute(key, computeFn) {
      if (cache.has(key)) {
        hits++;
        return { data: cache.get(key), fromCache: true, hits, misses };
      }
      misses++;
      const result = computeFn(key);
      cache.set(key, result);
      return { data: result, fromCache: false, hits, misses };
    },
    clear() {
      cache.clear();
    }
  };
}

// 2. Memory Leak Prevention using AbortController for Event Listeners
class RealtimeWidget {
  constructor(element) {
    this.element = element;
    this.abortController = new AbortController();
    this.init();
  }

  init() {
    const { signal } = this.abortController;

    // Passing signal allows removing ALL listeners simultaneously with 1 abort() call!
    window.addEventListener('resize', () => this.handleResize(), { signal });
    window.addEventListener('keydown', (e) => this.handleKey(e), { signal });
  }

  destroy() {
    // Instantly tears down all attached event listeners and releases closure references
    this.abortController.abort();
    this.element = null; // Prevent detached DOM node memory leak
  }

  handleResize() { /* ... */ }
  handleKey(e) { /* ... */ }
}`,
          "Pro tip: Modern browsers support passing `{ signal: abortController.signal }` to `addEventListener()`. Calling `abortController.abort()` cleanly removes all attached listeners in one call without having to maintain exact function references for `removeEventListener()`!"),
        DC("MDN Closures Deep Dive", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures", "MDN"),
        YT("JavaScript: The Hard Parts — Will Sentance", "https://www.youtube.com/watch?v=1kymw4_U9Zg", "Frontend Masters"),
        CR("V8 Engine Architecture & JIT Compiler — V8.dev", "https://v8.dev/blog", "V8 Team")
      ],
      prac: [
        EX("Build a Type-Safe Memoize Function with TTL Expiration", "https://javascript.info/closure", "JavaScript.info", "Closure Practice"),
        CH("Profile and Fix a Detached DOM Memory Leak in DevTools", "https://developer.chrome.com/docs/devtools/memory-problems", "Chrome DevTools", "Memory Profiling")
      ],
      cert: [
        CF("freeCodeCamp JavaScript Algorithms and Data Structures", "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/", "freeCodeCamp", "Certification"),
        CO("JavaScript: The Advanced Concepts — Andrei Neagoie", "https://www.udemy.com/course/advanced-javascript-concepts/", "Udemy", "Best-Selling Advanced JS")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The V8 JavaScript Engine & Execution Contexts",
          subtitle: "Call Stack, Memory Heap, Lexical Scope, and the Garbage Collector",
          content: `JavaScript is a single-threaded, garbage-collected, JIT-compiled dynamic language.\n\nThe Execution Context Lifecycle:\n1. Creation Phase:\n   - Global Object created ('window' in browser, 'global' in Node).\n   - 'this' binding established.\n   - Memory space allocated for variables and functions (Hoisting).\n   - 'var' variables initialized to 'undefined'.\n   - 'let' and 'const' variables placed in the Temporal Dead Zone (TDZ) — uninitialized until execution reaches their declaration line.\n2. Execution Phase:\n   - Code evaluated line-by-line.\n   - Assignments executed and functions invoked on the Call Stack.\n\nGarbage Collection (Mark-and-Sweep):\n- Roots: Global variables, current Call Stack local variables, active event listeners.\n- The GC periodically traverses from roots through object references. Any object unreachable from roots is marked and swept from memory.\n- Common Memory Leaks: Uncleared 'setInterval', global variables, closures capturing unused large objects, and detached DOM elements still held in JavaScript arrays.`,
          codeSnippet: `// Temporal Dead Zone (TDZ) in action:
console.log(aVar); // undefined (hoisted and initialized to undefined)
var aVar = 10;

// console.log(aLet); // ReferenceError: Cannot access 'aLet' before initialization (TDZ!)
let aLet = 20;`,
          keyTakeaways: [
            "A closure is formed whenever a function accesses variables from its outer lexical scope.",
            "'let' and 'const' are hoisted but remain in the Temporal Dead Zone (TDZ) until evaluated.",
            "Always clean up event listeners and intervals to prevent detached DOM memory leaks."
          ],
          proTip: "Beware of global variable pollution. Unintentional global variables (e.g. forgetting `const` in non-strict mode: `user = { name: 'Alex' }`) permanently anchor objects as GC roots that are never garbage collected."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is a 'Closure' in JavaScript?", options: ["A function that closes the browser tab", "A function bundled together with references to its surrounding lexical environment, allowing it to access outer variables even after the outer function has returned", "A method to terminate a while loop", "A way to close an active database connection"], correctAnswer: 1 },
          { id: "q2", question: "What is the 'Temporal Dead Zone' (TDZ)?", options: ["The time between a server request and response", "The period between variable entering scope and its actual declaration line where accessing a 'let' or 'const' throws a ReferenceError", "A zone where timers stop firing", "The time taken to run garbage collection"], correctAnswer: 1 },
          { id: "q3", question: "How does the V8 Garbage Collector determine if an object in memory should be reclaimed?", options: ["It counts how many times the object was read", "It performs reachability analysis (Mark-and-Sweep) starting from GC roots (global variables, call stack frames)", "It deletes objects older than 5 minutes", "It deletes objects larger than 10MB"], correctAnswer: 1 },
          { id: "q4", question: "What happens when you execute 'console.log(x)' before 'var x = 5;' in a function?", options: ["Throws ReferenceError", "Logs 'undefined' due to variable hoisting", "Logs 5", "Logs null"], correctAnswer: 1 },
          { id: "q5", question: "What is the primary role of 'Ignition' in the Google V8 engine?", options: ["Compiles JavaScript directly into machine code", "Parses and interprets JavaScript AST into efficient Bytecode", "Renders CSS to GPU pixels", "Manages IndexedDB storage"], correctAnswer: 1 },
          { id: "q6", question: "What causes a 'Detached DOM Tree' memory leak?", options: ["A DOM node is removed from the document tree, but a JavaScript variable or event listener closure still retains a reference to it in memory", "CSS styles are missing", "An HTML file is corrupt", "The browser window is resized"], correctAnswer: 0 },
          { id: "q7", question: "What error is thrown when recursive function calls exceed the Call Stack capacity?", options: ["OutOfMemoryException", "RangeError: Maximum call stack size exceeded", "TypeError: Stack overflow", "SyntaxError: Too many calls"], correctAnswer: 1 },
          { id: "q8", question: "What is the key advantage of passing an '{ signal }' AbortController to 'addEventListener'?", options: ["It encrypts the event", "It allows unbinding all related listeners cleanly in a single 'abort()' call without keeping individual function references", "It makes events synchronous", "It speeds up click events by 2x"], correctAnswer: 1 },
          { id: "q9", question: "In V8, what is the role of the 'TurboFan' compiler?", options: ["Blows cool air onto the CPU", "JIT-compiles frequently executed hot bytecode functions into highly optimized native machine code", "Parses JSON strings", "Formats console logs"], correctAnswer: 1 },
          { id: "q10", question: "Why does an IIFE (Immediately Invoked Function Expression) historically protect variable scope?", options: ["It prevents variables declared inside it from leaking into the global scope", "It encrypts variable values", "It makes variables immutable", "It compiles code to WebAssembly"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "2. Prototype Chain, `this` Binding Invariants, ES6+ & Modern JavaScript",
      detail: "Master the object-oriented and functional foundations of JavaScript: Prototypal inheritance mechanics (Object.prototype, __proto__ vs prototype, Object.create, prototype pollution vulnerabilities), dynamic 'this' binding rules (default binding, implicit binding, explicit binding with call/apply/bind, and lexical 'this' in arrow functions), ES6+ Class syntax, private identifiers (#privateField, #privateMethod), Symbols for well-known metaprogramming, Proxy and Reflect APIs for reactive data interception, and Iterators / Generators (function* yield).",
      tags: ["Prototypes", "this", "bind", "call", "apply", "ES6 Classes", "Private Fields", "Proxy", "Reflect", "Generators", "Symbols"],
      key: ["Prototypal Inheritance Chain", "The 4 Rules of 'this' Binding", "Proxy & Reflect Reactive Engine", "Iterators & Generator Functions"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Building a Lightweight Vue-Style Reactivity Engine using Proxy & Reflect",
          "Architecting modern state management frameworks (like Vue 3 Reactivity or MobX): Wrapping plain state objects inside JavaScript 'Proxy' traps intercept property reads (get) and writes (set). When a property is read during a UI render function, the Proxy tracks the active subscriber (dependency tracking). When mutated, Reflect.set applies the change and triggers all registered subscribers to re-render affected DOM nodes automatically.",
          "Analogy: A JavaScript Prototype is like an ancestry tree of blueprints. If you ask a house (object) for a rooftop garden (property) and it doesn't have one, it checks its parent's blueprint (prototype), all the way up to the master municipal architect (Object.prototype) before returning 'undefined'.",
          `// 1. Reactive Observer Engine using Proxy and Reflect
function reactive(target) {
  const subscribers = new Map();
  let activeEffect = null;

  function track(key) {
    if (!activeEffect) return;
    let deps = subscribers.get(key);
    if (!deps) {
      deps = new Set();
      subscribers.set(key, deps);
    }
    deps.add(activeEffect);
  }

  function trigger(key) {
    const deps = subscribers.get(key);
    if (deps) {
      deps.forEach(effect => effect());
    }
  }

  const proxy = new Proxy(target, {
    get(obj, key, receiver) {
      track(key);
      const val = Reflect.get(obj, key, receiver);
      // Recursively proxy nested objects
      return (typeof val === 'object' && val !== null) ? reactive(val) : val;
    },
    set(obj, key, value, receiver) {
      const oldVal = obj[key];
      const success = Reflect.set(obj, key, value, receiver);
      if (oldVal !== value) {
        trigger(key);
      }
      return success;
    }
  });

  return {
    state: proxy,
    watchEffect(fn) {
      activeEffect = fn;
      fn(); // Execute immediately to collect dependencies
      activeEffect = null;
    }
  };
}

// 2. Class with Private Fields (#) and Lexical Arrow Functions
class PaymentGateway {
  #apiKey; // Truly private field - inaccessible outside class!
  #balance = 0;

  constructor(apiKey) {
    this.#apiKey = apiKey;
  }

  // Lexical arrow method automatically binds 'this'
  processPayment = (amount) => {
    if (amount <= 0) throw new Error("Invalid amount");
    this.#balance += amount;
    return \`Processed \$\${amount}. Total: \$\${this.#balance}\`;
  };
}`,
          "Pro tip: Arrow functions do NOT have their own `this`, `arguments`, `super`, or `new.target` binding. They resolve `this` lexically from the enclosing scope, making them immune to losing `this` context when passed as callbacks!"),
        DC("MDN Object Prototypes & Inheritance", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain", "MDN"),
        YT("JavaScript 'this' Keyword Explained in 100 Seconds — Fireship", "https://www.youtube.com/watch?v=yo3ux3P4uXY", "Fireship"),
        CR("JavaScript.info: Prototypes, Classes & Metaprogramming", "https://javascript.info/prototypes", "JavaScript.info")
      ],
      prac: [
        EX("Build a Custom 'bind()' Polyfill from Scratch", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind", "MDN", "Polyfill Practice"),
        CH("Build a Deep Validation Proxy with Reflect", "https://javascript.info/proxy", "JavaScript.info", "Proxy Challenge")
      ],
      cert: [
        CF("freeCodeCamp Functional & OOP JavaScript", "https://www.freecodecamp.org/", "freeCodeCamp", "Certification"),
        CO("Frontend Masters: Deep JavaScript Foundations — Kyle Simpson", "https://frontendmasters.com/courses/deep-javascript-foundations-v3/", "Frontend Masters", "Masterclass")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The 4 Invariant Rules of 'this' Binding",
          subtitle: "Default, Implicit, Explicit, and New Binding Hierarchies",
          content: `In JavaScript, 'this' is not author-time bound (except in arrow functions)—it is determined entirely by HOW a function is called.\n\nThe 4 Rules of 'this' in order of precedence:\n1. 'new' Binding: When a function is invoked with 'new Fn()', 'this' points to the newly constructed object.\n2. Explicit Binding: When invoked via '.call(obj)', '.apply(obj)', or '.bind(obj)', 'this' is explicitly forced to 'obj'.\n3. Implicit Binding: When invoked with context (e.g. 'user.greet()'), 'this' points to the object preceding the dot ('user').\n4. Default Binding: Standalone invocation (e.g. 'greet()'). In strict mode ('\"use strict\";'), 'this' is 'undefined'. In non-strict mode, 'this' defaults to the global object ('window').\n\nArrow Function Exception:\nArrow functions have NO 'this' binding. They capture 'this' from the outer lexical scope at definition time and cannot be overridden by 'call', 'apply', or 'bind'.`,
          codeSnippet: `// 'this' binding examples:
const user = {
  name: 'Taylor',
  greet() { console.log(this.name); },
  arrowGreet: () => { console.log(this.name); }
};

user.greet(); // 'Taylor' (Implicit binding)
const fn = user.greet;
fn(); // undefined in strict mode (Default binding - context lost!)

const boundFn = user.greet.bind({ name: 'Alex' });
boundFn(); // 'Alex' (Explicit binding)

user.arrowGreet(); // undefined (Lexical this captured from global scope)`,
          keyTakeaways: [
            "Arrow functions resolve 'this' lexically from their enclosing scope at declaration time.",
            "ES2022 private fields ('#field') provide true hard private state enforced by the engine runtime.",
            "Proxy and Reflect enable powerful metaprogramming, data validation, and reactive state systems."
          ],
          proTip: "Never use arrow functions for object methods if the method needs to access properties via `this.prop`. Use concise method syntax (`methodName() { ... }`) instead."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the value of 'this' inside a standard function called directly as 'myFunc()' in strict mode ('use strict')?", options: ["window", "undefined", "null", "Object"], correctAnswer: 1 },
          { id: "q2", question: "How do arrow functions ('() => {}') determine the value of 'this'?", options: ["Based on the object calling the function", "Lexically from their enclosing scope at declaration time", "Always bound to the document", "They don't support 'this' and throw an error"], correctAnswer: 1 },
          { id: "q3", question: "What is the difference between 'Function.prototype.call()' and 'Function.prototype.apply()'?", options: ["call is for objects, apply is for arrays", "call accepts arguments as a comma-separated list, whereas apply accepts arguments as an array", "apply returns a new function without invoking it", "There is no difference"], correctAnswer: 1 },
          { id: "q4", question: "What does 'Function.prototype.bind(context)' return?", options: ["The result of immediately invoking the function", "A new function permanently bound to the specified 'context' object", "A Promise", "A Proxy instance"], correctAnswer: 1 },
          { id: "q5", question: "What does the '#' prefix denote on a class field (e.g. '#secret') in modern JavaScript?", options: ["It is a static property", "It is a private class field accessible only within the class body", "It is a protected field inherited by subclasses", "It is a TypeScript-only comment"], correctAnswer: 1 },
          { id: "q6", question: "Which built-in API allows intercepting fundamental object operations (like property lookup, assignment, and function invocation)?", options: ["Symbol", "Proxy", "Generator", "WebWorker"], correctAnswer: 1 },
          { id: "q7", question: "What is the root prototype object at the end of the standard JavaScript prototype chain?", options: ["Function.prototype", "Object.prototype (whose prototype is null)", "Window.prototype", "null.prototype"], correctAnswer: 1 },
          { id: "q8", question: "What is a 'Generator Function' declared with 'function*' used for?", options: ["To generate random numbers", "To produce an iterator that can pause execution using 'yield' and resume when '.next()' is called", "To compile WebAssembly", "To generate CSS animations"], correctAnswer: 1 },
          { id: "q9", question: "What happens when you use 'Object.create(proto)'?", options: ["Clones an object deeply", "Creates a new object whose prototype ([[Prototype]]) is set to 'proto'", "Creates a frozen immutable copy", "Converts JSON to an object"], correctAnswer: 1 },
          { id: "q10", question: "Why is modifying 'Object.prototype' directly considered dangerous (Prototype Pollution)?", options: ["It breaks CSS styling", "It mutates the prototype of every single object in the runtime, causing unexpected behavior and security vulnerabilities", "It crashes the CPU", "It disables Garbage Collection"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Asynchronous JavaScript, Event Loop, Promises & Web APIs",
      detail: "Master asynchronous concurrency in a single-threaded runtime: The Event Loop architecture (Call Stack, Web APIs environment, Macrotask Queue [setTimeout, setInterval, I/O, setImmediate], Microtask Queue [Promise.then/catch/finally, queueMicrotask, MutationObserver], requestAnimationFrame), Promise internals (3 states: pending, fulfilled, rejected, chaining, unhandled rejections), Promise concurrency methods (Promise.all vs Promise.allSettled vs Promise.race vs Promise.any), Async/Await syntax and transpilation, and request cancellation with AbortController and AbortSignal.",
      tags: ["Asynchronous", "Event Loop", "Promises", "Async/Await", "Microtasks", "Macrotasks", "Promise.all", "AbortController", "queueMicrotask"],
      key: ["Call Stack & Event Loop Mechanics", "Microtask vs Macrotask Queues", "Promise.all vs allSettled vs race vs any", "AbortController Request Cancellation"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Resilient Multi-API Aggregator with Promise.allSettled, Timeout Fallbacks & AbortController",
          "Building a financial portfolio dashboard querying 5 disparate banking APIs: If one banking API hangs or fails, the whole page must not crash or wait 30 seconds. Using 'Promise.allSettled()' combined with an 'AbortController.timeout(3000)' cancels slow requests after 3 seconds, returns partial portfolio data from healthy services, and flags unavailable assets gracefully with zero user-facing error dialogs.",
          "Analogy: The Event Loop is like a busy restaurant kitchen with one head chef (the Call Stack). When a dish requires 20 minutes in the oven (Web API / network fetch), the chef doesn't stand staring at the oven—they hand it to the oven timer (Web API) and cook other orders. When the timer dings, urgent plating (Microtasks) is handled first, followed by seating new guests (Macrotasks).",
          `// 1. Resilient Parallel API Fetcher with Timeout Cancellation
async function fetchPortfolioDashboard(userId) {
  // Automatically abort all network requests if they take longer than 4000ms
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  const endpoints = [
    { name: 'stocks', url: \`/api/users/\${userId}/stocks\` },
    { name: 'crypto', url: \`/api/users/\${userId}/crypto\` },
    { name: 'bonds',  url: \`/api/users/\${userId}/bonds\` }
  ];

  try {
    const promises = endpoints.map(async ({ name, url }) => {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
      const data = await res.json();
      return { name, data, status: 'success' };
    });

    // allSettled waits for all promises without short-circuiting on single error!
    const results = await Promise.allSettled(promises);
    clearTimeout(timeoutId);

    return results.map((result, idx) => {
      if (result.status === 'fulfilled') {
        return result.value;
      }
      return {
        name: endpoints[idx].name,
        error: result.reason.name === 'AbortError' ? 'Request timed out' : result.reason.message,
        status: 'failed'
      };
    });
  } catch (err) {
    console.error('Fatal aggregator error', err);
    throw err;
  }
}

// 2. Microtask vs Macrotask Event Loop Execution Order
console.log('1. Synchronous Main');

setTimeout(() => {
  console.log('4. Macrotask (setTimeout)');
}, 0);

Promise.resolve().then(() => {
  console.log('2. Microtask (Promise.then)');
});

queueMicrotask(() => {
  console.log('3. Microtask (queueMicrotask)');
});

// Output Order:
// 1. Synchronous Main
// 2. Microtask (Promise.then)
// 3. Microtask (queueMicrotask)
// 4. Macrotask (setTimeout)`,
          "Pro tip: Microtasks (Promises, `queueMicrotask`) ALWAYS execute immediately after the current synchronous script finishes and BEFORE the browser repaints or processes the next macrotask (`setTimeout`). Starving the macrotask queue with infinite microtask recursion will freeze the UI thread!"),
        DC("MDN Asynchronous JavaScript Guide", "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous", "MDN"),
        YT("What the heck is the event loop anyway? — Philip Roberts", "https://www.youtube.com/watch?v=8aGhZQkoFbQ", "JSConf"),
        CR("JavaScript.info: Promises, Async/Await & Event Loop", "https://javascript.info/async", "JavaScript.info")
      ],
      prac: [
        EX("Implement a Custom Promise Class with .then and .catch", "https://promisesaplus.com/", "Promises/A+", "Promise Polyfill"),
        CH("Build a Concurrency-Limited Async Queue Runner (max 3 concurrent jobs)", "https://github.com/sindresorhus/p-limit", "GitHub", "Async Concurrency")
      ],
      cert: [
        CF("freeCodeCamp Asynchronous JavaScript", "https://www.freecodecamp.org/", "freeCodeCamp", "Certification"),
        CO("Async JavaScript Deep Dive", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Event Loop & Microtask / Macrotask Priorities",
          subtitle: "Understanding JavaScript Concurrency and Promise Concurrency Combinators",
          content: `The Event Loop coordinates the single-threaded execution of JavaScript.\n\nExecution Priority:\n1. Synchronous Code in Call Stack runs to completion.\n2. Microtask Queue: Emptied completely before moving on! Includes:\n   - 'Promise.prototype.then() / catch() / finally()'\n   - 'queueMicrotask()'\n   - 'MutationObserver'\n3. Rendering & Paint (if 16.6ms frame tick has arrived).\n4. Next Macrotask from Macrotask Queue: One single task processed per event loop tick. Includes:\n   - 'setTimeout' / 'setInterval'\n   - DOM Events (click, keypress)\n   - Network I/O callbacks\n\nPromise Concurrency Combinators:\n- 'Promise.all([p1, p2])': Resolves when ALL resolve; rejects immediately if ANY single promise rejects (Fail-Fast).\n- 'Promise.allSettled([p1, p2])': Always waits for all promises to settle; returns an array of '{ status: \"fulfilled\" | \"rejected\", value/reason }'. Never rejects!\n- 'Promise.race([p1, p2])': Settles (resolves or rejects) as soon as the FIRST promise settles.\n- 'Promise.any([p1, p2])': Resolves as soon as the FIRST promise fulfills; rejects with 'AggregateError' only if ALL promises reject.`,
          codeSnippet: `// Modern AbortSignal.timeout
const response = await fetch('/api/data', {
  signal: AbortSignal.timeout(5000) // Native 5-second timeout in modern JS!
});`,
          keyTakeaways: [
            "Microtasks always run before macrotasks and before UI rendering cycles.",
            "Use 'Promise.allSettled()' when fetching independent services where partial data is acceptable.",
            "Use 'AbortController' or 'AbortSignal.timeout()' to cancel orphaned network requests."
          ],
          proTip: "If you need to defer heavy CPU work without freezing the UI, split tasks across event loop ticks using `await new Promise(resolve => setTimeout(resolve, 0))` or `requestIdleCallback()`."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Which queue has strict priority and is completely drained before the browser runs the next macrotask or repaints?", options: ["Macrotask Queue", "Microtask Queue (Promises, queueMicrotask)", "Animation Frame Queue", "Timer Queue"], correctAnswer: 1 },
          { id: "q2", question: "What is the difference between 'Promise.all()' and 'Promise.allSettled()'?", options: ["Promise.all is slower", "Promise.all rejects immediately if any single promise fails, whereas Promise.allSettled waits for all promises to finish regardless of outcome", "Promise.allSettled only works with Fetch", "There is no difference"], correctAnswer: 1 },
          { id: "q3", question: "What happens when 'Promise.any()' is called on an array of 3 promises and all 3 reject?", options: ["It returns null", "It rejects with an 'AggregateError' containing all rejection reasons", "It hangs indefinitely", "It resolves with undefined"], correctAnswer: 1 },
          { id: "q4", question: "Which method cancels an active 'fetch()' request in modern JavaScript?", options: ["fetch.cancel()", "Calling 'abortController.abort()' where the controller's signal was passed to fetch", "window.stop()", "delete fetch"], correctAnswer: 1 },
          { id: "q5", question: "What will be printed first: 'setTimeout(() => console.log('A'), 0)' or 'Promise.resolve().then(() => console.log('B'))'?", options: ["'A' is printed first", "'B' is printed first because Promise.then is a microtask", "They print simultaneously", "It is random"], correctAnswer: 1 },
          { id: "q6", question: "What is the return value of an 'async' function that returns the number 42?", options: ["42 (a primitive number)", "A Promise that resolves to 42", "A Generator", "An Observable"], correctAnswer: 1 },
          { id: "q7", question: "What does 'queueMicrotask(fn)' do?", options: ["Adds a task to the web worker thread", "Explicitly queues a microtask function to execute immediately after current script before next event loop turn", "Schedules a task for tomorrow", "Queues an animation frame"], correctAnswer: 1 },
          { id: "q8", question: "What happens if an asynchronous error inside a Promise is not caught with '.catch()' or 'try/catch'?", options: ["The computer shuts down", "An 'unhandledrejection' event is emitted on the window/process", "The error is silently ignored", "It retries the network call 3 times"], correctAnswer: 1 },
          { id: "q9", question: "How can you create a Promise that times out automatically after 5000ms using modern standard Web APIs?", options: ["fetch(url, { timeout: 5000 })", "fetch(url, { signal: AbortSignal.timeout(5000) })", "fetch.withTimeout(5000)", "timeout(5000, fetch)"], correctAnswer: 1 },
          { id: "q10", question: "What is the primary danger of scheduling recursive microtasks (e.g. infinite Promise.resolve().then() loop)?", options: ["Database crash", "It completely starves the Event Loop, blocking UI rendering, input handling, and macrotasks, freezing the browser tab", "Memory fragmentation only", "It restarts the web server"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. DOM Tree, Event Architecture & Modern Observer APIs",
      detail: "Master the browser document interface and asynchronous observer patterns: DOM Tree and CSSOM construction, the 3 phases of Event Propagation (Capturing Phase, Target Phase, Bubbling Phase), Event Delegation pattern for high-performance dynamic lists, CustomEvents with custom payloads, high-performance Browser Observer APIs (IntersectionObserver for lazy loading and infinite scroll, ResizeObserver for responsive element tracking, MutationObserver for DOM mutation tracking), and Web Workers for offloading CPU-intensive algorithms off the main UI thread.",
      tags: ["DOM", "CSSOM", "Event Bubbling", "Event Capturing", "Event Delegation", "IntersectionObserver", "ResizeObserver", "MutationObserver", "Web Workers"],
      key: ["Event Bubbling, Capturing & Delegation", "IntersectionObserver API", "ResizeObserver & MutationObserver", "Web Workers Multi-Threading"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: 10,000 Item Infinite Scroll with Virtualized IntersectionObserver & Background Web Worker",
          "Building a high-throughput enterprise data grid with 100,000 real-time financial log rows: Attaching individual scroll and click listeners to 100,000 table rows causes severe DOM memory bloat and frame drops. Implementing Event Delegation on the parent <table> handles clicks with a single listener. An 'IntersectionObserver' detects when the sentinel bottom row enters the viewport to trigger next-batch loading, while a dedicated Web Worker parses raw CSV streaming blobs in a background thread without dropping a single frame.",
          "Analogy: Event Delegation is like having a central mailbox at the reception desk of an apartment building. Instead of the mail carrier knocking on 500 individual apartment doors (attaching 500 event listeners), they drop all letters in the central mailbox (parent container listener), which reads the recipient apartment number (event.target) and distributes the mail.",
          `// 1. High-Performance Event Delegation on a Dynamic Parent
const tableBody = document.getElementById('log-table-body');

tableBody.addEventListener('click', (event) => {
  // Find the closest button or actionable row matching selector
  const deleteBtn = event.target.closest('.btn-delete-row');
  if (!deleteBtn) return;

  const row = deleteBtn.closest('tr');
  const rowId = row?.dataset.id;
  console.log(\`Deleting row ID: \${rowId}\`);
  row?.remove();
});

// 2. Infinite Scroll Sentinel using IntersectionObserver
const sentinel = document.getElementById('scroll-sentinel');

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      console.log('Sentinel visible -> Fetching next page of records...');
      loadMoreRecords();
    }
  });
}, {
  root: null, // Viewport
  rootMargin: '200px', // Trigger 200px BEFORE user actually hits bottom for seamless UX!
  threshold: 0.1
});

observer.observe(sentinel);

// 3. Web Worker for Background CPU Calculations (Zero Main-Thread Jank!)
// worker.js:
// self.onmessage = (e) => {
//   const result = heavyEncryptionTask(e.data);
//   self.postMessage(result);
// };

const worker = new Worker('/workers/cryptoWorker.js');
worker.postMessage({ rawData: [1, 2, 3, 4, 5] });
worker.onmessage = (e) => {
  console.log('Worker computation complete:', e.data);
};`,
          "Pro tip: Always use `event.target.closest(selector)` inside an Event Delegation handler. This ensures that even if the user clicks an inner `<span>` or `<svg>` icon inside your button, it traverses up to locate the button element reliably!"),
        DC("MDN Event Reference & Propagation", "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events", "MDN"),
        YT("Intersection Observer API in 100 Seconds — Fireship", "https://www.youtube.com/watch?v=2IbRtjez6ag", "Fireship"),
        CR("Web Workers Deep Dive — HTML5 Rocks & Web.dev", "https://web.dev/workers-overview/", "Google Web.dev")
      ],
      prac: [
        EX("Build an Image Lazy Loader with IntersectionObserver", "https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API", "MDN", "Observer Practice"),
        CH("Offload Matrix Sorting to a Dedicated Web Worker", "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API", "MDN", "Web Worker Challenge")
      ],
      cert: [
        CF("freeCodeCamp DOM & Front End Libraries", "https://www.freecodecamp.org/", "freeCodeCamp", "Certification"),
        CO("JavaScript DOM Mastery", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Event Propagation & Observer Architectures",
          subtitle: "Capturing, Target, Bubbling, and High-Performance DOM Observers",
          content: `DOM Event Propagation consists of 3 distinct phases:\n1. Capturing Phase: The event travels DOWN from 'window' -> 'document' -> '<body>' -> down to parent containers towards the target element. (Listened via 'addEventListener(type, handler, { capture: true })').\n2. Target Phase: The event reaches the actual target element that received the user interaction.\n3. Bubbling Phase: The event travels UP from the target element back through ancestors up to 'window'. (Default behavior in 'addEventListener').\n\nStopping Propagation:\n- 'e.stopPropagation()': Prevents the event from continuing to bubble up or capture further along the DOM tree.\n- 'e.stopImmediatePropagation()': Prevents bubbling AND stops any other listener functions attached to the CURRENT element from executing.\n- 'e.preventDefault()': Cancels the default browser action (e.g. form submission, link navigation) without stopping propagation.\n\nModern Observers:\n- 'IntersectionObserver': Asynchronously tracks when an element enters or leaves the visible viewport or parent scroll container.\n- 'ResizeObserver': Tracks changes to an element's border box or content box dimensions.\n- 'MutationObserver': Tracks changes to DOM nodes (attributes, child additions/removals).`,
          codeSnippet: `// Custom Event Dispatching & Listening
const event = new CustomEvent('cart:updated', {
  detail: { itemCount: 5, total: 129.99 },
  bubbles: true,
  cancelable: true
});

window.dispatchEvent(event);

window.addEventListener('cart:updated', (e) => {
  console.log('Cart updated payload:', e.detail);
});`,
          keyTakeaways: [
            "Use Event Delegation with 'event.target.closest()' to handle clicks on thousands of dynamic list items with 1 listener.",
            "Use 'IntersectionObserver' with a positive 'rootMargin' for pre-fetching infinite scroll data before users reach the bottom.",
            "Use Web Workers to offload heavy cryptographic or data-crunching tasks to prevent main-thread UI freezing."
          ],
          proTip: "Always call `observer.disconnect()` or `observer.unobserve(element)` when a component is destroyed to prevent memory leaks and unnecessary background layout monitoring."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the order of the 3 phases of standard DOM Event Propagation?", options: ["Bubbling -> Target -> Capturing", "Capturing Phase -> Target Phase -> Bubbling Phase", "Target -> Bubbling -> Capturing", "Immediate -> Delayed -> Settled"], correctAnswer: 1 },
          { id: "q2", question: "What is 'Event Delegation' in JavaScript?", options: ["Delegating tasks to a Web Worker", "Attaching a single event listener to a parent container to manage events from all current and future child elements via event bubbling", "Creating custom DOM events", "Passing functions as props"], correctAnswer: 1 },
          { id: "q3", question: "What is the difference between 'event.stopPropagation()' and 'event.stopImmediatePropagation()'?", options: ["They are identical aliases", "stopImmediatePropagation also prevents other event listeners attached to the exact same element from firing", "stopPropagation closes the browser", "stopImmediatePropagation is for WebGL only"], correctAnswer: 1 },
          { id: "q4", question: "Which Observer API is designed specifically to detect when an image or element scrolls into the visible viewport?", options: ["MutationObserver", "ResizeObserver", "IntersectionObserver", "PerformanceObserver"], correctAnswer: 2 },
          { id: "q5", question: "Why do Web Workers run on a separate background thread from the main JavaScript thread?", options: ["To prevent CPU-heavy tasks from blocking UI rendering, animations, and user interactions on the main thread", "To bypass CORS security rules", "To access the DOM directly", "To make CSS animations faster"], correctAnswer: 0 },
          { id: "q6", question: "Can a Web Worker directly manipulate the DOM tree (e.g. 'document.getElementById')?", options: ["Yes, without restrictions", "No, Web Workers do not have access to 'window', 'document', or DOM elements; they communicate with the main thread via 'postMessage()'", "Only in Chrome", "Only with special permissions"], correctAnswer: 1 },
          { id: "q7", question: "Which method finds the nearest ancestor matching a CSS selector starting from the current element?", options: ["element.parentElement()", "element.closest(selector)", "element.findAncestor()", "element.matches()"], correctAnswer: 1 },
          { id: "q8", question: "What does 'event.preventDefault()' do?", options: ["Stops event bubbling", "Prevents the default browser action associated with the event (e.g., following a link or submitting a form)", "Deletes the target element", "Disables JavaScript"], correctAnswer: 1 },
          { id: "q9", question: "Which Observer API detects changes to an element's attributes, text content, or added/removed child nodes?", options: ["IntersectionObserver", "MutationObserver", "ResizeObserver", "DOMObserver"], correctAnswer: 1 },
          { id: "q10", question: "What does setting 'rootMargin: '200px'' on an IntersectionObserver do?", options: ["Adds 200px margin to the page layout", "Expands the intersection bounding box by 200px, triggering the callback 200px before the element physically enters the screen", "Limits scroll distance to 200px", "Shrinks the viewport"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
