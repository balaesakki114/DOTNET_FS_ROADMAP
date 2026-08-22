import { Phase } from "../../types/roadmap";
import { AI, YT, DC, SB, EX, CF } from "./csHelpers";

export const CS_PHASE_1: Phase = {
  label: "Phase 1 — Foundations: Type System, Syntax & Control Flow",
  subs: [
    {
      title: "1. Setup, .NET CLI, Solution Structure & Compilation Pipeline",
      detail: "Install .NET SDK, master dotnet CLI commands (new, run, build, publish, restore, pack, watch), understand Top-level statements, .csproj configurations, solution files (.sln), and the C# compilation pipeline (C# source -> Roslyn Compiler -> CIL / IL -> JIT CLR execution & Native AOT).",
      tags: ["dotnet CLI", "Setup", ".csproj", "Top-level Statements", "IL & JIT", "Roslyn", "Native AOT"],
      key: ["dotnet CLI", "Compilation Pipeline", ".csproj Settings", "Top-Level Statements"],
      diff: "easy",
      level: "Basic",
      res: [
        AI("Real-World: Setting Up an Enterprise Multi-Project .NET Solution",
          "Day 1 at a software firm: Your lead asks you to initialize a clean modular architecture solution with a Web API, a Shared Core Class Library, and an xUnit Test suite.\n1. dotnet new sln -n EnterpriseApp\n2. dotnet new webapi -n EnterpriseApp.Api\n3. dotnet new classlib -n EnterpriseApp.Core\n4. dotnet new xunit -n EnterpriseApp.Tests\n5. dotnet sln add **/*.csproj\n6. dotnet add EnterpriseApp.Api reference EnterpriseApp.Core\n7. dotnet run --project EnterpriseApp.Api",
          "Analogy: The dotnet CLI is a master carpenter's workbench. 'dotnet new' prepares the workbench, 'dotnet build' shapes raw wood into standardized blocks (IL), and 'JIT' fits them seamlessly into your specific server room hardware at runtime.",
          "// Program.cs — Modern Web API with Top-Level Statements in .NET 8/9\nvar builder = WebApplication.CreateBuilder(args);\nbuilder.Services.AddEndpointsApiExplorer();\nbuilder.Services.AddSwaggerGen();\n\nvar app = builder.Build();\n\napp.MapGet(\"/api/health\", () => Results.Ok(new {\n    Status = \"Healthy\",\n    Environment = app.Environment.EnvironmentName,\n    Timestamp = DateTime.UtcNow\n}));\n\napp.Run();",
          "Pro tip: Always run 'dotnet new gitignore' at the solution root to prevent committing compiled bin/ and obj/ build artifacts to GitHub."),
        YT("C# Full Course for Beginners", "https://www.youtube.com/watch?v=GhQdlIFylQ8", "freeCodeCamp"),
        DC("Install .NET SDK & CLI Overview", "https://learn.microsoft.com/en-us/dotnet/core/tools/", "Microsoft")
      ],
      prac: [
        SB(".NET Fiddle Online Playground", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Zero install browser sandbox"),
        EX("Exercism C# — Hello World Track", "https://exercism.org/tracks/csharp/exercises/hello-world", "Exercism.org", "Mentored interactive exercises")
      ],
      cert: [
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp + Microsoft", "LinkedIn verifiable certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The .NET Ecosystem & SDK Architecture",
          subtitle: "Understanding the Runtime, BCL, Roslyn, and SDK Tooling",
          content: "The modern .NET platform is composed of three core foundational layers:\n\n1. .NET SDK (Software Development Kit): The complete toolset required to build, test, and package applications. It includes the Roslyn C# compiler (csc), MSBuild engine, NuGet client, and the dotnet CLI.\n2. CLR (Common Language Runtime): The execution virtual machine that manages memory (Garbage Collection), thread scheduling, exception handling, and JIT compilation.\n3. BCL (Base Class Library): The standard library providing core types (System.String, System.Collections, System.IO, System.Threading.Tasks).\n\nWhen developing C# applications, code is compiled into an intermediate format (IL) that runs uniformly across Windows, Linux, and macOS.",
          codeSnippet: `# Check installed .NET SDKs and runtime environments
dotnet --list-sdks
dotnet --list-runtimes
dotnet --info`,
          keyTakeaways: [
            ".NET SDK = Compiler + MSBuild + CLI + Runtimes.",
            "CLR manages memory allocation, thread execution, and security boundaries.",
            "BCL supplies foundational cross-platform standard libraries."
          ],
          proTip: "Always use Long Term Support (LTS) SDK versions (.NET 8, .NET 10) for production enterprise systems."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Essential .NET CLI Command Center",
          subtitle: "Automating Everyday Development and CI/CD Workflows",
          content: "The dotnet CLI is cross-platform, deterministic, and scriptable for CI/CD pipelines.\n\nEvery project lifecycle follows standard progression steps:\n- 'dotnet new': Creates projects/solutions from templates (console, webapi, classlib, blazor, xunit).\n- 'dotnet restore': Downloads and verifies NuGet packages.\n- 'dotnet build': Invokes Roslyn and MSBuild to produce IL assemblies in bin/.\n- 'dotnet watch': Automatically hot-reloads and restarts your app on file changes.\n- 'dotnet publish -c Release': Creates optimized, trimmed deployment bundles.",
          codeSnippet: `# 1. Initialize Multi-Project Solution
dotnet new sln -n ECommercePlatform
dotnet new webapi -n ECommerce.Api
dotnet new classlib -n ECommerce.Core
dotnet new xunit -n ECommerce.Tests

# 2. Link Projects to Solution
dotnet sln add **/*.csproj
dotnet add ECommerce.Api/ECommerce.Api.csproj reference ECommerce.Core/ECommerce.Core.csproj

# 3. Build & Run
dotnet restore
dotnet build -c Debug
dotnet watch --project ECommerce.Api`,
          keyTakeaways: [
            "dotnet restore resolves dependencies into your global NuGet cache.",
            "dotnet watch dramatically accelerates frontend/backend API iteration.",
            "dotnet publish packages production binaries for container deployment."
          ],
          proTip: "Use 'dotnet publish -c Release -r linux-x64 --self-contained' to generate standalone container images without requiring a pre-installed host .NET runtime."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Solution Architecture & .csproj Secrets",
          subtitle: "Configuring Target Frameworks, Nullability & Implicit Usings",
          content: "Modern .NET uses SDK-Style project files (.csproj). Unlike legacy MSBuild formats that listed every single C# file explicitly, SDK-style projects automatically include all .cs files in their folder tree.\n\nKey .csproj configuration properties:\n- <TargetFramework>: Specifies target runtime version (e.g., net8.0, net9.0).\n- <Nullable>enable</Nullable>: Activates Roslyn compile-time static null flow analysis.\n- <ImplicitUsings>enable</ImplicitUsings>: Implicitly imports standard namespaces (System, System.Linq, System.Threading.Tasks, System.Collections.Generic).\n- <TreatWarningsAsErrors>true</TreatWarningsAsErrors>: Enforces zero-compiler-warning discipline in CI/CD pipelines.",
          codeSnippet: `<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Serilog.AspNetCore" Version="8.0.0" />
    <PackageReference Include="Microsoft.EntityFrameworkCore" Version="8.0.0" />
  </ItemGroup>
</Project>`,
          keyTakeaways: [
            "<Nullable>enable</Nullable> stops NullReferenceExceptions before runtime.",
            "<ImplicitUsings> eliminates repetitive using statements at the top of every file.",
            "Central Package Management (Directory.Packages.props) manages dependencies centrally."
          ],
          proTip: "Add Directory.Build.props at your repository root to enforce company-wide code analysis rules and C# language versions across all projects."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The Compilation & Execution Pipeline (IL & JIT)",
          subtitle: "How C# Source Transforms into High-Speed CPU Instructions",
          content: "When you execute 'dotnet build', the C# Roslyn compiler translates your C# source code (.cs) into Common Intermediate Language (CIL/IL) and metadata stored in a .dll assembly.\n\nWhen executed:\n1. The CLR loads the assembly metadata and IL instructions into memory.\n2. The Just-In-Time (JIT) Compiler (RyuJIT) converts IL instructions into native CPU machine code on demand.\n3. Tiered Compilation: Executes first using Tier 0 (quick unoptimized JIT) and recompiles frequently executed 'hot' loops into Tier 1 (SIMD-optimized machine code).\n4. Native AOT: Compiles C# directly to machine code during publish, enabling microsecond startup times and zero JIT overhead.",
          codeSnippet: `// C# Source Code
int CalculateDiscount(int total, int percentage) => total * percentage / 100;

/* 
// Generated Common Intermediate Language (IL)
.method public static int32 CalculateDiscount(int32 total, int32 percentage) cil managed
{
    .maxstack 2
    IL_0000: ldarg.0    // Load 'total' onto execution stack
    IL_0001: ldarg.1    // Load 'percentage' onto execution stack
    IL_0002: mul        // Multiply
    IL_0003: ldc.i4.s 100 // Push 100
    IL_0005: div        // Divide
    IL_0006: ret        // Return integer result
}
*/`,
          keyTakeaways: [
            "IL makes .NET assemblies cross-platform across x64 and ARM64 architectures.",
            "Tiered JIT optimizes hot methods dynamically based on actual runtime profiling.",
            "Native AOT delivers instant startup for serverless and container workloads."
          ],
          proTip: "Use sharpLab.io or ILSpy to inspect the IL and ASM generated by Roslyn to verify compiler optimizations."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Top-Level Statements & Minimal Entry Points",
          subtitle: "Writing Clean, Boilerplate-Free Applications in Modern C#",
          content: "C# 9 introduced Top-Level Statements, removing the legacy boilerplate of 'using System; namespace MyApp; class Program { static void Main(string[] args) { ... } }'.\n\nHow Top-Level Statements Work:\n- You write statements directly at the file root in Program.cs.\n- The Roslyn compiler automatically synthesizes the internal Program class and async Main method behind the scenes.\n- Command-line arguments remain accessible via the implicit 'args' array.\n- Clean and standard for modern ASP.NET Core Minimal APIs and worker services.",
          codeSnippet: `// Program.cs — Minimal Web API
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/", () => "Welcome to Enterprise C# Masterclass!");
app.MapGet("/items/{id:int}", (int id) => Results.Ok(new { Id = id, Name = $"Product {id}" }));

app.Run();

// Make Program accessible for integration tests
public partial class Program { }`,
          keyTakeaways: [
            "Only one file in a project can use top-level statements.",
            "The implicit 'args' variable provides access to command-line parameters.",
            "Adding 'public partial class Program { }' enables WebApplicationFactory integration testing."
          ],
          proTip: "Pair Top-Level statements with Minimal APIs to create high-throughput microservices with minimal memory footprints."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Which dotnet CLI command creates a new project or solution from a template?", options: ["dotnet create", "dotnet new", "dotnet init", "dotnet generate"], correctAnswer: 1 },
          { id: "q2", question: "What is the primary compilation output of C# code before it is run by the JIT compiler?", options: ["Native x86 Machine Code", "Common Intermediate Language (CIL / IL)", "Java Bytecode", "Assembly Language"], correctAnswer: 1 },
          { id: "q3", question: "Which CLI command compiles an application and prepares it for production deployment?", options: ["dotnet build", "dotnet pack", "dotnet publish", "dotnet deploy"], correctAnswer: 2 },
          { id: "q4", question: "What is the purpose of top-level statements introduced in C# 9?", options: ["To eliminate namespaces completely", "To allow writing executable code directly without explicit Program class and Main method boilerplate", "To compile C# directly to WebAssembly", "To make all methods public by default"], correctAnswer: 1 },
          { id: "q5", question: "Which file contains package references, framework targets, and project build properties?", options: [".sln", ".csproj", "appsettings.json", "launchSettings.json"], correctAnswer: 1 },
          { id: "q6", question: "What does the JIT (Just-In-Time) compiler do in the .NET runtime?", options: ["Translates C# source code directly to C++", "Converts Intermediate Language (IL) into native CPU instructions at runtime", "Formats code during git commits", "Downloads NuGet packages automatically"], correctAnswer: 1 },
          { id: "q7", question: "Which command restores third-party NuGet dependencies listed in your project file?", options: ["dotnet install", "dotnet restore", "dotnet update", "dotnet get"], correctAnswer: 1 },
          { id: "q8", question: "What artifact is stored inside the 'obj' folder during compilation?", options: ["Final deployment binaries", "Temporary intermediate object files and build state cache", "User configuration files", "Source code backups"], correctAnswer: 1 },
          { id: "q9", question: "How do you view all installed .NET SDK versions on your workstation?", options: ["dotnet --version", "dotnet --list-sdks", "dotnet sdk show", "dotnet info --all"], correctAnswer: 1 },
          { id: "q10", question: "Which dotnet CLI flag specifies the output directory for published binaries?", options: ["--out", "-o / --output", "--dir", "--destination"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Value Types: Numerics, Enums, Structs, Ref Structs, Tuples & DateTimes",
      detail: "Master all C# Value Types: Integer types (byte, sbyte, short, ushort, int, uint, long, ulong, nint, nuint), Floating-point types (float, double, decimal), bool, char, Enum, Struct, Ref Struct (stack-only), Tuples & Deconstruction, Nullable Value Types (T?), DateTime, DateTimeOffset, DateOnly, TimeOnly, and default values.",
      tags: ["Value Types", "Numeric Types", "Struct", "Ref Struct", "Tuples", "DateTime", "DateTimeOffset", "DateOnly"],
      key: ["Value Types vs Stack", "Ref Struct", "Tuples & Deconstruction", "DateTimeOffset & DateOnly"],
      diff: "easy",
      level: "Basic",
      res: [
        AI("Real-World: High-Precision Financial Calculations & Date Handling",
          "Processing financial transactions across global time zones: Using 'decimal' prevents floating-point rounding errors on currency balances, 'DateTimeOffset' preserves UTC offsets for international transactions, and 'readonly ref struct' slices memory without heap allocations.",
          "Analogy: A Value Type is like a dollar bill in your wallet—when you hand a copy to someone, they hold their own separate dollar bill. Mutating their copy has zero effect on yours.",
          "// Value Types & Modern Date/Time Types in C#\ndecimal transactionAmount = 1499.99m; // 128-bit precise currency\nDateTimeOffset transactionTime = DateTimeOffset.UtcNow; // UTC timestamp with offset\nDateOnly invoiceDate = new DateOnly(2026, 8, 15); // Date without time component\n\n// Tuple & Deconstruction\n(int StatusCode, string Message) result = (200, \"Success\");\nvar (code, msg) = result; // Deconstructed into individual variables",
          "Pro tip: Always use 'DateTimeOffset' or 'DateOnly/TimeOnly' instead of legacy 'DateTime' for web APIs to prevent ambiguity around server local time zones vs UTC."),
        DC("C# Built-in Value Types", "https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/built-in-types", "Microsoft"),
        YT("Value Types, Structs & Tuples in C#", "https://www.youtube.com/watch?v=fD0t_H_N0_8", "IAmTimCorey")
      ],
      prac: [
        EX("Exercism C# — Numbers & Tuples", "https://exercism.org/tracks/csharp/concepts/numbers", "Exercism", "Interactive exercises"),
        SB("Tuples and Structs Playground", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Numeric Types & Floating-Point Precision",
          subtitle: "Integers, Floats, Doubles, and Decimal Arithmetic Guarantees",
          content: "C# offers a comprehensive suite of numeric value types allocated directly on the stack:\n\n1. Signed & Unsigned Integers:\n   • byte (8-bit, 0 to 255), sbyte (8-bit signed, -128 to 127)\n   • short / ushort (16-bit), int / uint (32-bit, standard choice)\n   • long / ulong (64-bit for massive integer ranges)\n   • nint / nuint (Native-sized integer matching host OS pointer width: 32-bit on x86, 64-bit on x64).\n\n2. Floating-Point Types:\n   • float (32-bit single precision, ~6-9 digits precision, suffix 'f')\n   • double (64-bit double precision, ~15-17 digits precision, default for scientific math)\n   • decimal (128-bit fixed-point, 28-29 digits precision, suffix 'm', ideal for currency and accounting).",
          codeSnippet: `// Numeric Declarations & Suffixes
int count = 1_000_000;       // Digit separators for readability
long bigCount = 5_000_000_000L;
nint pointerSizeInt = 42;    // Native-sized integer (C# 9+)

// Floating-point precision comparison
double d1 = 0.1 + 0.2;       // 0.30000000000000004 (Binary approximation error!)
decimal m1 = 0.1m + 0.2m;    // 0.3m (Exact decimal representation!)

Console.WriteLine($"Double: {d1 == 0.3}");   // False!
Console.WriteLine($"Decimal: {m1 == 0.3m}"); // True!`,
          keyTakeaways: [
            "Use 'int' for general counters and loop bounds; use 'long' for large ID identifiers.",
            "Use 'decimal' for all financial, invoice, and currency computations.",
            "Use 'double' for graphics, physics engines, and scientific calculations."
          ],
          proTip: "Never use float or double for currency or pricing calculations because IEEE-754 binary floating-point representation causes rounding inaccuracies."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Enums, Bitwise Flags & Default Values",
          subtitle: "Strongly Typed Constants, Bitmask Operations, and Memory Defaults",
          content: "An Enum (enumeration) is a distinct value type consisting of named constants backed by an underlying integral type (int by default).\n\n1. Standard Enums: Map human-readable names to distinct discrete states.\n2. [Flags] Enums: Allow bitwise combinations (Bitmask) using power-of-two values (1, 2, 4, 8) and bitwise operators (|, &, ^, ~).\n3. Default Values: Every value type has an implicit default (0 for numerics, false for bool, '\\0' for char, and the 0-value constant for enums).",
          codeSnippet: `// Standard Enum
public enum OrderStatus
{
    Pending = 0,
    Processing = 1,
    Shipped = 2,
    Delivered = 3,
    Cancelled = 4
}

// Bitwise Flags Enum
[Flags]
public enum UserPermissions
{
    None = 0,
    Read = 1 << 0,    // 1
    Write = 1 << 1,   // 2
    Delete = 1 << 2,  // 4
    Admin = Read | Write | Delete // 7
}

// Bitwise Operations
UserPermissions user = UserPermissions.Read | UserPermissions.Write;
bool canWrite = user.HasFlag(UserPermissions.Write); // True
user &= ~UserPermissions.Write; // Remove Write permission`,
          keyTakeaways: [
            "Enums improve code readability by replacing magic numbers with named constants.",
            "Apply the [Flags] attribute when an enum variable can hold combinations of states.",
            "Always define a 0-valued enum member representing the default uninitialized state."
          ],
          proTip: "Always check flags with the 'Enum.HasFlag()' method or bitwise AND '(flags & mask) != 0' for performant permission checks."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Structs vs Ref Structs (Stack Memory Control)",
          subtitle: "Zero-GC Allocation, Memory Alignment, and Stack-Only Ref Struct Rules",
          content: "Structs are user-defined value types stored directly on the Stack (or embedded inline inside containing objects).\n\n1. Standard Structs (struct / readonly struct):\n   • Pass-by-value: Copying duplicates the data payload.\n   • Best for small (<16 bytes), short-lived, immutable mathematical models.\n\n2. Ref Structs (ref struct / readonly ref struct):\n   • Guaranteed by the C# compiler to ALWAYS reside on the Stack.\n   • CANNOT be boxed to System.Object, cannot implement standard interfaces, cannot be used inside async methods across await points, and cannot be fields of normal classes.\n   • Forms the foundation of high-performance types like Span<T> and ReadOnlySpan<T>.",
          codeSnippet: `// 1. Immutable Readonly Struct
public readonly struct Point(int x, int y)
{
    public int X { get; } = x;
    public int Y { get; } = y;
    public double DistanceFromOrigin => Math.Sqrt(X * X + Y * Y);
}

// 2. High-Performance Stack-Only Ref Struct
public readonly ref struct MemoryWindow
{
    public ReadOnlySpan<char> Buffer { get; }
    public MemoryWindow(ReadOnlySpan<char> buffer) => Buffer = buffer;

    public bool StartsWithHeader() => Buffer.StartsWith("HDR_");
}`,
          keyTakeaways: [
            "Structs eliminate Garbage Collector heap overhead when used for lightweight models.",
            "Mark structs as 'readonly struct' to prevent defensive hidden copies by the compiler.",
            "'ref struct' guarantees stack-only allocation, enabling zero-allocation memory slicing with Span<T>."
          ],
          proTip: "Use 'readonly ref struct' for high-frequency parsers and serializers to guarantee zero heap allocations in critical hot paths."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Value Tuples, Positional Deconstruction & Discards",
          subtitle: "Lightweight Multi-Value Returns Without Declaring Boilerplate Classes",
          content: "C# ValueTuples (System.ValueTuple) provide lightweight, stack-allocated data structures for returning multiple values from methods without allocating heap objects.\n\nKey Tuple Features:\n1. Named Elements: (string Name, decimal Salary) employee = (\"Sarah\", 85000m);\n2. Positional Deconstruction: Splitting tuple values into separate local variables (var (name, salary) = GetEmployee();).\n3. Discard Operator (_): Ignoring unneeded tuple return values.\n4. Custom Deconstruct Methods: Classes and records can define custom 'Deconstruct(out T1 a, out T2 b)' methods for seamless pattern matching.",
          codeSnippet: `public class StockService
{
    // Return named ValueTuple
    public (decimal CurrentPrice, decimal ChangePercent, bool IsMarketOpen) GetStockQuote(string ticker)
    {
        return (185.50m, +2.45m, true);
    }
}

// Consuming & Deconstructing Tuples
var service = new StockService();
var (price, change, isOpen) = service.GetStockQuote("MSFT");
Console.WriteLine($"Price: {price:C}, Change: {change}%");

// Discarding unneeded elements using '_'
var (currentPrice, _, _) = service.GetStockQuote("AAPL");`,
          keyTakeaways: [
            "ValueTuples are value types allocated on the Stack, avoiding heap allocations.",
            "Deconstruction extracts tuple fields directly into discrete local variables.",
            "Use the discard symbol '_' to safely ignore unneeded returned tuple elements."
          ],
          proTip: "Use ValueTuples for private/internal multi-value returns, and use Positional Records for public API contracts."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Modern Date & Time Engineering (DateTimeOffset, DateOnly, TimeOnly)",
          subtitle: "Eliminating Time Zone Bugs with Modern .NET Date Types",
          content: "Handling dates and times accurately across global web systems requires selecting the right type:\n\n1. DateTime (Legacy): Stores Date + Time + DateTimeKind (Utc, Local, Unspecified). Prone to ambiguous time zone bugs.\n2. DateTimeOffset (Modern Standard): Stores UTC timestamp + explicit UTC Offset (+05:30, -08:00). Unambiguous across global time zones.\n3. DateOnly (.NET 6+): Represents a calendar date (e.g. 2026-08-15) without time or timezone components (ideal for birthdays, invoice dates).\n4. TimeOnly (.NET 6+): Represents a time of day (e.g. 14:30:00) without a date (ideal for daily business hours and recurring alarm schedules).\n5. TimeProvider (.NET 8+): Abstract time service enabling deterministic unit testing of time-sensitive logic.",
          codeSnippet: `// 1. Unambiguous Universal Timestamp
DateTimeOffset nowUtc = DateTimeOffset.UtcNow;
DateTimeOffset userTime = DateTimeOffset.Now; // Includes local offset

// 2. Pure Calendar Date (.NET 6+)
DateOnly birthDate = new DateOnly(1995, 5, 20);
DateOnly invoiceDue = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(30));

// 3. Pure Time of Day (.NET 6+)
TimeOnly storeOpensAt = new TimeOnly(9, 0); // 09:00 AM
TimeOnly storeClosesAt = new TimeOnly(21, 30); // 09:30 PM

// 4. Nullable Value Types (T?)
DateTimeOffset? lastLogin = null;
if (lastLogin.HasValue) Console.WriteLine(lastLogin.Value);`,
          keyTakeaways: [
            "Always use DateTimeOffset for timestamps, audit logs, and external API requests.",
            "Use DateOnly for calendar dates (birthdays, scheduled due dates) to avoid accidental 12:00:00 AM time offsets.",
            "Use TimeOnly for recurring business hours and daily schedules."
          ],
          proTip: "Use the .NET 8 TimeProvider abstraction in services to easily mock DateTime.UtcNow in automated xUnit unit tests."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Which numeric type in C# provides 128-bit precision and is designed specifically for financial and currency calculations?", options: ["double", "float", "decimal", "long"], correctAnswer: 2 },
          { id: "q2", question: "Where are Value Types typically allocated when declared as local variables in methods?", options: ["Heap", "Stack", "Large Object Heap", "Pinned Object Heap"], correctAnswer: 1 },
          { id: "q3", question: "What is the primary constraint of a 'ref struct' in C#?", options: ["It cannot contain methods", "It is guaranteed to reside only on the Stack and cannot be boxed or used across async await boundaries", "It can only be used on 32-bit CPUs", "It cannot have constructors"], correctAnswer: 1 },
          { id: "q4", question: "Which date/time type introduced in .NET 6 represents a pure calendar date without any time component?", options: ["DateTime", "DateTimeOffset", "DateOnly", "TimeOnly"], correctAnswer: 2 },
          { id: "q5", question: "Why is DateTimeOffset preferred over DateTime in web APIs and database audit logs?", options: ["It consumes less memory", "It explicitly stores the UTC offset, removing time zone ambiguity across global servers", "It supports negative years", "It works without .NET runtime"], correctAnswer: 1 },
          { id: "q6", question: "What attribute enables bitwise bitmask operations on an enum?", options: ["[Bitmask]", "[Flags]", "[MultiValue]", "[Binary]"], correctAnswer: 1 },
          { id: "q7", question: "What symbol is used as a discard when deconstructing tuples?", options: ["*", "null", "_", "discard"], correctAnswer: 2 },
          { id: "q8", question: "What is the default value of an uninitialized boolean variable in C#?", options: ["null", "true", "false", "0"], correctAnswer: 2 },
          { id: "q9", question: "What is nint in modern C#?", options: ["Nullable integer", "Native-sized integer matching the pointer width of the host operating system (32-bit or 64-bit)", "Non-negative integer", "128-bit integer"], correctAnswer: 1 },
          { id: "q10", question: "What happens when you assign one struct variable to another?", options: ["Both variables point to the same memory reference", "A complete independent bit-by-bit copy of the struct value is created on the stack", "The original struct is deleted", "An exception is thrown"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Classes, Reference Types, System.Object & Object Type Hierarchy",
      detail: "Master Reference Types & Object Type Architecture in C#: Classes (Reference semantics, heap allocation, class modifiers: abstract, sealed, static, partial), System.Object root hierarchy & virtual methods (ToString, Equals, GetHashCode, GetType, MemberwiseClone, ReferenceEquals), Object types (object/System.Object, dynamic, var, anonymous types), Type Casting (Implicit/Explicit, 'as' and 'is' pattern matching), String immutability & StringBuilder, and Boxing/Unboxing memory mechanics.",
      tags: ["Classes", "Reference Types", "System.Object", "Object Types", "dynamic", "Type Casting", "Boxing", "Unboxing", "NRT"],
      key: ["Classes & Reference Semantics", "System.Object Methods (Equals, HashCode)", "Object Types (object vs dynamic vs var)", "Type Casting & Pattern Matching ('as'/'is')", "Boxing & Unboxing Mechanics"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Type Hierarchy, System.Object Contracts & Dynamic Dispatch",
          "Architecting enterprise .NET systems: 1) Every class and struct derives from System.Object, ensuring universal polymorphic capability. 2) DTO equality and collection lookups in HashSets/Dictionaries rely on robust Equals() and GetHashCode() implementations. 3) Interoperating with untyped JSON payloads or COM interop uses 'dynamic' and 'object', while high-performance code avoids boxing by utilizing strong generic typing.",
          "Analogy: System.Object is like the root trunk of a universal tree—every single leaf, branch, class, and struct in C# grows out of System.Object. A Reference Type variable is like holding the GPS coordinates to a house on the Heap rather than the physical house itself.",
          "// 1. Classes & System.Object Polymorphism\npublic class UserProfile\n{\n    public int Id { get; init; }\n    public string Name { get; init; } = string.Empty;\n    \n    // Overriding System.Object methods\n    public override string ToString() => $\"User [{Id}]: {Name}\";\n    public override bool Equals(object? obj) => obj is UserProfile other && Id == other.Id;\n    public override int GetHashCode() => HashCode.Combine(Id);\n}\n\n// 2. Object Types: object vs dynamic vs var\nobject objVal = \"Hello C#\"; // Compile-time typed as System.Object; requires casting to use string methods\ndynamic dynVal = \"Hello Dynamic\"; // Bypasses compile-time checking; resolved at runtime via DLR\nvar inferredStr = \"Hello Var\"; // Strongly-typed string inferred at compile time\n\n// 3. Safe Type Casting with Pattern Matching\nif (objVal is string str && str.Length > 0)\n{\n    Console.WriteLine($\"Safe string length: {str.Length}\");\n}",
          "Pro tip: Prefer pattern matching 'is Type variable' over the legacy 'as' operator with null checks—it performs type testing and non-null variable assignment in a single, safe, atomic operation."),
        DC("C# Types and Object Hierarchy Guide", "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/", "Microsoft Learn"),
        DC("System.Object Class Reference", "https://learn.microsoft.com/en-us/dotnet/api/system.object", "Microsoft Learn"),
        YT("Understanding C# Reference Types, Classes & System.Object", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Classes & System.Object", "https://exercism.org/tracks/csharp/concepts/classes", "Exercism", "Interactive exercises"),
        SB("Test System.Object Methods & Casting in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Classes & Reference Type Architecture",
          subtitle: "Class Declarations, Heap Allocation, and Class Modifiers (Static, Abstract, Sealed, Partial)",
          content: "A Class is a blueprint for reference type objects allocated on the managed Heap.\n\n1. Memory Model: When you instantiate a class with 'new', the CLR allocates memory on the Heap with an Object Header (SyncBlockIndex + TypeHandle pointer to method table). The variable on the stack holds the memory address pointer.\n\n2. Class Modifiers in C#:\n• static class: Cannot be instantiated, contains only static members, sealed by default (e.g. Math, Console).\n• abstract class: Incomplete base class that cannot be instantiated directly; serves as a polymorphic template for derived classes.\n• sealed class: Prevents other classes from inheriting from it, allowing the JIT compiler to optimize virtual method calls (devirtualization).\n• partial class: Allows splitting a single class definition across multiple physical files (used heavily by XAML and Roslyn Source Generators).",
          codeSnippet: `// 1. Abstract Base Class\npublic abstract class Vehicle\n{\n    public abstract string Model { get; }\n    public abstract void StartEngine();\n}\n\n// 2. Sealed Concrete Class (JIT Devirtualization optimized)\npublic sealed class ElectricCar : Vehicle\n{\n    public override string Model => "Tesla Model S";\n    public override void StartEngine() => Console.WriteLine("Electric powertrain energized.");\n}\n\n// 3. Static Utility Class\npublic static class VehicleLogger\n{\n    public static void LogInfo(string message) => Console.WriteLine($"[VEHICLE]: {message}");\n}`,
          keyTakeaways: [
            "Classes are reference types residing on the managed Heap with automatic GC lifetime.",
            "Use 'sealed' on classes not intended for inheritance to enable compiler and JIT optimizations.",
            "Abstract classes define shared contracts and reusable base functionality for derived hierarchies."
          ],
          proTip: "Mark classes as 'sealed' by default unless you explicitly design them as base classes for inheritance. This improves runtime performance and prevents fragile base class anti-patterns."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: System.Object — The Universal Root Type",
          subtitle: "Virtual Methods: ToString(), Equals(), GetHashCode(), GetType(), MemberwiseClone(), and ReferenceEquals()",
          content: "In .NET, System.Object (aliased as 'object') is the ultimate base class of all types—both reference types and value types (via boxing).\n\nCore Methods of System.Object:\n1. public virtual string ToString(): Returns string representation (defaults to fully qualified type name; override for debugging and logging).\n2. public virtual bool Equals(object? obj): Determines reference equality for classes (or value equality when overridden).\n3. public virtual int GetHashCode(): Generates a hash code for hash-based collections (Dictionary, HashSet). CRITICAL INVARIANT: If Equals(a, b) is true, then a.GetHashCode() MUST equal b.GetHashCode()!\n4. public Type GetType(): Returns runtime System.Type reflection metadata (non-virtual).\n5. protected object MemberwiseClone(): Creates a shallow copy of the current object instance.\n6. public static bool ReferenceEquals(object? a, object? b): Determines whether two variables reference the exact same heap memory address.",
          codeSnippet: `public class CustomerAccount : IEquatable<CustomerAccount>\n{\n    public int AccountNumber { get; init; }\n    public string HolderName { get; init; } = string.Empty;\n\n    // 1. ToString override for logging\n    public override string ToString() => $"Account #{AccountNumber} ({HolderName})";\n\n    // 2. Equals and IEquatable<T> for high-performance equality without boxing\n    public override bool Equals(object? obj) => Equals(obj as CustomerAccount);\n    \n    public bool Equals(CustomerAccount? other) =>\n        other is not null && AccountNumber == other.AccountNumber;\n\n    // 3. GetHashCode combined hash\n    public override int GetHashCode() => HashCode.Combine(AccountNumber);\n}`,
          keyTakeaways: [
            "Every type in .NET inherits the 6 core methods of System.Object.",
            "Always override GetHashCode() whenever overriding Equals() to prevent broken Dictionary lookups.",
            "Implement IEquatable<T> alongside Equals(object) to eliminate boxing overhead in generic collections."
          ],
          proTip: "Use HashCode.Combine(prop1, prop2, ...) in GetHashCode() to produce well-distributed, collision-resistant hash codes without manual bit-shifting."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Object Types — object vs dynamic vs var vs Anonymous Types",
          subtitle: "Compile-Time Typing, Dynamic Language Runtime (DLR), and Type Inference",
          content: "C# offers several distinct ways to declare and interact with object types:\n\n1. object (System.Object):\n   • Strongly typed at compile time as the base object.\n   • Accessing derived members requires explicit casting or pattern matching.\n\n2. dynamic (C# 4+):\n   • Bypasses compile-time type checking. Member resolution happens at runtime via the Dynamic Language Runtime (DLR).\n   • Throws RuntimeBinderException if a method/property does not exist at execution time.\n\n3. var (Implicit Typing):\n   • NOT a dynamic type! The compiler determines the exact strong type at compile-time from the right-hand initialization expression.\n\n4. Anonymous Types:\n   • Immutable reference types generated by the compiler with read-only properties (e.g. 'var user = new { Id = 1, Name = \"Dan\" };').",
          codeSnippet: `// 1. object (Requires casting to invoke specific operations)\nobject rawData = "Sample text data";\n// rawData.ToUpper(); // COMPILER ERROR: 'object' does not contain 'ToUpper'\nstring upper = ((string)rawData).ToUpper(); // Valid after cast\n\n// 2. dynamic (Runtime dispatch via DLR)\ndynamic dynData = "Sample text data";\nstring dynUpper = dynData.ToUpper(); // Compiles! Evaluated at runtime.\n\n// 3. var (Compile-time strong type inference)\nvar inferredList = new List<int> { 1, 2, 3 }; // Strongly typed as List<int>\n\n// 4. Anonymous Type (Synthesized immutable class with value equality)\nvar dto = new { TransactionId = Guid.NewGuid(), Amount = 499.50m };\nConsole.WriteLine($"DTO: {dto.Amount:C}");`,
          keyTakeaways: [
            "'var' is strongly typed at compile time; 'dynamic' defers type checking to runtime.",
            "'object' holds any value or reference type but requires type casting or pattern matching to access members.",
            "Anonymous types provide quick, immutable projection shapes for LINQ queries."
          ],
          proTip: "Avoid using 'dynamic' in high-performance code paths because DLR call-site binding incurs significant runtime CPU overhead."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Type Casting & Pattern Matching ('is' vs 'as')",
          subtitle: "Safe Downcasting, Type Testing, and Pattern Matching Expressions",
          content: "Converting between types in the object hierarchy:\n\n1. Implicit Conversion: Automatic, type-safe conversions where no data is lost (e.g. derived class to base class: 'Vehicle v = new Car();', 'int' to 'long').\n2. Explicit Casting '(TargetType)obj': Direct downcast. Throws 'InvalidCastException' at runtime if the object is not of the specified type.\n3. The 'as' Operator: Safe cast. Attempts to cast reference or nullable types; returns 'null' if the cast fails instead of throwing an exception.\n4. Pattern Matching 'is' (Modern Standard): Tests the type and assigns a strongly typed local variable in a single atomic expression ('if (obj is Employee emp) { ... }').",
          codeSnippet: `object data = "Enterprise .NET Core";\n\n// 1. Explicit Cast (Unsafe — can throw InvalidCastException)\ntry \n{\n    int number = (int)data; // Throws InvalidCastException!\n} \ncatch (InvalidCastException ex) \n{\n    Console.WriteLine($"Cast failed: {ex.Message}");\n}\n\n// 2. 'as' Operator (Safe — returns null)\nstring? text = data as string;\nif (text is not null)\n{\n    Console.WriteLine($"String length: {text.Length}");\n}\n\n// 3. Modern Pattern Matching 'is' (Recommended!)\nif (data is string { Length: > 5 } validString)\n{\n    Console.WriteLine($"Matched valid string: {validString}");\n}`,
          keyTakeaways: [
            "Use pattern matching 'is Type var' for safe downcasting and immediate variable assignment.",
            "The 'as' operator returns null on failure and only works with reference and nullable types.",
            "Avoid unchecked explicit casts '(Type)obj' to eliminate unexpected InvalidCastExceptions."
          ],
          proTip: "Use C# pattern matching with property sub-patterns ('if (obj is Order { Status: \"Paid\", Total: > 100 } order)') for expressive, null-safe domain logic."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Boxing & Unboxing Memory Mechanics",
          subtitle: "Heap Allocation Penalties and Eliminating Boxing with Generics",
          content: "Because all C# types inherit from System.Object, treating a value type as an object triggers Boxing:\n\n1. Boxing (Stack -> Heap):\n• Converts a Value Type (struct, int, enum) into a System.Object or interface reference type.\n• The CLR allocates a new object on the managed Heap, copies the struct value into the object's payload, and returns the pointer.\n• Incurs CPU allocation overhead and increases Garbage Collection pressure.\n\n2. Unboxing (Heap -> Stack):\n• Extracts the value type from the boxed object reference.\n• Requires explicit type casting and runtime CLR type verification.\n• Throws InvalidCastException if the stored type does not match the target type.",
          codeSnippet: `// 1. Boxing: Int (Value Type) wrapped in Object (Heap Reference)\nint age = 30;\nobject boxedAge = age; // Boxing allocation occurs on Heap!\n\n// 2. Unboxing: Explicit cast back to Stack\nint unboxedAge = (int)boxedAge; // Unboxed safely back to Stack!\n\n// BAD: Non-generic ArrayList causes boxing on every addition\nvar legacyList = new System.Collections.ArrayList();\nlegacyList.Add(42); // Boxing occurs on every element!\n\n// GOOD: Generic List<int> avoids boxing completely!\nvar modernList = new List<int>();\nmodernList.Add(42); // Zero boxing, stored as contiguous stack-like memory!`,
          keyTakeaways: [
            "Boxing allocates a value type onto the managed Heap as a System.Object.",
            "Unboxing verifies the runtime type and copies the raw value back to the Stack.",
            "Always use generic collections (List<T>, Dictionary<TKey, TValue>) to prevent boxing overhead."
          ],
          proTip: "Formatting strings with interpolated values ('$\"User {id}\"') automatically boxes value types if you don't use high-speed interpolated string handlers in .NET 6+."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the universal root base class of all types in .NET?", options: ["System.Type", "System.Object", "System.ValueType", "System.Class"], correctAnswer: 1 },
          { id: "q2", question: "What is the critical rule when overriding Equals() in a C# class?", options: ["You must make the class static", "You MUST also override GetHashCode() so equal objects produce equal hash codes", "You must implement IDisposable", "You must seal the class"], correctAnswer: 1 },
          { id: "q3", question: "What is the difference between 'var' and 'dynamic' in C#?", options: ["'var' is statically typed at compile time; 'dynamic' defers type checking and binding to runtime", "'var' is dynamic at runtime", "'dynamic' is faster than 'var'", "'var' can only be used with numbers"], correctAnswer: 0 },
          { id: "q4", question: "What does the 'as' operator return if the cast fails?", options: ["Throws InvalidCastException", "null", "Default value 0", "Throws NullReferenceException"], correctAnswer: 1 },
          { id: "q5", question: "What is Boxing in C# and the CLR?", options: ["Converting a reference type to a struct", "Wrapping a value type inside a System.Object allocated on the managed Heap", "Compiling code to IL", "Encrypting memory"], correctAnswer: 1 },
          { id: "q6", question: "Which class modifier prevents a class from being inherited by other classes?", options: ["abstract", "sealed", "static", "partial"], correctAnswer: 1 },
          { id: "q7", question: "What happens if you use the explicit cast (int)obj on an object containing a string?", options: ["It returns 0", "It throws InvalidCastException at runtime", "It parses the string to an integer", "It returns null"], correctAnswer: 1 },
          { id: "q8", question: "What does the object.ReferenceEquals(a, b) method check?", options: ["If their field values are equal", "If both variables point to the exact same memory address on the Heap", "If their type names match", "If their hash codes match"], correctAnswer: 1 },
          { id: "q9", question: "Why do generic collections like List<int> outperform non-generic collections like ArrayList?", options: ["They use multi-threading", "They eliminate boxing/unboxing allocations and provide compile-time type safety", "They run on the GPU", "They compress memory"], correctAnswer: 1 },
          { id: "q10", question: "What is an Anonymous Type in C#?", options: ["A type without properties", "A compiler-generated immutable reference type with read-only properties created using 'new { Prop = Val }'", "A type that has no name in IL", "A struct that cannot be copied"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. Operators, Expressions, Pattern Matching & Collection Expressions",
      detail: "Master C# Operators and Expressions: Arithmetic, Comparison, Equality, Boolean, Bitwise operators, Ternary operator (?:), Member access, Type testing (is, as, typeof, sizeof), Pattern Matching (Type, Relational, Property, Positional, Tuple, and List patterns), Collection Expressions ([1, 2, 3]) with spread operator (..), and Lambda Expressions.",
      tags: ["Operators", "Expressions", "Pattern Matching", "List Patterns", "Collection Expressions", "Spread Operator", "Lambdas"],
      key: ["Switch Expressions", "Pattern Matching Varieties", "Collection Expressions & Spread", "List Patterns"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Intelligent Rule Engine with Pattern Matching & Collection Expressions",
          "Building an automated transaction fraud detection pipeline: Using property patterns, relational patterns, and C# 12 collection expressions allows expressive multi-criteria validation rules without nested if-else spaghetti code.",
          "Analogy: Pattern matching is like a high-tech airport scanner—in a single pass, it inspects baggage weight, passenger status, and ticket route, instantly routing the passenger to the correct lounge.",
          "// Modern C# Pattern Matching & Collection Expressions\npublic record Transaction(decimal Amount, string Country, bool IsVip);\n\ndecimal CalculateFee(Transaction tx) => tx switch {\n    { IsVip: true, Amount: > 10000m } => 0.0m, // VIP high value\n    { Country: \"US\" or \"CA\", Amount: <= 500m } => 2.50m,\n    { Amount: > 5000m } => 15.00m,\n    _ => 5.00m // Default discard\n};\n\n// C# 12 Collection Expression & Spread Operator\nint[] initial = [1, 2, 3];\nint[] combined = [0, ..initial, 4, 5]; // [0, 1, 2, 3, 4, 5]",
          "Pro tip: Always include the discard '_' wildcard arm in switch expressions to ensure exhaustiveness and prevent CS8509 compiler warnings."),
        DC("C# Operators & Expressions", "https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/", "Microsoft"),
        YT("Modern Pattern Matching & C# 12 Collection Expressions", "https://www.youtube.com/watch?v=2p_v_E000Sg", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Pattern Matching", "https://exercism.org/tracks/csharp/concepts/conditionals", "Exercism", "Hands-on exercises"),
        SB("Collection Expressions Playground", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Browser sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Operators & Expression Evaluation",
          subtitle: "Arithmetic, Comparison, Bitwise, Null-Coalescing and Ternary Operators",
          content: "Operators in C# allow performing arithmetic, logical comparisons, and assignment operations on data expressions.\n\nCore Operator Categories:\n1. Arithmetic Operators: +, -, *, /, % (modulus), ++, --.\n2. Comparison & Equality: ==, !=, <, <=, >, >=.\n3. Boolean Logical: && (short-circuit AND), || (short-circuit OR), ! (NOT).\n4. Bitwise Operators: & (AND), | (OR), ^ (XOR), ~ (complement), << (left shift), >> (signed right shift), >>> (unsigned right shift in C# 11+).\n5. Ternary Conditional Operator (condition ? trueVal : falseVal): Concise inline conditional assignment.",
          codeSnippet: `// 1. Short-Circuit Logical Evaluation
string? apiKey = "SECRET_12345";
// 'apiKey.Length' is evaluated ONLY if 'apiKey != null'
if (apiKey != null && apiKey.Length > 10)
{
    Console.WriteLine("API key has valid format");
}

// 2. Ternary Operator Expression
decimal balance = 150.00m;
string accountTier = balance >= 1000m ? "Premium" : "Standard";

// 3. Null-Coalescing Assignment (??=)
List<string>? logs = null;
logs ??= []; // Initializes empty list ONLY if logs is null!
logs.Add("Application started");`,
          keyTakeaways: [
            "Short-circuit operators (&&, ||) prevent unnecessary or unsafe secondary evaluations.",
            "Ternary operator provides concise expression-based value assignment.",
            "Null-coalescing assignment (??=) initializes variables only when they are currently null."
          ],
          proTip: "Use unsigned right shift '>>>' in C# 11+ for cryptographic bit-shifting operations without sign extension bugs."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Type Testing & Modern Pattern Matching (is & as)",
          subtitle: "Declaration, Type, Relational, and Logical Pattern Combinators",
          content: "Pattern matching tests whether an expression matches a specific shape and extracts values in a single expressive statement.\n\nPattern Matching Varieties:\n1. Type Pattern: if (obj is string text) -> Validates type and casts in one step.\n2. Relational Pattern: value is > 0 and <= 100 -> Tests comparison ranges directly.\n3. Logical Pattern Combinators (and, or, not): if (ch is not (' ' or '\\t' or '\\n')) -> Combines patterns cleanly.\n4. Null Pattern: if (user is not null) -> Cleaner alternative to 'user != null'.",
          codeSnippet: `public static string ClassifyMeasurement(double value) => value switch
{
    < 0.0 => "Below Zero (Negative)",
    0.0 => "Absolute Zero",
    > 0.0 and <= 100.0 => "Normal Range",
    > 100.0 and <= 500.0 => "Elevated Warning",
    _ => "Critical Danger Threshold"
};

// Type pattern + logical combinators
public static void ProcessData(object item)
{
    if (item is string text and { Length: > 5 })
    {
        Console.WriteLine($"Long string detected: {text}");
    }
    else if (item is int count and > 0)
    {
        Console.WriteLine($"Positive count: {count}");
    }
}`,
          keyTakeaways: [
            "The 'is' pattern performs type validation and variable extraction simultaneously.",
            "Relational patterns (<, <=, >, >=) simplify boundary checks.",
            "Logical combinators ('and', 'or', 'not') enable natural-language-like pattern expressions."
          ],
          proTip: "Use 'if (obj is not null)' instead of 'if (obj != null)' because 'is not null' guarantees calling the compiler null check without invoking overridden '==' operators."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Property Patterns, Positional Patterns & Switch Expressions",
          subtitle: "Deep Object Inspection and Value-Returning Switch Syntax",
          content: "Switch expressions (C# 8+) transform verbose switch statements into clean, value-returning functional expressions.\n\nAdvanced Patterns in Switch Expressions:\n1. Property Patterns: Matches on nested properties of an object (e.g. { Address: { Country: \"US\" } }).\n2. Positional Patterns: Deconstructs tuples or positional records directly.\n3. Guard Clauses ('when'): Appends arbitrary boolean logic conditions to pattern arms.\n4. Discard Wildcard ('_'): Serves as the exhaustive fallback arm.",
          codeSnippet: `public record Customer(string Name, bool IsVip, string Country);
public record Order(Customer Buyer, decimal Subtotal);

public class PricingEngine
{
    public decimal CalculateShipping(Order order) => order switch
    {
        // Property pattern with nested object inspection
        { Buyer: { IsVip: true }, Subtotal: >= 100m } => 0.0m, // Free shipping
        { Buyer: { Country: "US" or "CA" }, Subtotal: > 50m } => 5.0m,
        { Subtotal: > 200m } when order.Buyer.Country != "Restricted" => 8.0m, // 'when' guard
        _ => 15.0m // Default discard
    };

    // Tuple Positional Pattern
    public string Quadrant((int x, int y) point) => point switch
    {
        (0, 0) => "Origin",
        ( > 0, > 0) => "Quadrant 1",
        ( < 0, > 0) => "Quadrant 2",
        ( < 0, < 0) => "Quadrant 3",
        ( > 0, < 0) => "Quadrant 4",
        _ => "On Axis Boundary"
    };
}`,
          keyTakeaways: [
            "Switch expressions return values directly without explicit break or return statements.",
            "Property patterns inspect nested properties of objects effortlessly.",
            "Positional patterns evaluate tuples and records using positional deconstruction."
          ],
          proTip: "Always order switch expression arms from most specific to least specific because the compiler evaluates pattern matches top-to-bottom."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: List Patterns & Slice Matching in C# 11",
          subtitle: "Matching Sequences, Elements, and Slices with List Patterns",
          content: "C# 11 introduced List Patterns, allowing pattern matching on sequences, arrays, and lists.\n\nList Pattern Syntax:\n1. Exact Matching: [1, 2, 3] matches an array with exactly three elements with values 1, 2, and 3.\n2. Discard Pattern: [_, _, 0] matches any three-element sequence ending in 0.\n3. Slice Pattern (..): Matches zero or more elements anywhere in the sequence ([1, .., 9]).\n4. Variable Capture in Slices: [var first, .. var middle, var last] captures sub-ranges into slices.",
          codeSnippet: `public static string AnalyzeCsvRow(string[] row) => row switch
{
    ["GET", var path, "200"] => $"Successful HTTP GET to {path}",
    ["POST", var path, "201"] => $"Resource created at {path}",
    [_, _, "500"] => "Internal Server Error occurred",
    ["HEADER", .. var items, "FOOTER"] => $"Framed payload with {items.Length} body items",
    [] => "Empty Row",
    _ => "Unrecognized row format"
};

// Testing list patterns
string[] logEntry = ["GET", "/api/products", "200"];
Console.WriteLine(AnalyzeCsvRow(logEntry)); // Successful HTTP GET to /api/products`,
          keyTakeaways: [
            "List patterns match sequences against exact values, discards, and relational rules.",
            "The slice operator (..) matches zero or more elements in a sequence.",
            "You can capture sub-slices directly into local variables during pattern matching."
          ],
          proTip: "Use List Patterns for parsing CSV lines, log formats, command-line arguments, and protocol packet headers cleanly."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Collection Expressions & Spread Operator in C# 12",
          subtitle: "Unified Syntax for Arrays, Spans, Lists, and Collections",
          content: "C# 12 revolutionized collection initialization with Collection Expressions.\n\nWhy Collection Expressions are a Game Changer:\n1. Unified Syntax: Uses square brackets '[ ... ]' to initialize arrays (int[]), lists (List<T>), spans (Span<T>), hashsets (HashSet<T>), and immutable collections.\n2. Spread Operator (..): Flattens existing collections inline into the new collection expression.\n3. Compiler Optimizations: Roslyn allocates the exact optimal capacity behind the scenes, eliminating array resizing overhead.",
          codeSnippet: `// 1. Unified Collection Initialization ([ ... ])
int[] array = [1, 2, 3, 4];
List<string> names = ["Alice", "Bob", "Charlie"];
ReadOnlySpan<byte> header = [0x48, 0x54, 0x54, 0x50]; // Zero heap allocation!

// 2. Spread Operator (..) Flattens Collections Inline
int[] lowScores = [10, 20, 30];
int[] highScores = [80, 90, 100];
int[] allScores = [0, ..lowScores, 50, ..highScores, 110];
// Result: [0, 10, 20, 30, 50, 80, 90, 100, 110]

// 3. Default Lambda Parameters (C# 12)
var increment = (int value, int step = 1) => value + step;
Console.WriteLine(increment(10));    // 11
Console.WriteLine(increment(10, 5)); // 15`,
          keyTakeaways: [
            "Collection expressions ([]) provide a single clean syntax across Arrays, Lists, and Spans.",
            "The spread operator (..) merges collections inline without calling Concat() or AddRange().",
            "C# 12 also introduced default parameter values for lambda expressions."
          ],
          proTip: "Default to using collection expressions ([]) for all collection initializations in modern C# codebases."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "How are collection expressions initialized in modern C# 12?", options: ["new Collection() { 1, 2 }", "[1, 2, 3]", "List.Of(1, 2, 3)", "array(1, 2, 3)"], correctAnswer: 1 },
          { id: "q2", question: "What does the spread operator (..) do inside a C# 12 collection expression?", options: ["Deletes elements", "Flattens elements from an existing collection inline into the new collection", "Multiplies numbers", "Splits string by whitespace"], correctAnswer: 1 },
          { id: "q3", question: "What symbol serves as the fallback discard pattern in switch expressions?", options: ["*", "default", "_", "null"], correctAnswer: 2 },
          { id: "q4", question: "What is the primary advantage of switch expressions over traditional switch statements?", options: ["They run asynchronously", "They return a value directly, are more concise, and enforce compiler exhaustiveness checks", "They run on a background thread", "They only eliminate break statements"], correctAnswer: 1 },
          { id: "q5", question: "Which pattern matches an object based on properties of the object?", options: ["Type pattern", "Property pattern", "Relational pattern", "Positional pattern"], correctAnswer: 1 },
          { id: "q6", question: "What does the relational pattern in C# allow you to evaluate directly in pattern matches?", options: ["Comparing string length only", "Evaluating comparison operators (<, <=, >, >=) directly", "Database foreign keys", "Class inheritance tree"], correctAnswer: 1 },
          { id: "q7", question: "What do List Patterns introduced in C# 11 allow developers to do?", options: ["Sort lists automatically", "Match sequences and arrays against patterns including element values, discards, and slice operators (..)", "Convert lists to JSON", "Increase list capacity"], correctAnswer: 1 },
          { id: "q8", question: "What does short-circuit evaluation in (a && b) guarantee?", options: ["If 'a' is false, 'b' is never evaluated", "Both 'a' and 'b' always execute concurrently", "Memory is cleared", "An exception is thrown"], correctAnswer: 0 },
          { id: "q9", question: "What operator tests if an object is compatible with a given type and extracts it into a variable in one step?", options: ["is", "as", "typeof", "sizeof"], correctAnswer: 0 },
          { id: "q10", question: "What compiler warning occurs when a switch expression is missing cases and has no discard wildcard?", options: ["CS0161", "CS8509 (The switch expression does not handle all possible inputs / not exhaustive)", "CS0029", "No warning occurs"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "5. Conditional Statements, Loops, Jump Statements & Checked/Unchecked Math",
      detail: "Master control structures: Conditional branching (if, else if, else, switch), Loop statements (for, foreach, while, do-while, await foreach with IAsyncEnumerable), Jump statements (break, continue, return, ref return, goto), Index and Range operators (^1, 1..4), and Checked/Unchecked overflow math blocks.",
      tags: ["Control Flow", "Loops", "Jump Statements", "Checked Unchecked", "await foreach", "Index and Range"],
      key: ["Loop Mechanics & foreach", "Jump Statements & ref return", "Index (^1) & Range (1..4)", "Checked vs Unchecked"],
      diff: "easy",
      level: "Basic",
      res: [
        AI("Real-World: Resilient Batch Processing Loop & Overflow Protection",
          "Processing financial batch files: Using 'checked' prevents silent integer overflow corruption on massive balance totals, while 'await foreach' streams gigabytes of rows asynchronously with low memory footprint.",
          "Analogy: A checked block is like an elevator with an active weight sensor—if total weight exceeds the safety limit, it immediately sounds an alarm (OverflowException) instead of silently breaking cables.",
          "// Checked Arithmetic & Index/Range Operators\ntry {\n    checked {\n        int max = int.MaxValue;\n        int overflowed = max + 1; // Throws OverflowException immediately!\n    }\n} catch (OverflowException) {\n    Console.WriteLine(\"Arithmetic overflow intercepted safely!\");\n}\n\n// Index (^1) and Range (1..3)\nstring[] fruits = [\"Apple\", \"Banana\", \"Cherry\", \"Date\"];\nstring lastFruit = fruits[^1]; // \"Date\"\nstring[] middle = fruits[1..3]; // [\"Banana\", \"Cherry\"]",
          "Pro tip: Keep arithmetic 'checked' in security-critical calculation libraries to prevent integer overflow vulnerabilities."),
        DC("C# Iteration & Jump Statements", "https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/iteration-statements", "Microsoft"),
        YT("Index and Range Operators in C#", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "IAmTimCorey")
      ],
      prac: [
        EX("Exercism C# — Loops & Control Flow", "https://exercism.org/tracks/csharp/concepts/for-loops", "Exercism", "Practice exercises"),
        SB("Test Checked Math in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Interactive sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Conditional Branching & Short-Circuiting",
          subtitle: "Decision Making with if, else, Ternary Operators, and Boolean Evaluation",
          content: "Conditional branching controls program execution based on runtime state evaluation.\n\nKey Concepts in Conditional Flow:\n1. Boolean Expressions: Statements that evaluate strictly to true or false.\n2. Short-Circuit Evaluation: The logical AND (&&) and OR (||) operators optimize evaluation. For (A && B), if A is false, B is NOT evaluated. For (A || B), if A is true, B is NOT evaluated.\n3. Ternary Operator (condition ? trueVal : falseVal): Inline conditional expression returning a value directly.",
          codeSnippet: `decimal accountBalance = 1250.50m;
bool isAccountActive = true;

if (isAccountActive && accountBalance >= 1000m)
{
    Console.WriteLine("Account status: Premium Active");
}
else if (isAccountActive && accountBalance > 0m)
{
    Console.WriteLine("Account status: Standard Active");
}
else
{
    Console.WriteLine("Account status: Suspended or Overdrawn");
}`,
          keyTakeaways: [
            "Conditional statements dictate the execution path based on boolean conditions.",
            "Short-circuit evaluation (&&, ||) avoids unnecessary or unsafe secondary evaluations.",
            "Ternary operators provide concise inline value assignment."
          ],
          proTip: "Use short-circuit evaluation as a safety guard to prevent NullReferenceExceptions before calling methods on potential null objects."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Loops, Iteration & Index / Range Expressions",
          subtitle: "For, Foreach, While, Do-While, Index (^1) and Range (1..4) Operators",
          content: "Iteration statements repeat a block of code until a condition is satisfied. C# offers four primary loop structures, supplemented by C# 8+ Index and Range operators and C# 12 Collection Expressions.\n\nLoop Mechanics:\n1. for loop: Ideal when the total number of iterations or array index manipulation is known beforehand.\n2. foreach loop: Safely iterates over any collection implementing IEnumerable or IEnumerable<T> without risking index-out-of-bounds errors.\n3. while loop: Evaluates condition BEFORE executing loop body (0 or more times).\n4. do-while loop: Evaluates condition AFTER executing loop body (guaranteed to run at least ONCE).\n5. Index (^1) & Range (1..4): Index from end (^1 = last item) and slice sub-arrays easily.",
          codeSnippet: `int[] scores = [85, 92, 78, 95, 88];

foreach (int score in scores)
{
    if (score < 80) continue; // Skip rest of iteration
    Console.WriteLine($"High Score: {score}");
}

// Index (^ operator) and Range (.. operator)
int lastScore = scores[^1]; // ^1 means scores[scores.Length - 1] = 88
int[] middleScores = scores[1..4]; // Slices index 1 to 3: [92, 78, 95]`,
          keyTakeaways: [
            "foreach provides read-only, safe collection iteration without index tracking.",
            "do-while loops are guaranteed to execute at least once regardless of the condition.",
            "Index (^1) targets items from the end; Range (1..4) creates concise slice views."
          ],
          proTip: "Never modify a collection (adding/removing items) directly inside a 'foreach' loop over that same collection, or InvalidOperationException will be thrown."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Jump Statements (break, continue, return, ref return, goto)",
          subtitle: "Controlling Execution Flow and High-Performance Ref Returns",
          content: "Jump statements immediately transfer control to another point in the program:\n\n1. break: Immediately terminates the innermost loop or switch statement.\n2. continue: Skips the remainder of the current loop iteration and proceeds to the next condition test.\n3. return: Exits the current method, optionally returning a value.\n4. ref return: Returns a reference to a variable rather than a copied value, enabling zero-copy mutations of array or struct elements.\n5. goto: Jumps to a labeled statement (primarily used in complex switch statement fall-through cases).",
          codeSnippet: `public class DataGrid
{
    private int[] _matrix = [10, 20, 30, 40, 50];

    // Ref Return: Returns a reference directly into the internal array!
    public ref int FindElement(int target)
    {
        for (int i = 0; i < _matrix.Length; i++)
        {
            if (_matrix[i] == target)
                return ref _matrix[i]; // Return reference to internal slot
        }
        throw new InvalidOperationException("Element not found");
    }
}

// Consuming Ref Return
var grid = new DataGrid();
ref int slot = ref grid.FindElement(30);
slot = 999; // Mutates the internal array in-place without copying!`,
          keyTakeaways: [
            "break exits a loop immediately; continue skips to the next iteration.",
            "ref return returns a direct reference to a variable or array element without copying.",
            "Use ref returns in high-performance engines to mutate large struct elements in-place."
          ],
          proTip: "Use 'ref readonly return' when you want caller methods to inspect a large struct without memory copying while blocking caller mutation."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Checked vs Unchecked Arithmetic Contexts",
          subtitle: "Preventing Silent Integer Overflow and Underflow Vulnerabilities",
          content: "In C#, integral arithmetic operations are 'unchecked' by default for performance reasons. If an integer exceeds its maximum capacity, it silently wraps around to negative values without throwing an error.\n\nChecked vs Unchecked:\n1. checked block: Forces the CLR to validate arithmetic bounds. If an operation overflows, an OverflowException is thrown immediately.\n2. unchecked block: Suppresses overflow checking, allowing wrap-around behavior (useful in custom hash code algorithms).\n3. Project-wide Flag: You can enable <CheckForOverflowUnderflow>true</CheckForOverflowUnderflow> in .csproj.",
          codeSnippet: `// 1. Unchecked (Default) — Silent Overflow!
int max = int.MaxValue; // 2,147,483,647
int wrapped = max + 1;  // Silently wraps to -2,147,483,648!

// 2. Checked Block — Safety Guaranteed!
try
{
    checked
    {
        int safeMax = int.MaxValue;
        int result = safeMax + 1; // Throws OverflowException!
    }
}
catch (OverflowException ex)
{
    Console.WriteLine($"Overflow detected safely: {ex.Message}");
}`,
          keyTakeaways: [
            "C# integer arithmetic is unchecked by default to maximize CPU throughput.",
            "The 'checked' keyword ensures arithmetic overflows throw an immediate OverflowException.",
            "Use 'checked' blocks in financial calculations, billing services, and cryptographic checks."
          ],
          proTip: "Use 'checked' when parsing user input numbers to prevent integer truncation and buffer overflow vulnerabilities."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Async Streams & 'await foreach' (IAsyncEnumerable)",
          subtitle: "Asynchronous Streaming of Data Rows with Minimal Memory Usage",
          content: "C# 8 introduced Async Streams via IAsyncEnumerable<T>, combining async/await with yield return.\n\nWhy Async Streams are Essential:\n- Traditional async Task<List<T>> forces an API to download an entire dataset into memory before returning.\n- Async Streams (IAsyncEnumerable<T>) stream records one-by-one as they arrive from the database or network socket.\n- Consumed using the 'await foreach' loop syntax.",
          codeSnippet: `// 1. Producing an Async Stream
public async IAsyncEnumerable<int> GenerateDataStreamAsync([System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken ct = default)
{
    for (int i = 1; i <= 5; i++)
    {
        await Task.Delay(200, ct); // Simulate asynchronous database/network fetch
        yield return i; // Yields item as soon as it is available!
    }
}

// 2. Consuming an Async Stream with 'await foreach'
await foreach (int number in GenerateDataStreamAsync())
{
    Console.WriteLine($"Received streamed item: {number}");
}`,
          keyTakeaways: [
            "IAsyncEnumerable<T> allows streaming data asynchronously item by item.",
            "Consumed using the 'await foreach' loop construct.",
            "Eliminates memory spikes when processing massive database query results."
          ],
          proTip: "Always pass a CancellationToken with [EnumeratorCancellation] in async stream producers so callers can cancel active stream loops cleanly."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Which loop guarantees execution of its code block at least once?", options: ["for", "while", "do-while", "foreach"], correctAnswer: 2 },
          { id: "q2", question: "What does the 'checked' keyword do in C# arithmetic operations?", options: ["Converts integers to floats", "Causes arithmetic overflows to throw an OverflowException instead of silently wrapping around", "Rounds numbers to 2 decimal places", "Formats numbers as currency"], correctAnswer: 1 },
          { id: "q3", question: "What does the Index expression '^1' represent in C# 8+?", options: ["First element", "Element at index -1", "The last element of the sequence", "Null pointer"], correctAnswer: 2 },
          { id: "q4", question: "What interface is consumed using the 'await foreach' loop construct?", options: ["IEnumerable<T>", "IAsyncEnumerable<T>", "IQueryable<T>", "IList<T>"], correctAnswer: 1 },
          { id: "q5", question: "What does the Range expression '1..4' slice from an array?", options: ["Elements from index 1 up to (but not including) index 4", "Elements 1 and 4 only", "First 4 elements", "All elements except 1 and 4"], correctAnswer: 0 },
          { id: "q6", question: "What does the 'continue' keyword do inside a loop?", options: ["Terminates the loop", "Skips the rest of current iteration and proceeds to next iteration", "Restarts the whole program", "Returns null"], correctAnswer: 1 },
          { id: "q7", question: "What happens if you modify a List<T> (adding/removing items) while iterating over it in a foreach loop?", options: ["Items are added safely", "An InvalidOperationException is thrown at runtime", "The loop runs backwards", "GC runs"], correctAnswer: 1 },
          { id: "q8", question: "What does 'ref return' allow a method to do?", options: ["Return multiple values", "Return a reference to a variable/array slot rather than copying its value", "Return an async task", "Return an interface"], correctAnswer: 1 },
          { id: "q9", question: "What is the default arithmetic behavior in C# when an integer exceeds its maximum range without a checked block?", options: ["Throws OutOfMemoryException", "Silently overflows and wraps around to negative values", "Sets value to 0", "Halts execution"], correctAnswer: 1 },
          { id: "q10", question: "Which statement terminates a switch or loop block immediately?", options: ["stop", "exit", "break", "halt"], correctAnswer: 2 }
        ]
      }
    },
    {
      title: "6. Program Structure: Namespaces, Global Usings & Top-Level Statements",
      detail: "Master modern C# program architecture: Namespaces, File-Scoped Namespaces (C# 10), Global Usings (global using), Implicit Usings, Target-Typed new expressions (C# 9), Type Aliases for any type (C# 12), and Clean Solution Organization.",
      tags: ["Namespaces", "File-Scoped Namespaces", "Global Usings", "Target-Typed new", "Type Aliases", "Program Structure"],
      key: ["File-Scoped Namespaces", "Global Usings", "Target-Typed new", "Type Aliases (using Alias =)"],
      diff: "easy",
      level: "Basic",
      res: [
        AI("Real-World: Clean Architecture Solution Organization in .NET 8/9",
          "Organizing an enterprise microservice: Using File-Scoped Namespaces removes unnecessary indentation tabs across all 500 domain files, Global Usings consolidates common framework dependencies into a single Usings.cs file, and Target-Typed new reduces syntactic noise.",
          "Analogy: Global Usings is like stocking the central spice cabinet in a restaurant kitchen—every chef can use salt, pepper, and olive oil without carrying individual bottles to every station.",
          "// 1. File-Scoped Namespace (C# 10) — Zero indentation nesting!\nnamespace OrderService.Domain.Entities;\n\n// 2. Target-Typed New (C# 9)\npublic class Order\n{\n    public List<string> Items { get; set; } = new(); // Inferred as List<string>\n}\n\n// 3. Type Alias for Any Type (C# 12)\nusing Coordinate = (double Latitude, double Longitude);",
          "Pro tip: Create a single 'GlobalUsings.cs' file in your project containing all common 'global using' directives to keep code files clean and focused."),
        DC("C# Namespaces & Organization", "https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/namespaces", "Microsoft"),
        YT("C# 10 & 12 Clean Code Features", "https://www.youtube.com/watch?v=0pL06v_Y2_0", "Nick Chapsas")
      ],
      prac: [
        EX("Exercism C# — Namespaces & Organization", "https://exercism.org/tracks/csharp", "Exercism", "Practice exercises"),
        SB("Test File-Scoped Namespaces in .NET Fiddle", "https://dotnetfiddle.net/", "dotnetfiddle.net", "Interactive sandbox")
      ],
      cert: [],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Namespaces & File-Scoped Namespaces (C# 10)",
          subtitle: "Eliminating Indentation Boilerplate and Organizing Domain Code",
          content: "Namespaces organize code into logical scopes and prevent type name collisions across large solutions.\n\n1. Traditional Block-Scoped Namespaces: Required enclosing all class code in curly braces 'namespace MyApp { class User { } }', wasting horizontal screen space.\n2. File-Scoped Namespaces (C# 10+): Declared once at the top of the file 'namespace MyApp.Core.Domain;' — applies to the entire file with zero indentation nesting.",
          codeSnippet: `// Modern C# 10+ File-Scoped Namespace
namespace ECommerce.Core.Services;

public class OrderService
{
    public void ProcessOrder(int orderId)
    {
        Console.WriteLine($"Processing order {orderId}");
    }
}`,
          keyTakeaways: [
            "File-scoped namespaces eliminate one level of indentation across all C# files.",
            "Only one file-scoped namespace declaration is permitted per file.",
            "Standardizes clean file formatting across modern .NET projects."
          ],
          proTip: "Configure '.editorconfig' with 'csharp_style_namespace_declarations = file_scoped' to automatically enforce file-scoped namespaces across your team."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Global Usings & Implicit Usings",
          subtitle: "Centralizing Namespace Imports Across Entire Projects",
          content: "C# 10 introduced Global Usings to eliminate repetitive 'using' statements at the top of every C# file.\n\n1. Global Usings ('global using'): Prefixing a using directive with 'global' applies that import across every file in the compiled project.\n2. Implicit Usings (<ImplicitUsings>enable</ImplicitUsings>): Automatically includes standard namespaces (System, System.Linq, System.Threading.Tasks, System.Collections.Generic) via MSBuild.\n3. Best Practice: Consolidate all project-wide global usings into a single file named 'GlobalUsings.cs'.",
          codeSnippet: `// GlobalUsings.cs — Project-wide namespace imports
global using System;
global using System.Collections.Generic;
global using System.Linq;
global using System.Threading;
global using System.Threading.Tasks;
global using Microsoft.Extensions.Logging;
global using ECommerce.Core.Entities;
global using ECommerce.Core.Interfaces;`,
          keyTakeaways: [
            "Global usings make namespaces accessible across all files in the project.",
            "Implicit usings automatically import fundamental .NET BCL namespaces.",
            "Keeps business logic files clean and uncluttered by using statements."
          ],
          proTip: "Use 'global using static System.Math;' to make static helper methods (Sqrt, Max, Min) available project-wide without class prefixes."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Target-Typed New Expressions (C# 9)",
          subtitle: "Concise Object Instantiation Without Redundant Type Name Repetition",
          content: "C# 9 introduced Target-Typed New Expressions ('new()'). When the type of the variable is explicitly declared on the left-hand side, you do not need to repeat the type name after 'new'.\n\nWhen to Use Target-Typed New:\n- Field and property initializers.\n- Method arguments where the parameter type is known.\n- Return statements where the return type is declared on the method header.",
          codeSnippet: `// 1. Property & Field Initializers
public class Company
{
    // Inferred as Dictionary<int, List<Employee>>
    private readonly Dictionary<int, List<string>> _departments = new();
    
    // Inferred as UserSettings
    public UserSettings Settings { get; set; } = new("Dark", 14);
}

// 2. Method Invocations
public void RegisterClient(HttpClient client) { }

// Calling method with target-typed new
RegisterClient(new());`,
          keyTakeaways: [
            "Target-typed new ('new()') removes redundant type repetitions.",
            "Allowed only when the target type is unambiguous to the Roslyn compiler.",
            "Cannot be used with implicit typing ('var x = new();' is invalid)."
          ],
          proTip: "Use 'var x = new Dictionary<int, string>();' OR 'Dictionary<int, string> x = new();' — never repeat the type name twice!"
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Type Aliases for Any Type in C# 12",
          subtitle: "Creating Expressive Aliases for Tuples, Arrays, and Complex Generics",
          content: "C# 12 expanded the 'using' alias directive to support any type, including tuples, array types, pointer types, and complex generic structures.\n\nWhy Type Aliases Improve Domain Modeling:\n- Replaces verbose tuple signatures '(double Lat, double Lng)' with domain terms like 'GeoCoordinate'.\n- Replaces deep generic dictionary types 'Dictionary<string, List<Task<Result>>>' with readable names.\n- Can be combined with 'global using' for solution-wide domain naming.",
          codeSnippet: `// C# 12 Type Aliases (File or Global scope)
using GeoPoint = (double Latitude, double Longitude);
using GradeMap = System.Collections.Generic.Dictionary<string, System.Collections.Generic.List<int>>;

public class MapService
{
    public double CalculateDistance(GeoPoint start, GeoPoint end)
    {
        return Math.Sqrt(Math.Pow(end.Latitude - start.Latitude, 2) + Math.Pow(end.Longitude - start.Longitude, 2));
    }
}`,
          keyTakeaways: [
            "C# 12 allows creating aliases for tuples, arrays, and complex generic types.",
            "Aliases can be scoped to a single file or made project-wide using 'global using'.",
            "Improves readability without needing to declare full wrapper classes."
          ],
          proTip: "Use tuple type aliases for internal calculation helpers where creating a full record class would be excessive."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Solution Architecture Best Practices in Modern .NET",
          subtitle: "Clean Architecture, Central Package Management, and Solution Filters",
          content: "Professional .NET engineering requires disciplined solution structure:\n\n1. Clean Architecture Onion Layers:\n   • Domain / Core: Pure enterprise entities and interfaces (Zero external dependencies).\n   • Application: Use cases, CQRS commands/queries, business workflows.\n   • Infrastructure: Database (EF Core), message queues, external API clients.\n   • Presentation / API: ASP.NET Core Minimal APIs / Controllers.\n2. Central Package Management (CPM): A single Directory.Packages.props file at the root locks NuGet versions across all projects.",
          codeSnippet: `<!-- Directory.Packages.props (Central Package Management) -->
<Project>
  <PropertyGroup>
    <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>
  </PropertyGroup>
  <ItemGroup>
    <PackageVersion Include="Microsoft.EntityFrameworkCore" Version="8.0.0" />
    <PackageVersion Include="MediatR" Version="12.2.0" />
    <PackageVersion Include="FluentValidation" Version="11.8.0" />
  </ItemGroup>
</Project>`,
          keyTakeaways: [
            "Clean Architecture enforces inward dependency flow toward the Core Domain.",
            "Central Package Management prevents dependency version mismatch bugs across multi-project solutions.",
            "Directory.Build.props centralizes compiler settings for the entire solution."
          ],
          proTip: "Enable Central Package Management in all multi-project enterprise solutions to make dependency upgrades seamless and safe."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the syntax for a file-scoped namespace introduced in C# 10?", options: ["namespace MyApp;", "namespace { MyApp }", "using namespace MyApp;", "file namespace MyApp;"], correctAnswer: 0 },
          { id: "q2", question: "What keyword makes a using directive apply across all files in the compiled project?", options: ["public", "global", "static", "all"], correctAnswer: 1 },
          { id: "q3", question: "Can 'var' be used with target-typed new (e.g., 'var x = new();')?", options: ["Yes", "No, because the compiler cannot infer the target type", "Only in C# 12", "Only for classes"], correctAnswer: 1 },
          { id: "q4", question: "What feature introduced in C# 12 allows creating aliases for tuples and complex types?", options: ["typealias", "using Alias = (int x, int y);", "typedef", "define"], correctAnswer: 1 },
          { id: "q5", question: "What is the recommended file name to store project-wide global using directives?", options: ["Program.cs", "GlobalUsings.cs", "Imports.cs", "Usings.json"], correctAnswer: 1 },
          { id: "q6", question: "What does <ImplicitUsings>enable</ImplicitUsings> in .csproj do?", options: ["Removes all using statements", "Automatically imports fundamental BCL namespaces like System, System.Linq, and System.Collections.Generic", "Disables compiler warnings", "Imports third-party libraries"], correctAnswer: 1 },
          { id: "q7", question: "Which layer in Clean Architecture should have zero dependencies on databases or UI frameworks?", options: ["Presentation", "Infrastructure", "Domain / Core", "Web API"], correctAnswer: 2 },
          { id: "q8", question: "What file enables Central Package Management across an entire .NET solution?", options: ["packages.config", "Directory.Packages.props", "nuget.config", "appsettings.json"], correctAnswer: 1 },
          { id: "q9", question: "How many file-scoped namespace declarations can exist in a single C# file?", options: ["Exactly one", "Up to 5", "Unlimited", "Zero"], correctAnswer: 0 },
          { id: "q10", question: "What does target-typed new enable when calling methods with known parameter types (e.g., 'Process(new())')?", options: ["Instantiates the expected parameter type directly without repeating its class name", "Compiles to C++", "Creates a null object", "Allocates memory on GPU"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
