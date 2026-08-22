import { Phase } from "../../types/roadmap";
import { AI, YT, DC, SB, EX, CH } from "./csHelpers";

export const CS_PHASE_2: Phase = {
  label: "Phase 2 — Object-Oriented Programming, Memory & Core Collections",
  subs: [
    {
      title: "7. OOP Core: Classes, Structs, Ref Structs, Records & Immutability",
      detail: "Master Object-Oriented paradigms in C#: Classes (reference types, Heap), Structs & Readonly Structs (value types, Stack), Ref Structs (stack-only), Record Classes & Record Structs (value-based equality, non-destructive mutation via 'with' expressions), and Anonymous Types.",
      tags: ["OOP", "Classes", "Structs", "Records", "Record Structs", "Immutability", "With Expressions"],
      key: ["Class vs Struct vs Record", "Value-Based Equality", "Non-Destructive Mutation (with)", "Ref Structs"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Enterprise Domain Modeling with Records and Classes",
          "Designing an e-commerce checkout domain: API request/response DTOs and integration event messages are defined as immutable Records for built-in value equality and serialization safety, while the Order Aggregate Root is an encapsulated Class enforcing transactional business invariants.",
          "Analogy: Class = A car with a VIN number (identity matters even if the paint changes). Record = A printed bank receipt (two receipts with the exact same items and dollar amounts are considered identical in value). Struct = A physical coin in your pocket.",
          "// Modern C# Records & Non-Destructive Mutation\npublic record CustomerDto(int Id, string FullName, string Email);\n\nvar original = new CustomerDto(101, \"Alex Smith\", \"alex@work.com\");\n// Non-destructive mutation creates a new record instance with updated email!\nvar updated = original with { Email = \"alex.smith@newcorp.com\" };\n\nConsole.WriteLine(original == updated); // False (Value comparison)",
          "Pro tip: Default to 'record class' or 'record struct' for all DTOs, API contracts, domain events, and messages to get value-based equality and immutability out of the box."),
        DC("Classes, Structs & Records Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/classes-structs-records", "Microsoft"),
        YT("C# Records & Record Structs Deep Dive", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Classes & Records", "https://exercism.org/tracks/csharp/concepts/classes", "Exercism", "Interactive exercises"),
        SB("Test Records & with Expressions in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Classes & Reference Type Encapsulation",
          subtitle: "State Encapsulation, Reference Semantics, and Lifetime on the Heap",
          content: "A Class in C# is a blueprint for reference type objects allocated on the managed Heap.\n\nKey Concepts of C# Classes:\n1. Reference Semantics: Variables hold pointer addresses pointing to heap-allocated object instances.\n2. Encapsulation: Restricts direct access to internal state using access modifiers (private, protected, internal, public) and exposes controlled operations through methods and properties.\n3. Identity Equality: Two distinct class instances with identical field values are NOT equal by default unless Equals() is explicitly overridden.",
          codeSnippet: `public class BankAccount
{
    private decimal _balance; // Private encapsulated state

    public string AccountNumber { get; }
    public decimal Balance => _balance;

    public BankAccount(string accountNumber, decimal initialDeposit)
    {
        AccountNumber = accountNumber;
        if (initialDeposit < 0) throw new ArgumentOutOfRangeException(nameof(initialDeposit));
        _balance = initialDeposit;
    }

    public void Deposit(decimal amount)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));
        _balance += amount;
    }
}`,
          keyTakeaways: [
            "Classes are reference types with identity-based equality by default.",
            "Encapsulation hides mutable internal fields behind public methods and validated properties.",
            "Class instances are collected by the CLR Garbage Collector when no active references remain."
          ],
          proTip: "Keep class fields private and expose them through read-only or init-only properties to prevent outside code from corrupting internal state."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Structs & Readonly Structs (Stack Performance)",
          subtitle: "Value Semantics, Zero-GC Allocation, and Memory Alignment",
          content: "Structs are user-defined value types that reside on the Stack (or embedded inline inside containing parent objects).\n\nWhen to Choose Structs:\n- Small logical values (<16 bytes in size).\n- Short-lived objects where heap GC allocation overhead must be eliminated.\n- Immutable state: Always declare structs as 'readonly struct' to prevent hidden defensive copies by the C# compiler.\n- Copy-by-Value: Modifying a struct copy never affects the original struct variable.",
          codeSnippet: `// High-Performance Immutable 2D Point
public readonly struct Vector2D(double x, double y)
{
    public double X { get; } = x;
    public double Y { get; } = y;
    public double Magnitude => Math.Sqrt(X * X + Y * Y);

    public Vector2D Add(Vector2D other) => new(X + other.X, Y + other.Y);
}

// Copy-by-Value Behavior
Vector2D v1 = new(10, 20);
Vector2D v2 = v1; // Full bitwise copy created on Stack
Console.WriteLine(v1.Magnitude == v2.Magnitude); // True`,
          keyTakeaways: [
            "Structs avoid Garbage Collection allocations by storing data directly on the Stack.",
            "Always mark structs as 'readonly struct' for compiler optimization.",
            "Avoid large structs (>16 bytes) because pass-by-value copies become expensive."
          ],
          proTip: "Pass large structs using the 'in' parameter modifier ('in MyStruct s') to pass by read-only reference without copying."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Records (Record Class & Record Struct) in C# 9/10",
          subtitle: "Value-Based Equality, Positional Syntax, and Compiler Synthesis",
          content: "Records provide concise syntax for declaring immutable, data-centric types with built-in value-based equality.\n\nKey Capabilities of Records:\n1. Value-Based Equality: Two record instances are equal (==) if their types match and all property values match.\n2. Positional Syntax: 'public record User(int Id, string Name);' automatically generates init-only properties, a constructor, and a Deconstruct method.\n3. Record Structs (C# 10): Combine value-type stack allocation with record value-equality and 'with' expressions.\n4. Formatted ToString(): Automatically outputs formatted JSON-like strings of property values.",
          codeSnippet: `// Positional Record Class (Heap allocated, Value Equality)
public record OrderItem(int ProductId, int Quantity, decimal UnitPrice);

// Positional Record Struct (Stack allocated, Value Equality)
public readonly record struct GeoLocation(double Latitude, double Longitude);

// Value-Based Equality Demonstration
var item1 = new OrderItem(42, 2, 19.99m);
var item2 = new OrderItem(42, 2, 19.99m);

Console.WriteLine(item1 == item2); // TRUE! (Compares property values, not memory pointers)
Console.WriteLine(item1);          // Outputs: OrderItem { ProductId = 42, Quantity = 2, UnitPrice = 19.99 }`,
          keyTakeaways: [
            "Records automatically synthesize Equals(), GetHashCode(), ToString(), and Deconstruct().",
            "Record Classes reside on the Heap; Record Structs reside on the Stack.",
            "Ideal for Data Transfer Objects (DTOs), event payloads, and API requests."
          ],
          proTip: "Use 'record class' or 'record struct' explicitly when working in mixed codebases to make allocation intentions clear."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Non-Destructive Mutation with 'with' Expressions",
          subtitle: "Immutability with Fluent State Clones and Updates",
          content: "Immutability prevents race conditions in multi-threaded systems. However, updating an immutable object requires creating a modified copy.\n\nHow 'with' Expressions Work:\n- The 'with' expression creates a shallow copy of an existing record and overrides specified properties.\n- Supported on Record Classes, Record Structs, and standard Structs (C# 10+).\n- Leaves the original instance completely unchanged and thread-safe.",
          codeSnippet: `public record UserSettings(string Theme, int FontSize, bool EnableNotifications);

var defaultSettings = new UserSettings("Light", 12, true);

// Create customized copy using 'with' expression
var userPreference = defaultSettings with 
{ 
    Theme = "Dark", 
    FontSize = 14 
};

Console.WriteLine(defaultSettings.Theme); // "Light" (Unchanged!)
Console.WriteLine(userPreference.Theme);  // "Dark" (Updated clone!)`,
          keyTakeaways: [
            "The 'with' expression produces a modified copy of an immutable record.",
            "Guarantees that original data structures remain immutable and thread-safe.",
            "Can update multiple properties simultaneously inside the with block."
          ],
          proTip: "Use 'with' expressions inside Redux-style or CQRS state reducer methods to produce predictable next-state snapshots."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Anonymous Types & Type Synthesis",
          subtitle: "Ad-Hoc Projections for LINQ and Read-Only Tuples",
          content: "Anonymous Types provide a convenient way to encapsulate a set of read-only properties into a single object without explicitly defining a class.\n\nCharacteristics of Anonymous Types:\n- Created using the 'new { Property = Value }' syntax.\n- Type names are generated at compile time by the Roslyn compiler.\n- Possess value-based equality: Two anonymous objects with the same properties and values are equal.\n- Primary use case: LINQ 'Select' projections.",
          codeSnippet: `var customer = new { Id = 101, Name = "Alice", City = "Seattle" };
Console.WriteLine($"Customer {customer.Name} lives in {customer.City}");

// Common LINQ Projection
var userSummaries = new List<BankAccount>()
    .Select(b => new { b.AccountNumber, IsOverdrawn = b.Balance < 0 })
    .ToList();`,
          keyTakeaways: [
            "Anonymous types generate lightweight, immutable heap objects with compiler-synthesized types.",
            "Provide automatic Equals() and GetHashCode() based on property values.",
            "Scoped to the local method/assembly; use Named Records for public API returns."
          ],
          proTip: "Use Anonymous Types for local LINQ queries and internal method projections, but use Positional Records when passing data across method boundaries."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary equality behavior difference between a standard Class and a Record in C#?", options: ["Classes compare values; Records compare memory references", "Records compare property values (value-based equality); Classes compare memory pointer references by default", "Records cannot be compared", "Classes compare hash codes only"], correctAnswer: 1 },
          { id: "q2", question: "What does the 'with' expression do when applied to a record?", options: ["Deletes the record", "Creates a cloned copy of the record with specified properties updated while leaving the original instance unmodified", "Mutates the original record in-place", "Converts the record into a struct"], correctAnswer: 1 },
          { id: "q3", question: "Why should structs generally be declared as 'readonly struct'?", options: ["To prevent compiler optimization", "To guarantee immutability and prevent the C# compiler from creating defensive copies on method calls", "To allow inheritance", "To force heap allocation"], correctAnswer: 1 },
          { id: "q4", question: "What are Record Structs introduced in C# 10?", options: ["A class that looks like a struct", "A value-type struct that possesses record features including value equality and 'with' expressions", "A struct that can never be instantiated", "A database table model"], correctAnswer: 1 },
          { id: "q5", question: "Which feature is automatically synthesized by the compiler when declaring a positional record?", options: ["Init-only properties", "Value-based Equals() and GetHashCode()", "Deconstruct() method and ToString()", "All of the above"], correctAnswer: 3 },
          { id: "q6", question: "Can a C# record class inherit from another record class?", options: ["Yes", "No", "Only if both are structs", "Only in .NET Framework 4.8"], correctAnswer: 0 },
          { id: "q7", question: "What happens when you compare two distinct record instances with identical property values using '=='?", options: ["Evaluates to false", "Evaluates to true", "Throws an InvalidOperationException", "Compares pointer memory addresses"], correctAnswer: 1 },
          { id: "q8", question: "Where are instances of Record Structs allocated when declared locally in a method?", options: ["Managed Heap", "Stack", "Large Object Heap", "Global AppDomain Cache"], correctAnswer: 1 },
          { id: "q9", question: "What are Anonymous Types primarily used for in C#?", options: ["Multi-threading locks", "Ad-hoc read-only projections in LINQ queries without creating explicit class files", "Database connection strings", "Garbage collection hooks"], correctAnswer: 1 },
          { id: "q10", question: "What modifier keyword ensures that an entire struct cannot have its state mutated after creation?", options: ["const", "sealed", "readonly", "static"], correctAnswer: 2 }
        ]
      }
    },
    {
      title: "8. C# Initializers & Construction: Object, Collection, Index, Field, Module Initializers & Primary Constructors",
      detail: "Master all C# Initializer varieties and constructor architecture: Object Initializers (Target-typed new(), nested initializers, execution order guarantees), Collection Initializers (IEnumerable contract + Add methods, custom extension Add methods), Dictionary & Index Initializers (['key'] = val indexer assignment vs { key, val } Add invocation and duplicate key handling), Field & Auto-Property Initializers (Field initialization order vs base/derived constructor sequencing), C# 12 Collection Expressions ([1, 2, 3]) with Spread Element (..) and [CollectionBuilder], Module Initializers ([ModuleInitializer] attribute in C# 9+ for assembly startup bootstrapping), Primary Constructors (C# 12 class/struct header parameters), Init-Only Setters (init), Required Members (required & [SetsRequiredMembers]), Static Constructors, and C# 13 Partial Properties.",
      tags: ["Object Initializers", "Collection Initializers", "Index Initializers", "Module Initializers", "Collection Expressions", "Primary Constructors", "Init-Only Setters", "Required Members", "Field Initializers", "C# 12", "C# 13"],
      key: ["Object & Target-Typed Initializers", "Collection & Index Initializers (['key'] = val)", "Module Initializers ([ModuleInitializer])", "C# 12 Collection Expressions & Spread (..)", "Primary Constructors & Required Members"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Enterprise DTOs, Module Bootstrapping & High-Speed Initializers",
          "Designing high-throughput microservices and serialization pipelines in .NET: 1) API requests and response DTOs use 'required' properties and 'init' accessors with Object Initializers ('new UserDto { Email = email, CreatedAt = DateTime.UtcNow }') to construct guaranteed-immutable domain models. 2) Inverted dependency lookup and telemetry hooks use C# 9 Module Initializers ('[ModuleInitializer]') to register source-generated serializers before any application entry-point code runs. 3) C# 12 Collection Expressions ('[..headerTokens, \"bearer-token\"]') eliminate heap overhead by initializing stack-allocated Spans directly.",
          "Analogy: Object Initializers are like customizing a new car on the showroom floor—the factory builds the standard chassis (constructor runs), and before you drive it out of the dealership, the staff equips your custom leather seats and GPS (initializers execute in order). Module Initializers are like turning on the power grid of the dealership building before any employees or customers arrive.",
          "// 1. Object Initializer & Target-Typed new() with 'required' and 'init'\npublic class OrderRequest\n{\n    public required string OrderId { get; init; }\n    public required decimal Amount { get; init; }\n    public List<string> Tags { get; init; } = []; // Property initializer with collection expression\n}\n\n// Caller syntax:\nOrderRequest order = new() \n{\n    OrderId = \"ORD-9021\",\n    Amount = 249.99m,\n    Tags = [\"Express\", \"International\"] // Collection expression\n};\n\n// 2. Index Initializer vs Collection Initializer on Dictionaries\nvar exchangeRates = new Dictionary<string, decimal>\n{\n    [\"USD\"] = 1.0m, // Indexer syntax: safe against duplicate keys!\n    [\"EUR\"] = 0.92m,\n    [\"GBP\"] = 0.78m\n};\n\n// 3. Module Initializer in C# 9+ (Runs automatically on assembly load!)\ninternal static class AssemblyInitializer\n{\n    [System.Runtime.CompilerServices.ModuleInitializer]\n    internal static void InitializeModule()\n    {\n        // Guaranteed to run once before any type in this assembly is accessed\n        Console.WriteLine(\"Assembly telemetry & source-generated maps initialized.\");\n    }\n}",
          "Pro tip: Always prefer Index Initializers '[\"key\"] = value' over Collection Initializers '{\"key\", value}' for dictionaries! Index initializers use the indexer setter ('dict[key] = value'), gracefully overwriting duplicates without throwing 'ArgumentException: An item with the same key has already been added'."),
        DC("C# Object and Collection Initializers Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/object-and-collection-initializers", "Microsoft Learn"),
        DC("Module Initializers Specification in C#", "https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/proposals/csharp-9.0/module-initializers", "Microsoft Learn"),
        YT("C# Initializers, Collection Expressions & Primary Constructors", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Constructors, Properties & Initializers", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test Object & Collection Initializers in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Object & Target-Typed Initializers",
          subtitle: "Object Creation Syntax, Nested Initializers, and Order of Execution",
          content: "Object Initializers allow setting accessible fields or properties of an object upon creation without explicitly defining multi-parameter constructors.\n\nHow Object Initializers Work:\n1. Execution Order: The constructor executes FIRST to initialize the base object. Immediately after, the property/field initializers execute sequentially in textual order.\n2. Target-Typed 'new()': C# 9 allows omitting the type name when the target type is known from context (e.g. 'Person p = new() { Name = \"Alice\" };').\n3. Nested Object Initializers: You can initialize nested complex objects in a single declarative tree hierarchy.\n4. Interaction with 'init' and 'required': Object initializers are the primary mechanism for populating immutable 'init' properties and satisfying compile-time 'required' constraints.",
          codeSnippet: `public class Customer\n{\n    public required string Id { get; init; }\n    public required string FullName { get; init; }\n    public Address ShippingAddress { get; init; } = new();\n}\n\npublic class Address\n{\n    public string Street { get; set; } = string.Empty;\n    public string City { get; set; } = string.Empty;\n    public string PostalCode { get; set; } = string.Empty;\n}\n\n// Declarative Nested Object Initializer\nCustomer customer = new()\n{\n    Id = "CUST-1049",\n    FullName = "Sarah Connor",\n    ShippingAddress = new()\n    {\n        Street = "404 Cyberdyne Way",\n        City = "Los Angeles",\n        PostalCode = "90001"\n    }\n};`,
          keyTakeaways: [
            "Object initializers run after the constructor has completed execution.",
            "Target-typed new() simplifies object initialization syntax when the type is inferred.",
            "Enables clean instantiation of immutable objects with 'init' and 'required' properties."
          ],
          proTip: "If an exception is thrown inside an object initializer expression, the partially constructed object is immediately abandoned for garbage collection."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Collection & Index Initializers",
          subtitle: "IEnumerable Requirements, Extension Add Methods, and Dictionary Indexers",
          content: "Collection Initializers allow populating collections at declaration time, while Index Initializers allow setting indexed collections by key.\n\n1. Collection Initializer Rules:\n- The collection type MUST implement 'System.Collections.IEnumerable'.\n- The type MUST provide an accessible 'Add' method whose signature matches the elements in the initializer.\n- Extension 'Add' Methods (C# 6+): You can write extension methods named 'Add' to enable collection initializer syntax on classes you cannot modify!\n\n2. Dictionary Index Initializers (['key'] = value):\n- C# 6 introduced index initializer syntax: 'new Dictionary<string, int> { [\"a\"] = 1, [\"b\"] = 2 }'.\n- Uses indexer assignment: Overwrites existing keys safely without throwing ArgumentException on duplicates.",
          codeSnippet: `// 1. Collection Initializer\nList<int> numbers = new() { 10, 20, 30, 40 };\n\n// 2. Dictionary Index Initializer (Preferred over legacy Add syntax!)\nvar config = new Dictionary<string, string>\n{\n    ["Host"] = "localhost",\n    ["Port"] = "5432",\n    ["Host"] = "127.0.0.1" // Overwrites gracefully without throwing duplicate key exception!\n};\n\n// 3. Custom Extension 'Add' Method for Collection Initializer\npublic static class HttpResponseExtensions\n{\n    public static void Add(this List<string> list, int statusCode, string statusMessage)\n    {\n        list.Add($"[{statusCode}] {statusMessage}");\n    }\n}\n\n// Caller uses extension Add:\nList<string> logs = new() { { 200, "OK" }, { 404, "Not Found" } };`,
          keyTakeaways: [
            "Collection initializers require IEnumerable implementation and an accessible Add() method.",
            "Extension Add() methods allow adding collection initializer syntax to any custom or third-party type.",
            "Dictionary index initializers (['key'] = val) are safer than legacy collection initializers ({key, val})."
          ],
          proTip: "Use index initializers '[\"key\"] = val' for all Dictionary and Hashtable initialization to prevent runtime duplicate key crashes."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Field & Property Initializers vs Constructor Order",
          subtitle: "Member Initialization Sequencing across Derived and Base Classes",
          content: "Understanding the exact initialization order between inline field initializers, base class constructors, and derived class constructors is crucial to avoiding null reference bugs.\n\nExact CLR Execution Sequence on Object Creation:\n1. Derived Class Field & Property Initializers execute.\n2. Base Class Field & Property Initializers execute.\n3. Base Class Constructor body executes.\n4. Derived Class Constructor body executes.\n5. Caller's Object Initializer block ({ Prop = Val }) executes.",
          codeSnippet: `public class BaseClass\n{\n    public string BaseField = "1. Base Field Initialized";\n    \n    public BaseClass()\n    {\n        Console.WriteLine("3. Base Constructor Executed");\n    }\n}\n\npublic class DerivedClass : BaseClass\n{\n    public string DerivedField = "2. Derived Field Initialized";\n    public int CustomValue { get; set; }\n    \n    public DerivedClass()\n    {\n        Console.WriteLine("4. Derived Constructor Executed");\n    }\n}\n\n// Instantiation:\nvar obj = new DerivedClass\n{\n    CustomValue = 100 // 5. Caller Object Initializer Executed\n};`,
          keyTakeaways: [
            "Field initializers execute BEFORE base and derived constructors run.",
            "Derived field initializers execute before base field initializers.",
            "Object initializers specified by the caller always execute LAST."
          ],
          proTip: "Never call virtual methods from a base constructor because derived class fields may not yet have their constructor logic executed."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Module Initializers in C# 9+ ([ModuleInitializer])",
          subtitle: "Assembly-Level Startup Bootstrapping and Zero-Overhead Pre-initialization",
          content: "C# 9 introduced Module Initializers via the '[ModuleInitializer]' attribute in 'System.Runtime.CompilerServices'.\n\nModule Initializer Invariants:\n1. The method MUST be marked 'static'.\n2. The method MUST return 'void'.\n3. The method MUST take NO parameters ('()').\n4. The method CANNOT be generic or in a generic class.\n5. Must be accessible to the containing module (internal or public).\n\nWhen Executed:\nThe CLR executes all module initializers automatically when the assembly/module is loaded into memory, guaranteed to run before any static constructor, method, or type in that module is accessed.",
          codeSnippet: `using System;\nusing System.Runtime.CompilerServices;\n\ninternal static class AppBootstrapper\n{\n    [ModuleInitializer]\n    internal static void InitModule()\n    {\n        // Executed automatically by the CLR on assembly load!\n        Console.WriteLine("Module loaded: Registering Roslyn Source Generators & AOT metadata.");\n    }\n}`,
          keyTakeaways: [
            "Module Initializers run automatically upon assembly load before any other code runs.",
            "Must be static, void, parameterless, and non-generic.",
            "Extensively used by Roslyn Source Generators, Native AOT, and logging frameworks."
          ],
          proTip: "Use Module Initializers in class libraries to register dependency injection maps and source-generated JSON serializer contexts without requiring consumers to call manual 'Init()' methods."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Primary Constructors, Required Members & Collection Expressions",
          subtitle: "Modern C# 11/12/13 Construction Paradigms",
          content: "Modern C# (versions 11 through 13) has revolutionized construction and initialization with concise, type-safe syntax:\n\n1. Primary Constructors (C# 12): Declared directly on class/struct headers ('public class Service(ILogger logger)'). In scope across the entire class body.\n2. Required Members (C# 11): The 'required' keyword forces callers to populate properties in object initializers. The '[SetsRequiredMembers]' attribute can be placed on explicit constructors that satisfy all required fields.\n3. Collection Expressions (C# 12): Unified '[elem1, elem2]' syntax with spread operator ('..') for arrays, lists, spans, and dictionaries.\n4. Partial Properties (C# 13): Expands the partial keyword to properties for Roslyn source generators.",
          codeSnippet: `// Primary Constructor + Required Members + Collection Expression\npublic class UserProfile(Guid id)\n{\n    public Guid Id { get; } = id;\n    public required string Username { get; init; }\n    public required string Email { get; init; }\n    public List<string> Roles { get; init; } = []; // Empty collection expression\n}\n\n// Caller:\nvar user = new UserProfile(Guid.NewGuid())\n{\n    Username = "octocat",\n    Email = "octocat@github.com",\n    Roles = ["Admin", "Developer"] // Collection expression with spread support\n};`,
          keyTakeaways: [
            "Primary constructors eliminate constructor assignment boilerplate in DI services.",
            "'required' modifier guarantees complete object initialization at compile time.",
            "Collection expressions ([1, 2, 3]) provide a single unified syntax across all .NET collection types."
          ],
          proTip: "Use '[SetsRequiredMembers]' on parameterized constructors if you want callers to have the option of using either a constructor or an object initializer for required properties."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the execution order between an object's constructor and its Object Initializer block ({ Prop = Val })?", options: ["Object initializers run before the constructor", "The constructor executes first, and then the object initializer properties are assigned in textual order", "They execute in parallel on separate threads", "Object initializers replace the constructor entirely"], correctAnswer: 1 },
          { id: "q2", question: "What two requirements must a custom class meet to support C# Collection Initializer syntax (e.g. new MyCollection { item1, item2 })?", options: ["Must implement IDisposable and have a public constructor", "Must implement System.Collections.IEnumerable and provide an accessible Add method", "Must be a struct and implement IComparable", "Must be decorated with [Serializable]"], correctAnswer: 1 },
          { id: "q3", question: "Why is Dictionary Index Initializer syntax (['key'] = value) safer than Collection Initializer syntax ({ 'key', value })?", options: ["Index initializers are encrypted", "Index initializers use the indexer setter and safely overwrite existing keys, whereas collection initializers call .Add() which throws ArgumentException on duplicate keys", "Index initializers run on GPU", "Collection initializers only work with integers"], correctAnswer: 1 },
          { id: "q4", question: "What are the required rules for a method decorated with the [ModuleInitializer] attribute in C# 9+?", options: ["Must be public, async, and accept string[] args", "Must be static, return void, take zero parameters, and cannot be generic", "Must be an instance method on a class implementing IModule", "Must return Task and accept CancellationToken"], correctAnswer: 1 },
          { id: "q5", question: "When does a [ModuleInitializer] method execute during application execution?", options: ["When the user logs in", "Automatically when the assembly/module is loaded by the CLR, before any type initialization or entry-point execution in that module", "Only when explicitly called via reflection", "During garbage collection"], correctAnswer: 1 },
          { id: "q6", question: "What is the exact execution order of field initializers and constructors during object instantiation?", options: ["Base constructor -> Derived constructor -> Field initializers", "Derived field initializers -> Base field initializers -> Base constructor -> Derived constructor -> Object initializer", "Object initializer -> Derived constructor -> Base constructor", "Random order determined by JIT"], correctAnswer: 1 },
          { id: "q7", question: "How does C# 6+ allow enabling Collection Initializer syntax on third-party collection types whose source code you cannot modify?", options: ["By modifying the compiled IL bytecode", "By defining an extension method named 'Add' on the target collection type", "By declaring a static constructor", "By using reflection at runtime"], correctAnswer: 1 },
          { id: "q8", question: "What does the 'required' property modifier introduced in C# 11 enforce at compile time?", options: ["That the property cannot be null", "That any caller instantiating the object MUST set the property in an object initializer or via a [SetsRequiredMembers] constructor", "That the property is encrypted in memory", "That the property cannot be modified after compilation"], correctAnswer: 1 },
          { id: "q9", question: "What does the C# 12 collection expression syntax ([1, ..middle, 5]) use the double dot (..) operator for?", options: ["Range slicing", "The spread operator to unpack/expand elements of another collection into the new collection expression", "Bitwise complement", "Integer division"], correctAnswer: 1 },
          { id: "q10", question: "What does the 'init' property accessor enforce?", options: ["The property can only be read from file", "The property can only be assigned during object construction/initialization and is immutable thereafter", "The property must be initialized to zero", "The property is thread-local"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "9. Inheritance, Polymorphism, Abstract Classes, Sealed & New Modifier",
      detail: "Master OOP relationships: Inheritance (is-a vs has-a), Polymorphism, Base and This keywords, Virtual and Override methods, Abstract classes & methods, Sealed classes & methods (performance optimizations), Method Hiding with 'new' modifier, and Object substitution principles (LSP).",
      tags: ["Inheritance", "Polymorphism", "Virtual & Override", "Abstract Classes", "Sealed", "Method Hiding", "LSP"],
      key: ["Virtual vs Override", "Abstract vs Sealed", "Method Hiding (new keyword)", "Composition over Inheritance"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Extensible Payment Processing Engine with Polymorphic Handlers",
          "Designing a global payment gateway: An abstract BasePaymentHandler defines the processing template, while StripeHandler and PayPalHandler override specific charge logic. Marking leaf handlers as 'sealed' enables devirtualization performance optimizations in RyuJIT.",
          "Analogy: Inheritance = A generic 'Vehicle' blueprint specifying that all vehicles can start and stop. Polymorphism = An Electric Car and a Diesel Truck implementing the 'Start' method in their own unique mechanical ways.",
          "// Abstract Class & Polymorphic Method Overriding\npublic abstract class PaymentProvider\n{\n    public abstract string ProviderName { get; }\n    public abstract Task<bool> ChargeAsync(decimal amount);\n}\n\n// Sealed Leaf Implementation (JIT Devirtualization)\npublic sealed class StripePaymentProvider : PaymentProvider\n{\n    public override string ProviderName => \"Stripe\";\n    public override async Task<bool> ChargeAsync(decimal amount) => await Task.FromResult(true);\n}",
          "Pro tip: Always mark non-base classes as 'sealed'. In modern .NET, RyuJIT devirtualizes calls on sealed classes, turning virtual calls into high-speed direct method calls."),
        DC("C# Inheritance & Polymorphism Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/inheritance", "Microsoft"),
        YT("C# Polymorphism & Sealed Performance Secrets", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Inheritance & Polymorphism", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test Polymorphism in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Inheritance, 'base' & 'this' Keywords",
          subtitle: "Class Hierarchies, Constructor Chaining, and Code Reuse",
          content: "Inheritance establishes an 'IS-A' relationship where a derived class inherits state and behavior from a single base class.\n\nKey Concepts of Inheritance in C#:\n1. Single Class Inheritance: A C# class can inherit from only ONE base class (but can implement multiple interfaces).\n2. 'base' Keyword: Accesses base class constructors, methods, and properties from a derived class.\n3. 'this' Keyword: References the current instance and enables constructor chaining.",
          codeSnippet: `public class Employee
{
    public string Name { get; }
    public decimal BaseSalary { get; }

    public Employee(string name, decimal baseSalary)
    {
        Name = name;
        BaseSalary = baseSalary;
    }
}

public class Manager : Employee
{
    public decimal Bonus { get; set; }

    // Chaining base class constructor using 'base'
    public Manager(string name, decimal baseSalary, decimal bonus) 
        : base(name, baseSalary)
    {
        Bonus = bonus;
    }
}`,
          keyTakeaways: [
            "C# supports single class inheritance and multiple interface implementation.",
            "Use 'base(...)' to invoke base class constructors.",
            "Use 'this(...)' to chain constructors within the same class."
          ],
          proTip: "Keep inheritance hierarchies shallow (maximum 2-3 levels deep) to prevent fragile base class architecture problems."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Virtual, Override & Runtime Polymorphism",
          subtitle: "Dynamic Method Dispatch via VTables and Method Overriding",
          content: "Polymorphism allows derived classes to supply custom implementations for methods defined in a base class.\n\nHow Virtual Dispatch Works:\n1. 'virtual': Marks a method in the base class as eligible for polymorphic overriding.\n2. 'override': Supplies the specialized derived class implementation.\n3. VTable (Virtual Method Table): The CLR inspects the actual runtime object type to invoke the correct overridden method dynamically.",
          codeSnippet: `public class NotificationService
{
    public virtual void Send(string message)
    {
        Console.WriteLine($"[Default Email Notification]: {message}");
    }
}

public class SmsNotificationService : NotificationService
{
    public override void Send(string message)
    {
        Console.WriteLine($"[SMS Cellular Notification]: {message}");
    }
}

// Runtime Polymorphism in Action
NotificationService service = new SmsNotificationService();
service.Send("Your verification code is 4821"); 
// Outputs: [SMS Cellular Notification]: Your verification code is 4821`,
          keyTakeaways: [
            "Methods are non-virtual by default in C# for performance.",
            "'virtual' enables dynamic dispatch; 'override' provides the derived implementation.",
            "Polymorphic calls invoke the method corresponding to the actual runtime type, not the variable reference type."
          ],
          proTip: "Never call virtual methods from inside class constructors because the derived class state is not yet initialized when the base constructor runs."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Abstract Classes vs Sealed Classes (JIT Devirtualization)",
          subtitle: "Defining Incomplete Contracts and Unlocking RyuJIT Performance",
          content: "Abstract and Sealed modifiers represent opposite ends of the inheritance spectrum:\n\n1. Abstract Classes ('abstract'): Cannot be instantiated directly. Serves as a base template containing abstract members that derived classes MUST implement.\n2. Sealed Classes ('sealed'): Prevents other classes from inheriting from it.\n3. JIT Devirtualization: In modern .NET, RyuJIT optimizes calls on sealed classes by bypassing VTable lookups and inlining methods directly into high-speed CPU instructions.",
          codeSnippet: `// 1. Abstract Template Class
public abstract class ReportGenerator
{
    public void Generate()
    {
        Header();
        Body();
        Footer();
    }

    protected abstract void Body();
    private void Header() => Console.WriteLine("--- REPORT HEADER ---");
    private void Footer() => Console.WriteLine("--- END OF REPORT ---");
}

// 2. Sealed Concrete Implementation
public sealed class PdfReportGenerator : ReportGenerator
{
    protected override void Body() => Console.WriteLine("Rendering PDF Data Elements");
}`,
          keyTakeaways: [
            "Abstract classes define shared templates and enforce implementation of abstract methods in derived classes.",
            "Sealed classes prevent inheritance and enable JIT compiler devirtualization optimizations.",
            "Sealing classes is a best practice for high-performance .NET microservices."
          ],
          proTip: "Seal all your classes by default unless you explicitly intend for them to be inherited."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Method Hiding with the 'new' Modifier",
          subtitle: "Shadowing Base Class Members vs Polymorphic Overriding",
          content: "In C#, if a derived class declares a member with the exact same signature as a base class member without using 'override', it shadows (hides) the base member.\n\nMethod Hiding Rules:\n- The 'new' modifier explicitly informs the compiler that method hiding is intentional.\n- Hiding is resolved at compile time based on the variable's declared type (static dispatch), NOT the runtime object type.\n- Use with caution, as it can cause unexpected behavior if callers hold base class references.",
          codeSnippet: `public class BaseClass
{
    public void Display() => Console.WriteLine("BaseClass Display");
}

public class DerivedClass : BaseClass
{
    // 'new' modifier explicitly shadows the base method
    public new void Display() => Console.WriteLine("DerivedClass Display");
}

BaseClass obj = new DerivedClass();
obj.Display(); // Outputs: "BaseClass Display" (Static dispatch to declared type!)`,
          keyTakeaways: [
            "The 'new' modifier shadows base class members rather than overriding them.",
            "Method hiding uses static compile-time binding based on the variable type.",
            "Prefer 'virtual/override' polymorphism over 'new' shadowing in domain designs."
          ],
          proTip: "Only use the 'new' modifier when integrating third-party base classes where you cannot modify the original source code."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Composition over Inheritance (HAS-A vs IS-A)",
          subtitle: "Building Loosely Coupled, Testable Enterprise Systems",
          content: "The fundamental software engineering principle 'Favor Composition over Inheritance' prevents deep, rigid class hierarchies.\n\nComposition Principles:\n1. HAS-A Relationship: An OrderService does NOT inherit from a Database; it HAS a database dependency injected into it.\n2. Flexibility: Injected interfaces can be mocked in xUnit tests or swapped with cloud implementations without modifying core logic.\n3. Loose Coupling: Reduces ripple-effect bugs across large enterprise teams.",
          codeSnippet: `// COMPOSITION: Injected interface dependencies via Primary Constructor
public interface IPaymentGateway { Task<bool> ChargeAsync(decimal amount); }
public interface INotificationService { Task SendReceiptAsync(string email); }

public class CheckoutService(IPaymentGateway gateway, INotificationService notifier)
{
    public async Task CheckoutAsync(string email, decimal amount)
    {
        if (await gateway.ChargeAsync(amount))
        {
            await notifier.SendReceiptAsync(email);
        }
    }
}`,
          keyTakeaways: [
            "Composition delegates responsibility to injected components rather than inheriting them.",
            "Makes code significantly easier to unit test with mock dependencies.",
            "Prevents rigid, brittle inheritance trees in evolving enterprise software."
          ],
          proTip: "Use Inheritance for true polymorphic domain concepts (e.g. Shape -> Circle) and Composition for business services and infrastructure components."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What does the 'sealed' keyword do when applied to a class in C#?", options: ["Prevents the class from being instantiated", "Prevents other classes from inheriting from it", "Makes all properties private", "Deletes class metadata"], correctAnswer: 1 },
          { id: "q2", question: "Which keyword must be used in a derived class to override a virtual member of a base class?", options: ["new", "virtual", "override", "extends"], correctAnswer: 2 },
          { id: "q3", question: "Can a C# class inherit directly from multiple base classes?", options: ["Yes", "No, C# supports single class inheritance but multiple interface implementation", "Up to 3 classes", "Only if abstract"], correctAnswer: 1 },
          { id: "q4", question: "Why does the RyuJIT compiler optimize method calls on 'sealed' classes?", options: ["Sealed classes are smaller", "It can devirtualize virtual calls into high-speed direct machine instructions", "Sealed classes bypass garbage collection", "Sealed classes run on GPU"], correctAnswer: 1 },
          { id: "q5", question: "What does an abstract class in C# represent?", options: ["A class that cannot be instantiated and can contain abstract members without implementations", "A static utility class", "A struct in disguise", "An async class"], correctAnswer: 0 },
          { id: "q6", question: "What keyword calls a constructor or method of the parent base class from a derived class?", options: ["this", "super", "base", "parent"], correctAnswer: 2 },
          { id: "q7", question: "What happens if a derived class uses the 'new' modifier on a method with the same signature as a base class method?", options: ["It overrides the method polymorphically", "It shadows/hides the base method using static compile-time binding", "It throws a compile error", "It deletes the base method"], correctAnswer: 1 },
          { id: "q8", question: "What is the primary benefit of 'Composition over Inheritance'?", options: ["Faster compile times", "Loosely coupled, flexible, and easily testable modular architecture", "Zero RAM usage", "Eliminates namespaces"], correctAnswer: 1 },
          { id: "q9", question: "Can an abstract class contain fully implemented non-abstract methods?", options: ["Yes", "No, all methods in an abstract class must be abstract", "Only if static", "Only in .NET 9"], correctAnswer: 0 },
          { id: "q10", question: "Why should you avoid calling virtual methods inside a class constructor?", options: ["Virtual methods are slow", "The derived class instance fields are not yet initialized when the base constructor executes", "It causes a compiler crash", "It requires unsafe code"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "10. Interfaces: Contracts, Explicit Implementation & Static Abstract Members",
      detail: "Master interface architecture: Interface contracts, Explicit Interface Implementation (resolving naming collisions), Default Interface Members (C# 8+ mixins), and C# 11 Static Abstract Interface Members (generic math & static factories like INumber<T>, IParsable<T>).",
      tags: ["Interfaces", "Explicit Implementation", "Default Interface Members", "Static Abstract Members", "Generic Math", "IParsable"],
      key: ["Explicit Interface Implementation", "Default Interface Methods", "Static Abstract Members (C# 11)", "Generic Math"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Generic Math & High-Performance Static Abstract Factories",
          "Building a generic numerical analytics engine: C# 11 Static Abstract Interface Members (INumber<TSelf>, IParsable<TSelf>) allow writing generic algorithms that operate on any numeric type (int, double, decimal, Half, Complex) with zero runtime boxing overhead.",
          "Analogy: An interface is a standardized power outlet contract. Static Abstract Members are like universal blueprint specifications that allow any factory to manufacture compatible plugs that snap into the wall correctly.",
          "// C# 11 Static Abstract Interface Members & Generic Math\npublic interface IFactory<TSelf>\n{\n    static abstract TSelf Create(string config);\n}\n\n// Generic Algorithm over any Numeric Type!\npublic static T SumArray<T>(T[] items) where T : System.Numerics.INumber<T>\n{\n    T total = T.Zero;\n    foreach (var item in items) total += item;\n    return total;\n}",
          "Pro tip: Implement 'IParsable<T>' and 'ISpanParsable<T>' on domain value objects to enable high-speed string and JSON parsing without reflection."),
        DC("C# Interfaces & Static Abstract Members", "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/interfaces", "Microsoft"),
        YT("Static Abstract Interface Members in C# 11", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Interfaces & Generic Math", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises"),
        SB("Test Static Abstract Members in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Interface Fundamentals & Clean Contracts",
          subtitle: "Decoupling Specification from Implementation",
          content: "An Interface defines a contractual specification of methods, properties, events, or indexers that implementing types MUST fulfill.\n\nInterface Principles:\n1. Total Decoupling: Callers depend on interfaces (e.g. IRepository) rather than concrete implementations (SqlRepository).\n2. Multiple Implementation: A class can implement any number of interfaces.\n3. Zero Instance State: Interfaces cannot declare instance fields (state belongs to implementing classes).",
          codeSnippet: `public interface IOrderRepository
{
    Task<Order?> GetByIdAsync(int id);
    Task SaveAsync(Order order);
}

public class SqlOrderRepository : IOrderRepository
{
    public async Task<Order?> GetByIdAsync(int id) => await Task.FromResult<Order?>(null);
    public async Task SaveAsync(Order order) => await Task.CompletedTask;
}`,
          keyTakeaways: [
            "Interfaces define public contracts without holding instance state.",
            "Classes can implement multiple interfaces simultaneously.",
            "Forms the core backbone of Dependency Injection and unit testing."
          ],
          proTip: "Prefix interface names with 'I' (e.g., ILogger, IRepository) following standard .NET design guidelines."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Explicit Interface Implementation",
          subtitle: "Resolving Member Collisions and Hiding Specialized Contracts",
          content: "When a class implements multiple interfaces with identical method signatures or wants to hide specialized methods from the public class API, it uses Explicit Interface Implementation.\n\nExplicit Implementation Rules:\n- Member is prefixed with the interface name: 'void IDisposable.Dispose() { ... }'.\n- Cannot have access modifiers (public/private) — it is automatically private to the class and accessible ONLY when cast to the interface.\n- Resolves naming collisions cleanly.",
          codeSnippet: `public interface IEnglishSpeaker { void Greet(); }
public interface ISpanishSpeaker { void Greet(); }

public class MultilingualUser : IEnglishSpeaker, ISpanishSpeaker
{
    // Explicit Interface Implementation
    void IEnglishSpeaker.Greet() => Console.WriteLine("Hello!");
    void ISpanishSpeaker.Greet() => Console.WriteLine("¡Hola!");
}

// Usage: Accessible via Interface Cast
var user = new MultilingualUser();
((IEnglishSpeaker)user).Greet(); // "Hello!"
((ISpanishSpeaker)user).Greet(); // "¡Hola!"`,
          keyTakeaways: [
            "Explicit implementation resolves method signature collisions across multiple interfaces.",
            "Explicit members are hidden from the class's direct public API.",
            "Accessible only when the instance is cast to the corresponding interface type."
          ],
          proTip: "Use explicit interface implementation when implementing IDisposable or IAsyncDisposable if you don't want consumers calling Dispose() directly outside using blocks."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Default Interface Members (C# 8+)",
          subtitle: "Non-Breaking Interface Evolution and Mixin Capabilities",
          content: "C# 8 introduced Default Interface Methods, allowing interfaces to provide default implementations for members.\n\nWhy Default Interface Methods Matter:\n1. Non-Breaking API Evolution: You can add new methods to an existing public interface without breaking existing third-party implementing classes.\n2. Mixin Traits: Interfaces can provide shared utility helper logic directly.",
          codeSnippet: `public interface ILogger
{
    void Log(string level, string message);

    // Default Interface Method — Implementing classes don't need to write this!
    void LogError(string message) => Log("ERROR", message);
}

public class ConsoleLogger : ILogger
{
    public void Log(string level, string message) => Console.WriteLine($"[{level}]: {message}");
}

ILogger logger = new ConsoleLogger();
logger.LogError("Database connection lost"); // Uses default interface method!`,
          keyTakeaways: [
            "Default interface methods allow adding new members to interfaces without breaking implementers.",
            "Can be overridden by implementing classes if specialized behavior is needed.",
            "Accessible only through the interface reference."
          ],
          proTip: "Use default interface members sparingly for backward compatibility and trait-like functionality."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Static Abstract Interface Members in C# 11",
          subtitle: "Static Polymorphism, Factory Interfaces, and Universal Operators",
          content: "C# 11 introduced Static Abstract Members in Interfaces, unlocking static polymorphism in .NET.\n\nHow Static Abstract Members Work:\n- Interfaces can declare static abstract methods, static properties, and static operators (+, -, *, ==).\n- Implementing classes and structs MUST provide the static member.\n- Enables writing generic algorithms that invoke static methods on type parameters (T.Parse(), T.Create(), T.Zero).",
          codeSnippet: `// Static Factory Interface
public interface IEntityFactory<TSelf> where TSelf : IEntityFactory<TSelf>
{
    static abstract TSelf CreateDefault();
}

public class UserSession : IEntityFactory<UserSession>
{
    public string SessionId { get; init; } = "";

    // Static implementation of abstract interface contract
    public static UserSession CreateDefault() => new() { SessionId = Guid.NewGuid().ToString() };
}

// Generic caller invoking static abstract method directly on 'T'!
public static T Initialize<T>() where T : IEntityFactory<T> => T.CreateDefault();`,
          keyTakeaways: [
            "Static abstract members allow interfaces to mandate static methods, properties, and operators.",
            "Enables generic algorithms to call static factory methods directly on generic type parameter T.",
            "Eliminates reflection overhead when instantiating generic types."
          ],
          proTip: "Use static abstract members for domain model factories, JSON deserialization hooks, and algebraic data types."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Generic Math (.NET 7+) & IParsable<T>",
          subtitle: "Mathematical Algorithms Across All Numeric Types Without Boxing",
          content: ".NET 7 leveraged static abstract interface members to introduce Generic Math across the Base Class Library.\n\nGeneric Math Features:\n1. System.Numerics.INumber<TSelf>: Universal interface implemented by int, long, float, double, decimal, Half, and BigInteger.\n2. Universal Operators: Write calculation methods once, and execute them across any numeric type.\n3. IParsable<TSelf> & ISpanParsable<TSelf>: Standardized static parsing for custom types.",
          codeSnippet: `using System.Numerics;

// Universal Generic Algorithm for ANY numeric type!
public static T CalculateHypotenuse<T>(T a, T b) where T : IFloatingPointIeee754<T>
{
    return T.Sqrt((a * a) + (b * b));
}

// Works seamlessly on double, float, and half!
double dResult = CalculateHypotenuse(3.0, 4.0);    // 5.0
float fResult = CalculateHypotenuse(3.0f, 4.0f);   // 5.0f`,
          keyTakeaways: [
            "Generic Math (INumber<T>) enables writing mathematical algorithms that work across all numbers.",
            "Zero boxing or allocation overhead; compiled directly to high-speed CPU instructions.",
            "IParsable<T> provides standardized string parsing across the .NET ecosystem."
          ],
          proTip: "Implement 'ISpanParsable<T>' on custom value objects to make them seamlessly parseable from ReadOnlySpan<char>."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Can an interface in C# contain instance state fields?", options: ["Yes", "No, interfaces cannot declare instance fields", "Only if marked static", "Only if protected"], correctAnswer: 1 },
          { id: "q2", question: "What is Explicit Interface Implementation used for?", options: ["To speed up method calls", "To resolve member naming collisions across multiple interfaces or hide members from the direct class API", "To make methods public across assemblies", "To compile to WebAssembly"], correctAnswer: 1 },
          { id: "q3", question: "What are Default Interface Methods introduced in C# 8?", options: ["Methods that run on application boot", "Interfaces can provide default implementations for methods, enabling interface evolution without breaking implementers", "Methods that replace abstract classes", "Private methods in classes"], correctAnswer: 1 },
          { id: "q4", question: "What major feature did C# 11 introduce for interfaces?", options: ["Async properties", "Static Abstract Interface Members", "Dynamic interfaces", "Unmanaged interfaces"], correctAnswer: 1 },
          { id: "q5", question: "What universal .NET interface enables generic mathematical algorithms across all numeric types?", options: ["System.IMath", "System.Numerics.INumber<T>", "System.IArithmetic", "System.Collections.INumber"], correctAnswer: 1 },
          { id: "q6", question: "How do you call an explicitly implemented interface method on an instance?", options: ["Directly on the class instance", "Cast the class instance to the specific interface type first", "Using reflection only", "Through static methods"], correctAnswer: 1 },
          { id: "q7", question: "What standard interface introduced in .NET 7 standardizes static string parsing into typed objects?", options: ["IConvertible", "IParsable<TSelf>", "IStringReader", "ISerializable"], correctAnswer: 1 },
          { id: "q8", question: "Can static abstract interface members declare operator overloads (+, -, ==)?", options: ["Yes", "No", "Only for integers", "Only in C# 14"], correctAnswer: 0 },
          { id: "q9", question: "How many interfaces can a single C# class implement?", options: ["Only 1", "Up to 5", "Unlimited", "Zero if it inherits a class"], correctAnswer: 2 },
          { id: "q10", question: "What access modifier is required on explicitly implemented interface members in a class?", options: ["public", "private", "No access modifier is allowed (it is implicit)", "protected"], correctAnswer: 2 }
        ]
      }
    },
    {
      title: "11. Generics, Generic Constraints & Variance (Covariance & Contravariance)",
      detail: "Master advanced Generics: Generic classes, structs, records, and methods, Generic Constraints (where T : class, struct, notnull, unmanaged, new(), BaseClass, IInterface, default), and Generic Variance (Covariance with 'out' modifier and Contravariance with 'in' modifier).",
      tags: ["Generics", "Generic Constraints", "Covariance", "Contravariance", "Variance", "Unmanaged Constraint"],
      key: ["Generic Constraints (where T : ...)", "Covariance (out T)", "Contravariance (in T)", "Unmanaged & Struct Constraints"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Generic Event Bus with Contravariant Handlers & Covariant Results",
          "Architecting a CQRS mediator pipeline: Generic constraints guarantee request message safety at compile time, Contravariance (in TEvent) allows a generic IEventHandler<DomainEvent> to handle derived OrderCreated events safely, and Covariance (out TResult) enables polymorphic result returns.",
          "Analogy: Generics = Standard shipping container molds (can hold cars, electronics, or clothes). Covariance (out) = A box labeled 'Fruit' can safely accept a box of 'Apples' because you only read fruits OUT. Contravariance (in) = An inspector trained to test ANY 'Vehicle' can safely inspect your specific 'Tesla' because the input goes IN.",
          "// Covariant Result Producer (out T) & Contravariant Consumer (in T)\npublic interface IResultProducer<out T> // Covariant: Only outputs T\n{\n    T GetResult();\n}\n\npublic interface IEventHandler<in TEvent> // Contravariant: Only takes TEvent as input\n{\n    void Handle(TEvent evt);\n}",
          "Pro tip: Remember: 'out' = Covariant (Return/Output positions only), 'in' = Contravariant (Parameter/Input positions only)."),
        DC("Generics & Variance in C#", "https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/generics/covariance-and-contravariance", "Microsoft"),
        YT("Covariance and Contravariance in C# Explained", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "IAmTimCorey")
      ],
      prac: [
        EX("Exercism C# — Generics", "https://exercism.org/tracks/csharp/concepts/generics", "Exercism", "Interactive exercises"),
        SB("Test Generic Constraints in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Generics & Zero-Boxing Type Safety",
          subtitle: "Generic Classes, Methods, Structs, and CLR Specialization",
          content: "Generics introduce parameterized types, allowing code to defer type specification until instantiation.\n\nWhy Generics are Essential in .NET:\n1. Type Safety: Type mismatches are caught at compile time by Roslyn.\n2. Zero Boxing: Storing value types in generic collections (List<int>) stores raw stack values without boxing into heap objects.\n3. CLR Native Specialization: The JIT compiler generates dedicated, highly optimized machine code for each distinct value type parameter.",
          codeSnippet: `// Generic Cache Storage
public class InMemoryCache<TKey, TValue> where TKey : notnull
{
    private readonly Dictionary<TKey, TValue> _store = new();

    public void Set(TKey key, TValue value) => _store[key] = value;

    public bool TryGet(TKey key, out TValue? value) => _store.TryGetValue(key, out value);
}`,
          keyTakeaways: [
            "Generics eliminate runtime boxing and unboxing penalties for value types.",
            "The CLR JIT generates specialized native machine code for each unique value type.",
            "All reference types share a single canonical JIT implementation to conserve memory."
          ],
          proTip: "Always use generic collection types (List<T>, Dictionary<K,V>) instead of legacy non-generic collections (ArrayList, Hashtable)."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Generic Constraints (where T : ...)",
          subtitle: "Restricting Type Parameters for Compiler Guarantees",
          content: "Generic constraints restrict what types callers can supply as generic arguments.\n\nStandard Generic Constraints:\n1. where T : class -> T must be a reference type.\n2. where T : struct -> T must be a non-nullable value type.\n3. where T : notnull -> T cannot be null (C# 8+).\n4. where T : unmanaged -> T must be a struct containing only primitive fields (enables native pointer interop).\n5. where T : new() -> T must have a public parameterless constructor.\n6. where T : BaseClass, IInterface -> T must inherit from base class and implement interface.",
          codeSnippet: `public class EntityRepository<TEntity> 
    where TEntity : class, IEntity, new()
{
    public TEntity CreateNewInstance()
    {
        var entity = new TEntity(); // Allowed because of 'new()' constraint!
        entity.CreatedAt = DateTime.UtcNow;
        return entity;
    }
}

public interface IEntity { DateTime CreatedAt { get; set; } }`,
          keyTakeaways: [
            "Generic constraints unlock members and constructors on type parameter T.",
            "'where T : new()' allows calling 'new T()' inside generic methods.",
            "'where T : unmanaged' enables high-performance low-level byte and pointer operations."
          ],
          proTip: "Combine constraints (e.g. where T : class, IAggregateRoot, new()) to establish clear architectural boundaries."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Covariance (out T) in Interfaces & Delegates",
          subtitle: "Allowing More Derived Return Types in Output Positions",
          content: "Covariance allows you to use a more derived type than originally specified.\n\nCovariance Rules:\n1. Declared using the 'out' keyword: 'interface IReadOnlyRepository<out T>'.\n2. Output Only: Type parameter T can appear ONLY in return positions (method return values, read-only property getters).\n3. Practical Effect: An 'IEnumerable<string>' can be assigned directly to an 'IEnumerable<object>'.",
          codeSnippet: `// Covariant Interface Definition (out modifier)
public interface IProducer<out T>
{
    T Produce(); // Valid: T is in return position
}

public class StringProducer : IProducer<string>
{
    public string Produce() => "Enterprise .NET";
}

// Covariance in Action: Assign derived string producer to object producer!
IProducer<string> stringProd = new StringProducer();
IProducer<object> objProd = stringProd; // Valid due to 'out T' covariance!
Console.WriteLine(objProd.Produce());`,
          keyTakeaways: [
            "Covariance ('out T') enables passing a derived type producer to a base type consumer.",
            "T can only appear as method return values or read-only property getters.",
            "Standard BCL examples include IEnumerable<out T> and IReadOnlyList<out T>."
          ],
          proTip: "Mark your read-only query interfaces with 'out T' so they can be assigned polymorphically across your architecture."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Contravariance (in T) in Interfaces & Delegates",
          subtitle: "Allowing Less Derived Parameter Types in Input Positions",
          content: "Contravariance allows you to use a more generic (less derived) type than originally specified.\n\nContravariance Rules:\n1. Declared using the 'in' keyword: 'interface IConsumer<in T>'.\n2. Input Only: Type parameter T can appear ONLY in parameter/input positions.\n3. Practical Effect: An 'IComparer<object>' can be passed where an 'IComparer<string>' is required.",
          codeSnippet: `// Contravariant Interface Definition (in modifier)
public interface IConsumer<in T>
{
    void Consume(T item); // Valid: T is in parameter input position
}

public class ObjectConsumer : IConsumer<object>
{
    public void Consume(object item) => Console.WriteLine($"Consumed: {item}");
}

// Contravariance in Action: Assign base object consumer to string consumer!
IConsumer<object> generalConsumer = new ObjectConsumer();
IConsumer<string> textConsumer = generalConsumer; // Valid due to 'in T' contravariance!
textConsumer.Consume("High Performance C#");`,
          keyTakeaways: [
            "Contravariance ('in T') enables passing a general base-type consumer where a derived consumer is expected.",
            "T can appear only in method parameter positions.",
            "Standard BCL examples include Action<in T>, IComparer<in T>, and IComparable<in T>."
          ],
          proTip: "Use 'in T' for event handlers and message consumers so a single general handler can process specialized sub-events."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Unmanaged Constraint & Blittable Structs",
          subtitle: "High-Performance Interop, Pointers, and Memory Alignment",
          content: "The 'unmanaged' constraint guarantees that T is a value type containing no reference type fields at any nesting level.\n\nWhy Unmanaged Types are Vital for Performance:\n- Guarantees blittable memory layout that can be passed directly to native C/C++ libraries.\n- Allows taking memory pointers (T*), using 'sizeof(T)', and allocating directly on the stack via 'stackalloc T[size]'.",
          codeSnippet: `// Generic Native Memory Slicer using 'unmanaged' constraint
public static unsafe void ZeroMemory<T>(Span<T> buffer) where T : unmanaged
{
    fixed (T* ptr = buffer)
    {
        byte* bytePtr = (byte*)ptr;
        int totalBytes = buffer.Length * sizeof(T);
        for (int i = 0; i < totalBytes; i++)
        {
            bytePtr[i] = 0;
        }
    }
}`,
          keyTakeaways: [
            "'where T : unmanaged' enforces that T has no managed references.",
            "Enables unsafe pointer math, sizeof(T), and stackalloc operations.",
            "Essential for game engines, audio processing, and native OS interop."
          ],
          proTip: "Combine 'unmanaged' constraints with Span<T> to build lightning-fast zero-allocation binary protocol parsers."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What does the generic constraint 'where T : new()' enforce?", options: ["T must be a reference type", "T must have a public parameterless constructor", "T must be a new class", "T cannot be null"], correctAnswer: 1 },
          { id: "q2", question: "What modifier enables Covariance on interface type parameters (e.g. IEnumerable<out T>)?", options: ["in", "out", "ref", "readonly"], correctAnswer: 1 },
          { id: "q3", question: "What modifier enables Contravariance on interface type parameters (e.g. Action<in T>)?", options: ["out", "in", "base", "derived"], correctAnswer: 1 },
          { id: "q4", question: "Where can a covariant type parameter (out T) appear in an interface definition?", options: ["Only in method input parameter positions", "Only in method return value / output positions", "Anywhere", "Only in constructors"], correctAnswer: 1 },
          { id: "q5", question: "What does the 'where T : unmanaged' constraint guarantee?", options: ["T is a reference type", "T is a value type containing no managed reference fields at any level of nesting", "T runs without .NET", "T cannot be passed to methods"], correctAnswer: 1 },
          { id: "q6", question: "What is the primary performance advantage of generic collections over non-generic collections?", options: ["They use GPU memory", "They eliminate boxing/unboxing overhead for value types and ensure compile-time type safety", "They compress strings", "They run asynchronously"], correctAnswer: 1 },
          { id: "q7", question: "Can a type parameter have multiple constraints (e.g. where T : class, IEntity, new())?", options: ["Yes", "No", "Only up to 2 constraints", "Only in structs"], correctAnswer: 0 },
          { id: "q8", question: "Which constraint requires that T must be a non-nullable value type?", options: ["where T : class", "where T : struct", "where T : notnull", "where T : value"], correctAnswer: 1 },
          { id: "q9", question: "Does the CLR generate separate specialized machine code for each unique value type used in a generic class?", options: ["Yes, JIT specializes code per value type", "No, all types share one implementation", "Only in Release mode", "Only on 64-bit CPUs"], correctAnswer: 0 },
          { id: "q10", question: "Which of the following is a contravariant delegate in the .NET Base Class Library?", options: ["Func<TResult>", "Action<in T>", "IEnumerable<T>", "IReadOnlyList<T>"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "12. Core Collections: Arrays, Lists, Dictionaries, HashSets & ReadOnly Types",
      detail: "Master standard data structures: Single, Multi-dimensional and Jagged Arrays, List<T> (amortized growth O(1)), Dictionary<TKey, TValue> (hash buckets, O(1) lookups), HashSet<T> (unique sets), Queue<T> (FIFO), Stack<T> (LIFO), LinkedList<T>, SortedDictionary, SortedSet, and ReadOnly collections (ReadOnlyCollection<T>, IReadOnlyList<T>).",
      tags: ["Collections", "List", "Dictionary", "HashSet", "Queue", "Stack", "Jagged Arrays", "ReadOnlyCollection"],
      key: ["List vs Array", "Dictionary O(1) Hash Table", "HashSet Unique Set", "Queue & Stack"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: High-Performance Cache & Index Lookup Architecture",
          "Building an in-memory product catalog: Using Dictionary<int, Product> provides O(1) instant key lookups, HashSet<string> deduplicates active SKUs, and pre-allocating List initial capacities eliminates expensive array resizing during bulk imports.",
          "Analogy: Array = A fixed row of numbered post office boxes (fastest, but cannot grow). List<T> = An expandable binder (adds pages automatically when full). Dictionary = A coat check ticket system (instant O(1) item retrieval with your ticket). HashSet = A guest list (guarantees no duplicate names).",
          "// High-Performance Collection Usage\n// 1. Pre-allocate capacity to eliminate resizing allocations!\nvar products = new List<string>(capacity: 10_000);\n\n// 2. O(1) Fast Key Lookup Dictionary\nvar inventory = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)\n{\n    [\"SKU_100\"] = 45,\n    [\"SKU_200\"] = 120\n};\n\n// 3. Safe Lookup\nif (inventory.TryGetValue(\"sku_100\", out int qty))\n{\n    Console.WriteLine($\"Quantity: {qty}\");\n}",
          "Pro tip: Always pass 'StringComparer.Ordinal' or 'OrdinalIgnoreCase' to string dictionaries to avoid culture-sensitive string comparison latency."),
        DC("Collections in .NET Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/concepts/collections", "Microsoft"),
        YT("C# Collections Masterclass (List, Dictionary, HashSet)", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        CH("LeetCode 1: Two Sum (Dictionary O(1) Hash Table)", "https://leetcode.com/problems/two-sum/", "LeetCode", "Algorithm challenge"),
        EX("Exercism C# — Collections Track", "https://exercism.org/tracks/csharp", "Exercism", "Interactive exercises")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Arrays (Single, Multidimensional & Jagged)",
          subtitle: "Contiguous Memory Layout, Bounds Checking, and Array Performance",
          content: "Arrays are fixed-size, contiguous blocks of memory allocated on the managed Heap.\n\nArray Varieties in C#:\n1. Single-Dimensional: 'int[] arr = new int[5];' (Fastest contiguous access, zero resizing).\n2. Multidimensional Rectangular: 'int[,] matrix = new int[3, 3];' (Single contiguous 2D grid allocation).\n3. Jagged Arrays (Arrays of Arrays): 'int[][] jagged = new int[3][];' (Each inner row can have a different length; often faster than rectangular arrays because the CLR can optimize single-dimensional index checks).",
          codeSnippet: `// 1. Single Dimensional Array (Collection Expression)
int[] numbers = [10, 20, 30, 40];

// 2. Multidimensional Rectangular 2D Grid
int[,] grid = new int[2, 3] 
{ 
    { 1, 2, 3 }, 
    { 4, 5, 6 } 
};

// 3. Jagged Array (Array of Arrays)
int[][] jagged = 
[
    [1, 2],
    [3, 4, 5, 6],
    [7]
];`,
          keyTakeaways: [
            "Arrays are fixed-size reference types stored in contiguous memory.",
            "Jagged arrays (T[][]) are arrays of arrays where inner rows have variable lengths.",
            "Jagged arrays are often faster than rectangular 2D arrays due to JIT bound-check elimination."
          ],
          proTip: "Use 'Array.Empty<T>()' or '[]' to return empty arrays without allocating new heap memory on every call."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: List<T> Internals & Capacity Management",
          subtitle: "Dynamic Array Doubling, Amortized O(1) Add, and Memory Sizing",
          content: "List<T> is a dynamically resizable wrapper around an internal contiguous array.\n\nList<T> Growth Mechanics:\n1. Internal Array: Starts with capacity 0. When first item is added, allocates capacity of 4.\n2. Array Doubling: When capacity is exceeded, List<T> allocates a new internal array of DOUBLE the capacity (4 -> 8 -> 16 -> 32 -> 64), copies all elements, and abandons the old array to the GC.\n3. Performance Optimization: If the approximate count is known, ALWAYS pass initial capacity 'new List<T>(capacity: 1000)' to eliminate intermediate resizing allocations.",
          codeSnippet: `// BAD: Causes 10 intermediate array allocations and GC copies
var unoptimized = new List<int>();
for (int i = 0; i < 10_000; i++) unoptimized.Add(i);

// GOOD: Single heap allocation of exact required capacity!
var optimized = new List<int>(capacity: 10_000);
for (int i = 0; i < 10_000; i++) optimized.Add(i);`,
          keyTakeaways: [
            "List<T> doubles its internal array capacity whenever it runs out of space.",
            "Adding items has an amortized time complexity of O(1).",
            "Pre-specifying initial capacity eliminates memory churn during bulk data loading."
          ],
          proTip: "Use 'list.TrimExcess()' after bulk deletions to release unused excess internal array capacity."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Dictionary<TKey, TValue> & Hash Buckets",
          subtitle: "O(1) Hash Table Lookups, Collision Chaining, and String Comparers",
          content: "Dictionary<TKey, TValue> provides ultra-fast key-value mappings based on a hash table data structure.\n\nHow Dictionary Works Internally:\n1. Hash Function: Computes TKey.GetHashCode() to find the target bucket index.\n2. Collision Resolution: Uses chaining within internal entry arrays if different keys produce identical hash buckets.\n3. Average Time Complexity: O(1) constant-time lookup, insertion, and deletion.\n4. Safe Retrieval: Always use 'dict.TryGetValue(key, out var val)' instead of 'dict[key]' to avoid KeyNotFoundException.",
          codeSnippet: `// Thread-safe dictionary initialization with fast Ordinal comparer
var userRoles = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
{
    ["alice"] = "Administrator",
    ["bob"] = "Developer"
};

// Safe Retrieval Pattern (O(1))
if (userRoles.TryGetValue("ALICE", out string? role))
{
    Console.WriteLine($"User Role: {role}"); // "Administrator"
}
else
{
    Console.WriteLine("User not found");
}`,
          keyTakeaways: [
            "Dictionary<K, V> provides O(1) average lookup, insertion, and deletion performance.",
            "Always use TryGetValue() to avoid throwing KeyNotFoundException.",
            "Supply StringComparer.Ordinal or OrdinalIgnoreCase for string keys to optimize hash computation."
          ],
          proTip: "Ensure custom key objects implement IEquatable<T> and override GetHashCode() with HashCode.Combine() for optimal bucket distribution."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: HashSet<T>, Queue<T>, Stack<T> & LinkedList<T>",
          subtitle: "Unique Sets, FIFO Pipelines, LIFO Buffers, and Node Lists",
          content: "Selecting the right specialized data structure maximizes algorithmic performance:\n\n1. HashSet<T>: Fast O(1) unique set based on hash tables. Supports mathematical set operations (UnionWith, IntersectWith, ExceptWith).\n2. Queue<T>: FIFO (First-In, First-Out) pipeline (Enqueue, Dequeue, Peek) ideal for background task processing.\n3. Stack<T>: LIFO (Last-In, First-Out) buffer (Push, Pop, Peek) ideal for undo/redo stacks and expression parsers.\n4. LinkedList<T>: Doubly linked list enabling O(1) node insertion/removal anywhere given a node pointer.",
          codeSnippet: `// 1. HashSet Unique Items & Set Operations
var activeUsers = new HashSet<int> { 101, 102, 103 };
activeUsers.Add(101); // Returns false (duplicate ignored!)

// 2. FIFO Queue Processing
var taskQueue = new Queue<string>();
taskQueue.Enqueue("SendEmail");
taskQueue.Enqueue("GenerateInvoice");
string nextTask = taskQueue.Dequeue(); // "SendEmail"

// 3. LIFO Stack
var undoStack = new Stack<string>();
undoStack.Push("State1");
undoStack.Push("State2");
string previousState = undoStack.Pop(); // "State2"`,
          keyTakeaways: [
            "HashSet<T> guarantees element uniqueness and provides high-speed O(1) lookups.",
            "Queue<T> processes items in First-In, First-Out (FIFO) sequence.",
            "Stack<T> processes items in Last-In, First-Out (LIFO) sequence."
          ],
          proTip: "Use HashSet<T> when checking membership in large collections ('set.Contains(item)') instead of List<T>.Contains which is O(n)."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: ReadOnly Collections & Defensive Immutability",
          subtitle: "Exposing Safe Read-Only Collection Views from Domain Aggregates",
          content: "Domain-Driven Design (DDD) requires protecting aggregate collections from unauthorized external modification.\n\nRead-Only Collection Patterns:\n1. IReadOnlyList<T> & IReadOnlyDictionary<K, V>: Interface wrappers indicating read-only access.\n2. 'collection.AsReadOnly()': Wraps an existing List<T> in a ReadOnlyCollection<T> without copying.\n3. Immutable Collections (System.Collections.Immutable): Truly immutable data structures that create structural sharing clones on modification.",
          codeSnippet: `public class ShoppingCart
{
    private readonly List<string> _items = [];

    // Expose as read-only view to prevent external callers from calling .Clear() or .Add()!
    public IReadOnlyList<string> Items => _items.AsReadOnly();

    public void AddItem(string item)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(item);
        _items.Add(item);
    }
}`,
          keyTakeaways: [
            "Exposing IReadOnlyList<T> protects domain collections from unintended external mutations.",
            "AsReadOnly() wraps lists without allocating full duplicate array copies.",
            "Maintains encapsulation integrity across enterprise domain models."
          ],
          proTip: "Always expose domain entity child collections as IReadOnlyList<T> or IReadOnlyCollection<T> to preserve business rule encapsulation."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the average time complexity of retrieving a value by key in a Dictionary<TKey, TValue>?", options: ["O(n)", "O(log n)", "O(1)", "O(n^2)"], correctAnswer: 2 },
          { id: "q2", question: "Which collection guarantees that all elements stored inside are unique?", options: ["List<T>", "Queue<T>", "HashSet<T>", "Stack<T>"], correctAnswer: 2 },
          { id: "q3", question: "What happens when a List<T> exceeds its current internal array capacity?", options: ["Throws OutOfMemoryException", "Allocates a new internal array with double capacity and copies elements over", "Rejects new elements", "Converts to a Dictionary"], correctAnswer: 1 },
          { id: "q4", question: "Which collection data structure operates on a FIFO (First-In, First-Out) principle?", options: ["Stack<T>", "Queue<T>", "Dictionary<TKey, TValue>", "LinkedList<T>"], correctAnswer: 1 },
          { id: "q5", question: "Which collection operates on a LIFO (Last-In, First-Out) principle?", options: ["Queue<T>", "Stack<T>", "HashSet<T>", "Array"], correctAnswer: 1 },
          { id: "q6", question: "How do you safely inspect if a key exists in a Dictionary without throwing KeyNotFoundException?", options: ["dict[key]", "dict.TryGetValue(key, out var val)", "dict.Contains(key)", "dict.Find(key)"], correctAnswer: 1 },
          { id: "q7", question: "Why is specifying an initial capacity for List<T> recommended when count is known?", options: ["It encrypts the list", "It eliminates intermediate array resizing and memory copy overhead", "It makes the list read-only", "It allows multi-threaded writes"], correctAnswer: 1 },
          { id: "q8", question: "What is a Jagged Array in C#?", options: ["An array of arrays where each inner row can have a different length", "A 3D cube array", "A sorted array", "A struct array"], correctAnswer: 0 },
          { id: "q9", question: "What StringComparer is recommended for maximum performance when string case does not matter?", options: ["StringComparer.CurrentCultureIgnoreCase", "StringComparer.OrdinalIgnoreCase", "StringComparer.InvariantCulture", "StringComparer.Default"], correctAnswer: 1 },
          { id: "q10", question: "What method wraps a List<T> in a read-only wrapper without copying data?", options: ["list.ToImmutable()", "list.AsReadOnly()", "list.Freeze()", "list.Lock()"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
