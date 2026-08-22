import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, SB, EX, CH, CF, CP } from "./oopsHelpers";

export const OOPS_PHASE_1: Phase = {
  label: "Phase 1 — Foundations: Core OOP Pillars & Object Modeling",
  subs: [
    {
      title: "1. Encapsulation, Information Hiding & State Invariants",
      detail: "Master the first pillar of OOP: Encapsulation vs Information Hiding vs Data Bundling, Access Modifiers (public, private, protected, internal, protected internal, private protected), Auto vs Full properties, Backing fields, Immutable '{ get; init; }', Enforcing Domain Invariants, Defensive Copying, and the Tell Don't Ask (TDA) principle.",
      tags: ["Encapsulation", "Information Hiding", "Access Modifiers", "Invariants", "Properties", "Tell Don't Ask", "Defensive Copying"],
      key: ["Encapsulation vs Data Bundling", "Enforcing State Invariants", "Access Modifiers Matrix", "Tell Don't Ask (TDA)"],
      diff: "easy",
      level: "Basic",
      res: [
        AI("Real-World: Resilient Banking & High-Security Patient Records",
          "Designing a high-stakes core banking ledger: Exposing public fields allows external callers to manipulate account balances to negative numbers or bypass audit trails. Encapsulating the balance behind a private backing field with strict business invariants (e.g. daily withdrawal limits, fraud checks) guarantees state integrity across 100,000 concurrent transactions.",
          "Analogy: Encapsulation is like a modern automated teller machine (ATM). You cannot directly touch the physical money vault inside; you interact strictly through buttons and card slots. The ATM verifies your PIN and daily limit before dispensing cash, preserving internal financial invariants.",
          "// Encapsulation with State Invariants & Tell Don't Ask (TDA)\npublic class BankAccount\n{\n    private decimal _balance;\n    private readonly List<Transaction> _transactions = [];\n\n    public string AccountNumber { get; init; }\n    public decimal Balance => _balance;\n    public IReadOnlyCollection<Transaction> Transactions => _transactions.AsReadOnly();\n\n    public BankAccount(string accountNumber, decimal initialDeposit)\n    {\n        ArgumentException.ThrowIfNullOrWhiteSpace(accountNumber);\n        if (initialDeposit < 100m) throw new InvalidOperationException(\"Minimum initial deposit is $100.\");\n        \n        AccountNumber = accountNumber;\n        _balance = initialDeposit;\n        _transactions.Add(new Transaction(Guid.NewGuid(), initialDeposit, TransactionType.Deposit, DateTimeOffset.UtcNow));\n    }\n\n    public void Withdraw(decimal amount)\n    {\n        if (amount <= 0) throw new ArgumentException(\"Withdrawal must be positive.\", nameof(amount));\n        if (_balance - amount < 0) throw new InvalidOperationException(\"Insufficient funds.\");\n\n        _balance -= amount;\n        _transactions.Add(new Transaction(Guid.NewGuid(), amount, TransactionType.Withdrawal, DateTimeOffset.UtcNow));\n    }\n}",
          "Pro tip: Never expose mutable collections like 'List<T>' as public properties. Always return 'IReadOnlyCollection<T>' or 'IReadOnlyList<T>' to prevent external code from tampering with your class's internal state without going through your methods."),
        DC("C# Encapsulation & Properties Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/properties", "Microsoft"),
        YT("Encapsulation & Information Hiding in C#", "https://www.youtube.com/watch?v=7Uj4tKfqh9Y", "kudvenkat"),
        RD("Tell Don't Ask Principle — Martin Fowler", "https://martinfowler.com/bliki/TellDontAsk.html", "Martin Fowler")
      ],
      prac: [
        EX("Exercism C# — Classes & Properties Track", "https://exercism.org/tracks/csharp/concepts/classes", "Exercism.org", "Interactive coding"),
        SB("Test Encapsulation Invariants in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [
        CF("Foundational C# & OOP Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp + Microsoft", "LinkedIn verifiable certification"),
        CP("C# Intermediate: Classes, Interfaces & OOP", "https://www.udemy.com/course/csharp-intermediate-classes-interfaces-and-oop/", "Udemy — Mosh Hamedani", "Comprehensive OOP Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Encapsulation vs Information Hiding",
          subtitle: "Beyond Data Bundling: Protecting Domain Integrity and Hiding Implementation Details",
          content: "While many beginners confuse encapsulation with simply bundling fields and methods together, true encapsulation is about establishing unbreakable boundaries around an object's state.\n\nKey Distinctions:\n1. Data Bundling: Grouping related variables and functions into a single class container.\n2. Information Hiding: Hiding the internal representation and algorithm details so callers depend only on stable abstract interfaces.\n3. Invariant Protection: Guaranteeing that an object is never in an invalid, corrupted, or inconsistent state at any point in its lifetime (from constructor to garbage collection).",
          codeSnippet: `// BAD: Data container without encapsulation (Anemic, leaking internals)
public class BadUser
{
    public string Email;
    public DateTime BirthDate;
    public int Age; // Can become desynchronized with BirthDate!
}

// GOOD: Encapsulated Domain Model (Enforces Invariants)
public class User
{
    private string _email;

    public string Email => _email;
    public DateOnly BirthDate { get; }
    public int Age => CalculateAge(BirthDate, DateOnly.FromDateTime(DateTime.UtcNow));

    public User(string email, DateOnly birthDate)
    {
        SetEmail(email);
        if (birthDate > DateOnly.FromDateTime(DateTime.UtcNow))
            throw new ArgumentException("Birth date cannot be in the future.", nameof(birthDate));
        BirthDate = birthDate;
    }

    public void SetEmail(string newEmail)
    {
        if (string.IsNullOrWhiteSpace(newEmail) || !newEmail.Contains('@'))
            throw new ArgumentException("Invalid email format.", nameof(newEmail));
        _email = newEmail.Trim().ToLowerInvariant();
    }

    private static int CalculateAge(DateOnly birthDate, DateOnly today)
    {
        int age = today.Year - birthDate.Year;
        if (birthDate > today.AddYears(-age)) age--;
        return age;
    }
}`,
          keyTakeaways: [
            "Encapsulation is not just public getters/setters; it is the enforcement of business rules and invariants.",
            "Information hiding decouples the caller from internal implementation details.",
            "Computed properties (like Age) eliminate data synchronization bugs."
          ],
          proTip: "If a property getter and setter do nothing more than expose a private field with zero validation, ask yourself if your class is acting as a passive data structure rather than a true domain object."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Access Modifiers Matrix",
          subtitle: "Controlling Visibility Across Assemblies, Packages, and Inheritance Trees",
          content: "C# provides a rich set of access modifiers that govern where types and members can be accessed:\n\n1. 'public': Accessible by any code in the same assembly or another assembly referencing it.\n2. 'private': Accessible only within the declaring class or struct.\n3. 'protected': Accessible within the declaring class and in derived classes.\n4. 'internal': Accessible by any code within the same compilation assembly (.dll).\n5. 'protected internal': Accessible anywhere in the same assembly OR in derived classes in other assemblies (Union / OR relationship).\n6. 'private protected': Accessible only within the same assembly AND by derived classes (Intersection / AND relationship, C# 7.2+).",
          codeSnippet: `public class BaseSecurityComponent
{
    public void PublicEndpoint() { }                // Visible everywhere
    private void EncryptedKernel() { }             // Visible only in BaseSecurityComponent
    protected void SharedAlgorithm() { }           // Visible in Base and any Derived class
    internal void AssemblyDiagnostics() { }        // Visible to any class in this .dll
    protected internal void SubclassOrAssembly() { } // Visible in this .dll OR any subclass in other .dlls
    private protected void SubclassInAssembly() { }  // Visible ONLY to subclasses inside THIS .dll
}`,
          keyTakeaways: [
            "Default to the most restrictive modifier ('private') and expand visibility only when explicitly necessary.",
            "Use 'internal' to hide infrastructure implementation details within your NuGet package or domain assembly.",
            "Use 'private protected' for internal framework extensible hooks that third parties should not override."
          ],
          proTip: "Use the '[InternalsVisibleTo(\"MyProject.Tests\")]' assembly attribute to grant your xUnit/NUnit test projects access to 'internal' classes without making them public to customers."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Properties, Backing Fields & Init-Only Setters",
          subtitle: "Auto-Properties, Explicit Backing Fields, and Immutable Object Construction",
          content: "Properties in modern C# combine the safety of field encapsulation with clean syntax:\n\n1. Auto-Implemented Properties: The compiler synthesizes a hidden private backing field.\n2. Full Properties with Backing Fields: Used when validation, transformation, or logging is required during assignment.\n3. Init-Only Setters ('{ get; init; }'): Enforces immutability after object construction while supporting clean object initializers ('new Person { Name = \"Ada\" }').\n4. C# 11 'required' Modifier: Forces the caller to initialize mandatory properties during object construction.",
          codeSnippet: `public class OrderLine
{
    private decimal _unitPrice;
    private int _quantity;

    // Init-only: Set during creation, immutable thereafter
    public required Guid LineId { get; init; }
    public required string Sku { get; init; }

    // Validated property with backing field
    public decimal UnitPrice
    {
        get => _unitPrice;
        set
        {
            if (value < 0) throw new ArgumentOutOfRangeException(nameof(value), "Price cannot be negative.");
            _unitPrice = value;
        }
    }

    public int Quantity
    {
        get => _quantity;
        set
        {
            if (value <= 0) throw new ArgumentOutOfRangeException(nameof(value), "Quantity must be at least 1.");
            _quantity = value;
        }
    }

    // Computed Expression-Bodied Property
    public decimal TotalAmount => _unitPrice * _quantity;
}`,
          keyTakeaways: [
            "'init' accessors guarantee immutability after the object is constructed.",
            "Combine 'required' with 'init' to prevent uninitialized DTOs and command objects.",
            "Computed properties ensure derived metrics are always calculated fresh without storing redundant fields."
          ],
          proTip: "In modern C# 12 and 13, use Primary Constructors for concise dependency injection and records, but use full properties with backing fields when state mutations require strict validation invariants."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Defensive Copying & Preventing State Leaks",
          subtitle: "Protecting Internal Collections and Mutable Reference Types from External Corruption",
          content: "A common encapsulation failure occurs when a class exposes an internal mutable object (such as a List<T> or a mutable Date object) via a public getter.\n\nWhy State Leaks Occur:\n- Reference types return pointer addresses to the caller.\n- If a caller executes 'account.Transactions.Clear()', the internal private list is wiped out without the class's knowledge!\n\nSolutions for Defensive Copying:\n1. 'AsReadOnly()' / 'IReadOnlyList<T>': Wraps the internal list in an immutable view.\n2. Defensive Cloning: Returning a copy or snapshot of the array or collection.\n3. ReadOnlySpan<T> / ImmutableArray<T>: Modern zero-allocation or immutable primitives.",
          codeSnippet: `public class ShoppingCart
{
    private readonly List<CartItem> _items = [];

    // DEFENSIVE: Exposes read-only interface; prevents external .Add() or .Clear()
    public IReadOnlyList<CartItem> Items => _items.AsReadOnly();

    public void AddItem(string productSku, decimal unitPrice, int quantity)
    {
        var existing = _items.FirstOrDefault(i => i.Sku == productSku);
        if (existing is not null)
        {
            existing.UpdateQuantity(existing.Quantity + quantity);
        }
        else
        {
            _items.Add(new CartItem(productSku, unitPrice, quantity));
        }
    }
}`,
          keyTakeaways: [
            "Exposing raw mutable collections destroys encapsulation by letting callers bypass validation rules.",
            "Always return 'IReadOnlyCollection<T>', 'IReadOnlyList<T>', or 'ImmutableList<T>'.",
            "Keep internal state private and provide explicit semantic methods (e.g. AddItem, RemoveItem) for mutations."
          ],
          proTip: "Remember that 'IReadOnlyList<T>' prevents adding/removing items from the list, but if 'T' is a mutable class, callers can still mutate properties on the items themselves! Make 'T' an immutable record or readonly struct."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: The 'Tell, Don't Ask' (TDA) Principle",
          subtitle: "Moving Behavior to Where the Data Lives to Eradicate Anemic Models",
          content: "The 'Tell, Don't Ask' principle suggests that rather than asking an object for its data, making a decision outside, and writing data back, you should TELL the object what to do.\n\nWhy TDA Matters:\n- Asking an object for its data leaks business logic into services and controllers.\n- If business rules change, you must update 20 different callers instead of one encapsulated class method.\n- Eliminates the 'Anemic Domain Model' anti-pattern.",
          codeSnippet: `// VIOLATION: Asking for data and making decisions outside (Anemic Model)
public class OrderService
{
    public void ApplyDiscount(Order order, decimal percentage)
    {
        // Asking for internal state
        if (order.Status == OrderStatus.Pending && order.TotalAmount > 100)
        {
            order.Discount = order.TotalAmount * (percentage / 100m);
            order.TotalAmount -= order.Discount; // Mutating externally!
        }
    }
}

// CORRECT: Telling the object to perform its own business action (Rich Model)
public class Order
{
    public OrderStatus Status { get; private set; }
    public decimal TotalAmount { get; private set; }
    public decimal Discount { get; private set; }

    public void ApplyDiscount(decimal percentage)
    {
        if (Status != OrderStatus.Pending)
            throw new InvalidOperationException("Discounts can only be applied to pending orders.");
        if (TotalAmount <= 100m)
            throw new InvalidOperationException("Order must be greater than $100 for discounts.");

        Discount = TotalAmount * (percentage / 100m);
        TotalAmount -= Discount;
    }
}`,
          keyTakeaways: [
            "Tell Don't Ask keeps data and the operations that mutate it in the exact same place.",
            "Prevents business rules from scattering across user interfaces, API controllers, and background workers.",
            "Creates rich, self-validating domain models that are easy to test and maintain."
          ],
          proTip: "Look for code patterns where a service does 'if (obj.GetX() == ...) obj.SetX(...)'. That is a clear sign that the logic belongs inside the object itself."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary objective of encapsulation in object-oriented programming?", options: ["To make all variables globally accessible", "To bundle data with the methods that operate on it and protect internal state invariants from arbitrary external modification", "To allow multiple inheritance of classes", "To speed up compile times"], correctAnswer: 1 },
          { id: "q2", question: "Which access modifier makes a member accessible within the same assembly AND by derived classes in any assembly?", options: ["private protected", "protected internal", "internal", "protected"], correctAnswer: 1 },
          { id: "q3", question: "Which access modifier restricts visibility to derived classes strictly within the SAME assembly only?", options: ["protected internal", "private protected", "internal", "protected"], correctAnswer: 1 },
          { id: "q4", question: "What is the 'Tell, Don't Ask' (TDA) principle?", options: ["Always ask objects for their private fields before calling methods", "Command objects to perform operations on their own data rather than retrieving their state to make external decisions", "Only communicate with objects using string messages", "Never use constructors"], correctAnswer: 1 },
          { id: "q5", question: "Why is exposing a public 'List<T>' property considered an encapsulation leak?", options: ["List<T> is too slow", "External callers can add, remove, or clear items directly, bypassing class validation logic and invariants", "List<T> cannot be serialized to JSON", "List<T> causes boxing allocations"], correctAnswer: 1 },
          { id: "q6", question: "What does the 'init' property accessor modifier enforce in C#?", options: ["The property can only be read", "The property can only be assigned during object initialization/construction and is immutable thereafter", "The property is automatically encrypted", "The property can only be set by static methods"], correctAnswer: 1 },
          { id: "q7", question: "What is a 'state invariant' in an object?", options: ["A variable that never changes in value", "A business condition or rule that must always hold true throughout the entire lifecycle of a valid object", "A static method", "A database foreign key"], correctAnswer: 1 },
          { id: "q8", question: "What is defensive copying?", options: ["Making backups of your source code repository", "Returning a copy or read-only wrapper of internal mutable data structures to prevent external modifications from corrupting class state", "Encrypting memory buffers", "Catching exceptions defensively"], correctAnswer: 1 },
          { id: "q9", question: "What assembly attribute allows internal members to be visible to unit test projects?", options: ["[ExposeInternals]", "[InternalsVisibleTo(\"ProjectName\")]", "[AllowInternalAccess]", "[TestFriend]"], correctAnswer: 1 },
          { id: "q10", question: "What is an 'Anemic Domain Model'?", options: ["A model that runs out of memory", "A design where classes only hold public getters/setters with zero business logic, while separate service classes perform all operations", "A model with too many interfaces", "A model without database tables"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Abstraction, Contract-Driven Design & Interface Architecture",
      detail: "Master the second pillar of OOP: Abstract Classes vs Interfaces vs Concrete Classes, Defining Clean Abstraction Boundaries, The Law of Leaky Abstractions, Interface Segregation, Role Interfaces vs Header Interfaces, Default Interface Methods (C# 8+), Static Abstract Interface Members (C# 11+), and Marker/Tagging Interfaces.",
      tags: ["Abstraction", "Interfaces", "Abstract Classes", "Leaky Abstractions", "Role Interfaces", "Contracts", "Default Interface Methods"],
      key: ["Abstract Class vs Interface", "Leaky Abstractions", "Role Interfaces vs Header Interfaces", "Static Abstract Members (C# 11)"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Cloud Agnostic Storage & Payment Gateway Architecture",
          "Designing a multi-cloud enterprise platform: By programming against an 'IBlobStorageService' contract instead of concrete 'AzureBlobClient' or 'AwsS3Client', the core application can swap cloud storage providers via configuration changes with zero modifications to business logic.",
          "Analogy: Abstraction is like a standard automotive steering wheel and pedal layout. Whether your car is powered by an electric motor, a turbocharged V8, or a hybrid engine, the driver interface remains identical: turn wheel left to go left, press right pedal to accelerate.",
          "// Interface Contract & Cloud-Agnostic Abstraction\npublic interface IBlobStorageService\n{\n    Task<Uri> UploadAsync(string containerName, string fileName, Stream content, CancellationToken ct = default);\n    Task<Stream?> DownloadAsync(string containerName, string fileName, CancellationToken ct = default);\n    Task<bool> DeleteAsync(string containerName, string fileName, CancellationToken ct = default);\n}\n\n// Abstract Base Class Providing Shared Retry and Validation Logic\npublic abstract class BaseStorageProvider : IBlobStorageService\n{\n    public async Task<Uri> UploadAsync(string containerName, string fileName, Stream content, CancellationToken ct = default)\n    {\n        ArgumentException.ThrowIfNullOrWhiteSpace(containerName);\n        ArgumentException.ThrowIfNullOrWhiteSpace(fileName);\n        ArgumentNullException.ThrowIfNull(content);\n\n        return await ExecuteWithRetryAsync(() => PerformUploadAsync(containerName, fileName, content, ct));\n    }\n\n    protected abstract Task<Uri> PerformUploadAsync(string container, string file, Stream stream, CancellationToken ct);\n    \n    private async Task<T> ExecuteWithRetryAsync<T>(Func<Task<T>> action)\n    {\n        // Shared resilient retry policy across all cloud providers\n        return await action();\n    }\n\n    public abstract Task<Stream?> DownloadAsync(string containerName, string fileName, CancellationToken ct = default);\n    public abstract Task<bool> DeleteAsync(string containerName, string fileName, CancellationToken ct = default);\n}",
          "Pro tip: Beware of the 'Header Interface' anti-pattern: creating an 'ICustomer' with 50 methods that mirrors a single 'Customer' class 1:1. Instead, design small, focused 'Role Interfaces' (e.g. 'IOrderPlacer', 'IPasswordResetter') that reflect specific caller capabilities."),
        DC("C# Interfaces Overview", "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/interfaces", "Microsoft"),
        YT("Interfaces vs Abstract Classes in C#", "https://www.youtube.com/watch?v=A7qwuFnyIpM", "IAmTimCorey"),
        RD("The Law of Leaky Abstractions — Joel Spolsky", "https://www.joelonsoftware.com/2002/11/11/the-law-of-leaky-abstractions/", "Joel on Software")
      ],
      prac: [
        EX("Exercism C# — Interfaces Track", "https://exercism.org/tracks/csharp/concepts/interfaces", "Exercism.org", "Interactive coding"),
        SB("Test Abstract Classes & Interfaces in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [
        CP("Design Patterns & OOP Architecture", "https://www.udemy.com/course/design-patterns-csharp-dotnet/", "Udemy", "Full architectural course"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Principle of Abstraction",
          subtitle: "Managing Software Complexity by Separating Intent from Mechanical Execution",
          content: "Abstraction is the process of hiding non-essential mechanical details and presenting only the essential features of an object or subsystem.\n\nTwo Dimensions of Abstraction:\n1. Control Abstraction: Expressing algorithms without detailing every low-level instruction (e.g. LINQ 'orders.Where(o => o.IsPaid)' instead of manual index pointer loops).\n2. Data Abstraction: Defining data objects through the operations they support rather than their physical memory layout (e.g. interacting with an 'ISnapshotStore' rather than raw disk byte offsets).",
          codeSnippet: `// High-Level Abstraction: The caller focuses on business intent
public class CheckoutService(IPaymentGateway paymentGateway, IOrderRepository orderRepo, INotifier notifier)
{
    public async Task CompleteCheckoutAsync(Order order, PaymentDetails payment)
    {
        // Business logic reads like a plain English specification!
        var paymentResult = await paymentGateway.ChargeAsync(order.TotalAmount, payment);
        if (paymentResult.IsSuccess)
        {
            order.MarkAsPaid(paymentResult.TransactionId);
            await orderRepo.SaveAsync(order);
            await notifier.SendOrderReceiptAsync(order);
        }
    }
}`,
          keyTakeaways: [
            "Abstraction allows developers to work at high conceptual levels without cognitive overload.",
            "Decouples high-level policy from low-level execution mechanisms.",
            "Forms the bedrock of testable, mockable software architectures."
          ],
          proTip: "A good abstraction feels natural and simple to the caller while hiding massive underlying complexity (like how 'HttpClient.GetStringAsync' hides TCP handshakes, TLS certificates, and DNS resolution)."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Abstract Classes vs Interfaces Matrix",
          subtitle: "Architectural Decision Framework: When to Use Interfaces vs Abstract Classes",
          content: "Choosing between an Abstract Class and an Interface is one of the most critical design decisions in object-oriented architecture:\n\n1. Interface ('interface'):\n   • Defines a pure behavioral contract ('CAN-DO' capability).\n   • Supports multiple implementation (a class can implement 10 interfaces).\n   • Cannot contain instance fields or constructors.\n   • Best for defining capabilities across unrelated classes (e.g. IDisposable, IComparable, ILogger).\n\n2. Abstract Class ('abstract class'):\n   • Defines an incomplete base blueprint ('IS-A' core identity).\n   • Single inheritance only in C#.\n   • Can contain instance state (fields), protected helper methods, and constructors.\n   • Best for code reuse across closely related classes in a domain family.",
          codeSnippet: `// CAPABILITY: Unrelated classes can be auditable
public interface IAuditable
{
    DateTimeOffset CreatedAt { get; }
    string CreatedBy { get; }
}

// IDENTITY & SHARED TEMPLATE: Specific to database entities
public abstract class EntityBase : IAuditable
{
    public Guid Id { get; protected set; } = Guid.NewGuid();
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
    public string CreatedBy { get; init; } = "System";

    // Shared domain equality logic
    public override bool Equals(object? obj) => obj is EntityBase other && Id == other.Id;
    public override int GetHashCode() => Id.GetHashCode();
}`,
          keyTakeaways: [
            "Use Interfaces to define capabilities that diverse, unrelated classes can share.",
            "Use Abstract Classes when related classes share common state, constructors, or template algorithms.",
            "Combine both: Have abstract base classes implement interfaces to provide default plumbing."
          ],
          proTip: "Rule of thumb: Design public API boundaries around Interfaces, and provide Abstract Base Classes as optional convenience helpers for implementers."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: The Law of Leaky Abstractions",
          subtitle: "Recognizing and Preventing Technical Implementation Details from Polluting Contracts",
          content: "Coined by Joel Spolsky, The Law of Leaky Abstractions states: 'All non-trivial abstractions, to some degree, are leaky.'\n\nHow Leaky Abstractions Manifest:\n- A database repository interface throwing 'SqlException' or 'MongoDbException' (leaking the database technology to callers).\n- An in-memory cache contract that assumes zero-latency synchronous returns, failing when swapped with a distributed Redis cluster requiring async network I/O.\n- Method signatures accepting database-specific types (e.g. 'DataTable', 'BsonDocument').",
          codeSnippet: `// LEAKY ABSTRACTION: Exposes underlying SQL concepts in the interface!
public interface IBadUserRepository
{
    // Leaks SQL DataTable and SQL connection requirements!
    System.Data.DataTable QueryBySql(string sqlQuery);
}

// CLEAN LEAK-FREE ABSTRACTION: Pure domain concepts
public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid userId, CancellationToken ct = default);
    Task AddAsync(User user, CancellationToken ct = default);
}`,
          keyTakeaways: [
            "An abstraction leaks when callers must understand its internal mechanics to use it safely or handle errors.",
            "Catch low-level technology exceptions inside adapters and rethrow clean domain exceptions.",
            "Never allow implementation-specific types in interface method signatures."
          ],
          proTip: "If your repository interface has a method named 'ExecuteSqlQuery()', your abstraction has leaked completely. Re-orient contracts around domain entities and business operations."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Role Interfaces vs Header Interfaces",
          subtitle: "Designing Client-Centric Contracts over Monolithic Class Mirrors",
          content: "Two opposing philosophies govern interface design:\n\n1. Header Interface (Anti-Pattern):\n   • Takes a 40-method class and extracts an interface containing all 40 methods ('IOrderProcessor').\n   • Tightly couples every consumer to methods they never call.\n   • Violates the Interface Segregation Principle (ISP).\n\n2. Role Interface (Best Practice):\n   • Defines a small, focused interface (1-3 methods) tailored specifically to what a particular client needs.\n   • E.g. 'IOrderLookup', 'IOrderCanceller', 'IOrderInvoicePrinter'.\n   • A single class can implement multiple role interfaces cleanly.",
          codeSnippet: `// ROLE INTERFACES: Specific to caller intent
public interface IOrderReader
{
    Task<OrderDto?> GetOrderByIdAsync(Guid id);
}

public interface IOrderModifier
{
    Task CancelOrderAsync(Guid id, string reason);
}

// Concrete Service implements both roles
public class OrderService : IOrderReader, IOrderModifier
{
    public async Task<OrderDto?> GetOrderByIdAsync(Guid id) => await Task.FromResult<OrderDto?>(null);
    public async Task CancelOrderAsync(Guid id, string reason) => await Task.CompletedTask;
}

// Read-Only Reporting Dashboard depends ONLY on IOrderReader!
public class DashboardReporter(IOrderReader reader)
{
    public async Task PrintSummaryAsync(Guid orderId) => await reader.GetOrderByIdAsync(orderId);
}`,
          keyTakeaways: [
            "Header interfaces mirror entire classes and create unnecessary coupling.",
            "Role interfaces define contracts from the perspective of the consuming client.",
            "Clients should depend only on the minimal subset of methods they actually invoke."
          ],
          proTip: "Name interfaces after client capabilities (e.g. 'IPasswordHasher', 'IEmailSender') rather than noun-ified class names ('IUserManagerService')."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Modern Interface Innovations: Default & Static Abstract Members",
          subtitle: "Traits, Non-Breaking Interface Evolution, and Generic Math in C# 8–11",
          content: "Recent C# versions transformed interfaces from rigid method lists into powerful polymorphic systems:\n\n1. Default Interface Methods (C# 8+):\n   • Allows interfaces to provide default method bodies.\n   • Enables non-breaking API evolution: You can add a new helper method to a public library interface without breaking existing third-party implementing classes.\n\n2. Static Abstract Interface Members (C# 11+):\n   • Interfaces can declare static abstract methods, operators, and factory patterns.\n   • Enables Generic Math ('INumber<T>') and static factory creation ('IParsable<T>') with zero runtime boxing.",
          codeSnippet: `// 1. Default Interface Method (Mixin / Trait)
public interface ILogger
{
    void Log(LogLevel level, string message);

    // Default implementation: Callers get this FREE without implementing classes writing it!
    void LogInfo(string message) => Log(LogLevel.Info, message);
    void LogError(string message) => Log(LogLevel.Error, message);
}

// 2. Static Abstract Factory & Generic Math (C# 11+)
public interface IEntityFactory<TSelf> where TSelf : IEntityFactory<TSelf>
{
    static abstract TSelf CreateFromDto(string json);
}

public class CustomerAccount : IEntityFactory<CustomerAccount>
{
    public string AccountId { get; init; } = "";

    // Static Abstract Implementation
    public static CustomerAccount CreateFromDto(string json)
    {
        return new CustomerAccount { AccountId = Guid.NewGuid().ToString("N") };
    }
}`,
          keyTakeaways: [
            "Default interface methods allow adding helper operations without breaking existing implementers.",
            "Static abstract members allow interfaces to enforce static factory and mathematical operator contracts.",
            "Elevates C# interfaces to support advanced generic algorithms with zero overhead."
          ],
          proTip: "Use static abstract members with 'IParsable<T>' and 'ISpanParsable<T>' on custom Domain Value Objects to integrate seamlessly with ASP.NET Core route parameters."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary difference between an Interface and an Abstract Class in C#?", options: ["An interface can have instance fields; an abstract class cannot", "An abstract class can contain instance fields and constructors; an interface cannot have instance state and supports multiple inheritance", "Abstract classes are obsolete", "There is no difference in modern .NET"], correctAnswer: 1 },
          { id: "q2", question: "What is 'The Law of Leaky Abstractions'?", options: ["All software will eventually leak memory", "All non-trivial abstractions, to some degree, leak implementation details to the caller", "Interfaces should never be used", "Abstract classes are faster than interfaces"], correctAnswer: 1 },
          { id: "q3", question: "What is a 'Header Interface' anti-pattern?", options: ["An interface placed in the HTTP header", "Extracting an interface that mirrors every single method of a class 1:1, violating ISP", "An interface with no methods", "An interface with a static constructor"], correctAnswer: 1 },
          { id: "q4", question: "What are 'Role Interfaces'?", options: ["Interfaces designed for user authentication roles", "Small, focused interfaces tailored to the specific needs and perspective of consuming clients", "Interfaces that cannot be inherited", "Interfaces generated by the compiler"], correctAnswer: 1 },
          { id: "q5", question: "What feature introduced in C# 8 allows adding new methods to interfaces without breaking implementing classes?", options: ["Virtual interfaces", "Default Interface Methods", "Partial interfaces", "Dynamic interfaces"], correctAnswer: 1 },
          { id: "q6", question: "Can a C# class implement multiple interfaces?", options: ["No, C# only allows single interface implementation", "Yes, a class can implement an unlimited number of interfaces", "Up to 3 interfaces only", "Only if marked unsafe"], correctAnswer: 1 },
          { id: "q7", question: "What capability was introduced in C# 11 for interfaces to support Generic Math and static factories?", options: ["Static Abstract Interface Members", "Async constructors", "Global interfaces", "Private interfaces"], correctAnswer: 0 },
          { id: "q8", question: "Can an abstract class be instantiated directly with 'new BaseClass()'?", options: ["Yes, always", "No, abstract classes cannot be instantiated directly", "Only if it has no abstract methods", "Only in debug mode"], correctAnswer: 1 },
          { id: "q9", question: "How does abstraction improve unit testing?", options: ["It compiles tests faster", "It allows business services to depend on interfaces, enabling mock implementations to simulate external databases and APIs", "It deletes failed tests automatically", "It prevents exceptions"], correctAnswer: 1 },
          { id: "q10", question: "Can an abstract class implement an interface without providing concrete method bodies for all interface methods?", options: ["Yes, by declaring the interface methods as abstract methods in the class", "No, it must implement all methods immediately", "Only if the interface is internal", "Only in .NET 9"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. Inheritance, Class Hierarchies & Constructor Mechanics",
      detail: "Master the third pillar of OOP: IS-A relationships, Class Hierarchies, Constructor Chaining ('base()' & 'this()'), Virtual & Override Dispatch, The 'sealed' modifier & JIT Devirtualization, Method Hiding with 'new', The Fragile Base Class Problem, and Composition over Inheritance.",
      tags: ["Inheritance", "Polymorphism", "Virtual & Override", "Sealed", "Method Hiding", "base()", "Fragile Base Class"],
      key: ["Virtual vs Override vs New", "Constructor Chaining (base & this)", "Sealed Class Devirtualization", "Fragile Base Class"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Payment Processing Handlers & JIT Devirtualization",
          "Building a high-throughput financial payment pipeline: An abstract BasePaymentHandler manages authorization logging, currency validation, and retry policies. Specialized leaf implementations (StripeHandler, PayPalHandler, ApplePayHandler) override provider-specific charge logic. Sealing leaf handler classes allows RyuJIT to eliminate virtual method table lookups and inline machine code directly.",
          "Analogy: Inheritance is like biological taxonomy: A Dog IS-A Canine, which IS-A Mammal, which IS-A Animal. A Dog inherits common mammal traits (warm-blooded, breathes air) but specializes canine behaviors (barks, wags tail).",
          "// Inheritance, Base Constructor Chaining & Sealed Leaf Classes\npublic abstract class PaymentHandler\n{\n    public string ProviderName { get; }\n    public decimal MaxTransactionLimit { get; }\n\n    protected PaymentHandler(string providerName, decimal maxLimit)\n    {\n        ArgumentException.ThrowIfNullOrWhiteSpace(providerName);\n        if (maxLimit <= 0) throw new ArgumentOutOfRangeException(nameof(maxLimit));\n        \n        ProviderName = providerName;\n        MaxTransactionLimit = maxLimit;\n    }\n\n    // Template Method Pattern\n    public async Task<PaymentResult> ProcessPaymentAsync(decimal amount, string customerId)\n    {\n        if (amount > MaxTransactionLimit)\n            return PaymentResult.Failed($\"Exceeds {ProviderName} limit of {MaxTransactionLimit:C}\");\n\n        return await ExecuteChargeAsync(amount, customerId);\n    }\n\n    protected abstract Task<PaymentResult> ExecuteChargeAsync(decimal amount, string customerId);\n}\n\n// Sealed Leaf Class — RyuJIT devirtualizes calls for maximum CPU throughput!\npublic sealed class StripePaymentHandler : PaymentHandler\n{\n    public StripePaymentHandler(decimal maxLimit) : base(\"Stripe\", maxLimit)\n    {\n    }\n\n    protected override async Task<PaymentResult> ExecuteChargeAsync(decimal amount, string customerId)\n    {\n        // Concrete Stripe API call\n        return await Task.FromResult(PaymentResult.Success(Guid.NewGuid().ToString(\"N\")));\n    }\n}",
          "Pro tip: Always mark non-abstract classes as 'sealed' by default. In .NET Core and .NET 8/9, the RyuJIT compiler optimizes method calls on sealed classes by converting expensive virtual calls into direct jumps or inlining them entirely."),
        DC("C# Inheritance Programming Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/inheritance", "Microsoft"),
        YT("Inheritance & Constructor Chaining in C#", "https://www.youtube.com/watch?v=WiIIFMRBiR4", "kudvenkat"),
        RD("Fragile Base Class Problem Explained", "https://en.wikipedia.org/wiki/Fragile_base_class", "Wikipedia")
      ],
      prac: [
        EX("Exercism C# — Inheritance Exercises", "https://exercism.org/tracks/csharp/concepts/inheritance", "Exercism.org", "Hands-on exercises"),
        SB("Test Constructor Chaining in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Official Microsoft track"),
        CP("C# Intermediate: Classes & OOP", "https://www.udemy.com/course/csharp-intermediate-classes-interfaces-and-oop/", "Udemy", "Mosh Hamedani")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Mechanics of Inheritance & IS-A Relationships",
          subtitle: "Single Class Inheritance, Member Derivation, and Lifetime Initialization Order",
          content: "Inheritance establishes an 'IS-A' relationship where a derived (child) class inherits all non-private members of a base (parent) class.\n\nInheritance Mechanics in C#:\n1. Single Base Class: A class can inherit from exactly ONE base class (unlike C++ which allows multiple class inheritance).\n2. Transitive Derivation: If 'Manager' inherits from 'Employee', and 'Employee' inherits from 'Person', 'Manager' has all public/protected members of 'Person'.\n3. Initialization Order: When instantiating a derived class, base class static constructors run first, followed by base instance constructors, and finally derived instance constructors.",
          codeSnippet: `public class Person
{
    public string FullName { get; }
    public Person(string fullName) => FullName = fullName;
}

public class Employee : Person
{
    public decimal Salary { get; }

    // Constructor Chaining: 'base(fullName)' invokes the Person constructor first!
    public Employee(string fullName, decimal salary) : base(fullName)
    {
        Salary = salary;
    }
}`,
          keyTakeaways: [
            "C# supports single class inheritance and multiple interface implementation.",
            "Base class constructors are chained using the 'base(...)' keyword.",
            "Constructors execute from the top of the inheritance hierarchy down to the leaf derived class."
          ],
          proTip: "Never call virtual methods from inside a base class constructor. Because the derived class constructor has not executed yet, its instance fields will still be uninitialized, leading to subtle null reference bugs."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Dynamic Dispatch: Virtual, Override & Base",
          subtitle: "Virtual Method Tables (VTables) and Polymorphic Method Overriding",
          content: "Methods in C# are non-virtual by default for optimal performance.\n\nVirtual Dispatch Keywords:\n1. 'virtual': Declares in the base class that a method can be overridden by subclasses.\n2. 'override': In a derived class, provides specialized implementation for a virtual or abstract base method.\n3. 'base.MethodName()': Invokes the base class implementation from within the overriding method.",
          codeSnippet: `public class BaseNotification
{
    public virtual string FormatPayload(string rawMessage)
    {
        return $"[STANDARD]: {rawMessage.Trim()}";
    }
}

public class UrgentNotification : BaseNotification
{
    public override string FormatPayload(string rawMessage)
    {
        // Call base formatting first, then append urgent escalation markers
        string baseFormatted = base.FormatPayload(rawMessage);
        return $"{baseFormatted} [PRIORITY=CRITICAL; ACK_REQUIRED=TRUE]";
    }
}`,
          keyTakeaways: [
            "Virtual methods enable dynamic dispatch resolved at runtime based on the actual object instance.",
            "Use 'override' to provide specialized behavior in child classes.",
            "Use 'base.Method()' to reuse parent algorithms and avoid code duplication."
          ],
          proTip: "If you want to allow derived classes to hook into an algorithm without altering its overall flow, use the Template Method pattern with protected virtual 'OnBeforeAction()' hooks."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Method Hiding ('new') vs Overriding ('override')",
          subtitle: "Static Compile-Time Binding vs Runtime Polymorphic Dispatch",
          content: "A major source of confusion in C# is the difference between overriding a method and hiding it with the 'new' modifier:\n\n1. 'override' (Polymorphic / Dynamic): The method invoked is determined by the ACTUAL OBJECT TYPE at runtime, regardless of the variable reference type.\n2. 'new' (Method Hiding / Static): The method invoked is determined by the DECLARED VARIABLE TYPE at compile time. It severs the polymorphic chain.",
          codeSnippet: `public class Animal
{
    public virtual void Speak() => Console.WriteLine("Generic Animal Sound");
}

public class Dog : Animal
{
    public override void Speak() => Console.WriteLine("Woof!");
}

public class Cat : Animal
{
    // METHOD HIDING: Does NOT override; hides the base method!
    public new void Speak() => Console.WriteLine("Meow!");
}

// Polymorphism Demonstration:
Animal a1 = new Dog();
a1.Speak(); // Outputs: "Woof!" (Dynamic dispatch to Dog)

Animal a2 = new Cat();
a2.Speak(); // Outputs: "Generic Animal Sound"! (Static binding to Animal reference!)

Cat actualCat = new Cat();
actualCat.Speak(); // Outputs: "Meow!"`,
          keyTakeaways: [
            "'override' participates in polymorphic dynamic dispatch.",
            "'new' method hiding uses static compile-time dispatch based on the reference type.",
            "Avoid method hiding in your own domain designs; it is primarily intended for interop with third-party assemblies."
          ],
          proTip: "If the compiler emits warning CS0114 ('member hides inherited member'), make your intention explicit by either adding 'override' (if base is virtual) or 'new' (if shadowing is truly intended)."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The 'sealed' Modifier & JIT Devirtualization",
          subtitle: "Locking Down Class Hierarchies and Unlocking RyuJIT Microsecond Optimizations",
          content: "The 'sealed' modifier prevents a class from being inherited or a specific virtual method from being further overridden.\n\nWhy Sealing Classes is a Modern Best Practice:\n1. Architecture Defense: Prevents developers from creating fragile subclasses that break class invariants.\n2. RyuJIT Devirtualization: When the .NET JIT compiler knows a class is sealed, it knows no derived subclasses can exist. It eliminates the VTable lookup and converts virtual calls into high-speed direct machine instructions, enabling aggressive method inlining!",
          codeSnippet: `public class BaseWorkflow
{
    public virtual void Step1() { }
    public virtual void Step2() { }
}

public class SecureWorkflow : BaseWorkflow
{
    // Sealed Method: Subclasses of SecureWorkflow cannot override Step1!
    public sealed override void Step1() => Console.WriteLine("Hardened Step 1");
}

// Sealed Class: No other class can ever inherit from this class!
public sealed class ProductionOrderProcessor
{
    public void Process(Guid orderId)
    {
        // RyuJIT can inline this method completely into callers!
    }
}`,
          keyTakeaways: [
            "Mark classes as 'sealed' by default unless you explicitly intend for them to be inherited.",
            "Sealed classes enable RyuJIT devirtualization and method inlining optimizations.",
            "Individual virtual methods can be sealed in derived classes using 'sealed override'."
          ],
          proTip: "In benchmark tests across high-throughput .NET web APIs, sealing services and DTO classes frequently yields measurable CPU throughput gains."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: The Fragile Base Class Problem & Composition",
          subtitle: "Why Deep Inheritance Hierarchies Fail in Enterprise Systems",
          content: "The Fragile Base Class problem occurs when seemingly safe modifications to a base class unintentionally break the functionality of derived child classes.\n\nClassic Inheritance Pitfalls:\n- Tight Coupling: Derived classes are intimately bound to internal base implementation details.\n- Hierarchy Rigidity: Real-world business requirements rarely fit neatly into clean tree taxonomies.\n- Class Explosion: Attempting to create combinations (e.g. 'AirDeliveryExpressPerishableOrder') causes hundreds of permutations.\n\nSolution: Favor Composition over Inheritance ('HAS-A' instead of 'IS-A').",
          codeSnippet: `// INHERITANCE EXPLOSION (Brittle):
// class SpecialOrder : Order { ... }
// class ExpressSpecialOrder : SpecialOrder { ... }
// class InternationalExpressSpecialOrder : ExpressSpecialOrder { ... }

// COMPOSITION (Flexible Lego-Brick Architecture):
public interface IShippingCalculator { decimal Calculate(); }
public interface ITaxCalculator { decimal CalculateTax(); }

public class Order(IShippingCalculator shipping, ITaxCalculator tax)
{
    public decimal CalculateTotal(decimal subtotal)
    {
        return subtotal + shipping.Calculate() + tax.CalculateTax();
    }
}`,
          keyTakeaways: [
            "Deep inheritance hierarchies (>2-3 levels) create fragile, brittle enterprise codebases.",
            "Modifications to base classes can cause ripple-effect bugs across dozens of derived subclasses.",
            "Use inheritance for true domain taxonomy; use composition for behavior and algorithm reuse."
          ],
          proTip: "Ask yourself: 'Is Class A a specialized subtype of Class B (IS-A), or does Class A merely need the behavior of Class B (HAS-A)?' If it's HAS-A, inject Class B as a dependency."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What keyword is used in a derived class constructor to invoke the constructor of the base class?", options: ["this()", "base()", "super()", "parent()"], correctAnswer: 1 },
          { id: "q2", question: "What does the 'sealed' modifier do when applied to a class in C#?", options: ["Encrypts the class in memory", "Prevents other classes from inheriting from it", "Makes all properties private", "Forces the class to be static"], correctAnswer: 1 },
          { id: "q3", question: "Why does the RyuJIT compiler optimize method calls on 'sealed' classes?", options: ["Sealed classes use less RAM", "It can devirtualize virtual calls into direct machine jumps and inline methods", "Sealed classes bypass the garbage collector", "Sealed classes execute on the GPU"], correctAnswer: 1 },
          { id: "q4", question: "What is the key difference between 'override' and 'new' method hiding on a derived class member?", options: ["'override' provides polymorphic dynamic dispatch based on the runtime object type; 'new' uses static binding based on the declared variable type", "'new' is faster than 'override'", "'override' can only be used on static methods", "There is no difference"], correctAnswer: 0 },
          { id: "q5", question: "What is the 'Fragile Base Class' problem?", options: ["Base classes that crash when compiled", "A design vulnerability where modifications to a base class unintentionally break derived subclasses", "Classes that cannot be serialized", "Classes with too many interfaces"], correctAnswer: 1 },
          { id: "q6", question: "Why should you avoid calling virtual methods inside a class constructor?", options: ["Virtual methods are slow", "The derived class instance fields are not yet initialized when the base constructor executes, leading to potential null references", "It causes a compiler crash", "Constructors cannot call methods"], correctAnswer: 1 },
          { id: "q7", question: "How many base classes can a single C# class inherit from directly?", options: ["Zero", "Exactly One", "Unlimited", "Two"], correctAnswer: 1 },
          { id: "q8", question: "What is the execution order of instance constructors when instantiating a derived class?", options: ["Derived constructor executes first, then base constructor", "Base constructor executes first, followed by the derived constructor", "Both execute in parallel on separate threads", "Random order"], correctAnswer: 1 },
          { id: "q9", question: "Can you seal a specific overridden method in a derived class to prevent further subclasses from overriding it?", options: ["Yes, using 'public sealed override void Method()'", "No, only entire classes can be sealed", "Only in .NET Framework", "Only if the method is static"], correctAnswer: 0 },
          { id: "q10", question: "What architectural principle states that you should prefer assembling smaller objects rather than building deep inheritance trees?", options: ["Favor Inheritance over Composition", "Favor Composition over Inheritance", "Single Class Principle", "Deep Tree Architecture"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. Polymorphism: Dynamic Dispatch, VTables & Static Overloading",
      detail: "Master the fourth pillar of OOP: Runtime / Dynamic Polymorphism (Virtual Method Tables / VTables, dynamic method dispatch), Compile-Time / Static Polymorphism (Method Overloading, Operator Overloading), Safe Type Casting ('is', 'as', type pattern matching), and Interface Polymorphism as the engine of Dependency Injection.",
      tags: ["Polymorphism", "Dynamic Dispatch", "VTables", "Method Overloading", "Operator Overloading", "is and as", "Type Casting"],
      key: ["Dynamic vs Static Polymorphism", "VTables & Method Dispatch", "Operator Overloading", "Safe Type Casting (is/as)"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Extensible Multi-Channel Notification Router & Currency Operators",
          "Architecting an enterprise notification router at Amazon or Uber: The notification engine accepts an IEnumerable<INotifier> collection. At runtime, calling notifier.SendAsync() dynamically routes to EmailNotifier, PushNotifier, or WhatsAppNotifier without the central engine containing a single if/else switch statement. Custom 'Money' value objects overload '+' and '*' operators for financial precision.",
          "Analogy: Polymorphism literally means 'many shapes'. A universal remote control has a single 'Power' button. When you point it at a Sony TV, it turns on the screen; when pointed at an air conditioner, it starts the cooling compressor; when pointed at an audio receiver, it activates the amplifier. The sender emits the exact same command, but each device responds in its own specialized manner.",
          "// Runtime Interface Polymorphism & Operator Overloading\npublic readonly record struct Money(decimal Amount, string Currency)\n{\n    // Compile-Time Operator Overloading (+)\n    public static Money operator +(Money a, Money b)\n    {\n        if (a.Currency != b.Currency)\n            throw new InvalidOperationException($\"Cannot add {a.Currency} to {b.Currency}.\");\n        return new Money(a.Amount + b.Amount, a.Currency);\n    }\n\n    public static Money operator *(Money m, decimal multiplier) => new(m.Amount * multiplier, m.Currency);\n}\n\n// Polymorphic Multi-Channel Router\npublic interface INotificationChannel\n{\n    Task SendAsync(string recipient, string message);\n}\n\npublic class NotificationDispatcher(IEnumerable<INotificationChannel> channels)\n{\n    public async Task BroadcastAsync(string recipient, string message)\n    {\n        // Dynamic Polymorphism: Each channel executes its own unique protocol!\n        foreach (var channel in channels)\n        {\n            await channel.SendAsync(recipient, message);\n        }\n    }\n}",
          "Pro tip: Avoid downcasting (using '(DerivedClass)baseObj' or 'baseObj as DerivedClass') in business logic. Downcasting is an architectural smell that indicates your base abstraction or interface is missing a required polymorphic method."),
        DC("C# Polymorphism Fundamentals", "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/polymorphism", "Microsoft"),
        YT("Polymorphism in C# Explained Simply", "https://www.youtube.com/watch?v=0mcP8ZpUR38", "kudvenkat"),
        RD("Polymorphism & VTables Deep Dive", "https://refactoring.guru/design-patterns/strategy", "Refactoring.Guru")
      ],
      prac: [
        EX("Exercism C# — Polymorphism Track", "https://exercism.org/tracks/csharp/concepts/polymorphism", "Exercism.org", "Interactive coding"),
        SB("Test Operator Overloading in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Official track"),
        CP("C# Intermediate: Polymorphism & Interfaces", "https://www.udemy.com/course/csharp-intermediate-classes-interfaces-and-oop/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Dynamic vs Static Polymorphism",
          subtitle: "Runtime Dynamic Dispatch vs Compile-Time Early Binding",
          content: "Polymorphism enables objects of different types to be treated through a uniform interface, with behavior customized to each concrete type.\n\nTwo Fundamental Types of Polymorphism:\n1. Dynamic (Runtime) Polymorphism:\n   • Resolved at runtime using Virtual Method Tables (VTables) or interface dispatch tables.\n   • Enabled via 'virtual' / 'override' methods and Interface implementations.\n2. Static (Compile-Time) Polymorphism:\n   • Resolved at compile time by the Roslyn compiler.\n   • Enabled via Method Overloading, Operator Overloading, and Generic Specialization.",
          codeSnippet: `// 1. Static Polymorphism (Method Overloading — Resolved at Compile-Time)
public class Calculator
{
    public int Add(int a, int b) => a + b;
    public double Add(double a, double b) => a + b;
    public decimal Add(decimal a, decimal b) => a + b;
}

// 2. Dynamic Polymorphism (Interface Dispatch — Resolved at Runtime)
public interface IShape { double CalculateArea(); }
public class Circle(double radius) : IShape { public double CalculateArea() => Math.PI * radius * radius; }
public class Square(double side) : IShape { public double CalculateArea() => side * side; }

// Caller treats all shapes uniformly:
public static double TotalArea(IEnumerable<IShape> shapes) => shapes.Sum(s => s.CalculateArea());`,
          keyTakeaways: [
            "Static polymorphism is bound at compile time with zero runtime dispatch overhead.",
            "Dynamic polymorphism resolves the executing method at runtime based on the actual object instance.",
            "Polymorphism eliminates brittle 'if-else' type-checking logic across systems."
          ],
          proTip: "Whenever you find yourself writing 'switch (obj.Type) { case A: ... case B: ... }', refactor those cases into polymorphic methods on a shared interface."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Under the Hood: VTables & Method Dispatch",
          subtitle: "How the CLR Locates and Executes Overridden Methods in Memory",
          content: "When an object of a class with virtual methods is allocated on the managed Heap, the CLR builds internal dispatch tables:\n\n1. Object Header & TypeHandle: Every heap object points to a MethodTable structure in memory representing its runtime type.\n2. Virtual Method Table (VTable): An array of function pointers stored inside the MethodTable.\n3. Virtual Dispatch Mechanism:\n   • When calling 'obj.VirtualMethod()', the CPU reads the object's MethodTable pointer.\n   • It indexes into the VTable at a fixed slot offset to find the target function address.\n   • It performs an indirect call instruction to jump to the actual machine code.",
          codeSnippet: `/* 
Conceptual CLR VTable Memory Layout:

[Shape Reference] ---> [Circle Object Instance in Heap]
                             |
                             +--> TypeHandle ---> [Circle MethodTable]
                                                       |
                                                       +--> VTable Slot #0: Circle.CalculateArea()
                                                       +--> VTable Slot #1: Object.ToString()
                                                       +--> VTable Slot #2: Object.Equals()
*/

public abstract class Shape
{
    public abstract double CalculateArea(); // VTable Slot #0
}

public class Circle(double r) : Shape
{
    public override double CalculateArea() => Math.PI * r * r; // Replaces Slot #0 with Circle pointer!
}`,
          keyTakeaways: [
            "Virtual dispatch uses an indirect function call via the object's VTable.",
            "Interface dispatch uses Virtual Stub Dispatch (VSD) in the CLR to handle multiple interface mappings.",
            "Sealed classes allow the JIT compiler to bypass VTable lookups entirely."
          ],
          proTip: "While VTable lookups have a tiny CPU cost (a couple of nanoseconds), their flexibility far outweighs the micro-overhead in 99.9% of application business logic."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Compile-Time Operator Overloading",
          subtitle: "Creating Expressive Domain Value Types with Custom Operators",
          content: "C# allows user-defined classes and structs to overload standard operators (+, -, *, /, ==, !=, <, >, etc.) to enable clean mathematical domain expressions.\n\nRules for Operator Overloading:\n1. Must be declared as 'public static'.\n2. At least one operand parameter must be of the declaring type.\n3. Symmetric Pairs: Overloading '==' requires overloading '!='; overloading '<' requires overloading '>'.\n4. If you overload '==', you MUST also override 'Equals(object)' and 'GetHashCode()'.",
          codeSnippet: `public readonly struct Distance : IEquatable<Distance>, IComparable<Distance>
{
    public double Meters { get; }
    public Distance(double meters) => Meters = meters >= 0 ? meters : 0;

    // Overload Addition (+)
    public static Distance operator +(Distance a, Distance b) => new(a.Meters + b.Meters);

    // Overload Equality (== and !=)
    public static bool operator ==(Distance a, Distance b) => a.Meters == b.Meters;
    public static bool operator !=(Distance a, Distance b) => a.Meters != b.Meters;

    public override bool Equals(object? obj) => obj is Distance d && Equals(d);
    public bool Equals(Distance other) => Meters == other.Meters;
    public override int GetHashCode() => Meters.GetHashCode();
    public int CompareTo(Distance other) => Meters.CompareTo(other.Meters);
}`,
          keyTakeaways: [
            "Operator overloading makes domain value types (Money, Distance, Vector) natural and expressive.",
            "Operators must always be public static methods.",
            "Always overload comparison operators in matching symmetric pairs."
          ],
          proTip: "Use operator overloading strictly for domain concepts that have intuitive mathematical semantics (e.g. adding two Money objects); do not abuse operators for unrelated operations (like using '+' to save an entity to a database)."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Type Testing, Safe Casting & Pattern Matching",
          subtitle: "Upcasting, Downcasting, 'is', 'as', and Modern C# Type Patterns",
          content: "Working with polymorphic hierarchies requires navigating type relationships safely:\n\n1. Upcasting: Casting a derived type to a base type (e.g. 'Shape s = new Circle(5);'). Always safe; done implicitly.\n2. Downcasting: Casting a base type to a derived type (e.g. 'Circle c = (Circle)s;'). Dangerous; throws InvalidCastException if the runtime type does not match!\n3. Safe Casting with 'as': Returns 'null' instead of throwing if the cast fails.\n4. Modern Pattern Matching ('is'): Combines type verification, null checking, and variable extraction into a single expressive statement.",
          codeSnippet: `public static void ProcessShape(object shapeObject)
{
    // MODERN C# PATTERN MATCHING (Safe, expressive, zero exceptions)
    if (shapeObject is Circle { Radius: > 10 } largeCircle)
    {
        Console.WriteLine($"Large circle with radius {largeCircle.Radius}");
    }
    else if (shapeObject is Square square)
    {
        Console.WriteLine($"Square with side {square.Side}");
    }
    else if (shapeObject is null)
    {
        Console.WriteLine("Null shape received");
    }
}`,
          keyTakeaways: [
            "Upcasting is always safe and implicit; downcasting requires explicit verification.",
            "The 'as' operator performs safe casting, returning null upon failure.",
            "Use modern C# 'is' pattern matching to test types and extract properties in a single clean expression."
          ],
          proTip: "Prefer pattern matching ('is Type variable') over legacy 'as' casts followed by null checks for cleaner and safer code."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Interface Polymorphism as the Engine of Dependency Injection",
          subtitle: "Decoupling Architecture, Testability, and Inversion of Control",
          content: "Interface polymorphism is the foundational mechanism that powers modern Dependency Injection (DI) frameworks (such as Microsoft.Extensions.DependencyInjection).\n\nHow DI Leverages Polymorphism:\n1. Loose Coupling: Business services depend on abstract contracts (e.g. 'IOrderRepository').\n2. Service Registration: The DI container maps the interface to a concrete implementation ('services.AddScoped<IOrderRepository, SqlOrderRepository>()').\n3. Mockability: In automated xUnit unit tests, you inject a mock implementation ('Mock<IOrderRepository>') without touching the service's code.",
          codeSnippet: `// 1. Contract Definition
public interface IPaymentService { Task<bool> ChargeAsync(decimal amount); }

// 2. Production Implementation
public class StripePaymentService : IPaymentService
{
    public async Task<bool> ChargeAsync(decimal amount) => await Task.FromResult(true);
}

// 3. Test Mock Implementation
public class MockPaymentService : IPaymentService
{
    public bool WasCharged { get; private set; }
    public async Task<bool> ChargeAsync(decimal amount)
    {
        WasCharged = true;
        return await Task.FromResult(true);
    }
}

// 4. Consumer is completely agnostic to concrete implementation!
public class OrderService(IPaymentService paymentService)
{
    public async Task CheckoutAsync(decimal total) => await paymentService.ChargeAsync(total);
}`,
          keyTakeaways: [
            "Interface polymorphism decouples software modules from concrete implementation details.",
            "Enables swappable architectures configured via Dependency Injection.",
            "Makes complex enterprise systems 100% testable in automated CI/CD pipelines."
          ],
          proTip: "Design your domain logic around pure interfaces, allowing infrastructure concerns (databases, email gateways, message queues) to be swapped out without changing a single line of business code."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary difference between Static and Dynamic Polymorphism?", options: ["Static polymorphism is resolved at compile time (overloading); Dynamic polymorphism is resolved at runtime (virtual dispatch/interfaces)", "Static polymorphism is slower", "Dynamic polymorphism only works on 32-bit CPUs", "There is no difference"], correctAnswer: 0 },
          { id: "q2", question: "What internal CLR structure holds the function pointers used for dynamic virtual method dispatch?", options: ["Stack Frame", "Virtual Method Table (VTable) in the MethodTable", "Garbage Collection Heap", "AppDomain Manifest"], correctAnswer: 1 },
          { id: "q3", question: "What does the 'as' operator do if the object cannot be cast to the target type?", options: ["Throws an InvalidCastException", "Returns null", "Terminates the program", "Converts to integer 0"], correctAnswer: 1 },
          { id: "q4", question: "What is an architectural smell associated with frequent downcasting in business logic?", options: ["Memory leaks", "It indicates that the base abstraction or interface is missing a necessary polymorphic method", "Slow compile times", "Excessive disk usage"], correctAnswer: 1 },
          { id: "q5", question: "What rule must be followed when overloading the equality operator (==) in C#?", options: ["You must also overload the inequality operator (!=) and override Equals() and GetHashCode()", "You must make the class abstract", "You must use the 'sealed' keyword", "You can only overload == on classes, not structs"], correctAnswer: 0 },
          { id: "q6", question: "What is upcasting in C#?", options: ["Casting a base class to a derived class", "Casting a derived class to a base class or interface (always safe and implicit)", "Converting an int to a double", "Converting a string to a byte array"], correctAnswer: 1 },
          { id: "q7", question: "What happens during downcasting if the runtime object is not an instance of the target type when using '(TargetType)obj'?", options: ["Returns null", "The CLR throws an InvalidCastException", "It converts properties automatically", "It ignores the cast"], correctAnswer: 1 },
          { id: "q8", question: "How does Dependency Injection rely on Interface Polymorphism?", options: ["It compiles interfaces into classes", "Services depend on interface abstractions, allowing DI containers to inject concrete implementations or mock test doubles dynamically", "It disables garbage collection", "It makes all services static"], correctAnswer: 1 },
          { id: "q9", question: "Can a user-defined type overload the assignment operator (=) in C#?", options: ["Yes", "No, the assignment operator cannot be overloaded in C#", "Only for structs", "Only in .NET 9"], correctAnswer: 1 },
          { id: "q10", question: "What modern C# syntax allows checking an object's type and extracting properties in one statement?", options: ["Pattern Matching using 'is' ('if (obj is Circle { Radius: > 10 } c)')", "Cast<T>()", "Convert.To()", "DynamicCast()"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
