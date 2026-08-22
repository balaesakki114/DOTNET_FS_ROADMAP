import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./efHelpers";

export const EF_PHASE_2: Phase = {
  label: "Phase 2 — LINQ Queries, Change Tracking, Loading & Bulk Operations",
  subs: [
    {
      title: "1. LINQ Translation Internals, Expression Trees & Raw SQL Integration",
      detail: "Master the LINQ query execution pipeline: Expression Tree compilation, Server vs Client evaluation rules, IQueryable<T> vs IEnumerable<T> execution boundaries, EF.Functions (Like, Collate, FreeText, DateDiff), Raw SQL queries with FromSqlInterpolated, SqlQuery<T> for unmapped scalar/DTO projections (EF Core 8/9), executing stored procedures, database functions (HasDbFunction), and mapping SQL database views to keyless entity types.",
      tags: ["LINQ", "Expression Trees", "IQueryable", "FromSqlInterpolated", "SqlQuery", "EF.Functions", "Stored Procedures", "Keyless Entities", "Raw SQL"],
      key: ["Expression Tree Compilation", "Server vs Client Evaluation", "FromSqlInterpolated & SQL Injection Safety", "SqlQuery<T> Projections (EF 8/9)", "EF.Functions"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Complex Full-Text Search and Dynamic Reporting with Safe Parameterized SQL",
          "Building an enterprise catalog search system where users filter by dynamic full-text terms, fuzzy matching, price ranges, and geographic radius. While standard LINQ handles basic filters, complex SQL Server FULLTEXT CONTAINSTABLE queries or PostgreSQL pg_trgm similarity queries cannot be translated automatically. We leverage EF.Functions.Like for pattern matching and EF Core 8's context.Database.SqlQuery<ProductSearchResult> to stream strongly-typed search DTOs directly from optimized raw SQL queries without entity overhead.",
          "Analogy: LINQ to Entities is like a human translator in a United Nations meeting. The speaker speaks C# Expression Trees, and the translator (QueryCompiler) translates it into fluent SQL for the delegate (Database). If the speaker uses a local slang idiom the translator doesn't understand, the translator used to secretly pause the meeting and do the work on their own laptop (Client Evaluation in EF Core 2.x). In modern EF Core, the translator immediately raises a red flag and stops the meeting (InvalidOperationException) to protect database performance.",
          "// 1. Safe Parameterized Raw SQL with String Interpolation (EF Core 8/9)\npublic async Task<List<CustomerOrderSummary>> GetCustomerOrderSummariesAsync(\n    AppDbContext context, string country, decimal minTotal)\n{\n    // Translates to: SELECT ... FROM Customers WHERE Country = @p0 AND Total >= @p1\n    // NOT vulnerable to SQL Injection because FromSqlInterpolated creates DbParameters\n    var summaries = await context.Database\n        .SqlQuery<CustomerOrderSummary>($@\"\n            SELECT c.Id AS CustomerId, c.Name AS CustomerName, COUNT(o.Id) AS TotalOrders, SUM(o.TotalAmount) AS TotalSpent\n            FROM Customers c\n            INNER JOIN Orders o ON c.Id = o.CustomerId\n            WHERE c.Country = {country} AND o.TotalAmount >= {minTotal}\n            GROUP BY c.Id, c.Name\")\n        .ToListAsync();\n\n    return summaries;\n}\n\n// 2. EF.Functions for Dialect-Specific Database Operations\nvar activeUsers = await context.Users\n    .Where(u => EF.Functions.Like(u.Email, \"%@enterprise.com\"))\n    .Where(u => EF.Functions.DateDiffDay(u.LastLoginUtc, DateTime.UtcNow) < 30)\n    .ToListAsync();",
          "Pro tip: Never use string concatenation inside 'FromSqlRaw' (e.g. 'FromSqlRaw(\"... \" + userInput)'), as it creates catastrophic SQL Injection vulnerabilities. Always use 'FromSqlInterpolated' or pass explicit 'DbParameter' objects."),
        DC("Raw SQL Queries & LINQ Query Execution — Microsoft Learn", "https://learn.microsoft.com/en-us/ef/core/querying/raw-sql", "Microsoft Learn"),
        YT("Deep Dive: How LINQ Translates to SQL in EF Core — Milan Jovanović", "https://www.youtube.com/watch?v=F3G8KxWp5aI", "Milan Jovanović"),
        CR("C# LINQ Internals & Expression Trees — Jon Skeet C# in Depth", "https://csharpindepth.com/", "Manning Publications")
      ],
      prac: [
        EX("Implement Raw SQL Queries with SqlQuery and EF.Functions", "https://learn.microsoft.com/en-us/ef/core/querying/raw-sql#querying-scalar-types", "Microsoft Learn", "LINQ Lab"),
        CH("Map a Complex Database View to a Keyless Entity and Execute Dynamic Filters", "https://github.com/dotnet/EntityFramework.Docs", "GitHub", "LINQ Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CP("EF Core Querying & LINQ Mastery — Pluralsight", "https://www.pluralsight.com/courses/ef-core-6-fundamentals", "Pluralsight", "Core Skills")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Expression Trees & The LINQ Query Compilation Pipeline",
          subtitle: "How C# Code Transforms into Database-Agnostic Relational SQL",
          content: `When you write a LINQ query against a DbSet<T>, you are not executing compiled C# IL bytecode. You are building an abstract Expression Tree data structure.

The 4 Stages of the Query Compilation Pipeline:
1. Expression Tree Parsing: C# lambda expressions (e.g. 'p => p.Price > 100') are represented as Expression<Func<T, bool>> trees composed of BinaryExpression, MemberExpression, and ConstantExpression nodes.
2. Provider AST Transformation: The EF Core QueryCompiler traverses the Expression Tree and converts it into a provider-neutral Relational Command Tree.
3. SQL Generation: The database provider (SQL Server, PostgreSQL, SQLite) translates the command tree into dialect-specific SQL text with parameter placeholders (@p0, @p1).
4. Query Cache (CompiledQueryCache): The generated SQL string and materialized object factory delegate are cached. Subsequent executions with identical expression shapes bypass compilation and execute directly.`,
          codeSnippet: `// Inspecting Generated SQL at Runtime via ToQueryString()
var query = context.Products
    .Where(p => p.IsActive && p.Price >= 50.00m)
    .OrderByDescending(p => p.CreatedAtUtc)
    .Take(10);

// Generates the raw SQL string without hitting the database!
string generatedSql = query.ToQueryString();
Console.WriteLine(generatedSql);

/* Output (SQL Server):
SELECT TOP(@__p_1) [p].[Id], [p].[Name], [p].[Price], [p].[IsActive], [p].[CreatedAtUtc]
FROM [Products] AS [p]
WHERE [p].[IsActive] = CAST(1 AS bit) AND [p].[Price] >= @__p_0
ORDER BY [p].[CreatedAtUtc] DESC
*/`,
          keyTakeaways: [
            "IQueryable<T> queries build Expression Trees that are translated into SQL at execution time.",
            "Use '.ToQueryString()' to inspect the generated SQL during development and debugging without SQL Profiler.",
            "EF Core caches compiled SQL plans in memory based on expression tree shapes."
          ],
          proTip: "Beware of dynamic expression tree modifications inside loops that create unique expression tree shapes on every call, as this will pollute EF Core's CompiledQueryCache and cause memory pressure."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: IQueryable<T> vs IEnumerable<T> & Execution Boundaries",
          subtitle: "Preventing Accidental Memory Exhaustion and Table Scans",
          content: `One of the most dangerous performance pitfalls in .NET is accidentally shifting execution from IQueryable to IEnumerable.

Differences and Execution Boundaries:
- IQueryable<T>: Represents a query definition. Filtering (.Where), sorting (.OrderBy), and paging (.Take) occur ON THE DATABASE SERVER. Data is only transferred after the final filtered result is materialized.
- IEnumerable<T>: Represents an in-memory sequence. Calling IEnumerable methods (or calling AsEnumerable()/ToList() prematurely) downloads the entire dataset over the network into application RAM and performs filtering in C#.

Execution Triggers (Materialization):
A query is ONLY executed against the database when a terminal operator is called:
- 'ToListAsync()', 'ToArrayAsync()'
- 'FirstAsync()', 'FirstOrDefaultAsync()', 'SingleAsync()', 'SingleOrDefaultAsync()'
- 'CountAsync()', 'SumAsync()', 'MinAsync()', 'MaxAsync()'
- 'await foreach (var item in query.AsAsyncEnumerable())'`,
          codeSnippet: `// ❌ DISASTROUS: Pulls all 5,000,000 orders into RAM before filtering!
public async Task<List<Order>> GetRecentOrdersBadAsync(AppDbContext context)
{
    IEnumerable<Order> allOrders = await context.Orders.ToListAsync(); // DATABASE DUMP!
    return allOrders.Where(o => o.CreatedAtUtc >= DateTime.UtcNow.AddDays(-7)).ToList();
}

//  CORRECT: Translates to 'WHERE CreatedAtUtc >= @p0' executed on SQL Server
public async Task<List<Order>> GetRecentOrdersCorrectAsync(AppDbContext context)
{
    var cutoff = DateTime.UtcNow.AddDays(-7);
    return await context.Orders
        .Where(o => o.CreatedAtUtc >= cutoff)
        .ToListAsync(); // Materializes ONLY the filtered results
}`,
          keyTakeaways: [
            "Keep queries as IQueryable<T> as long as possible until all filters and projections are applied.",
            "Never call ToList() or ToListAsync() before your Where(), Select(), and Take() clauses.",
            "Passing IQueryable out of repository layers allows callers to compose pagination and sorting on the database."
          ],
          proTip: "Enable 'EnableSensitiveDataLogging()' in development to see exact parameter values in EF Core logs, but strictly disable it in production to prevent leaking PII and secrets in application logs."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Server vs Client Evaluation Rules",
          subtitle: "Understanding EF Core Translation Limits & InvalidOperationException",
          content: `In EF Core 2.x, if a C# method in a LINQ query could not be translated to SQL, EF Core would silently fetch all rows from the database and evaluate the method in memory (Client Evaluation). This caused catastrophic hidden performance degradations.

Modern Behavior (EF Core 3.0+):
- Strict Server Evaluation: EF Core will THROW an InvalidOperationException at runtime if any part of a top-level WHERE or ORDER BY expression cannot be translated into SQL.
- Explicit Client Evaluation: You must explicitly call '.AsEnumerable()' or '.ToListAsync()' to signal that subsequent transformations should execute on the client machine.`,
          codeSnippet: `// Custom C# helper method that SQL Server cannot translate
public static string FormatTaxNumber(string raw) => $"TAX-{raw.Trim().ToUpper()}";

// ❌ THROWS InvalidOperationException: "The LINQ expression could not be translated..."
var customers = await context.Customers
    .Where(c => FormatTaxNumber(c.TaxId) == "TAX-12345")
    .ToListAsync();

//  SOLUTION 1: Use SQL-translatable expressions directly in LINQ
var customers = await context.Customers
    .Where(c => ("TAX-" + c.TaxId.Trim().ToUpper()) == "TAX-12345")
    .ToListAsync();

//  SOLUTION 2: Explicit Client Evaluation (Filter in DB first, format in memory)
var customerDtos = await context.Customers
    .Where(c => c.Country == "USA") // Evaluated on Database
    .AsEnumerable() // Execution boundary: shifts to client memory
    .Select(c => new CustomerDto(c.Id, FormatTaxNumber(c.TaxId))) // Evaluated in C# RAM
    .ToList();`,
          keyTakeaways: [
            "EF Core throws an exception when an expression cannot be translated to SQL, preventing silent performance bugs.",
            "Push all filtering, ordering, and grouping into server-translatable LINQ expressions.",
            "Use .AsEnumerable() explicitly only for final in-memory formatting that cannot be expressed in SQL."
          ],
          proTip: "Write integration tests with your real database provider (e.g. using Testcontainers with SQL Server or PostgreSQL) to catch non-translatable LINQ queries during CI build before they reach production."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Raw SQL with FromSqlInterpolated & SqlQuery<T>",
          subtitle: "Safe Parameterized Queries, Stored Procedures, and Unmapped Projections",
          content: `When complex queries require window functions (ROW_NUMBER, OVER/PARTITION BY), CTEs, or database-specific optimizations, raw SQL is necessary.

Raw SQL Options in EF Core 8/9:
1. 'FromSqlInterpolated': Queries mapped entity types using C# string interpolation. EF Core automatically converts string interpolated variables into secure parameterized DbParameter objects, preventing SQL Injection.
2. 'Database.SqlQuery<T>': (EF Core 8+) Allows querying arbitrary unmapped DTOs, scalar types (int, string, Guid), or custom records without defining a keyless entity in OnModelCreating.
3. 'Database.ExecuteSqlInterpolatedAsync': Executes DML commands (INSERT, UPDATE, DELETE, EXEC) returning the number of affected rows.`,
          codeSnippet: `// 1. Querying Mapped Entity with FromSqlInterpolated
string status = "Pending";
decimal minAmount = 1000m;

var highValuePendingOrders = await context.Orders
    .FromSqlInterpolated($@"
        SELECT * FROM Orders 
        WHERE Status = {status} AND TotalAmount >= {minAmount}")
    .Include(o => o.Customer) // You can chain LINQ operators after FromSql!
    .ToListAsync();

// 2. Querying Arbitrary DTOs with Database.SqlQuery<T> (EF Core 8/9)
public record MonthlyRevenueDto(int Year, int Month, decimal TotalRevenue);

var revenueReport = await context.Database
    .SqlQuery<MonthlyRevenueDto>($@"
        SELECT 
            YEAR(OrderDate) AS [Year],
            MONTH(OrderDate) AS [Month],
            SUM(TotalAmount) AS [TotalRevenue]
        FROM Orders
        WHERE OrderDate >= '2024-01-01'
        GROUP BY YEAR(OrderDate), MONTH(OrderDate)
        ORDER BY [Year] DESC, [Month] DESC")
    .ToListAsync();`,
          keyTakeaways: [
            "FromSqlInterpolated automatically parameterizes C# string variables into safe SQL parameters.",
            "You can compose LINQ operators (.Where, .OrderBy, .Include) on top of FromSql queries.",
            "SqlQuery<T> in EF Core 8/9 eliminates the need to declare boilerplate Keyless Entity Types for reporting DTOs."
          ],
          proTip: "Never use 'FromSqlRaw' with string concatenation ('FromSqlRaw(\"... \" + var)'). Always use 'FromSqlInterpolated' to guarantee zero risk of SQL Injection."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: EF.Functions & Keyless Entities for Database Views",
          subtitle: "Dialect-Specific SQL Functions & Mapping Read-Only Database Views",
          content: `EF.Functions provides access to database engine-specific operations that standard C# methods cannot represent.

Key EF.Functions Methods:
- EF.Functions.Like(column, "%pattern%"): Translates to native SQL LIKE.
- EF.Functions.Collate(column, "Latin1_General_CS_AS"): Forces case-sensitive or accent-sensitive collation on queries.
- EF.Functions.DateDiffDay(start, end): Translates to DATEDIFF in SQL Server or date subtraction in PostgreSQL.
- EF.Functions.Contains / FreeText: SQL Server Full-Text search integration.

Keyless Entity Types for Views:
For complex database views or reporting tables without a primary key, configure an entity with 'HasNoKey()' and map it with '.ToView("View_Name")'. Keyless entities are never tracked by the ChangeTracker.`,
          codeSnippet: `// 1. Keyless Entity Mapping for SQL View
public class ProductSalesView
{
    public string CategoryName { get; set; } = string.Empty;
    public int TotalSold { get; set; }
    public decimal TotalGrossSales { get; set; }
}

public class StoreDbContext : DbContext
{
    public DbSet<ProductSalesView> ProductSales => Set<ProductSalesView>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ProductSalesView>(eb =>
        {
            eb.HasNoKey();
            eb.ToView("vw_ProductSalesSummary");
        });
    }
}

// 2. Querying View with EF.Functions
var topCategories = await context.ProductSales
    .Where(v => EF.Functions.Like(v.CategoryName, "Electronics%"))
    .OrderByDescending(v => v.TotalGrossSales)
    .ToListAsync();`,
          keyTakeaways: [
            "EF.Functions unlocks native database capabilities (Full-Text search, DateDiff, Collation).",
            "Keyless Entity Types map database views, stored procedure results, and tables without primary keys.",
            "Keyless entities are strictly read-only and are never tracked for modifications."
          ],
          proTip: "Use 'EF.Functions.Collate' when you need case-sensitive equality comparisons on a database with case-insensitive default collation (e.g. SQL Server CI_AS)."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What data structure does LINQ build when composing queries on a DbSet<T>?", options: ["A compiled binary bytecode array", "An Expression Tree", "A JSON AST document", "A direct raw SQL string"], correctAnswer: 1 },
          { id: "q2", question: "What is the primary difference between IQueryable<T> and IEnumerable<T>?", options: ["IQueryable filters on the database server; IEnumerable filters in application memory", "IQueryable is synchronous; IEnumerable is asynchronous", "IEnumerable only works with SQL Server", "IQueryable cannot use LINQ operators"], correctAnswer: 0 },
          { id: "q3", question: "What method allows inspecting the generated SQL query string without executing it?", options: ["query.ToSql()", "query.ToQueryString()", "query.GetQueryText()", "query.ToString()"], correctAnswer: 1 },
          { id: "q4", question: "What happens in EF Core 3.0+ when a LINQ expression in a WHERE clause cannot be translated to SQL?", options: ["It silently downloads the entire table into RAM", "It throws an InvalidOperationException", "It returns an empty result set", "It executes a full table scan in background"], correctAnswer: 1 },
          { id: "q5", question: "Why is 'FromSqlInterpolated' secure against SQL Injection attacks?", options: ["It encodes strings in HTML", "It automatically extracts interpolated C# variables and converts them into parameterized DbParameter objects in the SQL command", "It strips all quotation marks from user input", "It encrypts queries using SSL"], correctAnswer: 1 },
          { id: "q6", question: "What EF Core 8/9 feature allows querying arbitrary unmapped DTO records with raw SQL without declaring Keyless Entities?", options: ["context.Database.ExecuteSql()", "context.Database.SqlQuery<T>()", "context.FromSqlDto<T>()", "context.QueryDynamic<T>()"], correctAnswer: 1 },
          { id: "q7", question: "Which EF.Functions method performs SQL Server Full-Text search queries?", options: ["EF.Functions.Search()", "EF.Functions.Contains()", "EF.Functions.TextMatch()", "EF.Functions.FullText()"], correctAnswer: 1 },
          { id: "q8", question: "What configuration method designates an entity as having no primary key (e.g. for database views)?", options: ["builder.IgnoreKey()", "builder.HasNoKey()", "builder.IsKeyless()", "builder.WithoutPrimaryKey()"], correctAnswer: 1 },
          { id: "q9", question: "When does an IQueryable query actually execute against the database?", options: ["As soon as the query variable is declared", "When a terminal materialization method like ToListAsync, FirstOrDefaultAsync, or CountAsync is called", "When OnModelCreating is invoked", "When the DbContext is disposed"], correctAnswer: 1 },
          { id: "q10", question: "Why should you never use 'FromSqlRaw(\"... \" + userInput)' with raw string concatenation?", options: ["It causes syntax errors in C#", "It creates catastrophic SQL Injection vulnerabilities", "It disables database indexes", "It increases memory allocations by 10x"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Loading Strategies, N+1 Query Problem & Cartesian Explosion",
      detail: "Master data loading and query optimization: Eager Loading with Include and ThenInclude, filtered includes, avoiding the devastating N+1 query problem, solving the Cartesian Explosion problem with Split Queries (AsSplitQuery vs AsSingleQuery), Explicit Loading (context.Entry.Reference/Collection.LoadAsync), why Lazy Loading with virtual proxies is an anti-pattern in modern asynchronous Web APIs, and achieving maximum throughput using DTO Projections (.Select).",
      tags: ["Eager Loading", "Lazy Loading", "Explicit Loading", "N+1 Problem", "Split Queries", "Cartesian Explosion", "DTO Projection", "AsSplitQuery", "Include"],
      key: ["Eager vs Lazy vs Explicit Loading", "The N+1 Query Antipattern", "Cartesian Explosion & AsSplitQuery()", "DTO Projections with .Select()", "Why Lazy Loading Fails in Web APIs"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Eliminating 15,000 Redundant Queries on a Multi-Tier E-Commerce Catalog",
          "A legacy e-commerce endpoint fetching 100 orders and their line items, products, and customer details was taking 8.2 seconds and crashing the database. Profiling revealed Lazy Loading was enabled: accessing order.Customer and order.Items inside a foreach loop fired 1 initial query + 100 customer queries + 100 item queries + 500 product queries (701 sequential roundtrips!). We refactored the query to use DTO Projections with .Select(), generating a single flat SQL query with zero ChangeTracker overhead that returned in 18ms with 95% less RAM allocation.",
          "Analogy: Imagine ordering 50 items at a drive-thru restaurant. Lazy Loading is like placing an order for item 1, driving around the building to pay, getting the item, driving back to the speaker to order item 2, and repeating this 50 times (N+1 roundtrips). Eager Loading is ordering all 50 items in one go and receiving them in one large box. Split Queries is the restaurant packing food in one bag and drinks in another bag so the boxes don't crush each other (Cartesian explosion avoided).",
          "// 1. ❌ ANTI-PATTERN: Lazy Loading triggering N+1 queries in Web API\n// If LazyLoadingProxies is enabled, this code fires 1 + N + M queries behind the scenes!\nvar orders = await context.Orders.Take(50).ToListAsync(); // Query 1\nforeach (var order in orders)\n{\n    // Each property access triggers a synchronous blocking DB roundtrip!\n    Console.WriteLine($\"Customer: {order.Customer.Name}\"); // Query 2..51\n    foreach (var item in order.Items) \n    {\n        Console.WriteLine($\"Item: {item.Product.Title}\"); // Query 52..200+\n    }\n}\n\n// 2.  EAGER LOADING WITH SPLIT QUERIES (Solves Cartesian Explosion):\nvar richOrders = await context.Orders\n    .Include(o => o.Customer)\n    .Include(o => o.Items.Where(i => i.Quantity > 0)) // Filtered Include\n        .ThenInclude(i => i.Product)\n    .AsSplitQuery() // Executes 3 efficient parallel SQL queries instead of 1 massive cartesian join\n    .AsNoTracking()\n    .ToListAsync();\n\n// 3. 🚀 ULTIMATE PERFORMANCE: DTO Projection (Pulls ONLY needed columns, bypasses entity tracking)\nvar orderDtos = await context.Orders\n    .Where(o => o.Status == OrderStatus.Completed)\n    .Select(o => new OrderSummaryDto(\n        o.Id,\n        o.Customer.Name,\n        o.OrderDate,\n        o.Items.Select(i => new OrderItemDto(i.Product.Title, i.UnitPrice, i.Quantity)).ToList(),\n        o.Items.Sum(i => i.UnitPrice * i.Quantity)\n    ))\n    .ToListAsync();",
          "Pro tip: Always prefer DTO Projections ('.Select(dto => ...)') over '.Include()' for read-only API endpoints. Projections only select the exact database columns requested, completely bypass ChangeTracker allocations, and generate the most optimal SQL possible."),
        DC("Loading Related Data & Split Queries — Microsoft Learn", "https://learn.microsoft.com/en-us/ef/core/querying/related-data/", "Microsoft Learn"),
        YT("EF Core Query Performance: Projections vs Include vs Split Queries — Nick Chapsas", "https://www.youtube.com/watch?v=F3G8KxWp5aI", "Nick Chapsas"),
        CR("Entity Framework Core in Action — Performance Tuning Chapter", "https://www.manning.com/books/entity-framework-core-in-action-second-edition", "Manning Publications")
      ],
      prac: [
        EX("Optimize a Slow N+1 Query Using Filtered Includes and Split Queries", "https://learn.microsoft.com/en-us/ef/core/querying/single-split-queries", "Microsoft Learn", "Performance Lab"),
        CH("Refactor a Complex Multi-Level Include Graph into High-Performance DTO Projections", "https://github.com/dotnet/EntityFramework.Docs", "GitHub", "Optimization Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CP("EF Core Query Performance Tuning — Pluralsight", "https://www.pluralsight.com/courses/ef-core-6-performance-tuning", "Pluralsight", "Expert Path")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Three Loading Strategies Explained",
          subtitle: "Eager Loading, Explicit Loading, and Lazy Loading Mechanics",
          content: `EF Core supports three primary mechanisms for loading related entity graphs:

1. Eager Loading (Include / ThenInclude):
   - Related data is loaded from the database as part of the initial query.
   - Translates into SQL JOIN statements (or separate queries if using AsSplitQuery).
   - Best for scenarios where related entities are always needed immediately.

2. Explicit Loading (Entry.Reference / Entry.Collection):
   - Related data is explicitly loaded from the database at a later time for an entity that is already tracked in memory.
   - Syntax: 'await context.Entry(order).Collection(o => o.Items).LoadAsync();'
   - Best for conditional loading workflows where related data is only needed in specific code branches.

3. Lazy Loading (Virtual Navigation Proxies):
   - Related data is transparently loaded from the database the moment the navigation property is accessed in C# code.
   - Requires installing Microsoft.EntityFrameworkCore.Proxies and declaring all navigation properties as 'virtual'.`,
          codeSnippet: `// 1. Eager Loading with Multiple Levels\nvar blog = await context.Blogs\n    .Include(b => b.Posts)\n        .ThenInclude(p => p.Comments)\n            .ThenInclude(c => c.Author)\n    .FirstOrDefaultAsync(b => b.Id == blogId);\n\n// 2. Explicit Loading for Tracked Entity\nvar user = await context.Users.FindAsync(userId);\nif (user.RequiresAuditInspection)\n{\n    // Load orders explicitly only when required\n    await context.Entry(user)\n        .Collection(u => u.Orders)\n        .Query()\n        .Where(o => o.TotalAmount > 500)\n        .LoadAsync();\n}`,
          keyTakeaways: [
            "Eager Loading loads related data upfront in the initial SQL query using .Include().",
            "Explicit Loading loads relationships on-demand for existing tracked entities.",
            "Lazy Loading loads data implicitly on property access via dynamic proxy interception."
          ],
          proTip: "Use Filtered Includes (e.g. '.Include(b => b.Posts.Where(p => !p.IsArchived))') to prevent loading thousands of inactive historical child records into memory."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The N+1 Query Problem & Why Lazy Loading Fails in Web APIs",
          subtitle: "Synchronous Blocking, Sync-over-Async, and JSON Serialization Recursion",
          content: `The N+1 query problem occurs when an application executes 1 initial query to fetch N parent records, and then executes N subsequent queries to fetch child data for each individual parent.

Why Lazy Loading is an Anti-Pattern in Modern ASP.NET Core APIs:
1. N+1 Inevitability: Passing lazy-loaded entities into serializers or loops automatically triggers dozens or hundreds of hidden sequential roundtrips to the database.
2. Sync-over-Async Thread Pool Starvation: Navigation property getters in C# (e.g. 'order.Customer') cannot be asynchronous (they cannot return Task<Customer>). Therefore, Lazy Loading executes SYNCHRONOUS blocking I/O on the calling thread, starving Kestrel's thread pool and destroying web API throughput.
3. JSON Serialization Infinite Loops: System.Text.Json or Newtonsoft.Json walking bidirectional navigation properties (Parent -> Child -> Parent) triggers continuous queries until a StackOverflowException occurs.`,
          codeSnippet: `// ❌ THE HIDDEN N+1 DISASTER:
// 1 query to get 100 blogs:
var blogs = await context.Blogs.Take(100).ToListAsync();

// 100 individual sequential queries to fetch posts for each blog!
// Total: 101 queries (N+1)!
foreach (var blog in blogs)
{
    Console.WriteLine($"{blog.Name}: {blog.Posts.Count} posts"); 
}

//  SOLUTION: 1 single query with Projection:
var blogStats = await context.Blogs
    .Take(100)
    .Select(b => new { b.Name, PostCount = b.Posts.Count })
    .ToListAsync(); // 1 query total!`,
          keyTakeaways: [
            "The N+1 problem turns 1 database operation into hundreds of sequential network calls.",
            "Lazy loading forces synchronous database I/O inside C# property getters, causing thread pool starvation.",
            "Never enable LazyLoadingProxies in ASP.NET Core Web API microservices."
          ],
          proTip: "Disable Lazy Loading in your web projects entirely. If you want to prevent accidental N+1 queries during development, configure EF Core to throw exceptions when lazy loading is attempted."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: The Cartesian Explosion Problem & AsSplitQuery",
          subtitle: "Single Queries with Multiple Joins vs Split SQL Execution",
          content: `When you eager load multiple collection navigations using '.Include()' in a single query (e.g. Orders -> Items and Orders -> Payments), EF Core by default generates a single SQL query with multiple LEFT JOINs.

The Cartesian Explosion Phenomenon:
If an Order has 10 Items and 10 Payments, the SQL JOIN produces 10 x 10 = 100 rows for that SINGLE order. If you fetch 100 orders, the database returns 10,000 rows across the network, where order columns and item details are duplicated hundreds of times.

The Solution: AsSplitQuery() (EF Core 5+)
Instead of 1 massive JOIN query, EF Core executes separate, targeted SQL queries:
- Query 1: SELECT * FROM Orders
- Query 2: SELECT * FROM OrderItems WHERE OrderId IN (...)
- Query 3: SELECT * FROM OrderPayments WHERE OrderId IN (...)
EF Core automatically joins the materialized objects together in memory!`,
          codeSnippet: `// 1. Single Query (Default - Can cause Cartesian Explosion)
var ordersSingle = await context.Orders
    .Include(o => o.Items)
    .Include(o => o.Payments)
    .AsSingleQuery()
    .ToListAsync();

// 2. Split Query (Solves Cartesian Explosion)
var ordersSplit = await context.Orders
    .Include(o => o.Items)
    .Include(o => o.Payments)
    .AsSplitQuery() // Splits into 3 efficient SQL statements
    .ToListAsync();

// 3. Globally Configuring Split Queries in Program.cs
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(connectionString, o => 
        o.UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery)));`,
          keyTakeaways: [
            "Multiple collection .Include() calls in a single query cause combinatorial row duplication across the wire.",
            "AsSplitQuery() executes multiple streamlined queries, drastically reducing network bandwidth and database memory.",
            "Split queries run within a single transaction if an explicit transaction is open, ensuring data consistency."
          ],
          proTip: "Use 'AsSplitQuery()' when loading 2 or more collection relationships (.Include(x => x.A).Include(x => x.B)). For single 1:1 or 1:N navigations, standard single query is usually faster."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Ultimate Performance with DTO Projections (.Select)",
          subtitle: "Bypassing ChangeTracker, Selecting Specific Columns & SQL Minimization",
          content: `For read-only operations (which account for 80-90% of traffic in web applications), loading full entity models with .Include() is wasteful.

Why DTO Projections are Faster:
1. Column Pruning: SELECT only the 4 columns needed by the API response instead of all 45 columns across 5 joined tables.
2. Zero ChangeTracker Allocation: DTOs are plain C# records/classes. The ChangeTracker does not allocate StateEntry objects or create snapshot copies of properties.
3. Optimized SQL: The LINQ provider translates nested '.Select()' expressions directly into optimal SQL subqueries or joins.`,
          codeSnippet: `// High-Performance DTO Projection Record
public record CustomerInvoiceDto(
    Guid CustomerId,
    string CustomerName,
    string Email,
    int TotalOrders,
    decimal TotalSpent,
    List<string> TopPurchasedProducts
);

// Executing Pure DTO Projection
public async Task<List<CustomerInvoiceDto>> GetCustomerInvoicesAsync(AppDbContext context)
{
    return await context.Customers
        .Where(c => c.IsActive)
        .Select(c => new CustomerInvoiceDto(
            c.Id,
            c.Name,
            c.Email,
            c.Orders.Count,
            c.Orders.Sum(o => o.TotalAmount),
            c.Orders
                .SelectMany(o => o.Items)
                .Select(i => i.Product.Name)
                .Distinct()
                .Take(5)
                .ToList()
        ))
        .ToListAsync();
}`,
          keyTakeaways: [
            "DTO projections only retrieve required columns from the database, minimizing I/O and network payload.",
            "Completely bypasses ChangeTracker memory allocations and identity map overhead.",
            "Enables complex aggregations (Count, Sum, Distinct) directly in the database engine."
          ],
          proTip: "Combine DTO Projections with C# 'record' types for clean, immutable, and highly performant API response models."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the N+1 query problem in Object-Relational Mappers?", options: ["A database deadlock error", "Executing 1 initial query for parent entities followed by N individual queries for each parent's related child data", "A primary key index corruption", "Querying more than N tables in a single JOIN"], correctAnswer: 1 },
          { id: "q2", question: "Why is Lazy Loading generally considered an anti-pattern in ASP.NET Core Web APIs?", options: ["It does not support SQL Server", "It causes synchronous blocking I/O inside property getters, thread pool starvation, N+1 queries, and JSON serialization recursion", "It cannot be used with C# classes", "It increases database storage size"], correctAnswer: 1 },
          { id: "q3", question: "What causes the 'Cartesian Explosion' problem in EF Core queries?", options: ["A syntax error in LINQ", "Eager loading multiple collection relationships in a single query, causing combinatorial duplicate row multiplication across SQL JOINs", "Running queries on more than 10 threads", "Using too many WHERE clauses"], correctAnswer: 1 },
          { id: "q4", question: "Which EF Core method solves the Cartesian Explosion problem by executing separate SQL queries for included collections?", options: ["AsNoTracking()", "AsSplitQuery()", "AsParallelQuery()", "AsSeparateQuery()"], correctAnswer: 1 },
          { id: "q5", question: "What is the primary performance benefit of using DTO Projections with '.Select()'?", options: ["It encrypts the database connection", "It queries only the requested columns from the database and avoids all ChangeTracker memory allocations", "It compiles C# code to C++", "It converts relational data into XML"], correctAnswer: 1 },
          { id: "q6", question: "How do you filter child entities during eager loading in modern EF Core?", options: ["Using Filtered Includes: .Include(b => b.Posts.Where(p => p.IsPublished))", "You cannot filter includes in EF Core", "By writing custom ADO.NET SQL", "Using .WhereInclude()"], correctAnswer: 0 },
          { id: "q7", question: "What method is used to perform Explicit Loading of a collection on an already tracked entity?", options: ["context.LoadCollection()", "context.Entry(entity).Collection(e => e.Items).LoadAsync()", "context.FetchRelated()", "context.Explicit()"], correctAnswer: 1 },
          { id: "q8", question: "What keyword is required on entity navigation properties to enable Lazy Loading with dynamic proxies?", options: ["static", "virtual", "sealed", "override"], correctAnswer: 1 },
          { id: "q9", question: "How can you globally configure EF Core to use Split Queries for all queries by default?", options: ["In Program.cs using 'o.UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery)'", "By setting EF_SPLIT_QUERY=true in appsettings.json", "By adding [SplitQuery] attribute to DbContext", "It is always enabled by default and cannot be changed"], correctAnswer: 0 },
          { id: "q10", question: "Which approach produces the smallest memory footprint and fastest response time for read-only web API endpoints?", options: ["Eager loading all navigations with .Include()", "Lazy loading navigation properties", "DTO Projections using .Select() with .AsNoTracking()", "Explicit loading via Entry.Collection"], correctAnswer: 2 }
        ]
      }
    },
    {
      title: "3. Change Tracker Internals, Tracking vs No-Tracking & Bulk Operations",
      detail: "Deep dive into the ChangeTracker state machine: EntityState lifecycle (Detached, Unchanged, Added, Modified, Deleted), Snapshot tracking vs Notification tracking, AsNoTracking vs AsNoTrackingWithIdentityResolution, manually attaching and manipulating entity states, detecting property modifications, and high-performance direct SQL bulk operations with ExecuteUpdateAsync and ExecuteDeleteAsync (EF Core 7/8/9).",
      tags: ["ChangeTracker", "EntityState", "AsNoTracking", "Identity Resolution", "ExecuteUpdate", "ExecuteDelete", "Bulk Operations", "Snapshot Tracking"],
      key: ["EntityState Transitions", "AsNoTracking vs Identity Resolution", "ExecuteUpdateAsync & ExecuteDeleteAsync", "Manual Change Tracking & Entry API", "Snapshot vs Notification Tracking"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Archiving 1,000,000 Expired Session Records Without Out-of-Memory Crashes",
          "A scheduled maintenance job in an enterprise authentication service needed to purge 1,000,000 expired refresh tokens every night. The legacy code called 'var tokens = await context.Tokens.Where(t => t.ExpiresUtc < now).ToListAsync()' followed by 'context.Tokens.RemoveRange(tokens)' and 'await context.SaveChangesAsync()'. This loaded 1 million objects into RAM, created 1 million ChangeTracker tracking nodes, consumed 4.8 GB of memory, and timed out. We replaced this with EF Core's 'await context.Tokens.Where(t => t.ExpiresUtc < now).ExecuteDeleteAsync()', executing a single high-speed DELETE SQL statement in 320ms with 0 bytes of RAM allocated.",
          "Analogy: Standard EF Core SaveChanges is like an accountant taking 10,000 physical files out of the filing cabinet, placing them on their desk, inspecting every single page line by line with a magnifying glass (ChangeTracker snapshot diffing), writing a red stamp on 500 of them, and putting them back in the cabinet. 'ExecuteDeleteAsync' and 'ExecuteUpdateAsync' is like sending an automated robotic shredder command directly to the basement filing cabinet: 'Shred all files marked expired' without ever touching the accountant's desk.",
          "// 1. 🚀 HIGH PERFORMANCE BULK UPDATE (EF Core 7/8/9 - Zero Entity Loading, Zero ChangeTracker):\npublic async Task ApplyDiscountToCategoryAsync(AppDbContext context, int categoryId, decimal discountPercent)\n{\n    // Translates to: UPDATE Products SET Price = Price * (1 - @p0), LastUpdatedUtc = GETUTCDATE() WHERE CategoryId = @p1\n    int affectedRows = await context.Products\n        .Where(p => p.CategoryId == categoryId && p.IsActive)\n        .ExecuteUpdateAsync(setters => setters\n            .SetProperty(p => p.Price, p => p.Price * (1 - discountPercent))\n            .SetProperty(p => p.LastUpdatedUtc, DateTime.UtcNow));\n\n    Console.WriteLine($\"Updated {affectedRows} products instantly.\");\n}\n\n// 2. 🚀 HIGH PERFORMANCE BULK DELETE:\npublic async Task PurgeExpiredTokensAsync(AppDbContext context)\n{\n    // Translates to: DELETE FROM RefreshTokens WHERE ExpiresAtUtc < @p0\n    int deletedRows = await context.RefreshTokens\n        .Where(t => t.ExpiresAtUtc < DateTime.UtcNow)\n        .ExecuteDeleteAsync();\n}\n\n// 3. READ-ONLY QUERY WITH IDENTITY RESOLUTION:\nvar orders = await context.Orders\n    .Include(o => o.Customer)\n    .AsNoTrackingWithIdentityResolution() // No change tracking, but guarantees only 1 Customer instance per ID in memory\n    .ToListAsync();",
          "Pro tip: Always use 'ExecuteUpdateAsync' and 'ExecuteDeleteAsync' for batch modifications. Unlike 'SaveChanges', bulk operations execute directly in the database in a single roundtrip without loading entities into memory or tracking them in the ChangeTracker."),
        DC("Change Tracking in EF Core & Bulk Operations — Microsoft Learn", "https://learn.microsoft.com/en-us/ef/core/change-tracking/", "Microsoft Learn"),
        YT("ExecuteUpdate and ExecuteDelete in EF Core — Nick Chapsas", "https://www.youtube.com/watch?v=kYJ8QjV5Fbg", "Nick Chapsas"),
        CR("High Performance .NET Data Access — Entity Framework Core Deep Dive", "https://learn.microsoft.com/en-us/ef/core/performance/efficient-updating", "Microsoft Architecture")
      ],
      prac: [
        EX("Implement Bulk Updates and Deletes with ExecuteUpdateAsync and ExecuteDeleteAsync", "https://learn.microsoft.com/en-us/ef/core/saving/execute-insert-update-delete", "Microsoft Learn", "Bulk Ops Lab"),
        CH("Build a High-Throughput Batch Synchronization Engine using AsNoTrackingWithIdentityResolution", "https://github.com/dotnet/EntityFramework.Docs", "GitHub", "Tracking Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Database Administrator Associate (DP-300)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-database-administrator-associate/", "Microsoft", "Professional Certification"),
        CP("EF Core Change Tracking and Performance Tuning — Pluralsight", "https://www.pluralsight.com/courses/ef-core-6-fundamentals", "Pluralsight", "Advanced Path")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The ChangeTracker State Machine & Entity States",
          subtitle: "Detached, Unchanged, Added, Modified, and Deleted Lifecycles",
          content: `Every entity managed by a DbContext has an associated EntityState tracked by the ChangeTracker:

EntityState Values:
1. Detached: The entity is not being tracked by the context. DbContext knows nothing about it.
2. Unchanged: The entity was loaded from the database and has not been modified.
3. Added: The entity is newly added (via context.Add()) and will be inserted into the database on SaveChanges.
4. Modified: One or more properties on the entity have changed. SaveChanges will generate an UPDATE statement updating only the modified columns.
5. Deleted: The entity is marked for deletion (via context.Remove()). SaveChanges will generate a DELETE statement.

Snapshot Change Tracking:
When an entity is loaded, EF Core creates a snapshot copy of all property values. When SaveChangesAsync is called, EF Core compares current property values against the snapshot to detect modifications.`,
          codeSnippet: `// Inspecting and Manually Manipulating EntityState
public void UpdateUserEmailManual(AppDbContext context, User disconnectedUser, string newEmail)
{
    // Attach disconnected entity to context
    var entry = context.Entry(disconnectedUser);
    
    // Explicitly modify a single property
    disconnectedUser.Email = newEmail;
    entry.Property(u => u.Email).IsModified = true;

    // Verify state
    Console.WriteLine($"Entity State: {entry.State}"); // Output: Modified
    Console.WriteLine($"Original Email: {entry.Property(u => u.Email).OriginalValue}");
    Console.WriteLine($"Current Email: {entry.Property(u => u.Email).CurrentValue}");
}`,
          keyTakeaways: [
            "ChangeTracker maintains the EntityState lifecycle for every tracked object.",
            "Snapshot tracking compares current values against initial snapshot copies during SaveChanges.",
            "You can mark individual properties as modified to generate surgical SQL UPDATE statements."
          ],
          proTip: "Use 'context.ChangeTracker.HasChanges()' before calling 'SaveChangesAsync()' in automated save workflows to avoid unnecessary empty database roundtrips."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: AsNoTracking vs AsNoTrackingWithIdentityResolution",
          subtitle: "Eliminating Change Tracking Overhead While Handling Object Graph Duplication",
          content: `Tracking entities carries significant CPU and memory costs because EF Core must create snapshots and monitor instances in the identity map.

AsNoTracking():
- Disables all change tracking snapshot creation.
- Entities cannot be saved via SaveChanges.
- Performance: 2x-3x faster query execution with significantly lower RAM allocations.
- Caution with Navigation Graphs: If multiple orders reference the SAME Customer (ID: 5), AsNoTracking creates multiple duplicate Customer C# object instances in memory.

AsNoTrackingWithIdentityResolution():
- Disables change tracking snapshots (fast and read-only).
- BUT maintains an identity map during query execution: ensures that only ONE C# object instance is created in memory for any given primary key (e.g. all orders reference the exact same Customer instance).`,
          codeSnippet: `// 1. Standard AsNoTracking (Fastest for flat DTOs / simple queries)
var flatProducts = await context.Products
    .AsNoTracking()
    .Where(p => p.Price > 50)
    .ToListAsync();

// 2. AsNoTrackingWithIdentityResolution (Best for complex object graphs with shared references)
var orders = await context.Orders
    .Include(o => o.Customer)
    .Include(o => o.Items)
    .AsNoTrackingWithIdentityResolution()
    .ToListAsync();

// Verification:
// orders[0].Customer and orders[1].Customer reference the EXACT SAME in-memory object instance if CustomerId matches!`,
          keyTakeaways: [
            "Always use AsNoTracking for read-only queries in Web APIs to boost performance.",
            "Use AsNoTrackingWithIdentityResolution when loading connected graphs where multiple child entities share common parent references.",
            "Identity resolution avoids duplicated in-memory object allocations while keeping queries untracked."
          ],
          proTip: "You can configure AsNoTracking globally in DbContext options using 'QueryTrackingBehavior.NoTracking', but explicitly opt in to tracking with '.AsTracking()' only on write endpoints."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Bulk Operations with ExecuteUpdateAsync & ExecuteDeleteAsync",
          subtitle: "Direct SQL Mutations in EF Core 7/8/9 Without Loading Data into Memory",
          content: `Prior to EF Core 7, updating or deleting 10,000 rows required loading all 10,000 entities into memory, modifying properties in C#, and calling SaveChangesAsync (generating 10,000 individual SQL UPDATE/DELETE statements or huge batched payloads).

ExecuteUpdateAsync & ExecuteDeleteAsync Revolution:
- Direct Database Execution: Translates LINQ expressions directly into a single SQL UPDATE or DELETE statement.
- Zero Memory Allocation: Entities are NEVER materialized or loaded into application memory.
- Bypasses ChangeTracker: Does not affect or interact with tracked entities in memory.
- Atomic & Fast: Executes in milliseconds on the database server.`,
          codeSnippet: `// 1. Bulk Update with Dynamic Setters
public async Task DeactivateInactiveUsersAsync(AppDbContext context, int inactiveDays)
{
    var cutoff = DateTime.UtcNow.AddDays(-inactiveDays);

    // Single SQL: UPDATE Users SET IsActive = 0, DeactivatedAtUtc = GETUTCDATE() WHERE LastLoginUtc < @p0 AND IsActive = 1
    int rowsUpdated = await context.Users
        .Where(u => u.LastLoginUtc < cutoff && u.IsActive)
        .ExecuteUpdateAsync(setters => setters
            .SetProperty(u => u.IsActive, false)
            .SetProperty(u => u.DeactivatedAtUtc, DateTime.UtcNow));

    Console.WriteLine($"Deactivated {rowsUpdated} users.");
}

// 2. Bulk Delete with Complex Joins
public async Task DeleteUnverifiedOrdersAsync(AppDbContext context)
{
    // Single SQL: DELETE o FROM Orders o INNER JOIN Customers c ON o.CustomerId = c.Id WHERE c.IsVerified = 0
    int rowsDeleted = await context.Orders
        .Where(o => !o.Customer.IsVerified && o.Status == OrderStatus.Pending)
        .ExecuteDeleteAsync();
}`,
          keyTakeaways: [
            "ExecuteUpdateAsync and ExecuteDeleteAsync execute directly on the database in a single roundtrip.",
            "Zero entity materialization and zero ChangeTracker overhead.",
            "Supports LINQ filtering across relationships and joins."
          ],
          proTip: "Because ExecuteUpdateAsync and ExecuteDeleteAsync bypass the ChangeTracker, they do NOT automatically trigger EF Core Interceptors (like audit log interceptors) or update in-memory entity instances. Keep this in mind when mixing bulk updates with tracked in-memory entities."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What are the five primary EntityState values in EF Core?", options: ["Active, Inactive, Pending, Completed, Failed", "Detached, Unchanged, Added, Modified, Deleted", "Created, Read, Updated, Destroyed, Tracked", "Transient, Scoped, Singleton, Pooled, Disposed"], correctAnswer: 1 },
          { id: "q2", question: "How does EF Core detect property changes during SaveChanges by default?", options: ["By using background OS file watchers", "By comparing current entity property values against initial snapshot copies created when the entity was loaded", "By listening to C# reflection events", "By polling the database every 10ms"], correctAnswer: 1 },
          { id: "q3", question: "What is the primary advantage of 'AsNoTracking()' for read-only queries?", options: ["It encrypts the query", "It disables snapshot creation and identity mapping, significantly improving performance and reducing RAM allocation", "It allows modifying the database without permissions", "It automatically caches queries in Redis"], correctAnswer: 1 },
          { id: "q4", question: "When should you prefer 'AsNoTrackingWithIdentityResolution()' over standard 'AsNoTracking()'?", options: ["When querying a single integer value", "When loading complex entity graphs where multiple child entities reference the same parent instance, ensuring a single shared in-memory object is used", "Only when running on Linux", "When writing raw DML commands"], correctAnswer: 1 },
          { id: "q5", question: "What is the primary advantage of 'ExecuteUpdateAsync' and 'ExecuteDeleteAsync' introduced in EF Core 7+?", options: ["They run on client web browsers", "They execute direct SQL UPDATE/DELETE statements on the database without loading entities into memory or tracking them in the ChangeTracker", "They convert SQL Server into NoSQL", "They format responses into JSON"], correctAnswer: 1 },
          { id: "q6", question: "What does 'context.ChangeTracker.Clear()' do?", options: ["Deletes all records in the database", "Detaches all currently tracked entities from the ChangeTracker without disposing the DbContext", "Rolls back pending database transactions", "Reboots the SQL Server instance"], correctAnswer: 1 },
          { id: "q7", question: "How do you mark a single specific property as modified on a tracked entity?", options: ["context.Entry(entity).Property(e => e.PropertyName).IsModified = true", "entity.SetModified(\"PropertyName\")", "context.UpdateProperty(entity, \"PropertyName\")", "context.ChangePropertyState(entity, PropertyState.Modified)"], correctAnswer: 0 },
          { id: "q8", question: "Why do ExecuteUpdateAsync and ExecuteDeleteAsync NOT trigger SaveChangesInterceptor audit hooks?", options: ["Because of a bug in .NET", "Because they bypass SaveChanges entirely and execute direct SQL commands on the database provider", "Because audit hooks only run on SQLite", "Because they run in separate processes"], correctAnswer: 1 },
          { id: "q9", question: "What state is an entity in immediately after calling 'context.Add(entity)'?", options: ["EntityState.Detached", "EntityState.Added", "EntityState.Modified", "EntityState.Unchanged"], correctAnswer: 1 },
          { id: "q10", question: "How can you check if there are any pending entity modifications in a DbContext before saving?", options: ["context.HasDirtyData()", "context.ChangeTracker.HasChanges()", "context.IsModified()", "context.Database.HasPendingChanges()"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
