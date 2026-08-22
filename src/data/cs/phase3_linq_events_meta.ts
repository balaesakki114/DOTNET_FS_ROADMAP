import { Phase } from "../../types/roadmap";
import { AI, YT, DC, SB, EX, CH } from "./csHelpers";

export const CS_PHASE_3: Phase = {
  label: "Phase 3 — Intermediate Systems: Error Handling, LINQ, Events & Metaprogramming",
  subs: [
    {
      title: "13. Error Handling, Exception Filters (when) & Rethrowing Patterns",
      detail: "Master resilient error engineering: try-catch-finally blocks, Exception Filters ('catch (Exception ex) when (...)'), proper exception rethrowing ('throw;' vs 'throw ex;'), custom exception hierarchies, ExceptionDispatchInfo, and deterministic resource cleanup.",
      tags: ["Error Handling", "Exceptions", "Exception Filters", "when keyword", "throw vs throw ex", "ExceptionDispatchInfo"],
      key: ["Exception Filters (when)", "Rethrowing (throw;)", "Custom Exception Hierarchies", "try-catch-finally"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Resilient Cloud Microservice Error Handling & Telemetry",
          "Handling transient cloud errors in production: Using Exception Filters ('when (ex.StatusCode == 503)') catches only recoverable gateway timeouts without unwinding the call stack, while preserving full stack traces via 'throw;' for Sentry/Application Insights.",
          "Analogy: try-catch-finally is like an emergency response protocol on an airplane. The 'when' filter inspects the exact warning light before deciding whether to deploy the fire extinguisher or let the autopilot handle turbulence. 'throw;' preserves the black box flight recorder intact.",
          "// Exception Filters & Clean Rethrowing\ntry\n{\n    await CallExternalPaymentApiAsync();\n}\ncatch (HttpRequestException ex) when (ex.StatusCode == System.Net.HttpStatusCode.ServiceUnavailable)\n{\n    logger.LogWarning(\"External payment gateway unavailable; initiating fallback provider\");\n    await ExecuteFallbackGatewayAsync();\n}\ncatch (Exception ex)\n{\n    logger.LogError(ex, \"Critical payment processing failure\");\n    throw; // Preserves complete original stack trace!\n}",
          "Pro tip: NEVER write 'throw ex;' in a catch block! It overwrites the stack trace with the current line, destroying diagnostic root-cause visibility in production logs. Always use 'throw;'."),
        DC("Exception Handling Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/exceptions/", "Microsoft"),
        YT("C# Exception Handling Best Practices", "https://www.youtube.com/watch?v=okr-XE8yTO8", "IAmTimCorey")
      ],
      prac: [
        EX("Exercism C# — Exception Handling", "https://exercism.org/tracks/csharp/concepts/exceptions", "Exercism", "Interactive exercises"),
        SB("Test Exception Filters in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Exception Pipeline & Stack Unwinding",
          subtitle: "Try, Catch, Finally, and The CLR Structured Exception Handling Model",
          content: "Exceptions signal unexpected or erroneous runtime conditions that interrupt standard control flow.\n\nCLR Exception Handling Architecture:\n1. Structured Exception Handling (SEH): When an exception is thrown, the CLR walks up the call stack searching for a matching 'catch' handler.\n2. Stack Unwinding: During stack unwinding, local frames are cleaned up and 'finally' blocks execute sequentially.\n3. The 'finally' Block: Guaranteed to execute whether an exception occurred, was caught, or if control exited via 'return'.",
          codeSnippet: `public void ProcessDatabaseBatch(string connectionString)
{
    SqlConnection? conn = null;
    try
    {
        conn = new SqlConnection(connectionString);
        conn.Open();
        ExecuteCommands(conn);
    }
    catch (SqlException ex)
    {
        Console.WriteLine($"SQL Error Code: {ex.Number}, Message: {ex.Message}");
    }
    finally
    {
        // Guaranteed to run, preventing database connection leaks!
        conn?.Dispose();
    }
}`,
          keyTakeaways: [
            "The CLR searches up the call stack for the first matching catch block.",
            "Finally blocks are guaranteed to execute for deterministic resource release.",
            "Always catch specific exception types rather than broad System.Exception when possible."
          ],
          proTip: "Use 'using' statements or declarations instead of manual try-finally blocks for cleaner resource disposal."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Exception Filters with the 'when' Keyword (C# 6+)",
          subtitle: "Filtering Exceptions Without Premature Stack Unwinding",
          content: "C# 6 introduced Exception Filters using the 'when' keyword.\n\nWhy Exception Filters are Superior:\n- Allows catching an exception ONLY if an arbitrary boolean condition evaluates to true.\n- The CLR evaluates the 'when' expression BEFORE unwinding the call stack.\n- If the condition is false, the stack remains completely intact for crash dump analysis (minidump / procdump).",
          codeSnippet: `public async Task<string> FetchDataWithRetryAsync(HttpClient client, string url)
{
    try
    {
        return await client.GetStringAsync(url);
    }
    // Exception Filter: Catch ONLY 5xx Server Errors or 429 Rate Limiting
    catch (HttpRequestException ex) when (ex.StatusCode >= System.Net.HttpStatusCode.InternalServerError || 
                                          ex.StatusCode == System.Net.HttpStatusCode.TooManyRequests)
    {
        Console.WriteLine($"Transient error {ex.StatusCode}. Retrying...");
        await Task.Delay(1000);
        return await client.GetStringAsync(url);
    }
}`,
          keyTakeaways: [
            "Exception filters catch exceptions conditionally based on the 'when' clause.",
            "Evaluated by the runtime before unwinding the stack.",
            "Enables clean transient error retry handling and specialized logging."
          ],
          proTip: "You can write 'catch (Exception ex) when (LogException(ex))' where LogException returns false, enabling zero-unwind telemetry logging."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Proper Exception Rethrowing (throw; vs throw ex;)",
          subtitle: "Preserving Root-Cause Call Stacks for Telemetry Diagnostics",
          content: "How you rethrow an exception dictates whether your production logs retain the true error origin:\n\n1. 'throw;' (Correct): Rethrows the original exception preserving the original stack trace where the error first occurred.\n2. 'throw ex;' (FATAL ERROR): Resets the exception's stack trace to the current catch line, permanently erasing where the actual failure occurred inside deeper methods!\n3. Wrapping Exceptions: 'throw new OrderProcessingException(\"Failed\", ex);' wraps the original exception in the InnerException property.",
          codeSnippet: `// 1. CORRECT: Preserves original stack trace!
try
{
    DatabaseLayer.Execute();
}
catch (SqlException ex)
{
    Logger.LogError("SQL Error caught");
    throw; // Preserves DatabaseLayer.Execute line number!
}

// 2. WRAPPING: Preserves original as InnerException
try
{
    PaymentGateway.Charge();
}
catch (GatewayTimeoutException ex)
{
    throw new CheckoutFailedException("Checkout aborted due to payment timeout", ex);
}`,
          keyTakeaways: [
            "Never use 'throw ex;' inside a catch block because it erases the original stack trace.",
            "Use bare 'throw;' to rethrow while preserving full diagnostic call stacks.",
            "Wrap low-level infrastructure exceptions in domain-specific exceptions with InnerException."
          ],
          proTip: "Configure Roslyn analyzer rule CA2200 in CI/CD to fail builds if 'throw ex;' is accidentally committed."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Custom Domain Exception Hierarchies",
          subtitle: "Designing Meaningful Domain Errors for Clean Architecture",
          content: "Custom exceptions represent domain-specific business rule violations rather than low-level technical bugs.\n\nDesigning Custom Exceptions:\n1. Derive from System.Exception.\n2. Name with 'Exception' suffix (e.g. EntityNotFoundException, InsufficientFundsException).\n3. Provide standard constructor overloads (message, innerException).\n4. Include structured domain metadata properties (e.g. AccountId, RequiredAmount) for API error formatting.",
          codeSnippet: `public class InsufficientFundsException : Exception
{
    public string AccountNumber { get; }
    public decimal AttemptedWithdrawal { get; }
    public decimal CurrentBalance { get; }

    public InsufficientFundsException(string accountNumber, decimal attempted, decimal current)
        : base($"Account {accountNumber} has insufficient balance ({current:C}) for withdrawal of {attempted:C}.")
    {
        AccountNumber = accountNumber;
        AttemptedWithdrawal = attempted;
        CurrentBalance = current;
    }
}`,
          keyTakeaways: [
            "Custom exceptions convey rich domain-specific context.",
            "Supply structured properties to format ProblemDetails API error responses.",
            "Keep exception hierarchies focused and avoid creating hundreds of redundant classes."
          ],
          proTip: "Pair custom domain exceptions with ASP.NET Core IExceptionHandler middleware to automatically return RFC 7807 Problem Details HTTP responses."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: ExceptionDispatchInfo & Async Exception Preservation",
          subtitle: "Capturing and Rethrowing Exceptions Across Thread and Async Boundaries",
          content: "When passing exceptions between background worker threads or async task continuations, standard rethrowing can mutate the stack trace.\n\nExceptionDispatchInfo (System.Runtime.ExceptionServices):\n- Captures an exception and its exact stack trace state.\n- 'info.Throw()' rethrows the exception while preserving the original call stack, appending a clean '--- End of stack trace from previous location ---' separator.\n- Used internally by async/await and Task infrastructure.",
          codeSnippet: `using System.Runtime.ExceptionServices;

ExceptionDispatchInfo? capturedError = null;

try
{
    RiskyBackgroundOperation();
}
catch (Exception ex)
{
    // Capture exception and stack trace state
    capturedError = ExceptionDispatchInfo.Capture(ex);
}

// Later on a different thread or continuation:
if (capturedError != null)
{
    // Rethrows without resetting original stack trace!
    capturedError.Throw();
}`,
          keyTakeaways: [
            "ExceptionDispatchInfo captures and preserves complete stack trace state.",
            "'Throw()' rethrows captured exceptions across threads without losing context.",
            "Underpins the internal mechanics of C# Task exception marshalling."
          ],
          proTip: "Use ExceptionDispatchInfo when implementing custom retry engines, thread pools, or actor frameworks."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the critical difference between 'throw;' and 'throw ex;' inside a catch block?", options: ["'throw ex;' is faster", "'throw;' preserves the original call stack trace, whereas 'throw ex;' resets the stack trace to the current line", "'throw;' deletes the exception", "There is no difference"], correctAnswer: 1 },
          { id: "q2", question: "What keyword enables Exception Filters in C# catch blocks?", options: ["if", "filter", "when", "guard"], correctAnswer: 2 },
          { id: "q3", question: "When does the 'finally' block execute in a try-catch-finally construct?", options: ["Only when an exception occurs", "Only when no exception occurs", "Always, regardless of whether an exception occurred or was handled", "Only in Debug mode"], correctAnswer: 2 },
          { id: "q4", question: "What is the primary advantage of Exception Filters ('when') over checking conditions inside the catch body?", options: ["They run in parallel", "The runtime evaluates the filter condition BEFORE unwinding the stack, preserving dump state", "They use less memory", "They disable GC"], correctAnswer: 1 },
          { id: "q5", question: "What class in System.Runtime.ExceptionServices captures an exception and rethrows it preserving stack context?", options: ["ExceptionHolder", "ExceptionDispatchInfo", "StackTraceManager", "ErrorCarrier"], correctAnswer: 1 },
          { id: "q6", question: "What property on Exception stores the nested original exception when wrapping errors?", options: ["OriginalException", "InnerException", "BaseError", "ParentException"], correctAnswer: 1 },
          { id: "q7", question: "From which base class should all custom domain exceptions inherit?", options: ["System.Object", "System.Exception", "System.Error", "System.Throwable"], correctAnswer: 1 },
          { id: "q8", question: "What RFC standard defines structured JSON error responses in modern Web APIs?", options: ["RFC 2616", "RFC 7807 (Problem Details for HTTP APIs)", "RFC 1035", "RFC 822"], correctAnswer: 1 },
          { id: "q9", question: "Can a single 'try' block have multiple 'catch' blocks in C#?", options: ["Yes, evaluated top-to-bottom for the first matching type/filter", "No, only one catch block is permitted", "Up to 2 only", "Only if finally is omitted"], correctAnswer: 0 },
          { id: "q10", question: "What is the recommended design practice for catching System.Exception broadly?", options: ["Catch broad Exception in every single method", "Catch broad Exception only at top-level boundary handlers / middleware for logging and graceful shutdown", "Never catch exceptions", "Catch only in constructors"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "14. Delegates, Action, Func, Predicate & Event Architecture",
      detail: "Master function pointers and reactive event systems: Custom delegates, Multicast delegates (+=, -=), Action, Func, Predicate, Anonymous methods, Lambda expressions, Event publishing and consumption (EventHandler<T>), and preventing Event Memory Leaks with Weak Events.",
      tags: ["Delegates", "Action", "Func", "Predicate", "Lambdas", "Events", "EventHandler", "Weak Events"],
      key: ["Delegates vs Function Pointers", "Func vs Action vs Predicate", "Event Encapsulation", "Weak Events & Memory Leaks"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Real-Time Telemetry Event Publisher & Memory Leak Prevention",
          "Building a high-throughput stock trading ticker: Event publishers notify thousands of subscribed UI widgets. Failing to unsubscribe listeners creates severe memory leaks because publishers hold strong references to subscribers. Using Weak Events and proper unsubscription lifecycle management eliminates memory leaks.",
          "Analogy: A Delegate is a type-safe contract specifying a phone number. An Event is an emergency broadcast radio tower (+= subscribes your radio receiver, -= unsubscribes). If you move to a new house without unsubscribing, the radio station still mails you letters forever (memory leak!).",
          "// Modern Event Publishing with EventHandler<T>\npublic class OrderCompletedEventArgs(int orderId, decimal total) : EventArgs\n{\n    public int OrderId { get; } = orderId;\n    public decimal Total { get; } = total;\n}\n\npublic class OrderService\n{\n    // Thread-safe event declaration\n    public event EventHandler<OrderCompletedEventArgs>? OrderCompleted;\n\n    public void CompleteOrder(int id, decimal total)\n    {\n        // Safe invocation with null check (?.)\n        OrderCompleted?.Invoke(this, new OrderCompletedEventArgs(id, total));\n    }\n}",
          "Pro tip: Always use the null-conditional operator 'MyEvent?.Invoke(this, args)' to prevent race condition NullReferenceExceptions when subscribers unsubscribe concurrently."),
        DC("Delegates & Events Programming Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/delegates/", "Microsoft"),
        YT("Delegates, Func, Action & Events Masterclass", "https://www.youtube.com/watch?v=vJap3b0E5lQ", "IAmTimCorey")
      ],
      prac: [
        EX("Exercism C# — Delegates & Events", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test Multicast Delegates in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Delegates & Type-Safe Function Pointers",
          subtitle: "Understanding Delegate Internals, Invocation Lists, and Method Referencing",
          content: "A Delegate in C# is a type-safe reference type that holds references to one or more methods matching a specific signature.\n\nDelegate Mechanics:\n1. Type Safety: The C# compiler verifies return type and parameter types at compile time.\n2. Multicast Capabilities: A delegate can hold an internal invocation list of multiple methods using the '+=' operator.\n3. Underlying Structure: Derives from System.MulticastDelegate with Target (object instance) and Method (MethodInfo pointer).",
          codeSnippet: `// 1. Custom Delegate Declaration
public delegate decimal TaxCalculator(decimal subtotal);

public class TaxService
{
    public static decimal CalculateUsTax(decimal subtotal) => subtotal * 0.08m;
    public static decimal CalculateEuTax(decimal subtotal) => subtotal * 0.20m;
}

// 2. Assigning and Invoking Delegates
TaxCalculator calc = TaxService.CalculateUsTax;
decimal usTax = calc(100m); // 8.00m

// Reassigning to another method
calc = TaxService.CalculateEuTax;
decimal euTax = calc(100m); // 20.00m`,
          keyTakeaways: [
            "Delegates are type-safe function pointers that encapsulate method references.",
            "Multicast delegates invoke a chain of methods sequentially.",
            "Forms the technical foundation of LINQ, callbacks, and the C# event model."
          ],
          proTip: "In modern C#, prefer standard BCL delegates (Action, Func) over declaring custom delegate types unless specialized parameter names add vital domain clarity."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Standard BCL Delegates (Action, Func, Predicate)",
          subtitle: "Generic Callbacks and Functional Method Signatures",
          content: "The .NET Base Class Library provides pre-defined generic delegate types that eliminate the need to declare custom delegate types:\n\n1. Action / Action<T1, ...>: Represents a method that takes 0 to 16 parameters and returns 'void'.\n2. Func<T1, ..., TResult>: Represents a method that takes 0 to 16 parameters and returns a value of type 'TResult' (last type parameter is ALWAYS the return type!).\n3. Predicate<T>: Represents a method that takes a parameter of type T and returns a 'bool' (equivalent to Func<T, bool>).",
          codeSnippet: `// 1. Action: No return value (void)
Action<string> logMessage = msg => Console.WriteLine($"[LOG]: {msg}");
logMessage("Application initialized");

// 2. Func: Last parameter is ALWAYS the return type!
Func<int, int, int> multiply = (a, b) => a * b;
int product = multiply(6, 7); // 42

// 3. Predicate: Returns boolean (Filter condition)
Predicate<int> isEven = n => n % 2 == 0;
bool check = isEven(14); // True`,
          keyTakeaways: [
            "Action returns void; Func returns a value of type TResult.",
            "In Func<T1, T2, TResult>, the last generic type parameter is the return type.",
            "Predicate<T> is a shorthand for Func<T, bool>."
          ],
          proTip: "Use Func<T, Task> for asynchronous callbacks to ensure returned Tasks are awaited properly by callers."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Event Publishing, Subscription & Encapsulation",
          subtitle: "The Observer Pattern and Thread-Safe Event Invocations",
          content: "An Event is an encapsulated wrapper around a delegate that enforces the Observer Pattern.\n\nWhy Use 'event' Over Raw Delegates:\n- Encapsulation: External callers can ONLY subscribe (+=) or unsubscribe (-=). They CANNOT overwrite the delegate ('event = null') or trigger it directly from outside the publisher class!\n- Standard Pattern: Uses EventHandler or EventHandler<TEventArgs>.",
          codeSnippet: `public class PaymentEventArgs(decimal amount, string transactionId) : EventArgs
{
    public decimal Amount { get; } = amount;
    public string TransactionId { get; } = transactionId;
}

public class PaymentProcessor
{
    // Encapsulated Event Declaration
    public event EventHandler<PaymentEventArgs>? PaymentSucceeded;

    public void ProcessPayment(decimal amount)
    {
        string txId = Guid.NewGuid().ToString("N");
        
        // Thread-Safe Null-Conditional Invocation
        PaymentSucceeded?.Invoke(this, new PaymentEventArgs(amount, txId));
    }
}`,
          keyTakeaways: [
            "The 'event' keyword restricts external manipulation to '+=' and '-=' only.",
            "Thread-safe event invocation uses the null-conditional operator 'Event?.Invoke(this, args)'.",
            "Derive custom event arguments from System.EventArgs."
          ],
          proTip: "Always use 'EventHandler<T>' for standard .NET events to remain consistent with framework idioms."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Lambda Expressions, Closures & Variable Capture",
          subtitle: "Anonymous Functions, Heap Closures, and Allocation Costs",
          content: "Lambda expressions ('(params) => expression') provide inline anonymous function syntax.\n\nClosures and Variable Capture:\n- When a lambda references a local variable from its enclosing scope, the C# compiler generates a hidden compiler class on the Heap (a Closure).\n- Capturing variables allocates heap memory and can keep large objects alive longer than expected.\n- Static Lambdas (C# 9+): 'static (a, b) => a + b' guarantees zero variable capture and prevents accidental closure allocations.",
          codeSnippet: `int threshold = 50;

// CLOSURE ALLOCATION: Captures local variable 'threshold' onto the Heap!
Func<int, bool> isAboveThreshold = n => n > threshold;

// STATIC LAMBDA (C# 9+): Guarantees ZERO variable capture & ZERO closure allocations!
Func<int, int, bool> isGreater = static (val, limit) => val > limit;`,
          keyTakeaways: [
            "Lambdas provide concise syntax for inline delegates and LINQ expressions.",
            "Capturing outer variables creates a heap-allocated closure class instance.",
            "Use 'static' lambdas (C# 9+) in hot code paths to prevent closure heap allocations."
          ],
          proTip: "Prefix lambdas with 'static' whenever they don't need outer variables to let the compiler enforce zero allocations."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Event Memory Leaks & Weak Event Patterns",
          subtitle: "Preventing Memory Leaks in Long-Running Applications",
          content: "Why Events Cause Memory Leaks:\n- When a subscriber subscribes to an event ('publisher.Event += subscriber.OnEvent'), the publisher's delegate invocation list holds a strong reference to the subscriber.\n- Even if all other references to the subscriber are dropped, the Garbage Collector CANNOT collect the subscriber because the publisher is still keeping it alive!\n\nSolutions:\n1. Explicit Unsubscription: Always call '-=' in Dispose() or when components unmount.\n2. Weak Event Pattern: Uses WeakReference to allow subscribers to be garbage collected even while subscribed.",
          codeSnippet: `public class DataSubscriber : IDisposable
{
    private readonly PublisherService _publisher;

    public DataSubscriber(PublisherService publisher)
    {
        _publisher = publisher;
        _publisher.DataReceived += OnDataReceived; // Subscribed!
    }

    private void OnDataReceived(object? sender, EventArgs e) { }

    public void Dispose()
    {
        // CRITICAL: Unsubscribe to prevent memory leak!
        _publisher.DataReceived -= OnDataReceived;
    }
}`,
          keyTakeaways: [
            "Event subscriptions create strong references from publisher to subscriber.",
            "Failing to unsubscribe long-lived publishers leads to progressive memory leaks.",
            "Always unsubscribe in IDisposable.Dispose() or utilize Weak Event listeners."
          ],
          proTip: "In desktop (WPF/MAUI) or single-page apps, event leaks are the #1 cause of zombie object memory growth."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is a delegate in C#?", options: ["A database role", "A type-safe function pointer referencing methods with a matching signature", "An async thread pool", "A class access modifier"], correctAnswer: 1 },
          { id: "q2", question: "What is the key difference between Action<T> and Func<T, TResult>?", options: ["Action returns void; Func returns a value of type TResult", "Func returns void; Action returns a value", "Action is asynchronous", "Func runs on GPU"], correctAnswer: 0 },
          { id: "q3", question: "What does the 'event' keyword prevent external callers from doing?", options: ["Subscribing with +=", "Directly invoking the delegate or resetting it to null from outside the declaring class", "Reading event names", "Unsubscribing with -="], correctAnswer: 1 },
          { id: "q4", question: "Why do event subscriptions frequently cause memory leaks in long-running applications?", options: ["Events double memory size", "The publisher holds a strong reference to the subscriber in its invocation list, preventing GC collection", "Events disable the JIT compiler", "Events lock CPU threads"], correctAnswer: 1 },
          { id: "q5", question: "How do you invoke an event safely against null subscribers and race conditions in modern C#?", options: ["MyEvent()", "MyEvent?.Invoke(this, e)", "if (MyEvent != null) MyEvent()", "CallEvent(MyEvent)"], correctAnswer: 1 },
          { id: "q6", question: "What is a Multicast Delegate in C#?", options: ["A delegate that runs across multiple cloud servers", "A delegate holding references to and sequentially invoking multiple methods in an invocation list", "A delegate that returns multiple types", "A static delegate"], correctAnswer: 1 },
          { id: "q7", question: "What feature in C# 9 ensures that a lambda expression does not capture outer variables into a heap closure?", options: ["async lambdas", "static lambdas", "readonly lambdas", "pure lambdas"], correctAnswer: 1 },
          { id: "q8", question: "What is the return type of a Predicate<T> delegate?", options: ["void", "int", "bool", "Task"], correctAnswer: 2 },
          { id: "q9", question: "In 'Func<int, string, double>', what is the return type of the delegate?", options: ["int", "string", "double", "void"], correctAnswer: 2 },
          { id: "q10", question: "What happens if one method in a multicast delegate chain throws an unhandled exception?", options: ["Subsequent methods in the invocation list are not executed", "All other methods execute normally", "The exception is ignored", "The CLR restarts"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "15. LINQ Core: Deferred Execution, Queries, Joins, Grouping & Projections",
      detail: "Master Language Integrated Query (LINQ): IEnumerable<T> vs IQueryable<T>, Deferred / Lazy Execution vs Immediate Execution (ToList, ToDictionary), Filtering (Where, OfType), Projections (Select, SelectMany), Sorting (OrderBy, ThenBy), Joins (Join, GroupJoin), Grouping (GroupBy, ToLookup), and Aggregations.",
      tags: ["LINQ", "IEnumerable", "IQueryable", "Deferred Execution", "SelectMany", "GroupBy", "Joins"],
      key: ["Deferred vs Immediate Execution", "IEnumerable vs IQueryable", "Select vs SelectMany", "GroupBy & ToLookup"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: High-Performance In-Memory Data Pipeline with LINQ",
          "Processing millions of transactions in memory: Understanding Deferred Execution avoids redundant database roundtrips, while SelectMany flattens nested customer order lines into a single stream, and GroupBy partitions metrics for reporting.",
          "Analogy: Deferred Execution is like writing a recipe on a piece of paper—writing the recipe consumes zero ingredients. Only when you call 'ToList()' (baking the cake) are the actual ingredients mixed and consumed.",
          "// LINQ Queries & Deferred Execution\nvar highValueOrders = orders\n    .Where(o => o.Status == OrderStatus.Shipped) // Deferred (not executed yet)\n    .SelectMany(o => o.LineItems)                // Flattens nested collections\n    .GroupBy(item => item.Category)              // Group by category\n    .Select(g => new {\n        Category = g.Key,\n        TotalRevenue = g.Sum(x => x.UnitPrice * x.Quantity)\n    })\n    .OrderByDescending(x => x.TotalRevenue)\n    .ToList(); // IMMEDIATE EXECUTION: Pipeline executes here!",
          "Pro tip: Be aware of Multiple Enumeration! If you iterate over an IEnumerable<T> query multiple times without calling .ToList(), the entire query and database call will re-execute every time."),
        DC("LINQ in C# Overview", "https://learn.microsoft.com/en-us/dotnet/csharp/linq/", "Microsoft"),
        YT("LINQ in C# Masterclass", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — LINQ", "https://exercism.org/tracks/csharp/concepts/linq", "Exercism", "Interactive exercises"),
        SB("Test LINQ Queries in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: LINQ Architecture & Deferred Execution",
          subtitle: "Lazy Evaluation, Yield Return Iterators, and Immediate Materialization",
          content: "Language Integrated Query (LINQ) provides a declarative syntax for querying collections, databases, and XML.\n\nDeferred vs Immediate Execution:\n1. Deferred (Lazy) Execution: Methods like Where, Select, Take, and Skip do NOT execute immediately when defined. They return an iterator query that executes ONLY when enumerated (e.g. via foreach, ToList, ToArray, Count).\n2. Immediate Execution: Methods like ToList(), ToDictionary(), ToArray(), Count(), First(), and Sum() force immediate query execution and materialize results in memory.",
          codeSnippet: `List<int> numbers = [1, 2, 3, 4, 5];

// 1. Query Definition (Deferred — Zero iterations happen here!)
var query = numbers.Where(n => {
    Console.WriteLine($"Filtering: {n}");
    return n > 2;
});

Console.WriteLine("Query created. Adding number 10...");
numbers.Add(10); // Added BEFORE execution!

// 2. Materialization (Immediate Execution occurs NOW!)
List<int> results = query.ToList(); // 10 is included in output!`,
          keyTakeaways: [
            "LINQ query operators use deferred execution via iterator state machines.",
            "Queries evaluate the current state of underlying collections when enumerated.",
            "Materializing methods (ToList, ToArray) force immediate execution."
          ],
          proTip: "Beware of Multiple Enumeration: Calling Count() followed by foreach on an IEnumerable triggers two separate query executions. Call ToList() first if reusing results."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: IEnumerable<T> vs IQueryable<T> (In-Memory vs Database)",
          subtitle: "Memory Iterators vs Expression Trees for Entity Framework Core",
          content: "Understanding the difference between IEnumerable<T> and IQueryable<T> is critical for backend engineering:\n\n1. IEnumerable<T> (LINQ to Objects):\n   • Operates on in-memory collections using compiled delegates (Func<T, bool>).\n   • All data must be loaded into local RAM before filtering occurs.\n\n2. IQueryable<T> (LINQ to SQL / EF Core):\n   • Operates on external data sources using Expression Trees (Expression<Func<T, bool>>).\n   • Translates LINQ queries into native SQL statements executed directly on the database server.",
          codeSnippet: `// 1. IQueryable (EF Core): Translates to SQL SELECT * FROM Users WHERE Age > 18
IQueryable<User> dbQuery = dbContext.Users.Where(u => u.Age > 18);
var adultUsers = await dbQuery.ToListAsync(); // SQL executed on database!

// 2. IEnumerable (In-Memory): Downloads ALL users, then filters in C# RAM!
IEnumerable<User> memoryQuery = dbContext.Users.AsEnumerable().Where(u => u.Age > 18);`,
          keyTakeaways: [
            "IEnumerable<T> filters data in-memory within the .NET application process.",
            "IQueryable<T> translates queries into SQL expression trees executed on the database.",
            "Never call .AsEnumerable() or .ToList() before Where clauses on database queryables."
          ],
          proTip: "Keep queries as IQueryable<T> for as long as possible before calling ToListAsync() to let the database handle indexing and pagination."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Projections & Flattening (Select vs SelectMany)",
          subtitle: "Transforming Shapes and Flattening Nested Collections",
          content: "Projections transform elements into new shapes:\n\n1. Select: 1-to-1 mapping. Transforms each element into another object (e.g. Order -> OrderDto).\n2. SelectMany: 1-to-Many flattening. Flattens sequences of sequences (e.g. a list of Orders, each with multiple LineItems, flattened into a single flat list of LineItems).",
          codeSnippet: `public record Order(int Id, List<string> Items);

List<Order> orders = [
    new(1, ["Book", "Pen"]),
    new(2, ["Laptop", "Mouse", "Keyboard"])
];

// 1. Select: Returns List<List<string>> (Nested structure)
var nested = orders.Select(o => o.Items);

// 2. SelectMany: Returns List<string> (Flattened list of all 5 items!)
List<string> allItems = orders.SelectMany(o => o.Items).ToList();
// allItems = ["Book", "Pen", "Laptop", "Mouse", "Keyboard"]`,
          keyTakeaways: [
            "Select performs one-to-one transformations.",
            "SelectMany flattens nested child collections into a single continuous stream.",
            "Essential for querying parent-child domain aggregate relationships."
          ],
          proTip: "Use SelectMany when parsing hierarchical folder structures, permission lists, or database child collections."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Grouping & Lookups (GroupBy vs ToLookup)",
          subtitle: "Bucketing Data by Keys and Fast Multi-Value Dictionaries",
          content: "Grouping partitions collection elements into buckets based on key selectors:\n\n1. GroupBy: Returns an IEnumerable<IGrouping<TKey, TElement>>. Uses deferred execution.\n2. ToLookup: Creates an immediate, immutable multi-value lookup table (ILookup<TKey, TElement>). Unlike Dictionary, looking up a non-existent key in an ILookup returns an empty sequence instead of throwing KeyNotFoundException.",
          codeSnippet: `public record Employee(string Department, string Name, decimal Salary);

List<Employee> team = [
    new("Engineering", "Alice", 120_000m),
    new("Engineering", "Bob", 110_000m),
    new("Marketing", "Charlie", 95_000m)
];

// 1. GroupBy Aggregation
var deptSalaries = team
    .GroupBy(e => e.Department)
    .Select(g => new {
        Department = g.Key,
        AverageSalary = g.Average(e => e.Salary),
        Headcount = g.Count()
    });

// 2. Immediate ILookup Multi-Map
var deptLookup = team.ToLookup(e => e.Department);
var engineers = deptLookup["Engineering"]; // Alice, Bob
var empty = deptLookup["HR"];             // Returns empty sequence safely!`,
          keyTakeaways: [
            "GroupBy partitions items by keys and supports aggregation calculations (Sum, Average, Min, Max).",
            "ToLookup creates an immediate immutable multi-map index.",
            "ILookup safely returns empty enumerables for missing keys without throwing exceptions."
          ],
          proTip: "Use ToLookup when you need to group data once and perform fast repeated lookups by key throughout a request lifecycle."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Joins & Set Operations (Join, GroupJoin, Intersect, Distinct)",
          subtitle: "Relational Joins, Cross Joins, and Set Operations",
          content: "LINQ supports relational and set operations across multiple datasets:\n\n1. Join: Performs inner joins matching elements on matching key selectors.\n2. GroupJoin: Performs left-outer / hierarchical joins.\n3. Set Operations: Distinct, Union, Intersect, Except (and their 'By' counterparts like DistinctBy in modern .NET).",
          codeSnippet: `public record Department(int Id, string Name);
public record User(int DeptId, string Name);

List<Department> depts = [new(1, "IT"), new(2, "HR")];
List<User> users = [new(1, "Sarah"), new(1, "David"), new(2, "Emma")];

// Inner Join
var query = users.Join(
    depts,
    u => u.DeptId,
    d => d.Id,
    (u, d) => new { UserName = u.Name, Department = d.Name }
);`,
          keyTakeaways: [
            "Join correlates elements from two collections based on matching keys.",
            "GroupJoin produces hierarchical parent-child joined structures.",
            "Set operators (Distinct, Union, Intersect, Except) provide algebraic set math."
          ],
          proTip: "In modern .NET, prefer 'DistinctBy(x => x.Id)' to deduplicate objects by specific properties without overriding Equals()."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is Deferred Execution in LINQ?", options: ["Queries run on a background thread", "Queries do not execute when defined; they execute only when the query results are actually enumerated or materialized", "Queries are executed by the GPU", "Queries only run once per day"], correctAnswer: 1 },
          { id: "q2", question: "What is the key difference between IEnumerable<T> and IQueryable<T> in Entity Framework Core?", options: ["IEnumerable is for databases; IQueryable is for memory", "IQueryable translates queries into SQL expression trees executed on the database server; IEnumerable filters in local application memory", "There is no difference", "IQueryable is obsolete"], correctAnswer: 1 },
          { id: "q3", question: "Which LINQ operator flattens a sequence of nested child collections into a single sequence?", options: ["Select", "SelectMany", "Flatten", "Unpack"], correctAnswer: 1 },
          { id: "q4", question: "What happens if you search for a non-existent key in an ILookup<TKey, TElement>?", options: ["Throws KeyNotFoundException", "Returns an empty enumerable sequence safely without throwing", "Returns null", "Throws NullReferenceException"], correctAnswer: 1 },
          { id: "q5", question: "Which of the following LINQ methods forces immediate execution and materialization of a query?", options: ["Where()", "Select()", "ToList()", "Skip()"], correctAnswer: 2 },
          { id: "q6", question: "What risk occurs when iterating an IEnumerable<T> query multiple times without calling .ToList() first?", options: ["Compilation error", "Multiple Enumeration: The entire query and database operation executes redundantly on each iteration", "Memory corruption", "Stack overflow"], correctAnswer: 1 },
          { id: "q7", question: "Which LINQ method filters elements based on their exact runtime type?", options: ["WhereType", "OfType<T>()", "CastAs<T>()", "FilterType<T>()"], correctAnswer: 1 },
          { id: "q8", question: "What LINQ operator partitions a dataset into groups based on a key?", options: ["GroupBy", "Partition", "Bucket", "SortBy"], correctAnswer: 0 },
          { id: "q9", question: "What is the return type of a LINQ GroupBy operation?", options: ["Dictionary<TKey, TValue>", "IEnumerable<IGrouping<TKey, TElement>>", "List<T>", "Array"], correctAnswer: 1 },
          { id: "q10", question: "Which method computes the average value of numeric elements in a LINQ query?", options: ["Mean()", "Average()", "Avg()", "CalcAverage()"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "16. Modern LINQ (.NET 6 to .NET 9): Chunk, MinBy, MaxBy, CountBy, Index & AggregateBy",
      detail: "Master modern high-performance LINQ operators: .NET 6 additions (Chunk, Zip, MinBy, MaxBy, DistinctBy, UnionBy, IntersectBy, ExceptBy, Take with Range), and cutting-edge .NET 9 LINQ additions (CountBy, Index, AggregateBy).",
      tags: ["Modern LINQ", ".NET 6", ".NET 9", "Chunk", "MinBy", "MaxBy", "CountBy", "Index", "AggregateBy"],
      key: ["Chunk & Batching", "MinBy & MaxBy", "CountBy (.NET 9)", "Index (.NET 9)", "AggregateBy (.NET 9)"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Batching API Requests & Aggregation with .NET 9 LINQ",
          "Processing high-scale telemetry in .NET 9: 'Chunk(100)' splits 100,000 items into clean 100-item batches for bulk database inserts, 'CountBy' computes categorical frequency counts in a single zero-allocation pass, and 'Index()' pairs elements with 0-based indices without manual counters.",
          "Analogy: 'Chunk' is like packing bulk goods into standardized 10-item shipping boxes for easy transport. 'CountBy' is like a smart voting tally machine that counts votes per candidate in one quick swipe without sorting ballots first.",
          "// Modern .NET 6 & .NET 9 LINQ Innovations\n// 1. Chunking for Batch Database Writes (.NET 6)\nint[] ids = [1, 2, 3, 4, 5, 6, 7, 8];\nforeach (int[] batch in ids.Chunk(3))\n{\n    // Batches: [1,2,3], [4,5,6], [7,8]\n    await ProcessBatchAsync(batch);\n}\n\n// 2. CountBy (.NET 9) — Frequency counting in one pass!\nstring[] words = [\"apple\", \"banana\", \"apple\", \"cherry\", \"banana\", \"apple\"];\nforeach (var (word, count) in words.CountBy(w => w))\n{\n    Console.WriteLine($\"{word}: {count}\"); // apple: 3, banana: 2, cherry: 1\n}\n\n// 3. Index (.NET 9) — (Index, Item) Pairs!\nforeach (var (index, item) in ids.Index())\n{\n    Console.WriteLine($\"Slot {index} holds {item}\");\n}",
          "Pro tip: Use 'MinBy' and 'MaxBy' (.NET 6+) instead of 'OrderBy().FirstOrDefault()' to find extreme values in O(n) linear time rather than O(n log n) sort time."),
        DC("New LINQ Methods in .NET 6 to .NET 9", "https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview", "Microsoft"),
        YT(".NET 9 New LINQ Methods Deep Dive", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Modern LINQ Track", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test .NET 9 CountBy and Index in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: .NET 6 Chunking & Batching (Chunk)",
          subtitle: "Splitting Large Datasets into Manageable Fixed-Size Batches",
          content: "Prior to .NET 6, splitting a collection into batches required custom extension methods or awkward Skip/Take loops.\n\nHow 'Chunk' Works in .NET 6+:\n- 'collection.Chunk(size)': Splits elements into chunks of a specified maximum size.\n- Returns IEnumerable<T[]>.\n- Essential for bulk database inserts (e.g. EF Core bulk insert batches of 1,000), external API rate limiting, and parallel task distribution.",
          codeSnippet: `List<int> userIds = Enumerable.Range(1, 105).ToList();

// Split into batches of 50
foreach (int[] batch in userIds.Chunk(50))
{
    Console.WriteLine($"Processing batch of {batch.Length} items...");
    // Batch 1: 50 items
    // Batch 2: 50 items
    // Batch 3: 5 items
}`,
          keyTakeaways: [
            "Chunk(size) partitions collections into fixed-size arrays.",
            "The final chunk contains remaining elements if count is not evenly divisible.",
            "Eliminates custom batching boilerplate across database and network pipelines."
          ],
          proTip: "Use 'Chunk()' when sending batch notification emails or executing SQL bulk copy operations to keep memory usage flat."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Extreme Lookups with MinBy & MaxBy (.NET 6)",
          subtitle: "O(n) Linear Value Finding vs O(n log n) OrderBy Overhead",
          content: "Finding the object with the minimum or maximum property value was historically slow: 'items.OrderBy(x => x.Price).FirstOrDefault()', which sorts the entire collection in O(n log n) time.\n\nMinBy and MaxBy:\n- 'items.MaxBy(x => x.Score)': Scans the collection in a single O(n) linear pass.\n- Returns the single matching object directly (or null/default if collection is empty).\n- Drastically reduces CPU execution time and memory allocations.",
          codeSnippet: `public record Product(string Name, decimal Price, double Rating);

List<Product> catalog = [
    new("Laptop", 1200m, 4.8),
    new("Headphones", 150m, 4.9),
    new("Monitor", 350m, 4.7)
];

// O(n) Single Pass Extreme Lookups (.NET 6+)
Product? highestRated = catalog.MaxBy(p => p.Rating);
Product? cheapest = catalog.MinBy(p => p.Price);

Console.WriteLine($"Top Rated: {highestRated?.Name} ({highestRated?.Rating})");
Console.WriteLine($"Cheapest: {cheapest?.Name} ({cheapest?.Price:C})");`,
          keyTakeaways: [
            "MinBy and MaxBy find extrema in O(n) single-pass linear time.",
            "Replaces slow and expensive 'OrderBy().FirstOrDefault()' patterns.",
            "Returns default(T) if the source collection is empty."
          ],
          proTip: "Replace all instances of 'OrderBy(x => x.Prop).First()' with 'MinBy(x => x.Prop)' to speed up microservice response times."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Set By-Operators (DistinctBy, UnionBy, IntersectBy, ExceptBy)",
          subtitle: "Property-Keyed Set Operations Without Implementing IEquatable",
          content: ".NET 6 introduced 'By' variants for all classic set operators:\n\nSet Operations by Key:\n1. DistinctBy(keySelector): Deduplicates elements based on a selected property key.\n2. UnionBy(second, keySelector): Combines two collections, omitting duplicate keys.\n3. IntersectBy(secondKeys, keySelector): Returns elements whose keys exist in the second key set.\n4. ExceptBy(secondKeys, keySelector): Returns elements whose keys do NOT exist in the second key set.",
          codeSnippet: `public record UserProfile(int Id, string Email);

List<UserProfile> users = [
    new(1, "alex@domain.com"),
    new(2, "sarah@domain.com"),
    new(1, "alex.duplicate@domain.com") // Duplicate ID!
];

// Deduplicate by ID property directly (.NET 6+)
var uniqueUsers = users.DistinctBy(u => u.Id).ToList();
// Results in exactly 2 users (ID 1 and ID 2)`,
          keyTakeaways: [
            "'By' operators perform set operations on specific property keys.",
            "Eliminates the need to create custom IEqualityComparer<T> classes.",
            "Greatly simplifies data deduplication and delta synchronization."
          ],
          proTip: "Use 'ExceptBy' when synchronizing local cache against database keys to find records that need to be created or deleted."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: CountBy & AggregateBy in .NET 9",
          subtitle: "High-Performance Categorical Frequency and Grouped Aggregations",
          content: ".NET 9 introduced CountBy and AggregateBy to perform grouped calculations without allocating intermediate IGrouping collections.\n\n1. CountBy(keySelector): Computes frequency counts for each distinct key in a single pass. Returns KeyValuePair<TKey, int>.\n2. AggregateBy(keySelector, seedFactory, func): Computes customized running aggregations per key with minimal memory allocations.",
          codeSnippet: `public record Order(string Category, decimal Total);

List<Order> sales = [
    new("Electronics", 500m),
    new("Books", 30m),
    new("Electronics", 200m),
    new("Books", 45m),
    new("Clothing", 80m)
];

// 1. CountBy (.NET 9) — Frequency per category
foreach (var (category, count) in sales.CountBy(o => o.Category))
{
    Console.WriteLine($"{category}: {count} orders");
}

// 2. AggregateBy (.NET 9) — Total revenue per category
var categoryTotals = sales.AggregateBy(
    keySelector: o => o.Category,
    seed: 0m,
    (currentTotal, order) => currentTotal + order.Total
);`,
          keyTakeaways: [
            "CountBy (.NET 9) counts key occurrences without GroupBy allocation overhead.",
            "AggregateBy (.NET 9) calculates running totals/aggregates per key efficiently.",
            "Delivers higher throughput and lower GC memory churn than traditional GroupBy."
          ],
          proTip: "Use CountBy and AggregateBy in telemetry and analytics services to aggregate millions of log rows with zero intermediate allocations."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Index() Operator in .NET 9",
          subtitle: "Elegant (Index, Item) Tuple Enumeration Without Manual Counters",
          content: ".NET 9 introduced the 'Index()' extension method, solving the classic problem of needing the loop index during foreach iteration.\n\nHow 'Index()' Works:\n- Returns an IEnumerable<(int Index, T Item)>.\n- Allows deconstructing directly in foreach loops: 'foreach (var (index, item) in collection.Index())'.\n- Replaces verbose 'for (int i = 0; ...)' loops and 'Select((item, index) => ...)' projections.",
          codeSnippet: `string[] stages = ["Build", "Test", "Analyze", "Deploy"];

// .NET 9 Index() Operator
foreach (var (index, stage) in stages.Index())
{
    Console.WriteLine($"Stage {index + 1} of {stages.Length}: {stage}");
    // Stage 1 of 4: Build
    // Stage 2 of 4: Test
    // Stage 3 of 4: Analyze
    // Stage 4 of 4: Deploy
}`,
          keyTakeaways: [
            "Index() (.NET 9) provides clean 0-based indices for every element in a sequence.",
            "Deconstructs cleanly into (int Index, T Item) tuples in foreach loops.",
            "Preserves iterator streaming without buffering full arrays in memory."
          ],
          proTip: "Use 'collection.Index()' in UI rendering and logging loops to output numbered list items effortlessly."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What does the 'Chunk(size)' LINQ operator introduced in .NET 6 do?", options: ["Splits strings by space", "Partitions a collection into arrays of a specified maximum chunk size", "Deletes old records", "Compresses data on disk"], correctAnswer: 1 },
          { id: "q2", question: "Why is 'MaxBy(x => x.Score)' superior to 'OrderByDescending(x => x.Score).FirstOrDefault()'?", options: ["MaxBy runs on GPU", "MaxBy executes in O(n) single-pass linear time without sorting the entire dataset in O(n log n) time", "MaxBy is thread-safe", "MaxBy converts items to strings"], correctAnswer: 1 },
          { id: "q3", question: "What does the 'CountBy' operator introduced in .NET 9 calculate?", options: ["Total length of an array", "Frequency count of occurrences for each distinct key in a single pass", "Database row counts", "Character count in strings"], correctAnswer: 1 },
          { id: "q4", question: "What does the 'Index()' operator introduced in .NET 9 return?", options: ["Database index", "A sequence of (int Index, T Item) tuples representing 0-based index and element pairs", "Array length", "Hash index"], correctAnswer: 1 },
          { id: "q5", question: "What method deduplicates elements based on a specific property key without implementing custom IEqualityComparer?", options: ["Distinct()", "DistinctBy()", "Unique()", "Deduplicate()"], correctAnswer: 1 },
          { id: "q6", question: "What does 'AggregateBy' introduced in .NET 9 provide?", options: ["Runs SQL queries", "Calculates customized running aggregations grouped by key with minimal memory allocations", "Sorts collections", "Encrypts objects"], correctAnswer: 1 },
          { id: "q7", question: "What does MinBy return if called on an empty collection?", options: ["Throws OutOfMemoryException", "Returns default(T) or null for reference types", "Throws IndexOutOfRangeException", "Returns 0 always"], correctAnswer: 1 },
          { id: "q8", question: "Which .NET version introduced Chunk, MinBy, MaxBy, and DistinctBy?", options: [".NET Core 3.1", ".NET 5", ".NET 6", ".NET 9"], correctAnswer: 2 },
          { id: "q9", question: "What does the 'ExceptBy' operator do?", options: ["Catches exceptions", "Returns elements from the first collection whose property keys do not exist in the specified second key collection", "Throws an error", "Filters null values"], correctAnswer: 1 },
          { id: "q10", question: "Can the .NET 9 'Index()' method be used on any IEnumerable<T> stream?", options: ["Yes, it works on any IEnumerable<T>", "No, it only works on List<T>", "Only on arrays", "Only in async methods"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "17. Reflection, Dynamic Code, Attributes & Caller Information",
      detail: "Master metadata inspection and dynamic invocation: System.Type, typeof vs GetType, PropertyInfo, MethodInfo, FieldInfo, Activator.CreateInstance, Dynamic Language Runtime ('dynamic' keyword), Custom Attributes ([AttributeUsage]), and Caller Information Attributes ([CallerMemberName], [CallerArgumentExpression] in C# 10).",
      tags: ["Reflection", "Attributes", "dynamic", "Activator", "CallerMemberName", "CallerArgumentExpression"],
      key: ["Reflection API (Type, MethodInfo)", "Activator.CreateInstance", "dynamic keyword & DLR", "Caller Information Attributes"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Automated DTO Validator & Guard Clause Engine",
          "Building a custom validation framework: Custom attributes like [StringLength] tag domain properties for validation. In C# 10, [CallerArgumentExpression] captures the exact code expression passed to guard methods, generating descriptive exception messages without manual string typing.",
          "Analogy: Reflection is like opening the hood of a car with a flashlight and magnifying glass to inspect serial numbers on every gear at runtime. CallerArgumentExpression is like a courtroom stenographer transcribing the exact words spoken by the caller.",
          "// C# 10 [CallerArgumentExpression] Guard Method\npublic static class Guard\n{\n    public static void ThrowIfNull<T>(\n        T? argument,\n        [System.Runtime.CompilerServices.CallerArgumentExpression(nameof(argument))] string? paramName = null)\n    {\n        if (argument is null)\n            throw new ArgumentNullException(paramName, $\"Value cannot be null: '{paramName}'\");\n    }\n}\n\n// Usage: Compiler automatically captures the expression \"user.Email\"!\nGuard.ThrowIfNull(user.Email);",
          "Pro tip: Avoid reflection on high-frequency hot code paths; use compiled Expression Trees or Roslyn Source Generators instead to achieve 100x faster execution."),
        DC("Reflection in .NET Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/concepts/reflection", "Microsoft"),
        YT("Reflection & CallerArgumentExpression in C#", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Reflection & Attributes", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test CallerArgumentExpression in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Reflection & Type Metadata Inspection",
          subtitle: "System.Type, typeof(), GetType(), and Runtime Member Discovery",
          content: "Reflection provides programmatic access to loaded assembly metadata, types, methods, properties, and constructors at runtime.\n\nCore Reflection Types:\n1. System.Type: Represents type declarations (classes, value types, interfaces).\n2. typeof(T): Resolves System.Type at compile time (fast).\n3. obj.GetType(): Resolves actual runtime System.Type of an object instance.\n4. Member Discovery: Type.GetProperties(), Type.GetMethods(), Type.GetConstructors().",
          codeSnippet: `public class UserAccount
{
    public int Id { get; set; }
    public string Username { get; set; } = "";
    public void Deactivate() => Console.WriteLine("Account deactivated");
}

// Inspecting Type Metadata at Runtime
Type type = typeof(UserAccount);
Console.WriteLine($"Type Name: {type.FullName}");

foreach (var prop in type.GetProperties())
{
    Console.WriteLine($"Property: {prop.Name} (Type: {prop.PropertyType.Name})");
}`,
          keyTakeaways: [
            "Reflection inspects assembly metadata, types, properties, and methods at runtime.",
            "typeof(T) evaluates at compile time; obj.GetType() evaluates at runtime.",
            "Useful for dependency injection containers, serializers, and plugin systems."
          ],
          proTip: "Cache PropertyInfo and MethodInfo instances in static dictionaries if using reflection repeatedly to avoid expensive repeated metadata queries."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Dynamic Instantiation & Late-Bound Invocation",
          subtitle: "Activator.CreateInstance, MethodInfo.Invoke, and Dynamic Assembly Loading",
          content: "Reflection allows instantiating types and invoking methods dynamically without compile-time knowledge of their class names.\n\nDynamic Invocation Patterns:\n1. Activator.CreateInstance(type): Invokes constructors dynamically to create object instances.\n2. MethodInfo.Invoke(instance, args): Executes a method dynamically.\n3. Assembly.LoadFrom(path): Loads external .dll plugin assemblies at runtime.",
          codeSnippet: `// Dynamic Instantiation via Activator
Type targetType = typeof(UserAccount);
object? instance = Activator.CreateInstance(targetType);

// Dynamic Property Assignment
PropertyInfo? prop = targetType.GetProperty("Username");
prop?.SetValue(instance, "sarah_connor");

// Dynamic Method Invocation
MethodInfo? method = targetType.GetMethod("Deactivate");
method?.Invoke(instance, null); // Executes Deactivate()!`,
          keyTakeaways: [
            "Activator.CreateInstance instantiates types dynamically via reflection.",
            "MethodInfo.Invoke allows late-bound method execution.",
            "Assembly loading enables extensible plugin architectures."
          ],
          proTip: "Prefer generic type constraints ('where T : new()') or compiled expression delegates over Activator.CreateInstance for high-frequency object creation."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: The 'dynamic' Keyword & Dynamic Language Runtime (DLR)",
          subtitle: "Bypassing Compile-Time Type Checking for Late Binding",
          content: "The 'dynamic' keyword (introduced in C# 4) instructs the compiler that operations on the variable should bypass static compile-time checking and be resolved at runtime by the Dynamic Language Runtime (DLR).\n\nWhen to Use 'dynamic':\n- Interoperating with dynamic languages (Python, JavaScript).\n- Handling loosely structured JSON or COM interop.\n- NOTE: Errors that would normally be caught at compile time result in runtime RuntimeBinderExceptions if member names are misspelled!",
          codeSnippet: `dynamic flexible = "Hello World";
Console.WriteLine(flexible.Length); // 11

flexible = new List<int> { 10, 20, 30 };
Console.WriteLine(flexible.Count);  // 3

// DANGER: RuntimeBinderException thrown at runtime if method does not exist!
// flexible.NonExistentMethod();`,
          keyTakeaways: [
            "'dynamic' defers member resolution and binding until runtime.",
            "Powered by the Dynamic Language Runtime (DLR) call site cache.",
            "Use with caution as it bypasses static type safety guarantees."
          ],
          proTip: "Avoid 'dynamic' in core domain logic; prefer strongly typed DTOs and records for compile-time safety and IDE autocomplete."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Custom Attributes & AttributeUsage",
          subtitle: "Declarative Metadata Tagging and Property Annotations",
          content: "Attributes attach declarative metadata annotations to classes, properties, methods, or parameters.\n\nCreating Custom Attributes:\n1. Derive from System.Attribute.\n2. Apply [AttributeUsage] to specify valid targets (Class, Property, Method) and whether multiple instances are permitted.\n3. Query at runtime using 'member.GetCustomAttribute<T>()'.",
          codeSnippet: `[AttributeUsage(AttributeTargets.Property, AllowMultiple = false)]
public class AuditedFieldAttribute(string eventName) : Attribute
{
    public string EventName { get; } = eventName;
}

public class Transaction
{
    [AuditedField("FinancialAmountChanged")]
    public decimal Amount { get; set; }
}

// Reading Custom Attribute Metadata
var propInfo = typeof(Transaction).GetProperty(nameof(Transaction.Amount));
var attr = propInfo?.GetCustomAttribute<AuditedFieldAttribute>();
if (attr != null)
{
    Console.WriteLine($"Audit Event Name: {attr.EventName}");
}`,
          keyTakeaways: [
            "Custom attributes extend System.Attribute and provide declarative metadata.",
            "[AttributeUsage] restricts valid targets (e.g. AttributeTargets.Property).",
            "Read metadata via 'GetCustomAttribute<T>()' or compile-time Roslyn Source Generators."
          ],
          proTip: "Use custom attributes to drive authorization policies ([Authorize(Roles = \"Admin\")]), validation rules, and Swagger documentation."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Caller Information Attributes & CallerArgumentExpression",
          subtitle: "Capturing Caller Method Names, File Paths, and Expressions Automatically",
          content: "Caller Information attributes instruct the Roslyn compiler to automatically inject caller details at compile time without runtime reflection overhead:\n\n1. [CallerMemberName]: Injects the calling method or property name (used in INotifyPropertyChanged).\n2. [CallerFilePath] & [CallerLineNumber]: Injects the source file path and line number for logging.\n3. [CallerArgumentExpression] (C# 10): Injects the exact source code string passed as an argument to a method, revolutionizing guard clauses and assertion libraries.",
          codeSnippet: `using System.Runtime.CompilerServices;

public static class ValidationGuards
{
    public static void RequireNotNull<T>(
        T? value,
        [CallerArgumentExpression(nameof(value))] string? expr = null,
        [CallerMemberName] string? member = null,
        [CallerLineNumber] int line = 0)
    {
        if (value is null)
        {
            throw new ArgumentNullException(expr, $"Validation failed: '{expr}' was null in {member} (line {line})");
        }
    }
}

// Caller Usage:
string? orderPayload = null;
// Throws: ArgumentNullException: "Validation failed: 'orderPayload' was null in Main (line 42)"
// ValidationGuards.RequireNotNull(orderPayload);`,
          keyTakeaways: [
            "Caller information attributes are injected at compile time with zero reflection overhead.",
            "[CallerArgumentExpression] (C# 10) captures the literal code expression string passed to a parameter.",
            "Standardizes clean guard clauses, assertion libraries, and structured telemetry logs."
          ],
          proTip: "Use the built-in .NET 6+ 'ArgumentNullException.ThrowIfNull(val)' which leverages [CallerArgumentExpression] internally."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is Reflection in .NET?", options: ["Rendering graphics on screen", "The ability to inspect metadata, types, methods, and properties of assemblies at runtime", "A database sync tool", "A method for file compression"], correctAnswer: 1 },
          { id: "q2", question: "How do you obtain the System.Type of a class at compile time in C#?", options: ["typeof(MyClass)", "MyClass.GetType()", "Type.Find(MyClass)", "GetClass(MyClass)"], correctAnswer: 0 },
          { id: "q3", question: "What does Activator.CreateInstance(type) do?", options: ["Creates a new thread", "Dynamically instantiates an object of the specified Type at runtime", "Deletes a class", "Compiles code to C++"], correctAnswer: 1 },
          { id: "q4", question: "What base class must all custom C# attributes derive from?", options: ["System.Metadata", "System.Attribute", "System.Annotation", "System.Decorator"], correctAnswer: 1 },
          { id: "q5", question: "What does the 'dynamic' keyword in C# do?", options: ["Runs code asynchronously", "Defers type checking and member resolution to runtime via the Dynamic Language Runtime (DLR)", "Allocates memory on GPU", "Encrypts variables"], correctAnswer: 1 },
          { id: "q6", question: "What attribute introduced in C# 10 captures the exact source code expression passed to a parameter?", options: ["[CallerMemberName]", "[CallerArgumentExpression]", "[ExpressionString]", "[SourceCapture]"], correctAnswer: 1 },
          { id: "q7", question: "Which attribute controls where a custom attribute can be applied (classes, methods, properties)?", options: ["[AttributeUsage]", "[TargetAttribute]", "[ValidOn]", "[AttributeTarget]"], correctAnswer: 0 },
          { id: "q8", question: "Why should heavy Reflection be avoided in performance-critical hot code loops?", options: ["Reflection requires admin rights", "Runtime metadata lookup and dynamic invocation introduce substantial CPU and allocation overhead", "It disables garbage collection", "It crashes the debugger"], correctAnswer: 1 },
          { id: "q9", question: "What attribute automatically injects the name of the calling method into an optional parameter?", options: ["[CallerMemberName]", "[CallerFilePath]", "[CallerLineNumber]", "[CallerName]"], correctAnswer: 0 },
          { id: "q10", question: "What exception is thrown at runtime if a method invoked on a 'dynamic' variable does not exist?", options: ["NullReferenceException", "RuntimeBinderException", "InvalidCastException", "MissingMethodException"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "18. Roslyn Source Generators, Interceptors & Compile-Time Metaprogramming",
      detail: "Master modern compile-time metaprogramming: Roslyn Compiler API, Incremental Source Generators (IIncrementalGenerator), zero-reflection JSON serialization ([JsonSerializable]), Regex Source Generators ([GeneratedRegex]), Native AOT trimming compatibility, and C# 12 Interceptors.",
      tags: ["Source Generators", "Roslyn", "Incremental Generators", "Native AOT", "GeneratedRegex", "Interceptors", "C# 12"],
      key: ["Roslyn Source Generators", "Incremental Generators (IIncrementalGenerator)", "Zero-Reflection Serialization", "Regex Source Generators"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Zero-Reflection JSON Serializer & Native AOT High-Speed Microservice",
          "Building an ultra-low-latency financial microservice deployed via Native AOT: Traditional System.Text.Json relies on runtime reflection, which is incompatible with Native AOT trimming and causes warmup latency. Roslyn Source Generators generate compile-time serialization code, achieving instant startup and zero reflection overhead.",
          "Analogy: Reflection is like a translator looking up every single word in a thick dictionary while you are speaking. A Roslyn Source Generator is like a printing press pre-printing the entire translated book in advance before the presentation begins.",
          "// Zero-Reflection System.Text.Json Source Generator\n[JsonSerializable(typeof(UserProfileDto))]\n[JsonSerializable(typeof(List<UserProfileDto>))]\npublic partial class AppJsonSerializerContext : JsonSerializerContext { }\n\n// Usage in Program.cs (Native AOT Compatible!)\nvar builder = WebApplication.CreateSlimBuilder(args);\nbuilder.Services.ConfigureHttpJsonOptions(options => {\n    options.SerializerOptions.TypeInfoResolverChain.Insert(0, AppJsonSerializerContext.Default);\n});",
          "Pro tip: Always use [GeneratedRegex] in .NET 7+ instead of 'new Regex(\"...\")'. It generates optimized C# state-machine code at compile time with zero runtime regex compilation latency."),
        DC("Roslyn Source Generators Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/roslyn-sdk/source-generators-overview", "Microsoft"),
        YT("C# Source Generators & Native AOT Masterclass", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Source Generators & Native AOT", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test [GeneratedRegex] in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Roslyn Compiler Pipeline & Source Generators",
          subtitle: "Compile-Time Code Augmentation Without Runtime Overhead",
          content: "Roslyn is the open-source C# compiler platform that exposes the entire compilation pipeline via APIs.\n\nHow Source Generators Work:\n1. Inspection: Source Generators inspect your user code, syntax trees, and semantic models during compilation.\n2. Generation: Emits additional C# source code files directly into the active compilation.\n3. Zero Reflection: Replaces runtime reflection with high-speed, type-safe compile-time generated code.\n4. Non-Destructive: Source generators can ADD new code (via partial classes and partial methods), but CANNOT modify or delete existing user code.",
          codeSnippet: `// Hand-written user class
public partial class UserViewModel
{
    // Partial method hook implemented by Source Generator!
    partial void OnNameChanged(string newName);
}`,
          keyTakeaways: [
            "Source Generators run inside the Roslyn compiler during build time.",
            "They augment existing classes using 'partial' classes and partial methods.",
            "They produce zero runtime reflection overhead and are 100% Native AOT compatible."
          ],
          proTip: "Inspect generated source files by setting '<EmitCompilerGeneratedFiles>true</EmitCompilerGeneratedFiles>' in your .csproj."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Incremental Generators (IIncrementalGenerator)",
          subtitle: "High-Speed Caching and IDE Compilation Performance",
          content: ".NET 6 introduced Incremental Source Generators (IIncrementalGenerator) to ensure IDEs and command-line builds remain fast.\n\nWhy Incremental Generators are Essential:\n- Traditional ISourceGenerator re-executed on every single keystroke in Visual Studio / VS Code, causing IDE lag.\n- IIncrementalGenerator uses fine-grained pipeline stages with caching. Only code changes that alter relevant syntax nodes trigger regeneration.\n- Transforms syntax models into value-equatable models for optimal caching.",
          codeSnippet: `using Microsoft.CodeAnalysis;

[Generator]
public class SimpleIncrementalGenerator : IIncrementalGenerator
{
    public void Initialize(IncrementalGeneratorInitializationContext context)
    {
        // 1. Filter syntax nodes cleanly
        var classDeclarations = context.SyntaxProvider
            .CreateSyntaxProvider(
                predicate: static (s, _) => s is Microsoft.CodeAnalysis.CSharp.Syntax.ClassDeclarationSyntax,
                transform: static (ctx, _) => ctx.Node)
            .Where(static m => m is not null);

        // 2. Register source output with incremental caching
        context.RegisterSourceOutput(classDeclarations, static (spc, source) => {
            // Emit generated C# code here
        });
    }
}`,
          keyTakeaways: [
            "IIncrementalGenerator is the mandatory modern standard for all Roslyn source generators.",
            "Uses fine-grained caching to prevent IDE performance degradation during editing.",
            "Transforms syntax trees into immutable pipeline models."
          ],
          proTip: "Ensure all transform models in your incremental pipeline implement IEquatable<T> for proper cache invalidation."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Zero-Reflection JSON with [JsonSerializable]",
          subtitle: "Eliminating Startup Warmup and Supporting Native AOT",
          content: "Traditional System.Text.Json uses runtime reflection to inspect property getters/setters, generating internal serializers dynamically on first call (warmup latency).\n\nSystem.Text.Json Source Generator (.NET 6+):\n- Applies [JsonSerializable] to a partial JsonSerializerContext class.\n- Generates complete type metadata and serialization IL code at build time.\n- Enables instant application startup and supports Native AOT trimming without reflection warnings.",
          codeSnippet: `using System.Text.Json.Serialization;

public record OrderDto(int Id, string CustomerEmail, decimal TotalAmount);

// Source Generated JSON Context (Zero Reflection!)
[JsonSourceGenerationOptions(WriteIndented = false, PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase)]
[JsonSerializable(typeof(OrderDto))]
[JsonSerializable(typeof(List<OrderDto>))]
public partial class OrderJsonContext : JsonSerializerContext { }

// Usage: Instant serialization with ZERO reflection!
var order = new OrderDto(101, "customer@domain.com", 249.99m);
string json = System.Text.Json.JsonSerializer.Serialize(order, OrderJsonContext.Default.OrderDto);`,
          keyTakeaways: [
            "[JsonSerializable] generates compile-time serialization logic for specified types.",
            "Eliminates reflection warmup latency on microservice cold starts.",
            "Guarantees safe compatibility with Native AOT trimming."
          ],
          proTip: "Always use [JsonSerializable] in AWS Lambda or Azure Functions serverless apps to cut cold start latency in half."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Regex Source Generators ([GeneratedRegex] in .NET 7+)",
          subtitle: "Compiling Regular Expressions into High-Speed C# State Machines",
          content: "Prior to .NET 7, Regex options were limited: interpreted regex (slow) or RegexOptions.Compiled (used runtime Reflection.Emit, incompatible with Native AOT and high startup cost).\n\n[GeneratedRegex] (.NET 7+):\n- Applied to a partial method returning Regex.\n- The Roslyn compiler generates a dedicated, highly optimized C# state-machine method tailored specifically to that exact regex pattern at compile time.\n- Throughput matches hand-written string parsing code with zero warmup overhead.",
          codeSnippet: `using System.Text.RegularExpressions;

public static partial class RegexPatterns
{
    // Generates high-speed C# state-machine at compile time!
    [GeneratedRegex(@"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$", RegexOptions.IgnoreCase)]
    public static partial Regex EmailValidator();
}

// Caller Usage:
bool isValid = RegexPatterns.EmailValidator().IsMatch("user@example.com");`,
          keyTakeaways: [
            "[GeneratedRegex] compiles regular expressions into specialized C# code during build.",
            "Eliminates runtime regex parsing overhead and JIT compilation delays.",
            "Fully compatible with Native AOT and trimmed deployments."
          ],
          proTip: "Replace all static Regex instances with [GeneratedRegex] partial methods in .NET 7/8/9."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: C# 12 Interceptors & Future Metaprogramming",
          subtitle: "Direct Call-Site Rewriting for Zero-Overhead Frameworks",
          content: "C# 12 introduced experimental Interceptors, allowing source generators to intercept specific method calls at compile time and reroute them to specialized generated methods.\n\nHow Interceptors Work:\n- Applied via the [InterceptsLocation] attribute.\n- Intercepts call sites (like 'app.MapGet(\"/api\", ...)') and substitutes them with direct, optimized method calls, bypassing delegate allocations and runtime route matching completely.",
          codeSnippet: `// Concept: C# 12 Interceptors reroute call sites at compile time
// MapGet calls are rewritten by ASP.NET Core source generators to direct method invocations!
app.MapGet("/api/status", () => "OK");`,
          keyTakeaways: [
            "Interceptors rewrite specific call sites during Roslyn compilation.",
            "Used by ASP.NET Core Minimal APIs in .NET 8/9 for Native AOT optimization.",
            "Represents the cutting edge of zero-overhead compile-time metaprogramming in C#."
          ],
          proTip: "Enable experimental interceptors via '<Features>InterceptorsPreview</Features>' in .csproj when experimenting with cutting-edge source generator architectures."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What are Roslyn Source Generators in C#?", options: ["Third-party code formatters", "Compiler plugins that inspect C# code during compilation and generate additional C# source files with zero runtime overhead", "Database ORM tools", "UI drag-and-drop designers"], correctAnswer: 1 },
          { id: "q2", question: "Why did .NET 6 introduce IIncrementalGenerator over ISourceGenerator?", options: ["To support Mac OS", "To implement fine-grained caching so only modified code triggers regeneration, keeping IDEs fast and responsive", "To compress binaries", "To compile C++"], correctAnswer: 1 },
          { id: "q3", question: "What attribute enables the System.Text.Json compile-time source generator?", options: ["[JsonSerializable]", "[JsonCompiler]", "[SourceJson]", "[AotJson]"], correctAnswer: 0 },
          { id: "q4", question: "What attribute introduced in .NET 7 compiles regular expressions into optimized C# state machines at build time?", options: ["[RegexCompile]", "[GeneratedRegex]", "[StaticRegex]", "[FastRegex]"], correctAnswer: 1 },
          { id: "q5", question: "Can a Roslyn Source Generator modify or delete existing hand-written user code?", options: ["Yes, it can rewrite files", "No, Source Generators can only ADD new code (via partial classes/methods)", "Only in Debug mode", "Only if marked unsafe"], correctAnswer: 1 },
          { id: "q6", question: "Why are Source Generators critical for Native AOT (Ahead-Of-Time) compilation?", options: ["Native AOT does not allow runtime reflection or dynamic code generation (Reflection.Emit)", "Source Generators make files smaller", "Source Generators are written in C", "They aren't critical"], correctAnswer: 0 },
          { id: "q7", question: "What setting in .csproj allows developers to inspect generated source files on disk?", options: ["<EmitCompilerGeneratedFiles>true</EmitCompilerGeneratedFiles>", "<ShowGenerators>1</ShowGenerators>", "<DebugSource>all</DebugSource>", "<SaveGeneratedCode>yes</SaveGeneratedCode>"], correctAnswer: 0 },
          { id: "q8", question: "What feature introduced in C# 12 allows source generators to rewrite method call sites at compile time?", options: ["Interceptors", "Proxies", "Decorators", "Rewriters"], correctAnswer: 0 },
          { id: "q9", question: "What keyword must hand-written classes and methods have to be extended by Source Generators?", options: ["virtual", "partial", "abstract", "override"], correctAnswer: 1 },
          { id: "q10", question: "What is the primary performance benefit of [GeneratedRegex] over standard Regex?", options: ["It uses less disk space", "Zero runtime regex compilation latency and throughput matching hand-written parsing state machines", "It supports emojis", "It runs asynchronously"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "19. Standard BCL Utilities: Iterators (yield), File Streams, JSON/XML Serialization, Regex & Time/UUID Types",
      detail: "Master foundational Base Class Library (BCL) utilities: Iterators with 'yield return' and 'yield break' state machines, File Streams & high-speed zero-copy I/O (FileStream, MemoryStream, Pipelines), System.Text.Json (source generators, polymorphic serialization, custom converters) vs XML/Binary, Regex & [GeneratedRegex], and essential BCL types (Guid UUID v7, Random.Shared, Stopwatch.GetElapsedTime, DateTimeOffset, DateOnly, TimeOnly, TimeSpan).",
      tags: ["Iterators", "yield return", "FileStream", "System.Text.Json", "Serialization", "Regex", "[GeneratedRegex]", "Guid UUID v7", "DateTimeOffset", "DateOnly", "Random.Shared", "Stopwatch"],
      key: ["yield return/break State Machine", "File & Memory Streams", "System.Text.Json Source Gen", "UUID v7 (Guid.CreateVersion7)", "[GeneratedRegex]", "DateTimeOffset vs DateTime"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: High-Throughput Event Ingestion, Batch Parsing & UUID v7 Storage",
          "Building a financial transaction ingestion pipeline: Using 'yield return' streams 100,000s of lines from a FileStream without loading the entire multi-gigabyte file into RAM. System.Text.Json source generation deserializes JSON payloads with zero reflection, and generating time-ordered UUID v7 Guids (Guid.CreateVersion7()) prevents B-Tree fragmentation in Postgres/SQL Server database indexes.",
          "Analogy: 'yield return' is like a water dispenser: it pours water into your cup one glass at a time as you drink, rather than dumping an entire 1,000-liter water tank onto your floor all at once. UUID v7 is like a ticket numbered sequentially with a precise millisecond timestamp on it, making filing in chronological drawers lightning fast.",
          "// High-Performance Stream Ingest with yield return & UUID v7\nusing System.Text.Json;\n\npublic static async IAsyncEnumerable<TransactionRecord> ReadTransactionsAsync(string filePath)\n{\n    using var stream = File.OpenRead(filePath);\n    using var reader = new StreamReader(stream);\n    \n    string? line;\n    while ((line = await reader.ReadLineAsync()) != null)\n    {\n        if (string.IsNullOrWhiteSpace(line)) continue;\n        var record = JsonSerializer.Deserialize<TransactionRecord>(line);\n        if (record is not null)\n        {\n            yield return record with { Id = Guid.CreateVersion7() }; // Time-ordered UUID v7!\n        }\n    }\n}\n\npublic record TransactionRecord(Guid Id, string AccountNumber, decimal Amount, DateTimeOffset Timestamp);",
          "Pro tip: Always use Guid.CreateVersion7() in .NET 9+ for database primary keys. Unlike random UUID v4, UUID v7 is monotonically time-ordered, boosting database clustered index insert speeds by up to 400%."),
        DC("Base Class Library (BCL) & System Utilities Guide", "https://learn.microsoft.com/en-us/dotnet/standard/base-types/", "Microsoft"),
        YT("C# System.Text.Json & New .NET 9 BCL Features", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Iterators & Strings Track", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test UUID v7 & yield return in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Iterators, Deferred Execution & yield return",
          subtitle: "State Machine Generation for Memory-Efficient Custom Iterators",
          content: "The 'yield' keyword enables custom iterators over collections without allocating intermediate lists.\n\nHow yield return Works:\n1. Compiler Transformation: Roslyn generates an internal state-machine class implementing IEnumerable<T> and IEnumerator<T>.\n2. Laziness: Code inside the iterator method does NOT execute when the method is initially called; execution only begins when MoveNext() is invoked on the enumerator.\n3. 'yield break': Immediately terminates iteration prematurely without executing remaining loop steps.",
          codeSnippet: `// Custom Fibonacci Generator with Zero Memory Allocation
public static IEnumerable<long> GenerateFibonacci(int count)
{
    if (count <= 0) yield break; // Terminate early
    
    long prev = 0, current = 1;
    yield return prev;
    
    for (int i = 1; i < count; i++)
    {
        yield return current;
        long next = prev + current;
        prev = current;
        current = next;
    }
}

// Caller evaluates lazily on demand:
foreach (long n in GenerateFibonacci(10))
{
    Console.Write($"{n} "); // Prints: 0 1 1 2 3 5 8 13 21 34
}`,
          keyTakeaways: [
            "yield return produces items on demand with O(1) memory footprint.",
            "Execution is deferred until iteration starts via foreach or LINQ.",
            "yield break terminates the iterator immediately."
          ],
          proTip: "Never perform expensive setup or parameter validation inside an iterator method directly; split into a validation wrapper and a private local iterator function to fail fast on invalid arguments."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: File Streams, Buffer Management & Zero-Copy I/O",
          subtitle: "Mastering FileStream, MemoryStream, Text Readers, and System.IO.Pipelines",
          content: "I/O performance in C# relies on selecting the appropriate Stream and Buffer abstraction.\n\nCore Stream Abstractions in .NET:\n1. FileStream: Raw byte-level access to disk files with buffer pooling (FileOptions.Asynchronous | FileOptions.SequentialScan).\n2. MemoryStream: In-memory byte array stream useful for cryptographic hashing and compression.\n3. StreamReader / StreamWriter: High-level text encoding/decoding wrappers.\n4. System.IO.Pipelines: High-speed zero-copy byte streaming originally designed for Kestrel web server.",
          codeSnippet: `// High-Performance Chunked File Copy with Memory Pools
public static async Task CopyLargeFileAsync(string sourcePath, string destPath, CancellationToken ct = default)
{
    var readOptions = new FileStreamOptions
    {
        Mode = FileMode.Open,
        Access = FileAccess.Read,
        Options = FileOptions.Asynchronous | FileOptions.SequentialScan,
        BufferSize = 65536 // 64 KB buffer
    };

    var writeOptions = new FileStreamOptions
    {
        Mode = FileMode.Create,
        Access = FileAccess.Write,
        Options = FileOptions.Asynchronous,
        BufferSize = 65536
    };

    await using var sourceStream = new FileStream(sourcePath, readOptions);
    await using var destStream = new FileStream(destPath, writeOptions);

    // Stream directly without loading full file into memory!
    await sourceStream.CopyToAsync(destStream, 65536, ct);
}`,
          keyTakeaways: [
            "Always wrap Streams in 'await using' declarations for guaranteed deterministic disposal.",
            "FileOptions.SequentialScan informs the OS kernel to prefetch disk blocks.",
            "Use CopyToAsync with explicit buffer sizes to avoid high-volume Gen 0 allocations."
          ],
          proTip: "Use 'RandomAccess' class in .NET 7/8/9 for multi-threaded, offset-based file reads and writes without managing FileStream position pointers."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: System.Text.Json & Modern Serialization Architectures",
          subtitle: "Source Generators, Polymorphic Models, Custom Converters & Utf8JsonReader",
          content: "System.Text.Json is the modern, high-performance JSON library in .NET.\n\nKey Capabilities:\n1. Source Generation: Compile-time serialization via [JsonSerializable] eliminates runtime reflection completely.\n2. Polymorphic Serialization: [JsonDerivedType] serializes object hierarchies with type discriminators.\n3. Custom Converters: Implement JsonConverter<T> for custom date, currency, or enum representations.\n4. Utf8JsonReader: Forward-only, zero-allocation reader operating directly on ReadOnlySpan<byte>.",
          codeSnippet: `using System.Text.Json;
using System.Text.Json.Serialization;

// 1. Polymorphic Type Hierarchy
[JsonPolymorphic(TypeDiscriminatorPropertyName = "$type")]
[JsonDerivedType(typeof(CreditCardPayment), typeDiscriminator: "credit")]
[JsonDerivedType(typeof(CryptoPayment), typeDiscriminator: "crypto")]
public abstract record PaymentMethod(decimal Amount);

public record CreditCardPayment(decimal Amount, string CardLast4) : PaymentMethod(Amount);
public record CryptoPayment(decimal Amount, string WalletAddress, string Network) : PaymentMethod(Amount);

// 2. Source Generator Context
[JsonSerializable(typeof(PaymentMethod))]
[JsonSerializable(typeof(CreditCardPayment))]
[JsonSerializable(typeof(CryptoPayment))]
public partial class PaymentJsonContext : JsonSerializerContext { }

// Serialization Usage:
PaymentMethod payment = new CryptoPayment(1500.00m, "0x71C...89B", "Ethereum");
string json = JsonSerializer.Serialize(payment, PaymentJsonContext.Default.PaymentMethod);`,
          keyTakeaways: [
            "System.Text.Json is up to 5x faster than Newtonsoft.Json with significantly lower RAM usage.",
            "[JsonPolymorphic] cleanly handles inheritance hierarchies with type discriminators.",
            "Source generators enable Native AOT compilation by generating C# serialization code at build time."
          ],
          proTip: "Set 'PropertyNamingPolicy = JsonNamingPolicy.CamelCase' and 'DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull' in production API options."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Regular Expressions & [GeneratedRegex]",
          subtitle: "Pattern Matching, Regex Engine Mechanics, and Build-Time State Machines",
          content: "Regular expressions parse and validate structured text strings.\n\nRegex Engine Modes in .NET:\n1. Interpreted Regex (Default): Slower execution, minimal startup time.\n2. RegexOptions.Compiled: Uses Reflection.Emit to generate MSIL at runtime (slow startup, high memory, incompatible with Native AOT).\n3. [GeneratedRegex] (.NET 7+): Roslyn source generator generates specialized C# matching state-machines at compile time. Zero startup latency, zero reflection, peak performance.",
          codeSnippet: `using System.Text.RegularExpressions;

public static partial class SecurityParsers
{
    // High-performance compile-time regex with non-backtracking timeout protection
    [GeneratedRegex(
        @"^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$", 
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 
        matchTimeoutMilliseconds: 200)]
    public static partial Regex EmailPattern();
}

// Usage:
bool isValid = SecurityParsers.EmailPattern().IsMatch("developer@dotnet.org");`,
          keyTakeaways: [
            "[GeneratedRegex] is the gold standard for regex in .NET 7/8/9.",
            "Always specify matchTimeoutMilliseconds to protect against ReDoS (Regular Expression Denial of Service) attacks.",
            "RegexOptions.NonBacktracking (.NET 7+) guarantees linear-time matching O(N)."
          ],
          proTip: "Use 'RegexOptions.NonBacktracking' when processing untrusted user input patterns to guarantee immune protection against catastrophic backtracking."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Modern BCL Types (UUID v7, Time Types & Random.Shared)",
          subtitle: "Guid.CreateVersion7, DateTimeOffset, DateOnly, TimeOnly, and Stopwatch.GetElapsedTime",
          content: "Modern .NET provides dedicated, specialized types for identity, time, and randomness.\n\n1. UUID v7 (Guid.CreateVersion7() in .NET 9): Monotonically time-ordered GUIDs that drastically reduce database B-Tree index page splits.\n2. DateTimeOffset vs DateTime: Always use DateTimeOffset in enterprise applications. DateTime lacks explicit UTC offset info, leading to ambiguous daylight saving bugs.\n3. DateOnly & TimeOnly (.NET 6+): Represents dates (e.g. Birthdays) or times (e.g. Store Open Time) without fake midnight timestamps.\n4. Random.Shared: Thread-safe, high-speed random number generator instance.\n5. Stopwatch.GetElapsedTime: Zero-allocation high-precision duration measurement.",
          codeSnippet: `// 1. .NET 9 UUID v7 (Time-Ordered Monotonic GUID)
Guid orderId = Guid.CreateVersion7();
Console.WriteLine($"Order ID (UUID v7): {orderId}");

// 2. High-Precision Zero-Alloc Timing (.NET 8+)
long startTimestamp = Stopwatch.GetTimestamp();
await Task.Delay(50);
TimeSpan elapsed = Stopwatch.GetElapsedTime(startTimestamp); // Zero heap allocations!

// 3. Modern Date/Time Types
DateOnly birthday = new DateOnly(1995, 8, 22);
TimeOnly officeOpens = new TimeOnly(9, 0); // 09:00 AM
DateTimeOffset utcNow = DateTimeOffset.UtcNow;

// 4. Thread-Safe Random
int diceRoll = Random.Shared.Next(1, 7);`,
          keyTakeaways: [
            "UUID v7 combines a millisecond timestamp prefix with random entropy for fast database indexing.",
            "Prefer DateTimeOffset over DateTime for all distributed APIs and database timestamps.",
            "Stopwatch.GetElapsedTime(timestamp) measures elapsed time with zero memory allocations."
          ],
          proTip: "Never instantiate 'new Random()' in tight loops or across threads as it generates identical seeds; always use 'Random.Shared'."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary architectural benefit of 'yield return'?", options: ["It forces code to run on a background thread", "It produces elements lazily on demand without allocating intermediate list collections", "It encrypts the returned data", "It serializes objects into JSON automatically"], correctAnswer: 1 },
          { id: "q2", question: "Why was Guid.CreateVersion7() introduced in .NET 9?", options: ["To replace integers", "To create time-ordered monotonic GUIDs that eliminate database B-Tree index fragmentation", "To generate shorter strings", "To encrypt user passwords"], correctAnswer: 1 },
          { id: "q3", question: "Why is DateTimeOffset preferred over DateTime in enterprise applications?", options: ["DateTimeOffset includes an explicit UTC offset, eliminating timezone ambiguity and daylight saving bugs", "DateTimeOffset uses 1 byte of memory", "DateTime only works on Windows", "DateTime cannot store seconds"], correctAnswer: 0 },
          { id: "q4", question: "What does 'yield break' do inside an iterator method?", options: ["Throws an exception", "Immediately halts and terminates iteration", "Restarts the loop from 0", "Clears the collection"], correctAnswer: 1 },
          { id: "q5", question: "How does [GeneratedRegex] in .NET 7+ improve regex performance?", options: ["It offloads regex to the GPU", "It generates dedicated C# state-machine code during compilation, eliminating runtime reflection and JIT delays", "It shortens regex syntax", "It only allows lowercase strings"], correctAnswer: 1 },
          { id: "q6", question: "What static property should be used for thread-safe random number generation in modern .NET?", options: ["Random.Shared", "new Random()", "Random.Instance", "Thread.Random"], correctAnswer: 0 },
          { id: "q7", question: "What new types in .NET 6 represent a pure calendar date and wall-clock time without timezone offsets?", options: ["DateOnly and TimeOnly", "SimpleDate and SimpleTime", "CalendarDate and ClockTime", "PureDate and PureTime"], correctAnswer: 0 },
          { id: "q8", question: "How does Stopwatch.GetElapsedTime(timestamp) in .NET 8+ optimize performance?", options: ["It disables GC", "It calculates durations from Stopwatch.GetTimestamp() with zero heap allocation", "It pauses the CPU clock", "It runs faster than hardware clocks"], correctAnswer: 1 },
          { id: "q9", question: "What regex option guarantees linear time O(N) execution and protects against ReDoS attacks?", options: ["RegexOptions.NonBacktracking", "RegexOptions.Compiled", "RegexOptions.Singleline", "RegexOptions.Multiline"], correctAnswer: 0 },
          { id: "q10", question: "What is the key advantage of System.Text.Json source generation via [JsonSerializable]?", options: ["It creates XML files", "It enables compile-time serialization with zero runtime reflection and full Native AOT compatibility", "It increases JSON file sizes", "It automatically connects to databases"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "20. C# Version-by-Version Evolution (C# 5 → C# 14 & .NET 9 LINQ Innovations)",
      detail: "Comprehensive chronological reference of modern C# language evolution: C# 5 (async/await), C# 6 (string interpolation, expression bodies, nameof, exception filters), C# 7 (tuples, deconstruction, pattern matching, ref returns, ValueTask), C# 8 (Nullable Reference Types, async streams, switch expressions, index/range), C# 9 (records, top-level statements, target-typed new, with), C# 10 (global usings, file-scoped namespaces, record structs), C# 11 (raw strings, required, generic attributes, static abstract interface members), C# 12 (primary constructors, collection expressions, inline arrays), C# 13 (Task.WhenEach, params ReadOnlySpan, Lock object, overload resolution priority), C# 14 preview (field keyword semi-auto properties, extension members), and .NET 6–9 LINQ additions (Chunk, Zip, MinBy/MaxBy, CountBy, Index, AggregateBy).",
      tags: ["C# Versions", "C# Evolution", "C# 12", "C# 13", "C# 14", ".NET 9 LINQ", "Primary Constructors", "Collection Expressions", "field keyword", "Task.WhenEach", "CountBy", "Index()", "AggregateBy"],
      key: ["C# 5 through C# 14 Evolution", "Collection Expressions & Primary Constructors", "C# 13 Lock & Task.WhenEach", "C# 14 field Keyword", "Modern LINQ: Chunk, CountBy, Index, AggregateBy"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Modernizing an Enterprise Monolith to C# 12/13/14 Idiomatic Standards",
          "A financial institution upgrades a legacy .NET Framework 4.8 codebase to .NET 9 & C# 13: Primary constructors and collection expressions reduce boilerplate by 40%, Nullable Reference Types eliminate production null pointer crashes, C# 13 Lock and Task.WhenEach streamline asynchronous concurrency, and .NET 9 LINQ CountBy / Index() simplify analytics queries into single-line declarative statements.",
          "Analogy: C# evolution is like the evolution of modern smartphones: C# 1-4 was a sturdy flip phone with basic calls and SMS. C# 5-8 added high-speed touchscreen and 4G (async/await, nullable reference safety). C# 9-14 is a high-powered supercomputer with biometric recognition, AI neural engines, and zero-latency hardware accelerators.",
          "// Modern C# 12/13/14 Idiomatic Code Sample\nusing System.Threading;\n\n// 1. Primary Constructor with Required Properties\npublic class UserProcessor(ILogger logger)\n{\n    private readonly Lock _gate = new(); // C# 13 Lock object!\n    \n    // C# 12 Collection Expressions\n    private readonly List<string> _roles = [\"Admin\", \"Auditor\", \"Operator\"];\n\n    // C# 14 'field' keyword (semi-auto property)\n    public string DisplayName\n    {\n        get => field ?? \"Anonymous\";\n        set => field = value.Trim();\n    }\n\n    public void LogRoles()\n    {\n        lock (_gate) // High-performance C# 13 lock!\n        {\n            logger.Log(\"Active Roles: \" + string.Join(\", \", _roles));\n        }\n    }\n}",
          "Pro tip: Always enable '<Nullable>enable</Nullable>' and '<ImplicitUsings>enable</ImplicitUsings>' in your .csproj to unlock the latest compiler safety and expressiveness."),
        DC("What's New in C# Documentation (Microsoft)", "https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/", "Microsoft"),
        YT("Every New Feature in Modern C# 10, 11, 12, 13 & 14", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Modern Features Track", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test Modern C# Features in SharpLab.io", "https://sharplab.io/", "sharplab.io", "Inspect decompiled C# IL & assembly")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Modern Language Dawn: C# 5, 6 & 7",
          subtitle: "Async/Await, String Interpolation, Expression Bodies, Tuples & Pattern Matching",
          content: "The modern era of C# began with foundational language innovations:\n\n- C# 5 (.NET 4.5, 2012): Introduced 'async' and 'await' (Task-based Asynchronous Pattern) and Caller Info attributes ([CallerMemberName]).\n- C# 6 (.NET 4.6, 2015): String interpolation ($\"Hello {name}\"), Expression-bodied members (=>), 'using static', 'nameof()', Null-conditional operator (?.), and Exception filters (when).\n- C# 7.0–7.3 (2017–2018): ValueTuples and deconstruction (var (x, y) = point), Pattern Matching (is Type, switch patterns), ValueTask<T>, ref returns / ref locals, private protected, ref struct (stack-only), and discard variables (_).",
          codeSnippet: `// C# 6 & C# 7 Features in Action:
public class PointCalculator
{
    // C# 6 Expression-bodied property & nameof
    public string Name => nameof(PointCalculator);

    // C# 7 ValueTuple return with deconstruction & pattern matching
    public (double Distance, string Quadrant) AnalyzePoint(object obj)
    {
        // C# 7 Pattern matching type test
        if (obj is not (int x, int y)) return (0, "Unknown");

        double dist = Math.Sqrt(x * x + y * y);
        
        // C# 6 String interpolation
        string quadrant = (x >= 0, y >= 0) switch
        {
            (true, true) => "Q1",
            (false, true) => "Q2",
            (false, false) => "Q3",
            _ => "Q4"
        };

        return (dist, quadrant);
    }
}`,
          keyTakeaways: [
            "C# 5 revolutionized asynchronous programming with async/await.",
            "C# 6 eliminated string.Format and null-check boilerplate with $'...' and ?.",
            "C# 7 introduced lightweight ValueTuples, Deconstruction, and Pattern Matching."
          ],
          proTip: "Use 'nameof()' everywhere instead of hardcoded strings to ensure safe refactoring across renames."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Modern Core: C# 8 & C# 9",
          subtitle: "Nullable Reference Types, Records, Async Streams, Index & Range, and Top-Level Statements",
          content: "C# 8 & 9 transformed type safety and expressiveness:\n\n- C# 8 (.NET Core 3.0, 2019): Nullable Reference Types (#nullable enable, string?), Async Streams (IAsyncEnumerable<T>, await foreach), Index (^) and Range (..) operators, Switch Expressions (x switch { ... }), Default Interface Members (DIM), 'using' declarations (using var x = ...;), and Null-coalescing assignment (??=).\n- C# 9 (.NET 5, 2020): Records (record class) with built-in value equality, Top-level statements, Target-typed 'new' (List<int> list = new();), Pattern matching v2 (relational and logical and/or/not), 'with' expressions (non-destructive mutation), Init-only setters (init;), and Covariant return types.",
          codeSnippet: `// C# 8 & 9 Modern Syntax:
// 1. Immutable Record with Init-only properties & with-expression
public record Product(int Id, string Name, decimal Price)
{
    public string? Description { get; init; } // Nullable Reference Type & Init-only
}

// 2. C# 8 Range and Index Operators
int[] numbers = [10, 20, 30, 40, 50];
int lastItem = numbers[^1]; // 50 (from end)
int[] slice = numbers[1..^1]; // [20, 30, 40]

// 3. C# 9 Pattern Matching & Target-Typed New
Product prod = new(101, "Mechanical Keyboard", 129.99m);
string priceCategory = prod.Price switch
{
    < 50m => "Budget",
    >= 50m and <= 200m => "Mid-Range",
    > 200m => "Premium"
};

// 4. Non-Destructive Mutation (with expression)
Product discounted = prod with { Price = 99.99m };`,
          keyTakeaways: [
            "Nullable Reference Types stop NullReferenceExceptions at compile time.",
            "Records provide built-in value equality, formatting, and non-destructive mutation (with).",
            "Index (^) and Range (..) provide intuitive slicing over arrays and spans."
          ],
          proTip: "Use 'using var' declarations in C# 8+ to avoid nesting code in unnecessary curly-brace blocks."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Expressiveness & Zero-Cost: C# 10 & C# 11",
          subtitle: "Global Usings, File-Scoped Namespaces, Raw Strings, Required Members & Generic Math",
          content: "C# 10 & 11 focused on removing boilerplate and unlocking zero-overhead systems programming:\n\n- C# 10 (.NET 6, 2021): Global using directives (global using System.Linq;), File-scoped namespaces (namespace MyApp;), Record structs, Interpolated string handlers, Constant interpolated strings, Extended property patterns (user is { Address.City: \"NYC\" }), and [CallerArgumentExpression].\n- C# 11 (.NET 7, 2022): Raw string literals (\"\"\"...\"\"\"), 'required' modifier (forces initialization in object initializers), Generic attributes ([Service<ITokenService>]), Auto-default structs, Static abstract interface members (Generic Math: INumber<T>), UTF-8 string literals (\"hello\"u8), and File-local types (file class Helper).",
          codeSnippet: `// 1. C# 10 File-Scoped Namespace (eliminates 1 level of indent)
namespace InventoryService.Core;

// 2. C# 11 Raw String Literals (no escaping needed!)
string jsonSchema = """
{
    "type": "order",
    "version": 2.0,
    "status": "Active"
}
""";

// 3. C# 11 Required Modifier
public class OrderItem
{
    public required string Sku { get; init; }
    public required decimal UnitPrice { get; init; }
    public int Quantity { get; init; } = 1;
}

// 4. C# 11 Generic Math with Static Abstract Interface Members
public static T CalculateTotal<T>(T a, T b) where T : System.Numerics.INumber<T>
{
    return a + b; // Generic Math works across int, double, decimal, float!
}`,
          keyTakeaways: [
            "Raw string literals allow unescaped multi-line JSON, SQL, and regex strings.",
            "'required' modifier enforces compile-time initialization without constructors.",
            "Generic Math (INumber<T>) allows arithmetic algorithms to run over any numeric type."
          ],
          proTip: "Combine raw string literals with string interpolation via '$$\"\"\"{{variable}}\"\"\"' for crystal-clear JSON templating."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Precision & Performance: C# 12, 13 & 14",
          subtitle: "Primary Constructors, Collection Expressions, Task.WhenEach, Lock Object & field Keyword",
          content: "The latest C# versions bring modern ergonomics and runtime performance:\n\n- C# 12 (.NET 8, 2023): Primary constructors for classes and structs (public class Service(ILogger logger)), Collection expressions ([1, 2, ..moreItems]), Spread operator (..), Inline Arrays ([InlineArray(10)]), Type aliases (using Point = (int X, int Y)), and Default lambda parameters.\n- C# 13 (.NET 9, 2024): Task.WhenEach (yields tasks as they complete), 'params' collections (params ReadOnlySpan<T>, params List<T>), New System.Threading.Lock object, Overload resolution priority ([OverloadResolutionPriority]), Partial Properties and Indexers, and New escape sequence (\\e for ESC).\n- C# 14 Preview: The 'field' keyword for semi-auto properties (backing field access without manual field declarations), extension members, and null-conditional assignments.",
          codeSnippet: `using System.Threading;

// 1. C# 12 Primary Constructor
public class OrderPipeline(ILogger<OrderPipeline> logger)
{
    // 2. C# 13 System.Threading.Lock
    private readonly Lock _syncRoot = new();

    // 3. C# 12 Collection Expression with Spread Operator
    private readonly string[] _baseRoles = ["User", "Viewer"];
    public List<string> GetAdminRoles() => [.._baseRoles, "Admin", "SuperUser"];

    // 4. C# 14 'field' keyword (semi-auto property)
    public string CustomerNote
    {
        get => field ?? string.Empty;
        set => field = value.Trim();
    }

    // 5. C# 13 params ReadOnlySpan<T>
    public void ProcessTags(params ReadOnlySpan<string> tags)
    {
        lock (_syncRoot)
        {
            logger.LogInformation("Processing {Count} tags", tags.Length);
        }
    }
}`,
          keyTakeaways: [
            "Collection expressions ([..a, ..b]) unify array, list, and span creation.",
            "C# 13 System.Threading.Lock provides cleaner scoping and performance over generic object locks.",
            "C# 14 'field' keyword provides clean property validation without manual backing fields."
          ],
          proTip: "Use 'params ReadOnlySpan<T>' in C# 13 for params methods to achieve zero heap array allocation at call sites."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Modern LINQ Innovations (.NET 6 through .NET 9)",
          subtitle: "Chunk, Zip 3-Way, MinBy, MaxBy, CountBy, Index(), and AggregateBy",
          content: "Modern .NET releases introduced high-performance LINQ operators that eliminate manual loops:\n\n- .NET 6 Additions:\n  • Chunk(size): Splits sequences into fixed-size batches (e.g. for batch SQL inserts).\n  • MinBy / MaxBy: Retrieves the full element having the minimum/maximum property directly without sorting.\n  • Zip (3 collections): Zips three sequences simultaneously into 3-tuples.\n  • Take(Range): Supports range syntax (e.g. query.Take(5..15)).\n- .NET 9 Additions:\n  • CountBy(keySelector): Counts frequencies of keys directly in a single pass without GroupBy().Select(g => new { g.Key, Count = g.Count() }).\n  • Index(): Returns sequence elements paired with their zero-based index as (int Index, T Item) ValueTuples.\n  • AggregateBy(keySelector, seedFactory, func): High-efficiency grouped aggregations without intermediate grouping allocations.",
          codeSnippet: `// Modern LINQ Innovations in .NET 6 & .NET 9:

// 1. .NET 6 Chunk (Batching)
int[] ids = [1, 2, 3, 4, 5, 6, 7];
foreach (int[] batch in ids.Chunk(3))
{
    // Batch 1: [1, 2, 3] | Batch 2: [4, 5, 6] | Batch 3: [7]
}

// 2. .NET 6 MinBy & MaxBy
var employees = new[] {
    new { Name = "Alice", Salary = 120000 },
    new { Name = "Bob", Salary = 95000 },
    new { Name = "Charlie", Salary = 145000 }
};
var topEarner = employees.MaxBy(e => e.Salary); // Returns Charlie object!

// 3. .NET 9 Index() — Zero-Alloc Indexed Loops
string[] fruits = ["Apple", "Banana", "Cherry"];
foreach (var (index, fruit) in fruits.Index())
{
    Console.WriteLine($"#{index + 1}: {fruit}");
}

// 4. .NET 9 CountBy — High-Speed Frequency Counting
string[] words = ["apple", "banana", "apple", "cherry", "banana", "apple"];
foreach (var (word, count) in words.CountBy(w => w))
{
    Console.WriteLine($"{word}: {count}"); // apple: 3, banana: 2, cherry: 1
}`,
          keyTakeaways: [
            "Chunk(size) simplifies batch processing for database operations.",
            "MinBy and MaxBy avoid expensive OrderBy().FirstOrDefault() queries.",
            "CountBy and Index() in .NET 9 replace verbose GroupBy and Select((x, i) => ...) patterns."
          ],
          proTip: "Replace all 'GroupBy(x => x.Category).Select(g => new { g.Key, Count = g.Count() })' queries with 'CountBy(x => x.Category)' in .NET 9 for a 3x speedup."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Which C# version introduced async and await keywords?", options: ["C# 3", "C# 5", "C# 7", "C# 9"], correctAnswer: 1 },
          { id: "q2", question: "What feature introduced in C# 12 unifies syntax for initializing arrays, lists, and spans?", options: ["Collection Expressions (e.g. [1, 2, ..more])", "Array Initializer v2", "Vector Builders", "Data Arrays"], correctAnswer: 0 },
          { id: "q3", question: "What new System.Threading type was introduced in C# 13 for efficient synchronization?", options: ["System.Threading.Lock", "System.Threading.FastMutex", "System.Threading.SpinGate", "System.Threading.AsyncLock"], correctAnswer: 0 },
          { id: "q4", question: "What upcoming C# 14 feature allows accessing the auto-property backing field without manual declaration?", options: ["The 'field' keyword (semi-auto properties)", "The 'backing' keyword", "The 'self' pointer", "The 'state' variable"], correctAnswer: 0 },
          { id: "q5", question: "What LINQ method in .NET 9 returns items paired with their zero-based index as (int Index, T Item)?", options: ["Index()", "WithIndex()", "Enumerate()", "ZipIndex()"], correctAnswer: 0 },
          { id: "q6", question: "What LINQ method in .NET 9 calculates key frequency counts in a single pass without GroupBy?", options: ["CountBy()", "Frequency()", "Tally()", "GroupCount()"], correctAnswer: 0 },
          { id: "q7", question: "What C# 11 feature allows writing multi-line strings with quotes without escape characters?", options: ["Raw String Literals (\"\"\"...\"\"\")", "Here-Docs", "Verbatim v2", "Clean Strings"], correctAnswer: 0 },
          { id: "q8", question: "What C# 11 modifier forces callers to supply properties inside object initializers?", options: ["required", "mandatory", "mustset", "strict"], correctAnswer: 0 },
          { id: "q9", question: "What C# 13 feature processes tasks from a collection as each task finishes, in completion order?", options: ["Task.WhenEach", "Task.WhenAnyLoop", "Task.StreamAll", "Task.IterateCompleted"], correctAnswer: 0 },
          { id: "q10", question: "What LINQ method in .NET 6 partitions a collection into fixed-size batches?", options: ["Chunk(size)", "Batch(size)", "Partition(size)", "Split(size)"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
