import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, SB, EX, CH, CF, CP } from "./oopsHelpers";

export const OOPS_PHASE_3: Phase = {
  label: "Phase 3 — SOLID Principles, Clean Architecture & Object-Oriented Refactoring",
  subs: [
    {
      title: "9. Single Responsibility Principle (SRP) & Actor Cohesion",
      detail: "Master the first principle of SOLID: Defining SRP through Actor-based change drivers ('A class should have one, and only one, reason to change'), Smells of SRP violation (God classes, Shotgun surgery, Divergent change), Extract Class & Extract Method refactorings, and Vertical Slice Architecture.",
      tags: ["SOLID", "SRP", "Single Responsibility", "Cohesion", "Refactoring", "Clean Architecture", "Divergent Change"],
      key: ["Actor-Based SRP Definition", "Shotgun Surgery vs Divergent Change", "Extract Class Refactoring", "Micro-Responsibilities"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Order Checkout, Invoicing & Fraud Detection Refactoring",
          "Refactoring an enterprise e-commerce checkout engine: A legacy 'OrderProcessor' had 1,500 lines handling discount calculations, credit card authorization, PDF receipt generation, and SQL queries. When the accounting team requested tax format changes, the payment gateway code broke. Refactoring into dedicated SRP classes (TaxCalculator, PaymentRouter, InvoicePdfGenerator, OrderRepository) allowed 4 teams to deploy independently without merge conflicts.",
          "Analogy: SRP is like a specialized surgical operating room. The lead surgeon does not also sterilize the scalpel, administer anesthesia, handle hospital billing, and clean the floors. Each professional has exactly one distinct responsibility and answers to one distinct operational stakeholder.",
          "// Violating vs Respecting SRP\n// VIOLATION: Class has 4 reasons to change (Accounting, Security, Storage, Email)\npublic class BadOrderService\n{\n    public void Process(Order order)\n    {\n        decimal tax = order.Total * 0.18m; // Reason 1: Tax laws change!\n        var pdf = GenerateReceiptPdf(order); // Reason 2: Marketing changes PDF template!\n        File.WriteAllBytes($\"/receipts/{order.Id}.pdf\", pdf); // Reason 3: Disk to S3 migration!\n        new SmtpClient().Send(new MailMessage()); // Reason 4: SMTP to SendGrid migration!\n    }\n    private byte[] GenerateReceiptPdf(Order o) => [];\n}\n\n// RESPECTING SRP: Decomposed into single-responsibility collaborators\npublic interface ITaxCalculator { decimal CalculateTax(Order order); }\npublic interface IInvoiceGenerator { byte[] Generate(Order order); }\npublic interface IDocumentStorage { Task SaveAsync(string path, byte[] data); }\npublic interface INotifier { Task SendAsync(string recipient, byte[] attachment); }\n\npublic class OrderProcessor(ITaxCalculator tax, IInvoiceGenerator invoice, IDocumentStorage storage, INotifier notifier)\n{\n    public async Task ProcessAsync(Order order)\n    {\n        order.ApplyTax(tax.CalculateTax(order));\n        byte[] pdf = invoice.Generate(order);\n        await storage.SaveAsync($\"receipts/{order.Id}.pdf\", pdf);\n        await notifier.SendAsync(order.CustomerEmail, pdf);\n    }\n}",
          "Pro tip: A useful heuristic for identifying SRP violations: Describe what the class does in one sentence. If your sentence contains the words 'AND', 'OR', 'ALSO', or 'AS WELL AS', the class is violating SRP and should be split."),
        DC("SOLID Principles Overview — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles#single-responsibility", "Microsoft"),
        YT("Single Responsibility Principle in C# — Tim Corey", "https://www.youtube.com/watch?v=5RwhyZnVRS8", "IAmTimCorey"),
        RD("SRP Deep Dive — Uncle Bob (Robert C. Martin)", "https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html", "Clean Coder")
      ],
      prac: [
        EX("Refactor Monolithic God Class in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Refactoring exercise"),
        CH("Exercism C# — Clean Refactoring Track", "https://exercism.org/tracks/csharp", "Exercism.org", "Hands-on katas")
      ],
      cert: [
        CP("Clean Architecture & SOLID in C#", "https://www.pluralsight.com/courses/principles-oo-design", "Pluralsight", "Industry standard course"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The True Definition of SRP",
          subtitle: "Why 'Reason to Change' Means Answering to a Specific Human Stakeholder (Actor)",
          content: "Robert C. Martin ('Uncle Bob') formally defined the Single Responsibility Principle:\n'A module should be responsible to one, and only one, actor.'\n\nWho is an 'Actor'?\n- An Actor is a single user, stakeholder, or department that requests changes to a business process.\n- Example:\n  • The CFO's team requests changes to Salary Calculations.\n  • The COO's team requests changes to Timesheet Audits.\n  • The DBA's team requests changes to Database Schema Persistence.\n\nIf all three functions live in a single 'Employee' class, a change requested by the CFO risks breaking the timesheet logic used by the COO!",
          codeSnippet: `// BEFORE: Violates Actor SRP (Couples CFO, COO, and DBA logic)
public class BadEmployee
{
    public decimal CalculatePay() => 0;   // CFO Actor
    public void ReportHours() { }         // COO Actor
    public void SaveToDatabase() { }      // DBA Actor
}

// AFTER: Separated by Actor Responsibilities
public class PayCalculator { public decimal Calculate(EmployeeData emp) => 0; } // CFO
public class HourReporter { public void Report(EmployeeData emp) { } }          // COO
public class EmployeeRepository { public void Save(EmployeeData emp) { } }      // DBA`,
          keyTakeaways: [
            "SRP is about people and change: classes should answer to exactly one business stakeholder.",
            "Combining logic from different stakeholders creates unintended regression bugs.",
            "Keep core data structures separate from actor-specific calculation algorithms."
          ],
          proTip: "Ask yourself: 'If the tax law changes, who asks for the update?' 'If the email provider changes, who asks?' If different departments ask, separate the classes."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Code Smells: Divergent Change vs Shotgun Surgery",
          subtitle: "Diagnosing Architectural Friction and Inverted Coupling",
          content: "Two opposing architectural code smells indicate severe SRP and cohesion problems:\n\n1. Divergent Change:\n   • Occurs when ONE class is constantly modified for many DIFFERENT reasons.\n   • E.g. Editing 'OrderService' when database queries change, when emails change, AND when discount logic changes.\n   • Solution: Extract Class refactoring.\n\n2. Shotgun Surgery:\n   • Occurs when ONE business change requires making dozens of small edits across 20 DIFFERENT classes.\n   • E.g. Adding a new database field requires touching 15 repositories, 10 DTOs, and 5 validators.\n   • Solution: Move features together into a cohesive vertical slice or module.",
          codeSnippet: `// DIVERGENT CHANGE SMELL:
// OrderService is modified every sprint for completely unrelated Jira tickets.
// Ticket 101 (Payment API update) -> Edits OrderService
// Ticket 102 (PDF formatting) -> Edits OrderService
// Ticket 103 (Caching policy) -> Edits OrderService

// FIX: Split OrderService into PaymentProcessor, PdfInvoiceBuilder, and OrderCacheDecorator`,
          keyTakeaways: [
            "Divergent Change = One class altered for multiple reasons (Violates SRP).",
            "Shotgun Surgery = One reason to change scattered across many classes (Low Cohesion).",
            "Refactor to align software boundaries with business domain boundaries."
          ],
          proTip: "Review your Git commit history. If one single file appears in almost every pull request, it is suffering from Divergent Change and should be decomposed."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Refactoring Patterns: Extract Class & Extract Method",
          subtitle: "Systematic Step-by-Step Monolith Decomposition",
          content: "Decomposing a large class into SRP-compliant components follows a proven refactoring recipe:\n\nRefactoring Steps:\n1. Identify Field Subsets: Find fields in the class that are only used by a specific group of private helper methods.\n2. Create New Target Class: Move those fields and helper methods into a new focused class.\n3. Instantiate and Delegate: In the original class, instantiate the new class (or inject it via constructor) and delegate the call.\n4. Extract Interface: If polymorphism or mocking is needed, extract an interface from the new class.",
          codeSnippet: `// Step 1 & 2: Extracted dedicated Email Notification Component
public class OrderEmailNotifier(ISmtpClient smtp) : IOrderNotifier
{
    public async Task SendReceiptAsync(Order order)
    {
        var message = new MailMessage("orders@company.com", order.CustomerEmail)
        {
            Subject = $"Order {order.Id} Receipt",
            Body = $"Thank you for your order of {order.TotalAmount:C}"
        };
        await smtp.SendAsync(message);
    }
}`,
          keyTakeaways: [
            "Refactor incrementally: extract methods first, then extract classes, then inject dependencies.",
            "Ensure automated unit tests pass after each discrete refactoring step.",
            "Preserve public API contracts while reorganizing internal private mechanics."
          ],
          proTip: "Use modern IDE refactoring shortcuts (Ctrl+R, Ctrl+M for Extract Method and Ctrl+R, Ctrl+I for Extract Interface) in Visual Studio / JetBrains Rider."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Micro-Responsibilities in Modern .NET (CQRS & Vertical Slices)",
          subtitle: "From 5,000-Line Services to Focused Command & Query Handlers",
          content: "Modern .NET architectures have evolved beyond monolithic 'Service' layers into focused, single-purpose handlers using CQRS (Command Query Responsibility Segregation) and MediatR:\n\nKey Concepts:\n- Instead of an 'IUserService' with 25 methods, create 25 dedicated Command/Query Handlers.\n- E.g. 'RegisterUserCommandHandler', 'ChangePasswordCommandHandler', 'GetUserProfileQueryHandler'.\n- Each handler has exactly ONE method ('HandleAsync') with ONE clear reason to change.",
          codeSnippet: `// Focused CQRS Command Handler (Pure SRP!)
public record RegisterUserCommand(string Email, string Password, string FullName);

public class RegisterUserCommandHandler(IUserRepository repo, IPasswordHasher hasher, INotifier notifier)
{
    public async Task<Guid> HandleAsync(RegisterUserCommand command, CancellationToken ct = default)
    {
        string hash = hasher.Hash(command.Password);
        var user = new User(Guid.NewGuid(), command.Email, hash, command.FullName);
        
        await repo.AddAsync(user, ct);
        await notifier.SendWelcomeEmailAsync(user.Email, ct);
        
        return user.Id;
    }
}`,
          keyTakeaways: [
            "Vertical Slice Handlers enforce SRP at the architectural level.",
            "Each handler contains only the dependencies required for its specific business action.",
            "Eliminates constructor parameter bloat where a service takes 12 dependencies."
          ],
          proTip: "If your service constructor takes more than 4-5 injected dependencies, it is a strong signal that the class has too many responsibilities and should be broken into CQRS handlers."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Balancing SRP against Over-Engineering",
          subtitle: "Avoiding the Trap of Nano-Classes and Paralyzing Granularity",
          content: "While SRP is critical, taking it to extreme absurdity leads to 'Nano-Class' antipatterns where every single line of code is wrapped in its own separate class and interface.\n\nPragmatic SRP Guidelines:\n- Group things that change together for the SAME business reason.\n- Separate things that change at DIFFERENT times for DIFFERENT business reasons.\n- Don't split a class just because it has 50 lines of code; split it when its responsibilities collide across stakeholder boundaries.",
          codeSnippet: `// PRAGMATIC SRP: Keep tightly cohesive calculation helpers together
public class PricingEngine
{
    // Cohesive calculation logic that all answers to the Sales/Pricing Team
    public decimal CalculateBasePrice(Product p, int qty) => p.Price * qty;
    public decimal ApplyBulkDiscount(decimal total, int qty) => qty > 10 ? total * 0.9m : total;
    public decimal ApplyCoupon(decimal total, string? couponCode) => couponCode == "SAVE10" ? total - 10 : total;
}`,
          keyTakeaways: [
            "SRP does not mean 'one method per class'; it means 'one reason to change'.",
            "Keep cohesive domain functions that serve the same stakeholder together.",
            "Balance modularity against unnecessary architectural indirection."
          ],
          proTip: "Start simple. Put related code in one class until it grows or multiple stakeholders begin competing for changes, then refactor."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the formal definition of the Single Responsibility Principle (SRP)?", options: ["A class should have only one method", "A module or class should be responsible to one, and only one, actor (one reason to change)", "A class should never be inherited", "A class must have fewer than 100 lines of code"], correctAnswer: 1 },
          { id: "q2", question: "What is the 'Divergent Change' code smell?", options: ["When one class is constantly modified for many different, unrelated reasons by different stakeholders", "When code compiles too fast", "When tests fail randomly", "When variables have short names"], correctAnswer: 0 },
          { id: "q3", question: "What is the 'Shotgun Surgery' code smell?", options: ["When a single business requirement change forces dozens of small edits across many separate classes", "A fast debugging technique", "Deleting classes at runtime", "Using pointers in C#"], correctAnswer: 0 },
          { id: "q4", question: "What word in a one-sentence description of a class often flags an SRP violation?", options: ["'The'", "'AND' or 'AS WELL AS' (e.g. calculates taxes AND sends emails)", "'Is'", "'Class'"], correctAnswer: 1 },
          { id: "q5", question: "How does Vertical Slice Architecture / CQRS reinforce SRP in ASP.NET Core?", options: ["It replaces databases with text files", "It breaks large monolithic service classes into dedicated, single-purpose Command and Query handlers", "It disables routing", "It makes all controllers static"], correctAnswer: 1 },
          { id: "q6", question: "If a class constructor accepts 12 injected dependencies, what is this typically a symptom of?", options: ["High performance", "An SRP violation where the class is orchestrating too many unrelated responsibilities", "A bug in the DI container", "Good modularity"], correctAnswer: 1 },
          { id: "q7", question: "Why is combining tax calculation logic and PDF generation logic in an 'OrderService' class dangerous?", options: ["PDFs are slow", "Changes to the marketing PDF template risk introducing bugs or downtime into the critical tax and checkout calculation path", "C# does not support PDFs", "It prevents using interfaces"], correctAnswer: 1 },
          { id: "q8", question: "What refactoring technique moves a cohesive group of fields and methods into a brand new class?", options: ["Extract Class", "Inline Method", "Delete Class", "Rename Variable"], correctAnswer: 0 },
          { id: "q9", question: "Does SRP mean every class in your application should have only one single method?", options: ["Yes, absolutely", "No, a class can have multiple methods as long as they all serve the same cohesive responsibility and single stakeholder", "Only for abstract classes", "Only in .NET Framework"], correctAnswer: 1 },
          { id: "q10", question: "Who is an 'Actor' in the context of SRP?", options: ["A movie star", "A stakeholder, department, or user role that acts as the source of change requests for a business capability", "A thread in the CLR", "A database trigger"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "10. Open/Closed Principle (OCP) & Extensible Architecture",
      detail: "Master the second principle of SOLID: 'Software entities should be open for extension, but closed for modification', Eliminating nested switch/if-else type branching with polymorphism, Strategy pattern, Template Method pattern, and Plugin / Middleware architectures.",
      tags: ["SOLID", "OCP", "Open Closed", "Extensibility", "Strategy Pattern", "Polymorphism", "Plugin Architecture"],
      key: ["Open for Extension, Closed for Modification", "Eliminating Brittle Switch Statements", "Strategy Pattern vs Switch", "Plugin Architectures"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Payment Gateways & Dynamic Discount Engine at Netflix or Amazon",
          "Building an extensible discount and payment engine: Hardcoding 'if (paymentType == \"Stripe\") ... else if (paymentType == \"PayPal\") ...' forces developers to modify and redeploy existing tested billing code whenever ApplePay or Crypto is added. Implementing OCP using a Strategy map allows engineers to drop in new payment providers simply by adding a new class file with zero edits to core billing logic.",
          "Analogy: OCP is like a smartphone with a USB-C port or app store. When you want to add thermal camera capabilities to your phone, you don't crack open the phone casing, solder new chips onto the motherboard, and rewrite the BIOS. You simply plug in an external USB-C thermal camera accessory or install a plugin app. The phone's core hardware is closed for modification, but open for extension via standard interfaces.",
          "// Violating vs Respecting the Open/Closed Principle (OCP)\n// VIOLATION: Must modify existing code and redeploy every time a new payment method is added!\npublic class BadPaymentProcessor\n{\n    public void Process(string method, decimal amount)\n    {\n        if (method == \"CreditCard\") { /* Charge Card */ }\n        else if (method == \"PayPal\") { /* Charge PayPal */ }\n        else if (method == \"Crypto\") { /* Charge Crypto */ } // Modified existing file!\n    }\n}\n\n// RESPECTING OCP: Open for extension via Polymorphic Strategy Map\npublic interface IPaymentStrategy\n{\n    string ProviderCode { get; }\n    Task<PaymentResult> ChargeAsync(decimal amount, PaymentContext context);\n}\n\npublic class StripeStrategy : IPaymentStrategy\n{\n    public string ProviderCode => \"Stripe\";\n    public async Task<PaymentResult> ChargeAsync(decimal amount, PaymentContext context) => await Task.FromResult(PaymentResult.Success());\n}\n\npublic class PayPalStrategy : IPaymentStrategy\n{\n    public string ProviderCode => \"PayPal\";\n    public async Task<PaymentResult> ChargeAsync(decimal amount, PaymentContext context) => await Task.FromResult(PaymentResult.Success());\n}\n\n// Core Engine is 100% CLOSED for modification, yet dynamically OPEN for unlimited extensions!\npublic class PaymentEngine(IEnumerable<IPaymentStrategy> strategies)\n{\n    private readonly Dictionary<string, IPaymentStrategy> _lookup = strategies.ToDictionary(s => s.ProviderCode, StringComparer.OrdinalIgnoreCase);\n\n    public async Task<PaymentResult> ExecutePaymentAsync(string provider, decimal amount, PaymentContext context)\n    {\n        if (!_lookup.TryGetValue(provider, out var strategy))\n            throw new NotSupportedException($\"Payment provider '{provider}' is not supported.\");\n\n        return await strategy.ChargeAsync(amount, context);\n    }\n}",
          "Pro tip: In .NET Dependency Injection, you can register multiple implementations of 'IPaymentStrategy' ('services.AddScoped<IPaymentStrategy, StripeStrategy>(); services.AddScoped<IPaymentStrategy, PayPalStrategy>();') and inject 'IEnumerable<IPaymentStrategy>' directly into the consumer!"),
        DC("Architectural Principles: Open/Closed — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles#open-closed", "Microsoft"),
        YT("Open/Closed Principle in C# — Tim Corey", "https://www.youtube.com/watch?v=VFlk43bcxCc", "IAmTimCorey"),
        RD("OCP Design & Strategy Pattern — Refactoring Guru", "https://refactoring.guru/design-patterns/strategy", "Refactoring Guru")
      ],
      prac: [
        EX("Implement an OCP Discount Engine in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Hands-on coding"),
        CH("Refactor Switch Hierarchy to Strategy Pattern", "https://refactoring.guru/replace-conditional-with-polymorphism", "Refactoring.Guru", "Refactoring kata")
      ],
      cert: [
        CP("Design Patterns & SOLID in C#", "https://www.udemy.com/course/design-patterns-csharp-dotnet/", "Udemy", "Comprehensive design patterns"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Philosophy of OCP",
          subtitle: "Extending Software Capabilities by Adding New Code, Never by Editing Tested Code",
          content: "Bertrand Meyer first defined the Open/Closed Principle in 1988:\n'Software entities (classes, modules, functions) should be open for extension, but closed for modification.'\n\nWhy OCP is Paramount for Enterprise Reliability:\n1. Zero Regression Risk: If you never modify an existing, battle-tested production class to add a new feature, you cannot introduce bugs into existing features.\n2. Independent Deployability: New plugins and strategies can be compiled into separate DLL assemblies and loaded dynamically.\n3. Scalable Teams: Multiple teams can add new capabilities in parallel without facing painful Git merge collisions in shared coordinator files.",
          codeSnippet: `// CLOSED FOR MODIFICATION: Core Report Generator never changes
public interface IReportFormatter { string Format(ReportData data); }

public class ReportGenerator(IReportFormatter formatter)
{
    public string Generate(ReportData data)
    {
        // Core orchestration is fixed and stable!
        return formatter.Format(data);
    }
}

// OPEN FOR EXTENSION: Add new formats simply by writing new classes!
public class JsonReportFormatter : IReportFormatter { public string Format(ReportData d) => JsonSerializer.Serialize(d); }
public class CsvReportFormatter : IReportFormatter { public string Format(ReportData d) => $"{d.Id},{d.Title}"; }
public class XmlReportFormatter : IReportFormatter { public string Format(ReportData d) => $"<report><id>{d.Id}</id></report>"; }`,
          keyTakeaways: [
            "Open for Extension: You can change what the module does in response to new business requirements.",
            "Closed for Modification: The source code of the foundational module remains untouched and stable.",
            "Achieved through Abstraction, Interfaces, and Polymorphism."
          ],
          proTip: "When you receive a new feature request, challenge yourself: 'Can I implement this entire feature by creating NEW files and registering them in DI without editing ANY existing domain files?'"
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Replacing Brittle Conditionals with Polymorphism",
          subtitle: "Eradicating Switch Statements and If-Else Ladders",
          content: "Martin Fowler's classic refactoring 'Replace Conditional with Polymorphism' is the primary mechanism for transforming legacy code into OCP-compliant designs.\n\nCode Smell Checklist:\n- A switch statement or if-else ladder that checks an enum or type string (e.g. 'switch (order.Type)').\n- The same switch statement is duplicated across 5 different files.\n- Every time a new enum value is added, you must remember to find and update all 5 switch statements.",
          codeSnippet: `// BEFORE: Violates OCP (Every new membership tier requires editing this method)
public decimal CalculateDiscount(Customer customer, decimal subtotal)
{
    return customer.Tier switch
    {
        CustomerTier.Standard => 0m,
        CustomerTier.Silver => subtotal * 0.05m,
        CustomerTier.Gold => subtotal * 0.10m,
        CustomerTier.Platinum => subtotal * 0.20m, // Added later!
        _ => 0m
    };
}

// AFTER: Polymorphic Strategy Pattern (OCP Compliant)
public interface IDiscountPolicy { decimal Apply(decimal subtotal); }
public class GoldDiscountPolicy : IDiscountPolicy { public decimal Apply(decimal s) => s * 0.10m; }
public class PlatinumDiscountPolicy : IDiscountPolicy { public decimal Apply(decimal s) => s * 0.20m; }`,
          keyTakeaways: [
            "Duplicated switch statements checking types indicate a missing polymorphic abstraction.",
            "Replace conditionals with polymorphic strategy objects.",
            "Adding a new type requires adding a single new class rather than hunting down switch statements."
          ],
          proTip: "Use the C# 8+ Dictionary pattern with 'IEnumerable<TStrategy>' for clean OCP dispatch without large switch blocks."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: The Strategy Pattern as an OCP Enabler",
          subtitle: "Encapsulating Swappable Family of Algorithms",
          content: "The Strategy Pattern defines a family of algorithms, encapsulates each one inside a separate class, and makes them interchangeable at runtime.\n\nStrategy Mechanics in Modern .NET:\n1. Strategy Interface: Declares the common operation across all algorithms ('IShippingCostStrategy').\n2. Concrete Strategies: Individual implementations ('FedExStrategy', 'DhlStrategy', 'UpsStrategy').\n3. Context: The consumer class that holds a reference to a strategy interface and delegates work to it.",
          codeSnippet: `public interface IShippingCalculator
{
    bool CanHandle(ShippingAddress destination);
    decimal Calculate(Package package);
}

public class ShippingRateService(IEnumerable<IShippingCalculator> calculators)
{
    public decimal GetBestRate(Package package, ShippingAddress address)
    {
        var calculator = calculators.FirstOrDefault(c => c.CanHandle(address))
            ?? throw new NotSupportedException("No shipping provider available for this region.");

        return calculator.Calculate(package);
    }
}`,
          keyTakeaways: [
            "The Strategy pattern encapsulates interchangeable business algorithms.",
            "Allows the consuming class to remain completely closed for modification.",
            "New strategies are discovered and injected automatically via DI."
          ],
          proTip: "Include a 'bool CanHandle(TContext context)' method on strategy interfaces to allow the coordinator to select the appropriate strategy dynamically without inspecting concrete types."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Middleware Pipelines & Extensible Interceptors",
          subtitle: "ASP.NET Core HTTP Pipeline and MediatR Pipeline Behaviors",
          content: "The pinnacle of real-world OCP architecture is the Middleware / Interceptor Pipeline pattern (as seen in ASP.NET Core and MediatR).\n\nHow Middleware Achieves OCP:\n- The core web server does not know about authentication, CORS, rate limiting, compression, or error handling.\n- Each feature is written as an independent middleware component ('UseAuthentication()', 'UseRateLimiter()').\n- Developers extend the server's capabilities infinitely by chaining middleware components without modifying the web server kernel!",
          codeSnippet: `// Custom OCP Middleware in ASP.NET Core
public class PerformanceLoggingMiddleware(RequestDelegate next, ILogger<PerformanceLoggingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        var sw = Stopwatch.StartNew();
        await next(context); // Passes request to next middleware in chain!
        sw.Stop();

        if (sw.ElapsedMilliseconds > 500)
        {
            logger.LogWarning("Slow request detected: {Path} took {Ms}ms", context.Request.Path, sw.ElapsedMilliseconds);
        }
    }
}`,
          keyTakeaways: [
            "Middleware pipelines allow non-intrusive extension of request/response workflows.",
            "Cross-cutting concerns (logging, security, caching) are plugged in without modifying business endpoints.",
            "Executes as an onion-style Chain of Responsibility."
          ],
          proTip: "Use MediatR 'IPipelineBehavior<TRequest, TResponse>' to add validation and caching to your application command handlers in a purely OCP-compliant manner."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Architectural Boundaries: When NOT to Apply OCP",
          subtitle: "Pragmatic Engineering: Avoiding Premature Abstraction and Speculative Generality",
          content: "Like all principles, OCP must be applied judiciously:\n\nWhen NOT to force OCP:\n1. Known Stable Fixed Sets: A standard week has 7 days; a chess board has 6 piece types. Writing an abstract factory plugin system for chess pieces is over-engineering.\n2. Speculative Generality: Don't create an extensible plugin architecture for features you 'might need in 3 years'.\n3. The Rule of Three: Write it simply the first time. If a second variant appears, consider refactoring. If a third variant appears, extract the OCP polymorphic strategy.",
          codeSnippet: `// PREMATURE OVER-ENGINEERING (Speculative Generality):
// Creating 15 interfaces and factory loaders for a simple status enum that will never change!

// PRAGMATIC APPROACH: Start simple, refactor to OCP when extension points actually emerge.
public enum OrderStatus { Pending, Paid, Shipped, Cancelled }`,
          keyTakeaways: [
            "Do not introduce complex plugin abstractions for concepts that will never change.",
            "Apply the Rule of Three before introducing polymorphic strategy frameworks.",
            "Focus OCP on core business variation points (e.g. payment providers, tax rules, export formats)."
          ],
          proTip: "Design for change where change is likely and frequent; design for simplicity everywhere else."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the core statement of the Open/Closed Principle (OCP)?", options: ["Software entities should be open for extension, but closed for modification", "All classes should be open source", "Methods must be closed after execution", "Files must be closed after reading"], correctAnswer: 0 },
          { id: "q2", question: "How does OCP reduce regression bugs in enterprise software?", options: ["It eliminates the need for unit testing", "New features are added by writing brand new classes rather than modifying existing, tested production code", "It prevents exceptions from being thrown", "It optimizes database indexes"], correctAnswer: 1 },
          { id: "q3", question: "What design pattern is most commonly used to replace large if-else or switch ladders with OCP-compliant code?", options: ["Strategy Pattern", "Singleton Pattern", "Memento Pattern", "Flyweight Pattern"], correctAnswer: 0 },
          { id: "q4", question: "What code smell often indicates a violation of the Open/Closed Principle?", options: ["Duplicated switch statements that must be updated every time a new type is introduced", "Short variable names", "Using async/await", "Having interfaces"], correctAnswer: 0 },
          { id: "q5", question: "How does ASP.NET Core middleware implement the Open/Closed Principle?", options: ["By making all endpoints static", "By allowing developers to chain independent request-handling components (auth, caching, logging) without modifying the web server kernel", "By using XML configuration", "By disabling HTTP headers"], correctAnswer: 1 },
          { id: "q6", question: "What does 'Closed for Modification' mean in OCP?", options: ["The class cannot be compiled", "The existing source code of a stable, tested module should not be altered when adding new features", "The class is marked private", "The file is locked on disk"], correctAnswer: 1 },
          { id: "q7", question: "What does 'Open for Extension' mean in OCP?", options: ["The class must be public", "The behavior of the module can be extended or customized to satisfy new business requirements", "The class must have public fields", "The project must be open source"], correctAnswer: 1 },
          { id: "q8", question: "What is the 'Rule of Three' in software refactoring?", options: ["Every class must have 3 methods", "Refactor to an abstraction when you see the third duplication or variation, avoiding premature over-engineering", "Write 3 unit tests per bug", "Use 3-tier architecture only"], correctAnswer: 1 },
          { id: "q9", question: "How can C# Dependency Injection automatically provide all registered strategies to a coordinator class?", options: ["By injecting 'IEnumerable<TStrategy>' into the constructor", "By using reflection at runtime", "By creating static classes", "By using global variables"], correctAnswer: 0 },
          { id: "q10", question: "What is the danger of applying OCP prematurely to stable concepts that never change?", options: ["Code runs 10x slower", "Speculative Generality and unnecessary architectural indirection that complicates reading and debugging", "Memory leaks", "Compiler errors"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "11. Liskov Substitution Principle (LSP) & Contract Substitutability",
      detail: "Master the third principle of SOLID: Barbara Liskov's formal Behavioral Subtyping theorem, 'Subtypes must be substitutable for their base types without altering program correctness', Classic LSP violations (Square inherits from Rectangle, ReadOnlyCollection throwing NotImplementedException), Design by Contract (Preconditions, Postconditions, Invariants), and Covariance/Contravariance.",
      tags: ["SOLID", "LSP", "Liskov Substitution", "Subtyping", "Design by Contract", "Preconditions & Postconditions", "Covariance"],
      key: ["Liskov Formal Definition", "Rectangle-Square Dilemma", "Design by Contract (DbC)", "Strengthening Preconditions Smells"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Payment Gateways, Read-Only Collections & Banking Accounts",
          "Preventing catastrophic production runtime crashes: A developer creates a 'SavingsAccount' inheriting from 'BankAccount', but overrides 'Withdraw()' to throw 'NotSupportedException' or fail when balance drops below $500. A generic payroll routine processes an array of BankAccounts, assumes Withdraw() always works as contracted, and crashes mid-payroll! Designing for LSP guarantees that any subtype can seamlessly substitute for its parent without breaking consumer expectations.",
          "Analogy: If it looks like a duck and quacks like a duck, but needs batteries to operate, you have the wrong abstraction! A battery-powered robotic toy duck cannot substitute for a biological duck in an ecosystem simulation that expects biological feeding and breathing behaviors.",
          "// Violating vs Respecting the Liskov Substitution Principle (LSP)\n// VIOLATION: Classic Square-Rectangle Paradox (Mutates parent behavioral assumptions!)\npublic class Rectangle\n{\n    public virtual int Width { get; set; }\n    public virtual int Height { get; set; }\n    public int Area => Width * Height;\n}\n\npublic class Square : Rectangle\n{\n    public override int Width\n    {\n        set { base.Width = value; base.Height = value; } // Violates caller expectations!\n    }\n    public override int Height\n    {\n        set { base.Width = value; base.Height = value; }\n    }\n}\n\n// Caller assumes setting Width does NOT modify Height:\npublic static void TestArea(Rectangle r)\n{\n    r.Width = 5;\n    r.Height = 10;\n    // For a genuine Rectangle, Area should be 50.\n    // But if a Square is passed, Area is 100! LSP is broken!\n    Debug.Assert(r.Area == 50, $\"LSP Violated! Expected 50, got {r.Area}\");\n}\n\n// RESPECTING LSP: Model via separate immutable Shape abstractions\npublic interface IShape { int CalculateArea(); }\npublic readonly record struct ValidRectangle(int Width, int Height) : IShape { public int CalculateArea() => Width * Height; }\npublic readonly record struct ValidSquare(int Side) : IShape { public int CalculateArea() => Side * Side; }",
          "Pro tip: If an overridden method in a derived class throws 'NotImplementedException' or 'NotSupportedException' for a method defined on its base class or interface, you have a direct, catastrophic violation of LSP."),
        DC("Liskov Substitution Principle — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles#liskov-substitution", "Microsoft"),
        YT("Liskov Substitution Principle Explained — Tim Corey", "https://www.youtube.com/watch?v=-3UXq2krhyw", "IAmTimCorey"),
        RD("LSP & Behavioral Subtyping — Barbara Liskov", "https://en.wikipedia.org/wiki/Liskov_substitution_principle", "Wikipedia")
      ],
      prac: [
        EX("Test Rectangle vs Square LSP in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Interactive coding"),
        CH("Identify and Refactor LSP Violations in C#", "https://refactoring.guru/design-patterns", "Refactoring.Guru", "Design lab")
      ],
      cert: [
        CP("Principles of OO Design in C#", "https://www.pluralsight.com/courses/principles-oo-design", "Pluralsight", "SOLID certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Barbara Liskov's Formal Subtyping Principle",
          subtitle: "Behavioral Compatibility over Mere Syntax Inheritance",
          content: "Formulated by Turing Award winner Barbara Liskov in 1987:\n'If for each object o1 of type S there is an object o2 of type T such that for all programs P defined in terms of T, the behavior of P is unchanged when o1 is substituted for o2, then S is a subtype of T.'\n\nPlain English Meaning:\n- Derived classes must honor the implicit and explicit behavioral contracts of their base types.\n- A consumer holding a reference to a base class should never need to know which specific derived class it is interacting with.\n- The program must remain fully correct regardless of which subtype is provided at runtime.",
          codeSnippet: `// LSP in Action: Consumer works correctly with ANY IFileReader implementation
public interface IFileReader { Task<string> ReadAllTextAsync(string path); }

public class LocalFileReader : IFileReader { public async Task<string> ReadAllTextAsync(string p) => await File.ReadAllTextAsync(p); }
public class S3FileReader : IFileReader { public async Task<string> ReadAllTextAsync(string p) => await DownloadFromS3Async(p); }

public class ConfigLoader(IFileReader reader)
{
    public async Task<AppConfig> LoadAsync(string path)
    {
        // Fully substitutable! Never crashes based on concrete reader type!
        string json = await reader.ReadAllTextAsync(path);
        return JsonSerializer.Deserialize<AppConfig>(json)!;
    }
}`,
          keyTakeaways: [
            "LSP is about behavioral compatibility, not just matching method signatures.",
            "Consumers must be able to treat all derived instances identically without special type checks.",
            "Subtypes must fulfill all promises made by base contracts."
          ],
          proTip: "If you find yourself writing 'if (baseObj is SpecificSubclass) { ... }' in consumer code, your subclass is violating LSP."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Classic Square-Rectangle Paradox",
          subtitle: "Why Mathematical Geometry Taxonomies Break in Object-Oriented State Systems",
          content: "In mathematics, a Square is undeniably a Rectangle. However, in mutable object-oriented programming, making 'Square' inherit from 'Rectangle' breaks software correctness.\n\nWhy the Paradox Occurs:\n- In a Rectangle, Width and Height are independent variables. A caller setting Width to 5 expects Height to remain unchanged.\n- In a Square, setting Width forces Height to change as well (to maintain squareness).\n- When a function designed for Rectangle receives a Square, its assumptions about independent dimensions are violated, corrupting calculations!",
          codeSnippet: `// The Invariant Mismatch:
// Rectangle Invariant: Setting Width DOES NOT alter Height.
// Square Invariant: Width MUST ALWAYS equal Height.

// These two invariants are fundamentally contradictory in a mutable class hierarchy!
// SOLUTION: Do not use inheritance. Treat them as distinct value objects or immutable shapes.`,
          keyTakeaways: [
            "Mathematical 'IS-A' relationships do not always translate to mutable object inheritance.",
            "Subclasses must not violate base class behavioral invariants.",
            "Use immutable records or separate interfaces to model geometric shapes."
          ],
          proTip: "Ask yourself: 'Do the invariants of the derived class contradict any invariants of the base class?' If yes, inheritance is the wrong tool."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Design by Contract: Preconditions & Postconditions",
          subtitle: "The Three Contract Rules that Govern Subtype Substitutability",
          content: "Bertrand Meyer's Design by Contract (DbC) establishes three strict mathematical rules for LSP compliance:\n\n1. Preconditions cannot be strengthened in a subtype:\n   • If a base method accepts any positive number (x > 0), a derived method cannot demand x > 100.\n2. Postconditions cannot be weakened in a subtype:\n   • If a base method promises to return a non-null, sorted list, a derived method cannot return null or an unsorted list.\n3. Invariants of the supertype must be preserved in a subtype:\n   • All core state guarantees of the base class must remain true in all derived classes.",
          codeSnippet: `public class BaseAccount
{
    // Precondition: Accepts any positive amount
    // Postcondition: Returns true and decreases balance, or returns false
    public virtual bool Withdraw(decimal amount)
    {
        if (amount <= 0) return false;
        // Process withdrawal...
        return true;
    }
}

public class BrokenAccount : BaseAccount
{
    // VIOLATION: Strengthens Precondition (Demands amount >= 500) and Throws Exception!
    public override bool Withdraw(decimal amount)
    {
        if (amount < 500) throw new InvalidOperationException("Minimum withdrawal is $500!"); // LSP VIOLATION!
        return base.Withdraw(amount);
    }
}`,
          keyTakeaways: [
            "Preconditions cannot be strengthened in derived classes.",
            "Postconditions cannot be weakened in derived classes.",
            "Never introduce new unexpected exceptions in overridden methods."
          ],
          proTip: "If a base class method returns a default fallback on error, a derived class override should not throw fatal exceptions for that same condition."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The 'NotImplementedException' Smell",
          subtitle: "When Interface Inheritance Lies to Consuming Code",
          content: "The most blatant and prevalent LSP violation in enterprise .NET codebases is throwing 'NotImplementedException' or 'NotSupportedException' in an overridden or implemented method.\n\nWhy this is a Fatal Architecture Flaw:\n- An interface is an unshakeable contract. When a class implements 'ICollection<T>', it promises: 'You can call Add(), Clear(), and Remove() on me.'\n- If a 'ReadOnlyCollection' throws 'NotSupportedException' when 'Add()' is called, the contract is broken and consumers crash at runtime!\n- Solution: Segregate the interface into 'IReadOnlyCollection<T>' and 'ICollection<T>'.",
          codeSnippet: `// BLATANT LSP VIOLATION:
public class ReadOnlyUserList : IList<User>
{
    public void Add(User item) => throw new NotSupportedException(); // Violates LSP!
    public bool Remove(User item) => throw new NotSupportedException(); // Violates LSP!
    // ...
}

// LSP COMPLIANT: Use modern segregated interfaces (.NET 4.5+ / Core)
public class SafeUserList : IReadOnlyList<User>
{
    private readonly List<User> _users = [];
    public int Count => _users.Count;
    public User this[int index] => _users[index];
    public IEnumerator<User> GetEnumerator() => _users.GetEnumerator();
    IEnumerator IEnumerable.GetEnumerator() => GetEnumerator();
}`,
          keyTakeaways: [
            "Throwing NotImplementedException in an override is an immediate LSP violation.",
            "Fix it by splitting fat interfaces into smaller, segregated role contracts (ISP).",
            "Use .NET's built-in 'IReadOnlyList<T>' and 'IReadOnlyCollection<T>'."
          ],
          proTip: "If you find yourself implementing an interface method with 'throw new NotImplementedException();', stop immediately. The interface is too large for that class."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Covariance and Contravariance in C#",
          subtitle: "Type-Safe Subtype Variance in Generic Interfaces and Delegates",
          content: "C# supports variance annotations ('out' for covariance, 'in' for contravariance) on generic interfaces to preserve type safety in polymorphic operations:\n\n1. Covariance ('out T'): Enables you to use a more derived type than originally specified. (Output positions / Return values only).\n   • E.g. 'IEnumerable<Dog>' can be assigned to 'IEnumerable<Animal>'.\n2. Contravariance ('in T'): Enables you to use a less derived (more general) type. (Input positions / Parameters only).\n   • E.g. 'IComparer<Animal>' can be assigned to 'IComparer<Dog>'.",
          codeSnippet: `public class Animal { }
public class Dog : Animal { }

// Covariant Interface ('out' = Output only)
public interface IProducer<out T>
{
    T Produce(); // Valid in return position
}

// Usage:
IProducer<Dog> dogProducer = new DogKennel();
IProducer<Animal> animalProducer = dogProducer; // Legal thanks to covariance!

// Contravariant Interface ('in' = Input only)
public interface IConsumer<in T>
{
    void Consume(T item); // Valid in parameter position
}

IConsumer<Animal> animalConsumer = new AnimalFeeder();
IConsumer<Dog> dogConsumer = animalConsumer; // Legal thanks to contravariance!`,
          keyTakeaways: [
            "Covariance ('out') allows assigning a derived generic type to a base generic interface.",
            "Contravariance ('in') allows assigning a base generic type to a derived generic interface.",
            "Enforces compile-time type safety for polymorphic generic collections and delegates."
          ],
          proTip: "Remember the mnemonic: 'out' for outputs (returning data); 'in' for inputs (accepting method arguments)."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary requirement of the Liskov Substitution Principle (LSP)?", options: ["Subtypes must be completely substitutable for their base types without altering program correctness or violating contracts", "All classes must use multiple inheritance", "Classes must have private constructors", "Interfaces must be internal"], correctAnswer: 0 },
          { id: "q2", question: "Why does having 'Square' inherit from mutable 'Rectangle' violate LSP?", options: ["Square is slower than Rectangle", "Setting the Width on a Rectangle does not affect its Height, but Square mutates both, breaking caller invariants and expectations", "Squares cannot have area", "C# forbids geometric classes"], correctAnswer: 1 },
          { id: "q3", question: "Under Design by Contract, what is the rule regarding Preconditions in a derived subclass?", options: ["Preconditions can be strengthened", "Preconditions cannot be strengthened in a subtype (they can only remain the same or be weakened)", "Preconditions must always throw exceptions", "Preconditions are not allowed"], correctAnswer: 1 },
          { id: "q4", question: "Under Design by Contract, what is the rule regarding Postconditions in a derived subclass?", options: ["Postconditions cannot be weakened in a subtype", "Postconditions must return null", "Postconditions can be ignored", "Postconditions are only for structs"], correctAnswer: 0 },
          { id: "q5", question: "What code smell is a direct indicator of an LSP violation in an interface implementation?", options: ["Throwing 'NotImplementedException' or 'NotSupportedException' in an implemented method", "Using LINQ", "Writing unit tests", "Using async methods"], correctAnswer: 0 },
          { id: "q6", question: "If consumer code requires 'if (animal is Dog d) d.Bark()' to work properly, what principle is likely violated?", options: ["Liskov Substitution Principle (LSP)", "Single Responsibility Principle (SRP)", "Encapsulation", "Open/Closed Principle only"], correctAnswer: 0 },
          { id: "q7", question: "What keyword specifies Covariance on a generic type parameter in a C# interface?", options: ["out ('interface IProducer<out T>')", "in", "covar", "ref"], correctAnswer: 0 },
          { id: "q8", question: "What keyword specifies Contravariance on a generic type parameter in C#?", options: ["in ('interface IConsumer<in T>')", "out", "contra", "params"], correctAnswer: 0 },
          { id: "q9", question: "Which .NET interface correctly models read-only collection access without violating LSP with throwing Add() methods?", options: ["IReadOnlyList<T>", "ICollection<T>", "IList<T>", "IDictionary<K,V>"], correctAnswer: 0 },
          { id: "q10", question: "Who formulated the Liskov Substitution Principle?", options: ["Barbara Liskov", "Alan Turing", "James Gosling", "Anders Hejlsberg"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "12. Interface Segregation Principle (ISP) & Role Interfaces",
      detail: "Master the fourth principle of SOLID: 'Clients should not be forced to depend upon interfaces that they do not use', Fat & Polluted interfaces vs fine-grained Role Interfaces ('IReader', 'IWriter', 'ISnapshotable'), Interface composition, Multi-interface aggregation, and the Header Interface anti-pattern.",
      tags: ["SOLID", "ISP", "Interface Segregation", "Role Interfaces", "Fat Interfaces", "Interface Composition"],
      key: ["Clients Should Not Depend on Unused Methods", "Fat Interfaces Smell", "Role Interfaces vs Header Interfaces", "Interface Composition"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Multi-Function Printers & Cloud Microservice Clients",
          "Designing a cloud document processing infrastructure: A monolithic 'IMultiFunctionPrinter' had 25 methods (Print, Scan, Fax, Staple, Collate, Duplex, EmailScan). A simple thermal receipt printer class was forced to implement all 25 methods, throwing exceptions for Fax and Scan. Splitting into focused role interfaces (IPrinter, IScanner, IFaxMachine) allowed receipt printers to implement only IPrinter, while enterprise xerox machines implemented all three via composition.",
          "Analogy: ISP is like ordering food at a restaurant. If you just want a single espresso, the coffee shop shouldn't force you to purchase a mandatory 7-course buffet banquet bundle containing sushi, steak, soup, and dessert. You should only pay for and interact with the espresso.",
          "// Violating vs Respecting the Interface Segregation Principle (ISP)\n// VIOLATION: Fat / Polluted Interface forcing clients to implement methods they don't support!\npublic interface IBadMultiFunctionDevice\n{\n    void Print(Document doc);\n    void Scan(Document doc);\n    void Fax(Document doc);\n    void Staple(Document doc);\n}\n\n// Simple desktop printer is FORCED to implement methods it cannot physically perform!\npublic class SimpleDesktopPrinter : IBadMultiFunctionDevice\n{\n    public void Print(Document doc) => Console.WriteLine(\"Printing document...\");\n    public void Scan(Document doc) => throw new NotSupportedException(); // Polluted!\n    public void Fax(Document doc) => throw new NotSupportedException();  // Polluted!\n    public void Staple(Document doc) => throw new NotSupportedException(); // Polluted!\n}\n\n// RESPECTING ISP: Fine-Grained Role Interfaces\npublic interface IPrinter { void Print(Document doc); }\npublic interface IScanner { void Scan(Document doc); }\npublic interface IFaxMachine { void Fax(Document doc); }\n\n// Desktop printer implements ONLY what it actually supports!\npublic class GoodDesktopPrinter : IPrinter\n{\n    public void Print(Document doc) => Console.WriteLine(\"Printing document...\");\n}\n\n// Enterprise Office Machine composes multiple role interfaces!\npublic class EnterpriseOfficeHub : IPrinter, IScanner, IFaxMachine\n{\n    public void Print(Document doc) { }\n    public void Scan(Document doc) { }\n    public void Fax(Document doc) { }\n}",
          "Pro tip: Design interfaces from the perspective of the CLIENT that will call the interface, not from the perspective of the server class that implements it. Clients only want the smallest set of methods necessary for their specific job."),
        DC("Interface Segregation Principle — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles#interface-segregation", "Microsoft"),
        YT("Interface Segregation Principle in C# — Tim Corey", "https://www.youtube.com/watch?v=y1CdblZmVxk", "IAmTimCorey"),
        RD("ISP & Role Interfaces — Martin Fowler", "https://martinfowler.com/bliki/RoleInterface.html", "Martin Fowler")
      ],
      prac: [
        EX("Refactor a Fat Interface in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Hands-on coding"),
        CH("Exercism C# — Interface Segregation Exercises", "https://exercism.org/tracks/csharp", "Exercism.org", "Guided practice")
      ],
      cert: [
        CP("Principles of OO Design & ISP in C#", "https://www.pluralsight.com/courses/principles-oo-design", "Pluralsight", "SOLID certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Core Definition of ISP",
          subtitle: "Preventing Unnecessary Coupling Caused by Bloated Interfaces",
          content: "The Interface Segregation Principle states:\n'Clients should not be forced to depend upon interfaces that they do not use.'\n\nWhy Fat Interfaces Cause Architectural Damage:\n1. Unnecessary Recompilation & Redeployment: If you add a new method to a fat interface, every single implementing class in your codebase must be updated, recompiled, and re-tested, even if 95% of them will never call that new method.\n2. Polluted Mocking in Tests: Setting up unit test mocks for a 30-method interface requires massive boilerplate.\n3. Runtime Crashes: Classes forced to implement irrelevant methods often throw 'NotImplementedException', causing runtime bugs.",
          codeSnippet: `// FAT INTERFACE SMELL:
public interface IUserDataStore
{
    Task<User> GetUserAsync(Guid id);
    Task SaveUserAsync(User user);
    Task DeleteUserAsync(Guid id);
    Task PurgeEntireDatabaseAsync(); // High-risk admin method exposed to standard services!
    Task ExportAllUsersToCsvAsync(Stream stream);
}

// A simple read-only report generator is coupled to PurgeEntireDatabaseAsync()!`,
          keyTakeaways: [
            "Fat interfaces force classes to implement irrelevant methods.",
            "Changes to one part of a fat interface cause ripple effects across all consumers.",
            "Keep interfaces small, highly focused, and cohesive."
          ],
          proTip: "If an interface has more than 3-5 methods, review it carefully. It is likely a candidate for segregation into multiple smaller role interfaces."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Role Interfaces vs Header Interfaces",
          subtitle: "Designing Client-First Capabilities instead of Class-First Mirror Copies",
          content: "Two opposing paradigms govern interface design in enterprise systems:\n\n1. Header Interface (Class-First Anti-Pattern):\n   • Created by simply taking a concrete class ('OrderService') and using an automated IDE tool to extract 'IOrderService' with all 25 public methods.\n   • Tightly couples every consumer to the entire surface area of the class.\n\n2. Role Interface (Client-First Pattern):\n   • Defined by identifying what a specific client actually needs to accomplish its goal.\n   • E.g. A billing client needs 'IOrderBiller'; an inventory client needs 'IOrderStockChecker'.",
          codeSnippet: `// ROLE INTERFACES: Specific to caller intent
public interface IOrderBiller { Task ChargeOrderAsync(Guid orderId, decimal amount); }
public interface IOrderAuditor { Task RecordAuditEntryAsync(Guid orderId, string action); }

// Concrete service implements both roles
public class EnterpriseOrderService : IOrderBiller, IOrderAuditor
{
    public async Task ChargeOrderAsync(Guid orderId, decimal amount) => await Task.CompletedTask;
    public async Task RecordAuditEntryAsync(Guid orderId, string action) => await Task.CompletedTask;
}

// Billing service depends ONLY on what it needs!
public class BillingCoordinator(IOrderBiller biller)
{
    public async Task BillAsync(Guid id, decimal total) => await biller.ChargeOrderAsync(id, total);
}`,
          keyTakeaways: [
            "Role interfaces are designed from the client's perspective.",
            "Header interfaces mirror entire classes and encourage high coupling.",
            "A single class can easily implement 5-10 small role interfaces."
          ],
          proTip: "Name role interfaces after the capability or role they provide (e.g. 'IReadOnlyRepository', 'IEntityAuditor', 'IJsonExportable')."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Interface Composition & Multi-Interface Aggregation",
          subtitle: "Building Rich Interfaces by Combining Small Modular Contracts",
          content: "In C#, interfaces can inherit from multiple other interfaces, enabling clean interface composition:\n\nHow .NET Itself Uses Interface Composition:\n- 'IList<T>' inherits from 'ICollection<T>', 'IEnumerable<T>', and 'IEnumerable'.\n- 'ICollection<T>' inherits from 'IEnumerable<T>'.\n- This allows lightweight clients to accept 'IEnumerable<T>' (just for iteration), while rich collection manipulators accept 'IList<T>'.",
          codeSnippet: `// Small Focused Role Interfaces:
public interface IReader<T> { Task<T?> GetByIdAsync(Guid id); }
public interface IWriter<T> { Task SaveAsync(T entity); }
public interface IRemover<T> { Task DeleteAsync(Guid id); }

// Composed Rich Interface (for full-feature repositories):
public interface IRepository<T> : IReader<T>, IWriter<T>, IRemover<T>
{
    // Combines all three capabilities!
}

// Read-only service depends ONLY on IReader<T>!
public class CustomerQueryService(IReader<Customer> reader)
{
    public async Task<Customer?> FindCustomer(Guid id) => await reader.GetByIdAsync(id);
}`,
          keyTakeaways: [
            "Compose larger interfaces from smaller foundational role contracts.",
            "Consumers choose the exact level of capability they require.",
            "Read-only services cannot accidentally invoke write/delete methods."
          ],
          proTip: "Accept the least specific interface possible in method arguments (e.g. accept 'IEnumerable<T>' or 'IReadOnlyList<T>' instead of concrete 'List<T>')."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Interface Segregation in Cloud SDKs & Repositories",
          subtitle: "CQRS Read/Write Segregation in Microservices and Event Stores",
          content: "In modern cloud architectures, applying ISP to data access patterns is the foundation of CQRS (Command Query Responsibility Segregation):\n\nKey Segregation Benefits:\n- Query/Read operations run against high-speed read replicas or Redis caches.\n- Command/Write operations run against transactional primary databases.\n- Separating 'IReadRepository<T>' from 'IWriteRepository<T>' physically prevents queries from modifying data.",
          codeSnippet: `// Segregated CQRS Data Interfaces
public interface IProductReadRepository
{
    Task<ProductDto?> GetByIdAsync(Guid id);
    Task<IReadOnlyList<ProductDto>> SearchAsync(string searchTerm);
}

public interface IProductWriteRepository
{
    Task AddAsync(Product product);
    Task UpdateAsync(Product product);
    Task DeleteAsync(Guid id);
}

// Read-only search API controller cannot physically call .DeleteAsync()!
public class ProductSearchController(IProductReadRepository readRepo)
{
    public async Task<IActionResult> Search(string query) => Ok(await readRepo.SearchAsync(query));
}`,
          keyTakeaways: [
            "Segregating read and write interfaces enforces CQRS architectural safety.",
            "Prevents reporting and read-only endpoints from accidentally mutating state.",
            "Allows read and write pipelines to use completely different database technologies."
          ],
          proTip: "Use 'IQueryable<T>' with extreme caution in public interfaces; it leaks database ORM concepts and violates ISP. Prefer explicit async methods returning DTOs."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Refactoring Legacy Fat Interfaces",
          subtitle: "Step-by-Step Migration Without Breaking Existing Production Implementations",
          content: "Migrating an enterprise system away from a fat interface without breaking existing third-party implementers requires a phased refactoring strategy:\n\nStep-by-Step Refactoring Strategy:\n1. Create New Small Interfaces: Define 'IReadService', 'IWriteService'.\n2. Have Fat Interface Inherit New Interfaces: Make 'IFatService : IReadService, IWriteService'.\n3. Update Consumers Gradually: Change consumer constructor parameters from 'IFatService' to 'IReadService'.\n4. Deprecate the Fat Interface: Mark 'IFatService' with '[Obsolete]' and eventually remove it.",
          codeSnippet: `// STEP 1: New Segregated Interfaces
public interface IOrderReader { Task<Order> GetOrderAsync(Guid id); }
public interface IOrderWriter { Task SaveOrderAsync(Order order); }

// STEP 2: Legacy Fat Interface inherits the new ones (Non-breaking!)
[Obsolete("Use IOrderReader or IOrderWriter instead.")]
public interface ILegacyOrderService : IOrderReader, IOrderWriter
{
    // Retains backward compatibility while allowing new code to adopt small interfaces!
}`,
          keyTakeaways: [
            "Refactor fat interfaces incrementally using interface inheritance.",
            "Avoid Big-Bang rewrites that break existing production integrations.",
            "Use the '[Obsolete]' attribute to guide team members to new role interfaces."
          ],
          proTip: "Use default interface methods (C# 8+) to add new convenience helper methods to segregated interfaces without breaking existing implementers."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the core statement of the Interface Segregation Principle (ISP)?", options: ["Clients should not be forced to depend upon interfaces that they do not use", "All interfaces must be in separate files", "Every class must have an interface", "Interfaces must have at least 10 methods"], correctAnswer: 0 },
          { id: "q2", question: "What is a 'Fat Interface' (or Polluted Interface)?", options: ["An interface that requires too much memory", "An interface with too many diverse methods, forcing implementing classes to write boilerplate or throw exceptions for unused methods", "An interface with long variable names", "An interface compiled in 64-bit"], correctAnswer: 1 },
          { id: "q3", question: "What is a 'Role Interface'?", options: ["An interface for managing user permissions in a database", "A small, client-focused interface designed around a specific capability or role", "An interface with only static methods", "An interface that cannot be implemented"], correctAnswer: 1 },
          { id: "q4", question: "What is the 'Header Interface' anti-pattern?", options: ["An interface extracted to mirror every public method of a single concrete class 1:1 without considering client needs", "An interface defined in index.html", "An interface with comments at the top", "An interface used in HTTP headers"], correctAnswer: 0 },
          { id: "q5", question: "How does .NET itself demonstrate Interface Segregation with collection types?", options: ["By using only ArrayList", "By segregating collections into 'IEnumerable<T>', 'ICollection<T>', 'IList<T>', and 'IReadOnlyList<T>'", "By forbidding interfaces", "By making all collections immutable"], correctAnswer: 1 },
          { id: "q6", question: "What is a major maintenance problem caused by modifying a fat interface in an enterprise application?", options: ["It crashes the operating system", "Every single class implementing that fat interface must be modified and recompiled, even if it has no interest in the new method", "It deletes database tables", "It slows down internet speeds"], correctAnswer: 1 },
          { id: "q7", question: "Can a C# interface inherit from multiple other interfaces?", options: ["No, multiple inheritance is forbidden everywhere in C#", "Yes, interfaces can inherit from an unlimited number of other interfaces to support clean interface composition", "Only up to two interfaces", "Only in debug mode"], correctAnswer: 1 },
          { id: "q8", question: "How does applying ISP support CQRS (Command Query Responsibility Segregation)?", options: ["It merges read and write databases into one", "It separates data access into distinct read interfaces ('IReader<T>') and write interfaces ('IWriter<T>'), preventing read-only services from modifying state", "It disables SQL queries", "It generates JSON"], correctAnswer: 1 },
          { id: "q9", question: "What attribute can you apply to a legacy fat interface during refactoring to warn developers to use newer role interfaces?", options: ["[Obsolete]", "[Deprecated]", "[OldInterface]", "[DoNotUse]"], correctAnswer: 0 },
          { id: "q10", question: "What is the recommended parameter type for a method that only needs to iterate over a list of items without adding or indexing?", options: ["List<T>", "IEnumerable<T> or IReadOnlyCollection<T>", "ArrayList", "T[] array"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "13. Dependency Inversion Principle (DIP) & Inversion of Control",
      detail: "Master the fifth principle of SOLID: 'High-level modules should not depend on low-level modules; both should depend on abstractions. Abstractions should not depend on details; details should depend on abstractions', DIP vs Dependency Injection (DI) vs Inversion of Control (IoC), DI Service Lifetimes (Transient, Scoped, Singleton), Captive Dependencies, and Poor Man's DI vs DI Containers.",
      tags: ["SOLID", "DIP", "Dependency Inversion", "Dependency Injection", "IoC Containers", "Service Lifetimes", "Captive Dependencies"],
      key: ["DIP vs DI vs IoC", "Service Lifetimes (Transient/Scoped/Singleton)", "Captive Dependency Bug", "High-Level vs Low-Level Modules"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Enterprise Banking Checkout & Database Technology Migration",
          "Decoupling high-level business rules from infrastructure details: A bank's core loan approval algorithm must execute identically whether customer records reside in SQL Server, MongoDB, or an in-memory test double. Violating DIP causes the core loan calculation class to directly instantiate 'new SqlDatabaseClient()', coupling business rules to SQL drivers. Inverting the dependency via an 'ILoanRepository' contract allows the database technology to be migrated seamlessly without touching a single line of banking domain code.",
          "Analogy: DIP is like electrical wall outlets in your home. You don't solder your lamp's copper wires directly into the municipal high-voltage power grid lines behind the drywall. The electrical socket acts as a standard abstract interface. The lamp (high-level device) depends on the plug contract; the electrical grid (low-level provider) supplies power to the socket contract. You can plug in a toaster, a laptop charger, or a vacuum cleaner without rewiring your house.",
          "// Violating vs Respecting the Dependency Inversion Principle (DIP)\n// VIOLATION: High-level business class directly instantiates and depends on low-level SQL database!\npublic class BadLoanService\n{\n    private readonly SqlServerDatabase _db = new(); // DIRECT DEPENDENCY ON SQL!\n\n    public bool EvaluateLoan(Guid customerId, decimal amount)\n    {\n        var customer = _db.FetchFromSql(customerId); // Cannot unit test without real SQL Server running!\n        return customer.CreditScore > 700;\n    }\n}\n\n// RESPECTING DIP: Both depend on the abstraction (ILoanRepository)\npublic interface ILoanRepository\n{\n    Task<CustomerCreditProfile?> GetProfileAsync(Guid customerId, CancellationToken ct = default);\n}\n\n// High-level domain business service (Depends ONLY on abstraction!)\npublic class LoanEvaluationService(ILoanRepository repo)\n{\n    public async Task<bool> EvaluateLoanAsync(Guid customerId, decimal amount, CancellationToken ct = default)\n    {\n        var profile = await repo.GetProfileAsync(customerId, ct);\n        if (profile is null) return false;\n\n        return profile.CreditScore >= 700 && profile.ExistingDebt + amount <= profile.AnnualIncome * 3;\n    }\n}\n\n// Low-level infrastructure implementation (Implements abstraction in separate assembly)\npublic class SqlLoanRepository(IDbConnectionFactory connectionFactory) : ILoanRepository\n{\n    public async Task<CustomerCreditProfile?> GetProfileAsync(Guid customerId, CancellationToken ct = default)\n    {\n        // Low-level Dapper/EF Core SQL query\n        return await Task.FromResult<CustomerCreditProfile?>(null);\n    }\n}",
          "Pro tip: Beware of the 'Captive Dependency' anti-pattern in ASP.NET Core: Never inject a Scoped service (like EF Core 'DbContext') into a Singleton service. The Singleton will hold onto the Scoped instance for the entire lifetime of the application, causing thread-safety bugs, stale cache corruption, and massive memory leaks!"),
        DC("Dependency Inversion in .NET — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles#dependency-inversion", "Microsoft"),
        YT("Dependency Inversion Principle in C# — Tim Corey", "https://www.youtube.com/watch?v=NnZZMkwI6KI", "IAmTimCorey"),
        RD("Inversion of Control Containers and the Dependency Injection Pattern — Martin Fowler", "https://martinfowler.com/articles/injection.html", "Martin Fowler")
      ],
      prac: [
        EX("Configure Microsoft.Extensions.DependencyInjection in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Hands-on coding"),
        CH("Detect and Fix Captive Dependencies in ASP.NET Core", "https://github.com/dotnet/aspnetcore", "GitHub .NET", "Architecture lab")
      ],
      cert: [
        CP("Dependency Injection in .NET Core — Pluralsight", "https://www.pluralsight.com/courses/csharp-dependency-injection", "Pluralsight", "Industry recognized cert"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Dependency Inversion Principle Explained",
          subtitle: "High-Level Policy vs Low-Level Detail: Flipping the Arrow of Architecture",
          content: "The Dependency Inversion Principle (DIP) states:\n1. High-level modules should not depend on low-level modules. Both should depend on abstractions.\n2. Abstractions should not depend on details. Details (concrete implementations) should depend on abstractions.\n\nWhat is a 'High-Level' vs 'Low-Level' Module?\n- High-Level Module: Encapsulates pure business rules, policy decisions, and domain algorithms (e.g. 'PricingEngine', 'PayrollCalculator'). This is the valuable intellectual property of your business.\n- Low-Level Module: Handles mechanical plumbing, I/O operations, and infrastructure (e.g. 'SqlDataReader', 'AwsS3Uploader', 'SmtpEmailClient').\n\nIn traditional procedural architecture, high-level code directly calls low-level code. DIP flips this dependency arrow completely!",
          codeSnippet: `/*
TRADITIONAL COUPLING (Bad):
[High-Level: OrderService] ---> [Low-Level: SqlDatabaseDriver]

DEPENDENCY INVERSION (DIP Compliant):
[High-Level: OrderService] ---> [Interface: IOrderRepository] <--- [Low-Level: SqlOrderRepository]
*/

// Domain owns the interface contract!
public interface IOrderRepository { Task SaveAsync(Order order); }

// High-level service depends on domain interface:
public class OrderService(IOrderRepository repository)
{
    public async Task CompleteOrder(Order o) => await repository.SaveAsync(o);
}`,
          keyTakeaways: [
            "High-level business rules must be completely isolated from low-level infrastructure drivers.",
            "Both modules depend on shared abstract interface contracts.",
            "Enables changing databases, message brokers, and cloud providers with zero changes to business logic."
          ],
          proTip: "The interface should live in the same project/assembly as the high-level business class that consumes it, NOT in the infrastructure project."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: DIP vs Dependency Injection (DI) vs Inversion of Control (IoC)",
          subtitle: "Disentangling the Architectural Principle, the Pattern, and the Framework",
          content: "These three terms are frequently confused by software engineers:\n\n1. Dependency Inversion Principle (DIP):\n   • The high-level architectural principle / goal: 'Depend on abstractions, not details.'\n\n2. Inversion of Control (IoC):\n   • The broader design pattern where the control flow of a program is inverted. (The framework calls your code, rather than your code driving the framework — 'The Hollywood Principle: Don't call us, we'll call you').\n\n3. Dependency Injection (DI):\n   • A concrete software design pattern used to achieve DIP and IoC: An external entity passes (injects) dependencies into a class (via constructor, property, or method) rather than the class instantiating dependencies with 'new'.",
          codeSnippet: `// 1. HARDCODED DEPENDENCY (Anti-Pattern):
public class EngineOld { private FuelPump _pump = new FuelPump(); } // Violates DIP/DI

// 2. CONSTRUCTOR DEPENDENCY INJECTION (DI Pattern):
public class EngineModern(IFuelPump pump) // Injected dependency achieves DIP!
{
    public void Start() => pump.PumpFuel();
}`,
          keyTakeaways: [
            "DIP is the architectural goal; IoC is the design philosophy; DI is the implementation technique.",
            "Constructor Injection is the gold standard for providing dependencies in .NET.",
            "Eliminate the 'new' keyword for service instantiation in business classes."
          ],
          proTip: "Constructor injection makes a class's dependencies completely transparent and explicit in its public API."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Service Lifetimes in .NET: Transient, Scoped, and Singleton",
          subtitle: "Managing Object Creation and Garbage Collection across Web Requests",
          content: "The official Microsoft.Extensions.DependencyInjection container manages three fundamental object lifetimes:\n\n1. Transient ('AddTransient<TService, TImpl>()'):\n   • A brand new instance is created every single time it is requested by any class.\n   • Best for lightweight, stateless services.\n\n2. Scoped ('AddScoped<TService, TImpl>()'):\n   • A single instance is created once per HTTP Request / Scope and shared across all classes participating in that request.\n   • Best for Entity Framework 'DbContext', user identity contexts, and transaction coordinators.\n\n3. Singleton ('AddSingleton<TService, TImpl>()'):\n   • Created once on application startup and shared across all requests and all threads for the entire process lifetime.\n   • Best for thread-safe caches, configuration objects, and HttpClient instances.",
          codeSnippet: `var builder = WebApplication.CreateBuilder(args);

// 1. Transient: Created every time requested
builder.Services.AddTransient<IEmailValidator, EmailValidator>();

// 2. Scoped: Created once per HTTP Request
builder.Services.AddScoped<IOrderRepository, SqlOrderRepository>();
builder.Services.AddScoped<ApplicationDbContext>();

// 3. Singleton: Created once for entire application lifetime
builder.Services.AddSingleton<ICacheManager, RedisCacheManager>();
builder.Services.AddSingleton<ITokenGenerator, JwtTokenGenerator>();`,
          keyTakeaways: [
            "Transient: New instance per injection.",
            "Scoped: Single instance per HTTP request scope.",
            "Singleton: Single instance across the entire application process.",
            "Choose lifetimes carefully to prevent concurrency collisions and memory leaks."
          ],
          proTip: "Never use Scoped services inside Singleton services without creating an explicit 'IServiceScopeFactory' scope."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The 'Captive Dependency' Bug & Detection",
          subtitle: "The Most Dangerous DI Bug in ASP.NET Core and How to Prevent It",
          content: "A 'Captive Dependency' occurs when a service with a long lifetime captures a service with a shorter lifetime.\n\nClassic Catastrophic Example:\n- You register a Singleton service ('OrderStatsCalculator') that takes a Scoped service ('ApplicationDbContext') in its constructor.\n- Because the Singleton lives forever, it captures that single DbContext instance forever!\n- Consequence:\n  1. The DbContext is shared across 10,000 concurrent HTTP requests on different threads, causing fatal EF Core multi-threaded crashes!\n  2. The DbContext change tracker grows infinitely in memory, never garbage-collecting tracked entities (Massive Memory Leak!).",
          codeSnippet: `// CAPTIVE DEPENDENCY BUG:
public class SingletonService(ApplicationDbContext dbContext) // CAPTIVE BUG!
{
    // dbContext is scoped, but captured forever by a singleton!
}

// SAFE FIX: Inject IServiceScopeFactory into Singleton
public class SafeSingletonService(IServiceScopeFactory scopeFactory)
{
    public async Task ProcessAsync()
    {
        // Create an explicit short-lived scope when needed!
        using var scope = scopeFactory.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        await dbContext.Orders.ToListAsync();
    } // dbContext is safely disposed immediately here!
}`,
          keyTakeaways: [
            "Captive dependencies occur when Singletons hold references to Scoped or Transient objects.",
            "Causes multi-threaded database crashes and catastrophic memory leaks.",
            "Enable ASP.NET Core's built-in DI scope validation in Program.cs."
          ],
          proTip: "In ASP.NET Core, ensure 'ValidateScopes = true' and 'ValidateOnBuild = true' in 'builder.Host.UseDefaultServiceProvider()' so the app crashes on startup if a captive dependency exists!"
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Pure DI vs DI Containers & Clean Composition Roots",
          subtitle: "Structuring Composition Roots in Program.cs for Maintainable Systems",
          content: "A 'Composition Root' is the single unique location in an application where the entire dependency object graph is wired together (typically 'Program.cs' or 'Startup.cs').\n\nComposition Root Best Practices:\n1. Wire at the Entry Point: Keep DI container registration at the absolute entry boundary of your application.\n2. No Service Locator Anti-Pattern: Never pass 'IServiceProvider' directly into business classes ('provider.GetService<IFoo>()'). That is the Service Locator anti-pattern which hides dependencies and breaks testability.\n3. Pure DI: In simple console apps or micro-benchmarks, you can instantiate dependency graphs manually with 'new' in Main() ('Pure DI') without needing a heavy container library.",
          codeSnippet: `// SERVICE LOCATOR ANTI-PATTERN (AVOID!):
public class BadService(IServiceProvider provider)
{
    public void DoWork()
    {
        // Hides dependencies from the public constructor API! Hard to mock and test!
        var repo = provider.GetRequiredService<IOrderRepository>();
        repo.Save();
    }
}

// CLEAN EXPLICIT CONSTRUCTOR DI (RECOMMENDED):
public class GoodService(IOrderRepository repo)
{
    public void DoWork() => repo.Save();
}`,
          keyTakeaways: [
            "Keep all dependency configuration in the Composition Root at application entry.",
            "Avoid the Service Locator anti-pattern ('IServiceProvider.GetService').",
            "Keep constructors clean, explicit, and free of framework container references."
          ],
          proTip: "If a class needs to create instances dynamically at runtime, inject an abstract factory interface ('IOrderFactory') rather than injecting 'IServiceProvider'."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What does the Dependency Inversion Principle (DIP) state?", options: ["High-level modules should not depend on low-level modules; both should depend on abstractions. Abstractions should not depend on details", "You must invert all for loops", "Databases should control the UI", "All methods must be virtual"], correctAnswer: 0 },
          { id: "q2", question: "What is the difference between DIP, IoC, and DI?", options: ["They are identical words", "DIP is the architectural principle; IoC is the broader design pattern; DI is the concrete implementation technique of passing dependencies in", "DI is obsolete", "IoC only works in Java"], correctAnswer: 1 },
          { id: "q3", question: "In ASP.NET Core DI, what is the lifetime of a 'Scoped' service?", options: ["Created once on startup and lives forever", "Created once per HTTP Request / Scope and disposed when the request finishes", "Created every single time it is requested", "Created once per CPU core"], correctAnswer: 1 },
          { id: "q4", question: "In ASP.NET Core DI, what is the lifetime of a 'Transient' service?", options: ["A brand new instance is created every single time it is requested/injected", "Lives forever", "Lives for 1 hour", "Lives in the database"], correctAnswer: 0 },
          { id: "q5", question: "In ASP.NET Core DI, what is the lifetime of a 'Singleton' service?", options: ["Created once and shared across all requests and threads for the entire application lifetime", "Created per HTTP request", "Created every time it is injected", "Created only on weekends"], correctAnswer: 0 },
          { id: "q6", question: "What is a 'Captive Dependency' in Dependency Injection?", options: ["A service trapped in an infinite loop", "A bug where a long-lived service (e.g. Singleton) captures a shorter-lived service (e.g. Scoped DbContext), causing thread collisions and memory leaks", "A missing NuGet package", "A database lock"], correctAnswer: 1 },
          { id: "q7", question: "Why is passing 'IServiceProvider' directly into business classes considered the 'Service Locator' anti-pattern?", options: ["It crashes the CPU", "It hides the class's actual dependencies from its public constructor API and makes unit testing and mocking difficult", "It compiles too slowly", "It requires unsafe code"], correctAnswer: 1 },
          { id: "q8", question: "What is the 'Composition Root' of an application?", options: ["The root folder on the hard drive", "The single unified location at the application entry point (e.g. Program.cs) where the entire dependency graph is registered", "The master database table", "The git repository root"], correctAnswer: 1 },
          { id: "q9", question: "Why should an interface contract (e.g. 'IOrderRepository') live in the domain project rather than the infrastructure project?", options: ["To satisfy the compiler", "Because high-level domain business rules should own the contracts they require, inverting the architectural dependency", "To reduce file size", "To allow HTML rendering"], correctAnswer: 1 },
          { id: "q10", question: "How can you safely access a Scoped service (like DbContext) from inside a background Singleton service?", options: ["Make DbContext static", "Inject 'IServiceScopeFactory' into the singleton and create an explicit 'using var scope = scopeFactory.CreateScope()' block", "Pass null", "Restart the server"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
