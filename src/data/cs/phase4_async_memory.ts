import { Phase } from "../../types/roadmap";
import { AI, YT, DC, SB, EX, CH } from "./csHelpers";

export const CS_PHASE_4: Phase = {
  label: "Phase 4 — Advanced Systems: Async, Concurrency, Memory & High-Performance Low-Level",
  subs: [
    {
      title: "21. Asynchronous Programming: TAP, async/await, Task, ValueTask & State Machines",
      detail: "Master the Task-based Asynchronous Pattern (TAP): async/await keywords, Roslyn async state machine generation, Task vs ValueTask<T> (zero-allocation caching), Task.WhenAll, Task.WhenAny, ConfigureAwait(false) mechanics, SynchronizationContext, and avoiding deadlocks with async-all-the-way.",
      tags: ["Async/Await", "Task", "ValueTask", "TAP", "ConfigureAwait", "Async State Machine", "SynchronizationContext"],
      key: ["Task vs ValueTask", "Async State Machine", "ConfigureAwait(false)", "Task.WhenAll & WhenAny"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Ultra-High-Throughput Web API with ValueTask & Parallel Task Aggregations",
          "Architecting an API gateway processing 50,000 requests/sec: Using ValueTask<T> eliminates heap allocations for cached hits (synchronously completed paths), Task.WhenAll aggregates parallel downstream microservice queries, and avoiding sync-over-async (.Result / .Wait()) prevents thread pool starvation deadlocks.",
          "Analogy: Async/await is like ordering a coffee at a cafe and receiving a buzzer pager (Task). You don't freeze and block the cashier while the coffee is brewing; you step aside so other customers can order. When the coffee is ready, the buzzer sounds and you resume your day.",
          "// ValueTask for Cached Synchronous Fast-Paths & Zero Allocation\npublic ValueTask<UserProfile> GetUserProfileAsync(int userId)\n{\n    if (_memoryCache.TryGetValue(userId, out UserProfile? cached))\n    {\n        return ValueTask.FromResult(cached); // ZERO HEAP ALLOCATION!\n    }\n    \n    return new ValueTask<UserProfile>(FetchFromDatabaseAsync(userId));\n}",
          "Pro tip: Never block on asynchronous code using '.Result' or '.Wait()'—this causes catastrophic ThreadPool starvation and deadlocks in ASP.NET Core! Always use 'await'."),
        DC("Async/Await Best Practices Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/", "Microsoft"),
        YT("Async/Await & ValueTask Deep Dive in .NET", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Asynchronous Programming", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test Task.WhenAll in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Task-based Asynchronous Pattern (TAP)",
          subtitle: "Non-Blocking I/O, Thread Pool Efficiency, and Task Continuation",
          content: "Asynchronous programming in .NET enables scalable non-blocking I/O operations (network, disk, database).\n\nKey Principles of TAP:\n1. Non-Blocking: While waiting for database or HTTP responses, the underlying ThreadPool thread is released back to the pool to process other user requests.\n2. Return Types: Task (for void-like async operations) and Task<T> (for value-returning operations).\n3. Continuations: The compiler automatically registers code following 'await' as a continuation callback.",
          codeSnippet: `public async Task<string> DownloadWebPageAsync(string url)
{
    using var client = new HttpClient();
    
    // Thread is released to the ThreadPool while network socket waits for bytes!
    string html = await client.GetStringAsync(url);
    
    // Continuation resumes when network packet arrival triggers callback
    return html.Substring(0, Math.Min(100, html.Length));
}`,
          keyTakeaways: [
            "Async/await frees threads during I/O wait states, maximizing server throughput.",
            "Always suffix asynchronous methods with 'Async' (e.g. SaveChangesAsync).",
            "Avoid 'async void' except for top-level UI event handlers."
          ],
          proTip: "Never use 'async void' in backend code; an unhandled exception in an async void method crashes the entire application process immediately."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Roslyn Async State Machine Generation",
          subtitle: "How the C# Compiler Rewrites Async Methods into Struct State Machines",
          content: "When you write an 'async' method, the Roslyn compiler transforms your method into a state machine struct implementing IAsyncStateMachine.\n\nInside the Async State Machine:\n1. State Tracking: Tracks an integer state (-1 = running, 0+ = suspended at specific await point, -2 = completed).\n2. Awaiter Registration: Calls GetAwaiter() on the task and registers MoveNext() as the completion callback.\n3. Local Hoisting: Local variables in the method are hoisted into fields of the state machine struct to preserve state across suspensions.",
          codeSnippet: `// What you write:
public async Task<int> CalculateAsync()
{
    int step1 = await StepOneAsync();
    return step1 + 10;
}

// Conceptual Roslyn Compiler Output:
// A generated 'struct <CalculateAsync>d__0 : IAsyncStateMachine'
// containing: int <>1__state, TaskAwaiter<int> <>u__1, int <step1>5__1`,
          keyTakeaways: [
            "Async methods are compiled into state machine structs under the hood.",
            "Local variables are hoisted to preserve state across awaits.",
            "Understanding state machines helps optimize performance in hot async loops."
          ],
          proTip: "If a method merely returns a Task without doing any work after the call, you can omit 'async/await' and return the Task directly to save state machine allocation."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Task vs ValueTask<T> & Zero-Allocation Async",
          subtitle: "Stack-Allocated ValueTasks for Synchronously Completing Paths",
          content: "Task<T> is a reference type. Every asynchronous method that returns Task<T> allocates a heap object, even if the result was already cached and returned synchronously.\n\nValueTask<T> Solution:\n- ValueTask<T> is a discriminated union struct on the Stack.\n- When an operation completes synchronously (e.g. from memory cache), it returns the value directly with ZERO heap allocation.\n- When asynchronous I/O is required, it wraps an underlying Task<T>.\n- Rule: Never await a ValueTask<T> more than once, and never call .AsTask() multiple times.",
          codeSnippet: `public class MemoryCacheService
{
    private readonly Dictionary<string, string> _cache = new();

    public ValueTask<string> GetConfigAsync(string key)
    {
        // FAST PATH: Synchronously completed (ZERO Heap Allocation!)
        if (_cache.TryGetValue(key, out string? val))
        {
            return ValueTask.FromResult(val);
        }

        // SLOW PATH: Allocate task for async database fetch
        return new ValueTask<string>(FetchFromDbAsync(key));
    }

    private async Task<string> FetchFromDbAsync(string key) => await Task.FromResult("DB_VAL");
}`,
          keyTakeaways: [
            "ValueTask<T> avoids heap allocation when operations complete synchronously.",
            "Ideal for high-throughput caching, socket reading, and streaming buffers.",
            "Do NOT await a ValueTask multiple times or call .GetAwaiter().GetResult() directly."
          ],
          proTip: "Use ValueTask<T> on high-frequency repository methods where cache hit ratios exceed 80%."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Task Combinators (Task.WhenAll, Task.WhenAny & Task.WaitAsync)",
          subtitle: "Parallel Execution, Fast-Fail Combinators, and Async Timeouts",
          content: "Task combinators orchestrate multiple concurrent asynchronous operations efficiently:\n\n1. Task.WhenAll: Executes multiple tasks concurrently and completes when ALL tasks complete. If multiple tasks fail, their exceptions are aggregated into AggregateException.\n2. Task.WhenAny: Completes as soon as the FIRST task completes (useful for redundant servers or timeouts).\n3. Task.WaitAsync(timeout) (.NET 6+): Asynchronously waits for a task with a timeout or cancellation token.",
          codeSnippet: `// 1. Concurrent Execution with Task.WhenAll
Task<int> ordersTask = FetchOrderCountAsync();
Task<decimal> revenueTask = FetchTotalRevenueAsync();

// Both network queries execute simultaneously in parallel!
await Task.WhenAll(ordersTask, revenueTask);

int orders = await ordersTask;
decimal revenue = await revenueTask;

// 2. Timeout using .NET 6 Task.WaitAsync
await DownloadReportAsync().WaitAsync(TimeSpan.FromSeconds(5));`,
          keyTakeaways: [
            "Task.WhenAll runs multiple independent async operations concurrently.",
            "Task.WhenAny returns as soon as the fastest operation completes.",
            "Task.WaitAsync (.NET 6+) applies async timeouts cleanly without thread blocking."
          ],
          proTip: "Combine Task.WhenAll with LINQ: 'await Task.WhenAll(urls.Select(url => client.GetStringAsync(url)))' for rapid parallel downloading."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: SynchronizationContext & ConfigureAwait(false)",
          subtitle: "UI Thread Marshaling vs High-Throughput Non-Blocking Libraries",
          content: "SynchronizationContext determines which thread executes the continuation after an 'await':\n\n1. UI Applications (WPF/MAUI): Continues on the UI Dispatcher thread to allow updating UI elements.\n2. ASP.NET Core: Has NO SynchronizationContext! Continuations run on any available ThreadPool thread.\n3. ConfigureAwait(false): Informs the runtime that the continuation does NOT need to capture the SynchronizationContext. Essential in class libraries and NuGet packages to eliminate context switching and avoid legacy UI deadlocks.",
          codeSnippet: `// In a reusable library or NuGet package:
public async Task<byte[]> ReadStreamBytesAsync(Stream stream)
{
    byte[] buffer = new byte[4096];
    
    // ConfigureAwait(false) bypasses context capture for performance!
    int bytesRead = await stream.ReadAsync(buffer, 0, buffer.Length).ConfigureAwait(false);
    
    return buffer[..bytesRead];
}`,
          keyTakeaways: [
            "SynchronizationContext captures UI threads to marshal continuations back to the UI.",
            "ASP.NET Core has no SynchronizationContext; all awaits resume on ThreadPool threads.",
            "Use ConfigureAwait(false) inside shared libraries and backend packages."
          ],
          proTip: "In modern ASP.NET Core applications, ConfigureAwait(false) is no longer strictly necessary because ASP.NET Core does not have a SynchronizationContext."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary benefit of async/await for server scalability in ASP.NET Core?", options: ["It uses more CPU cores", "It frees ThreadPool threads during I/O wait periods, allowing the server to handle vastly more concurrent requests", "It makes single queries 10x faster", "It disables garbage collection"], correctAnswer: 1 },
          { id: "q2", question: "Why does ValueTask<T> improve performance over Task<T> in cached scenarios?", options: ["ValueTask is a stack-allocated struct that avoids heap allocation when an operation completes synchronously", "ValueTask runs on GPU", "ValueTask is multithreaded", "ValueTask compresses data"], correctAnswer: 0 },
          { id: "q3", question: "Why is 'async void' dangerous in C# backend applications?", options: ["It is too slow", "Unhandled exceptions in async void methods cannot be caught by callers and will crash the entire application process", "It cannot be compiled", "It leaks memory"], correctAnswer: 1 },
          { id: "q4", question: "What does Task.WhenAll do?", options: ["Runs tasks sequentially one by one", "Executes multiple tasks concurrently and completes when all tasks finish", "Cancels all running tasks", "Deletes task memory"], correctAnswer: 1 },
          { id: "q5", question: "What happens if you block on an async method using '.Result' or '.Wait()'?", options: ["It speeds up execution", "It blocks the thread and can lead to severe ThreadPool starvation and deadlocks", "It runs in background", "It throws an immediate compile error"], correctAnswer: 1 },
          { id: "q6", question: "What under-the-hood construct does the Roslyn compiler generate for an async method?", options: ["A background thread", "A state machine struct implementing IAsyncStateMachine", "A reflection proxy", "A database cursor"], correctAnswer: 1 },
          { id: "q7", question: "What method introduced in .NET 6 allows adding an asynchronous timeout to any Task?", options: ["Task.TimeoutAsync()", "Task.WaitAsync(TimeSpan)", "Task.CancelAfter()", "Task.DelayUntil()"], correctAnswer: 1 },
          { id: "q8", question: "What is the purpose of 'ConfigureAwait(false)' in class libraries?", options: ["Cancels the task", "Tells the runtime not to capture the SynchronizationContext for the continuation, avoiding context switching overhead", "Runs task in debug mode", "Forces thread affinity"], correctAnswer: 1 },
          { id: "q9", question: "Can you safely await a ValueTask<T> multiple times?", options: ["Yes, unlimited times", "No, a ValueTask should be awaited exactly once", "Only in .NET 9", "Only in debug builds"], correctAnswer: 1 },
          { id: "q10", question: "Does modern ASP.NET Core have a custom SynchronizationContext?", options: ["Yes, for every controller", "No, ASP.NET Core does not have a SynchronizationContext (continuations resume on any ThreadPool thread)", "Only for SignalR", "Only for gRPC"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "22. Cancellation Tokens, Timeouts, PeriodicTimer & TimeProvider (.NET 8)",
      detail: "Master cooperative cancellation: CancellationTokenSource, CancellationToken, Linked tokens (CreateLinkedTokenSource), CancelAfter, registering cancellation callbacks, cooperative loop checks (ThrowIfCancellationRequested), PeriodicTimer (drift-free async timers), and C# 8 TimeProvider for deterministic testing.",
      tags: ["CancellationToken", "CancellationTokenSource", "PeriodicTimer", "TimeProvider", ".NET 8", "Cooperative Cancellation"],
      key: ["Cooperative Cancellation", "CancellationToken.ThrowIfCancellationRequested", "PeriodicTimer", "TimeProvider (.NET 8)"],
      diff: "med",
      level: "Advanced",
      res: [
        AI("Real-World: Resilient Distributed Background Workers with TimeProvider",
          "Building an enterprise message queue consumer: Passing HttpContext.RequestAborted cancellation tokens ensures client browser disconnects immediately abort downstream SQL queries. In .NET 8, TimeProvider allows simulating fast-forwarding timer unit tests without real-world Thread.Sleep delays.",
          "Analogy: A CancellationToken is like an airline passenger cancellation buzzer. The pilot (service) checks the dashboard signal periodically; if the passenger cancels the flight, the plane taxis back to the gate cooperatively before burning fuel in the air.",
          "// .NET 8 TimeProvider & PeriodicTimer Background Worker\npublic class TelemetryHeartbeatService(TimeProvider timeProvider, ILogger logger)\n{\n    public async Task RunHeartbeatLoopAsync(CancellationToken ct)\n    {\n        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(30), timeProvider);\n        \n        // Drift-free periodic execution\n        while (await timer.WaitForNextTickAsync(ct))\n        {\n            logger.LogInformation(\"Heartbeat ping at {Time}\", timeProvider.GetUtcNow());\n        }\n    }\n}",
          "Pro tip: Always flow 'CancellationToken' parameters through all async method signatures in your backend architecture."),
        DC("Cancellation in Managed Threads Guide", "https://learn.microsoft.com/en-us/dotnet/standard/threading/cancellation-in-managed-threads", "Microsoft"),
        YT(".NET 8 TimeProvider & PeriodicTimer Deep Dive", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Cancellation Tokens", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test PeriodicTimer in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Cooperative Cancellation Model",
          subtitle: "CancellationTokenSource, CancellationToken, and Non-Violent Termination",
          content: ".NET employs a cooperative cancellation model. Operations are never abruptly aborted or killed; rather, callers signal intent, and workers cooperatively terminate gracefully.\n\nMechanics of Cooperative Cancellation:\n1. CancellationTokenSource (CTS): The originator and controller of cancellation (calls cts.Cancel() or cts.CancelAfter()).\n2. CancellationToken (CT): A lightweight value-type struct passed to worker methods to check cancellation status.\n3. ThrowIfCancellationRequested(): Throws OperationCanceledException if cancellation was signaled, enabling clean stack unwinding.",
          codeSnippet: `public async Task ProcessBatchDataAsync(List<string> items, CancellationToken ct)
{
    foreach (var item in items)
    {
        // Cooperative check: abort if cancellation requested!
        ct.ThrowIfCancellationRequested();

        await ProcessSingleItemAsync(item, ct);
    }
}

// Caller Usage:
using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(10));
await ProcessBatchDataAsync(largeDataList, cts.Token);`,
          keyTakeaways: [
            "Cancellation in .NET is cooperative, preventing corrupt state and unreleased resources.",
            "CancellationToken is a lightweight stack-allocated struct.",
            "Calling 'ct.ThrowIfCancellationRequested()' terminates processing via OperationCanceledException."
          ],
          proTip: "In ASP.NET Core Minimal APIs or Controllers, always accept 'CancellationToken cancellationToken' (bound to HttpContext.RequestAborted) so client disconnects abort backend database queries immediately."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Linked Cancellation Tokens & Timeout Cascades",
          subtitle: "Combining User Aborts and Hard Timeouts with CreateLinkedTokenSource",
          content: "Often an operation needs to cancel if EITHER the user cancels OR a hard timeout expires.\n\nLinked Token Sources:\n- 'CancellationTokenSource.CreateLinkedTokenSource(token1, token2)': Produces a child CTS that triggers when ANY parent token signals cancellation.\n- Essential for combining client disconnect tokens with service timeout policies.",
          codeSnippet: `public async Task<byte[]> FetchWithTimeoutAsync(HttpClient client, string url, CancellationToken clientToken)
{
    // Hard 5-second timeout source
    using var timeoutCts = new CancellationTokenSource(TimeSpan.FromSeconds(5));

    // Linked Token: Triggers on Client Disconnect OR 5s Timeout!
    using var linkedCts = CancellationTokenSource.CreateLinkedTokenSource(clientToken, timeoutCts.Token);

    return await client.GetByteArrayAsync(url, linkedCts.Token);
}`,
          keyTakeaways: [
            "CreateLinkedTokenSource joins multiple cancellation tokens into a single unified token.",
            "Triggers cancellation when the first token in the group fires.",
            "Always dispose CancellationTokenSource instances using 'using' statements."
          ],
          proTip: "In .NET 8, you can use 'CancellationTokenSource.CreateLinkedTokenSource(token)' with timeout overloads for even cleaner syntax."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: PeriodicTimer (.NET 6+) & Drift-Free Loops",
          subtitle: "Replacing System.Threading.Timer and Thread.Sleep in Background Services",
          content: "Prior to .NET 6, writing periodic background loops required System.Threading.Timer or 'Task.Delay' loops, which suffered from timer drift and complex cancellation.\n\nWhy PeriodicTimer is Superior:\n- 'while (await timer.WaitForNextTickAsync(ct))': Drift-free asynchronous periodic tick generator.\n- Automatically skips missed ticks if processing duration exceeds the timer interval.\n- Perfectly integrated with async/await and CancellationToken.",
          codeSnippet: `public class DatabaseCleanupWorker : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Drift-free 1-hour interval timer
        using var timer = new PeriodicTimer(TimeSpan.FromHours(1));

        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            await PurgeExpiredSessionsAsync();
        }
    }

    private async Task PurgeExpiredSessionsAsync() => await Task.CompletedTask;
}`,
          keyTakeaways: [
            "PeriodicTimer provides drift-free async periodic execution.",
            "WaitForNextTickAsync returns false when the timer or cancellation token cancels.",
            "Standard pattern for IHostedService and BackgroundService in ASP.NET Core."
          ],
          proTip: "Dispose the PeriodicTimer when terminating background workers to stop internal timer thread callbacks."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: TimeProvider & FakeTimeProvider in .NET 8",
          subtitle: "Deterministic Time Abstraction for Flawless Unit Testing",
          content: ".NET 8 introduced System.TimeProvider, abstracting DateTimeOffset.UtcNow, Stopwatch, and Timers behind a testable abstraction.\n\nBenefits of TimeProvider:\n1. Dependency Injection: Inject TimeProvider into services instead of calling static DateTime.UtcNow.\n2. FakeTimeProvider (Microsoft.Extensions.TimeProvider.Testing): In unit tests, you can advance time programmatically ('timeProvider.Advance(TimeSpan.FromMinutes(30))') to test timeouts and token expiration instantly without real delays!",
          codeSnippet: `// 1. Service injecting TimeProvider (.NET 8)
public class TokenValidator(TimeProvider timeProvider)
{
    public bool IsExpired(DateTimeOffset expiry) => timeProvider.GetUtcNow() > expiry;
}

// 2. Fast-Forward Unit Test (Zero Real-World Waiting!)
// var fakeTime = new FakeTimeProvider();
// var validator = new TokenValidator(fakeTime);
// fakeTime.Advance(TimeSpan.FromDays(2)); // Instantly fast forwards time!
// Assert.True(validator.IsExpired(DateTimeOffset.UtcNow.AddDays(1)));`,
          keyTakeaways: [
            "TimeProvider abstracts system clock, timestamps, and timers in .NET 8.",
            "Eliminates flaky, slow unit tests that relied on Task.Delay.",
            "FakeTimeProvider allows instant time advancement in xUnit test suites."
          ],
          proTip: "Register TimeProvider.System in production DI: 'services.AddSingleton(TimeProvider.System);'."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Cancellation Callback Registrations",
          subtitle: "Registering Resource Cleanup Hooks on Cancellation Signals",
          content: "When an operation is cancelled, you may need to close network sockets, delete temporary files, or notify external actors.\n\nCancellationToken.Register:\n- Registers an Action callback invoked immediately when cancellation is triggered.\n- Returns a CancellationTokenRegistration that MUST be disposed when the operation finishes to unregister the callback.",
          codeSnippet: `public async Task DownloadFileWithCleanupAsync(string tempFilePath, CancellationToken ct)
{
    // Register cleanup callback on cancellation
    using var reg = ct.Register(() => {
        Console.WriteLine("Cancellation signaled: Deleting temp file...");
        if (File.Exists(tempFilePath)) File.Delete(tempFilePath);
    });

    await DownloadLargeBinaryAsync(tempFilePath, ct);
}

private async Task DownloadLargeBinaryAsync(string path, CancellationToken ct) => await Task.CompletedTask;`,
          keyTakeaways: [
            "ct.Register executes cleanup callbacks when cancellation triggers.",
            "Always wrap CancellationTokenRegistration in a 'using' statement.",
            "Guarantees that aborted operations clean up partial temporary resources."
          ],
          proTip: "Keep cancellation registration callbacks fast and non-blocking to prevent stalling the thread signaling cancellation."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What type is CancellationToken in .NET?", options: ["A reference class", "A lightweight value-type struct", "An interface", "A delegate"], correctAnswer: 1 },
          { id: "q2", question: "What method on CancellationToken throws OperationCanceledException if cancellation was signaled?", options: ["ct.Cancel()", "ct.ThrowIfCancellationRequested()", "ct.Abort()", "ct.Kill()"], correctAnswer: 1 },
          { id: "q3", question: "What does CancellationTokenSource.CreateLinkedTokenSource do?", options: ["Creates a linked list of tokens", "Creates a composite token that triggers if ANY of the parent tokens cancel", "Compresses tokens", "Shares tokens across servers"], correctAnswer: 1 },
          { id: "q4", question: "Which timer introduced in .NET 6 provides drift-free async periodic loops for background services?", options: ["System.Windows.Forms.Timer", "PeriodicTimer", "System.Threading.Timer", "ThreadTimer"], correctAnswer: 1 },
          { id: "q5", question: "What major abstraction introduced in .NET 8 replaces static DateTime.UtcNow and enables fast-forward time testing?", options: ["TimeMachine", "TimeProvider", "SystemClock", "ClockManager"], correctAnswer: 1 },
          { id: "q6", question: "How do you trigger cancellation on a CancellationTokenSource after a specific duration?", options: ["cts.CancelAfter(TimeSpan)", "cts.Sleep(TimeSpan)", "cts.Expire(TimeSpan)", "cts.Kill(TimeSpan)"], correctAnswer: 0 },
          { id: "q7", question: "Why is cancellation in .NET designed to be 'cooperative' rather than forceful thread aborts?", options: ["It prevents corrupted state, deadlocks, and unreleased native memory resources", "It requires fewer CPU cycles", "It works only on Windows", "It is easier to type"], correctAnswer: 0 },
          { id: "q8", question: "In ASP.NET Core, what property on HttpContext provides the cancellation token for client disconnects?", options: ["HttpContext.ClientCanceled", "HttpContext.RequestAborted", "HttpContext.AbortToken", "HttpContext.Cancel"], correctAnswer: 1 },
          { id: "q9", question: "What testing class allows programmatic time advancement in .NET 8 unit tests without real delays?", options: ["MockTimer", "FakeTimeProvider", "TestClock", "VirtualTime"], correctAnswer: 1 },
          { id: "q10", question: "What should you do with a CancellationTokenRegistration returned from ct.Register()?", options: ["Ignore it", "Dispose it using 'using' or Dispose() to avoid memory leaks", "Serialize it to JSON", "Send it over HTTP"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "23. Async Streams (IAsyncEnumerable<T>) & System.Threading.Channels",
      detail: "Master streaming and reactive data pipelines: IAsyncEnumerable<T>, async yield return, consuming streams with 'await foreach', [EnumeratorCancellation], Linq.Async, and System.Threading.Channels (high-performance unbounded/bounded producer-consumer queues).",
      tags: ["IAsyncEnumerable", "Async Streams", "await foreach", "Channels", "Producer-Consumer", "EnumeratorCancellation"],
      key: ["IAsyncEnumerable<T>", "await foreach", "Channel<T> (Bounded/Unbounded)", "Producer-Consumer Pattern"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Real-Time LLM Token Streaming & Channel Ingestion Pipeline",
          "Streaming AI completions and high-speed IoT ingestion: 'IAsyncEnumerable<string>' streams generative AI tokens to web clients chunk-by-chunk via Server-Sent Events (SSE) with minimal memory footprint, while Channel<SensorEvent> buffers millions of sensor readings between ingestion and database workers.",
          "Analogy: Standard Task<List<T>> is like ordering 100 pizzas and waiting until all 100 are baked before eating anything. IAsyncEnumerable<T> is like a sushi conveyor belt (await foreach)—each sushi roll is consumed the millisecond the chef prepares it.",
          "// High-Performance Channel Producer-Consumer Pipeline\nvar channel = Channel.CreateBounded<LogMessage>(new BoundedChannelOptions(10_000) {\n    FullMode = BoundedChannelFullMode.Wait\n});\n\n// Producer: Writes items without blocking\nawait channel.Writer.WriteAsync(new LogMessage(\"User logged in\"));\n\n// Consumer: Reads items as they arrive asynchronously\nawait foreach (var message in channel.Reader.ReadAllAsync())\n{\n    await ProcessLogAsync(message);\n}",
          "Pro tip: Always use Bounded Channels with 'BoundedChannelFullMode.Wait' in production to introduce backpressure and prevent OutOfMemoryExceptions when producers outpace consumers."),
        DC("Async Streams in C# Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/generate-consume-asynchronous-stream", "Microsoft"),
        YT("C# Channels & IAsyncEnumerable Deep Dive", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Async Streams", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test Channels in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: IAsyncEnumerable<T> & Async Yield Return",
          subtitle: "Pull-Based Asynchronous Data Streaming with Minimal Memory Footprint",
          content: "Introduced in C# 8, IAsyncEnumerable<T> combines async programming with iterator sequences, enabling pull-based streaming of data chunks as they become available.\n\nHow Async Streams Work:\n1. Yield Return: Generates items lazily using 'yield return item'.\n2. Asynchronous Iteration: The producer can perform async I/O (e.g. database reads, API streaming) before yielding each individual item.\n3. Flat Memory Footprint: Never buffers the entire dataset in RAM.",
          codeSnippet: `using System.Runtime.CompilerServices;

// Async Stream Generator
public async IAsyncEnumerable<int> GenerateDataStreamAsync(
    int count,
    [EnumeratorCancellation] CancellationToken ct = default)
{
    for (int i = 1; i <= count; i++)
    {
        ct.ThrowIfCancellationRequested();
        await Task.Delay(200, ct); // Simulate async network I/O
        yield return i;            // Stream item immediately!
    }
}`,
          keyTakeaways: [
            "IAsyncEnumerable<T> streams items asynchronously one by one.",
            "Combines 'async' and 'yield return' keywords in a single method.",
            "Eliminates the memory spike of loading millions of records into a List<T>."
          ],
          proTip: "Use IAsyncEnumerable<T> when streaming large database queries with EF Core (.AsAsyncEnumerable()) to stream rows directly to client responses."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Consuming Streams with 'await foreach'",
          subtitle: "Iterating Asynchronous Sequences and Passing Cancellation Tokens",
          content: "To consume an IAsyncEnumerable<T>, C# provides the 'await foreach' statement.\n\nConsuming Rules:\n1. 'await foreach (var item in stream)': Asynchronously awaits the next available element.\n2. WithCancellation(ct): Attaches a cancellation token to the stream consumer.\n3. Terminates automatically when MoveNextAsync() returns false.",
          codeSnippet: `public async Task ConsumeStreamAsync(CancellationToken ct)
{
    var stream = GenerateDataStreamAsync(10);

    // Asynchronously consume items as they arrive!
    await foreach (int number in stream.WithCancellation(ct))
    {
        Console.WriteLine($"Received streamed item: {number}");
    }
}`,
          keyTakeaways: [
            "'await foreach' is the standard consumer syntax for IAsyncEnumerable<T>.",
            "Use '.WithCancellation(ct)' to pass cancellation tokens to the enumerator.",
            "Maintains zero memory buffering throughout the processing loop."
          ],
          proTip: "Combine IAsyncEnumerable with ASP.NET Core controllers to stream Server-Sent Events (SSE) or JSON array fragments directly to frontend web applications."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: System.Threading.Channels (Producer-Consumer)",
          subtitle: "Ultra-High-Throughput Thread-Safe Asynchronous Queues",
          content: "System.Threading.Channels provides high-performance data communication channels between producer and consumer components.\n\nChannel Architecture:\n1. Channel.CreateBounded<T>(capacity): Fixed capacity queue providing backpressure.\n2. Channel.CreateUnbounded<T>(): Uncapped memory queue.\n3. ChannelWriter<T>: Asynchronous producer interface (WriteAsync, TryWrite).\n4. ChannelReader<T>: Asynchronous consumer interface (ReadAsync, ReadAllAsync).",
          codeSnippet: `using System.Threading.Channels;

// 1. Create Bounded Channel with Backpressure
var channel = Channel.CreateBounded<string>(new BoundedChannelOptions(100) {
    FullMode = BoundedChannelFullMode.Wait,
    SingleWriter = false,
    SingleReader = true
});

// 2. Producer Task
_ = Task.Run(async () => {
    for (int i = 0; i < 10; i++)
        await channel.Writer.WriteAsync($"Item {i}");
    channel.Writer.Complete(); // Signal completion
});

// 3. Consumer Task
await foreach (string item in channel.Reader.ReadAllAsync())
{
    Console.WriteLine($"Processed: {item}");
}`,
          keyTakeaways: [
            "Channels outperform BlockingCollection and ConcurrentQueue in async pipelines.",
            "Channel.Writer and Channel.Reader decouple producers from consumers cleanly.",
            "Complete() signals the reader that no more data will be written."
          ],
          proTip: "Set 'SingleReader = true' or 'SingleWriter = true' in ChannelOptions when applicable to allow the runtime to unlock specialized lock-free queue optimizations."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Backpressure & BoundedChannelFullMode",
          subtitle: "Protecting Systems from Memory Exhaustion Under Heavy Load",
          content: "When producers generate items faster than consumers can process them, unbounded queues will eventually exhaust RAM and crash with OutOfMemoryException.\n\nBackpressure Options (BoundedChannelFullMode):\n1. Wait: The producer's WriteAsync awaits until space becomes available in the channel (True Backpressure!).\n2. DropOldest: Drops the oldest item in the queue to make room for newest.\n3. DropNewest: Drops the incoming item.\n4. DropWrite: Silently drops the write.",
          codeSnippet: `var options = new BoundedChannelOptions(5_000)
{
    // Wait introduces backpressure — slows down producer gracefully!
    FullMode = BoundedChannelFullMode.Wait
};

var resilientChannel = Channel.CreateBounded<TelemetryEvent>(options);`,
          keyTakeaways: [
            "Backpressure prevents high-speed producers from overwhelming slow consumers.",
            "BoundedChannelFullMode.Wait pauses producers safely when buffers fill.",
            "Crucial for high-volume message ingestion and webhook processing systems."
          ],
          proTip: "Use DropOldest for live video frame feeds or real-time UI stock charts where only the newest data point matters."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Linq.Async & Transforming Async Streams",
          subtitle: "Applying Where, Select, and Batching Operators over IAsyncEnumerable",
          content: "The System.Linq.Async package brings the full suite of LINQ operators to IAsyncEnumerable<T>.\n\nQuerying Async Streams:\n- Supports Where, Select, SelectAwait (async mapping functions), Take, and Skip.\n- Operates in a pure streaming fashion without materializing intermediate lists.",
          codeSnippet: `// Using System.Linq.Async
IAsyncEnumerable<int> rawStream = GenerateDataStreamAsync(100);

// Filter and transform asynchronously in a streaming pipeline!
IAsyncEnumerable<string> transformed = rawStream
    .Where(x => x % 2 == 0)
    .Select(x => $"Streamed Even Number: {x}");

await foreach (var item in transformed)
{
    Console.WriteLine(item);
}`,
          keyTakeaways: [
            "System.Linq.Async enables declarative LINQ queries directly over async streams.",
            "SelectAwait allows calling asynchronous methods on each streamed element.",
            "Pipelines remain lazy and memory-efficient throughout execution."
          ],
          proTip: "Use System.Linq.Async in data transformation pipelines to keep memory usage constant regardless of file or dataset size."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What interface in C# 8 represents a pull-based asynchronous stream of data?", options: ["IObservable<T>", "IAsyncEnumerable<T>", "IStream<T>", "IAsyncCollection<T>"], correctAnswer: 1 },
          { id: "q2", question: "What C# statement is used to consume an IAsyncEnumerable<T> stream?", options: ["for each", "await foreach", "async for", "stream foreach"], correctAnswer: 1 },
          { id: "q3", question: "What attribute is applied to a CancellationToken parameter in an IAsyncEnumerable generator method?", options: ["[StreamCancel]", "[EnumeratorCancellation]", "[CancelToken]", "[AsyncCancel]"], correctAnswer: 1 },
          { id: "q4", question: "What is System.Threading.Channels in .NET?", options: ["A TV streaming protocol", "An ultra-high-performance asynchronous queue for producer-consumer pipelines", "A database connector", "A network socket wrapper"], correctAnswer: 1 },
          { id: "q5", question: "What BoundedChannelFullMode causes WriteAsync to asynchronously wait when the channel queue is full?", options: ["BoundedChannelFullMode.DropOldest", "BoundedChannelFullMode.Wait", "BoundedChannelFullMode.ThrowException", "BoundedChannelFullMode.Ignore"], correctAnswer: 1 },
          { id: "q6", question: "Why is BoundedChannelFullMode.Wait critical for system stability under heavy load?", options: ["It compresses data", "It introduces Backpressure, preventing producers from exhausting system memory", "It runs on CPU cache", "It restarts workers"], correctAnswer: 1 },
          { id: "q7", question: "How does a Channel producer signal to consumers that no more items will be sent?", options: ["channel.Writer.Complete()", "channel.Close()", "channel.Dispose()", "channel.Stop()"], correctAnswer: 0 },
          { id: "q8", question: "What is the primary memory advantage of IAsyncEnumerable over Task<List<T>> for large datasets?", options: ["It stores data on GPU", "It streams items one at a time with flat memory usage instead of buffering the entire dataset in RAM", "It uses string pooling", "It disables GC allocations"], correctAnswer: 1 },
          { id: "q9", question: "Can a method returning IAsyncEnumerable<T> use both 'await' and 'yield return'?", options: ["Yes, that is the core design of async streams", "No, yield return cannot be used in async methods", "Only in .NET Framework", "Only if marked unsafe"], correctAnswer: 0 },
          { id: "q10", question: "What channel option optimization should be enabled if only a single thread/task will consume from the channel?", options: ["SingleConsumer = true", "SingleReader = true", "OneReader = 1", "Exclusive = true"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "24. Threading, Concurrency, Synchronization & ThreadPool Architecture",
      detail: "Master multithreading and concurrency: CLR ThreadPool architecture, Task.Run vs Thread, Parallel.ForEachAsync (.NET 6+), Synchronization Primitives (SemaphoreSlim for async throttling, Monitor/lock, ReaderWriterLockSlim, Interlocked atomic operations, Mutex, AutoResetEvent), and avoiding Race Conditions & Deadlocks.",
      tags: ["Threading", "ThreadPool", "Parallel.ForEachAsync", "SemaphoreSlim", "lock", "Interlocked", "Deadlocks"],
      key: ["Parallel.ForEachAsync (.NET 6+)", "SemaphoreSlim Async Throttling", "Interlocked Atomic Operations", "Monitor & lock"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Rate-Limited Web Crawler & Atomic Metrics Counter",
          "Building a high-concurrency web crawler: Parallel.ForEachAsync (.NET 6+) orchestrates processing 100,000 URLs with controlled MaxDegreeOfParallelism, SemaphoreSlim throttles external API concurrency to 10 concurrent requests without thread blocking, and Interlocked.Increment tracks processed counts with lock-free atomic hardware instructions.",
          "Analogy: Interlocked operations are like a mechanical turnstile at a subway station (atomic, lock-free, zero waiting). SemaphoreSlim is like a bouncer at an exclusive club allowing exactly 10 guests inside at any time.",
          "// Parallel.ForEachAsync (.NET 6+) & SemaphoreSlim Throttling\npublic async Task ProcessUrlsAsync(List<string> urls, CancellationToken ct)\n{\n    var options = new ParallelOptions {\n        MaxDegreeOfParallelism = 10, // Throttles concurrency to 10 parallel tasks\n        CancellationToken = ct\n    };\n\n    await Parallel.ForEachAsync(urls, options, async (url, token) => {\n        await DownloadAndIndexAsync(url, token);\n    });\n}",
          "Pro tip: Never use 'lock' around async operations (it causes compile errors); use 'SemaphoreSlim(1, 1)' and 'await semaphore.WaitAsync()' instead for async mutual exclusion."),
        DC("Managed Threading Guide", "https://learn.microsoft.com/en-us/dotnet/standard/threading/", "Microsoft"),
        YT("C# Concurrency & SemaphoreSlim Masterclass", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Concurrency Track", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test Parallel.ForEachAsync in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The CLR ThreadPool & Work-Stealing Queue",
          subtitle: "Managed Thread Management and ThreadPool Scaling",
          content: "Creating OS threads is expensive (each thread allocates ~1MB of stack memory and requires kernel context switches).\n\nCLR ThreadPool Architecture:\n1. Global vs Local Queues: Work is dispatched to a global queue; each worker thread possesses a local work-stealing queue.\n2. Hill-Climbing Algorithm: The CLR monitors throughput and dynamically injects or retires threads to maximize CPU utilization without causing thrashing.\n3. Task.Run: Dispatches CPU-bound computational work to the ThreadPool.",
          codeSnippet: `// Offload heavy CPU computation to CLR ThreadPool
public async Task<byte[]> ProcessImageAsync(byte[] rawBytes)
{
    return await Task.Run(() => {
        // CPU-Intensive Image Filtering Algorithm
        return ApplyGaussianFilter(rawBytes);
    });
}

private byte[] ApplyGaussianFilter(byte[] data) => data;`,
          keyTakeaways: [
            "The CLR ThreadPool reuses worker threads to eliminate thread creation overhead.",
            "Uses a work-stealing algorithm to balance workloads across CPU cores.",
            "Use Task.Run for CPU-bound computations, NOT for I/O operations."
          ],
          proTip: "Never call Thread.Sleep() on ThreadPool threads as it ties up worker threads; always use 'await Task.Delay()'."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Parallel.ForEachAsync in .NET 6+",
          subtitle: "High-Throughput Asynchronous Parallel Processing with Controlled Concurrency",
          content: "Prior to .NET 6, running async tasks in parallel required complex Task.WhenAll batching.\n\nParallel.ForEachAsync:\n- Processes collections in parallel with full support for async/await delegates.\n- Controlled Concurrency: 'MaxDegreeOfParallelism' prevents overwhelming downstream databases or APIs.\n- Built-in CancellationToken support.",
          codeSnippet: `List<int> userIds = Enumerable.Range(1, 1000).ToList();

var parallelOptions = new ParallelOptions
{
    MaxDegreeOfParallelism = Environment.ProcessorCount, // Auto-scale to CPU cores
    CancellationToken = CancellationToken.None
};

// Asynchronously process 1000 users in parallel with bounded concurrency!
await Parallel.ForEachAsync(userIds, parallelOptions, async (id, ct) =>
{
    await SendMonthlyStatementEmailAsync(id, ct);
});

async Task SendMonthlyStatementEmailAsync(int id, CancellationToken ct) => await Task.CompletedTask;`,
          keyTakeaways: [
            "Parallel.ForEachAsync (.NET 6+) is the standard for async parallel processing.",
            "MaxDegreeOfParallelism caps the number of concurrent in-flight tasks.",
            "Combines parallel execution with non-blocking async/await delegates."
          ],
          proTip: "Set MaxDegreeOfParallelism to 2-4x CPU core count for I/O bound work, and 1x CPU core count for CPU bound work."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: SemaphoreSlim for Asynchronous Synchronization",
          subtitle: "Async-Compatible Mutual Exclusion and Resource Throttling",
          content: "The C# 'lock' statement cannot be used across 'await' calls because threads can change across continuations.\n\nSemaphoreSlim Solution:\n1. Async Mutual Exclusion: 'SemaphoreSlim(1, 1)' acts as an async-compatible lock.\n2. Concurrency Throttling: 'SemaphoreSlim(10, 10)' allows up to 10 concurrent callers.\n3. 'await semaphore.WaitAsync(ct)': Asynchronously awaits access without blocking OS threads.",
          codeSnippet: `public class RateLimitedApiClient
{
    // Allow maximum 5 concurrent HTTP calls
    private readonly SemaphoreSlim _semaphore = new(5, 5);

    public async Task<string> CallApiAsync(string endpoint, CancellationToken ct)
    {
        // Asynchronously wait for an open slot!
        await _semaphore.WaitAsync(ct);
        try
        {
            return await ExecuteHttpCallAsync(endpoint, ct);
        }
        finally
        {
            // CRITICAL: Always release in finally block!
            _semaphore.Release();
        }
    }

    private async Task<string> ExecuteHttpCallAsync(string url, CancellationToken ct) => await Task.FromResult("OK");
}`,
          keyTakeaways: [
            "SemaphoreSlim is the async replacement for 'lock' statements.",
            "WaitAsync() suspends asynchronously without blocking threads.",
            "Always call 'Release()' inside a finally block to prevent permanent deadlocks."
          ],
          proTip: "Use SemaphoreSlim(1, 1) to protect shared async caches or connection handshakes from stampeding herd issues."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Lock-Free Atomic Operations (Interlocked)",
          subtitle: "Hardware-Level CPU Atomic Instructions for Maximum Performance",
          content: "When multiple threads update primitive counters or references, locking introduces thread contention overhead.\n\nSystem.Threading.Interlocked:\n- Uses hardware-level CPU atomic instructions (BUS lock / CMPXCHG).\n- Zero thread blocking and zero context switching.\n- Methods: Interlocked.Increment, Decrement, Add, Exchange, and CompareExchange.",
          codeSnippet: `public class HighThroughputMetrics
{
    private long _totalRequests;
    private long _totalErrorCount;

    // Lock-Free Atomic Increments (Hardware Speed!)
    public void RecordRequest() => Interlocked.Increment(ref _totalRequests);
    public void RecordError() => Interlocked.Increment(ref _totalErrorCount);

    public long TotalRequests => Interlocked.Read(ref _totalRequests);
}`,
          keyTakeaways: [
            "Interlocked executes atomic operations directly in CPU hardware.",
            "Eliminates locking overhead for counters, flags, and pointer swaps.",
            "Substantially faster than Monitor or lock for simple primitive updates."
          ],
          proTip: "Use 'Interlocked.CompareExchange' to implement optimistic lock-free state updates and concurrent linked data structures."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Race Conditions, Deadlocks & Thread Safety",
          subtitle: "Diagnosing Synchronization Bugs and Lock Acquisition Ordering",
          content: "Concurrency introduces complex failure modes:\n\n1. Race Condition: Occurs when output depends on non-deterministic thread execution timing.\n2. Deadlock: Occurs when Thread A holds Lock 1 and waits for Lock 2, while Thread B holds Lock 2 and waits for Lock 1 (circular dependency).\n3. Prevention: Always acquire multiple locks in a consistent, global alphanumeric order across your entire codebase.",
          codeSnippet: `// DEADLOCK PREVENTION: Always acquire locks in consistent ordering!
public class AccountTransferService
{
    public void Transfer(Account from, Account to, decimal amount)
    {
        // Enforce consistent locking order by Account ID!
        Account first = from.Id < to.Id ? from : to;
        Account second = from.Id < to.Id ? to : from;

        lock (first)
        {
            lock (second)
            {
                from.Balance -= amount;
                to.Balance += amount;
            }
        }
    }
}

public class Account { public int Id { get; set; } public decimal Balance { get; set; } }`,
          keyTakeaways: [
            "Race conditions corrupt data when concurrent threads write unsynchronized state.",
            "Deadlocks freeze execution when circular lock dependencies occur.",
            "Enforce strict lock acquisition ordering to mathematically eliminate deadlocks."
          ],
          proTip: "In modern C#, avoid raw thread management; leverage async/await, Channels, and SemaphoreSlim for clean concurrent architecture."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Why can't the C# 'lock' statement be used across 'await' expressions?", options: ["lock is too slow", "Threads can change across await continuations, violating thread affinity required by Monitor/lock", "lock requires unsafe code", "lock only works on integers"], correctAnswer: 1 },
          { id: "q2", question: "What synchronization primitive provides an async-compatible 'WaitAsync()' for mutual exclusion?", options: ["Monitor", "SemaphoreSlim", "Mutex", "AutoResetEvent"], correctAnswer: 1 },
          { id: "q3", question: "What method introduced in .NET 6 executes async iterations across a collection in parallel with controlled concurrency?", options: ["Parallel.ForEachAsync", "Task.ParallelAll", "Collection.AsyncParallel", "ThreadPool.MapAsync"], correctAnswer: 0 },
          { id: "q4", question: "What class provides hardware-level atomic operations (e.g. Increment, CompareExchange) without locking?", options: ["System.Threading.Interlocked", "System.Atomic", "System.HardwareLock", "System.Threading.Direct"], correctAnswer: 0 },
          { id: "q5", question: "What is the CLR ThreadPool?", options: ["A swimming pool for programmers", "A managed pool of reusable worker threads managed by the CLR to avoid OS thread creation overhead", "A database connection pool", "A cloud server cluster"], correctAnswer: 1 },
          { id: "q6", question: "What algorithm does the CLR ThreadPool use to dynamically optimize thread counts based on throughput?", options: ["Binary Search", "Hill-Climbing Algorithm", "Dijkstra's Algorithm", "Round Robin"], correctAnswer: 1 },
          { id: "q7", question: "How should you always release a SemaphoreSlim?", options: ["In a catch block", "Inside a 'finally' block to ensure release even if exceptions occur", "Let the Garbage Collector release it", "Call semaphore.Close()"], correctAnswer: 1 },
          { id: "q8", question: "What is a Deadlock in multithreading?", options: ["A thread crashing due to memory limits", "Two or more threads permanently blocked, each waiting for locks held by the other", "A thread running at 100% CPU", "A corrupted pointer"], correctAnswer: 1 },
          { id: "q9", question: "What is the recommended usage for Task.Run()?", options: ["For offloading heavy CPU-bound computation to the ThreadPool", "For wrapping I/O database calls", "For starting HTTP web servers", "For UI rendering"], correctAnswer: 0 },
          { id: "q10", question: "What is a Race Condition?", options: ["Fastest code wins a prize", "A bug where the final state depends on unpredictable thread execution timing and order", "A compiler benchmark", "A CPU overclocking mode"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "25. Memory Management, Span<T>, Memory<T>, stackalloc & Unsafe Code",
      detail: "Master zero-allocation high-performance memory: Span<T> & ReadOnlySpan<T> (stack-only contiguous memory slicers), Memory<T> & ReadOnlyMemory<T> (heap/async slicers), stackalloc (zero GC stack memory), ArrayPool<T> (reusable buffer pooling), and Unsafe Code (fixed statements, pointer arithmetic, sizeof, and P/Invoke interop).",
      tags: ["Span<T>", "Memory<T>", "ReadOnlySpan", "stackalloc", "ArrayPool", "Unsafe Code", "Pointers", "Zero Allocation"],
      key: ["Span<T> vs Memory<T>", "ReadOnlySpan Slicing (Zero Copy)", "ArrayPool<T>.Shared", "stackalloc (Stack Memory)"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Zero-Allocation High-Speed JSON Parser with ReadOnlySpan<char>",
          "Building a high-throughput network packet parser: Traditional string.Substring() allocates new heap strings on every split, causing GC thrashing. ReadOnlySpan<char> slices strings and byte buffers in-place with ZERO heap allocations, achieving 10x throughput and 0 bytes GC pressure.",
          "Analogy: Traditional string slicing is like photocopying every page of a book you want to quote (creates new paper waste). ReadOnlySpan is like placing a clear plastic magnifying window over the original page—you read the exact portion instantly without making any copies.",
          "// Zero-Allocation String Parsing with ReadOnlySpan<char>\npublic static (ReadOnlySpan<char> FirstName, ReadOnlySpan<char> LastName) ParseFullName(string fullName)\n{\n    ReadOnlySpan<char> span = fullName.AsSpan();\n    int spaceIndex = span.IndexOf(' ');\n    \n    if (spaceIndex == -1) return (span, ReadOnlySpan<char>.Empty);\n    \n    // Zero-copy slicing! Zero bytes allocated on Heap!\n    return (span[..spaceIndex], span[(spaceIndex + 1)..]);\n}",
          "Pro tip: Span<T> is a 'ref struct' (stack-only) and cannot cross async/await boundaries. Use 'Memory<T>' when you need to slice buffers across async operations."),
        DC("Memory and Span Guide in .NET", "https://learn.microsoft.com/en-us/dotnet/standard/memory-and-spans/", "Microsoft"),
        YT("Span<T> and Memory<T> Masterclass in C#", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Span & Memory Track", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test Span Slicing in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Span<T> & ReadOnlySpan<T> (Contiguous Memory Slicers)",
          subtitle: "Zero-Copy Slicing Across Arrays, Strings, and Native Pointers",
          content: "Span<T> is a stack-only 'ref struct' representing a contiguous region of arbitrary memory.\n\nKey Capabilities of Span<T>:\n1. Universal Memory View: Can point to managed arrays, unmanaged native heap memory, or stackalloc memory.\n2. Zero Copy Slicing: 'span.Slice(start, length)' or 'span[start..end]' creates a sub-view without copying a single byte or allocating heap memory.\n3. ReadOnlySpan<char>: Slices strings without calling string.Substring().",
          codeSnippet: `string header = "Content-Length: 1048576";

// Zero-allocation parsing via ReadOnlySpan<char>
ReadOnlySpan<char> span = header.AsSpan();
ReadOnlySpan<char> valuePart = span[16..]; // Slices "1048576" with 0 allocations!

int length = int.Parse(valuePart);
Console.WriteLine($"Parsed Length: {length} bytes");`,
          keyTakeaways: [
            "Span<T> provides a safe, type-safe contiguous memory window.",
            "Slicing operations are O(1) and allocate zero bytes of heap memory.",
            "Span<T> is a 'ref struct' and lives exclusively on the Stack."
          ],
          proTip: "Use 'ReadOnlySpan<char>' in all parsing, regex, and validation routines to eliminate string allocation overhead completely."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Memory<T> vs Span<T> in Asynchronous Code",
          subtitle: "Crossing Async Boundaries and Storing Slices in Heap Classes",
          content: "Because Span<T> is a stack-only 'ref struct', the C# compiler forbids placing Span<T> inside heap classes, fields, or across 'await' boundaries.\n\nMemory<T> Solution:\n- Memory<T> and ReadOnlyMemory<T> are standard structs that CAN reside on the Heap.\n- Can be stored in class fields, captured in async state machines, and passed across 'await' calls.\n- Use '.Span' property on Memory<T> when ready to do synchronous byte slicing.",
          codeSnippet: `public class AsyncBufferReader
{
    // Memory<byte> CAN be stored in a class field (unlike Span<byte>!)
    private readonly Memory<byte> _buffer = new byte[8192];

    public async Task<int> ReadAsync(Stream stream)
    {
        // Passed directly across async/await boundary!
        int bytesRead = await stream.ReadAsync(_buffer);
        
        // Convert to Span for fast synchronous slicing
        ReadOnlySpan<byte> dataSlice = _buffer.Span[..bytesRead];
        return bytesRead;
    }
}`,
          keyTakeaways: [
            "Span<T> cannot be used in async methods across await boundaries.",
            "Memory<T> is heap-compatible and safe for async pipelines.",
            "Call 'memory.Span' to get a high-speed Span for local slicing."
          ],
          proTip: "Rule of Thumb: Use Span<T> for synchronous algorithmic operations; use Memory<T> for async APIs and class field buffers."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Zero-Allocation Stack Memory (stackalloc)",
          subtitle: "Allocating Temporary Buffers Directly on the Execution Stack",
          content: "The 'stackalloc' keyword allocates memory directly on the execution stack instead of the managed heap.\n\nStackalloc Rules:\n1. Zero GC Pressure: The memory is instantly and automatically reclaimed when the method returns (zero garbage collection overhead!).\n2. Span Integration: 'Span<byte> buffer = stackalloc byte[256];' safe syntax without needing 'unsafe' code.\n3. Buffer Size Warning: Only use stackalloc for small buffers (<1KB) to prevent StackOverflowException.",
          codeSnippet: `public static void FormatUuid(Guid guid)
{
    // Safe stack allocation: 36 chars allocated directly on Stack!
    Span<char> buffer = stackalloc char[36];

    if (guid.TryFormat(buffer, out int charsWritten, "D"))
    {
        Console.WriteLine($"Formatted UUID on Stack: {buffer.ToString()}");
    }
}`,
          keyTakeaways: [
            "stackalloc allocates temporary buffers on the Stack with zero GC overhead.",
            "Automatically reclaimed when the method call frame pops.",
            "Keep stackalloc buffer sizes small (e.g. <512 bytes) to protect the Stack."
          ],
          proTip: "Use 'stackalloc' for formatting GUIDs, hashes, and small formatting strings in high-speed microservices."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Buffer Pooling with ArrayPool<T>",
          subtitle: "Reusing Large Byte Arrays to Eliminate Garbage Collection Churn",
          content: "Allocating and discarding large byte arrays (e.g. 64KB network buffers) causes severe Gen 2 / LOH GC pauses.\n\nArrayPool<T>.Shared:\n- A high-performance pool of reusable arrays managed by the CLR.\n- Rent: 'byte[] buffer = ArrayPool<byte>.Shared.Rent(minSize)'.\n- Return: 'ArrayPool<byte>.Shared.Return(buffer)' returns the array to the pool for reuse by subsequent requests.",
          codeSnippet: `using System.Buffers;

public async Task ProcessLargeStreamAsync(Stream stream)
{
    // Rent an array from the shared pool
    byte[] buffer = ArrayPool<byte>.Shared.Rent(65536);
    try
    {
        int bytesRead = await stream.ReadAsync(buffer, 0, buffer.Length);
        ProcessBytes(buffer.AsSpan(0, bytesRead));
    }
    finally
    {
        // CRITICAL: Always return rented buffer in finally block!
        ArrayPool<byte>.Shared.Return(buffer);
    }
}

private void ProcessBytes(ReadOnlySpan<byte> data) { }`,
          keyTakeaways: [
            "ArrayPool<T>.Shared rents reusable arrays to eliminate heap allocations.",
            "Always return rented arrays inside a 'finally' block.",
            "Note: Rented arrays may be larger than requested and contain stale data from previous operations."
          ],
          proTip: "Pass 'clearArray: true' when returning buffers if they contain sensitive user passwords or cryptographic keys."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Unsafe Code, Fixed Statements & Pointers",
          subtitle: "Direct Memory Manipulation and C-Style Native Interop",
          content: "When interacting with native C/C++ libraries or writing ultra-high-speed graphics/audio engines, C# allows raw pointer math inside 'unsafe' blocks.\n\nUnsafe Features:\n1. Pointers: 'byte* ptr' holds raw memory addresses.\n2. 'fixed' Statement: Pins a managed object in place so the Garbage Collector cannot move it during pointer operations.\n3. sizeof & P/Invoke: Interoperating with native OS DLLs (kernel32, libdl).",
          codeSnippet: `// Requires <AllowUnsafeBlocks>true</AllowUnsafeBlocks> in .csproj
public static unsafe void FastMemoryCopy(byte[] src, byte[] dst, int count)
{
    // Pin managed arrays in memory so GC does not relocate them
    fixed (byte* pSrc = src, pDst = dst)
    {
        Buffer.MemoryCopy(pSrc, pDst, dst.Length, count);
    }
}`,
          keyTakeaways: [
            "Unsafe blocks enable direct raw pointer arithmetic in C#.",
            "The 'fixed' statement pins managed heap objects to prevent GC relocation.",
            "Enables high-performance low-level systems programming and native OS interop."
          ],
          proTip: "Prefer Span<T> and Unsafe.AsPointer over raw pointers for 99% of tasks to retain CLR memory safety."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is Span<T> in C#?", options: ["A dynamic list", "A stack-only ref struct representing a contiguous region of arbitrary memory with zero-copy slicing", "A background thread", "A network socket"], correctAnswer: 1 },
          { id: "q2", question: "Why can't Span<T> be used as a field in a standard class or across an async/await expression?", options: ["Span is deprecated", "Span is a 'ref struct' that must live strictly on the Stack and cannot be placed on the Heap", "Span only works with integers", "Span is too large"], correctAnswer: 1 },
          { id: "q3", question: "What type should you use when you need Span-like slicing capabilities that CAN cross async/await boundaries?", options: ["Memory<T>", "Array<T>", "List<T>", "Buffer<T>"], correctAnswer: 0 },
          { id: "q4", question: "Where does memory allocated with 'stackalloc' reside?", options: ["Large Object Heap", "On the execution Stack (automatically reclaimed when the method returns)", "On GPU RAM", "In a cloud database"], correctAnswer: 1 },
          { id: "q5", question: "What is the primary benefit of ArrayPool<T>.Shared?", options: ["Encrypts arrays", "Rents and reuses large arrays to eliminate repetitive GC heap allocations and GC pause latency", "Sorts arrays automatically", "Compresses images"], correctAnswer: 1 },
          { id: "q6", question: "Why must rented arrays from ArrayPool<T> be returned in a 'finally' block?", options: ["To prevent array leaks in the pool", "To compile to WebAssembly", "To free OS file handles", "To trigger GC Gen 2"], correctAnswer: 0 },
          { id: "q7", question: "What statement pins a managed object in memory so the Garbage Collector cannot move it during pointer operations?", options: ["pin", "lock", "fixed", "freeze"], correctAnswer: 2 },
          { id: "q8", question: "What project setting must be enabled in .csproj to write 'unsafe' code and pointers in C#?", options: ["<AllowUnsafeBlocks>true</AllowUnsafeBlocks>", "<EnablePointers>1</EnablePointers>", "<NativeMode>true</NativeMode>", "<Unsafe>all</Unsafe>"], correctAnswer: 0 },
          { id: "q9", question: "What is the time complexity of slicing a ReadOnlySpan<T>?", options: ["O(n)", "O(1) constant time with zero heap allocation", "O(log n)", "O(n^2)"], correctAnswer: 1 },
          { id: "q10", question: "What method on string returns a zero-allocation ReadOnlySpan<char>?", options: ["str.ToSpan()", "str.AsSpan()", "str.Slice()", "str.ReadSpan()"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "26. Garbage Collector Architecture (Gen 0/1/2, LOH, POH), IDisposable & Finalizers",
      detail: "Master the .NET Garbage Collector: Generational GC (Gen 0, Gen 1, Gen 2), Large Object Heap (LOH > 85,000 bytes), Pinned Object Heap (POH in .NET 5+), Server vs Workstation GC, GC pause tuning, GC.Collect antipatterns, deterministic IDisposable / IAsyncDisposable patterns, and Finalizers (~Class).",
      tags: ["Garbage Collection", "GC Generations", "LOH", "POH", "IDisposable", "IAsyncDisposable", "Finalizers"],
      key: ["Generations 0, 1, 2", "Large Object Heap (LOH)", "Pinned Object Heap (POH)", "IDisposable & IAsyncDisposable"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Zero-Pause Microservice & Clean Resource Cleanup Architecture",
          "Tuning a high-frequency trading platform: Understanding that objects >85,000 bytes allocate directly on the LOH (leading to expensive Gen 2 full GC pauses) allows optimizing buffer sizes to stay in Gen 0 ephemeral segments, while implementing IAsyncDisposable guarantees database connections and sockets close without thread stalls.",
          "Analogy: Gen 0 is a desktop scratchpad (cleared every 5 minutes instantly in microseconds). Gen 1 is a desk drawer. Gen 2 is the deep basement archive (cleaning the basement requires pausing household activities). Keeping data short-lived keeps it in Gen 0 with zero noticeable pause.",
          "// Complete IDisposable & IAsyncDisposable Pattern\npublic class DatabaseSession : IDisposable, IAsyncDisposable\n{\n    private SqlConnection? _connection;\n    private bool _disposed;\n\n    public async ValueTask DisposeAsync()\n    {\n        if (!_disposed)\n        {\n            if (_connection != null) await _connection.DisposeAsync();\n            _disposed = true;\n            GC.SuppressFinalize(this);\n        }\n    }\n\n    public void Dispose()\n    {\n        if (!_disposed)\n        {\n            _connection?.Dispose();\n            _disposed = true;\n            GC.SuppressFinalize(this);\n        }\n    }\n}",
          "Pro tip: NEVER call 'GC.Collect()' in production applications! The CLR's self-tuning heuristics outperform manual collection triggers and manual calls cause severe thread stalls."),
        DC("Garbage Collection Fundamentals Guide", "https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/fundamentals", "Microsoft"),
        YT(".NET Garbage Collector Architecture & Tuning", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Resource Cleanup Track", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test IAsyncDisposable in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Generational Garbage Collector Model",
          subtitle: "Gen 0, Gen 1, Gen 2, Mark-Sweep-Compact, and Ephemeral Segments",
          content: "The .NET Garbage Collector is an automatic memory manager based on the generational hypothesis: newly allocated objects tend to have short lifespans, while older objects tend to live long.\n\nGC Generations:\n1. Generation 0 (Ephemeral): New small objects. Collected frequently and takes sub-milliseconds.\n2. Generation 1: Buffer zone between short-lived and long-lived objects.\n3. Generation 2: Long-lived objects (static singletons, caches). Full Gen 2 collections are the most expensive.\n4. Compaction: During collection, surviving objects are compacted to eliminate memory fragmentation.",
          codeSnippet: `// Memory allocation generational inspection
var shortLived = new object();
Console.WriteLine($"Generation: {GC.GetGeneration(shortLived)}"); // 0

// GC.GetTotalMemory reports managed heap footprint
long bytesAllocated = GC.GetTotalMemory(forceFullCollection: false);
Console.WriteLine($"Current Heap Footprint: {bytesAllocated:N0} bytes");`,
          keyTakeaways: [
            "The GC uses generations (Gen 0, 1, 2) to optimize collection frequency.",
            "Short-lived objects die in Gen 0 in sub-millisecond collections.",
            "Keep objects ephemeral or long-lived; avoid medium-lived objects that survive into Gen 2 unnecessarily."
          ],
          proTip: "Never call 'GC.Collect()' manually in production backend code; it disrupts the CLR's self-tuning compaction heuristics."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Large Object Heap (LOH) & Pinned Object Heap (POH)",
          subtitle: "Handling Objects >= 85,000 Bytes and Zero-Fragmentation Pinned Memory",
          content: "The CLR partitions managed memory into specialized heaps based on size and pinning requirements:\n\n1. Small Object Heap (SOH): Objects < 85,000 bytes (Gen 0, 1, 2).\n2. Large Object Heap (LOH): Objects >= 85,000 bytes (e.g. large arrays). Not compacted by default to prevent expensive memory copies, which can cause heap fragmentation.\n3. Pinned Object Heap (POH - .NET 5+): Dedicated heap for pinned objects (GC.AllocateArray<T>(size, pinned: true)), preventing pinned pointers from fragmenting the SOH.",
          codeSnippet: `// 1. Large Object Allocation (>= 85,000 bytes -> LOH!)
byte[] largeBuffer = new byte[100_000]; // Allocated directly onto LOH

// 2. Pinned Object Heap (.NET 5+) — Zero fragmentation!
byte[] pinnedBuffer = GC.AllocateArray<byte>(1024, pinned: true);`,
          keyTakeaways: [
            "Objects >= 85,000 bytes allocate directly onto the Large Object Heap (LOH).",
            "LOH allocations trigger Gen 2 collections more frequently.",
            "POH (.NET 5+) isolates pinned memory to eliminate SOH compaction fragmentation."
          ],
          proTip: "Use ArrayPool<T>.Shared to reuse large buffers and avoid triggering repetitive LOH allocations."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Workstation vs Server Garbage Collection",
          subtitle: "Optimizing for UI Responsiveness vs Multi-Core Cloud Server Throughput",
          content: "The .NET runtime offers two GC operating modes tuned for distinct workloads:\n\n1. Workstation GC:\n   • Optimized for low latency and UI responsiveness (desktop/mobile).\n   • Uses a single GC thread on CPU core.\n\n2. Server GC (Default in ASP.NET Core):\n   • Optimized for maximum throughput on multi-core cloud servers.\n   • Creates a dedicated GC heap and dedicated GC thread per logical CPU core.\n   • Collections run concurrently in parallel across all CPU cores.",
          codeSnippet: `// Configured in .csproj or runtimeconfig.json:
// <ServerGarbageCollection>true</ServerGarbageCollection>
// <ConcurrentGarbageCollection>true</ConcurrentGarbageCollection>

Console.WriteLine($"Is Server GC Active: {System.Runtime.GCSettings.IsServerGC}");
Console.WriteLine($"GC Latency Mode: {System.Runtime.GCSettings.LatencyMode}");`,
          keyTakeaways: [
            "Workstation GC prioritizes low latency on client devices.",
            "Server GC provisions a dedicated heap per CPU core for maximum cloud throughput.",
            "ASP.NET Core enables Server GC automatically on multi-core environments."
          ],
          proTip: "In containerized Docker / Kubernetes deployments, configure CPU limits properly so Server GC creates the optimal number of core heaps."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The Complete IDisposable & Finalizer Pattern",
          subtitle: "Deterministic Cleanup of Unmanaged OS Handles and Safe GC Suppression",
          content: "Unmanaged resources (file handles, database connections, native C pointers) require explicit deterministic release.\n\nStandard Disposal Pattern:\n1. IDisposable: Exposes 'void Dispose()' for deterministic cleanup.\n2. Finalizer (~ClassName): Safety net invoked by the GC finalizer thread if the consumer forgets to call Dispose().\n3. GC.SuppressFinalize(this): Informs the GC that resources are already cleaned up, removing the object from the finalization queue and eliminating double cleanup overhead.",
          codeSnippet: `public class NativeResourceManager : IDisposable
{
    private IntPtr _nativeHandle; // Unmanaged OS pointer
    private bool _disposed;

    public NativeResourceManager() { _nativeHandle = AllocateNativeResource(); }

    public void Dispose()
    {
        Dispose(true);
        GC.SuppressFinalize(this); // Remove from finalizer queue!
    }

    protected virtual void Dispose(bool disposing)
    {
        if (!_disposed)
        {
            if (disposing) { /* Release managed objects */ }
            if (_nativeHandle != IntPtr.Zero) { FreeNativeResource(_nativeHandle); _nativeHandle = IntPtr.Zero; }
            _disposed = true;
        }
    }

    // Finalizer (Safety Net)
    ~NativeResourceManager() { Dispose(false); }

    private IntPtr AllocateNativeResource() => IntPtr.Zero;
    private void FreeNativeResource(IntPtr h) { }
}`,
          keyTakeaways: [
            "IDisposable provides deterministic release of unmanaged OS resources.",
            "Finalizers act as safety nets if Dispose() was never called.",
            "GC.SuppressFinalize(this) removes objects from the finalization queue for performance."
          ],
          proTip: "Use 'SafeHandle' subclasses (e.g. SafeFileHandle) instead of writing custom finalizers."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: IAsyncDisposable & 'await using' (C# 8+)",
          subtitle: "Asynchronous Resource Disposal Without Thread Pool Stalls",
          content: "Closing network streams, database connections, or flushing message queues requires asynchronous I/O.\n\nIAsyncDisposable:\n- Exposes 'ValueTask DisposeAsync()'.\n- Consumed via the 'await using' statement.\n- Prevents blocking threads while waiting for socket disconnects or buffer flushes during object cleanup.",
          codeSnippet: `public class AsyncNetworkWriter : IAsyncDisposable
{
    private readonly FileStream _stream = new("audit.log", FileMode.Append);

    public async Task WriteLogAsync(string message)
    {
        byte[] bytes = System.Text.Encoding.UTF8.GetBytes(message + "\n");
        await _stream.WriteAsync(bytes);
    }

    public async ValueTask DisposeAsync()
    {
        // Asynchronously flush and close without blocking threads!
        await _stream.FlushAsync();
        await _stream.DisposeAsync();
        GC.SuppressFinalize(this);
    }
}

// Caller Usage:
await using (var writer = new AsyncNetworkWriter())
{
    await writer.WriteLogAsync("System startup");
} // DisposeAsync is awaited automatically here!`,
          keyTakeaways: [
            "IAsyncDisposable enables non-blocking asynchronous resource cleanup.",
            "Consumed via the 'await using' statement in C# 8+.",
            "Returns ValueTask to optimize synchronously completed disposals."
          ],
          proTip: "Always implement IAsyncDisposable on classes that hold network sockets, database connections, or unwritten file streams."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What are the three main generations in the .NET Garbage Collector?", options: ["Gen A, Gen B, Gen C", "Generation 0, Generation 1, and Generation 2", "Level 1, Level 2, Level 3", "Alpha, Beta, Release"], correctAnswer: 1 },
          { id: "q2", question: "What is the size threshold at which an object is allocated directly onto the Large Object Heap (LOH)?", options: ["1,024 bytes", "85,000 bytes", "1,000,000 bytes", "64,000 bytes"], correctAnswer: 1 },
          { id: "q3", question: "What is the Pinned Object Heap (POH) introduced in .NET 5?", options: ["A heap for passwords", "A dedicated heap for pinned objects to prevent pinned pointers from fragmenting the Small Object Heap", "A heap on the GPU", "A database heap"], correctAnswer: 1 },
          { id: "q4", question: "Why is manual invocation of 'GC.Collect()' discouraged in production backend microservices?", options: ["It crashes the operating system", "It interferes with the CLR's self-tuning heuristics and causes expensive, unnecessary thread pause stalls", "It deletes active objects", "It requires admin permissions"], correctAnswer: 1 },
          { id: "q5", question: "What does 'GC.SuppressFinalize(this)' do inside a Dispose() method?", options: ["Deletes the object immediately", "Informs the GC that cleanup is already complete, removing the object from the expensive finalization queue", "Restarts the garbage collector", "Pins the object in RAM"], correctAnswer: 1 },
          { id: "q6", question: "What C# statement consumes an IAsyncDisposable object with asynchronous cleanup?", options: ["async using", "await using", "using async", "dispose await"], correctAnswer: 1 },
          { id: "q7", question: "What is the primary difference between Workstation GC and Server GC?", options: ["Server GC allocates a dedicated heap and dedicated GC thread per CPU core for maximum multi-core cloud throughput", "Workstation GC is 10x faster", "Server GC is only for SQL databases", "There is no difference"], correctAnswer: 0 },
          { id: "q8", question: "Which generation contains newly allocated small objects and is collected in sub-milliseconds?", options: ["Generation 0", "Generation 1", "Generation 2", "Large Object Heap"], correctAnswer: 0 },
          { id: "q9", question: "What method does the IAsyncDisposable interface require implementing?", options: ["void Dispose()", "ValueTask DisposeAsync()", "Task CloseAsync()", "Task FinalizeAsync()"], correctAnswer: 1 },
          { id: "q10", question: "What is the purpose of a C# Finalizer (~MyClass)?", options: ["To speed up object creation", "To act as a safety net to clean up unmanaged resources if the developer forgot to call Dispose()", "To initialize static properties", "To serialize objects to JSON"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
