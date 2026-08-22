import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, SB, EX, CH, CF, CP } from "./oopsHelpers";

export const OOPS_PHASE_4: Phase = {
  label: "Phase 4 — Gang of Four (GoF) Patterns & Modern Enterprise System Design",
  subs: [
    {
      title: "14. Creational Patterns: Factory, Builder & Thread-Safe Singleton",
      detail: "Master the fundamental Creational Design Patterns: Factory Method (polymorphic instantiation), Abstract Factory (families of related objects), Builder Pattern (fluent aggregate construction for complex objects), Thread-Safe Singleton ('Lazy<T>' & Double-Check Locking), and Prototype & Cloning.",
      tags: ["Creational Patterns", "Factory Method", "Abstract Factory", "Builder Pattern", "Singleton", "Lazy<T>", "Fluent API"],
      key: ["Factory Method vs Abstract Factory", "Fluent Builder Pattern", "Thread-Safe Lazy<T> Singleton", "Prototype & Deep Cloning"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Multi-Cloud Infrastructure Provisioner & Fluent Query Builders",
          "Building a cloud orchestrator: Creating Azure vs AWS resources (Virtual Machine, Storage Bucket, Load Balancer) requires an Abstract Factory ('ICloudResourceFactory'). Constructing a complex Kubernetes Pod specification with 30 optional security settings, memory limits, and volume mounts uses a Fluent Builder ('PodBuilder.WithCpu(2).WithMemory(\"4Gi\").Build()'). A centralized distributed telemetry logger uses a thread-safe 'Lazy<T>' Singleton.",
          "Analogy: Factory = Car Assembly Plant (You order a 'Sedan' or 'Truck'; the factory handles the robotic mechanics of building it). Builder = Subway Sandwich counter (You build a custom sub step-by-step: Bread -> Cheese -> Veggies -> Sauce -> Wrap). Singleton = The President of a Country (At any given moment, there is exactly one active president holding national executive authority).",
          "// Creational Patterns in Modern C#\n// 1. Fluent Builder Pattern for Complex Aggregate Construction\npublic class EmailMessage\n{\n    public string From { get; private set; } = \"\";\n    public List<string> To { get; } = [];\n    public string Subject { get; private set; } = \"\";\n    public string Body { get; private set; } = \"\";\n    public bool IsHtml { get; private set; }\n\n    private EmailMessage() { }\n\n    public class Builder\n    {\n        private readonly EmailMessage _msg = new();\n\n        public Builder From(string from) { _msg.From = from; return this; }\n        public Builder To(string to) { _msg.To.Add(to); return this; }\n        public Builder Subject(string subject) { _msg.Subject = subject; return this; }\n        public Builder Body(string body, bool isHtml = false) { _msg.Body = body; _msg.IsHtml = isHtml; return this; }\n        \n        public EmailMessage Build()\n        {\n            if (string.IsNullOrWhiteSpace(_msg.From)) throw new InvalidOperationException(\"From address is required.\");\n            if (_msg.To.Count == 0) throw new InvalidOperationException(\"At least one recipient is required.\");\n            return _msg;\n        }\n    }\n}\n\n// 2. Thread-Safe Lazy<T> Singleton (C# Best Practice)\npublic sealed class ConfigurationCache\n{\n    private static readonly Lazy<ConfigurationCache> _instance = new(() => new ConfigurationCache());\n    public static ConfigurationCache Instance => _instance.Value;\n\n    private ConfigurationCache() { /* Load settings */ }\n}",
          "Pro tip: Avoid the manual Double-Check Locking pattern in modern C#. The built-in .NET 'Lazy<T>' type is fully thread-safe by default ('LazyThreadSafetyMode.ExecutionAndPublication'), highly optimized, and handles CPU memory barriers automatically."),
        DC("Factory & Builder Patterns — Refactoring Guru", "https://refactoring.guru/design-patterns/creational-patterns", "Refactoring.Guru"),
        YT("Design Patterns in C# — Factory, Builder, Singleton", "https://www.youtube.com/watch?v=NU_1StN5Tkk", "Gavin Lon"),
        RD("Thread-Safe Singleton in C# — Jon Skeet", "https://csharpindepth.com/Articles/Singleton", "Jon Skeet")
      ],
      prac: [
        EX("Implement Fluent Builder for SQL Query Generator in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Hands-on coding"),
        CH("Exercism C# — Design Patterns Track", "https://exercism.org/tracks/csharp", "Exercism.org", "Pattern katas")
      ],
      cert: [
        CP("Design Patterns in C# & .NET", "https://www.udemy.com/course/design-patterns-csharp-dotnet/", "Udemy — Dmitri Nesteruk", "Industry standard cert"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Factory Method Pattern",
          subtitle: "Decoupling Object Creation from Business Logic Through Polymorphism",
          content: "The Factory Method Pattern defines an interface or abstract method for creating an object, letting subclasses decide which concrete class to instantiate.\n\nWhy Use Factory Method:\n1. Loose Coupling: Business logic creates objects through an abstraction without hardcoding 'new ConcreteService()'.\n2. Open/Closed Principle: Adding a new product type requires creating a new factory class without editing existing code.\n3. Encapsulated Complex Setup: Creation logic (loading certificates, setting connection strings) is unified in one location.",
          codeSnippet: `// Product Interface
public interface IMessageTransport { Task SendAsync(string payload); }
public class SmtpTransport : IMessageTransport { public async Task SendAsync(string p) => await Task.CompletedTask; }
public class SmsTransport : IMessageTransport { public async Task SendAsync(string p) => await Task.CompletedTask; }

// Factory Method Abstraction
public abstract class TransportFactory
{
    public abstract IMessageTransport CreateTransport();

    // Template operation that uses the factory method:
    public async Task DeliverMessageAsync(string message)
    {
        var transport = CreateTransport(); // Polymorphic creation!
        await transport.SendAsync(message);
    }
}

public class SmtpFactory : TransportFactory { public override IMessageTransport CreateTransport() => new SmtpTransport(); }
public class SmsFactory : TransportFactory { public override IMessageTransport CreateTransport() => new SmsTransport(); }`,
          keyTakeaways: [
            "Factory Method defers instantiation to subclasses.",
            "Eliminates tight coupling to concrete product classes.",
            "Combines seamlessly with the Template Method pattern."
          ],
          proTip: "Use Factory Method when a class cannot anticipate the exact class of objects it must create ahead of time."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Abstract Factory Pattern",
          subtitle: "Producing Families of Related or Dependent Objects without Specifying Concrete Types",
          content: "While Factory Method creates a single product, the Abstract Factory Pattern creates entire suites/families of related objects that are designed to work together.\n\nClassic Real-World Example:\n- Cross-Platform UI Framework: An Abstract Factory 'IUIFactory' creates 'IButton', 'ITextBox', and 'IScrollBar'.\n- 'WindowsUIFactory' produces Windows-styled buttons and textboxes.\n- 'MacUIFactory' produces macOS-styled buttons and textboxes.\n- A client application works with the factory interface and is guaranteed never to mix a Mac button with a Windows scrollbar!",
          codeSnippet: `// Family of Products
public interface IButton { void Render(); }
public interface IModal { void Show(); }

// Abstract Factory
public interface IUIComponentFactory
{
    IButton CreateButton();
    IModal CreateModal();
}

// Concrete Family 1: Dark Theme
public class DarkThemeFactory : IUIComponentFactory
{
    public IButton CreateButton() => new DarkButton();
    public IModal CreateModal() => new DarkModal();
}

// Concrete Family 2: Light Theme
public class LightThemeFactory : IUIComponentFactory
{
    public IButton CreateButton() => new LightButton();
    public IModal CreateModal() => new LightModal();
}`,
          keyTakeaways: [
            "Abstract Factory produces families of related products.",
            "Guarantees that products from the same family are used together consistently.",
            "Completely isolates clients from platform-specific or theme-specific concrete classes."
          ],
          proTip: "Use Abstract Factory when your system needs to support multiple database dialects (e.g. OracleFactory vs PostgresFactory producing matching Connections, Commands, and Adapters)."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: The Builder Pattern & Fluent APIs",
          subtitle: "Step-by-Step Construction of Complex Aggregates with Validation",
          content: "The Builder Pattern separates the construction of a complex object from its representation, allowing the same construction process to create diverse representations.\n\nWhen to Use the Builder Pattern:\n1. Telescoping Constructor Anti-Pattern: A class has 10 constructors with increasing numbers of parameters ('Person(name)', 'Person(name, age)', 'Person(name, age, email, phone, address, zip)').\n2. Fluent Method Chaining: Returning 'this' from builder methods enables clean, readable domain-specific languages (DSLs).\n3. Invariant Validation at Build Time: The 'Build()' method validates all properties together before returning the finalized object.",
          codeSnippet: `public class HttpRequestBuilder
{
    private HttpMethod _method = HttpMethod.Get;
    private Uri? _uri;
    private readonly Dictionary<string, string> _headers = [];
    private HttpContent? _content;

    public HttpRequestBuilder WithMethod(HttpMethod method) { _method = method; return this; }
    public HttpRequestBuilder WithUrl(string url) { _uri = new Uri(url); return this; }
    public HttpRequestBuilder WithHeader(string name, string value) { _headers[name] = value; return this; }
    public HttpRequestBuilder WithJsonBody(string json) { _content = new StringContent(json, Encoding.UTF8, "application/json"); return this; }

    public HttpRequestMessage Build()
    {
        if (_uri is null) throw new InvalidOperationException("Request URI must be specified.");
        var request = new HttpRequestMessage(_method, _uri) { Content = _content };
        foreach (var (k, v) in _headers) request.Headers.Add(k, v);
        return request;
    }
}`,
          keyTakeaways: [
            "Builder eradicates ugly telescoping constructors with 10+ arguments.",
            "Enables fluent, readable step-by-step object construction.",
            "Guarantees that incomplete or invalid objects are never instantiated."
          ],
          proTip: "Make the constructor of the target object private and nest the 'Builder' class inside it to enforce that callers can ONLY create instances through the builder."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The Singleton Pattern & Thread-Safe Lazy<T>",
          subtitle: "Ensuring Exactly One Instance with Zero Multi-Threaded Race Conditions",
          content: "The Singleton Pattern ensures a class has only one instance and provides a global access point to it.\n\nThread Safety in C#:\n- Naive Singletons fail in multi-threaded web applications because two threads entering 'if (_instance == null)' simultaneously create two instances.\n- Modern C# Solution: 'Lazy<T>' provides thread-safe, high-performance lazy initialization with zero manual locking boilerplate!",
          codeSnippet: `public sealed class GlobalTelemetryManager
{
    // Thread-safe, lazy instantiation initialized only upon first access!
    private static readonly Lazy<GlobalTelemetryManager> _lazyInstance =
        new(() => new GlobalTelemetryManager(), LazyThreadSafetyMode.ExecutionAndPublication);

    public static GlobalTelemetryManager Instance => _lazyInstance.Value;

    // Private constructor prevents external 'new' instantiation!
    private GlobalTelemetryManager()
    {
        Console.WriteLine("Telemetry Manager Initialized Once.");
    }

    public void TrackMetric(string name, double value) { /* Log metric */ }
}`,
          keyTakeaways: [
            "Use 'Lazy<T>' for thread-safe, lock-free Singleton implementations.",
            "Make constructors private and classes sealed.",
            "In modern ASP.NET Core, prefer registering singletons via DI ('builder.Services.AddSingleton<T>()') over static singletons."
          ],
          proTip: "Static singletons make unit testing hard because state persists between test runs. Prefer DI Container singletons whenever possible."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Prototype Pattern & Deep vs Shallow Cloning",
          subtitle: "Creating Duplicates of Performance-Heavy Objects",
          content: "The Prototype Pattern specifies the kinds of objects to create using a prototypical instance, creating new objects by copying this prototype.\n\nDeep vs Shallow Copying in .NET:\n1. Shallow Copy ('MemberwiseClone()'): Copies value types by value and reference types by memory address. (Modifying child objects on the clone corrupts the original!).\n2. Deep Copy: Recursively clones all nested child objects so the clone is completely independent.\n3. Modern C# Records: 'record' types provide built-in non-destructive mutation with the 'with' expression ('var clone = original with { Name = \"New\" };').",
          codeSnippet: `// Modern C# Record Non-Destructive Cloning
public record ServerConfig(string Host, int Port, List<string> AllowedIps)
{
    // Custom Deep Clone with 'with' expression
    public ServerConfig DeepClone() => this with { AllowedIps = [..AllowedIps] };
}

// Usage:
var original = new ServerConfig("10.0.0.1", 8080, ["127.0.0.1"]);
var modified = original.DeepClone() with { Port = 9000 };`,
          keyTakeaways: [
            "The Prototype pattern creates new instances by cloning an existing prototype.",
            "Avoid 'ICloneable' in C# as it does not specify whether cloning is deep or shallow.",
            "Use C# Records and 'with' expressions for safe immutable prototyping."
          ],
          proTip: "Serialize to JSON / binary buffer and deserialize back as a simple, general-purpose deep cloning fallback when complex custom object graphs are involved."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary objective of Creational Design Patterns?", options: ["To speed up network requests", "To abstract the object instantiation process, making systems independent of how their objects are created, composed, and represented", "To delete unused memory", "To format HTML"], correctAnswer: 1 },
          { id: "q2", question: "What is the key difference between Factory Method and Abstract Factory?", options: ["Factory Method creates a single product; Abstract Factory creates families of related or dependent products", "Abstract Factory is deprecated", "Factory Method only works in C++", "There is no difference"], correctAnswer: 0 },
          { id: "q3", question: "What code smell is solved by the Builder Pattern?", options: ["Telescoping Constructor anti-pattern (constructors with 10+ overloaded arguments)", "Missing unit tests", "Slow database queries", "Infinite loops"], correctAnswer: 0 },
          { id: "q4", question: "What is the recommended modern C# mechanism for creating a thread-safe Singleton?", options: ["System.Threading.Thread.Sleep()", "System.Lazy<T> with LazyThreadSafetyMode.ExecutionAndPublication", "A global public variable", "A volatile int counter"], correctAnswer: 1 },
          { id: "q5", question: "Why is 'ICloneable' considered flawed in .NET design?", options: ["It does not specify whether the clone operation is a shallow copy or a deep copy", "It is only supported on Windows", "It requires unsafe code", "It is too fast"], correctAnswer: 0 },
          { id: "q6", question: "What is a 'Shallow Copy' of an object?", options: ["A copy that duplicates value types by value, but copies reference type pointers, sharing nested objects with the original", "A copy saved to disk", "A copy with half the properties", "A copy made by the compiler"], correctAnswer: 0 },
          { id: "q7", question: "How does the 'with' expression in modern C# records support the Prototype pattern?", options: ["It deletes the original record", "It creates a shallow copy of the record while allowing specified properties to be non-destructively mutated", "It converts records to classes", "It saves records to SQL"], correctAnswer: 1 },
          { id: "q8", question: "Why is registering a singleton via ASP.NET Core DI ('services.AddSingleton<T>()') preferred over a static 'Singleton.Instance' property?", options: ["It avoids static global state, respects interface abstractions, and enables easy mocking in unit tests", "It runs 100x faster", "It uses less CPU", "It disables garbage collection"], correctAnswer: 0 },
          { id: "q9", question: "What should the constructor access modifier be for a strict Singleton class?", options: ["public", "private", "internal", "protected internal"], correctAnswer: 1 },
          { id: "q10", question: "What does returning 'this' from builder methods enable?", options: ["Fluent API method chaining (e.g. 'builder.WithName().WithAge().Build()')", "Infinite recursion", "Memory deallocation", "Garbage collection"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "15. Structural Patterns: Adapter, Decorator, Facade & Proxy",
      detail: "Master the fundamental Structural Design Patterns: Adapter Pattern (bridging incompatible legacy interfaces), Decorator Pattern (dynamic runtime behavior extension without subclassing, Scrutor in .NET), Facade Pattern (simplified high-level API over complex subsystems), Composite Pattern (tree hierarchies with uniform leaf/composite interfaces), and Proxy Pattern (Virtual, Remote, Protection, and Caching proxies).",
      tags: ["Structural Patterns", "Adapter", "Decorator", "Facade", "Composite", "Proxy", "Scrutor"],
      key: ["Adapter vs Facade", "Decorator Pattern for Cross-Cutting Concerns", "Composite Tree Hierarchies", "Proxy Pattern & Lazy Loading"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Redis Distributed Cache Decorator & Legacy Payment Gateway Adapter",
          "Building a high-scale e-commerce platform: A legacy SOAP XML banking service is adapted to modern REST JSON contracts via an Adapter ('SoapBankAdapter : IModernPaymentGateway'). An EF Core repository is wrapped in a Caching Decorator ('CachingProductRepository : IProductRepository') that checks Redis before hitting SQL Server with zero changes to the underlying EF repository. A unified Checkout Facade orchestrates tax, inventory, payment, and shipping across 4 microservices.",
          "Analogy: Adapter = An international electrical travel plug adapter (lets your US 2-prong laptop plug into a European 3-prong wall socket). Decorator = Wearing clothing layers (Base Human + T-Shirt + Waterproof Jacket). Each layer adds new capabilities (warmth, water resistance) while maintaining the exact same human interface. Facade = The power button and volume knob on a high-end home theater system (hides 50 complex amplifiers, DACs, and speaker crossovers behind simple controls).",
          "// Structural Patterns in Modern C#\n// 1. Decorator Pattern: Adding Redis Caching to IProductRepository without modifying original class!\npublic interface IProductRepository\n{\n    Task<Product?> GetByIdAsync(Guid id);\n}\n\npublic class SqlProductRepository(AppDbContext db) : IProductRepository\n{\n    public async Task<Product?> GetByIdAsync(Guid id) => await db.Products.FindAsync(id);\n}\n\n// Decorator wraps the inner repository cleanly!\npublic class CachingProductRepository(IProductRepository inner, IDistributedCache cache) : IProductRepository\n{\n    public async Task<Product?> GetByIdAsync(Guid id)\n    {\n        string cacheKey = $\"product:{id}\";\n        var cached = await cache.GetStringAsync(cacheKey);\n        if (cached is not null) return JsonSerializer.Deserialize<Product>(cached);\n\n        var product = await inner.GetByIdAsync(id); // Delegates to real SQL repository!\n        if (product is not null)\n        {\n            await cache.SetStringAsync(cacheKey, JsonSerializer.Serialize(product), new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10) });\n        }\n        return product;\n    }\n}\n\n// 2. Adapter Pattern: Adapting Third-Party Incompatible SDK\npublic class ThirdPartyStripeSdk { public string CreateCharge(int amountCents, string cardToken) => \"ch_123\"; }\n\npublic class StripeAdapter(ThirdPartyStripeSdk sdk) : IPaymentGateway\n{\n    public async Task<PaymentResult> ChargeAsync(decimal amount, string customerToken)\n    {\n        int cents = (int)(amount * 100);\n        string chargeId = sdk.CreateCharge(cents, customerToken);\n        return await Task.FromResult(PaymentResult.Success(chargeId));\n    }\n}",
          "Pro tip: In ASP.NET Core, use the popular 'Scrutor' NuGet package to register decorators in one clean line: 'services.Decorate<IProductRepository, CachingProductRepository>();'."),
        DC("Structural Design Patterns — Refactoring Guru", "https://refactoring.guru/design-patterns/structural-patterns", "Refactoring.Guru"),
        YT("Decorator Pattern in C# with Scrutor", "https://www.youtube.com/watch?v=n1gxgfQ9G2g", "Nick Chapsas"),
        RD("Adapter Pattern in C# — Microsoft Architecture", "https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles", "Microsoft")
      ],
      prac: [
        EX("Implement Caching & Logging Decorators in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Hands-on coding"),
        CH("Build Composite File System Tree in C#", "https://refactoring.guru/design-patterns/composite", "Refactoring.Guru", "Structural lab")
      ],
      cert: [
        CP("Design Patterns & Structural Architecture in C#", "https://www.udemy.com/course/design-patterns-csharp-dotnet/", "Udemy", "Full certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Decorator Pattern",
          subtitle: "Attaching Responsibilities Dynamically Without Subclass Explosion",
          content: "The Decorator Pattern allows behavior to be added to an individual object, dynamically and transparently, without affecting the behavior of other objects from the same class.\n\nWhy Decorator is the King of Structural Patterns:\n1. Open/Closed Principle: You add caching, logging, retry policies, metrics, and circuit breakers without altering the original service code.\n2. Composable Layers: You can wrap an object in 5 decorators simultaneously ('Logging(Caching(Retry(SqlRepository)))').\n3. Eliminates Subclass Explosion: Avoids creating 20 subclasses ('CachedSqlRepository', 'LoggedCachedSqlRepository', 'RetriedLoggedCachedSqlRepository').",
          codeSnippet: `// Composing Decorator Chains in Pure C#
IProductRepository repo = new SqlProductRepository(db);
repo = new CachingProductRepository(repo, cache);      // Wrapped with Caching
repo = new LoggingProductRepository(repo, logger);    // Wrapped with Logging
repo = new ResilienceProductRepository(repo, polly);   // Wrapped with Retry Policy

// When calling repo.GetByIdAsync(), the request flows through:
// Logging -> Caching -> Resilience -> SqlProductRepository!`,
          keyTakeaways: [
            "Decorators implement the exact same interface as the object they wrap.",
            "Cross-cutting concerns (caching, logging, resilience) belong in decorators.",
            "Can be chained dynamically in any order."
          ],
          proTip: "Use Decorators instead of bloated ASP.NET Core Action Filters when cross-cutting logic applies to service interfaces rather than HTTP controllers."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Adapter Pattern",
          subtitle: "Converting Incompatible Interfaces into Client-Expected Contracts",
          content: "The Adapter Pattern converts the interface of a class into another interface that clients expect, allowing classes with incompatible interfaces to collaborate.\n\nTwo Types of Adapters:\n1. Object Adapter (Recommended): Uses Composition. The adapter holds an instance of the legacy/adaptee class inside an instance field.\n2. Class Adapter: Uses Multiple Inheritance (rarely used in C# because C# does not support multiple class inheritance).",
          codeSnippet: `// Adaptee (Incompatible Third-Party / Legacy Class)
public class LegacyXmlBillingEngine
{
    public string ExecuteXmlTransaction(string xmlPayload) => "<status>200</status>";
}

// Target Interface expected by modern application
public interface IModernBillingService
{
    Task<BillingResponse> ChargeCustomerAsync(Guid customerId, decimal amount);
}

// Object Adapter
public class XmlBillingAdapter(LegacyXmlBillingEngine legacyEngine) : IModernBillingService
{
    public async Task<BillingResponse> ChargeCustomerAsync(Guid customerId, decimal amount)
    {
        string xml = $"<bill><user>{customerId}</user><amt>{amount}</amt></bill>";
        string responseXml = legacyEngine.ExecuteXmlTransaction(xml);
        return await Task.FromResult(new BillingResponse(responseXml.Contains("200")));
    }
}`,
          keyTakeaways: [
            "Adapter bridges the gap between incompatible interfaces.",
            "Wraps legacy, vendor, or third-party APIs in clean domain contracts.",
            "Translates data formats (e.g. JSON to XML) seamlessly."
          ],
          proTip: "Use the Adapter pattern to create an Anti-Corruption Layer (ACL) when integrating with legacy enterprise mainframes."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: The Facade Pattern",
          subtitle: "Providing a Simple Unified Gateway over Complex Subsystem Workflows",
          content: "The Facade Pattern provides a simplified, higher-level interface to a complex subsystem of classes, making the subsystem easier to use.\n\nFacade vs Adapter:\n- Adapter makes two existing incompatible interfaces work together (1:1 translation).\n- Facade creates a brand new, highly simplified interface that coordinates 10 complex subsystems under a single method call (1:Many simplification).",
          codeSnippet: `public class OrderPlacementFacade(
    IInventoryService inventory,
    IPaymentGateway payment,
    ITaxCalculator tax,
    IShippingRouter shipping,
    INotificationService notifier)
{
    // High-Level Unified Endpoint: Hides all subsystem coordination!
    public async Task<Guid> PlaceOrderAsync(OrderRequest request)
    {
        await inventory.ReserveStockAsync(request.Items);
        decimal totalTax = tax.Calculate(request.Subtotal);
        await payment.ChargeAsync(request.Subtotal + totalTax);
        await shipping.SchedulePickupAsync(request.Items);
        await notifier.SendConfirmationEmailAsync(request.CustomerEmail);
        
        return Guid.NewGuid();
    }
}`,
          keyTakeaways: [
            "Facade simplifies complex subsystems behind a clean, unified API.",
            "Reduces coupling between client apps and internal subsystem libraries.",
            "Does not prevent advanced clients from accessing subsystem classes directly if needed."
          ],
          proTip: "Use Facades in Microservices as API Gateways (BFF - Backend for Frontend) to aggregate multiple backend microservice calls into a single mobile response."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The Composite Pattern",
          subtitle: "Treating Individual Objects and Compositions of Objects Uniformly",
          content: "The Composite Pattern composes objects into tree structures to represent part-whole hierarchies, letting clients treat individual objects (leaves) and compositions of objects (branches) uniformly.\n\nClassic Examples:\n- File System: A 'Folder' contains multiple 'Files' and other 'Folders'. Both implement 'IFileSystemItem.GetSize()'.\n- GUI Components: A 'Panel' contains multiple 'Buttons' and sub-'Panels'. Both implement 'IUIElement.Draw()'.\n- Organization Charts: A 'Manager' manages multiple 'Employees' and sub-'Managers'.",
          codeSnippet: `public interface IFileSystemItem
{
    string Name { get; }
    long GetSizeInBytes();
}

public class FileItem(string name, long size) : IFileSystemItem
{
    public string Name => name;
    public long GetSizeInBytes() => size;
}

public class DirectoryItem(string name) : IFileSystemItem
{
    private readonly List<IFileSystemItem> _children = [];
    public string Name => name;

    public void Add(IFileSystemItem item) => _children.Add(item);

    // Uniform recursive calculation!
    public long GetSizeInBytes() => _children.Sum(c => c.GetSizeInBytes());
}`,
          keyTakeaways: [
            "Composite represents recursive part-whole tree hierarchies.",
            "Clients treat individual leaf elements and branch containers identically.",
            "Simplifies algorithms by eliminating recursive type-checking logic."
          ],
          proTip: "Use the Composite pattern for mathematical expression trees, organizational hierarchy trees, and document DOM nodes."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: The Proxy Pattern",
          subtitle: "Controlling Access, Security, and Lazy Loading via Surrogates",
          content: "The Proxy Pattern provides a surrogate or placeholder for another object to control access to it.\n\nTypes of Proxies in Modern Software:\n1. Virtual Proxy: Defers expensive object creation or data loading until the object is actually used (Lazy Loading in Entity Framework Core).\n2. Protection Proxy: Checks user authentication and permissions before forwarding the request to the real service.\n3. Remote Proxy: Represents an object that exists in a different address space or cloud server (e.g. gRPC client stubs).\n4. Caching Proxy: Serves cached results for identical expensive queries.",
          codeSnippet: `// Protection & Caching Proxy
public interface IHighSecurityDocumentService { Task<byte[]> FetchClassifiedDocumentAsync(string docId); }

public class RealSecurityService : IHighSecurityDocumentService
{
    public async Task<byte[]> FetchClassifiedDocumentAsync(string docId) => await File.ReadAllBytesAsync($"/vault/{docId}");
}

public class SecurityProtectionProxy(IHighSecurityDocumentService realService, IUserContext userContext) : IHighSecurityDocumentService
{
    public async Task<byte[]> FetchClassifiedDocumentAsync(string docId)
    {
        // 1. Protection Check (Authorization)
        if (!userContext.HasRole("TopSecretClearance"))
            throw new UnauthorizedAccessException("Access denied to classified documents.");

        // 2. Delegate to Real Service
        return await realService.FetchClassifiedDocumentAsync(docId);
    }
}`,
          keyTakeaways: [
            "A Proxy controls and intercepts access to the real subject object.",
            "Implements the exact same interface as the real subject.",
            "Used for lazy loading, access control, distributed RPC stubs, and auditing."
          ],
          proTip: "Entity Framework Core uses dynamic runtime IL-generated Virtual Proxies to enable Lazy Loading of navigation properties ('virtual ICollection<Order> Orders')."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary objective of the Decorator Pattern?", options: ["To add new responsibilities and behavior to an object dynamically without modifying its class or creating complex inheritance hierarchies", "To make code look pretty", "To convert XML to JSON", "To delete unused objects"], correctAnswer: 0 },
          { id: "q2", question: "What is the key difference between the Adapter and Facade patterns?", options: ["Adapter converts an existing incompatible interface into a target contract (1:1); Facade creates a simplified high-level interface over many complex subsystems (1:Many)", "Facade only works in C++", "Adapter is for databases only", "There is no difference"], correctAnswer: 0 },
          { id: "q3", question: "What popular .NET library provides seamless extension methods for registering Decorators in Microsoft.Extensions.DependencyInjection?", options: ["Scrutor", "Dapper", "Newtonsoft", "AutoMapper"], correctAnswer: 0 },
          { id: "q4", question: "What structural pattern is used to represent part-whole tree hierarchies so clients treat individual items and groups uniformly?", options: ["Composite Pattern", "Singleton Pattern", "Strategy Pattern", "Prototype Pattern"], correctAnswer: 0 },
          { id: "q5", question: "What is a 'Virtual Proxy' used for in object-oriented frameworks like Entity Framework Core?", options: ["To delay the expensive loading or instantiation of an object until it is actually accessed for the first time (Lazy Loading)", "To create 3D graphics", "To simulate a virtual machine", "To encrypt memory"], correctAnswer: 0 },
          { id: "q6", question: "What structural pattern acts as an Anti-Corruption Layer (ACL) when integrating modern systems with legacy backends?", options: ["Adapter Pattern", "Singleton Pattern", "Flyweight Pattern", "Command Pattern"], correctAnswer: 0 },
          { id: "q7", question: "Why do Decorators implement the exact same interface as the object they wrap?", options: ["So the caller cannot tell whether it is interacting with the base service or a decorated wrapper, allowing transparent layering", "Because the compiler forbids anything else", "To reduce RAM usage", "To speed up compilation"], correctAnswer: 0 },
          { id: "q8", question: "What type of proxy checks security credentials and user roles before delegating method calls to the real service?", options: ["Protection Proxy", "Remote Proxy", "Virtual Proxy", "Flyweight Proxy"], correctAnswer: 0 },
          { id: "q9", question: "What is a major benefit of chaining multiple decorators (e.g. Logging -> Caching -> Resilience -> Repository)?", options: ["Each cross-cutting concern is isolated in its own single-responsibility class and can be combined flexibly", "It compiles to machine code faster", "It bypasses the operating system", "It uses 0 bytes of RAM"], correctAnswer: 0 },
          { id: "q10", question: "In the Composite Pattern, what is an element with no child components called?", options: ["Leaf", "Composite", "Branch", "Root"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "16. Behavioral Patterns: Strategy, Observer, Command & State",
      detail: "Master the fundamental Behavioral Design Patterns: Strategy Pattern (runtime swappable algorithms), Observer & Reactive Pub/Sub ('IObservable<T>' / 'IObserver<T>'), Command Pattern & MediatR / CQRS (encapsulating requests as objects with undo/redo capabilities), Chain of Responsibility (middleware pipelines), and State Pattern (eliminating complex enum switch statements via polymorphic state machines).",
      tags: ["Behavioral Patterns", "Strategy", "Observer", "Command Pattern", "MediatR", "Chain of Responsibility", "State Pattern"],
      key: ["Strategy vs State Pattern", "Command Pattern & MediatR", "Chain of Responsibility Pipelines", "Observer & Event Pub/Sub"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: MediatR CQRS Pipelines & Vending Machine / Order State Machines",
          "Architecting an enterprise FinTech trading engine: Trading commands are dispatched through MediatR as Command objects ('ExecuteTradeCommand : IRequest<TradeResult>'). A Chain of Responsibility pipeline runs Validation -> Authentication -> RateLimiting -> Metrics before reaching the handler. An Order uses the State Pattern (DraftState -> SubmittedState -> SettledState -> ShippedState) where illegal transitions (e.g. attempting to Ship a Cancelled order) are rejected polymorphically without nested if/else flags.",
          "Analogy: Command = A physical order ticket in a restaurant kitchen (encapsulates the entire request: table number, items, special instructions; can be queued, logged, and reassigned). State = A water molecule transitioning between Solid (Ice), Liquid (Water), and Gas (Steam). Under identical room temperature changes, Ice melts, Liquid boils, and Gas expands; behavior is governed entirely by current state.",
          "// Behavioral Patterns in Modern C#\n// 1. State Pattern: Eliminating State-Checking Switch Statements!\npublic interface IOrderState\n{\n    void Cancel(OrderContext context);\n    void Ship(OrderContext context);\n}\n\npublic class DraftOrderState : IOrderState\n{\n    public void Cancel(OrderContext ctx) => ctx.TransitionTo(new CancelledOrderState());\n    public void Ship(OrderContext ctx) => throw new InvalidOperationException(\"Cannot ship an unpaid draft order!\");\n}\n\npublic class PaidOrderState : IOrderState\n{\n    public void Cancel(OrderContext ctx) { /* Process refund */ ctx.TransitionTo(new CancelledOrderState()); }\n    public void Ship(OrderContext ctx) => ctx.TransitionTo(new ShippedOrderState());\n}\n\npublic class CancelledOrderState : IOrderState\n{\n    public void Cancel(OrderContext ctx) => throw new InvalidOperationException(\"Order is already cancelled.\");\n    public void Ship(OrderContext ctx) => throw new InvalidOperationException(\"Cannot ship a cancelled order.\");\n}\n\npublic class OrderContext\n{\n    private IOrderState _state = new DraftOrderState();\n    public void TransitionTo(IOrderState nextState) => _state = nextState;\n\n    public void Cancel() => _state.Cancel(this); // Polymorphic state dispatch!\n    public void Ship() => _state.Ship(this);\n}",
          "Pro tip: Use the State pattern whenever an object's behavior changes dramatically based on its internal state and you find methods filled with 20-line 'switch (status)' or 'if (isPending && !isApproved)' statements."),
        DC("Behavioral Design Patterns — Refactoring Guru", "https://refactoring.guru/design-patterns/behavioral-patterns", "Refactoring.Guru"),
        YT("MediatR & CQRS in ASP.NET Core", "https://www.youtube.com/watch?v=yozD5Tnd8nw", "Milan Jovanović"),
        RD("State Pattern in C# — Gang of Four Guide", "https://refactoring.guru/design-patterns/state", "Refactoring.Guru")
      ],
      prac: [
        EX("Build an ATM State Machine in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Hands-on state machine"),
        CH("Implement Command Pattern with Undo/Redo in C#", "https://refactoring.guru/design-patterns/command", "Refactoring.Guru", "Command lab")
      ],
      cert: [
        CP("Design Patterns & Architecture in C#", "https://www.udemy.com/course/design-patterns-csharp-dotnet/", "Udemy", "Full GoF certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Command Pattern & MediatR in .NET",
          subtitle: "Encapsulating Invocations as First-Class Objects for CQRS and Queuing",
          content: "The Command Pattern encapsulates a request as an object, thereby letting you parameterize clients with different requests, queue or log requests, and support undoable operations.\n\nCommand Pattern in Modern .NET (MediatR):\n- Command/Request: A simple DTO record containing the parameters of the request ('CreateUserCommand : IRequest<Guid>').\n- Command Handler: A dedicated class containing the execution logic ('CreateUserCommandHandler : IRequestHandler<CreateUserCommand, Guid>').\n- Mediator: Decouples the sender (API controller) from the receiver (Handler).",
          codeSnippet: `// 1. Encapsulated Command Object\npublic record TransferFundsCommand(Guid SourceAccount, Guid TargetAccount, decimal Amount) : IRequest<bool>;\n\n// 2. Single-Purpose Command Handler\npublic class TransferFundsCommandHandler(IBankLedger ledger) : IRequestHandler<TransferFundsCommand, bool>\n{\n    public async Task<bool> Handle(TransferFundsCommand request, CancellationToken cancellationToken)\n    {\n        return await ledger.TransferAsync(request.SourceAccount, request.TargetAccount, request.Amount, cancellationToken);\n    }\n}`,
          keyTakeaways: [
            "Commands turn method calls into stand-alone first-class objects.",
            "Enables queuing, background processing, transactional retries, and undo/redo.",
            "Forms the core foundation of CQRS and Event Sourcing."
          ],
          proTip: "Use the Command pattern to implement Undo/Redo in rich desktop/web editors by maintaining an 'ICommand' history stack with 'Execute()' and 'Unexecute()' methods."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Chain of Responsibility Pattern",
          subtitle: "Passing Requests Along a Dynamic Pipeline of Potential Handlers",
          content: "The Chain of Responsibility pattern passes requests along a chain of handlers. Upon receiving a request, each handler decides either to process the request or to pass it along the chain to the next handler.\n\nWhere Chain of Responsibility Shines:\n1. ASP.NET Core HTTP Middleware Pipeline ('app.UseAuthentication() -> app.UseAuthorization() -> app.UseEndpoints()').\n2. MediatR Pipeline Behaviors ('IPipelineBehavior<TRequest, TResponse>').\n3. Multi-Tier Approval Workflows (e.g. Manager approves <$1,000; Director approves <$10,000; VP approves >$10,000).",
          codeSnippet: `public abstract class ExpenseApprover\n{\n    protected ExpenseApprover? NextApprover;\n    public void SetNext(ExpenseApprover next) => NextApprover = next;\n    public abstract void ProcessExpense(decimal amount, string description);\n}\n\npublic class TeamLeadApprover : ExpenseApprover\n{\n    public override void ProcessExpense(decimal amount, string description)\n    {\n        if (amount <= 500m) Console.WriteLine($"TeamLead approved {amount:C} for {description}");\n        else NextApprover?.ProcessExpense(amount, description); // Forwards up the chain!\n    }\n}`,
          keyTakeaways: [
            "Decouples senders from receivers by allowing multiple objects a chance to handle the request.",
            "Handlers can be reordered, added, or removed dynamically.",
            "Underpins all modern web request middleware and logging interceptors."
          ],
          proTip: "In MediatR, use generic pipeline behaviors ('typeof(ValidationBehavior<,>)') to automatically validate all incoming commands using FluentValidation before handlers run."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: The State Pattern vs Strategy Pattern",
          subtitle: "Polymorphic State Machines without Conditional Enum Flag Sprawls",
          content: "The State Pattern allows an object to alter its behavior when its internal state changes. The object will appear to change its class.\n\nState vs Strategy Comparison:\n- Strategy Pattern: The client chooses which strategy algorithm to use and injects it. Strategies are typically independent and do not know about each other.\n- State Pattern: State transitions are dynamic and self-governing. Individual state classes know about other state classes and trigger transitions on the context object.",
          codeSnippet: `// Polymorphic Document Publishing State Machine\npublic interface IDocumentState { void Publish(Document doc); }\n\npublic class DraftState : IDocumentState\n{\n    public void Publish(Document doc)\n    {\n        Console.WriteLine("Moved to Moderation Review.");\n        doc.ChangeState(new ModerationState());\n    }\n}\n\npublic class ModerationState : IDocumentState\n{\n    public void Publish(Document doc)\n    {\n        Console.WriteLine("Moderation approved. Document is now Published!");\n        doc.ChangeState(new PublishedState());\n    }\n}\n\npublic class PublishedState : IDocumentState\n{\n    public void Publish(Document doc) => Console.WriteLine("Document is already published. No-op.");\n}`,
          keyTakeaways: [
            "The State pattern replaces massive 'switch (status)' statements with polymorphic classes.",
            "Each state encapsulates the specific rules and transitions allowed for that state.",
            "New states can be added without modifying existing state classes (OCP)."
          ],
          proTip: "If your class has more than 3 boolean state flags ('isDraft', 'isApproved', 'isPendingReview'), refactor it to the State Pattern."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The Observer Pattern & Reactive Programming",
          subtitle: "Publish-Subscribe Event Dissemination and Eliminating Memory Leaks",
          content: "The Observer Pattern defines a one-to-many dependency between objects so that when one object changes state, all its dependents are notified and updated automatically.\n\nObserver in Modern .NET:\n1. C# Events & Delegates: Language-level support ('event EventHandler<T>').\n2. Reactive Extensions (Rx.NET): 'IObservable<T>' and 'IObserver<T>' for asynchronous, push-based data streams.\n3. In-Memory Pub/Sub: Using MediatR 'INotification' and 'INotificationHandler<T>' for domain event broadcast.",
          codeSnippet: `// Modern C# Reactive Observer Pattern\npublic class SensorData(double temperature, double humidity)\n{\n    public double Temperature => temperature;\n    public double Humidity => humidity;\n}\n\npublic class WeatherStation : IObservable<SensorData>\n{\n    private readonly List<IObserver<SensorData>> _observers = [];\n\n    public IDisposable Subscribe(IObserver<SensorData> observer)\n    {\n        if (!_observers.Contains(observer)) _observers.Add(observer);\n        return new Unsubscriber(_observers, observer); // Safe unsubscription!\n    }\n\n    public void BroadcastReading(double temp, double hum)\n    {\n        var data = new SensorData(temp, hum);\n        foreach (var obs in _observers) obs.OnNext(data);\n    }\n\n    private class Unsubscriber(List<IObserver<SensorData>> observers, IObserver<SensorData> observer) : IDisposable\n    {\n        public void Dispose() => observers.Remove(observer);\n    }\n}`,
          keyTakeaways: [
            "Observer enables loose coupling between state publishers and subscribers.",
            "Returning an 'IDisposable' unsubscription token prevents subscriber memory leaks.",
            "Underpins modern UI data binding, SignalR real-time sockets, and event-driven architectures."
          ],
          proTip: "Always ensure subscribers can unsubscribe cleanly using 'IDisposable' to prevent memory leak retention bugs."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Behavioral Pattern Selection Matrix",
          subtitle: "Choosing the Exact Behavioral Pattern for Every Architectural Scenario",
          content: "Selecting the correct behavioral design pattern prevents over-engineering and aligns code with business intent:\n\nPattern Selection Guide:\n1. Need to swap algorithms at runtime? -> Strategy Pattern.\n2. Object behavior changes drastically based on lifecycle stage? -> State Pattern.\n3. Need to encapsulate requests, log history, or support undo/redo? -> Command Pattern.\n4. Need to pass a request through a pipeline of validators/handlers? -> Chain of Responsibility.\n5. Need one object to notify 20 unknown listeners when state changes? -> Observer Pattern.\n6. Need to traverse a complex tree structure without exposing its internals? -> Iterator / Visitor Pattern.",
          codeSnippet: `// SUMMARY SELECTION CHEAT SHEET:
// - Swappable Sorting/Pricing Algorithm -> Strategy
// - ATM / Workflow State -> State Pattern
// - User Button Click / CQRS Command -> Command Pattern
// - HTTP Middleware / MediatR Pipeline -> Chain of Responsibility
// - Stock Ticker / UI Notifications -> Observer Pattern`,
          keyTakeaways: [
            "Match patterns to specific architectural forces, never apply patterns for novelty.",
            "Behavioral patterns govern communication, responsibility, and control flow.",
            "Combine patterns (e.g. Command + Chain of Responsibility + Observer) for enterprise CQRS architectures."
          ],
          proTip: "Never force a pattern where a simple LINQ expression or 5-line method will suffice. Patterns solve genuine architectural friction."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary objective of Behavioral Design Patterns?", options: ["To allocate memory buffers", "To govern communication, interaction algorithms, and assignment of responsibilities between objects", "To format CSS styles", "To create new classes"], correctAnswer: 1 },
          { id: "q2", question: "How does the Command Pattern encapsulate requests?", options: ["It turns requests into first-class standalone objects containing all parameters and execution logic, enabling queuing, logging, and undo/redo", "It deletes the request", "It sends requests as unencrypted HTTP GETs", "It makes requests static"], correctAnswer: 0 },
          { id: "q3", question: "What popular .NET library implements the Command Pattern and Mediator Pattern for CQRS architectures?", options: ["MediatR", "Dapper", "Newtonsoft.Json", "Serilog"], correctAnswer: 0 },
          { id: "q4", question: "What is the key architectural difference between the Strategy and State patterns?", options: ["Strategies are chosen by the client and do not manage lifecycle transitions; States represent dynamic internal lifecycle stages and govern transitions between each other", "State is deprecated", "Strategy only works with databases", "There is no difference"], correctAnswer: 0 },
          { id: "q5", question: "What design pattern powers the ASP.NET Core HTTP middleware pipeline ('app.Use(...)')?", options: ["Chain of Responsibility Pattern", "Singleton Pattern", "Flyweight Pattern", "Abstract Factory Pattern"], correctAnswer: 0 },
          { id: "q6", question: "What pattern defines a one-to-many relationship where a subject notifies multiple observers automatically upon state change?", options: ["Observer Pattern", "Adapter Pattern", "Builder Pattern", "Prototype Pattern"], correctAnswer: 0 },
          { id: "q7", question: "What built-in .NET interfaces support push-based reactive Observer streams?", options: ["IObservable<T> and IObserver<T>", "IComparable and IComparer", "IEnumerable and IEnumerator", "ICloneable and IDisposable"], correctAnswer: 0 },
          { id: "q8", question: "How do you implement Undo/Redo capabilities in an application using the Command Pattern?", options: ["Maintain a history stack of executed Command objects with 'Execute()' and 'Unexecute()' methods", "Reboot the computer", "Recompile the source code", "Delete the database"], correctAnswer: 0 },
          { id: "q9", question: "What code smell is eliminated by refactoring to the State Pattern?", options: ["Massive nested switch statements and dozens of boolean state flags checking object status", "Using interfaces", "Writing asynchronous code", "Having too many unit tests"], correctAnswer: 0 },
          { id: "q10", question: "How does MediatR pipeline behavior ('IPipelineBehavior') achieve the Open/Closed Principle?", options: ["By allowing developers to intercept and add validation, caching, and logging to all commands without modifying existing command handlers", "By making all handlers internal", "By removing interfaces", "By using XML"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "17. Modern Enterprise Patterns: Repository, Unit of Work & CQRS",
      detail: "Master modern enterprise architectures and domain persistence: The Repository Pattern (mediating between domain and data mapping layers), Unit of Work (coordinating transactional consistency across multiple repositories), The Specification Pattern (composable business rules and LINQ predicates), and CQRS (Command Query Responsibility Segregation).",
      tags: ["Enterprise Patterns", "Repository Pattern", "Unit of Work", "Specification Pattern", "CQRS", "Clean Architecture"],
      key: ["Repository Pattern with EF Core / Dapper", "Unit of Work Transaction Boundaries", "Specification Pattern (Ardalis.Specification)", "CQRS Read/Write Models"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Multi-Tenant Enterprise SaaS with EF Core & Dapper CQRS",
          "Building a high-throughput multi-tenant enterprise billing platform: Write operations (Placing Orders, Charging Cards) flow through an Entity Framework Core Unit of Work that guarantees ACID transactional commits across 4 repository tables. Read operations (High-speed customer dashboards, analytics) bypass EF Core change tracking entirely and query SQL read replicas directly using Dapper micro-ORM for sub-millisecond CQRS query execution.",
          "Analogy: Unit of Work = A shopping cart checkout at a supermarket. You don't pay the cashier and print a receipt individually for the milk, then swipe your card again for the bread, then swipe again for the eggs. The cashier rings up all items together, and you execute a single atomic payment transaction (Unit of Work Commit) for the entire cart at once.",
          "// Enterprise Patterns in Modern C#\n// 1. Generic Specification Pattern for Composable Business Rules\npublic interface ISpecification<T>\n{\n    Expression<Func<T, bool>> Criteria { get; }\n    List<Expression<Func<T, object>>> Includes { get; }\n}\n\npublic abstract class BaseSpecification<T> : ISpecification<T>\n{\n    public Expression<Func<T, bool>> Criteria { get; protected set; } = _ => true;\n    public List<Expression<Func<T, object>>> Includes { get; } = [];\n}\n\n// Specific Business Specification (Reusable & Testable!)\npublic class ActiveOrdersByCustomerSpec : BaseSpecification<Order>\n{\n    public ActiveOrdersByCustomerSpec(Guid customerId)\n    {\n        Criteria = o => o.CustomerId == customerId && o.Status != OrderStatus.Cancelled;\n        Includes.Add(o => o.Items);\n    }\n}\n\n// 2. Unit of Work Coordinating Transactional Consistency\npublic interface IUnitOfWork : IDisposable\n{\n    IOrderRepository Orders { get; }\n    ICustomerRepository Customers { get; }\n    Task<int> CommitAsync(CancellationToken ct = default);\n}\n\npublic class EfUnitOfWork(AppDbContext dbContext) : IUnitOfWork\n{\n    public IOrderRepository Orders { get; } = new EfOrderRepository(dbContext);\n    public ICustomerRepository Customers { get; } = new EfCustomerRepository(dbContext);\n\n    public async Task<int> CommitAsync(CancellationToken ct = default)\n    {\n        // Single Atomic ACID Transaction!\n        return await dbContext.SaveChangesAsync(ct);\n    }\n    public void Dispose() => dbContext.Dispose();\n}",
          "Pro tip: In Entity Framework Core, 'DbContext' is already an implementation of both the Repository and Unit of Work patterns. Adding an additional generic 'IRepository<T>' on top is often redundant unless you are isolating domain logic from EF Core or testing with in-memory doubles."),
        DC("Repository & Unit of Work in .NET Architecture", "https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/infrastructure-persistence-layer-design", "Microsoft"),
        YT("Clean Architecture & CQRS with MediatR", "https://www.youtube.com/watch?v=t7XQUvknkBg", "Milan Jovanović"),
        RD("Ardalis.Specification Pattern Library", "https://github.com/ardalis/Specification", "Ardalis GitHub")
      ],
      prac: [
        EX("Implement Specification Pattern in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Hands-on coding"),
        CH("Build Clean Architecture Solution with CQRS in C#", "https://github.com/jasontaylordev/CleanArchitecture", "Jason Taylor GitHub", "Architecture template")
      ],
      cert: [
        CP("Clean Architecture in .NET Core", "https://www.pluralsight.com/courses/clean-architecture-patterns-practices-principles", "Pluralsight", "Industry recognized architecture cert"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Repository Pattern",
          subtitle: "Decoupling Domain Logic from Database ORMs and Infrastructure",
          content: "The Repository Pattern mediates between the domain and data mapping layers, acting like an in-memory collection of domain objects.\n\nBenefits of the Repository Pattern:\n1. Persistence Ignorance: Domain entities and business logic remain completely unaware of SQL, MongoDB, or connection strings.\n2. Centralized Query Logic: Prevents duplicating complex LINQ '.Where()' and '.Include()' queries across 30 API controllers.\n3. Seamless Unit Testing: You can mock 'IOrderRepository' in automated tests without running a real SQL database.",
          codeSnippet: `public interface IOrderRepository\n{\n    Task<Order?> GetByIdAsync(Guid id, CancellationToken ct = default);\n    Task<IReadOnlyList<Order>> GetActiveOrdersAsync(Guid customerId, CancellationToken ct = default);\n    Task AddAsync(Order order, CancellationToken ct = default);\n    void Remove(Order order);\n}\n\npublic class SqlOrderRepository(AppDbContext dbContext) : IOrderRepository\n{\n    public async Task<Order?> GetByIdAsync(Guid id, CancellationToken ct = default)\n        => await dbContext.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.Id == id, ct);\n\n    public async Task AddAsync(Order order, CancellationToken ct = default)\n        => await dbContext.Orders.AddAsync(order, ct);\n\n    public void Remove(Order order) => dbContext.Orders.Remove(order);\n}`,
          keyTakeaways: [
            "Repositories provide collection-like access to domain entities.",
            "Isolates business logic from Entity Framework Core, Dapper, or MongoDb drivers.",
            "Significantly improves automated testability."
          ],
          proTip: "Avoid generic 'IRepository<T>' with 'IQueryable<T>' return types. Returning 'IQueryable' leaks database querying concepts to callers and defeats the purpose of the repository."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Unit of Work Pattern",
          subtitle: "Maintaining Transactional Integrity across Multiple Repositories",
          content: "The Unit of Work Pattern maintains a list of objects affected by a business transaction and coordinates the writing out of changes and the resolution of concurrency problems.\n\nWhy Unit of Work is Essential:\n- In a business transaction, you might modify an 'Order', update an 'InventoryStock', and debit a 'CustomerWallet'.\n- If saving the Wallet fails, the Order and Inventory must be rolled back atomically.\n- Unit of Work groups all operations into a single ACID database transaction ('SaveChangesAsync()').",
          codeSnippet: `public class CheckoutCoordinator(IUnitOfWork uow)\n{\n    public async Task ProcessOrderAsync(Order order, Customer customer, InventoryItem item)\n    {\n        order.MarkAsPaid();\n        customer.DeductCredits(order.TotalAmount);\n        item.DecrementStock(order.Quantity);\n\n        uow.Orders.Add(order);\n        uow.Customers.Update(customer);\n        uow.Inventory.Update(item);\n\n        // ATOMIC COMMIT: All 3 updates succeed together or none do!\n        await uow.CommitAsync();\n    }\n}`,
          keyTakeaways: [
            "Unit of Work guarantees atomic ACID transactions across multiple repositories.",
            "Prevents partial data corruption when multi-step workflows encounter errors.",
            "EF Core's 'DbContext' natively embodies the Unit of Work pattern."
          ],
          proTip: "Call 'uow.CommitAsync()' exactly ONCE at the very end of a business transaction handler."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: The Specification Pattern",
          subtitle: "Encapsulating Composable Domain Rules and Query Criteria",
          content: "The Specification Pattern encapsulates a business query or validation rule into a reusable, composable class.\n\nWhy Specification is Superior to Ad-Hoc LINQ:\n- Encapsulation: Instead of scattering '.Where(o => o.Status == 1 && o.Total > 100 && o.CreatedAt >= ...)' in 10 controllers, encapsulate it inside 'HighValueActiveOrdersSpec'.\n- Composability: Specifications can be combined with boolean operators ('specA.And(specB)', 'specA.Or(specB)', 'specA.Not()').\n- Dual Use: Can be evaluated against in-memory objects for validation OR translated to SQL expressions by EF Core.",
          codeSnippet: `public class HighValueCustomerSpec : BaseSpecification<Customer>\n{\n    public HighValueCustomerSpec(decimal minimumLifetimeSpend)\n    {\n        Criteria = c => c.Orders.Sum(o => o.TotalAmount) >= minimumLifetimeSpend && c.IsActive;\n    }\n}\n\n// Usage with Repository:\nvar spec = new HighValueCustomerSpec(10000m);\nvar vipCustomers = await customerRepo.ListAsync(spec);`,
          keyTakeaways: [
            "Specification pattern encapsulates query predicates into reusable domain classes.",
            "Eliminates duplicate, fragile LINQ expressions scattered across application layers.",
            "Can be composed dynamically using AND/OR/NOT logic."
          ],
          proTip: "Use Steve Smith's popular 'Ardalis.Specification' NuGet package for a battle-tested, high-performance EF Core specification engine."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: CQRS (Command Query Responsibility Segregation)",
          subtitle: "Splitting Read and Write Models for Infinite Scalability",
          content: "Introduced by Greg Young and Bertrand Meyer, CQRS states that an application should use separate object models for updating information (Commands) and reading information (Queries).\n\nWhy CQRS Outperforms Traditional CRUD:\n1. Optimized Read Performance: Query models do not need complex change tracking or deep domain invariants. They execute raw, high-speed Dapper SQL queries returning flat DTOs.\n2. Resilient Write Consistency: Write models (Aggregates) focus 100% on enforcing domain invariants and business rules.\n3. Independent Scaling: High-traffic systems can scale read replicas independently from write masters.",
          codeSnippet: `// 1. COMMAND (Write Model — Rich Domain Entity with Invariants via EF Core)
public record PlaceOrderCommand(Guid CustomerId, List<OrderItemDto> Items) : IRequest<Guid>;

// 2. QUERY (Read Model — Flat DTO queried via Dapper for Max Speed)
public record GetOrderSummaryQuery(Guid OrderId) : IRequest<OrderSummaryDto>;

public class GetOrderSummaryQueryHandler(IDbConnection db) : IRequestHandler<GetOrderSummaryQuery, OrderSummaryDto>\n{\n    public async Task<OrderSummaryDto> Handle(GetOrderSummaryQuery query, CancellationToken ct)\n    {\n        // Ultra-fast flat SQL query bypassing all ORM overhead!\n        const string sql = "SELECT Id, TotalAmount, Status, CreatedAt FROM Orders WHERE Id = @OrderId";\n        return await db.QuerySingleAsync<OrderSummaryDto>(sql, new { query.OrderId });\n    }\n}`,
          keyTakeaways: [
            "Commands mutate state and enforce domain invariants.",
            "Queries read state and return flat, optimized DTOs with zero side effects.",
            "Enables using fast micro-ORMs (Dapper) for reads and rich DDD ORMs (EF Core) for writes."
          ],
          proTip: "You do not need Event Sourcing or Kafka to use CQRS. Simple CQRS with MediatR inside a single ASP.NET Core project provides immense architectural clarity."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Clean Architecture & The Dependency Rule",
          subtitle: "The Onion Architecture: Domain Core at the Center of the Universe",
          content: "Clean Architecture (and Onion/Hexagonal Architecture) organizes an enterprise application into concentric layers:\n\nLayers of Clean Architecture:\n1. Domain (Center): Entities, Value Objects, Domain Events, Enums. Zero external dependencies!\n2. Application: Use Cases, CQRS Command/Query Handlers, Interfaces, Specifications.\n3. Infrastructure (Outer): EF Core DbContext, Dapper, S3 client, SendGrid email, Stripe billing.\n4. Presentation (Outer): ASP.NET Core API Controllers, Minimal APIs, Blazor/React UI.\n\nTHE GOLDEN DEPENDENCY RULE: Source code dependencies MUST point strictly INWARD. The Domain layer never references Infrastructure or ASP.NET Core!",
          codeSnippet: `/*
CLEAN ARCHITECTURE DEPENDENCY HIERARCHY:

[ Presentation Layer (API) ] --------+
                                      |
                                      v
[ Infrastructure Layer (DB/Cloud) ] -> [ Application Layer (Use Cases) ]
                                                        |
                                                        v
                                          [ Domain Layer (Entities/Rules) ] (Zero Dependencies!)
*/`,
          keyTakeaways: [
            "Domain layer sits at the center with zero third-party dependencies.",
            "All dependencies point strictly inward toward the Domain Core.",
            "Infrastructure and UI frameworks are interchangeable plugin details."
          ],
          proTip: "Enforce Clean Architecture boundaries in your CI/CD build pipeline using 'NetArchTest.Rules' to automatically fail unit tests if Domain ever references Infrastructure."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary purpose of the Repository Pattern?", options: ["To mediate between the domain and data mapping layers, providing collection-like access to domain entities and decoupling business logic from ORMs", "To replace SQL databases with Excel files", "To format HTML pages", "To restart web servers"], correctAnswer: 0 },
          { id: "q2", question: "What does the Unit of Work Pattern coordinate?", options: ["Multiple threads on a CPU", "Transactional consistency and atomic commits across multiple repository modifications within a single business transaction", "CSS layout grids", "Unit test runners"], correctAnswer: 1 },
          { id: "q3", question: "What is the Specification Pattern used for in enterprise .NET applications?", options: ["To encapsulate reusable, composable business query criteria and domain validation rules into strongly-typed classes", "To write product specifications for marketing", "To generate API documentation", "To configure Docker containers"], correctAnswer: 0 },
          { id: "q4", question: "What does CQRS stand for?", options: ["Command Query Responsibility Segregation", "Centralized Query Reliability Standard", "Continuous Quality Review System", "Common Queue Routing Service"], correctAnswer: 0 },
          { id: "q5", question: "In CQRS, what is the key distinction between a Command and a Query?", options: ["A Command changes state and returns nothing or an ID; a Query retrieves data with zero side effects and does not modify state", "Commands are written in C++; Queries in SQL", "Commands are only for administrators", "There is no difference"], correctAnswer: 0 },
          { id: "q6", question: "What is the Golden Dependency Rule in Clean Architecture?", options: ["Source code dependencies must point strictly inward toward the Domain Core; the Domain Core must never depend on Infrastructure or UI layers", "All classes must depend on SQL Server", "Dependencies must point outward toward the browser", "Every class must depend on Microsoft.AspNetCore"], correctAnswer: 0 },
          { id: "q7", question: "Why is returning 'IQueryable<T>' from a repository interface often considered an anti-pattern?", options: ["It leaks database querying and ORM concepts into higher-level business services, defeating the repository abstraction", "IQueryable is too slow", "IQueryable cannot run on 64-bit Windows", "IQueryable crashes LINQ"], correctAnswer: 0 },
          { id: "q8", question: "What lightweight micro-ORM is frequently used in CQRS read pipelines for sub-millisecond query performance?", options: ["Dapper", "NHibernate", "ADO.NET Raw DataSets", "SQLite Studio"], correctAnswer: 0 },
          { id: "q9", question: "In Entity Framework Core, what built-in class already embodies both the Repository and Unit of Work patterns?", options: ["DbContext", "DbSet", "DbConnection", "ModelBuilder"], correctAnswer: 0 },
          { id: "q10", question: "What .NET testing library can automatically verify that your project architectural layer boundaries (e.g. Domain not referencing Infrastructure) are strictly preserved?", options: ["NetArchTest", "xUnit", "Moq", "FluentAssertions"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
