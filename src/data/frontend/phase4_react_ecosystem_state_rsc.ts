import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./frontendHelpers";

export const FE_PHASE_4: Phase = {
  label: "Phase 4 — React Ecosystem: Fiber Internals, Hooks, State & RSC",
  subs: [
    {
      title: "1. React Internals, Fiber Architecture & Reconciliation Algorithm",
      detail: "Master the low-level rendering architecture of React: The Virtual DOM tree representation, React 18/19 Fiber Reconciler (Fiber nodes, work-in-progress tree, alternate pointers, double-buffering technique, render phase vs commit phase, time-slicing and interruptible rendering with Lanes priority scheduling), the O(n) heuristic Diffing algorithm (element type comparisons, key prop identity and list stability rules, avoiding index-as-key bugs), and React Batched Updates mechanics.",
      tags: ["React", "Virtual DOM", "Fiber", "Reconciliation", "Diffing", "Keys", "Double Buffering", "Lanes", "Batching", "React 18/19"],
      key: ["Fiber Node Architecture & Double Buffering", "Render Phase vs Commit Phase", "Diffing Heuristics & Key Stability", "Automatic Batching in React 18/19"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Diagnosing Wasted Re-renders & Destructive Component Remounting with React Fiber Keys",
          "Building a dynamic collaborative kanban board with draggable tasks: When moving Task A above Task B using array index as 'key={index}', React's Fiber reconciler matches keys strictly by position rather than item identity. As a result, internal uncontrolled input state (draft comments, active timers) is attached to the wrong task card. Replacing 'key={index}' with immutable unique IDs ('key={task.id}') allows Fiber's diffing engine to preserve component instance identity and perform surgical DOM mutations with zero state corruption.",
          "Analogy: React's Double-Buffering Fiber Tree is like an animator creating a hand-drawn cartoon. While the audience views the current rendered frame (the Current Fiber Tree), the animator draws the next updated scene on a transparent drafting sheet backstage (the Work-in-Progress Fiber Tree). Once complete, the projector instantly flips to display the new sheet in a single atomic commit, eliminating visual flickering.",
          `// Visualizing React Fiber Reconciliation & Custom Key Identifiers
import React, { useState } from 'react';

interface TaskItem {
  id: string; // Immutable unique identifier
  title: string;
  isDone: boolean;
}

export function KanbanTaskList() {
  const [tasks, setTasks] = useState<TaskItem[]>([
    { id: 'task-101', title: 'Implement OAuth PKCE Flow', isDone: false },
    { id: 'task-102', title: 'Audit Core Web Vitals', isDone: true },
    { id: 'task-103', title: 'Optimize Redis Cache Layer', isDone: false },
  ]);

  // Re-ordering items with stable keys
  const moveTaskToTop = (taskId: string) => {
    setTasks(prev => {
      const item = prev.find(t => t.id === taskId);
      if (!item) return prev;
      return [item, ...prev.filter(t => t.id !== taskId)];
    });
  };

  return (
    <div className="task-list">
      <h3>Active Sprint Tasks (Fiber-Optimized)</h3>
      <ul>
        {tasks.map((task) => (
          /* CRITICAL: Use task.id, NEVER array index!
             Fiber reconciler uses (key + element type) to match fibers
             between the 'current' and 'work-in-progress' trees. */
          <li key={task.id} className="task-card">
            <span>{task.title}</span>
            <button onClick={() => moveTaskToTop(task.id)}>Move to Top</button>
            {/* Internal state below is safely preserved when reordered! */}
            <input type="text" placeholder="Draft note..." />
          </li>
        ))}
      </ul>
    </div>
  );
}`,
          "Pro tip: Never generate random keys like `key={Math.random()}` inside a render loop! A new random key on every render forces React Fiber to unmount and destroy the previous DOM subtree and recreate it from scratch, destroying all internal state and performance!"),
        DC("React Docs: Preserving and Resetting State", "https://react.dev/learn/preserving-and-resetting-state", "React Official Docs"),
        YT("React Fiber Architecture Explained — Dan Abramov & Andrew Clark", "https://www.youtube.com/watch?v=0ympFIwQFJw", "React Conf"),
        CR("Inside Fiber: in-depth overview of the new reconciliation algorithm — Max Koretskyi", "https://indepth.dev/posts/1008/inside-fiber-in-depth-overview-of-the-new-reconciliation-algorithm-in-react", "InDepth.dev")
      ],
      prac: [
        EX("Inspect the React Fiber Tree in React DevTools Profiler", "https://react.dev/learn/react-developer-tools", "React DevTools", "Profiler Practice"),
        CH("Build a Mini Virtual DOM Reconciler with createElement & render", "https://pomb.us/build-your-own-react/", "Rodrigo Pombo", "Build Your Own React")
      ],
      cert: [
        CO("Meta Front-End Developer Certificate — React Course", "https://www.coursera.org/", "Meta / Coursera", "Certification"),
        CF("freeCodeCamp Front End Development Libraries", "https://www.freecodecamp.org/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The React Fiber Architecture & Two-Phase Execution",
          subtitle: "Render/Reconciliation Phase (Interruptible) vs Commit Phase (Synchronous)",
          content: `React Fiber is a complete ground-up rewrite of React's core reconciliation engine.\n\nThe 2-Phase Lifecycle of React Fiber:\n1. The Render (Reconciliation) Phase (Asynchronous & Interruptible):\n   - React traverses the Fiber tree and computes differences.\n   - Builds the 'workInProgress' tree alongside the 'current' tree using alternate pointers.\n   - Can be paused, aborted, or restarted if higher-priority user input (Lanes) arrives (e.g. keyboard typing vs background data fetch).\n   - Invokes component functions, pure render logic, and calculates effect lists.\n   - ZERO DOM mutations occur during this phase!\n2. The Commit Phase (Synchronous & Non-Interruptible):\n   - React takes the finished work-in-progress tree and applies DOM mutations (insert, update, delete) atomically.\n   - Swaps the current pointer to point to the work-in-progress tree (Double Buffering).\n   - Fires 'useLayoutEffect' synchronously before paint, and 'useEffect' asynchronously after paint.`,
          codeSnippet: `// Structure of a simplified Fiber node:
// {
//   tag: FunctionComponent | HostComponent,
//   key: string | null,
//   type: any,
//   stateNode: HTMLElement | null,
//   child: Fiber | null,
//   sibling: Fiber | null,
//   return: Fiber | null, // Parent fiber
//   memoizedState: any,   // Linked list of hooks!
//   alternate: Fiber      // Pointer to current/WIP pair
// }`,
          keyTakeaways: [
            "Fiber enables time-slicing and prioritized scheduling (Concurrent React).",
            "The Render phase is purely computational and interruptible; the Commit phase mutates the real DOM synchronously.",
            "React 18 introduces Automatic Batching for all state updates, including inside Promises and setTimeout."
          ],
          proTip: "In React 18+, all state updates are automatically batched into a single re-render, even inside `fetch().then()`, `setTimeout()`, and native event handlers."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary architectural purpose of the React Fiber engine introduced in modern React?", options: ["To replace JavaScript with Rust", "To enable incremental rendering, time-slicing, and interruptible work scheduling based on priority lanes", "To compile JSX into HTML strings on the server only", "To manage SQL database migrations"], correctAnswer: 1 },
          { id: "q2", question: "In React Fiber, what is the difference between the Render Phase and the Commit Phase?", options: ["Render phase mutates the DOM, Commit phase calculates styles", "Render phase calculates diffs and can be paused/interrupted; Commit phase applies DOM mutations synchronously in one atomic step", "They are identical", "Commit phase is for Git only"], correctAnswer: 1 },
          { id: "q3", question: "What technique does React Fiber use to prevent visible screen flickering by building the new tree off-screen before swapping pointers?", options: ["Double Buffering (Current vs Work-in-Progress trees via alternate pointers)", "Shadow DOM mirroring", "Canvas blitting", "WebGL rasterization"], correctAnswer: 0 },
          { id: "q4", question: "Why is using array index as 'key' ('key={index}') dangerous in dynamic or reorderable lists?", options: ["It breaks TypeScript compilation", "Keys are tied to position rather than item identity, causing incorrect component reuse and corrupted internal state on re-order or deletion", "It throws a runtime syntax error", "It disables CSS flexbox"], correctAnswer: 1 },
          { id: "q5", question: "What is React 18's 'Automatic Batching' feature?", options: ["Compiles components automatically", "Groups multiple state updates into a single re-render for performance, extending across Promises, setTimeout, and async callbacks", "Deletes unused CSS", "Batches database queries"], correctAnswer: 1 },
          { id: "q6", question: "How does React's Diffing algorithm handle two elements of different types (e.g. <div> to <p>)?", options: ["It mutates the tagName in place", "It destroys the entire old subtree and builds the new subtree from scratch", "It merges the two elements", "It throws an invariant exception"], correctAnswer: 1 },
          { id: "q7", question: "How does React internally store hook states (useState, useEffect) for a functional component?", options: ["In a global JSON file", "In a singly-linked list attached to the Fiber node's 'memoizedState' property", "In localStorage", "In an SQLite table"], correctAnswer: 1 },
          { id: "q8", question: "Why must React Hook calls always be placed at the top level of a component and never inside conditionals or loops?", options: ["To make code readable", "Because React relies on the exact same execution order on every render to map hook calls to its internal linked list", "To prevent CSS collisions", "Hooks are global variables"], correctAnswer: 1 },
          { id: "q9", question: "What does 'React.memo(Component)' do?", options: ["Saves component HTML in cookies", "Shallowly compares new props against previous props and skips re-rendering if props haven't changed", "Memoizes a function callback", "Forces a re-render on every state change"], correctAnswer: 1 },
          { id: "q10", question: "What happens when a component's 'key' prop changes between renders?", options: ["The component state is preserved", "React unmounts the old instance and mounts a completely fresh component instance with reset state", "The browser window reloads", "It throws a duplicate key warning"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Deep Dive into React Hooks, State Batching & Custom Hook Design",
      detail: "Master the complete React Hooks API and patterns: 'useState' with functional updater functions and lazy initialization ('useState(() => compute())'), 'useEffect' synchronization semantics, dependency array equality rules, cleanup functions, race condition prevention in async effects with abort flags, 'useRef' for mutable instance values and DOM manipulation, 'useMemo' and 'useCallback' referential stability tradeoffs, 'useReducer' for complex state machines, 'useLayoutEffect' for synchronous DOM measurement before paint, React 18 Transitions ('useTransition', 'useDeferredValue'), 'useId', and designing production-ready custom hooks.",
      tags: ["React Hooks", "useState", "useEffect", "useCallback", "useMemo", "useRef", "useReducer", "useTransition", "useDeferredValue", "Custom Hooks"],
      key: ["Hook Dependency Array Invariants", "Async Race Condition Prevention", "useMemo vs useCallback Tradeoffs", "React 18 useTransition & useDeferredValue"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Type-Safe Debounced Search Custom Hook with Race Condition Cancellation & useTransition",
          "Building a high-frequency real-time stock ticker search bar: Typing quickly causes rapid API fetches. Fast network responses can arrive AFTER slow responses (race condition), displaying stale search results. Combining an abortable custom hook with React 18 'useTransition' marks search results rendering as non-blocking, ensuring the text input remains ultra-responsive at 60 FPS while the heavy search results list updates smoothly in the background.",
          "Analogy: 'useCallback' and 'useMemo' are like laminating a reference document. If you don't laminate it, React creates a brand-new paper copy on every render tick (new memory reference), triggering child re-renders. Lamination preserves the exact same physical copy until its underlying information (dependencies) actually changes.",
          `// 1. Production Type-Safe Debounced Fetch Custom Hook with Race Condition Guard
import { useState, useEffect, useRef, useTransition, useCallback } from 'react';

export function useDebouncedSearch<T>(
  query: string,
  searchFn: (q: string, signal: AbortSignal) => Promise<T[]>,
  delayMs = 300
) {
  const [results, setResults] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        const data = await searchFn(query, controller.signal);
        // Transition: Mark search list rendering as non-urgent
        startTransition(() => {
          setResults(data);
          setIsLoading(false);
        });
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setError(err);
          setIsLoading(false);
        }
      }
    }, delayMs);

    // Cleanup: Abort prior network call and clear timer if user keeps typing
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchFn, delayMs]);

  return { results, isLoading: isLoading || isPending, error };
}`,
          "Pro tip: Always use functional state updates `setCount(prev => prev + 1)` when the next state depends on the previous state. This guarantees accurate state even across asynchronous closures and React 18 batched updates!"),
        DC("React Docs: Built-in React Hooks", "https://react.dev/reference/react", "React Official Docs"),
        YT("React Hooks Explained in Depth — Jack Herrington", "https://www.youtube.com/watch?v=TNhaISOUy6Q", "Jack Herrington"),
        CR("A Complete Guide to useEffect — Dan Abramov", "https://overreacted.io/a-complete-guide-to-useeffect/", "Overreacted.io")
      ],
      prac: [
        EX("Build a 'useLocalStorage' Custom Hook with Cross-Tab Sync", "https://usehooks.com/", "useHooks", "Custom Hook Practice"),
        CH("Build an Undo/Redo History State Machine with useReducer", "https://react.dev/learn/extracting-state-logic-into-a-reducer", "React Docs", "useReducer Challenge")
      ],
      cert: [
        CO("Advanced React and Redux — Stephen Grider", "https://www.udemy.com/course/advanced-react-and-redux/", "Udemy", "Course"),
        CF("Epic React — Kent C. Dodds", "https://epicreact.dev/", "Epic React", "Mastery Program")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Philosophy of useEffect & Concurrent Hooks",
          subtitle: "Synchronization vs Lifecycle Thinking, useTransition, and useDeferredValue",
          content: `In modern React, 'useEffect' is NOT a component lifecycle method (like componentDidMount)—it is a synchronization mechanism to synchronize the component with external systems (APIs, WebSockets, browser DOM).\n\nKey Hook Rules:\n1. 'useEffect' vs 'useLayoutEffect':\n   - 'useLayoutEffect' fires synchronously BEFORE the browser paints pixels (ideal for measuring DOM rects like tooltip positions to prevent visual layout flicker).\n   - 'useEffect' fires asynchronously AFTER the browser paints (ideal for data fetching, subscriptions, timers).\n2. 'useRef' vs 'useState':\n   - Mutating 'ref.current' does NOT trigger a re-render. Perfect for instance variables, timer IDs, and storing previous values.\n3. Concurrent Hooks in React 18/19:\n   - 'useTransition()': Marks a state transition as non-urgent (can be interrupted by urgent keystrokes).\n   - 'useDeferredValue(val)': Defers updating a slow UI section until higher-priority UI work finishes.`,
          codeSnippet: `// Measuring DOM before paint without flicker:
useLayoutEffect(() => {
  if (tooltipRef.current) {
    const rect = tooltipRef.current.getBoundingClientRect();
    setPosition({ x: rect.left, y: rect.top - 40 });
  }
}, []);`,
          keyTakeaways: [
            "Use 'useEffect' cleanup functions to close WebSocket subscriptions and abort in-flight requests.",
            "Use 'useTransition' to keep user input responsive while rendering heavy charts or lists.",
            "Use 'useReducer' when state transitions depend on complex action types or multiple related state fields."
          ],
          proTip: "Don't wrap every function in `useCallback` blindly. Only memoize callbacks when passing them to memoized child components (`React.memo`) or when the callback is in another hook's dependency array."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary difference between 'useEffect' and 'useLayoutEffect'?", options: ["useEffect only runs on the server", "useLayoutEffect runs synchronously immediately after DOM mutation and BEFORE the browser paints, whereas useEffect runs asynchronously after paint", "useEffect is deprecated", "useLayoutEffect cannot have a cleanup function"], correctAnswer: 1 },
          { id: "q2", question: "Why should you pass a function to 'useState' (e.g. 'useState(() => computeExpensiveInitialState())') for heavy calculations?", options: ["It makes the variable global", "It enables lazy initial state so the expensive calculation only executes on the initial mount, not on every subsequent re-render", "It runs the calculation on a Web Worker", "It enables TypeScript typing"], correctAnswer: 1 },
          { id: "q3", question: "What does React 18's 'useTransition()' hook allow you to do?", options: ["Animate CSS transitions", "Mark state updates as non-urgent transitions so urgent user inputs (like typing) remain responsive without UI lag", "Transition between page URLs", "Manage database transactions"], correctAnswer: 1 },
          { id: "q4", question: "What happens when you update 'ref.current' on an object created with 'useRef()'?", options: ["The component immediately re-renders", "The value mutates silently without triggering a component re-render", "React throws a warning in strict mode", "The DOM node is deleted"], correctAnswer: 1 },
          { id: "q5", question: "When does the cleanup function returned by 'useEffect' run?", options: ["Only when the entire browser tab closes", "Before the effect re-runs on prop/state change and when the component unmounts", "Synchronously before every render", "It never runs automatically"], correctAnswer: 1 },
          { id: "q6", question: "What is the purpose of 'useCallback(fn, deps)'?", options: ["To execute a function in the background", "To return a memoized version of the callback function reference that only changes when its dependencies change", "To call an API", "To convert a function to async"], correctAnswer: 1 },
          { id: "q7", question: "What does 'useDeferredValue(value)' do in React 18?", options: ["Delays an API fetch by 5 seconds", "Accepts a value and defers generating a new copy of the value until urgent UI updates have finished rendering", "Cancels state changes", "Stores values in IndexedDB"], correctAnswer: 1 },
          { id: "q8", question: "Why should you use 'setCount(prev => prev + 1)' instead of 'setCount(count + 1)' inside asynchronous callbacks?", options: ["It runs on the GPU", "Functional updates guarantee reading the freshest state value, avoiding stale closure bugs", "It is required by TypeScript", "It saves memory"], correctAnswer: 1 },
          { id: "q9", question: "Which hook is designed to generate unique, accessible HTML IDs for form labels that remain stable across SSR and client hydration?", options: ["useKey", "useId", "useGuid", "useUniqueId"], correctAnswer: 1 },
          { id: "q10", question: "What is a 'Custom Hook' in React?", options: ["A library downloaded from npm only", "A JavaScript function whose name begins with 'use' that encapsulates reusable stateful logic by calling other React hooks", "A class component wrapper", "A CSS preprocessor"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Global State Architecture & Server State Caching (Zustand, Redux Toolkit, TanStack Query)",
      detail: "Architect scalable state for modern applications: Distinguishing Client UI State (modals, dark mode, multi-step forms) vs Server Cache State (user profiles, API feeds), Context API performance pitfalls (re-render cascades and why Context is not a state manager), Zustand for lightweight atomic state stores with selector subscriptions, Redux Toolkit (RTK slices, createAsyncThunk, RTK Query, normalized state with createEntityAdapter), and TanStack React Query (Stale-While-Revalidate caching, optimistic updates, automatic refetch on window focus, query invalidation, and infinite pagination).",
      tags: ["State Management", "Zustand", "Redux Toolkit", "React Query", "TanStack Query", "Context API", "Server State", "Optimistic Updates"],
      key: ["Client State vs Server State Separation", "Context API Performance Pitfalls", "Zustand Atomic Store Architecture", "TanStack Query Stale-While-Revalidate"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Enterprise E-Commerce Cart with Zustand & Optimistic UI Updates via TanStack Query",
          "Building a high-throughput e-commerce checkout platform: When a user clicks 'Add to Wishlist', waiting for the server roundtrip (200ms) feels laggy. Using TanStack React Query optimistic mutations immediately updates the cached UI state on the client within 1ms. If the server mutation succeeds, query invalidation syncs the canonical database state; if it fails, React Query automatically rolls back the UI to the exact previous snapshot and triggers a toast notification.",
          "Analogy: Client State vs Server State is like a local notepad vs an international central bank database. Your notepad (Zustand) tracks what page you are currently viewing or whether your dark mode switch is flipped. The bank database (TanStack Query) stores your actual financial balance—you don't 'own' that data; you are merely renting a cached, synchronized snapshot of it!",
          `// 1. Lightweight Global Client State with Zustand
import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';

interface UIStore {
  isSidebarOpen: boolean;
  theme: 'light' | 'dark';
  toggleSidebar: () => void;
  setTheme: (t: 'light' | 'dark') => void;
}

export const useUIStore = create<UIStore>()(
  devtools(
    persist(
      (set) => ({
        isSidebarOpen: true,
        theme: 'light',
        toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
        setTheme: (theme) => set({ theme }),
      }),
      { name: 'ui-storage' } // Persists in localStorage!
    )
  )
);

// 2. Server State with TanStack React Query & Optimistic Updates
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Todo {
  id: string;
  title: string;
  isDone: boolean;
}

export function useTodos() {
  const queryClient = useQueryClient();

  // Query: Fetches and caches server data
  const todosQuery = useQuery<Todo[]>({
    queryKey: ['todos'],
    queryFn: async () => {
      const res = await fetch('/api/todos');
      if (!res.ok) throw new Error('Network error');
      return res.json();
    },
    staleTime: 1000 * 60 * 5, // Data considered fresh for 5 minutes!
  });

  // Mutation with Optimistic UI update and rollback
  const toggleTodoMutation = useMutation({
    mutationFn: async (todoId: string) => {
      const res = await fetch(\`/api/todos/\${todoId}/toggle\`, { method: 'POST' });
      return res.json();
    },
    onMutate: async (todoId) => {
      // 1. Cancel in-flight queries
      await queryClient.cancelQueries({ queryKey: ['todos'] });
      // 2. Snapshot previous cache state
      const previousTodos = queryClient.getQueryData<Todo[]>(['todos']);
      // 3. Optimistically update cache instantly!
      queryClient.setQueryData<Todo[]>(['todos'], (old = []) =>
        old.map(t => t.id === todoId ? { ...t, isDone: !t.isDone } : t)
      );
      return { previousTodos };
    },
    onError: (err, todoId, context) => {
      // 4. Rollback on failure
      if (context?.previousTodos) {
        queryClient.setQueryData(['todos'], context.previousTodos);
      }
    },
    onSettled: () => {
      // 5. Always refetch to guarantee synchronization
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  return { ...todosQuery, toggleTodo: toggleTodoMutation.mutate };
}`,
          "Pro tip: Stop putting server data inside Redux or Context! Use TanStack Query (React Query) or SWR for API/server data caching and deduping, and use Zustand or Jotai only for client-side UI state."),
        DC("TanStack Query (React Query) Documentation", "https://tanstack.com/query/latest/docs/framework/react/overview", "TanStack"),
        YT("Zustand in 100 Seconds — Fireship", "https://www.youtube.com/watch?v=_ngCLZ5Iz-0", "Fireship"),
        CR("Redux Toolkit Essentials Tutorial — Redux.js.org", "https://redux-toolkit.js.org/tutorials/essentials", "Redux Official")
      ],
      prac: [
        SB("Zustand + TanStack Query Sandbox", "https://stackblitz.com/edit/tanstack-query-react", "StackBlitz", "Interactive Sandbox"),
        CH("Build an Optimistic Cart Checkout with TanStack Query Mutations", "https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates", "TanStack", "Optimistic Mutations")
      ],
      cert: [
        CP("Mastering Redux with Redux Toolkit", "https://www.udemy.com/", "Udemy", "Course"),
        CF("TanStack Query Mastery Certification", "https://tanstack.com/", "TanStack", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Modern State Hierarchy",
          subtitle: "Client UI State vs Server Cache State, Selector Optimization, and Stale-While-Revalidate",
          content: `State management in frontend engineering has split into two fundamentally different domains:\n\n1. Client UI State:\n   - Purely synchronous, ephemeral user interface state.\n   - Examples: Is modal open? Current accordion tab, selected theme, unsubmitted form steps.\n   - Best Tools: Zustand, Jotai, or React local useState.\n\n2. Server Cache State:\n   - Asynchronous snapshots of server data owned by a backend database.\n   - Requires caching, background refetching on window focus, pagination, deduplication, and optimistic updates.\n   - Best Tools: TanStack Query (React Query), SWR, RTK Query.\n\nWhy Context API is NOT a true state manager:\n- React Context is a dependency injection tool to pass props without drilling.\n- When any property inside a Context value changes, EVERY component consuming 'useContext(MyContext)' re-renders, even if it only uses an unrelated property! Zustand solves this with selector subscriptions ('useStore(s => s.theme)').`,
          codeSnippet: `// Zustand granular selector subscription:
// This component ONLY re-renders when 'theme' changes!
const theme = useUIStore((state) => state.theme);`,
          keyTakeaways: [
            "Separate server state (TanStack Query) from client UI state (Zustand).",
            "Context API causes widespread re-renders when context values mutate; use selector-based stores for high-frequency state.",
            "TanStack Query's 'staleTime' prevents redundant background network requests."
          ],
          proTip: "Set `staleTime: 1000 * 60 * 5` (5 minutes) by default in TanStack Query to prevent hammering your backend API on every window focus or component mount."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary architectural difference between Client State and Server State?", options: ["Client state is stored in SQL, Server state in RAM", "Client state is ephemeral local UI state (modals, themes), while Server state is a cached asynchronous snapshot of database records owned by the backend", "There is no difference", "Server state does not require APIs"], correctAnswer: 1 },
          { id: "q2", question: "Why can using React Context API for frequently changing global state cause severe performance bottlenecks?", options: ["Context is written in C++", "Whenever the Context value updates, all components consuming that context are forced to re-render, even if they only care about an untouched slice of the state", "Context disables garbage collection", "Context only works on desktop"], correctAnswer: 1 },
          { id: "q3", question: "What is the key advantage of Zustand over classic Redux?", options: ["Zustand does not need a store", "Zustand has zero boilerplate, does not require wrapping your app in a <Provider>, and supports granular selector subscriptions out of the box", "Zustand runs in WebAssembly", "Zustand replaces CSS"], correctAnswer: 1 },
          { id: "q4", question: "What does 'staleTime' in TanStack Query (React Query) control?", options: ["How long the user can stay logged in", "The duration during which cached data is considered fresh before triggering background network re-fetches", "The HTTP request timeout limit", "The database TTL"], correctAnswer: 1 },
          { id: "q5", question: "What is an 'Optimistic Update' in data fetching libraries?", options: ["Assuming all network requests will fail", "Immediately updating the client UI cache as if the mutation succeeded before the server response arrives, and rolling back if it fails", "Showing a loading spinner for 10 seconds", "Upgrading the browser version"], correctAnswer: 1 },
          { id: "q6", question: "In Redux Toolkit, what does 'createSlice()' combine into a single clean declaration?", options: ["HTML and CSS", "Action creators, action types, and reducer functions", "React components and hooks", "Database tables and indexes"], correctAnswer: 1 },
          { id: "q7", question: "Why does Redux Toolkit allow writing code that appears to mutate state directly (e.g. 'state.count++') inside reducers?", options: ["It disables immutability", "It internally uses Immer library to safely detect mutations and produce a pristine immutable state copy", "It runs in strict mode", "It converts JS to Python"], correctAnswer: 1 },
          { id: "q8", question: "What does 'queryClient.invalidateQueries({ queryKey: ['users'] })' do in TanStack Query?", options: ["Deletes the user database table", "Marks the cached 'users' query data as stale and automatically triggers a background refetch if active", "Logs out all users", "Throws an error"], correctAnswer: 1 },
          { id: "q9", question: "What is the purpose of 'gcTime' (formerly cacheTime) in TanStack Query?", options: ["Garbage collection time: how long unused inactive query data remains in cache before being deleted from memory", "Global CPU time", "Graphics Card rendering time", "Git commit timestamp"], correctAnswer: 0 },
          { id: "q10", question: "How does a Zustand selector subscription (e.g. 'useStore(s => s.user.name)') prevent wasted re-renders?", options: ["By using WebSockets", "It uses strict shallow equality comparison to only re-render the component if the selected slice ('user.name') actually changes", "By hiding the DOM node", "By disabling React strict mode"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. Modern React Architecture: React Server Components (RSC), Suspense & Streaming SSR",
      detail: "Master the paradigm shift of modern full-stack React: React Server Components (RSC) vs Client Components ('use client' directive boundaries, zero-bundle-size server components, direct database access on server, async server components), Traditional SSR vs Streaming SSR with HTML chunks, Suspense boundaries for progressive streaming hydration, Server Actions ('use server') for type-safe RPC mutations without REST boilerplate, and meta-framework architectures (Next.js App Router, Remix / React Router v7).",
      tags: ["React Server Components", "RSC", "SSR", "Streaming", "Suspense", "Server Actions", "Next.js", "App Router", "Hydration"],
      key: ["RSC vs Client Component Boundaries", "Zero-Bundle-Size Server Components", "Streaming SSR with HTML Suspense", "Server Actions & Progressive Enhancement"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Zero-JavaScript E-Commerce Product Page with RSC & Streaming Suspense",
          "Architecting a high-traffic retail catalog with Next.js App Router: Static marketing content, large markdown parsers (e.g. 50KB library), and direct PostgreSQL database queries run strictly on the server as React Server Components (RSC)—shipping 0 KB of JavaScript to the client browser. Interactive widgets (Add to Cart button, image carousel) are marked with ''use client'' at the leaf nodes. A Suspense boundary streams the fast hero layout in 20ms while slow personalized recommendations stream in asynchronously without blocking initial page load.",
          "Analogy: Traditional SSR is like ordering a full banquet where all 10 courses must be fully cooked before the waiter brings anything to your table (all-or-nothing delay). Streaming SSR with RSC and Suspense is like tapas service: drinks and appetizers arrive instantly in seconds (initial shell), while the slow roasted barbecue arrives as soon as it's ready without keeping you waiting!",
          `// 1. React Server Component (RSC) - Runs ONLY on Server (Zero Client JS Bundle!)
// app/products/[id]/page.tsx
import { Suspense } from 'react';
import { db } from '@/lib/db';
import { AddToCartButton } from '@/components/AddToCartButton'; // 'use client' component

// Async Server Component: Queries DB directly with zero API layer!
export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await db.products.findUnique({ where: { id: params.id } });

  if (!product) return <div>Product not found</div>;

  return (
    <div className="product-page">
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <span className="price">\${product.price}</span>

      {/* Interactive Client Leaf Component */}
      <AddToCartButton productId={product.id} />

      {/* Streaming Suspense Boundary: Page loads immediately while reviews stream in! */}
      <Suspense fallback={<div className="skeleton">Loading verified reviews...</div>}>
        <ReviewsSection productId={product.id} />
      </Suspense>
    </div>
  );
}

// 2. Slow Sub-Component streamed via Suspense
async function ReviewsSection({ productId }: { productId: string }) {
  // Artificial slow external API call
  const reviews = await db.reviews.findMany({ where: { productId } });
  return (
    <div className="reviews">
      <h3>Customer Reviews ({reviews.length})</h3>
      {reviews.map(r => <p key={r.id}>{r.comment}</p>)}
    </div>
  );
}

// 3. Client Component (Leaf Node)
// components/AddToCartButton.tsx
// 'use client';
// export function AddToCartButton({ productId }) {
//   const [count, setCount] = useState(1);
//   return <button onClick={() => alert('Added!')}>Add {count} to Cart</button>;
// }`,
          "Pro tip: In RSC architecture, push `'use client'` as far down the component tree as possible (to the interactive leaf nodes like buttons or forms). Keep layout, data-fetching, and heavy content rendering inside Server Components to maintain minimum client bundle sizes!"),
        DC("React Docs: React Server Components", "https://react.dev/reference/rsc/server-components", "React Official Docs"),
        YT("React Server Components in 100 Seconds — Fireship", "https://www.youtube.com/watch?v=rGPpQdbDbwo", "Fireship"),
        CR("Next.js App Router Architecture Guide — Vercel", "https://nextjs.org/docs/app", "Next.js Docs")
      ],
      prac: [
        EX("Build a Next.js App Router App with Server Actions & Suspense", "https://nextjs.org/learn", "Next.js Learn", "RSC Practice"),
        CH("Optimize Bundle Size by Moving Heavy Markdown Parser to RSC", "https://github.com/reactjs/server-components-demo", "React Team", "RSC Demo")
      ],
      cert: [
        CO("Next.js 15 & React — The Complete Guide (Maximilian Schwarzmüller)", "https://www.udemy.com/", "Udemy", "Best-Selling Next.js"),
        CF("Vercel Next.js Certification", "https://nextjs.org/", "Vercel", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The React Server Components (RSC) Architecture",
          subtitle: "Zero-Bundle-Size Components, Client Boundaries, and Progressive Streaming SSR",
          content: `React Server Components (RSC) represent the biggest architectural leap in React's history.\n\nKey Differences:\n1. Execution Environment:\n   - Server Components: Execute strictly on the server during request time or build time. Their code, dependencies (e.g. DB clients, markdown parsers, heavy date libraries) are NEVER shipped to the browser.\n   - Client Components (declared via ''use client'' at the top): Render on both server (SSR for initial HTML) and hydrate on the client for interactivity (onClick, useState, useEffect).\n2. Data Fetching:\n   - Server components can be async functions ('async function Page()') and directly query SQL databases or file systems without exposing credentials or creating intermediate REST/GraphQL endpoints.\n3. Streaming SSR with Suspense:\n   - Rather than waiting for the slowest DB query before sending any HTML to the browser, the server streams the initial HTML shell immediately over HTTP and streams late-arriving chunks wrapped in <Suspense> as soon as they resolve.`,
          codeSnippet: `// Server Action for form submission without API routes
async function updateProfile(formData: FormData) {
  'use server'; // Server Action directive
  const name = formData.get('name') as string;
  await db.user.update({ data: { name } });
}`,
          keyTakeaways: [
            "Server Components ship 0 KB of JavaScript to the browser bundle.",
            "Use ''use client'' only where interactivity (hooks, event listeners) is required.",
            "Suspense boundaries enable Progressive Streaming HTML and selective hydration."
          ],
          proTip: "You can pass Server Components as `children` props to Client Components without turning the Server Components into Client Components!"
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary benefit of React Server Components (RSC)?", options: ["They replace HTML with XML", "They execute strictly on the server and their code and dependencies are never bundled or downloaded to the client browser, resulting in 0 KB added to the JS bundle", "They run faster than C++", "They disable CSS"], correctAnswer: 1 },
          { id: "q2", question: "What does the ''use client'' directive at the top of a file signify in modern React / Next.js?", options: ["The file only runs on mobile devices", "It marks the boundary where the component and its imports become Client Components capable of using hooks (useState, useEffect) and event handlers", "It disables server-side rendering entirely", "It is a TypeScript linter flag"], correctAnswer: 1 },
          { id: "q3", question: "Can a React Server Component directly query a PostgreSQL database using an async/await function?", options: ["No, only REST APIs can do that", "Yes, Server Components execute securely on the server and can directly access databases, file systems, and environment secrets", "Only if exported as default", "Only in development mode"], correctAnswer: 1 },
          { id: "q4", question: "What does wrapping a slow data-fetching Server Component in '<Suspense fallback={<Skeleton />}>' accomplish during Streaming SSR?", options: ["It retries the query 5 times", "It allows the server to immediately stream the fast parts of the page to the browser while the slow component streams in asynchronously once ready", "It caches the result in localStorage", "It compresses images"], correctAnswer: 1 },
          { id: "q5", question: "What is a 'Server Action' defined with ''use server''?", options: ["An async function that executes securely on the server, invocable directly from forms or client buttons without manually writing REST API endpoints", "A shell script in Linux", "A cron job", "A React hook"], correctAnswer: 0 },
          { id: "q6", question: "Can you use 'useState' or 'useEffect' inside a React Server Component (without ''use client'')?", options: ["Yes, without restrictions", "No, hooks and browser event listeners are only available in Client Components", "Only useState is allowed", "Only in React 19"], correctAnswer: 1 },
          { id: "q7", question: "What is 'Hydration' in traditional Server-Side Rendering (SSR)?", options: ["Drinking water while coding", "The process where client-side JavaScript attaches event listeners and hook states to the pre-rendered HTML DOM received from the server", "Compiling TypeScript", "Minifying CSS"], correctAnswer: 1 },
          { id: "q8", question: "How can you render a Server Component inside a Client Component without forcing the Server Component to become a Client Component?", options: ["It is impossible", "Pass the Server Component as a 'children' prop to the Client Component", "Use an iframe", "Use eval()"], correctAnswer: 1 },
          { id: "q9", question: "What format does the server use to stream React Server Component trees over the wire to the client?", options: ["Raw HTML only", "A compact RSC payload (JSON-like stream representing the virtual tree and client component props)", "Binary Protobuf only", "Base64 strings"], correctAnswer: 1 },
          { id: "q10", question: "What is the recommended architectural rule of thumb for placing ''use client'' directives in an application?", options: ["Put 'use client' at the root layout file", "Push 'use client' down to the interactive leaf nodes (buttons, inputs, carousels) and keep data-heavy parent containers as Server Components", "Every component must have 'use client'", "Never use 'use client'"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
