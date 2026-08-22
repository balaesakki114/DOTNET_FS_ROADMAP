import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, SB, EX, CH, CF, CP } from "./oopsHelpers";

export const OOPS_PHASE_2: Phase = {
  label: "Phase 2 — Advanced OOP: Object Relationships, Lifetime & Domain Modeling",
  subs: [
    {
      title: "5. Association, Aggregation, Composition & Object Coupling",
      detail: "Master the fundamental object relationship topologies: Association (Uses-A), Aggregation (Has-A with independent lifecycle), Composition (Contains-A with strict parent lifecycle ownership), High Cohesion vs Low Coupling, Connascence, and the Composition over Inheritance architectural pattern.",
      tags: ["Association", "Aggregation", "Composition", "Object Topologies", "Coupling & Cohesion", "Lifecycle Ownership"],
      key: ["Association vs Aggregation vs Composition", "Lifecycle & Ownership", "Composition over Inheritance", "Coupling Metrics"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Order Fulfillment, Warehouse Robotics & Microservices",
          "Designing an industrial logistics platform: A Customer 'Uses' a payment terminal (Association). A Warehouse 'Has' Autonomous Delivery Drones, but if the warehouse closes, drones can be reassigned to other fulfillment centers (Aggregation). An Order 'Contains' OrderLines; if the Order is canceled and deleted, its specific OrderLines cease to exist (Composition).",
          "Analogy: Association = You talking to a coworker (loose temporary interaction). Aggregation = A football team and its players (if the team disbands, players still exist and join other teams). Composition = A human body and its biological heart (the heart cannot independently survive or belong to multiple living bodies without transplantation).",
          "// Association, Aggregation, and Composition in C#\n// 1. Association (Uses-A / Temporary Dependency)\npublic class Printer\n{\n    public void PrintDocument(Document doc) => Console.WriteLine(doc.Text);\n}\n\n// 2. Aggregation (Has-A / Independent Lifecycle — Drones exist outside Warehouse)\npublic class Drone(string serialNumber) { public string SerialNumber => serialNumber; }\npublic class Warehouse(string code, List<Drone> initialDrones)\n{\n    private readonly List<Drone> _fleet = [..initialDrones];\n    public void AddDrone(Drone drone) => _fleet.Add(drone);\n    public Drone ReleaseDrone(string serial) { var d = _fleet.First(x => x.SerialNumber == serial); _fleet.Remove(d); return d; }\n}\n\n// 3. Composition (Contains-A / Shared Lifecycle — Invoice owns InvoiceLines exclusively)\npublic class Invoice\n{\n    private readonly List<InvoiceLine> _lines = [];\n    public IReadOnlyCollection<InvoiceLine> Lines => _lines.AsReadOnly();\n\n    public void AddLine(string description, decimal amount)\n    {\n        // Invoice creates and strictly owns the lifetime of its lines!\n        _lines.Add(new InvoiceLine(Guid.NewGuid(), description, amount));\n    }\n\n    // Private inner class: Cannot exist independently of Invoice\n    public sealed class InvoiceLine\n    {\n        internal InvoiceLine(Guid id, string description, decimal amount)\n        {\n            Id = id; Description = description; Amount = amount;\n        }\n        public Guid Id { get; }\n        public string Description { get; }\n        public decimal Amount { get; }\n    }\n}",
          "Pro tip: If child objects cannot meaningfully exist without their parent object, enforce Composition by making child entity constructors internal or private and creating them strictly through factory methods on the parent root."),
        DC("C# Object Relationships & Design", "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/", "Microsoft"),
        YT("Composition vs Inheritance in C#", "https://www.youtube.com/watch?v=hxGOiiR9ZKg", "Programming with Mosh"),
        RD("UML Object Relationships Guide", "https://www.visual-paradigm.com/guide/uml-unified-modeling-language/uml-aggregation-vs-composition/", "Visual Paradigm")
      ],
      prac: [
        EX("Model an E-Commerce Order Aggregate with Composition", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Hands-on modeling"),
        CH("Refactor Deep Inheritance Hierarchy into Composition", "https://refactoring.guru/design-patterns/strategy", "Refactoring.Guru", "Architecture refactoring")
      ],
      cert: [
        CP("Design Patterns & Architecture in C#", "https://www.udemy.com/course/design-patterns-csharp-dotnet/", "Udemy", "Full architectural certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Three Object Relationships: Association, Aggregation & Composition",
          subtitle: "Classifying Dependencies by Coupling Strength and Lifecycle Ownership",
          content: "Object-oriented systems are graphs of interacting objects connected through three fundamental relationship strengths:\n\n1. Association ('Uses-A'):\n   • Weakest relationship.\n   • One object invokes methods on another without owning it or managing its lifetime.\n   • E.g. A Service method receiving a Logger as a method argument.\n\n2. Aggregation ('Has-A' with Independent Lifecycle):\n   • Moderate relationship (whole/part).\n   • Container holds references to items that were created outside and can outlive the container.\n   • E.g. A Department containing Employees. If the Department is deleted, Employees still exist.\n\n3. Composition ('Contains-A' with Dependent Lifecycle):\n   • Strongest relationship (exclusive ownership).\n   • The parent object creates, manages, and destroys the child parts. The parts cannot belong to other parents.",
          codeSnippet: `// 1. Association: Driver USES a Car temporarily\npublic class Driver { public void Drive(Car car) => car.Accelerate(); }\n\n// 2. Aggregation: University HAS Professors (Professors outlive University)\npublic class University(List<Professor> professors) { public IReadOnlyList<Professor> Faculty => professors; }\n\n// 3. Composition: Car OWNS its Engine (Engine dies with the Car)\npublic class Car : IDisposable\n{\n    private readonly Engine _engine = new(); // Owned directly\n    public void Dispose() => _engine.Dispose();\n}`,
          keyTakeaways: [
            "Association is a temporary usage relationship.",
            "Aggregation is a weak whole/part relationship with independent lifecycles.",
            "Composition is a strong whole/part relationship where the child's lifetime is bound to the parent."
          ],
          proTip: "Use Composition when designing Domain-Driven Design (DDD) Aggregates to maintain absolute transactional integrity."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Coupling vs Cohesion",
          subtitle: "The Twin Pillars of High-Quality Software Architecture",
          content: "Every architectural decision balances two fundamental software engineering metrics:\n\n1. Cohesion (Aim for HIGH Cohesion):\n   • How closely related and focused the responsibilities inside a single module or class are.\n   • High Cohesion: A class does one domain concept extremely well (e.g. 'PasswordHasher').\n   • Low Cohesion: A 'Utility' or 'Manager' class containing 50 unrelated methods.\n\n2. Coupling (Aim for LOW Coupling):\n   • How dependent modules or classes are on each other.\n   • Tight Coupling: Class A directly instantiates Class B and accesses its internal fields.\n   • Loose Coupling: Class A interacts with Class B via an interface contract ('IService').",
          codeSnippet: `// HIGH COHESION + LOOSE COUPLING
public interface IEmailSender { Task SendAsync(string to, string body); }

public class InvoiceNotifier(IEmailSender emailSender) // Loosely coupled via interface
{
    // Highly cohesive: solely responsible for notifying customers about invoices!
    public async Task NotifyCustomerAsync(Invoice invoice)
    {
        string message = $"Your invoice {invoice.Id} of {invoice.TotalAmount:C} is ready.";
        await emailSender.SendAsync(invoice.CustomerEmail, message);
    }
}`,
          keyTakeaways: [
            "Aim for High Cohesion: Keep related functions and state tightly unified.",
            "Aim for Loose Coupling: Connect classes via abstract interfaces rather than concrete types.",
            "High Cohesion + Low Coupling = Maintainable, testable, refactorable systems."
          ],
          proTip: "If modifying one feature in a class breaks an unrelated feature in the same class, your class suffers from low cohesion and should be split into smaller components."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Composition over Inheritance in Practice",
          subtitle: "Avoiding Class Hierarchies Through Strategy & Decorator Assembly",
          content: "The Gang of Four famously stated: 'Favor object composition over class inheritance.'\n\nWhy Composition Trumps Inheritance:\n1. Dynamic Flexibility: Behavior can be swapped at runtime (e.g. swapping discount strategies) without re-instantiating the object.\n2. No Fragile Base Classes: Modifying an injected component does not alter the memory layout or invariants of the consuming class.\n3. Testability: Individual components can be mocked and tested in complete isolation.",
          codeSnippet: `// Using Composition to dynamically construct behavior
public interface ICompressionStrategy { byte[] Compress(byte[] data); }
public class GzipCompression : ICompressionStrategy { public byte[] Compress(byte[] d) => d; }
public class BrotliCompression : ICompressionStrategy { public byte[] Compress(byte[] d) => d; }

public class FileArchiver(ICompressionStrategy compression)
{
    public byte[] Archive(byte[] rawData)
    {
        // Pluggable algorithm without subclassing!
        return compression.Compress(rawData);
    }
}`,
          keyTakeaways: [
            "Inheritance fixes behavior at compile time; Composition allows behavior to be swapped at runtime.",
            "Avoid creating deep class inheritance trees to share logic.",
            "Assemble complex systems from small, reusable, single-purpose components."
          ],
          proTip: "Use inheritance when you have a genuine polymorphism requirement (e.g. AST expression trees or UI framework widgets); use composition for business logic and services."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Connascence — Measuring Software Coupling",
          subtitle: "From Name Connascence to Algorithm and Timing Connascence",
          content: "Connascence is a formal software metric that describes the degree to which a change in one component requires a change in another.\n\nLevels of Connascence (from Weakest/Best to Strongest/Worst):\n1. Connascence of Name (CoN): Components must agree on a method or property name (standard & benign).\n2. Connascence of Type (CoT): Components must agree on parameter types.\n3. Connascence of Position (CoP): Components must agree on the order of arguments (e.g. 'void Register(string fn, string ln, string em, string ph)'). Refactor to parameter objects!\n4. Connascence of Algorithm (CoA): Components must share knowledge of a secret algorithm (e.g. custom hashing or checksum).\n5. Connascence of Execution (CoE): Methods must be called in a specific sequential order.",
          codeSnippet: `// BAD: Connascence of Position & Execution (Brittle)
public class BadProcessor
{
    public void Initialize() { }
    public void LoadData() { } // Must be called AFTER Initialize() or crashes!
    public void Execute(string a, string b, string c, string d, string e) { } // Position coupling!
}

// GOOD: Low Connascence via Strong Typing & Fluent Builder
public record ExecutionParameters(string Sku, decimal Price, int Quantity, string CustomerId);

public class GoodProcessor
{
    public void Execute(ExecutionParameters parameters)
    {
        // Self-contained, position-agnostic, invariant-safe
    }
}`,
          keyTakeaways: [
            "Eliminate Connascence of Position by passing strongly-typed Parameter Objects.",
            "Eliminate Connascence of Execution by encapsulating multi-step workflows inside a single method.",
            "Keep connascence as weak and localized as possible."
          ],
          proTip: "When a method takes more than 3 parameters of the same type (e.g. 4 strings), callers easily transpose them. Replace them with a parameter record."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Object Graph Topology & Root Ownership",
          subtitle: "Structuring Clean Hierarchies and Preventing Memory Cycles",
          content: "In large enterprise systems, unconstrained object references create tangled 'spaghetti graphs' where every object knows about every other object.\n\nBest Practices for Object Graphs:\n1. Unidirectional References: Avoid bidirectional circular references (Class A has Class B, and Class B has Class A) which complicate garbage collection and serialization.\n2. Root Ownership: Access child objects only through designated Root containers.\n3. Clean Dependency Direction: High-level business logic points downward toward abstractions, never directly to database drivers.",
          codeSnippet: `// AVOID Circular Reference:
// public class Parent { public Child Child { get; set; } }
// public class Child { public Parent Parent { get; set; } } // Hard to serialize & reason about!

// PREFERRED: Unidirectional Clean Hierarchy
public class OrderAggregate
{
    public Guid OrderId { get; } = Guid.NewGuid();
    private readonly List<OrderItem> _items = [];
    public IReadOnlyCollection<OrderItem> Items => _items.AsReadOnly();

    public void AddItem(string sku, decimal price) => _items.Add(new OrderItem(sku, price));
}

public sealed class OrderItem(string sku, decimal price)
{
    public string Sku => sku;
    public decimal Price => price;
}`,
          keyTakeaways: [
            "Keep object graph dependencies strictly unidirectional.",
            "Prevent circular references that cause infinite serialization loops.",
            "Establish clear root ownership boundaries for every entity."
          ],
          proTip: "Use Domain-Driven Design Aggregate Roots to govern access to child objects, ensuring that external callers cannot bypass parent invariants."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the key difference between Aggregation and Composition?", options: ["In Composition, child objects are exclusively owned by the parent and their lifecycle is bound to it; in Aggregation, children can exist independently", "Aggregation is faster", "Composition cannot be used in C#", "There is no difference"], correctAnswer: 0 },
          { id: "q2", question: "What does 'High Cohesion' mean in object-oriented design?", options: ["A class has many unrelated responsibilities", "A class is focused on a single, well-defined domain concept where its methods and fields are tightly related", "A class has 1000 lines of code", "A class uses multiple inheritance"], correctAnswer: 1 },
          { id: "q3", question: "What does 'Low Coupling' mean?", options: ["Classes are heavily dependent on each other's private fields", "Classes interact through minimal, well-defined abstract interfaces with low dependency on concrete implementation details", "Classes have no methods", "Classes cannot communicate"], correctAnswer: 1 },
          { id: "q4", question: "What type of object relationship represents a temporary 'Uses-A' interaction without ownership?", options: ["Composition", "Association", "Inheritance", "Generalization"], correctAnswer: 1 },
          { id: "q5", question: "What is Connascence of Position (CoP)?", options: ["Coupling caused when callers must remember the exact positional order of many parameters", "Coupling caused by GPS coordinates", "Memory pointer offsets", "CSS layout styles"], correctAnswer: 0 },
          { id: "q6", question: "Why is Composition favored over Inheritance for code reuse?", options: ["Inheritance is deprecated", "Composition allows behavior to be swapped flexibly at runtime without creating fragile, deep class hierarchies", "Composition uses less memory", "Composition runs without a CPU"], correctAnswer: 1 },
          { id: "q7", question: "Why are bidirectional circular object references problematic in enterprise systems?", options: ["They cause infinite loops during JSON serialization and make ownership boundaries ambiguous", "They crash the compiler", "They are forbidden in C#", "They delete variables"], correctAnswer: 0 },
          { id: "q8", question: "What is Connascence of Execution (CoE)?", options: ["When multiple methods must be called in a specific sequential order for an object to work correctly", "When code is executed on multiple threads", "When a computer is turned off", "When a program is compiled"], correctAnswer: 0 },
          { id: "q9", question: "How can you refactor a method suffering from Connascence of Position with 6 string arguments?", options: ["Make all arguments global variables", "Encapsulate the arguments into a strongly-typed Parameter Object or Record", "Delete the method", "Use raw byte arrays"], correctAnswer: 1 },
          { id: "q10", question: "In UML, what diamond symbol represents Composition?", options: ["An open/unfilled white diamond", "A filled/solid black diamond", "A circle with an arrow", "A dashed red line"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "6. Object Lifetime, Resource Management & Deterministic Disposal",
      detail: "Master advanced object lifetime in .NET: Managed vs Unmanaged resources, The IDisposable & IAsyncDisposable patterns, SafeHandles, The Standard Dispose Pattern (GC.SuppressFinalize), Finalizers, Object Pooling ('ArrayPool<T>' & 'ObjectPool<T>'), and Eliminating Memory Leaks (Event Handlers, Static Roots, Closures).",
      tags: ["IDisposable", "IAsyncDisposable", "Resource Management", "Finalizers", "GC.SuppressFinalize", "ObjectPool", "Memory Leaks"],
      key: ["Standard Dispose Pattern", "IAsyncDisposable & await using", "SafeHandle vs Finalizers", "Object Pooling"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: High-Throughput Sockets, Database Connections & File Streaming",
          "Designing a high-performance streaming microservice handling 50,000 concurrent file downloads and database transactions: Failing to dispose socket streams causes file handle starvation and server crashes. Implementing the standard IAsyncDisposable pattern with SafeHandle ensures deterministic cleanup of native OS handles without blocking thread pool threads.",
          "Analogy: Object disposal is like renting a hotel conference room. When your meeting concludes, you don't just walk away leaving the lights on, projectors running, and doors unlocked for the cleaning crew to find next week (Garbage Collector). You immediately return the physical keys to reception (Dispose), freeing the room instantly for the next guest.",
          "// Complete Thread-Safe Standard Dispose Pattern & IAsyncDisposable\npublic class ResilientDatabaseConnection : IDisposable, IAsyncDisposable\n{\n    private bool _disposed;\n    private SafeHandle? _nativeHandle; // Unmanaged OS resource\n    private DbConnection? _managedConnection; // Managed resource\n\n    public ResilientDatabaseConnection(string connString)\n    {\n        _managedConnection = new SqlConnection(connString);\n    }\n\n    // Synchronous Dispose\n    public void Dispose()\n    {\n        Dispose(disposing: true);\n        GC.SuppressFinalize(this); // Prevent finalizer thread overhead\n    }\n\n    protected virtual void Dispose(bool disposing)\n    {\n        if (_disposed) return;\n\n        if (disposing)\n        {\n            // 1. Clean up managed resources\n            _managedConnection?.Dispose();\n            _managedConnection = null;\n        }\n\n        // 2. Clean up unmanaged native handles\n        _nativeHandle?.Dispose();\n        _nativeHandle = null;\n\n        _disposed = true;\n    }\n\n    // Asynchronous Dispose (C# 8+ / .NET Core 3.0+)\n    public async ValueTask DisposeAsync()\n    {\n        if (_disposed) return;\n\n        if (_managedConnection is not null)\n        {\n            await _managedConnection.DisposeAsync();\n            _managedConnection = null;\n        }\n\n        Dispose(disposing: false);\n        GC.SuppressFinalize(this);\n    }\n\n    ~ResilientDatabaseConnection()\n    {\n        // Finalizer fallback: ONLY runs if caller forgot to call Dispose()!\n        Dispose(disposing: false);\n    }\n}",
          "Pro tip: In 99% of modern C# applications, you should use 'SafeHandle' subclasses instead of writing custom finalizers (~Destructors). Finalizers force objects into the GC Finalization Queue, promoting them into Generation 2 heap and delaying memory reclamation."),
        DC("Standard Dispose Pattern in C#", "https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/implementing-dispose", "Microsoft"),
        YT("IDisposable & Finalizers Deep Dive", "https://www.youtube.com/watch?v=k_Q7jH3B1zM", "Nick Chapsas"),
        RD("IAsyncDisposable & await using Guide", "https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/implementing-disposeasync", "Microsoft")
      ],
      prac: [
        EX("Implement IDisposable & IAsyncDisposable on a File Wrapper", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Coding exercise"),
        CH("Profile and Fix C# Event Listener Memory Leaks", "https://github.com/dotnet/performance", "GitHub .NET", "Performance lab")
      ],
      cert: [
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification"),
        CP("C# Advanced: Memory & Performance", "https://www.udemy.com/course/csharp-intermediate-classes-interfaces-and-oop/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Managed vs Unmanaged Resources",
          subtitle: "Why the Garbage Collector Cannot Automatically Free OS Handles",
          content: "The .NET Common Language Runtime (CLR) features an automatic Garbage Collector (GC) that tracks and reclaims managed memory allocated on the Heap.\n\nHowever, the GC only understands managed memory bytes:\n1. Managed Resources: Objects allocated on the CLR heap (e.g. strings, arrays, domain class instances).\n2. Unmanaged Resources: Operating system primitives outside the CLR (e.g. Win32 file handles, open database connections, TCP sockets, native GDI+ bitmap handles, OS mutexes).\n\nIf you do not explicitly close an unmanaged OS handle, it remains open in the operating system until the entire application process terminates!",
          codeSnippet: `// Deterministic Resource Cleanup with 'using'
public static void ProcessSecureFile(string path)
{
    // 'using' statement guarantees .Dispose() is called even if an exception occurs!
    using var fileStream = new FileStream(path, FileMode.Open, FileAccess.Read);
    using var reader = new StreamReader(fileStream);

    string content = reader.ReadToEnd();
    Console.WriteLine($"File length: {content.Length}");
} // fileStream and reader are deterministically disposed HERE!`,
          keyTakeaways: [
            "The GC reclaims managed memory, but NOT unmanaged OS handles.",
            "Failing to release unmanaged handles causes OS resource exhaustion (e.g. 'Too many open files').",
            "The 'using' statement guarantees deterministic disposal via a hidden 'try/finally' block."
          ],
          proTip: "Use the modern C# 8 'using var resource = new Resource();' declaration syntax to avoid unnecessary curly bracket indentation."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Standard Dispose Pattern & GC.SuppressFinalize",
          subtitle: "Building Robust, Idempotent, and Inheritance-Safe Disposal Mechanics",
          content: "The Standard Dispose Pattern is the official Microsoft architectural guideline for classes managing resources:\n\nKey Components:\n1. 'public void Dispose()': Called by user code or 'using' blocks.\n2. 'protected virtual void Dispose(bool disposing)': Overridable method that performs the actual cleanup.\n   • If 'disposing == true': Clean up BOTH managed objects AND unmanaged OS handles.\n   • If 'disposing == false': Clean up ONLY unmanaged native handles (called from finalizer thread).\n3. 'GC.SuppressFinalize(this)': Tells the Garbage Collector that cleanup has already occurred, skipping the expensive finalization queue!",
          codeSnippet: `public class ResourceHolder : IDisposable
{
    private bool _isDisposed;

    public void Dispose()
    {
        Dispose(disposing: true);
        GC.SuppressFinalize(this); // Skips GC finalizer queue!
    }

    protected virtual void Dispose(bool disposing)
    {
        if (_isDisposed) return; // Idempotent: safe to call multiple times

        if (disposing)
        {
            // Free managed objects (other IDisposable instances)
        }

        // Free native unmanaged handles

        _isDisposed = true;
    }
}`,
          keyTakeaways: [
            "Dispose methods must be idempotent: calling Dispose() 5 times in a row must never throw an exception.",
            "GC.SuppressFinalize(this) boosts performance by removing the object from the GC Finalizer Queue.",
            "Derived classes should override 'Dispose(bool)' and call 'base.Dispose(disposing)'."
          ],
          proTip: "Throw an 'ObjectDisposedException' from your class's public methods if a caller attempts to use an object after it has been disposed."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Asynchronous Disposal with IAsyncDisposable & await using",
          subtitle: "Non-Blocking I/O Resource Cleanup in Modern Asynchronous Applications",
          content: "Introduced in C# 8 and .NET Core 3.0, 'IAsyncDisposable' enables non-blocking resource cleanup for objects that perform network or disk I/O during teardown (e.g. flushing buffers, closing remote database transactions, acknowledging message broker queues).\n\nKey Syntax:\n- 'public ValueTask DisposeAsync()'\n- 'await using var stream = new NetworkStream(...);'",
          codeSnippet: `public class AsyncLogBatcher : IAsyncDisposable
{
    private readonly Channel<LogMessage> _logQueue = Channel.CreateUnbounded<LogMessage>();
    private readonly HttpClient _remoteLoggingService = new();

    public async ValueTask DisposeAsync()
    {
        // Flush all queued logs over HTTP before terminating!
        await FlushRemainingLogsAsync();
        _remoteLoggingService.Dispose();
        GC.SuppressFinalize(this);
    }

    private async Task FlushRemainingLogsAsync()
    {
        // Asynchronously send remaining logs
        await Task.Delay(100);
    }
}

// Consumption:
await using (var batcher = new AsyncLogBatcher())
{
    // Do work
} // Flushes asynchronously without blocking any thread!`,
          keyTakeaways: [
            "Use IAsyncDisposable when disposing an object involves asynchronous operations (HTTP, DB, Disk).",
            "Consume via 'await using var resource = ...'.",
            "Returns 'ValueTask' for zero-allocation performance on synchronous completion paths."
          ],
          proTip: "If a class implements both 'IDisposable' and 'IAsyncDisposable', 'await using' will prefer 'DisposeAsync()', while synchronous 'using' will call 'Dispose()'."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Object Pooling & High-Performance Reuse",
          subtitle: "Eliminating GC Allocation Pressure with ArrayPool<T> and ObjectPool<T>",
          content: "In high-throughput microservices handling millions of requests per second, continuously allocating and discarding objects causes severe Garbage Collection pause spikes (GC latency).\n\nObject Pooling Solution:\n- Instead of creating and destroying objects, rent them from a pre-allocated pool.\n- When finished, return the object to the pool for reuse.\n- Built-in primitives: 'ArrayPool<T>.Shared' for byte buffers, 'Microsoft.Extensions.ObjectPool' for complex reference objects.",
          codeSnippet: `using System.Buffers;

public static void ProcessLargePayload(ReadOnlySpan<byte> incomingData)
{
    // Rent a 64KB buffer from the shared CLR memory pool (Zero Heap Allocation!)
    byte[] buffer = ArrayPool<byte>.Shared.Rent(65536);
    try
    {
        incomingData.CopyTo(buffer);
        // Process data inside buffer...
    }
    finally
    {
        // ALWAYS return rented buffers in a finally block!
        ArrayPool<byte>.Shared.Return(buffer, clearArray: true);
    }
}`,
          keyTakeaways: [
            "Object pooling prevents Gen 0 and Gen 1 GC allocation thrashing.",
            "Use 'ArrayPool<T>.Shared' for short-lived byte and memory buffers.",
            "Always return rented objects in a 'finally' block to prevent pool leaks."
          ],
          proTip: "When returning buffers containing sensitive credentials or customer PII to 'ArrayPool', set 'clearArray: true' to scrub the memory bytes clean."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Diagnosing & Eliminating C# Memory Leaks",
          subtitle: "Event Listener Roots, Static Collections, and Unclosed Closures",
          content: "Even in garbage-collected languages like C#, memory leaks occur when long-lived objects inadvertently maintain references to short-lived objects, preventing the GC from reclaiming them.\n\nTop 3 Causes of .NET Memory Leaks:\n1. Unsubscribed Event Handlers: A long-lived singleton publisher holds a strong delegate reference to a short-lived subscriber. (Fix: Unsubscribe on Dispose or use Weak Events).\n2. Static Collections: Appending items to a 'static List<T>' or 'static Dictionary<K,V>' that never clears.\n3. Lambda Closures: Capturing an outer class reference inside a long-lived async task or timer callback.",
          codeSnippet: `// MEMORY LEAK CAUSE: Event Listener holding reference
public class StockPriceSubscriber : IDisposable
{
    private readonly StockTicker _ticker; // Long-lived singleton

    public StockPriceSubscriber(StockTicker ticker)
    {
        _ticker = ticker;
        _ticker.PriceChanged += OnPriceChanged; // Adds strong reference to 'this'!
    }

    private void OnPriceChanged(object? sender, decimal price) { }

    public void Dispose()
    {
        // CRITICAL FIX: Unsubscribe to allow GC reclamation!
        _ticker.PriceChanged -= OnPriceChanged;
    }
}`,
          keyTakeaways: [
            "Unsubscribed event handlers are the #1 cause of memory leaks in .NET applications.",
            "Static fields act as permanent GC roots; never add unbounded items to static collections.",
            "Implement IDisposable to unsubscribe from long-lived event publishers."
          ],
          proTip: "Use the 'dotnet-dump' and 'dotnet-gcdump' CLI diagnostic tools to capture memory snapshots of production containers and inspect uncollected GC roots."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary purpose of the 'IDisposable' interface in C#?", options: ["To delete variables from memory immediately", "To provide a deterministic mechanism for releasing unmanaged OS resources (files, sockets, handles)", "To make objects immutable", "To speed up compilation"], correctAnswer: 1 },
          { id: "q2", question: "What does 'GC.SuppressFinalize(this)' do inside a Dispose() method?", options: ["It crashes the garbage collector", "It instructs the CLR Garbage Collector to skip running the finalizer (~Destructor), improving GC performance", "It deletes all managed memory", "It makes the object immortal"], correctAnswer: 1 },
          { id: "q3", question: "What happens under the hood when you use a C# 'using (var res = new Resource())' statement?", options: ["The compiler wraps the block in a 'try/finally' statement and calls 'res.Dispose()' inside the finally block", "It creates a background thread", "It allocates memory on the stack", "It ignores all exceptions"], correctAnswer: 0 },
          { id: "q4", question: "What interface introduced in C# 8 enables asynchronous non-blocking resource disposal?", options: ["IAsyncClean", "IAsyncDisposable", "IAsyncClose", "ITerminateAsync"], correctAnswer: 1 },
          { id: "q5", question: "Why are custom finalizers (~ClassName()) generally discouraged in modern .NET?", options: ["They are too slow to type", "They force objects into the GC Finalization Queue, promoting them to Generation 2 and delaying memory reclamation", "They only run on Windows", "They cannot access private fields"], correctAnswer: 1 },
          { id: "q6", question: "What is the #1 most common cause of memory leaks in long-running C# applications?", options: ["String concatenation", "Unsubscribed event handlers where long-lived publishers keep strong references to short-lived subscriber objects", "Using integers", "Calling Console.WriteLine"], correctAnswer: 1 },
          { id: "q7", question: "What should a public method do if invoked on an object that has already been disposed?", options: ["Return null silently", "Throw an 'ObjectDisposedException'", "Restart the application", "Format the hard drive"], correctAnswer: 1 },
          { id: "q8", question: "What is the benefit of using 'ArrayPool<T>.Shared.Rent()' over 'new byte[65536]'?", options: ["It provides zero-allocation memory reuse, avoiding GC pressure in high-throughput loops", "It encrypts the byte array", "It makes the array infinite in size", "It converts bytes to text"], correctAnswer: 0 },
          { id: "q9", question: "What is an 'unmanaged resource' in .NET?", options: ["A resource without a manager", "An operating system resource outside the CLR heap (such as OS file handles, sockets, and window handles)", "A database table without indexes", "An open-source library"], correctAnswer: 1 },
          { id: "q10", question: "Why must Dispose() implementations be idempotent?", options: ["To prevent syntax errors", "Because calling Dispose() multiple times on the same instance must be safe and never throw exceptions", "Because the compiler demands it", "To allow multiple threads to create objects"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "7. Domain-Driven OOP: Value Objects, Entities & Aggregates",
      detail: "Master modern Domain-Driven Design (DDD) object modeling: Entities (identity equality & mutable state) vs Value Objects (structural value equality & total immutability), Aggregate Roots as transactional consistency boundaries, Encapsulated Collections, Anemic vs Rich Domain Models, and Domain Events.",
      tags: ["DDD", "Value Objects", "Entities", "Aggregate Roots", "Domain Events", "Rich Domain Model", "Invariants"],
      key: ["Entities vs Value Objects", "Aggregate Root Consistency", "Rich vs Anemic Domain Model", "Domain Events"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Healthcare Patient Prescriptions & Financial Ledger Aggregates",
          "Modeling a mission-critical hospital prescription ledger: A Patient is an Entity (tracked by National Health ID). A Dosage (e.g. 500mg Amoxicillin 3x daily) is an immutable Value Object with zero ID. The Prescription is an Aggregate Root that strictly protects medical invariants (e.g. cannot prescribe lethal drug combinations or exceed safe daily dosage limits).",
          "Analogy: Entity = A $20 bill with a specific unique serial number used in a criminal investigation (identity matters). Value Object = Two ordinary $10 bills in your wallet; you don't care which physical bill you hand to the cashier as long as the numerical monetary value is $10 (structural value matters).",
          "// Domain-Driven OOP: Value Object, Entity, Aggregate Root & Domain Events\n// 1. Immutable Value Object (C# readonly record struct)\npublic readonly record struct Money\n{\n    public decimal Amount { get; }\n    public string Currency { get; }\n\n    public Money(decimal amount, string currency)\n    {\n        if (amount < 0) throw new ArgumentException(\"Amount cannot be negative.\");\n        ArgumentException.ThrowIfNullOrWhiteSpace(currency);\n        Amount = amount;\n        Currency = currency.ToUpperInvariant();\n    }\n}\n\n// 2. Domain Event\npublic record OrderPlacedEvent(Guid OrderId, decimal TotalAmount, DateTimeOffset OccurredAt);\n\n// 3. Aggregate Root (Rich Domain Entity)\npublic class Order\n{\n    public Guid Id { get; } = Guid.NewGuid();\n    public string CustomerId { get; init; } = \"\";\n    public OrderStatus Status { get; private set; } = OrderStatus.Draft;\n    \n    private readonly List<OrderItem> _items = [];\n    public IReadOnlyCollection<OrderItem> Items => _items.AsReadOnly(); // Encapsulated!\n\n    private readonly List<object> _domainEvents = [];\n    public IReadOnlyCollection<object> DomainEvents => _domainEvents.AsReadOnly();\n\n    public void AddItem(string sku, Money unitPrice, int quantity)\n    {\n        if (Status != OrderStatus.Draft)\n            throw new InvalidOperationException(\"Cannot add items to a finalized order.\");\n\n        _items.Add(new OrderItem(sku, unitPrice, quantity));\n    }\n\n    public void SubmitOrder()\n    {\n        if (_items.Count == 0) throw new InvalidOperationException(\"Cannot submit empty order.\");\n        Status = OrderStatus.Submitted;\n        \n        decimal total = _items.Sum(i => i.UnitPrice.Amount * i.Quantity);\n        _domainEvents.Add(new OrderPlacedEvent(Id, total, DateTimeOffset.UtcNow));\n    }\n}",
          "Pro tip: In C# 10+, use 'readonly record struct' or 'record class' to define Domain Value Objects in a single line. Records automatically generate value-based equality, '==', '!=', and 'GetHashCode()' for you!"),
        DC("Domain-Driven Design in .NET Documentation", "https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/ddd-oriented-microservice", "Microsoft"),
        YT("Entities vs Value Objects in C#", "https://www.youtube.com/watch?v=A8vG4uPq7xM", "Milan Jovanović"),
        RD("Domain-Driven Design Reference — Eric Evans", "https://www.domainlanguage.com/ddd/reference/", "Domain Language")
      ],
      prac: [
        EX("Model a Banking Aggregate with Value Objects in C#", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Hands-on modeling"),
        CH("Refactor Anemic Model into Rich DDD Entity", "https://refactoring.guru/smells/anemic-domain-model", "Refactoring.Guru", "Refactoring kata")
      ],
      cert: [
        CP("Domain-Driven Design with C# & .NET", "https://www.pluralsight.com/courses/domain-driven-design-in-practice", "Pluralsight", "Industry recognized DDD course"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Entities vs Value Objects",
          subtitle: "Identity-Based Lifecycle vs Immutable Structural Equality",
          content: "Domain-Driven Design divides domain objects into two foundational categories:\n\n1. Entities:\n   • Defined by an enduring unique Identity (e.g. 'Guid Id', 'SSN', 'OrderNumber').\n   • Mutable state that changes over time while retaining the exact same identity.\n   • Two entities are equal if and only if their IDs match, even if all other properties differ.\n\n2. Value Objects:\n   • Defined solely by their attributes/values with NO conceptual identity.\n   • Completely Immutable: You cannot change a value object; you replace it with a new instance.\n   • Structural Equality: Two Value Objects with identical properties are considered 100% equal.",
          codeSnippet: `// VALUE OBJECT: Structural equality, totally immutable (C# Record)
public readonly record struct Address(string Street, string City, string PostalCode);

// ENTITY: Identity-based equality
public class Customer
{
    public Guid Id { get; } = Guid.NewGuid(); // Unique Identity
    public string Name { get; set; }
    public Address ShippingAddress { get; set; } // Embedded Value Object

    public Customer(string name, Address address)
    {
        Name = name;
        ShippingAddress = address;
    }

    public override bool Equals(object? obj) => obj is Customer other && Id == other.Id;
    public override int GetHashCode() => Id.GetHashCode();
}`,
          keyTakeaways: [
            "Entities are tracked by unique IDs; Value Objects are defined by their structural data.",
            "Value Objects must be completely immutable.",
            "Favor Value Objects: They make domain code self-validating and eliminate bugs."
          ],
          proTip: "Use Value Objects for domain concepts like Money, EmailAddress, DateRange, Coordinates, and PhoneNumber instead of raw primitive strings and decimals ('Primitive Obsession')."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Aggregate Roots & Transactional Consistency",
          subtitle: "Enforcing Boundaries, Invariants, and Concurrency Locks",
          content: "An Aggregate is a cluster of associated Entities and Value Objects treated as a single transactional unit for data changes.\n\nRules of Aggregate Roots:\n1. Single Gateway: Outside objects can only hold references to the Aggregate Root (the parent entity), never directly to internal child entities.\n2. Invariant Guardians: The Aggregate Root is strictly responsible for enforcing all business invariants across all its children.\n3. Transaction Boundary: Database transactions should modify only ONE aggregate root per transaction.",
          codeSnippet: `public class BankAccountAggregate // Aggregate Root
{
    public Guid AccountId { get; } = Guid.NewGuid();
    private readonly List<AccountTransaction> _ledger = [];

    // Internal child entities are encapsulated!
    public IReadOnlyCollection<AccountTransaction> Ledger => _ledger.AsReadOnly();

    public void Deposit(Money amount)
    {
        // Enforces invariant: Ledger matches total balance
        _ledger.Add(new AccountTransaction(amount, TransactionType.Credit));
    }
}`,
          keyTakeaways: [
            "An Aggregate Root is the sole entry point for modifying child entities.",
            "Aggregates define strict transactional consistency boundaries.",
            "Never allow external code to directly modify child entities within an aggregate."
          ],
          proTip: "Keep Aggregates as small as possible. Large aggregates cause database concurrency collisions and high lock contention under heavy load."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Rich Domain Models vs Anemic Domain Models",
          subtitle: "Rescuing OOP from Procedural Scripting and Leaky Service Layers",
          content: "Martin Fowler identified the 'Anemic Domain Model' as one of the most widespread anti-patterns in modern software development.\n\nAnemic vs Rich Models:\n- Anemic Model: Classes contain only getters/setters with zero business logic. All validation and operations are performed by procedural 'Manager' or 'Service' classes. (This is procedural programming disguised as OOP!)\n- Rich Domain Model: Classes contain both state AND the rich business rules, validation, and domain logic that govern that state.",
          codeSnippet: `// ANEMIC ANTI-PATTERN (Procedural disguised as OOP):
// class User { public int Age { get; set; } public bool IsVerified { get; set; } }
// class UserService { public void Verify(User u) { if (u.Age >= 18) u.IsVerified = true; } }

// RICH DOMAIN MODEL (True OOP):
public class User
{
    public int Age { get; }
    public bool IsVerified { get; private set; }

    public User(int age) => Age = age >= 0 ? age : throw new ArgumentException();

    public void Verify()
    {
        if (Age < 18) throw new InvalidOperationException("Users under 18 cannot be verified.");
        IsVerified = true;
    }
}`,
          keyTakeaways: [
            "Anemic models strip objects of their behavior, leading to scattered business logic.",
            "Rich domain models encapsulate business rules directly inside entity methods.",
            "Make setters private to prevent external services from bypassing domain rules."
          ],
          proTip: "If all the methods in your domain classes are simple get/set pairs and your service classes have 2,000 lines of business validation, your architecture is anemic."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Domain Events & Decoupled Side Effects",
          subtitle: "Publishing State Changes and Triggering Async Integrations",
          content: "A Domain Event is a record of something significant that occurred in the domain (named in the past tense: 'OrderShipped', 'PaymentReceived', 'UserRegistered').\n\nWhy Domain Events are Essential:\n1. Decoupled Side Effects: When an order is placed, you must send an email, update inventory, and notify analytics. Instead of coupling Order to all three services, Order simply raises an 'OrderPlaced' event.\n2. Event Handlers: Independent handlers react to the event asynchronously without modifying the core aggregate.",
          codeSnippet: `// 1. Immutable Event
public record UserRegisteredEvent(Guid UserId, string Email, DateTimeOffset Timestamp);

// 2. Entity Raising Event
public class UserAccount
{
    public Guid Id { get; } = Guid.NewGuid();
    public string Email { get; }
    
    private readonly List<object> _uncommittedEvents = [];
    public IReadOnlyCollection<object> UncommittedEvents => _uncommittedEvents.AsReadOnly();

    public UserAccount(string email)
    {
        Email = email;
        _uncommittedEvents.Add(new UserRegisteredEvent(Id, email, DateTimeOffset.UtcNow));
    }
    
    public void ClearEvents() => _uncommittedEvents.Clear();
}`,
          keyTakeaways: [
            "Domain events represent meaningful business occurrences named in past tense.",
            "Decouples core business rules from external side effects (notifications, telemetry).",
            "Enables clean integration with Event-Driven Architectures and MediatR."
          ],
          proTip: "Clear an aggregate's uncommitted domain events immediately after saving the aggregate to the database and dispatching the events."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Encapsulating Collections in Domain Entities",
          subtitle: "Preventing External State Tampering via ReadOnly Collections",
          content: "One of the most dangerous leaks in enterprise OOP is returning mutable collections ('List<T>') from entity properties.\n\nDefensive Collection Encapsulation:\n- Keep the internal backing collection as a 'private readonly List<T>'.\n- Expose the collection to callers as 'IReadOnlyCollection<T>' or 'IReadOnlyList<T>' via 'AsReadOnly()'.\n- Provide explicit domain methods (e.g. 'AddOrderItem', 'RemoveOrderItem') that enforce business rules before modifying the list.",
          codeSnippet: `public class Classroom
{
    private readonly List<Student> _students = [];

    // Safe Read-Only View for callers
    public IReadOnlyCollection<Student> Students => _students.AsReadOnly();

    public void EnrollStudent(Student student)
    {
        ArgumentNullException.ThrowIfNull(student);
        if (_students.Count >= 30)
            throw new InvalidOperationException("Classroom capacity exceeded (Max 30).");

        if (_students.Any(s => s.Id == student.Id))
            throw new InvalidOperationException("Student already enrolled.");

        _students.Add(student);
    }
}`,
          keyTakeaways: [
            "Never expose mutable 'List<T>' directly on domain entities.",
            "Use 'IReadOnlyCollection<T>' and 'AsReadOnly()' to protect state invariants.",
            "Mutate internal collections strictly through validated class methods."
          ],
          proTip: "In Entity Framework Core, you can map private backing fields (e.g. '_students') directly to database tables while exposing only the public 'IReadOnlyCollection<T>' property."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary difference between a Domain Entity and a Value Object?", options: ["An Entity is defined by a unique identity that persists across time; a Value Object is defined purely by its immutable structural attributes", "Entities are faster", "Value Objects have database IDs", "There is no difference"], correctAnswer: 0 },
          { id: "q2", question: "What is an Aggregate Root in Domain-Driven Design?", options: ["The database server", "The primary entry point entity that guards consistency invariants for a cluster of associated objects", "A static utility class", "A background cron job"], correctAnswer: 1 },
          { id: "q3", question: "What is an 'Anemic Domain Model'?", options: ["A design where domain objects are passive data holders with public getters/setters and zero business logic", "A model with too many interfaces", "A slow database query", "A class without properties"], correctAnswer: 0 },
          { id: "q4", question: "Why must Value Objects be immutable in C#?", options: ["To prevent syntax errors", "Because changing an attribute changes the fundamental identity of the value itself, preventing unintended side effects across references", "Because structs cannot have methods", "To satisfy the compiler"], correctAnswer: 1 },
          { id: "q5", question: "What tense should Domain Events typically be named in?", options: ["Future tense (e.g. WillPlaceOrder)", "Past tense (e.g. OrderPlaced, PaymentReceived)", "Present continuous (e.g. PlacingOrder)", "Infinitive (e.g. ToPlaceOrder)"], correctAnswer: 1 },
          { id: "q6", question: "How should a domain entity expose an internal collection of child items?", options: ["As 'public List<T>' with public getter and setter", "As 'IReadOnlyCollection<T>' backed by a private list, mutating only through explicit class methods", "As a raw byte array", "As a global variable"], correctAnswer: 1 },
          { id: "q7", question: "What C# feature introduced in C# 9/10 provides built-in value equality, immutability, and 'with' expressions ideal for Value Objects?", options: ["Records ('record class' and 'readonly record struct')", "Pointers", "Dynamic types", "Attributes"], correctAnswer: 0 },
          { id: "q8", question: "What is the 'Primitive Obsession' code smell?", options: ["Using raw primitive types (strings, ints) to represent rich domain concepts like Currency, Email, or ZipCodes instead of dedicated Value Objects", "Using C++ instead of C#", "Using 32-bit integers", "Writing too many unit tests"], correctAnswer: 0 },
          { id: "q9", question: "How many Aggregate Roots should ideally be modified within a single database transaction?", options: ["Exactly One", "At least 10", "Unlimited", "Zero"], correctAnswer: 0 },
          { id: "q10", question: "What do Domain Events help decouple in an enterprise application?", options: ["They decouple core domain business rules from external side effects like sending emails and updating search indexes", "They decouple C# from .NET", "They delete log files", "They disable compiler warnings"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "8. Cohesion, Coupling & The Law of Demeter (LoD)",
      detail: "Master advanced object coupling and behavioral isolation: The Law of Demeter ('Principle of Least Knowledge'), Eliminating 'Train Wreck' chaining ('a.GetB().GetC().Do()'), Structural Coupling vs Semantic Coupling, Refactoring God Classes, and Object Autonomy.",
      tags: ["Law of Demeter", "Coupling", "Cohesion", "Train Wrecks", "God Classes", "Refactoring", "Object Autonomy"],
      key: ["Law of Demeter (LoD)", "Eliminating Train Wrecks", "Refactoring God Objects", "Semantic Coupling"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: E-Commerce Shipping Address & Payment Gateway Refactoring",
          "Refactoring an enterprise e-commerce platform: A checkout controller executed 'order.Customer.Wallet.PaymentMethods.First().Authorize(amount)'. This classic 'train wreck' couples the checkout controller to four distinct object layers. If the Wallet structure changes, checkout crashes. Refactoring to 'order.ProcessPayment(amount)' restores the Law of Demeter and shields callers from internal object topologies.",
          "Analogy: Law of Demeter is like buying a coffee at a cafe. You do not hand your entire wallet to the barista and let them open it, browse your credit cards, remove $5, and zip it back up. You open your wallet yourself, pull out $5, and hand the money to the barista. Don't talk to strangers!",
          "// Violating vs Respecting the Law of Demeter (LoD)\n// VIOLATION: Train Wreck Chaining (Knows too much about internal structure!)\npublic class BadCheckoutController\n{\n    public void ChargeCustomer(Order order, decimal amount)\n    {\n        // Violates LoD: Controller depends on Order -> Customer -> Wallet -> Card!\n        order.GetCustomer().GetWallet().GetPrimaryCard().Charge(amount);\n    }\n}\n\n// RESPECTING LoD: Tell Don't Ask & Delegated Encapsulation\npublic class GoodCheckoutController\n{\n    public void ChargeCustomer(Order order, decimal amount)\n    {\n        // LoD Respected: Controller talks ONLY to its direct friend (Order)!\n        order.ChargePayment(amount);\n    }\n}\n\npublic class Order\n{\n    private readonly Customer _customer;\n    public void ChargePayment(decimal amount)\n    {\n        _customer.Charge(amount); // Delegates internally\n    }\n}",
          "Pro tip: The Law of Demeter does not apply to Fluent APIs (like LINQ '.Where().Select()' or StringBuilder '.Append().Append()') because fluent builders return new views of the same object type rather than traversing across distinct domain boundaries."),
        DC("Law of Demeter & Clean Code", "https://en.wikipedia.org/wiki/Law_of_Demeter", "Wikipedia"),
        YT("Law of Demeter in C# Explained", "https://www.youtube.com/watch?v=5rTZZp9Fj8s", "CodeOpinion"),
        RD("Refactoring God Objects — Martin Fowler", "https://refactoring.guru/smells/large-class", "Refactoring.Guru")
      ],
      prac: [
        EX("Refactor a Deep Train-Wreck Method in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Hands-on coding"),
        CH("Identify and Fix Coupling Smells in Open-Source C#", "https://github.com/ardalis/CleanArchitecture", "GitHub CleanArchitecture", "Code audit")
      ],
      cert: [
        CP("Clean Code & Refactoring in C#", "https://www.udemy.com/course/clean-code-csharp/", "Udemy", "Best practices course"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Law of Demeter (Principle of Least Knowledge)",
          subtitle: "Only Talk to Your Immediate Friends, Never Talk to Strangers",
          content: "The Law of Demeter (LoD) is a fundamental design guideline for developing loosely coupled software.\n\nFormal LoD Rule:\nA method 'M' of an object 'O' should only invoke methods of:\n1. The object 'O' itself ('this').\n2. Any parameter objects passed into method 'M'.\n3. Any objects instantiated directly inside method 'M'.\n4. Direct component objects / instance fields of object 'O'.\n\nIt should NEVER invoke methods on an object returned by another method call ('strangers')!",
          codeSnippet: `// Permissible Calls under the Law of Demeter:
public class OrderManager(INotificationService notifier) // Field (Allowed)
{
    public void ProcessOrder(Order order, PaymentGateway gateway) // Parameter (Allowed)
    {
        var receipt = new Receipt(); // Created inside method (Allowed)
        
        this.LogAudit("Processing order"); // Self (Allowed)
        notifier.SendReceipt(receipt);     // Direct Field (Allowed)
        gateway.Authorize(order.Total);    // Parameter (Allowed)
    }

    private void LogAudit(string msg) { }
}`,
          keyTakeaways: [
            "An object should know as little as possible about the structure and properties of other objects.",
            "Only invoke methods on direct friends, parameters, and self fields.",
            "Prevents ripple-effect breaking changes when object topologies evolve."
          ],
          proTip: "If you see two or more consecutive dot navigations ('a.B.C.D()'), you are likely violating the Law of Demeter and creating fragile coupling."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Eliminating 'Train Wreck' Method Chaining",
          subtitle: "Refactoring Deep Object Traversal into Delegated Domain Methods",
          content: "A 'Train Wreck' is a code smell where code chains multiple navigation calls together ('customer.GetProfile().GetAddress().GetZipCode().Format()').\n\nWhy Train Wrecks are Dangerous:\n1. High Structural Coupling: The caller is tightly coupled to the exact navigation path of 4 separate classes.\n2. NullReference Vulnerability: If any middle link in the chain is null, the entire application throws a NullReferenceException.\n3. Testing Nightmare: Mocking this in unit tests requires setting up 4 nested mock objects ('mockCustomer.Setup(c => c.Profile.Address.ZipCode)...').",
          codeSnippet: `// BEFORE: Train Wreck (Coupled to 3 levels of internal hierarchy)
string zip = order.Customer.BillingAddress.ZipCode.GetFormattedZip();

// AFTER: Law of Demeter Respected via Delegation
string zip = order.GetBillingZipCode();

// The Order class delegates downward cleanly:
public class Order
{
    private readonly Customer _customer;
    public string GetBillingZipCode() => _customer.GetBillingZipCode();
}`,
          keyTakeaways: [
            "Train wrecks expose internal structural plumbing to callers.",
            "Refactor train wrecks by pushing behavior into intermediate objects via delegation.",
            "Significantly simplifies unit test mocking setups."
          ],
          proTip: "Exceptions to LoD: Method chaining in Fluent Builders (e.g. 'new StringBuilder().Append(\"a\").Append(\"b\")') and LINQ pipelines does NOT violate LoD because they operate on homogenous streams or fluent configuration contexts."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Refactoring 'God Classes' (The Blob Anti-Pattern)",
          subtitle: "Decomposing 3,000-Line Monolithic Classes into Autonomous Components",
          content: "The 'God Class' (or 'The Blob') is an anti-pattern where a single monolithic class accumulates dozens of responsibilities, hundreds of fields, and thousands of lines of code.\n\nSymptoms of God Classes:\n- A class named 'Manager', 'Controller', 'Processor', or 'Context' containing 40+ methods.\n- Touching the class requires re-testing the entire application.\n- Constant merge conflicts among team members.\n\nDecomposition Technique:\n1. Identify clusters of fields that are only used by certain subsets of methods.\n2. Extract those fields and methods into dedicated, single-purpose cohesive classes.\n3. Inject the new focused classes back into the coordinator via dependency injection.",
          codeSnippet: `// BEFORE: God Class doing everything (Tax, Email, DB, Payment, Audit)
// public class OrderGodClass { ... 3,000 lines ... }

// AFTER: Decomposed into Cohesive Autonomous Classes
public class TaxEngine { public decimal Calculate(Order o) => o.Subtotal * 0.1m; }
public class InvoiceMailService { public Task SendInvoiceAsync(Order o) => Task.CompletedTask; }
public class PaymentRouter { public Task ChargeAsync(Order o) => Task.CompletedTask; }

// Coordinator class is tiny, readable, and highly cohesive!
public class OrderCoordinator(TaxEngine tax, InvoiceMailService mail, PaymentRouter payment)
{
    public async Task ProcessAsync(Order order)
    {
        order.ApplyTax(tax.Calculate(order));
        await payment.ChargeAsync(order);
        await mail.SendInvoiceAsync(order);
    }
}`,
          keyTakeaways: [
            "God classes centralize intelligence and turn surrounding classes into passive data holders.",
            "Refactor God classes by extracting cohesive functional clusters into separate classes.",
            "Small classes (under 200 lines) are vastly easier to reason about, test, and maintain."
          ],
          proTip: "Use code metric analyzers (like 'Roslynator' or 'SonarQube') to automatically flag classes with high Cyclomatic Complexity and Class Coupling."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Semantic Coupling vs Structural Coupling",
          subtitle: "Hidden Dependencies: When Changes Break Unrelated Systems Silently",
          content: "While structural coupling is visible in code references, semantic coupling is invisible and far more dangerous:\n\n1. Structural Coupling: Class A explicitly references Class B's type or method name. (Caught at compile time if broken).\n2. Semantic Coupling (Implicit Coupling): Class A relies on hidden, undocumented behavioral assumptions of Class B.\n   • E.g. Class A assumes Class B always returns sorted data, or that Class B sets an environment variable, or that Class B completes within 50 milliseconds.\n   • If Class B changes its internal caching strategy, Class A silently corrupts data at runtime with zero compiler errors!",
          codeSnippet: `// SEMANTIC COUPLING VIOLATION:
public class DatabaseOrderReader
{
    public List<Order> GetOrders()
    {
        // Unwritten assumption: Orders are sorted by CreatedDate descending!
        return FetchFromDatabase(); 
    }
}

public class OrderReportGenerator(DatabaseOrderReader reader)
{
    public Order GetLatestOrder()
    {
        // DANGEROUS: Assumes index [0] is latest! If DatabaseOrderReader changes query, this breaks silently!
        return reader.GetOrders()[0]; 
    }
}

// FIX: Make the contract explicit!
public class SafeOrderReportGenerator(DatabaseOrderReader reader)
{
    public Order GetLatestOrder() => reader.GetOrders().OrderByDescending(o => o.CreatedAt).First();
}`,
          keyTakeaways: [
            "Semantic coupling happens when code relies on hidden assumptions rather than explicit contracts.",
            "Make all behavioral prerequisites and invariants explicit in type signatures and interfaces.",
            "Write contract tests to enforce expected behavior across module boundaries."
          ],
          proTip: "Never assume an external method returns sorted data or non-null collections unless its contract explicitly guarantees it via types."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Object Autonomy & Behavioral Encapsulation",
          subtitle: "Building Self-Governing Objects that Protect Their Own Boundaries",
          content: "True object-oriented design is about creating autonomous software entities that manage their own state and behavior:\n\nPrinciples of Object Autonomy:\n1. Self-Validation: An object validates its own inputs during construction and method calls; it never relies on callers to validate for it.\n2. Closed State: No external object can directly mutate internal fields.\n3. Encapsulated Rules: The rules for how an object transitions between states live INSIDE the object, not in an external coordinator service.",
          codeSnippet: `// Autonomous Domain Entity
public class LoanApplication
{
    public LoanStatus Status { get; private set; } = LoanStatus.Submitted;
    public decimal CreditScore { get; }
    public decimal RequestedAmount { get; }

    public LoanApplication(decimal creditScore, decimal requestedAmount)
    {
        if (requestedAmount <= 0) throw new ArgumentException("Amount must be positive.");
        CreditScore = creditScore;
        RequestedAmount = requestedAmount;
    }

    public void Approve()
    {
        if (Status != LoanStatus.Submitted)
            throw new InvalidOperationException("Only submitted applications can be approved.");

        if (CreditScore < 650)
            throw new InvalidOperationException("Cannot approve loan: Credit score below minimum threshold.");

        Status = LoanStatus.Approved;
    }
}`,
          keyTakeaways: [
            "Autonomous objects protect their own invariants and manage their own lifecycle.",
            "Eliminate external services that directly flip entity status flags.",
            "Encapsulate state transitions behind meaningful domain methods (e.g. Approve, Reject, Cancel)."
          ],
          proTip: "An object is truly autonomous if you can instantiate it anywhere—in a web app, a console tool, or a unit test—and it is physically impossible to put it into an invalid state."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the core rule of the Law of Demeter?", options: ["Objects should talk to as many classes as possible", "An object should only invoke methods on itself, its fields, its parameters, and objects it creates directly ('Don't talk to strangers')", "Never use interfaces", "Always use static methods"], correctAnswer: 1 },
          { id: "q2", question: "What code smell is characterized by long navigation chains like 'a.GetB().GetC().GetD().DoSomething()'?", options: ["Train Wreck", "Feature Envy", "Shotgun Surgery", "Dead Code"], correctAnswer: 0 },
          { id: "q3", question: "Why are Train Wreck method chains dangerous in enterprise systems?", options: ["They compile too slowly", "They tightly couple the caller to the internal structural topology of multiple classes and increase NullReferenceException risks", "They cannot run on 64-bit systems", "They cause stack overflows"], correctAnswer: 1 },
          { id: "q4", question: "Does method chaining in Fluent APIs (e.g. LINQ '.Where().Select()' or StringBuilder '.Append()') violate the Law of Demeter?", options: ["Yes, always", "No, because fluent operations return the same conceptual fluent context or stream rather than navigating across distinct domain boundaries", "Only in debug mode", "Only in C# 12"], correctAnswer: 1 },
          { id: "q5", question: "What is a 'God Class' (The Blob)?", options: ["A class that inherits from System.Object", "An anti-pattern where a single monolithic class accumulates dozens of responsibilities, fields, and thousands of lines of code", "A class with database permissions", "An abstract class with no children"], correctAnswer: 1 },
          { id: "q6", question: "What is Semantic Coupling?", options: ["Coupling caused by using the same variable names", "Hidden, implicit dependencies where one module relies on undocumented behavioral assumptions of another module", "Coupling caused by HTML tags", "Coupling caused by network cables"], correctAnswer: 1 },
          { id: "q7", question: "How do you refactor a God Class into clean OOP architecture?", options: ["Delete the class", "Extract cohesive clusters of related fields and methods into dedicated, single-responsibility classes and inject them as dependencies", "Make all methods static", "Combine it with another class"], correctAnswer: 1 },
          { id: "q8", question: "What is Object Autonomy in OOP?", options: ["Objects that run on separate virtual machines", "Designing objects so they encapsulate their own state, enforce their own validation invariants, and manage their own state transitions", "Objects without constructors", "Objects created by AI"], correctAnswer: 1 },
          { id: "q9", question: "Why does violating the Law of Demeter make unit testing difficult?", options: ["Tests take too much disk space", "Testing a single method requires setting up complex chains of nested mock objects ('mockA.Setup(x => x.B.C.D)...')", "Test frameworks forbid dot operators", "Tests cannot run in parallel"], correctAnswer: 1 },
          { id: "q10", question: "What architectural approach refactors 'order.GetCustomer().GetWallet().Charge(50)' to respect Demeter?", options: ["Add more dots", "Introduce a delegated method on Order: 'order.ChargePayment(50)'", "Make Wallet public static", "Pass Wallet as a global variable"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
