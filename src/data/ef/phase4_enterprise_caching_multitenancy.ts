import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./efHelpers";

export const EF_PHASE_4: Phase = {
  label: "Phase 4 — Enterprise Patterns, Redis Caching, Multi-Tenancy & Cloud NoSQL",
  subs: [
    {
      title: "1. Global Query Filters, EF Core Interceptors & Temporal Auditing",
      detail: "Master enterprise cross-cutting concerns: Global Query Filters for Soft Delete (IsDeleted == false) and Multi-Tenant data isolation, dynamically bypassing filters with IgnoreQueryFilters, EF Core Interceptors (ISaveChangesInterceptor for automated audit trails, DbCommandInterceptor for query tagging with TagWith and performance telemetry, DbConnectionInterceptor), and SQL Server System-Versioned Temporal Tables with TemporalAsOf and TemporalBetween.",
      tags: ["Global Query Filters", "Interceptors", "Auditing", "Soft Delete", "TagWith", "Temporal Tables", "ISaveChangesInterceptor", "DbCommandInterceptor"],
      key: ["Global Query Filters & IgnoreQueryFilters", "ISaveChangesInterceptor Auditing", "DbCommandInterceptor & Query Tagging", "System-Versioned Temporal Tables (IsTemporal)"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: SOC2 Compliant Multi-Tenant Auditing & Temporal Point-in-Time Restoration",
          "Building a regulated healthcare platform requiring SOC2 and HIPAA compliance. Every entity change must record who modified it and when, without developers writing repetitive audit code. We implement an ISaveChangesInterceptor that automatically sets 'CreatedBy', 'CreatedAtUtc', 'LastModifiedBy', and 'LastModifiedAtUtc' from ambient ClaimsPrincipal context. Additionally, SQL Server Temporal Tables ('IsTemporal()') preserve a continuous audit history, allowing forensic point-in-time queries ('context.PatientRecords.TemporalAsOf(dateTime)') to reconstruct medical charts exactly as they appeared on any past date.",
          "Analogy: Global Query Filters are like polarized sunglasses that automatically filter out glare (deleted rows or other tenants' data) from every view without you having to manually squint. Interceptors are like security checkpoints with automated passport stamps: whenever an entity passes through the door (SaveChanges), the guard stamps the exact timestamp and officer badge on the passport without the traveler having to ask.",
          "// 1. ISaveChangesInterceptor for Automatic Enterprise Auditing\npublic class AuditTrailInterceptor : SaveChangesInterceptor\n{\n    private readonly ICurrentUserService _currentUserService;\n\n    public AuditTrailInterceptor(ICurrentUserService currentUserService)\n    {\n        _currentUserService = currentUserService;\n    }\n\n    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(\n        DbContextEventData eventData, InterceptionResult<int> result, CancellationToken ct = default)\n    {\n        var context = eventData.Context;\n        if (context is null) return base.SavingChangesAsync(eventData, result, ct);\n\n        var userId = _currentUserService.UserId ?? \"System\";\n        var now = DateTime.UtcNow;\n\n        foreach (var entry in context.ChangeTracker.Entries<IAuditableEntity>())\n        {\n            if (entry.State == EntityState.Added)\n            {\n                entry.Entity.CreatedAtUtc = now;\n                entry.Entity.CreatedBy = userId;\n            }\n            else if (entry.State == EntityState.Modified)\n            {\n                entry.Entity.LastModifiedAtUtc = now;\n                entry.Entity.LastModifiedBy = userId;\n            }\n        }\n\n        return base.SavingChangesAsync(eventData, result, ct);\n    }\n}\n\n// 2. Global Query Filter with Dynamic Tenant & Soft-Delete Support\npublic class DocumentConfiguration : IEntityTypeConfiguration<Document>\n{\n    public void Configure(EntityTypeBuilder<Document> builder)\n    {\n        builder.HasKey(d => d.Id);\n        \n        // Applies automatically to ALL LINQ queries across the application!\n        builder.HasQueryFilter(d => !d.IsDeleted);\n    }\n}\n\n// 3. Temporal Point-in-Time Query (Reconstructing Historic State in EF Core 7/8/9)\nvar historicRecord = await context.PatientRecords\n    .TemporalAsOf(new DateTime(2023, 12, 1, 14, 30, 0, DateTimeKind.Utc))\n    .FirstOrDefaultAsync(p => p.PatientId == patientId);",
          "Pro tip: Always use '.TagWith(\"API: GetUserOrdersEndpoint\")' on complex LINQ queries. The tag appears as a SQL comment at the top of the executed query, making troubleshooting in SQL Server Profiler, pgAdmin, and APM tools trivial."),
        DC("Interceptors & Global Query Filters — Microsoft Learn", "https://learn.microsoft.com/en-us/ef/core/logging-events-diagnostics/interceptors", "Microsoft Learn"),
        YT("EF Core Interceptors & Query Filters Masterclass — Milan Jovanović", "https://www.youtube.com/watch?v=F3G8KxWp5aI", "Milan Jovanović"),
        CR("Enterprise Database Auditing Patterns — Microsoft Architecture", "https://learn.microsoft.com/en-us/ef/core/what-is-new/ef-core-7.0/whatsnew#sql-server-temporal-tables", "Microsoft Architecture")
      ],
      prac: [
        EX("Build an Automatic Auditing Interceptor and Configure Global Soft-Delete Filters", "https://learn.microsoft.com/en-us/ef/core/logging-events-diagnostics/interceptors#savechanges-interception", "Microsoft Learn", "Auditing Lab"),
        CH("Implement SQL Server Temporal Tables and Query Point-in-Time Historical State with TemporalAsOf", "https://github.com/dotnet/EntityFramework.Docs", "GitHub", "Temporal Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Database Administrator Associate (DP-300)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-database-administrator-associate/", "Microsoft", "Professional Certification"),
        CP("EF Core Enterprise Architecture & Interceptors — Pluralsight", "https://www.pluralsight.com/courses/ef-core-6-advanced-features", "Pluralsight", "Expert Path")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Global Query Filters & Soft Delete Architecture",
          subtitle: "Automated Multi-Tenancy, Archival Filtering, and IgnoreQueryFilters",
          content: `Global Query Filters are LINQ query predicates applied automatically to the Entity Type in the metadata model.

How Global Query Filters Work:
1. Automated Injection: Whenever a query is executed for that entity type (whether directly or via .Include() navigation), EF Core appends the filter to the SQL WHERE clause.
2. Soft Delete Pattern:
   'modelBuilder.Entity<Article>().HasQueryFilter(a => !a.IsDeleted);'
   - Automatically excludes soft-deleted records from all application queries.
3. Bypassing Filters:
   For administrative dashboards or restore tools that need to inspect deleted items, call '.IgnoreQueryFilters()'.`,
          codeSnippet: `// 1. Configuring Global Query Filter in DbContext
protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    // Soft Delete filter for all entities implementing ISoftDeletable
    foreach (var entityType in modelBuilder.Model.GetEntityTypes())
    {
        if (typeof(ISoftDeletable).IsAssignableFrom(entityType.ClrType))
        {
            var parameter = Expression.Parameter(entityType.ClrType, "e");
            var filter = Expression.Lambda(
                Expression.Equal(
                    Expression.Property(parameter, nameof(ISoftDeletable.IsDeleted)),
                    Expression.Constant(false)),
                parameter);
            
            entityType.SetQueryFilter(filter);
        }
    }
}

// 2. Querying with Filter Active vs Bypassed
var activeArticles = await context.Articles.ToListAsync(); // WHERE IsDeleted = 0

// Admin restore tool: Bypasses the filter to view deleted articles
var allArticlesIncludingDeleted = await context.Articles
    .IgnoreQueryFilters()
    .Where(a => a.IsDeleted)
    .ToListAsync();`,
          keyTakeaways: [
            "Global Query Filters automatically inject WHERE clauses into all queries for an entity type.",
            "Essential for implementing Soft Delete and tenant isolation.",
            "Use .IgnoreQueryFilters() to bypass filters for administrative or audit queries."
          ],
          proTip: "When using Global Query Filters with navigation properties (e.g. Blog.Posts), if a parent Blog is loaded and a child Post is soft-deleted, the child Post will be omitted from the Blog.Posts collection automatically."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: EF Core Interceptors: ISaveChangesInterceptor & DbCommandInterceptor",
          subtitle: "Hooking into Database Lifecycles, Query Tagging & Performance Monitoring",
          content: `Interceptors provide a powerful mechanism to hook into EF Core operations before and after execution:

1. ISaveChangesInterceptor:
   - Hooks into 'SavingChanges' / 'SavedChanges' (sync & async).
   - Perfect for automated timestamp auditing, soft-delete interception, and domain event dispatching.

2. DbCommandInterceptor:
   - Hooks into 'CommandCreating', 'CommandExecuting', and 'CommandExecuted'.
   - Used for query performance logging, adjusting command timeouts dynamically, and adding distributed trace headers.

3. Query Tagging with .TagWith():
   - Attaches a string comment to the generated SQL text for correlation in APM tools (Dynatrace, Datadog, Application Insights).`,
          codeSnippet: `// 1. DbCommandInterceptor for Query Tagging & Slow Query Logging
public class SlowQueryLoggingInterceptor : DbCommandInterceptor
{
    private static readonly TimeSpan SlowThreshold = TimeSpan.FromMilliseconds(200);

    public override async ValueTask<DbDataReader> ReaderExecutedAsync(
        DbCommand command, CommandExecutedEventData eventData, DbDataReader result, CancellationToken ct = default)
    {
        if (eventData.Duration > SlowThreshold)
        {
            Console.WriteLine($"[SLOW SQL WARNING ({eventData.Duration.TotalMilliseconds}ms)]: {command.CommandText}");
        }
        return await base.ReaderExecutedAsync(command, eventData, result, ct);
    }
}

// 2. Using .TagWith() in Application Code
var activeUsers = await context.Users
    .TagWith("WebAPI -> UserController -> GetActiveUsers")
    .Where(u => u.IsActive)
    .ToListAsync();

/* Generated SQL:
-- WebAPI -> UserController -> GetActiveUsers
SELECT [u].[Id], [u].[Username] FROM [Users] AS [u] WHERE [u].[IsActive] = 1
*/`,
          keyTakeaways: [
            "Interceptors decouple cross-cutting concerns (auditing, slow query logging, tracing) from business logic.",
            "ISaveChangesInterceptor handles automatic audit metadata on entity mutations.",
            "TagWith attaches diagnostic comments directly to the SQL text for APM profilers."
          ],
          proTip: "Register interceptors as Singletons in DI and add them to DbContextOptionsBuilder via 'options.AddInterceptors(interceptor)'. If the interceptor requires scoped services (like ICurrentUserService), resolve them from the EventData.Context.GetService<T>() inside the hook."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: SQL Server Temporal Tables in EF Core",
          subtitle: "System-Versioned Historical Auditing and Time-Travel Queries",
          content: `SQL Server Temporal Tables (System-Versioned Tables) automatically record the full history of all data changes directly in a dedicated historical table managed by the database engine.

EF Core Temporal Table Features:
1. Configuration: Enable via 'builder.ToTable("Employees", tb => tb.IsTemporal())'.
2. Automatic Period Columns: The database automatically maintains 'PeriodStart' and 'PeriodEnd' (DATETIME2) shadow columns.
3. Time Travel Queries:
   - 'context.Employees.TemporalAsOf(targetDate)': Query data exactly as it existed at that specific second in history.
   - 'context.Employees.TemporalBetween(startDate, endDate)': Query all historical versions of an entity over a date range.`,
          codeSnippet: `// 1. Configuring Temporal Table in Fluent API
public class EmployeeConfiguration : IEntityTypeConfiguration<Employee>
{
    public void Configure(EntityTypeBuilder<Employee> builder)
    {
        builder.HasKey(e => e.Id);

        // Enables SQL Server System-Versioned Temporal Table
        builder.ToTable("Employees", tb => tb.IsTemporal(ttb =>
        {
            ttb.HasPeriodStart("ValidFrom");
            ttb.HasPeriodEnd("ValidTo");
            ttb.UseHistoryTable("EmployeesHistory");
        }));
    }
}

// 2. Querying Point-in-Time History (Time-Travel Query)
var pastSalary = await context.Employees
    .TemporalAsOf(new DateTime(2022, 6, 1, 0, 0, 0, DateTimeKind.Utc))
    .Where(e => e.Id == employeeId)
    .Select(e => e.Salary)
    .FirstOrDefaultAsync();`,
          keyTakeaways: [
            "Temporal Tables provide zero-code, database-engine-managed audit history.",
            "Enables point-in-time historical reconstruction via TemporalAsOf and TemporalBetween.",
            "Ideal for regulatory compliance, insurance, financial ledger, and legal audit systems."
          ],
          proTip: "Use Temporal Tables for regulatory data where the database itself must guarantee the audit trail cannot be tampered with or deleted by application code."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is a Global Query Filter in Entity Framework Core?", options: ["A network firewall rule", "A LINQ filter predicate applied automatically to all queries for a specific entity type", "A search filter on the user interface", "A filter that removes temporary files from disk"], correctAnswer: 1 },
          { id: "q2", question: "How do you bypass a Global Query Filter for an administrative query?", options: ["By calling '.IgnoreQueryFilters()' on the query", "By deleting the DbContext", "By creating a new migration", "Global query filters cannot be bypassed"], correctAnswer: 0 },
          { id: "q3", question: "What is the primary purpose of an ISaveChangesInterceptor in enterprise architecture?", options: ["To format HTML pages", "To hook into SavingChanges and automatically populate audit metadata (CreatedAt, ModifiedBy) or dispatch domain events", "To compile C# code to WebAssembly", "To compress database images"], correctAnswer: 1 },
          { id: "q4", question: "What does the '.TagWith(\"...\")' LINQ method do?", options: ["Adds HTML tags to the response", "Appends a string comment at the top of the generated SQL query for diagnostic tracking in APM tools and profilers", "Creates a database index", "Tags an entity for deletion"], correctAnswer: 1 },
          { id: "q5", question: "What is a SQL Server Temporal Table?", options: ["A temporary table in tempdb that is deleted when the connection closes", "A system-versioned table where the database automatically records a complete historical audit trail of all row changes", "A table stored in RAM", "A table used for caching timestamps"], correctAnswer: 1 },
          { id: "q6", question: "Which EF Core method is used to query temporal table records as they existed at an exact historical timestamp?", options: ["TemporalAsOf(dateTime)", "TemporalHistoric(dateTime)", "QueryPast(dateTime)", "TimeTravel(dateTime)"], correctAnswer: 0 },
          { id: "q7", question: "What DbCommandInterceptor hook allows intercepting and logging slow SQL queries after execution?", options: ["ReaderExecutedAsync", "BeforeQueryRun", "OnCommandDone", "LogQueryAsync"], correctAnswer: 0 },
          { id: "q8", question: "How does a Global Query Filter behave when loading child navigation collections via .Include()?", options: ["The filter is ignored on child collections", "The filter is automatically applied to child collections, filtering out non-matching related rows", "It throws an InvalidOperationException", "It causes a database deadlock"], correctAnswer: 1 },
          { id: "q9", question: "What shadow columns does SQL Server create automatically to track temporal table valid periods?", options: ["CreatedDate and ModifiedDate", "PeriodStart and PeriodEnd (DATETIME2)", "RowVersion and Timestamp", "VersionNumber and HistoryId"], correctAnswer: 1 },
          { id: "q10", question: "How should interceptors with scoped service dependencies (e.g. current user context) be resolved cleanly?", options: ["By making the interceptor a Singleton and accessing services via eventData.Context.GetService<T>()", "By storing users in global static variables", "By creating a new DbContext for every line of code", "By disabling Dependency Injection"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "2. Distributed Caching with Redis & EF Core Second-Level Caching",
      detail: "Master caching architectures for data layers: First-Level Cache (DbContext Identity Map) vs Second-Level Cache (distributed across multiple web nodes), integrating Redis with StackExchange.Redis and IDistributedCache, Cache-Aside pattern with distributed locking (preventing cache stampedes), and EF Core Second-Level Caching with automated entity invalidation, TTL expiration, and tag-based invalidation.",
      tags: ["Redis", "Distributed Caching", "Second-Level Cache", "Cache-Aside", "StackExchange.Redis", "IDistributedCache", "Cache Invalidation", "Cache Stampede"],
      key: ["1st Level vs 2nd Level Cache", "Redis Cache-Aside Pattern", "EF Core Second-Level Caching Interceptor", "Automated Cache Invalidation & Stampede Protection"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Scaling a Global Flash-Sale API to 500,000 RPS with Redis Second-Level Caching",
          "An international Black Friday flash sale expecting 500,000 requests per second. Querying the SQL database for catalog items and promotion rules would overwhelm the database connection pool in seconds. We architected a 2-layer caching strategy: 1) Redis distributed caching with the Cache-Aside pattern using RedLock distributed locking to completely prevent cache stampede (dog-piling) during cold cache initialization, 2) Second-Level Caching interceptor with automated invalidation: whenever an admin updates product pricing in EF Core, the interceptor automatically evicts the corresponding Redis cache keys across all 50 Kubernetes nodes within 2ms.",
          "Analogy: First-Level Cache (DbContext) is like the piece of paper currently in the hand of one clerk (valid only for that single HTTP request, discarded when done). Second-Level Cache (Redis) is like a shared digital whiteboard in the middle of the office floor visible to all 50 clerks: once one clerk calculates the answer to a question, they write it on the whiteboard so all other clerks can read it instantly without bothering the filing archive (database).",
          "// 1. Enterprise Cache-Aside Service with Stampede Protection (RedLock / SemaphoreSlim)\npublic class CachedProductService\n{\n    private readonly AppDbContext _context;\n    private readonly IDistributedCache _cache;\n    private static readonly ConcurrentDictionary<string, SemaphoreSlim> _locks = new();\n\n    public CachedProductService(AppDbContext context, IDistributedCache cache)\n    {\n        _context = context;\n        _cache = cache;\n    }\n\n    public async Task<ProductDto?> GetProductByIdAsync(Guid productId)\n    {\n        string cacheKey = $\"product:{productId:N}\";\n\n        // Step 1: Check Redis Cache\n        var cachedJson = await _cache.GetStringAsync(cacheKey);\n        if (!string.IsNullOrEmpty(cachedJson))\n        {\n            return JsonSerializer.Deserialize<ProductDto>(cachedJson);\n        }\n\n        // Step 2: Prevent Cache Stampede with atomic lock per key\n        var keyLock = _locks.GetOrAdd(cacheKey, _ => new SemaphoreSlim(1, 1));\n        await keyLock.WaitAsync();\n        try\n        {\n            // Double-check cache inside lock\n            cachedJson = await _cache.GetStringAsync(cacheKey);\n            if (!string.IsNullOrEmpty(cachedJson))\n            {\n                return JsonSerializer.Deserialize<ProductDto>(cachedJson);\n            }\n\n            // Step 3: Fetch from SQL Database via DTO Projection\n            var product = await _context.Products\n                .AsNoTracking()\n                .Where(p => p.Id == productId)\n                .Select(p => new ProductDto(p.Id, p.Name, p.Price, p.StockQuantity))\n                .FirstOrDefaultAsync();\n\n            if (product is not null)\n            {\n                // Step 4: Write to Redis with sliding expiration\n                var options = new DistributedCacheEntryOptions\n                {\n                    AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1),\n                    SlidingExpiration = TimeSpan.FromMinutes(10)\n                };\n                await _cache.SetStringAsync(cacheKey, JsonSerializer.Serialize(product), options);\n            }\n\n            return product;\n        }\n        finally\n        {\n            keyLock.Release();\n        }\n    }\n}",
          "Pro tip: Always use sliding expiration combined with an absolute expiration on Redis cache entries to prevent stale data from lingering indefinitely on frequently read keys."),
        DC("Distributed Caching in ASP.NET Core & Redis — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/performance/caching/distributed", "Microsoft Learn"),
        YT("Redis Distributed Caching in .NET 8 — Nick Chapsas", "https://www.youtube.com/watch?v=itW9Z7A2X3o", "Nick Chapsas"),
        CR("Redis University: RU102N Redis for .NET Developers", "https://university.redis.com/courses/ru102n/", "Redis University")
      ],
      prac: [
        EX("Implement Cache-Aside Pattern with Redis IDistributedCache and Cache Stampede Protection", "https://learn.microsoft.com/en-us/aspnet/core/performance/caching/distributed#use-a-distributed-cache", "Microsoft Learn", "Caching Lab"),
        CH("Integrate EFCoreSecondLevelCacheInterceptor to Enable Transparent Query Caching and Automated Invalidation", "https://github.com/dotnet/EntityFramework.Docs", "GitHub", "Redis Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204) — Azure Cache for Redis", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CP("Redis for .NET Microservices — Pluralsight", "https://www.pluralsight.com/courses/redis-dotnet-core-getting-started", "Pluralsight", "Core Skills")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: First-Level Cache (Identity Map) vs Second-Level Cache",
          subtitle: "DbContext Scoped Memory vs Distributed Cross-Process Redis Caching",
          content: `Understanding the boundary between First-Level and Second-Level caching is essential:

1. First-Level Cache (L1):
   - Scope: Strictly limited to a single DbContext instance (single HTTP request).
   - Mechanism: The ChangeTracker Identity Map. If you call 'context.Users.FindAsync(5)' twice in the same request, EF Core returns the in-memory object on the second call without touching the database.
   - Limitation: Destroyed when the DbContext is disposed at the end of the HTTP request. Does not share data across users or web server nodes.

2. Second-Level Cache (L2):
   - Scope: Shared across ALL DbContext instances, all threads, and all web application pods in a cluster.
   - Mechanism: External distributed cache (Redis / Memcached) or shared process memory.
   - Query Results Caching: Caches the materialized result of LINQ queries and automatically invalidates them when related entity tables are updated.`,
          codeSnippet: `// 1. First-Level Cache in Action (Identity Map within single DbContext)
var user1 = await context.Users.FindAsync(1); // Hits SQL Database
var user2 = await context.Users.FindAsync(1); // Instant In-Memory Hit from ChangeTracker!

// Reference Equality:
Console.WriteLine(ReferenceEquals(user1, user2)); // Output: True

// 2. Second-Level Cache Concept:
// User A executes query on Node 1 -> Result saved in Redis
// User B executes same query on Node 2 -> Fetched from Redis in 1ms without hitting SQL!`,
          keyTakeaways: [
            "First-Level Cache is the DbContext's internal identity map, scoped to a single request.",
            "Second-Level Cache is a distributed, cross-request, cross-node cache (e.g. Redis).",
            "Second-Level caching dramatically reduces SQL Server CPU and read-replica load."
          ],
          proTip: "Never rely on the First-Level Cache for cross-request caching. It is strictly an identity map designed to prevent duplicate in-memory instances within a single unit of work."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Cache-Aside Pattern & Cache Stampede Protection",
          subtitle: "Mitigating Dog-Piling, Thundering Herds, and Distributed Lock Synchronization",
          content: `The Cache-Aside pattern is the gold standard for application-level data caching.

Cache-Aside Flow:
1. Application receives read request.
2. Checks Redis for key.
3. If HIT: Deserializes and returns data immediately.
4. If MISS: Queries the database, writes data into Redis with TTL, and returns response.

The Cache Stampede (Thundering Herd) Problem:
When a highly popular cache key expires during peak traffic (e.g. 5,000 requests/sec), thousands of concurrent requests simultaneously detect a cache miss and all rush to query the database simultaneously, causing SQL Server CPU exhaustion and database outages.

Mitigation:
Use distributed locking (RedLock) or local SemaphoreSlim double-check locking to ensure only ONE worker queries the database and populates the cache while other requests await the cached result.`,
          codeSnippet: `// Thread-Safe Cache-Aside Implementation with Stampede Locking
public async Task<T> GetOrSetAsync<T>(
    IDistributedCache cache, string key, Func<Task<T>> factory, TimeSpan ttl)
{
    var cached = await cache.GetStringAsync(key);
    if (!string.IsNullOrEmpty(cached))
    {
        return JsonSerializer.Deserialize<T>(cached)!;
    }

    // Atomic semaphore lock per cache key
    var semaphore = _keyLocks.GetOrAdd(key, _ => new SemaphoreSlim(1, 1));
    await semaphore.WaitAsync();
    try
    {
        // Double-check pattern inside lock
        cached = await cache.GetStringAsync(key);
        if (!string.IsNullOrEmpty(cached))
        {
            return JsonSerializer.Deserialize<T>(cached)!;
        }

        // Fetch from source DB (Executes only ONCE!)
        var data = await factory();
        
        var options = new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = ttl
        };
        await cache.SetStringAsync(key, JsonSerializer.Serialize(data), options);

        return data;
    }
    finally
    {
        semaphore.Release();
    }
}`,
          keyTakeaways: [
            "Cache-Aside loads data on-demand and stores it in Redis with an expiration TTL.",
            "Cache Stampede occurs when many threads simultaneously hit the DB on an expired key.",
            "Double-checked locking guarantees only one thread executes the database query on cache miss."
          ],
          proTip: "Add a slight random jitter (+/- 5% random seconds) to your cache TTLs to prevent hundreds of related cache keys from expiring at the exact same second."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Transparent Second-Level Caching with Interceptors",
          subtitle: "EFCoreSecondLevelCacheInterceptor & Automated Entity Invalidation",
          content: `Writing manual Cache-Aside code for every query is tedious. Second-Level Caching libraries (like EFCoreSecondLevelCacheInterceptor) integrate directly into the EF Core pipeline via DbCommandInterceptor:

Features:
1. Declarative LINQ Caching:
   'var products = await context.Products.Cacheable(CacheMode.Absolute, TimeSpan.FromMinutes(10)).ToListAsync();'
2. Automatic Invalidation:
   When SaveChangesAsync inserts, updates, or deletes a 'Product' entity, the interceptor intercepts the mutation and automatically evicts all cached product query results in Redis!`,
          codeSnippet: `// 1. Program.cs - Registering EFCoreSecondLevelCacheInterceptor with Redis
builder.Services.AddEFSecondLevelCache(options =>
    options.UseEasyCachingCoreProvider("redis-provider")
        .ConfigureLogging(true)
        .UseCacheKeyPrefix("EF_L2_"));

builder.Services.AddDbContextPool<AppDbContext>((serviceProvider, options) =>
{
    options.UseSqlServer(connectionString)
           .AddInterceptors(serviceProvider.GetRequiredService<SecondLevelCacheInterceptor>());
});

// 2. LINQ Query with Transparent Second-Level Caching
public async Task<List<CategoryDto>> GetCachedCategoriesAsync(AppDbContext context)
{
    // Caches in Redis for 30 minutes; automatically invalidated if any Category changes!
    return await context.Categories
        .AsNoTracking()
        .Select(c => new CategoryDto(c.Id, c.Name))
        .Cacheable(CacheExpirationMode.Sliding, TimeSpan.FromMinutes(30))
        .ToListAsync();
}`,
          keyTakeaways: [
            "Second-Level Caching interceptors provide transparent query caching with zero boilerplate.",
            "Automatically invalidates cached query results when entity mutations occur in SaveChanges.",
            "Backed by Redis for horizontal multi-node scalability."
          ],
          proTip: "Use Second-Level Caching for master catalog data, navigation menus, and system configurations that change infrequently but are read on every single page load."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary difference between EF Core First-Level Cache and Second-Level Cache?", options: ["First-Level cache is on the GPU; Second-Level is on the CPU", "First-Level cache is scoped to a single DbContext/HTTP request; Second-Level cache is a distributed cross-request/cross-node cache (e.g. Redis)", "First-Level cache stores images; Second-Level stores strings", "First-Level cache is written in C++; Second-Level is in Python"], correctAnswer: 1 },
          { id: "q2", question: "What is the Cache-Aside pattern?", options: ["The database writes directly to the UI", "The application checks the cache first; on a miss, it queries the database, writes the result to the cache, and returns it", "Data is cached only on local hard drives", "All database writes are ignored"], correctAnswer: 1 },
          { id: "q3", question: "What is a 'Cache Stampede' (Thundering Herd) in high-traffic applications?", options: ["A memory leak in Redis", "When a popular cache key expires and thousands of concurrent requests simultaneously hit the database to recompute the value, overwhelming the DB", "A network hardware failure", "When Redis runs out of disk space"], correctAnswer: 1 },
          { id: "q4", question: "How can you protect against Cache Stampedes during cache misses?", options: ["By restarting the web server", "By using distributed locking (RedLock) or double-checked semaphore locks to ensure only one thread queries the DB and repopulates the cache", "By disabling caching", "By making queries synchronous"], correctAnswer: 1 },
          { id: "q5", question: "What .NET interface provides a standardized abstraction for distributed caching across Redis, NCache, or SQL Server?", options: ["IMemoryCache", "IDistributedCache", "ICacheManager", "IRedisClient"], correctAnswer: 1 },
          { id: "q6", question: "What does Sliding Expiration configure on a cache entry?", options: ["The item is deleted immediately after 1 second", "The cache entry's lifetime is extended every time it is accessed within the sliding window", "The cache value is moved to a slower storage tier", "The cache key is encrypted"], correctAnswer: 1 },
          { id: "q7", question: "How does EF Core Second-Level Caching automatically handle cache invalidation?", options: ["It deletes the entire database", "An interceptor detects entity modifications during SaveChangesAsync and automatically evicts related query cache tags/keys in Redis", "By running a background cron job once per day", "It never invalidates cache"], correctAnswer: 1 },
          { id: "q8", question: "Why is adding random jitter (e.g. +/- 5% seconds) to cache TTLs recommended?", options: ["To prevent all related cache keys from expiring at the exact same instant and causing concurrent database spikes", "To encrypt cache keys", "To make Redis faster", "To save RAM"], correctAnswer: 0 },
          { id: "q9", question: "What happens to the DbContext First-Level Cache when 'context.Dispose()' is called at the end of a web request?", options: ["It is uploaded to Azure Blob Storage", "It is cleared and garbage collected immediately", "It is persisted to SQLite", "It remains in memory forever"], correctAnswer: 1 },
          { id: "q10", question: "Which Redis data structure is optimal for caching structured JSON documents with field-level querying?", options: ["Redis Strings with JSON.SET (RedisJSON)", "Redis Bitmaps", "Redis Pub/Sub", "Redis HyperLogLog"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. Multi-Tenancy Architecture Patterns & Cloud NoSQL/Cosmos DB Integration",
      detail: "Master modern cloud database architectures: Multi-Tenancy strategies (Database-per-tenant, Schema-per-tenant, and Shared-Database with Discriminator column + Global Query Filters + Tenant Interceptors), Azure Cosmos DB Provider for EF Core (Partition Keys, WithPartitionKey, hierarchical partitioning, embedded documents vs normalized references, Cosmos DB Change Feed), Multi-Provider architecture, and testing data access layers with Testcontainers and real database engines.",
      tags: ["Multi-Tenancy", "Cosmos DB", "NoSQL", "Partition Keys", "Testcontainers", "Npgsql", "PostgreSQL", "Database-per-Tenant", "Shared-Database"],
      key: ["3 Multi-Tenancy Architecture Patterns", "Cosmos DB EF Core Provider & Partition Keys", "Testcontainers Integration Testing", "Dynamic DbContext Tenant Resolution"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Multi-Tenant Enterprise SaaS with Azure Cosmos DB & PostgreSQL",
          "Architecting a global multi-tenant SaaS application serving 500 enterprise corporate tenants. For transactional ERP relational workloads, we implement a Shared Database with dynamic TenantId column isolation enforced via Global Query Filters and automated tenant resolution from JWT claims. For ultra-scale global audit telemetry, we utilize the EF Core Azure Cosmos DB provider with hierarchical partition keys ('/TenantId', '/CustomerId'), ensuring high-throughput sub-10ms reads globally across geo-replicated regions.",
          "Analogy: Multi-tenancy strategies are like housing options: 1) Database-per-tenant is like building individual private houses for every family (maximum isolation, highest cost and maintenance). 2) Schema-per-tenant is like townhouses in a gated community (shared land/infrastructure, separate building boundaries). 3) Shared-database with tenant discriminator is like an apartment building with secure electronic keycards for every unit (most cost-effective, shared resources, requires strict security locks on every door).",
          "// 1. Multi-Tenant DbContext with Automatic Tenant Filtering & Injection\npublic class TenantAwareDbContext : DbContext\n{\n    private readonly ITenantContext _tenantContext;\n\n    public TenantAwareDbContext(DbContextOptions<TenantAwareDbContext> options, ITenantContext tenantContext)\n        : base(options)\n    {\n        _tenantContext = tenantContext;\n    }\n\n    public DbSet<TenantCustomer> Customers => Set<TenantCustomer>();\n\n    protected override void OnModelCreating(ModelBuilder modelBuilder)\n    {\n        base.OnModelCreating(modelBuilder);\n\n        // Automatically filter queries by the currently active Tenant ID\n        modelBuilder.Entity<TenantCustomer>()\n            .HasQueryFilter(c => c.TenantId == _tenantContext.CurrentTenantId);\n    }\n\n    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)\n    {\n        // Automatically assign current TenantId to newly created entities\n        foreach (var entry in ChangeTracker.Entries<ITenantEntity>())\n        {\n            if (entry.State == EntityState.Added)\n            {\n                entry.Entity.TenantId = _tenantContext.CurrentTenantId;\n            }\n        }\n\n        return await base.SaveChangesAsync(cancellationToken);\n    }\n}\n\n// 2. Azure Cosmos DB NoSQL Configuration with Partition Keys in EF Core\npublic class CosmosDbContext : DbContext\n{\n    public DbSet<TelemetryEvent> Events => Set<TelemetryEvent>();\n\n    protected override void OnModelCreating(ModelBuilder modelBuilder)\n    {\n        modelBuilder.Entity<TelemetryEvent>(eb =>\n        {\n            eb.ToContainer(\"TelemetryEvents\");\n            eb.HasNoDiscriminator();\n            eb.HasPartitionKey(e => e.TenantId); // Crucial for Cosmos DB scalability\n            eb.Property(e => e.Id).ToJsonProperty(\"id\");\n        });\n    }\n}",
          "Pro tip: Always specify the partition key using '.WithPartitionKey(tenantId)' when querying Azure Cosmos DB in EF Core. Omitting the partition key triggers expensive cross-partition scans that consume massive Request Units (RUs)."),
        DC("Multi-Tenancy with EF Core & Azure Cosmos DB Provider — Microsoft Learn", "https://learn.microsoft.com/en-us/ef/core/providers/cosmos/", "Microsoft Learn"),
        YT("Multi-Tenancy Patterns in .NET & EF Core — Milan Jovanović", "https://www.youtube.com/watch?v=kYJ8QjV5Fbg", "Milan Jovanović"),
        CR("Cloud-Native Data Patterns with Azure Cosmos DB & EF Core — Microsoft Architecture", "https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/quickstart-dotnet", "Microsoft Architecture")
      ],
      prac: [
        EX("Build a Multi-Tenant Web API with Tenant Resolution and Global Query Filter Isolation", "https://learn.microsoft.com/en-us/ef/core/querying/filters#example", "Microsoft Learn", "Multi-Tenancy Lab"),
        CH("Write Real-World Integration Tests for EF Core Using Testcontainers with PostgreSQL/SQL Server Containers", "https://testcontainers.com/modules/postgresql/", "Testcontainers", "Integration Testing Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Cosmos DB Developer Specialty (DP-420)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-cosmos-db-developer-specialty/", "Microsoft", "Professional Certification"),
        CP("Building Multi-Tenant SaaS in .NET — Pluralsight", "https://www.pluralsight.com/courses/asp-dotnet-core-building-multitenant-web-apps", "Pluralsight", "Expert Path")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Three Multi-Tenancy Architecture Patterns",
          subtitle: "Database-per-Tenant vs Schema-per-Tenant vs Shared-Database Isolation",
          content: `Multi-tenancy allows a single application instance to serve multiple distinct customer organizations (tenants).

The 3 Primary Multi-Tenancy Models:

1. Database-per-Tenant (Isolated Databases):
   - Each tenant has their own completely separate database instance.
   - Pros: Maximum data isolation, independent backup/restore, custom schema options.
   - Cons: High infrastructure cost; managing thousands of database connections and migrations is complex.
   - EF Core Strategy: Dynamically switch the DbContext connection string on each HTTP request based on the resolved tenant.

2. Schema-per-Tenant (Isolated Schemas within 1 DB):
   - All tenants share the same database instance, but each has a dedicated database schema (e.g. 'tenant_acme.Orders', 'tenant_globex.Orders').
   - Pros: Logical separation with moderate resource sharing.
   - EF Core Strategy: Configure 'modelBuilder.HasDefaultSchema(_tenant.SchemaName)'.

3. Shared Database, Shared Schema (Discriminator Column):
   - All tenants share the same database tables. Every row includes a 'TenantId' column.
   - Pros: Lowest infrastructure cost, easiest to scale and maintain.
   - Cons: Requires strict, foolproof isolation logic to prevent data leaks.
   - EF Core Strategy: Global Query Filters ('HasQueryFilter(e => e.TenantId == currentTenantId)') + automatic TenantId injection in SaveChanges.`,
          codeSnippet: `// Dynamic Connection String Switching for Database-Per-Tenant
public class DynamicTenantDbContext : DbContext
{
    private readonly ITenantResolver _tenantResolver;

    public DynamicTenantDbContext(
        DbContextOptions<DynamicTenantDbContext> options, 
        ITenantResolver tenantResolver) : base(options)
    {
        _tenantResolver = tenantResolver;
    }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        if (!optionsBuilder.IsConfigured)
        {
            // Dynamically resolve tenant-specific connection string from Azure Key Vault or config
            var connectionString = _tenantResolver.GetTenantConnectionString();
            optionsBuilder.UseSqlServer(connectionString);
        }
    }
}`,
          keyTakeaways: [
            "Database-per-Tenant offers maximum isolation; Shared-Database offers maximum cost-efficiency.",
            "Shared-Database architecture relies on EF Core Global Query Filters for automated isolation.",
            "Always automate TenantId assignment in SaveChanges to prevent developer error."
          ],
          proTip: "In Shared Database multi-tenancy, always add composite indexes with TenantId as the leading column (e.g. `HasIndex(x => new { x.TenantId, x.CustomerId })`) to ensure fast index seeks and strict data boundaries."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Azure Cosmos DB NoSQL Provider in EF Core",
          subtitle: "Partition Keys, Hierarchical Partitioning, and RU Optimization",
          content: `EF Core includes a dedicated provider for Azure Cosmos DB (Microsoft.EntityFrameworkCore.Cosmos), enabling LINQ queries against globally distributed NoSQL JSON documents.

Key Cosmos DB Concepts in EF Core:
1. Container & Partition Key Mapping:
   - 'eb.ToContainer("Orders")'
   - 'eb.HasPartitionKey(o => o.CustomerId)'
2. Partition Key Routing:
   Always include the partition key in queries using '.WithPartitionKey(id)':
   'var orders = await context.Orders.WithPartitionKey(customerId).ToListAsync();'
   - Point reads (id + partitionKey) consume only 1 Request Unit (RU).
   - Queries without partition keys cause expensive, slow cross-partition fan-out scans across physical partitions.
3. Embedded vs Referenced Documents:
   - Use 'OwnsMany' to store line items directly inside the parent order JSON document.`,
          codeSnippet: `// Configuring Azure Cosmos DB in EF Core
public class CosmosAppDbContext : DbContext
{
    public DbSet<OrderDocument> Orders => Set<OrderDocument>();

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        optionsBuilder.UseCosmos(
            accountEndpoint: "https://my-cosmos.documents.azure.com:443/",
            accountKey: "my-secret-key",
            databaseName: "CommerceDb");
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<OrderDocument>(eb =>
        {
            eb.ToContainer("Orders");
            eb.HasPartitionKey(o => o.CustomerId); // Logical Partition Key
            eb.Property(o => o.Id).ToJsonProperty("id");
            
            // Embed LineItems directly inside Order JSON document
            eb.OwnsMany(o => o.Items);
        });
    }
}`,
          keyTakeaways: [
            "EF Core Cosmos DB provider allows querying NoSQL document stores with standard LINQ.",
            "HasPartitionKey is mandatory for high-scale multi-partition performance.",
            "Always use .WithPartitionKey() to avoid expensive cross-partition query scans."
          ],
          proTip: "In Cosmos DB, embed child collections (OwnsMany) when children are always loaded and updated together with the parent aggregate root (e.g. Order and OrderItems)."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Integration Testing with Testcontainers for .NET",
          subtitle: "Testing Real PostgreSQL & SQL Server Databases in Docker vs InMemory Provider",
          content: `Why the InMemory Provider is Dangerous for Testing:
The EF Core 'UseInMemoryDatabase' provider does NOT behave like a relational database:
- It ignores relational foreign key constraints and cascade delete rules.
- It translates LINQ differently than SQL Server / PostgreSQL.
- It does not support transactions, raw SQL, or stored procedures.

The Modern Standard: Testcontainers for .NET
Testcontainers spins up real, isolated Docker containers (SQL Server, PostgreSQL, Redis) programmatically during test suite execution and tears them down after tests complete.`,
          codeSnippet: `// Integration Test using Testcontainers with Real PostgreSQL Container
public class CustomerRepositoryTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _dbContainer = new PostgreSqlBuilder()
        .WithImage("postgres:16-alpine")
        .WithDatabase("test_db")
        .WithUsername("postgres")
        .WithPassword("StrongPassword123!")
        .Build();

    private AppDbContext _context = null!;

    public async Task InitializeAsync()
    {
        await _dbContainer.StartAsync();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql(_dbContainer.GetConnectionString())
            .Options;

        _context = new AppDbContext(options);
        await _context.Database.MigrateAsync(); // Apply real migrations to container!
    }

    [Fact]
    public async Task Can_Insert_And_Retrieve_Customer_With_Real_ForeignKeys()
    {
        var customer = new Customer { Name = "Enterprise Corp" };
        _context.Customers.Add(customer);
        await _context.SaveChangesAsync();

        var retrieved = await _context.Customers.FindAsync(customer.Id);
        Assert.NotNull(retrieved);
        Assert.Equal("Enterprise Corp", retrieved.Name);
    }

    public async Task DisposeAsync() => await _dbContainer.DisposeAsync();
}`,
          keyTakeaways: [
            "UseInMemoryDatabase does not enforce relational integrity and gives false test confidence.",
            "Testcontainers executes automated integration tests against real Dockerized SQL engines.",
            "Guarantees that migrations, raw SQL, and complex LINQ queries behave identically in CI and production."
          ],
          proTip: "Use Testcontainers with Respawn (a high-speed database reset library) to wipe table data between test runs in under 10ms without rebuilding the database schema."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What are the three standard database architectures for Multi-Tenancy?", options: ["Local, Remote, Hybrid", "Database-per-Tenant, Schema-per-Tenant, and Shared-Database with Discriminator Column", "Microservice, Monolith, Serverless", "Docker, Kubernetes, VM"], correctAnswer: 1 },
          { id: "q2", question: "How does the Shared-Database multi-tenancy model enforce tenant isolation in EF Core?", options: ["By using separate ports on the router", "By appending a TenantId column to tables, combined with Global Query Filters and SaveChanges interceptors", "By running distinct C# processes", "By encrypting table names"], correctAnswer: 1 },
          { id: "q3", question: "What is the primary role of a Partition Key in the Azure Cosmos DB EF Core provider?", options: ["It provides visual color themes", "It defines how JSON documents are distributed across physical storage partitions for massive horizontal scale", "It encrypts user passwords", "It creates relational foreign keys"], correctAnswer: 1 },
          { id: "q4", question: "What happens if you execute a Cosmos DB LINQ query without specifying a partition key (.WithPartitionKey)?", options: ["The query is rejected by the compiler", "Cosmos DB performs an expensive cross-partition fan-out query, consuming significantly more Request Units (RUs)", "The database crashes", "It returns random data"], correctAnswer: 1 },
          { id: "q5", question: "Why is EF Core's 'UseInMemoryDatabase' discouraged for serious integration testing?", options: ["It is too fast", "It does not enforce relational constraints, foreign keys, transactions, or SQL translation fidelity", "It only works on Windows", "It requires a paid license"], correctAnswer: 1 },
          { id: "q6", question: "What is Testcontainers for .NET?", options: ["A tool for creating C# classes", "A library that spins up real Docker containers (SQL Server, PostgreSQL, Redis) on-demand for automated integration tests", "A package manager", "A code linter"], correctAnswer: 1 },
          { id: "q7", question: "How do you map an entity to a specific Azure Cosmos DB container in EF Core Fluent API?", options: ["builder.ToContainer(\"ContainerName\")", "builder.ToTable(\"ContainerName\")", "builder.UseCosmosContainer(\"ContainerName\")", "builder.HasContainer(\"ContainerName\")"], correctAnswer: 0 },
          { id: "q8", question: "What open-source library is commonly paired with Testcontainers to reset database tables in under 10ms between test runs?", options: ["Respawn", "AutoMapper", "MediatR", "FluentValidation"], correctAnswer: 0 },
          { id: "q9", question: "How do you automatically assign the current TenantId during entity creation in a multi-tenant application?", options: ["By asking the user to type it", "By overriding SaveChangesAsync or using an ISaveChangesInterceptor to populate TenantId from the ambient tenant context", "By generating a random number", "In the database trigger only"], correctAnswer: 1 },
          { id: "q10", question: "Which PostgreSQL EF Core provider is the official industry standard for .NET applications?", options: ["Npgsql.EntityFrameworkCore.PostgreSQL", "MySql.Data.EntityFrameworkCore", "Microsoft.EntityFrameworkCore.Postgres", "PgClient.EFCore"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
