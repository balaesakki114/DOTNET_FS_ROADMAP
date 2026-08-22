import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./frontendHelpers";

export const FE_PHASE_5: Phase = {
  label: "Phase 5 — Angular Enterprise Architecture & Modern Features (v17+)",
  subs: [
    {
      title: "1. Angular Core Architecture, Standalone Components & Built-in Control Flow",
      detail: "Master modern Angular enterprise architecture (v17+ / v18+ / v19+): Standalone Components (NgModule-free architecture with imports arrays), Modern Built-in Control Flow syntax (@if / @else, @for (item of list; track item.id), @empty fallback blocks, @switch / @case), Deferrable Views (@defer (on viewport | on interaction | on timer) with @placeholder, @loading, @error blocks for automated bundle code-splitting), Property/Event/Two-way binding ([(ngModel)]), Template Reference Variables (#myRef), Content Projection (<ng-content select='...'>), and ViewChild / ContentChild signal queries.",
      tags: ["Angular", "Standalone Components", "Control Flow", "@if", "@for track", "@defer", "Deferrable Views", "Content Projection", "ViewChild", "Angular 17+"],
      key: ["Standalone Component Architecture", "Modern Built-in Control Flow (@if, @for)", "@defer Deferrable Views & Triggers", "Content Projection with <ng-content>"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Enterprise High-Performance Analytics Dashboard with @defer and Standalone Components",
          "Building an enterprise financial dashboard with 20 heavy charting widgets: Previously, importing all chart components upfront inflated the initial bundle to 3.5MB. Refactoring to Angular Standalone Components combined with '@defer (on viewport)' automatically code-splits heavy D3/Canvas charting bundles. The browser only downloads and hydrates charting JavaScript when the user actually scrolls the widget into view, dropping initial bundle size by 70% and achieving 98 Lighthouse performance score.",
          "Analogy: Legacy NgModule was like an entire cargo shipping container where you had to register and declare every single bolt and wrench inside a central packing manifest before anything could move. Standalone Components with modern `@if` and `@defer` are like autonomous drone deliveries—each component declares its exact needs directly, and code is delivered dynamically only when needed.",
          `// Modern Angular Standalone Component with Built-in Control Flow & Deferrable Views
import { Component, signal, viewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HeavyAnalyticsChartComponent } from './heavy-chart.component';

interface Project {
  id: string;
  name: string;
  budget: number;
  status: 'active' | 'completed' | 'on-hold';
}

@Component({
  selector: 'app-project-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, HeavyAnalyticsChartComponent],
  template: \`
    <div class="dashboard-header">
      <h2>Enterprise Project Portfolio</h2>
      <input type="text" [(ngModel)]="searchQuery" placeholder="Filter projects..." />
    </div>

    <!-- Modern Built-in @if / @else Control Flow (Zero *ngIf directives!) -->
    @if (isLoading()) {
      <div class="skeleton-loader">Loading projects...</div>
    } @else {
      <!-- Modern Built-in @for with MANDATORY 'track' expression -->
      <div class="project-grid">
        @for (project of filteredProjects(); track project.id) {
          <div class="project-card" [class.active]="project.status === 'active'">
            <h3>{{ project.name }}</h3>
            <p>Budget: {{ project.budget | currency }}</p>
            <span class="badge">{{ project.status }}</span>
          </div>
        } @empty {
          <div class="empty-state">No matching projects found.</div>
        }
      </div>
    }

    <!-- @defer: Automatic Bundle Code-Splitting on Viewport Scroll! -->
    @defer (on viewport; prefetch on idle) {
      <app-heavy-analytics-chart [data]="projects()" />
    } @placeholder (minimum 500ms) {
      <div class="chart-placeholder">Scroll down to view heavy analytics chart...</div>
    } @loading {
      <div class="spinner">Downloading chart engine bundle...</div>
    } @error {
      <div class="error">Failed to load chart bundle.</div>
    }
  \`,
  styles: [\`
    .project-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; }
    .project-card { padding: 1.5rem; border-radius: 8px; border: 1px solid #e2e8f0; }
  \`]
})
export class ProjectDashboardComponent {
  searchQuery = '';
  isLoading = signal(false);
  projects = signal<Project[]>([
    { id: 'p1', name: 'Cloud Migration', budget: 150000, status: 'active' },
    { id: 'p2', name: 'Zero-Trust Auth', budget: 85000, status: 'completed' },
  ]);

  filteredProjects() {
    return this.projects().filter(p =>
      p.name.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  }
}`,
          "Pro tip: In Angular's modern `@for` control flow, the `track` expression is MANDATORY (e.g. `track item.id`). Unlike legacy `*ngFor` where `trackBy` was optional, modern Angular enforces tracking by default to guarantee maximum DOM recycling and performance!"),
        DC("Angular Official Documentation (v17/18/19)", "https://angular.dev", "Angular.dev"),
        YT("Angular 17+ Full Course — Proactive Developer / Fireship", "https://www.youtube.com/watch?v=k5E2AVpwsko", "Fireship / Angular"),
        CR("Angular Control Flow & Deferrable Views Guide", "https://angular.dev/guide/defer", "Angular.dev")
      ],
      prac: [
        SB("Modern Angular Standalone Sandbox", "https://stackblitz.com/fork/angular-standalone", "StackBlitz", "Angular Sandbox"),
        EX("Convert a Legacy NgModule App to Standalone with Control Flow", "https://angular.dev/reference/migrations/standalone", "Angular Docs", "Migration Practice")
      ],
      cert: [
        CO("Angular — The Complete Guide (Maximilian Schwarzmüller)", "https://www.udemy.com/course/the-complete-guide-to-angular-2/", "Udemy", "Best-Selling Angular"),
        CF("Google Developer Certified: Angular Specialist", "https://developers.google.com/", "Google", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Modern Angular Standalone & Deferrable Views",
          subtitle: "Moving Beyond NgModules with Built-in Control Flow and @defer",
          content: `Angular has undergone a complete renaissance starting in v17 with Standalone Components and Built-in Control Flow.\n\nKey Innovations:\n1. Standalone Components:\n   - 'standalone: true' is the modern standard.\n   - Eliminates bloated NgModules.\n   - Components directly import their dependencies via 'imports: [CommonModule, ReactiveFormsModule, ChildComponent]'.\n2. Built-in Control Flow:\n   - Replaces structural directives (*ngIf, *ngFor, *ngSwitch) with native compiler syntax (@if, @for, @switch).\n   - Up to 90% faster template execution with smaller bundle footprint.\n   - Built-in '@empty' block for zero-item collections.\n3. Deferrable Views (@defer):\n   - Declarative bundle code-splitting.\n   - Triggers: 'on viewport' (IntersectionObserver), 'on idle' (requestIdleCallback), 'on interaction' (click/focus), 'on hover', 'on timer(5s)', or custom 'when condition'.\n   - Pairs with '@placeholder', '@loading', and '@error' blocks.`,
          codeSnippet: `// Multi-slot Content Projection in Angular:
@Component({
  selector: 'app-card',
  standalone: true,
  template: \`
    <div class="card">
      <header><ng-content select="[card-header]" /></header>
      <main><ng-content /></main>
      <footer><ng-content select="[card-footer]" /></footer>
    </div>
  \`
})
export class CardComponent {}`,
          keyTakeaways: [
            "Standalone components eliminate NgModules and make Angular component-centric.",
            "Modern '@for' requires an explicit 'track' expression for optimal DOM reuse.",
            "Use '@defer' to defer loading heavy components until they enter the viewport."
          ],
          proTip: "Use `prefetch on idle` inside `@defer` (e.g. `@defer (on interaction; prefetch on idle)`) so the browser downloads the chunk in the background during idle CPU time before the user clicks it!"
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary benefit of Standalone Components in modern Angular (v17+)?", options: ["They only work in Node.js", "They eliminate the need for NgModules, allowing components to directly import their dependencies and participate in direct tree-shaking", "They disable TypeScript", "They replace HTML with JSX"], correctAnswer: 1 },
          { id: "q2", question: "Why is the 'track' expression mandatory in Angular's modern '@for' control flow syntax?", options: ["It is required by the CSS engine", "It tells Angular how to uniquely identify items to minimize DOM destructions and optimize element reordering during state changes", "To track analytics in Google Analytics", "To enable WebSockets"], correctAnswer: 1 },
          { id: "q3", question: "What does '@defer (on viewport)' do in an Angular template?", options: ["Hides the element with display: none", "Automatically code-splits the enclosed component bundle and defers downloading and rendering it until it enters the browser viewport", "Changes the page title", "Reloads the page"], correctAnswer: 1 },
          { id: "q4", question: "Which block in '@defer' is rendered while the asynchronous component bundle chunk is actively downloading over the network?", options: ["@placeholder", "@loading", "@error", "@empty"], correctAnswer: 1 },
          { id: "q5", question: "How do you project multiple distinct sections of user content into an Angular component?", options: ["Using multiple <slot> tags", "Using Multi-Slot Content Projection with '<ng-content select=\"[slot-name]\">'", "Using iframe windows", "Passing HTML as string props"], correctAnswer: 1 },
          { id: "q6", question: "What is the correct syntax for two-way data binding in Angular?", options: ["{{ (ngModel) }}", "[(ngModel)]", "[ngModel]", "(ngModel)"], correctAnswer: 1 },
          { id: "q7", question: "What is the purpose of the '@empty' block inside an '@for' loop?", options: ["To delete the array", "To render a fallback template when the iterated collection is empty or null", "To clear the database", "To throw an exception"], correctAnswer: 1 },
          { id: "q8", question: "How do you obtain a reference to a DOM element or child component inside a modern Angular component class?", options: ["document.querySelector()", "Using the 'viewChild()' signal query or '@ViewChild()' decorator", "window.findElement()", "Angular.getRef()"], correctAnswer: 1 },
          { id: "q9", question: "What does the '@placeholder (minimum 500ms)' modifier do in '@defer'?", options: ["Limits download speed", "Guarantees the placeholder remains visible for at least 500ms to prevent rapid, jarring UI flickering on fast networks", "Delays user clicks", "Times out the API"], correctAnswer: 1 },
          { id: "q10", question: "Which property in the '@Component' decorator declares that the component does not require an NgModule?", options: ["modular: false", "standalone: true", "ngModule: false", "isolated: true"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Reactivity: Angular Signals & RxJS Observables Integration",
      detail: "Master modern reactive programming in Angular: Angular Signals primitive (signal(val), computed(() => ...), effect(() => ...), signal inputs with input() and input.required(), model() for two-way signal binding), RxJS Observables vs Promises vs Signals, essential RxJS operators (map, filter, switchMap, mergeMap, concatMap, debounceTime, distinctUntilChanged, catchError, takeUntilDestroyed), and seamless interoperability using '@angular/core/rxjs-interop' ('toSignal()' and 'toObservable()').",
      tags: ["Signals", "RxJS", "Observables", "computed", "effect", "switchMap", "debounceTime", "toSignal", "toObservable", "takeUntilDestroyed"],
      key: ["Angular Signals (signal, computed, effect)", "Signal Inputs & model() API", "Essential RxJS Operators (switchMap, debounceTime)", "toSignal() & toObservable() Interop"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Real-Time Typeahead Search with Signals, switchMap & toSignal() Interop",
          "Building a high-frequency autocomplete search box querying a backend search microservice: Users type rapidly. We need debouncing (300ms), ignoring duplicate terms (distinctUntilChanged), canceling stale in-flight HTTP requests when new keystrokes arrive (switchMap), and converting the reactive stream into a clean Angular Signal ('toSignal()') for fine-grained template binding without manually managing async pipe subscriptions or memory leaks.",
          "Analogy: A Signal is like a live value cell in a spreadsheet (e.g. Cell C1 = Cell A1 + Cell B1). Whenever A1 changes, C1 (computed signal) updates synchronously and notifies only the exact UI text node that depends on it. RxJS is like an assembly line conveyor belt of events over time (clicks, keystrokes, WebSocket packets) that you can filter, throttle, and transform.",
          `// Modern Angular Reactivity: Signals + RxJS Interop
import { Component, signal, computed, effect, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, switchMap, catchError, of } from 'rxjs';

interface SearchResult {
  id: string;
  title: string;
}

@Component({
  selector: 'app-search-typeahead',
  standalone: true,
  template: \`
    <div class="search-box">
      <input 
        type="text" 
        [value]="query()" 
        (input)="onSearchInput($event)" 
        placeholder="Search documentation..." 
      />
      
      <p class="stats">Query length: {{ queryLength() }} characters</p>

      @if (results()) {
        <ul>
          @for (item of results()!; track item.id) {
            <li>{{ item.title }}</li>
          }
        </ul>
      }
    </div>
  \`
})
export class SearchTypeaheadComponent {
  private http = inject(HttpClient);

  // 1. Writable Signal
  query = signal<string>('');

  // 2. Computed Signal (Synchronous derived state - cached automatically!)
  queryLength = computed(() => this.query().length);

  // 3. Bridging Signal to RxJS Observable -> Operators -> Bridging back to Signal!
  results = toSignal(
    toObservable(this.query).pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(term => {
        if (!term.trim()) return of([]);
        return this.http.get<SearchResult[]>(\`/api/search?q=\${term}\`).pipe(
          catchError(() => of([])) // Resilient error handling
        );
      })
    ),
    { initialValue: [] }
  );

  constructor() {
    // 4. Signal Effect (For logging, analytics, or external side effects)
    effect(() => {
      console.log(\`Active search query changed to: "\${this.query()}"\`);
    });
  }

  onSearchInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.query.set(input.value);
  }
}`,
          "Pro tip: Use Signals (`signal()`, `computed()`) for synchronous UI state and fine-grained template bindings. Use RxJS (`Observable`, `switchMap`, `debounceTime`) for asynchronous event streams, WebSocket feeds, and complex timing orchestration!"),
        DC("Angular Signals Guide — Angular.dev", "https://angular.dev/guide/signals", "Angular.dev"),
        YT("Angular Signals in 100 Seconds — Fireship", "https://www.youtube.com/watch?v=4fO45K2bW78", "Fireship"),
        CR("RxJS Operator Decision Tree & Reference", "https://rxjs.dev/operator-decision-tree", "RxJS Official")
      ],
      prac: [
        EX("Build a Reactive Cart Total with Computed Signals", "https://angular.dev/guide/signals#computed-signals", "Angular.dev", "Signals Practice"),
        CH("Implement an Auto-Refresh Dashboard with RxJS switchMap & interval", "https://rxjs.dev/", "RxJS", "RxJS Challenge")
      ],
      cert: [
        CO("RxJS and Angular Reactive Programming Masterclass", "https://www.udemy.com/", "Udemy", "Course"),
        CF("Angular Enterprise Signals Certification", "https://angular.dev/", "Angular", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Angular Signals Reactivity Engine",
          subtitle: "Writable Signals, Computed Signals, Dynamic Dependency Tracking, and RxJS Interop",
          content: `Angular Signals introduce fine-grained reactivity to the framework, eliminating the overhead of full-component Zone.js dirty checking.\n\nSignal Primitives:\n1. 'signal(initialValue)': Writable reactive value container. Mutated via '.set(newVal)' or '.update(prev => prev + 1)'.\n2. 'computed(() => fn())': Read-only derived signal. Automatically tracks any signals read during its evaluation and re-evaluates lazily with memoization.\n3. 'effect(() => fn())': Side-effect runner that executes whenever its tracked signals change. Ideal for localStorage sync, charting updates, or analytics tracking.\n\nRxJS Interoperability ('@angular/core/rxjs-interop'):\n- 'toSignal(obs$, { initialValue })': Subscribes to an RxJS Observable and exposes its emitted values as an Angular Signal. Automatically unsubscribes when the component destroys!\n- 'toObservable(mySignal)': Converts signal value changes into an RxJS Observable stream for complex piping (debounceTime, switchMap).`,
          codeSnippet: `// Modern Signal Inputs in Angular v17.1+:
@Component({...})
export class UserAvatarComponent {
  // Read-only signal input from parent template!
  userId = input.required<string>();
  size = input<'sm' | 'md' | 'lg'>('md'); // With default value
}`,
          keyTakeaways: [
            "Signals provide synchronous, glitch-free, fine-grained reactivity.",
            "Computed signals are memoized and only recalculate when their dependencies change.",
            "Use 'toSignal()' to consume RxJS Observables in templates without manual unsubscribe handling."
          ],
          proTip: "Never mutate signals directly inside an `effect()` unless explicitly passing `{ allowSignalWrites: true }`. Effects are intended for passive side-effects (logging, DOM sync), not state derivation—use `computed()` for state derivation!"
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is an Angular Signal?", options: ["An audio file player", "A reactive value wrapper that notifies interested consumers when its value changes and provides fine-grained dependency tracking", "A CSS animation keyframe", "A database index"], correctAnswer: 1 },
          { id: "q2", question: "How do you derive a computed, read-only signal from existing signals in Angular?", options: ["using 'derived()'", "using 'computed(() => ...)'", "using 'signal.map()'", "using 'watchEffect()'"], correctAnswer: 1 },
          { id: "q3", question: "What does the RxJS operator 'switchMap' do when a new value is emitted by the source observable?", options: ["Buffers all values in an array", "Cancels any currently pending in-flight inner observable (e.g. HTTP request) and switches to the new inner observable", "Throws an error", "Pauses the execution for 5 seconds"], correctAnswer: 1 },
          { id: "q4", question: "What is the function of 'toSignal(observable$)' from '@angular/core/rxjs-interop'?", options: ["Converts JavaScript into C#", "Subscribes to an RxJS Observable and exposes it as an Angular Signal, handling automatic unsubscription upon component destruction", "Encrypts the stream", "Creates an HTTP server"], correctAnswer: 1 },
          { id: "q5", question: "What is the difference between 'signal.set(val)' and 'signal.update(fn)'?", options: ["set is asynchronous, update is synchronous", "set assigns a new replacement value directly, whereas update computes the new value based on the previous value ('prev => prev + 1')", "update is only for arrays", "There is no difference"], correctAnswer: 1 },
          { id: "q6", question: "What is modern Angular's 'input.required<T>()' used for?", options: ["Form input validation only", "Declaring a mandatory signal-based component input property that must be passed by the parent component", "Requiring a password", "Setting HTTP headers"], correctAnswer: 1 },
          { id: "q7", question: "Why is 'debounceTime(300)' commonly used in search input streams?", options: ["To speed up network requests", "To delay emission until 300ms of user typing silence has elapsed, preventing spamming the backend server on every keystroke", "To cache the response for 300 minutes", "To encrypt the search query"], correctAnswer: 1 },
          { id: "q8", question: "What does 'takeUntilDestroyed()' do in RxJS pipelines within Angular components?", options: ["Destroys the component immediately", "Automatically completes and unsubscribes the observable when the current component or injection context is destroyed, preventing memory leaks", "Cancels all HTTP requests globally", "Reloads the page"], correctAnswer: 1 },
          { id: "q9", question: "Are Angular 'computed()' signals evaluated eagerly or lazily?", options: ["Eagerly on every clock cycle", "Lazily: evaluated only when read and memoized until one of their dependent signals changes", "Only evaluated on server restart", "Synchronously on mouse clicks only"], correctAnswer: 1 },
          { id: "q10", question: "What is the primary role of an 'effect(() => ...)' in Angular Signals?", options: ["To calculate template HTML", "To perform side-effects (like logging, manual DOM manipulation, or syncing with third-party charting libraries) when signals change", "To replace SQL queries", "To declare routes"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Hierarchical Dependency Injection & Services Architecture",
      detail: "Master enterprise-scale Dependency Injection (DI) in Angular: The Hierarchical Injector Tree (Root Injector, Platform Injector, Environment Injector, Element/Component Injector), Modern functional 'inject()' function vs constructor injection, '@Injectable({ providedIn: 'root' })', Multi-Providers ('multi: true'), InjectionToken<T> for interface and configuration abstraction, Resolution Modifiers (@Optional(), @Self(), @SkipSelf(), @Host()), and scoping services to specific component subtrees for isolated state encapsulation.",
      tags: ["Dependency Injection", "DI", "Hierarchical Injector", "inject()", "providedIn", "InjectionToken", "Multi-Providers", "Resolution Modifiers"],
      key: ["Hierarchical Injector Tree", "Modern inject() Function", "InjectionToken & Multi-Providers", "Resolution Modifiers (@Self, @SkipSelf, @Optional)"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Multi-Tenant Plugin Architecture with InjectionToken & Multi-Providers",
          "Building an enterprise SaaS portal with pluggable telemetry and payment adapters: Different enterprise customers configure different payment processors (Stripe vs Adyen). Defining an 'InjectionToken<PaymentGateway[]>(\"PAYMENT_PROVIDERS\")' configured with '{ multi: true }' allows multiple independent feature modules to inject their payment handlers into a single unified checkout orchestrator service with zero tight coupling.",
          "Analogy: Angular's Hierarchical Injector is like a corporate hierarchy. If an employee (child component) needs a laptop (service), they first ask their immediate department manager (Element Injector). If the department doesn't have one, the request escalates up to the regional office (Environment Injector), and finally to global headquarters (Root Injector). If nowhere in the company has it, an error is thrown (NullInjectorError), unless marked 'optional'!",
          `// Modern Angular Functional Dependency Injection with InjectionToken & Multi-Providers
import { Injectable, InjectionToken, inject, Component } from '@angular/core';

// 1. Define Typed Configuration Injection Token
export interface AppConfig {
  apiBaseUrl: string;
  enableAnalytics: boolean;
}

export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG', {
  providedIn: 'root',
  factory: () => ({
    apiBaseUrl: 'https://api.enterprise.com/v1',
    enableAnalytics: true,
  })
});

// 2. Multi-Provider Token for Pluggable Health Checks
export interface HealthCheckPlugin {
  checkHealth(): Promise<boolean>;
}

export const HEALTH_PLUGINS = new InjectionToken<HealthCheckPlugin[]>('HEALTH_PLUGINS');

// 3. Enterprise Core Service using Modern inject() Function
@Injectable({ providedIn: 'root' })
export class HealthMonitorService {
  private config = inject(APP_CONFIG);
  // Inject all registered multi-provider plugins (or null if none registered)
  private plugins = inject(HEALTH_PLUGINS, { optional: true }) ?? [];

  async runDiagnostics() {
    console.log(\`Monitoring health for: \${this.config.apiBaseUrl}\`);
    const results = await Promise.all(this.plugins.map(p => p.checkHealth()));
    return results.every(r => r === true);
  }
}

// 4. Component-Scoped Service Provider (Isolated Subtree State)
@Injectable() // Scoped strictly to WizardComponent and its children!
export class CheckoutWizardState {
  currentStep = 1;
  customerData = {};
}

@Component({
  selector: 'app-checkout-wizard',
  standalone: true,
  providers: [CheckoutWizardState], // Creates dedicated Element Injector instance!
  template: \`<div class="wizard"><ng-content /></div>\`
})
export class CheckoutWizardComponent {
  // Injects the instance created by this component's element injector
  public wizardState = inject(CheckoutWizardState);
}`,
          "Pro tip: Prefer the modern `inject(MyService)` function over constructor parameter injection (`constructor(private myService: MyService)`). `inject()` is type-safe, works seamlessly in factory functions and functional guards, and avoids verbose `super()` constructor boilerplate in inherited classes!"),
        DC("Angular Dependency Injection in Depth", "https://angular.dev/guide/di", "Angular.dev"),
        YT("Angular Dependency Injection Deep Dive — Decoded Frontend", "https://www.youtube.com/watch?v=2e6i44_uGqU", "Decoded Frontend"),
        CR("Angular Hierarchical Injectors & Resolution Rules", "https://angular.dev/guide/di/hierarchical-dependency-injection", "Angular.dev")
      ],
      prac: [
        EX("Create a Pluggable Logger Service with InjectionToken & Multi-Providers", "https://angular.dev/guide/di/injection-token", "Angular.dev", "DI Practice"),
        CH("Build a Component-Scoped Form State Engine with @Self() & @SkipSelf()", "https://angular.dev/guide/di/hierarchical-dependency-injection", "Angular Docs", "DI Challenge")
      ],
      cert: [
        CO("Angular Architecture & Best Practices", "https://www.udemy.com/", "Udemy", "Course"),
        CF("Angular Certified Enterprise Architect", "https://angular.dev/", "Angular", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Hierarchical Injector Tree & Resolution Modifiers",
          subtitle: "Root, Environment, and Element Injectors and the inject() Function",
          content: `Angular features one of the most sophisticated Dependency Injection (DI) systems in web development.\n\nThe Hierarchical Injector Stages:\n1. Element Injector: Created for each DOM component/directive that declares 'providers: [...]'. Instances are isolated to that component subtree.\n2. Environment Injector: Configured via 'provideHttpClient()', 'provideRouter()' in 'bootstrapApplication()'.\n3. Root Injector: Created by '@Injectable({ providedIn: \"root\" })'. Shared as a singleton across the entire application.\n4. NullInjector: The top of the tree. Throws 'NullInjectorError: No provider for X' if not found.\n\nResolution Modifiers:\n- '@Optional()' or 'inject(Token, { optional: true })': Returns 'null' instead of throwing an error if token is not found.\n- '@Self()' or 'inject(Token, { self: true })': Looks ONLY in the current element injector.\n- '@SkipSelf()' or 'inject(Token, { skipSelf: true })': Starts searching in the parent injector, bypassing the current element.\n- '@Host()': Searches up to the host component template boundary.`,
          codeSnippet: `// Functional Route Guard using inject():
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  return authService.isAuthenticated() ? true : router.createUrlTree(['/login']);
};`,
          keyTakeaways: [
            "Use '@Injectable({ providedIn: \"root\" })' by default for application-wide singletons.",
            "Use modern 'inject()' for clean, constructor-free dependency injection.",
            "Use component 'providers: [...]' when child subtrees require private, isolated service instances."
          ],
          proTip: "Services provided in `root` are tree-shakable: if no component imports or injects the service, the build compiler removes it entirely from the final production bundle!"
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the benefit of '@Injectable({ providedIn: 'root' })' in Angular?", options: ["It makes the service run on Node.js", "It registers the service as an application-wide singleton that is automatically tree-shakable if never used", "It makes all methods public", "It disables TypeScript type checking"], correctAnswer: 1 },
          { id: "q2", question: "What does the modern functional 'inject(MyService)' function replace in Angular?", options: ["HTML template binding", "Constructor parameter dependency injection ('constructor(private s: MyService)')", "CSS styling rules", "The npm package manager"], correctAnswer: 1 },
          { id: "q3", question: "What happens when a service is registered in a component's 'providers: [MyService]' array?", options: ["A global singleton is created", "A new, private instance of MyService is created for that component and shared only among its child element subtree", "The service is deleted", "It throws an error"], correctAnswer: 1 },
          { id: "q4", question: "What error is thrown when Angular traverses to the top of the injector tree and cannot find a provider for an injected token?", options: ["NullInjectorError", "ReferenceError: Token not defined", "DependencyCrashException", "HTTP 404"], correctAnswer: 0 },
          { id: "q5", question: "How do you allow multiple distinct providers to contribute values to the same InjectionToken array?", options: ["Using '{ multi: true }' on each provider definition", "Using an array loop", "Using Object.assign()", "Using class inheritance"], correctAnswer: 0 },
          { id: "q6", question: "What does the resolution modifier 'inject(Token, { optional: true })' do if no provider exists?", options: ["Throws a compile error", "Returns 'null' instead of throwing a NullInjectorError", "Creates an empty class", "Reloads the page"], correctAnswer: 1 },
          { id: "q7", question: "What does '{ skipSelf: true }' specify during dependency resolution?", options: ["Skips the current element injector and starts searching in the parent injector", "Skips all services", "Disables the component", "Skips validation"], correctAnswer: 0 },
          { id: "q8", question: "Why can't TypeScript Interfaces be used directly as Dependency Injection tokens in Angular?", options: ["Interfaces are too slow", "Interfaces are erased during TypeScript compilation into JavaScript and do not exist at runtime; use 'InjectionToken<T>' instead", "Angular doesn't support TypeScript", "Interfaces are private"], correctAnswer: 1 },
          { id: "q9", question: "Can the modern 'inject()' function be used inside functional route guards and HTTP interceptors?", options: ["No, only in class constructors", "Yes, 'inject()' can be used anywhere within an active injection context, including functional guards and interceptors", "Only in development mode", "Only in NgModules"], correctAnswer: 1 },
          { id: "q10", question: "What is the 'Platform Injector' responsible for in Angular?", options: ["Managing database connections", "Providing singletons shared across multiple Angular applications running on the same page (e.g. DomSanitizer, Zone.js)", "Compiling SCSS", "Operating system drivers"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. Change Detection (OnPush & Zoneless), Routing & Reactive Forms Architecture",
      detail: "Master enterprise performance, navigation, and form systems in Angular: Change Detection internals (Zone.js monkey-patching vs ChangeDetectionStrategy.OnPush, manual triggering with ChangeDetectorRef.markForCheck(), and modern Zoneless Angular enabled by Signals via 'provideExperimentalZonelessChangeDetection()'), Modern Functional Routing (Router lazy-loading with loadComponent/loadChildren, functional route guards with canActivate, canDeactivate, resolve data resolvers), Enterprise Reactive Forms (FormGroup, FormControl, FormArray, FormBuilder, custom synchronous and asynchronous validators, valueChanges stream), and Functional HTTP Interceptors (HttpInterceptorFn for JWT token attachment, retry logic, and global error handling).",
      tags: ["Change Detection", "OnPush", "Zoneless", "Zone.js", "Reactive Forms", "FormGroup", "Functional Guards", "HttpInterceptorFn", "Routing"],
      key: ["ChangeDetectionStrategy.OnPush", "Zoneless Angular (Signals-Powered)", "Reactive Forms & Async Validators", "Functional HTTP Interceptors (HttpInterceptorFn)"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: High-Throughput Fintech Trading Grid with OnPush / Zoneless & JWT Auth Interceptor",
          "Building an institutional currency exchange terminal receiving 2,000 tick updates per second: Default Angular Zone.js change detection checks all 500 component trees on every tick, causing 100% CPU lockup. Setting 'changeDetection: ChangeDetectionStrategy.OnPush' (or Zoneless with Signals) ensures only the exact row component whose inputs or signals mutate gets evaluated. All outgoing API trades automatically pass through a functional 'HttpInterceptorFn' that attaches bearer JWT tokens and handles 401 token refresh.",
          "Analogy: Default Zone.js Change Detection is like a security guard walking through every single office room on all 50 floors of a skyscraper every time any door opens anywhere. OnPush / Zoneless Change Detection is like smart motion sensors in each individual room—only the room where movement actually occurred turns on its lights!",
          `// Modern Functional HTTP Interceptor & Reactive Form with Custom Async Validator
import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { catchError, throwError, Observable, of, delay, map } from 'rxjs';

// 1. Functional HTTP Interceptor (JWT + Global Error Handling)
export const authAndErrorInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const router = inject(Router);
  const token = localStorage.getItem('access_token');

  // Clone request to attach Authorization Header
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: \`Bearer \${token}\` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        console.warn('Session expired. Redirecting to login...');
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};

// 2. Custom Async Validator (e.g. Check Username Availability against Backend)
export function uniqueUsernameValidator(apiService: { checkUsername: (u: string) => Observable<boolean> }) {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (!control.value) return of(null);
    return apiService.checkUsername(control.value).pipe(
      map(isTaken => (isTaken ? { usernameTaken: true } : null)),
      catchError(() => of(null))
    );
  };
}`,
          "Pro tip: Always use `changeDetection: ChangeDetectionStrategy.OnPush` on ALL your components by default! It cuts unnecessary change detection cycles across your app by over 90% and makes your application naturally ready for Zoneless Angular!"),
        DC("Angular Change Detection & Zoneless Guide", "https://angular.dev/guide/signals/zoneless", "Angular.dev"),
        YT("Angular Zoneless & OnPush Explained — Decoded Frontend", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "Decoded Frontend"),
        CR("Angular Reactive Forms Deep Dive", "https://angular.dev/guide/forms/reactive-forms", "Angular.dev")
      ],
      prac: [
        EX("Build a Multi-Step Reactive Form with Custom Async Validators", "https://angular.dev/guide/forms/reactive-forms", "Angular.dev", "Forms Practice"),
        CH("Configure a Zoneless Angular Application with provideExperimentalZonelessChangeDetection", "https://angular.dev/guide/signals/zoneless", "Angular.dev", "Zoneless Challenge")
      ],
      cert: [
        CO("Angular Forms & Architecture Masterclass", "https://www.udemy.com/", "Udemy", "Course"),
        CF("Angular Certified Developer", "https://angular.dev/", "Angular", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Change Detection Strategies & Modern Zoneless Angular",
          subtitle: "Zone.js vs OnPush vs Zoneless Signals and Reactive Form Architecture",
          content: `Change Detection is the process by which Angular synchronizes component data with the browser DOM.\n\nChange Detection Modes:\n1. Default Change Detection (Zone.js):\n   - Zone.js monkey-patches all browser async APIs (setTimeout, addEventListener, Promise, fetch).\n   - Whenever ANY async event completes, Angular triggers a top-down dirty-check of the ENTIRE component tree from root to leaves.\n2. OnPush Change Detection ('ChangeDetectionStrategy.OnPush'):\n   - Angular skips checking the component and its subtree UNLESS:\n     a) An '@Input()' reference changes (immutable identity check).\n     b) An event originated from inside the component template.\n     c) An async pipe receives a new emission.\n     d) Manually requested via 'ChangeDetectorRef.markForCheck()'.\n     e) A signal read in the template notifies of a change.\n3. Zoneless Angular (Angular v18+ / v19+):\n   - Completely removes Zone.js from the application bundle (-30KB bundle size!).\n   - Enabled via 'provideExperimentalZonelessChangeDetection()' in app config.\n   - Angular relies entirely on Signals and explicit schedule notifications to update only the exact components that changed.`,
          codeSnippet: `// Bootstrap Zoneless Angular Application in main.ts:
bootstrapApplication(AppComponent, {
  providers: [
    provideExperimentalZonelessChangeDetection(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authAndErrorInterceptor]))
  ]
});`,
          keyTakeaways: [
            "OnPush checks components only when inputs mutate, DOM events fire, or signals change.",
            "Zoneless Angular removes Zone.js and relies on Signals for fine-grained scheduler notifications.",
            "Functional 'HttpInterceptorFn' replaces class-based HTTP interceptors."
          ],
          proTip: "In Reactive Forms, subscribe to `form.valueChanges` or `form.statusChanges` with `debounceTime(200)` and `takeUntilDestroyed()` for instant live autosave without freezing user typing."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary behavior of 'ChangeDetectionStrategy.OnPush' in Angular?", options: ["It pushes data to WebSockets", "It skips checking a component during change detection cycles unless its input references change, template events fire, or signals notify of updates", "It disables routing", "It compiles HTML into binary"], correctAnswer: 1 },
          { id: "q2", question: "What is 'Zone.js' in traditional Angular?", options: ["A CSS grid library", "A library that monkey-patches browser asynchronous APIs to notify Angular when to trigger global change detection", "A server runtime", "A testing framework"], correctAnswer: 1 },
          { id: "q3", question: "What is the primary benefit of 'Zoneless Angular' enabled via Signals in modern Angular (v18+)?", options: ["Eliminates the Zone.js bundle overhead (~30KB), improves runtime performance, and relies on fine-grained Signal notifications for surgical DOM updates", "Replaces TypeScript with Dart", "Disables HTML forms", "Runs Angular inside an iframe"], correctAnswer: 0 },
          { id: "q4", question: "How do you manually mark an OnPush component tree to be checked during the next change detection cycle?", options: ["window.refresh()", "cdr.markForCheck() using ChangeDetectorRef", "document.reload()", "this.forceUpdate()"], correctAnswer: 1 },
          { id: "q5", question: "What is an 'HttpInterceptorFn' in modern Angular?", options: ["A firewall on Linux", "A functional interceptor function that intercepts outgoing HTTP requests and incoming responses to attach headers, log metrics, or handle 401 errors", "A component decorator", "A database index"], correctAnswer: 1 },
          { id: "q6", question: "What is the difference between Reactive Forms ('FormGroup') and Template-Driven Forms ('ngModel') in Angular?", options: ["Reactive Forms provide programmatic, synchronous, immutable control over form state, validation, and streams in code, whereas Template-driven forms rely on template directives", "Template-driven forms are for React only", "Reactive forms cannot do validation", "There is no difference"], correctAnswer: 0 },
          { id: "q7", question: "Which method in Reactive Forms is used to dynamically add or remove controls in a repeating list of form fields?", options: ["FormMap", "FormArray", "FormList", "ControlCollection"], correctAnswer: 1 },
          { id: "q8", question: "What must a custom Async Validator return in Angular Reactive Forms?", options: ["A boolean", "An Observable or Promise that emits 'ValidationErrors | null'", "A string error message", "void"], correctAnswer: 1 },
          { id: "q9", question: "What is a Functional Route Guard 'canActivate' used for in Angular Router?", options: ["To style active navbar links", "To determine whether a user is authorized to navigate to a requested route URL", "To animate page transitions", "To compress HTML files"], correctAnswer: 1 },
          { id: "q10", question: "Why is 'form.patchValue()' preferred over 'form.setValue()' when updating a partial subset of form fields?", options: ["patchValue is faster", "setValue requires providing values for every single control defined in the FormGroup, whereas patchValue allows updating only selected fields", "patchValue bypasses validation", "setValue is deprecated"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
