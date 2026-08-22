import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./efHelpers";

export const EF_PHASE_1: Phase = {
  label: "Phase 1 — Architecture, Modeling, Relationships & Migrations",
  subs: [
    {
      title: "1. EF Core Architecture, DbContext Lifecycles & DbContextFactory",
      detail: "Master the internal architecture of Entity Framework Core: DbContext lifecycle, ChangeTracker engine, StateManager, Database Providers (SQL Server, PostgreSQL, SQLite, Cosmos), DbContext Pooling (AddDbContextPool), thread safety constraints, and resolving multi-threading challenges in Blazor, background workers, and parallel tasks using IDbContextFactory<T>.",
      tags: ["DbContext", "DbContextPool", "IDbContextFactory", "ChangeTracker", "Thread Safety", "Architecture", "Dependency Injection", "Connection Resiliency"],
      key: ["DbContext Lifetime & Pooling", "Thread Safety Rules", "IDbContextFactory for Workers & Blazor", "Connection Resiliency (EnableRetryOnFailure)"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: High-Throughput Background Ingestion Engine with IDbContextFactory",
          "Building an IoT telemetry processor ingesting 20,000 sensor readings per second using .NET BackgroundService. Because DbContext is strictly NOT thread-safe, sharing a single scoped DbContext across parallel Task.WhenAll() or Channels throws InvalidOperationException ('A second operation was started on this context instance before a previous operation completed'). We inject IDbContextFactory<AppDbContext> to spawn short-lived, pooled DbContext instances per batch, executing parallel insertions safely with connection retry policies.",
          "Analogy: DbContext is like a single-use notepad held by a single database clerk. The clerk can only write one line at a time. If two workers shout orders simultaneously at the same clerk (multi-threading), the clerk panics and tears up the paper (InvalidOperationException). IDbContextFactory is like a rapid-dispensing notepad printer: whenever a worker has a task, they take a fresh notepad, write their notes, hand it to the filing cabinet (database), and recycle it back to the pool.",
          "// 1. Program.cs - Registering DbContext Pool & Factory\nbuilder.Services.AddPooledDbContextFactory<AppDbContext>(options =>\n{\n    options.UseSqlServer(builder.Configuration.GetConnectionString(\"DefaultConnection\"),\n        sqlOptions =>\n        {\n            sqlOptions.EnableRetryOnFailure(\n                maxRetryCount: 5,\n                maxRetryDelay: TimeSpan.FromSeconds(30),\n                errorNumbersToAdd: null);\n            sqlOptions.CommandTimeout(30);\n        })\n    .EnableDetailedErrors()\n    .EnableSensitiveDataLogging(builder.Environment.IsDevelopment());\n});\n\n// 2. Parallel Background Worker Using DbContextFactory\npublic class TelemetryBatchProcessor : BackgroundService\n{\n    private readonly IDbContextFactory<AppDbContext> _contextFactory;\n    private readonly ChannelReader<SensorReading> _channelReader;\n    private readonly ILogger<TelemetryBatchProcessor> _logger;\n\n    public TelemetryBatchProcessor(\n        IDbContextFactory<AppDbContext> contextFactory,\n        ChannelReader<SensorReading> channelReader,\n        ILogger<TelemetryBatchProcessor> logger)\n    {\n        _contextFactory = contextFactory;\n        _channelReader = channelReader;\n        _logger = logger;\n    }\n\n    protected override async Task ExecuteAsync(CancellationToken stoppingToken)\n    {\n        while (!stoppingToken.IsCancellationRequested && await _channelReader.WaitToReadAsync(stoppingToken))\n        {\n            var batch = new List<SensorReading>();\n            while (batch.Count < 500 && _channelReader.TryRead(out var reading))\n            {\n                batch.Add(reading);\n            }\n\n            // Create an isolated DbContext instance from the pool for this worker batch\n            await using var context = await _contextFactory.CreateDbContextAsync(stoppingToken);\n            await context.SensorReadings.AddRangeAsync(batch, stoppingToken);\n            await context.SaveChangesAsync(stoppingToken);\n\n            _logger.LogInformation(\"Successfully ingested {Count} sensor records.\", batch.Count);\n        }\n    }\n}",
          "Pro tip: Never register DbContext as a Singleton in Dependency Injection. In ASP.NET Core web applications, default to Scoped (via AddDbContext or AddDbContextPool). For multi-threaded services (BackgroundService, Blazor Server, parallel Task.Run), always use IDbContextFactory<T>."),
        DC("DbContext Lifetime, Configuration, and Initialization — Microsoft Learn", "https://learn.microsoft.com/en-us/ef/core/dbcontext-configuration/", "Microsoft Learn"),
        YT("DbContext Pooling and Factory Deep Dive in .NET — Nick Chapsas", "https://www.youtube.com/watch?v=kYJ8QjV5Fbg", "Nick Chapsas"),
        CR("Entity Framework Core in Action (2nd Edition) — Jon P Smith", "https://www.manning.com/books/entity-framework-core-in-action-second-edition", "Manning Publications")
      ],
      prac: [
        EX("Configure DbContext Pooling and Resilient Retries in ASP.NET Core", "https://learn.microsoft.com/en-us/ef/core/performance/advanced-performance-topics#dbcontext-pooling", "Microsoft Learn", "DbContext Lab"),
        CH("Build a Multi-Threaded Data Importer using IDbContextFactory and System.Threading.Channels", "https://github.com/dotnet/EntityFramework.Docs", "GitHub", "Architecture Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204) — Data Storage & EF Core", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CP("EF Core Deep Dive: Architecture & Internals — Pluralsight", "https://www.pluralsight.com/courses/ef-core-6-fundamentals", "Pluralsight", "Advanced Path")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Internal Architecture of Entity Framework Core",
          subtitle: "ChangeTracker, QueryCompiler, StateManager, and Database Providers",
          content: `Entity Framework Core is a lightweight, extensible, and cross-platform Object-Relational Mapper (ORM) for .NET.

Core Architectural Subsystems:
1. DbContext: The primary unit-of-work and gateway abstraction combining the Unit of Work and Repository patterns. It coordinates querying, change tracking, transactions, and schema management.
2. ChangeTracker & StateManager: The tracking engine that monitors property modifications, entity states (Added, Modified, Unchanged, Deleted, Detached), and navigation fixup.
3. QueryCompiler & LINQ Translation Pipeline: Parses C# Expression Trees (IQueryable<T>), translates them into provider-agnostic Relational Command Trees, and renders optimized native SQL statements.
4. Database Provider Layer: Pluggable drivers (Microsoft.EntityFrameworkCore.SqlServer, Npgsql.EntityFrameworkCore.PostgreSQL, Pomelo.EntityFrameworkCore.MySql, SQLite, Cosmos) that translate relational abstractions into dialect-specific SQL, data types, and index syntax.
5. Model Building Pipeline: Compiles entity metadata during startup via OnModelCreating, generating a cached IModel metadata graph.`,
          codeSnippet: `// Exploring EF Core Internal Components
public class DiagnosticService
{
    private readonly AppDbContext _context;

    public DiagnosticService(AppDbContext context) => _context = context;

    public void InspectInternalState()
    {
        // Accessing the ChangeTracker StateManager
        var entries = _context.ChangeTracker.Entries();
        foreach (var entry in entries)
        {
            Console.WriteLine($"Entity: {entry.Entity.GetType().Name} | State: {entry.State}");
        }

        // Accessing the Compiled Model Metadata
        var entityType = _context.Model.FindEntityType(typeof(Product));
        var tableName = entityType?.GetTableName();
        var primaryKey = entityType?.FindPrimaryKey()?.Properties.Select(p => p.Name);
        
        Console.WriteLine($"Mapped Table: {tableName} | PK: {string.Join(",", primaryKey ?? Array.Empty<string>())}");
    }
}`,
          keyTakeaways: [
            "DbContext coordinates the Unit of Work and Identity Map patterns for entity persistence.",
            "The LINQ QueryCompiler translates Expression Trees into relational SQL via provider-specific AST visitors.",
            "The compiled IModel is cached per application domain, ensuring zero startup penalty on subsequent requests."
          ],
          proTip: "EF Core builds its IModel once per DbContext type and caches it. Avoid dynamic conditional logic inside OnModelCreating that depends on per-request data (like current user or tenant ID) because it will invalidate model caching and trigger severe memory leaks."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: DbContext Lifetimes, Scopes & Thread Safety",
          subtitle: "Why DbContext is NOT Thread-Safe & How Concurrency Bugs Occur",
          content: `One of the most frequent critical failures in .NET applications is violating DbContext thread safety.

Thread Safety Invariant:
An instance of DbContext is strictly NOT thread-safe. Any attempt to invoke queries, Add/Update/Delete methods, or SaveChangesAsync concurrently from multiple threads on the same DbContext instance will corrupt the internal StateManager and throw InvalidOperationException.

Common Anti-Patterns:
1. Registering DbContext as Singleton: Sharing one context across all web requests causes immediate cross-thread race conditions and runaway memory growth in the ChangeTracker.
2. Parallel LINQ / Task.WhenAll with Single DbContext:
   // ❌ CRASH: Two queries running simultaneously on the same DbContext
   await Task.WhenAll(
       context.Users.ToListAsync(),
       context.Orders.ToListAsync()
   );
3. Passing Scoped DbContext into Fire-and-Forget Background Tasks:
   // ❌ CRASH: ObjectDisposedException when the HTTP request scope terminates
   _ = Task.Run(async () => await context.Logs.AddAsync(log));`,
          codeSnippet: `// ❌ DANGEROUS: Concurrent execution on single DbContext
public async Task ProcessDataBadAsync(AppDbContext context)
{
    var task1 = context.Products.Where(p => p.Price > 100).ToListAsync();
    var task2 = context.Categories.ToListAsync();
    
    // Throws: InvalidOperationException: "A second operation was started on this context instance..."
    await Task.WhenAll(task1, task2); 
}

//  CORRECT: Sequential execution or isolated contexts
public async Task ProcessDataCorrectAsync(AppDbContext context)
{
    // Sequential await preserves single-threaded execution on the scoped context
    var products = await context.Products.Where(p => p.Price > 100).ToListAsync();
    var categories = await context.Categories.ToListAsync();
}`,
          keyTakeaways: [
            "DbContext is single-threaded; never call asynchronous methods concurrently on the same instance.",
            "Default to Scoped lifetime in ASP.NET Core web applications.",
            "Never use Task.WhenAll on queries sharing the same DbContext instance."
          ],
          proTip: "To execute parallel database queries in a single HTTP request, inject IDbContextFactory<T> and create separate DbContext instances for each parallel task."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: DbContext Pooling (AddDbContextPool)",
          subtitle: "Eliminating Allocation Overhead in High-Throughput Microservices",
          content: `In high-performance ASP.NET Core applications processing tens of thousands of requests per second, instantiating and garbage-collecting a new DbContext instance on every HTTP request creates measurable CPU and GC allocation overhead.

How DbContext Pooling Works:
1. Object Pool Architecture: AddDbContextPool maintains an internal pool of pre-allocated DbContext instances (default pool size: 1024).
2. Lifecycle: When an HTTP request begins, ASP.NET Core rents a DbContext from the pool.
3. Reset & Return: When the request scope disposes, the DbContext state is reset (ChangeTracker cleared, event listeners detached, connections closed) and returned to the pool for the next request.

Restrictions of DbContext Pooling:
- The DbContext constructor cannot accept transient or scoped dependencies (e.g. current user, tenant service). All state must be passed to methods or resolved lazily via context options.`,
          codeSnippet: `// Program.cs - Enabling DbContext Pooling
builder.Services.AddDbContextPool<AppDbContext>(options =>
{
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"),
        sqlOptions =>
        {
            sqlOptions.MaxBatchSize(100); // Optimize batch size for SaveChanges
        });
}, poolSize: 128); // Customize pool size based on expected concurrency`,
          keyTakeaways: [
            "DbContext pooling reuses context instances, significantly reducing heap allocations and GC gen0 collections.",
            "Requires DbContext constructors to only take DbContextOptions<T>.",
            "Changes are automatically reset before the context returns to the pool."
          ],
          proTip: "Benchmark your service under load with BenchmarkDotNet or k6: AddDbContextPool typically reduces request allocation by 15-30% on high-RPS web APIs."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: IDbContextFactory in Blazor & Background Workers",
          subtitle: "Managing Context Lifetimes in Long-Lived Scopes & Threaded Jobs",
          content: `In long-lived components like Blazor Server circuits or BackgroundService workers, the standard Scoped DbContext is either unavailable or lives too long, leading to stale data and memory bloat.

The Solution: IDbContextFactory<TDbContext>
The factory pattern allows you to create short-lived, unit-of-work DbContext instances on-demand:
1. Controlled Lifetime: Create context with 'await using var context = await factory.CreateDbContextAsync()'.
2. Immediate Disposal: Context and ChangeTracker are disposed immediately after the query or mutation completes.
3. Pooled Factory: Using 'AddPooledDbContextFactory' combines the speed of object pooling with the flexibility of the factory pattern.`,
          codeSnippet: `// Blazor Server Component or Worker utilizing IDbContextFactory
public class OrderProcessingWorker : BackgroundService
{
    private readonly IDbContextFactory<AppDbContext> _contextFactory;

    public OrderProcessingWorker(IDbContextFactory<AppDbContext> contextFactory)
    {
        _contextFactory = contextFactory;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            // Spawn an isolated, short-lived context for this unit of work
            await using (var context = await _contextFactory.CreateDbContextAsync(stoppingToken))
            {
                var pendingOrders = await context.Orders
                    .Where(o => o.Status == OrderStatus.Pending)
                    .Take(50)
                    .ToListAsync(stoppingToken);

                foreach (var order in pendingOrders)
                {
                    order.Status = OrderStatus.Processing;
                }

                await context.SaveChangesAsync(stoppingToken);
            } // Context disposed and returned to pool cleanly

            await Task.Delay(TimeSpan.FromSeconds(10), stoppingToken);
        }
    }
}`,
          keyTakeaways: [
            "IDbContextFactory is essential for Blazor Server and BackgroundService architectures.",
            "Always wrap created contexts in 'await using' to guarantee timely connection closure and pool return.",
            "Prevents stale cached entities in the ChangeTracker across long-lived loops."
          ],
          proTip: "In .NET 8/9, use 'builder.Services.AddPooledDbContextFactory<AppDbContext>()' to gain both factory decoupling and zero-allocation object pooling."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Connection Resiliency & Execution Strategies",
          subtitle: "Handling Transient Database Failures, Deadlocks & Socket Timeouts",
          content: `In cloud environments (Azure SQL, AWS RDS, GCP Cloud SQL), transient network dropouts, failovers, and throttle limits occur regularly.

Execution Strategy Engine:
EF Core provides built-in connection resiliency via execution strategies:
1. Automatic Retries: Detects transient SQL error codes (e.g. Error 4060, 40197, 40501, 40613, 49918, 49919, 49920, 11001) and automatically re-executes queries and SaveChangesAsync with exponential backoff.
2. User-Initiated Transactions: When wrapping operations in explicit 'BeginTransactionAsync', standard retries cannot run automatically because the transaction state cannot be replayed without user coordination. You must use 'strategy.ExecuteAsync()'.`,
          codeSnippet: `// 1. Enabling Resiliency in Program.cs
options.UseSqlServer(connectionString, sqlOptions =>
{
    sqlOptions.EnableRetryOnFailure(
        maxRetryCount: 5,
        maxRetryDelay: TimeSpan.FromSeconds(15),
        errorNumbersToAdd: new[] { 1205 }); // Include SQL Deadlock (1205) for retries
});

// 2. Executing Explicit Transactions with Resilient Execution Strategy
public async Task TransferFundsAsync(AppDbContext context, int fromId, int toId, decimal amount)
{
    var strategy = context.Database.CreateExecutionStrategy();

    await strategy.ExecuteAsync(async () =>
    {
        await using var transaction = await context.Database.BeginTransactionAsync();

        var source = await context.Accounts.FindAsync(fromId) 
            ?? throw new InvalidOperationException("Source account not found");
        var destination = await context.Accounts.FindAsync(toId) 
            ?? throw new InvalidOperationException("Destination account not found");

        source.Balance -= amount;
        destination.Balance += amount;

        await context.SaveChangesAsync();
        await transaction.CommitAsync();
    });
}`,
          keyTakeaways: [
            "EnableRetryOnFailure automatically retries queries and SaveChanges on transient cloud network glitches.",
            "Explicit database transactions MUST be wrapped inside 'strategy.ExecuteAsync()' to support retries safely.",
            "Avoid non-idempotent operations (like sending an external email) inside a retryable execution strategy."
          ],
          proTip: "Never place side-effects (like firing an external Stripe payment or publishing a RabbitMQ message) inside 'strategy.ExecuteAsync()' because if a transient DB error occurs during commit, the external side effect will execute multiple times."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Why is DbContext NOT thread-safe in Entity Framework Core?", options: ["It uses static memory buffers", "Its internal ChangeTracker and StateManager assume single-threaded access and do not use thread synchronization locks", "C# async/await does not support multi-threading", "The database network driver only allows one socket connection per process"], correctAnswer: 1 },
          { id: "q2", question: "What exception is thrown when two threads attempt to execute queries on the same DbContext instance simultaneously?", options: ["NullReferenceException", "InvalidOperationException ('A second operation was started on this context instance...')", "ConcurrencyException", "SqlException"], correctAnswer: 1 },
          { id: "q3", question: "What is the recommended Dependency Injection lifetime for DbContext in standard ASP.NET Core Web APIs?", options: ["Transient", "Scoped", "Singleton", "Pooled Singleton"], correctAnswer: 1 },
          { id: "q4", question: "What is the primary performance benefit of using 'AddDbContextPool'?", options: ["It caches all database records in RAM permanently", "It reuses DbContext instances to eliminate instantiation and GC allocation overhead", "It converts SQL queries into binary compiled RPC", "It skips database schema validation"], correctAnswer: 1 },
          { id: "q5", question: "Which pattern should be used to provide isolated DbContext instances in multi-threaded background workers and Blazor Server?", options: ["IDbContextFactory<T>", "IServiceScopeFactory as Singleton", "Direct 'new DbContext()' constructor invocation", "ThreadLocal<DbContext>"], correctAnswer: 0 },
          { id: "q6", question: "What does 'EnableRetryOnFailure()' configure in the EF Core SQL Server provider?", options: ["Automatic rollback of all failed transactions", "An execution strategy that retries operations when transient cloud network or throttling errors occur", "A circuit breaker pattern for HTTP APIs", "Continuous database pinging on background thread"], correctAnswer: 1 },
          { id: "q7", question: "How must explicit transactions (BeginTransactionAsync) be handled when connection resiliency retries are enabled?", options: ["They must be executed inside 'strategy.ExecuteAsync()'", "Explicit transactions are completely forbidden with retries", "They must use TransactionScope only", "They must be committed synchronously"], correctAnswer: 0 },
          { id: "q8", question: "What happens to the compiled IModel metadata in EF Core after the first DbContext initialization?", options: ["It is discarded and recompiled on every single query", "It is cached in memory per DbContext type for the application's entire lifetime", "It is written to a temporary JSON file on disk", "It is uploaded to the database master schema table"], correctAnswer: 1 },
          { id: "q9", question: "Why is putting dynamic per-user logic inside OnModelCreating considered a severe anti-pattern?", options: ["It violates C# syntax rules", "It breaks model caching, triggering model recompilation and severe memory leaks on every request", "It disables SQL indexes", "It crashes the Kestrel web server"], correctAnswer: 1 },
          { id: "q10", question: "What method is used to clear all tracked entities from a DbContext without disposing it?", options: ["context.Dispose()", "context.ChangeTracker.Clear()", "context.Reset()", "context.Database.Flush()"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Relational Domain Modeling, Fluent API, Relationships & Hierarchy Mapping",
      detail: "Deep dive into enterprise data modeling: Data Annotations vs Fluent API (IEntityTypeConfiguration<T>), complex relationships (1:1, 1:N, M:N with explicit payload join entities, Cascade Delete behaviors: Cascade, Restrict, SetNull, ClientCascade), Inheritance mapping strategies (Table-per-Hierarchy / TPH, Table-per-Type / TPT, Table-per-Concrete-Class / TPC), Value Objects & Owned Entities, Complex Types (EF Core 8/9), Value Converters (JSON columns, encrypted properties), and Shadow/Backing properties.",
      tags: ["Fluent API", "TPH", "TPT", "TPC", "Relationships", "Cascade Delete", "Owned Types", "Value Converters", "Shadow Properties", "JSON Columns"],
      key: ["IEntityTypeConfiguration<T>", "Cascade Delete Rules", "Inheritance Strategies (TPH, TPT, TPC)", "Owned Entities & Complex Types", "JSON Columns Mapping"],
      diff: "hard",
      level: "Basic",
      res: [
        AI("Real-World: E-Commerce Multi-Vendor Domain with Complex Hierarchy & JSON Documents",
          "Architecting an enterprise marketplace database: Products have diverse polymorphic subtypes (PhysicalProduct with shipping dimensions, DigitalProduct with download tokens, SubscriptionProduct with billing frequency). Customers have Value Objects (Address, BillingDetails) mapped as Owned Types, and Order entities store localized multi-currency LineItems directly as structured JSON columns with full LINQ querying support. All entity mapping is decoupled into individual IEntityTypeConfiguration<T> classes using Fluent API.",
          "Analogy: Data Annotations are like sticky notes taped directly to your C# domain classes (messy, couples domain logic to persistence framework). Fluent API with IEntityTypeConfiguration is like a professional CAD blueprint kept in the architect's office (clean separation of concerns, complete structural control, leaves the domain entities pure and testable).",
          "// 1. Pure Domain Model with Value Objects & Inheritance\npublic abstract class Product\n{\n    public Guid Id { get; protected set; } = Guid.NewGuid();\n    public string Name { get; set; } = string.Empty;\n    public decimal BasePrice { get; set; }\n    public List<ProductReview> Reviews { get; set; } = new();\n}\n\npublic class PhysicalProduct : Product\n{\n    public double WeightKg { get; set; }\n    public Dimensions Dimensions { get; set; } = null!;\n}\n\npublic class DigitalProduct : Product\n{\n    public string DownloadUrl { get; set; } = string.Empty;\n    public int LicenseLimit { get; set; }\n}\n\n// 2. Value Object (Owned Type)\npublic record Dimensions(double Length, double Width, double Height);\n\n// 3. Fluent Configuration Class (Clean Architecture)\npublic class PhysicalProductConfiguration : IEntityTypeConfiguration<PhysicalProduct>\n{\n    public void Configure(EntityTypeBuilder<PhysicalProduct> builder)\n    {\n        builder.Property(p => p.WeightKg).HasPrecision(6, 2);\n        builder.OwnsOne(p => p.Dimensions, d =>\n        {\n            d.Property(x => x.Length).HasColumnName(\"Dim_Length\");\n            d.Property(x => x.Width).HasColumnName(\"Dim_Width\");\n            d.Property(x => x.Height).HasColumnName(\"Dim_Height\");\n        });\n    }\n}\n\n// 4. DbContext Registering All Configurations Cleanly\npublic class StoreDbContext : DbContext\n{\n    public DbSet<Product> Products => Set<Product>();\n\n    protected override void OnModelCreating(ModelBuilder modelBuilder)\n    {\n        // Discovers and applies all IEntityTypeConfiguration classes from the assembly\n        modelBuilder.ApplyConfigurationsFromAssembly(typeof(StoreDbContext).Assembly);\n    }\n}",
          "Pro tip: Always use 'modelBuilder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly())' in OnModelCreating. Never write hundreds of lines of inline modelBuilder configuration in your DbContext."),
        DC("Modeling Data in EF Core — Microsoft Learn", "https://learn.microsoft.com/en-us/ef/core/modeling/", "Microsoft Learn"),
        YT("Inheritance Mapping in EF Core: TPH vs TPT vs TPC — Milan Jovanović", "https://www.youtube.com/watch?v=F3G8KxWp5aI", "Milan Jovanović"),
        CR("Domain-Driven Design with EF Core — Enterprise Patterns", "https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/infrastructure-persistence-layer-implementation-entity-framework-core", "Microsoft Architecture")
      ],
      prac: [
        EX("Configure Many-to-Many Relationships with Payload Entities and Cascade Rules", "https://learn.microsoft.com/en-us/ef/core/modeling/relationships", "Microsoft Learn", "Modeling Lab"),
        CH("Implement Polymorphic TPH and TPC Inheritance with Value Converters and JSON Columns", "https://github.com/dotnet/EntityFramework.Docs", "GitHub", "Domain Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Database Administrator Associate (DP-300)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-database-administrator-associate/", "Microsoft", "Professional Certification"),
        CP("EF Core Advanced Data Modeling — Pluralsight", "https://www.pluralsight.com/courses/ef-core-6-advanced-features", "Pluralsight", "Expert Path")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Fluent API vs Data Annotations & Configuration Architecture",
          subtitle: "Clean Architecture Separation with IEntityTypeConfiguration<T>",
          content: `In production enterprise codebases, keeping domain entities pure and decoupled from infrastructure concerns is a primary tenet of Clean Architecture.

Data Annotations vs Fluent API:
- Data Annotations ([Required], [MaxLength(100)], [Table("Orders")]) pollute domain entities with framework attributes and cannot express advanced mappings (composite keys, filtered indexes, value converters, inheritance discriminators).
- Fluent API gives 100% control over database mapping without touching domain entity classes.
- IEntityTypeConfiguration<T> encapsulates configuration for a single entity in a dedicated class file.

Assembly Auto-Discovery:
Using 'modelBuilder.ApplyConfigurationsFromAssembly()' scans the assembly and registers every entity configuration automatically, eliminating massive, unmaintainable OnModelCreating methods.`,
          codeSnippet: `// CustomerConfiguration.cs - Dedicated Fluent API mapping
public class CustomerConfiguration : IEntityTypeConfiguration<Customer>
{
    public void Configure(EntityTypeBuilder<Customer> builder)
    {
        builder.ToTable("Customers", schema: "sales");

        builder.HasKey(c => c.Id);
        builder.Property(c => c.Id).ValueGeneratedNever(); // GUID generated in domain

        builder.Property(c => c.Email)
            .IsRequired()
            .HasMaxLength(256)
            .IsUnicode(false); // VARCHAR instead of NVARCHAR for performance

        builder.HasIndex(c => c.Email)
            .IsUnique()
            .HasDatabaseName("IX_Customers_Email");

        builder.Property(c => c.CreditLimit)
            .HasPrecision(18, 2)
            .HasDefaultValue(0.00m);
    }
}`,
          keyTakeaways: [
            "Fluent API is superior to Data Annotations for complex enterprise mappings.",
            "IEntityTypeConfiguration<T> keeps configuration modular and testable.",
            "ApplyConfigurationsFromAssembly automatically registers all configurations."
          ],
          proTip: "Use '.IsUnicode(false)' on string properties representing ASCII data (like Emails, URLs, GUIDs, Postal Codes) to generate VARCHAR instead of NVARCHAR in SQL Server, saving 50% index and column storage."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Relationship Mappings & Cascade Delete Mechanics",
          subtitle: "1:1, 1:N, M:N with Payload Entities & Referential Integrity Rules",
          content: `Relational integrity depends on precise navigation and foreign key mapping.

Relationship Types:
1. One-to-Many (1:N): Configured with 'HasOne().WithMany().HasForeignKey()'.
2. Many-to-Many (M:N): EF Core supports direct skip navigations ('builder.HasMany().WithMany()') or explicit join entities with payload columns (e.g. Enrollment with EnrolledAt, Grade).
3. One-to-One (1:1): Requires 'HasOne().WithOne()', and you must explicitly designate which entity holds the foreign key.

Cascade Delete Behaviors:
- Cascade: Deleting the parent automatically deletes all dependent child rows in the database.
- Restrict: Prevents deletion of the parent if any dependent child rows exist (throws DbUpdateException).
- SetNull: Sets the dependent's foreign key to NULL on parent deletion (requires nullable foreign key).
- ClientCascade: EF Core deletes dependent entities in memory if loaded, but does not configure ON DELETE CASCADE in the database.`,
          codeSnippet: `// Configuring Many-to-Many Relationship with Explicit Join Payload Entity
public class OrderItemConfiguration : IEntityTypeConfiguration<OrderItem>
{
    public void Configure(EntityTypeBuilder<OrderItem> builder)
    {
        builder.ToTable("OrderItems", "sales");

        // Composite Primary Key
        builder.HasKey(oi => new { oi.OrderId, oi.ProductId });

        builder.HasOne(oi => oi.Order)
            .WithMany(o => o.Items)
            .HasForeignKey(oi => oi.OrderId)
            .OnDelete(DeleteBehavior.Cascade); // Deleting Order deletes its line items

        builder.HasOne(oi => oi.Product)
            .WithMany()
            .HasForeignKey(oi => oi.ProductId)
            .OnDelete(DeleteBehavior.Restrict); // Prevent deleting Product if used in Orders

        builder.Property(oi => oi.UnitPrice).HasPrecision(18, 2);
        builder.Property(oi => oi.Quantity).IsRequired();
    }
}`,
          keyTakeaways: [
            "Always explicitly define 'OnDelete' behavior on foreign keys to avoid accidental cascade deletion of critical data.",
            "Use Restrict or NoAction for master catalog data (e.g. Products, Users) referenced by transaction records.",
            "Explicit join entities allow storing auditing metadata (CreatedAt, Status) directly on relationships."
          ],
          proTip: "In financial and enterprise audit systems, never use 'DeleteBehavior.Cascade' on business-critical records. Use 'DeleteBehavior.Restrict' and implement Soft Deletes instead."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Inheritance Mapping Strategies: TPH, TPT & TPC",
          subtitle: "Trade-offs in Schema Design, Join Overhead, and Polymorphic Querying",
          content: `EF Core supports three distinct strategies for mapping object-oriented class hierarchies to relational tables:

1. Table-per-Hierarchy (TPH) [Default]:
   - All classes in the hierarchy map to a single database table.
   - Uses a 'Discriminator' column to identify the concrete type.
   - Pros: Maximum query performance (zero table joins), fast inserts.
   - Cons: Columns for derived types must be nullable in the database.

2. Table-per-Type (TPT):
   - Base class and each derived class have their own dedicated database tables.
   - Derived tables share the same primary key as the base table (1:1 relationship).
   - Pros: Database normalization; derived columns can be NOT NULL.
   - Cons: Slow queries; querying the base type requires LEFT JOIN across all subtype tables.

3. Table-per-Concrete-Class (TPC) [EF Core 7+]:
   - Each concrete derived class maps to an independent table containing all properties (base + derived).
   - Pros: No nullable columns, fast querying of specific concrete types without joins.
   - Cons: Base type queries require SQL UNION ALL; primary key generation must use Hi/Lo or GUIDs to avoid ID collisions across tables.`,
          codeSnippet: `// 1. TPH Configuration (Single Table with Discriminator)
modelBuilder.Entity<Payment>()
    .HasDiscriminator<string>("PaymentType")
    .HasValue<CreditCardPayment>("CreditCard")
    .HasValue<PayPalPayment>("PayPal")
    .HasValue<BankTransferPayment>("BankTransfer");

// 2. TPT Configuration (Separate Tables with 1:1 Foreign Key)
modelBuilder.Entity<Payment>().ToTable("Payments");
modelBuilder.Entity<CreditCardPayment>().ToTable("CreditCardPayments");
modelBuilder.Entity<PayPalPayment>().ToTable("PayPalPayments");

// 3. TPC Configuration (Independent Concrete Tables)
modelBuilder.Entity<Payment>().UseTpcMappingStrategy();
modelBuilder.Entity<CreditCardPayment>().ToTable("CreditCardPayments");
modelBuilder.Entity<PayPalPayment>().ToTable("PayPalPayments");`,
          keyTakeaways: [
            "TPH is the fastest and most common inheritance strategy due to zero SQL joins.",
            "TPT normalizes tables but introduces severe join penalties on polymorphic queries.",
            "TPC is ideal for clean independent tables when polymorphic base queries are rare."
          ],
          proTip: "Default to TPH unless you have strict database constraints requiring NOT NULL columns on derived properties. If using TPC, generate GUID primary keys to prevent duplicate ID collisions across concrete tables."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Owned Entities, Value Objects & Complex Types",
          subtitle: "Domain-Driven Design Value Objects without Independent Identity",
          content: `In Domain-Driven Design (DDD), Value Objects (e.g. Address, Money, GeoCoordinate) are defined purely by their attributes and have no identity (ID) of their own.

Owned Entity Types ('OwnsOne', 'OwnsMany'):
- The owned entity is part of the owner's table (flattened columns) by default.
- Tracks changes automatically as part of the aggregate root.
- In EF Core 8/9, Complex Types ('ComplexProperty') provide true value object semantics: immutable, no shadow foreign keys, and no identity tracking.

JSON Columns Mapping (EF Core 7/8/9):
EF Core allows mapping owned entities or collections of value objects directly into native database JSON columns (JSON in PostgreSQL, NVARCHAR(MAX) with ISJSON in SQL Server). You can query nested JSON properties directly in LINQ!`,
          codeSnippet: `// 1. Value Object Record
public record Address(string Street, string City, string PostalCode, string Country);

// 2. Aggregate Root Entity
public class Order
{
    public Guid Id { get; set; }
    public Address ShippingAddress { get; set; } = null!;
    public List<OrderMetadata> Tags { get; set; } = new();
}

// 3. Mapping as JSON Column (EF Core 8/9)
public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.HasKey(o => o.Id);

        // Store Address and Tags as Native JSON Document inside Orders table
        builder.OwnsOne(o => o.ShippingAddress, nav => nav.ToJson());
        builder.OwnsMany(o => o.Tags, nav => nav.ToJson());
    }
}

// 4. LINQ Querying Inside the JSON Column (Translates to JSON_VALUE / ->> in SQL!)
var orders = await context.Orders
    .Where(o => o.ShippingAddress.Country == "Canada")
    .ToListAsync();`,
          keyTakeaways: [
            "Owned Entities and Complex Types map DDD Value Objects without creating unnecessary artificial tables.",
            "The '.ToJson()' mapping enables storing rich structured objects inside relational JSON columns.",
            "EF Core translates LINQ property access on JSON columns into native database JSON operators (JSON_VALUE, ->>)."
          ],
          proTip: "Use 'nav.ToJson()' for dynamic document-like metadata (audit logs, flexible product attributes, address snapshots) to avoid table explosion while maintaining full LINQ queryability."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Value Converters, Shadow Properties & Backing Fields",
          subtitle: "Custom Type Serialization, Enum String Conversion & Encrypted Data",
          content: `Value Converters and Shadow Properties allow transforming data between .NET types and database column representations.

1. Value Converters:
   - Enum to String conversion (saving 'Active' instead of 0 in DB).
   - Encrypting sensitive data (credit cards, SSNs) before writing to DB and decrypting on read.
   - Strongly-typed IDs (Ulid, OrderId record struct) to primitive Guid/long.

2. Shadow Properties:
   - Properties that exist in the database and EF Core model, but are NOT defined in the C# domain class (e.g. 'LastModifiedUtc', 'DeletedAt').
   - Accessed using 'EF.Property<T>(entity, "ShadowPropName")'.

3. Backing Fields:
   - Encapsulating domain invariants by exposing read-only IReadOnlyCollection<T> while EF Core populates a private backing field (_items).`,
          codeSnippet: `// 1. Strongly Typed ID & Domain Entity with Private Backing Field
public readonly record struct OrderId(Guid Value);

public class Order
{
    public OrderId Id { get; private set; }
    private readonly List<OrderItem> _items = new();
    public IReadOnlyCollection<OrderItem> Items => _items.AsReadOnly(); // Encapsulated collection
}

// 2. Configuration with Value Converter & Shadow Property
public class OrderConfig : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        // Strongly Typed ID Converter
        builder.HasKey(o => o.Id);
        builder.Property(o => o.Id)
            .HasConversion(id => id.Value, value => new OrderId(value));

        // Shadow Property for Auditing
        builder.Property<DateTime>("LastModifiedUtc")
            .HasDefaultValueSql("GETUTCDATE()");

        // Mapping Private Backing Field
        builder.Navigation(o => o.Items)
            .UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}`,
          keyTakeaways: [
            "Value Converters enable seamless mapping for strongly-typed IDs, enums, and encrypted strings.",
            "Shadow Properties track persistence metadata without polluting pure C# domain classes.",
            "Backing Fields preserve DDD encapsulation by keeping entity collection properties read-only."
          ],
          proTip: "Always use Value Converters for strongly-typed IDs (e.g. `CustomerId`, `OrderId`) to completely prevent subtle bugs where a developer accidentally passes a CustomerId into a method expecting an OrderId."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Why is IEntityTypeConfiguration<T> preferred over Data Annotations in enterprise Clean Architecture?", options: ["It runs faster during runtime SQL execution", "It completely separates database mapping concerns from pure domain entities and supports advanced mappings", "Data Annotations are deprecated in .NET 8", "Fluent API reduces database storage size"], correctAnswer: 1 },
          { id: "q2", question: "Which method automatically discovers and applies all IEntityTypeConfiguration classes in an assembly?", options: ["modelBuilder.ApplyAllConfigurations()", "modelBuilder.ApplyConfigurationsFromAssembly(assembly)", "modelBuilder.DiscoverConfigurations()", "modelBuilder.RegisterConfigurations()"], correctAnswer: 1 },
          { id: "q3", question: "What is the key difference between TPH (Table-per-Hierarchy) and TPT (Table-per-Type)?", options: ["TPH uses multiple tables with foreign keys; TPT uses a single table", "TPH stores the entire hierarchy in one table with a Discriminator; TPT splits each type into its own table joined by PK", "TPH does not support inheritance", "TPT is faster than TPH for all queries"], correctAnswer: 1 },
          { id: "q4", question: "What is the performance drawback of Table-per-Type (TPT) inheritance mapping?", options: ["It requires massive memory allocations in Kestrel", "Polymorphic queries across the base type require expensive SQL LEFT JOINs across all subtype tables", "It does not allow primary keys", "It only works with SQLite"], correctAnswer: 1 },
          { id: "q5", question: "What happens when DeleteBehavior.Restrict is configured on a foreign key relationship?", options: ["EF Core deletes child records automatically", "The database prevents deletion of the parent row if any dependent child rows reference it", "Foreign key is set to NULL", "The entire database table is locked"], correctAnswer: 1 },
          { id: "q6", question: "What is an Owned Entity Type in Entity Framework Core?", options: ["An entity owned by an external API", "A type without its own primary identity that belongs to an owner entity and maps to the same table or JSON column", "An entity with a composite primary key", "A read-only SQL view entity"], correctAnswer: 1 },
          { id: "q7", question: "How do you map an owned entity collection to a native JSON column in EF Core 7/8/9?", options: ["builder.OwnsMany(o => o.Items).ToJson()", "builder.HasJson(o => o.Items)", "builder.UseJsonDocument(o => o.Items)", "builder.Property(o => o.Items).IsJson()"], correctAnswer: 0 },
          { id: "q8", question: "What is a 'Shadow Property' in EF Core?", options: ["A property visible only in debug mode", "A property that exists in the database schema and EF model, but is not declared on the C# entity class", "A property that is always null", "A property encrypted with AES-256"], correctAnswer: 1 },
          { id: "q9", question: "How can you query a Shadow Property named 'CreatedAt' in a LINQ query?", options: ["context.Orders.Where(o => o.CreatedAt > date)", "context.Orders.Where(o => EF.Property<DateTime>(o, \"CreatedAt\") > date)", "context.Orders.GetShadow(\"CreatedAt\")", "context.Orders.Select(\"CreatedAt\")"], correctAnswer: 1 },
          { id: "q10", question: "What does '.IsUnicode(false)' do when configuring a string property in SQL Server?", options: ["Restricts characters to lowercase only", "Generates a VARCHAR column instead of NVARCHAR, cutting storage requirement in half for ASCII data", "Encodes strings in UTF-32", "Disables database index creation"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Enterprise Migrations, Schema Evolution & Zero-Downtime Deployment Strategies",
      detail: "Master database migrations at scale: ModelSnapshot mechanics, Migration History table (__EFMigrationsHistory), CLI and Package Manager tools, generating idempotent SQL deployment scripts (dotnet ef migrations script --idempotent), self-contained Migration Bundles, why context.Database.Migrate() causes deployment deadlocks in Kubernetes, and executing zero-downtime database schema evolution using the Expand/Contract (Parallel Run) pattern.",
      tags: ["Migrations", "ModelSnapshot", "Zero-Downtime", "Idempotent Scripts", "Migration Bundles", "Expand-Contract", "Data Seeding", "CI/CD Deployment"],
      key: ["ModelSnapshot & History Table", "Idempotent SQL Scripts", "Migration Bundles in CI/CD", "Zero-Downtime Expand/Contract Pattern", "Database.Migrate() Pitfalls"],
      diff: "hard",
      level: "Basic",
      res: [
        AI("Real-World: Zero-Downtime Schema Migration on Kubernetes with 50 Pods",
          "Deploying a high-availability banking API running 50 Kubernetes pods. If the app calls 'context.Database.MigrateAsync()' inside Program.cs on startup, 50 pods booting simultaneously will race to apply DDL migrations, causing SQL Server table lock timeouts, metadata corruption, and failed pod readiness probes. Instead, our CI/CD pipeline compiles a standalone 'dotnet ef migrations bundle' executable, runs it as a pre-deploy Kubernetes Job, and applies the Expand/Contract pattern to ensure running v1 pods continue operating seamlessly while v2 pods roll out.",
          "Analogy: Running 'Database.Migrate()' on application startup across 10 Kubernetes pods is like 10 builders running into the same room with sledgehammers to knock down a wall at the exact same second without talking to each other. They will hit each other and smash the building. A pre-deployment Migration Bundle Job is like sending one designated civil engineer at midnight to update the foundation safely before the workers arrive.",
          "// 1. Generating a Self-Contained Migration Bundle for CI/CD:\n// Command executed in GitHub Actions / Azure DevOps:\n// dotnet ef migrations bundle --self-contained -r linux-x64 -o ./publish/migrate-bundle\n\n// 2. Kubernetes Pre-Deploy Migration Job (applies schema before pods start)\n/*\napiVersion: batch/v1\nkind: Job\nmetadata:\n  name: db-migration-job\nspec:\n  template:\n    spec:\n      containers:\n      - name: migration-runner\n        image: myregistry.azurecr.io/migrate-bundle:latest\n        env:\n        - name: ConnectionStrings__DefaultConnection\n          valueFrom:\n            secretKeyRef:\n              name: db-secrets\n              key: connection-string\n      restartPolicy: Never\n*/\n\n// 3. Custom Migration SQL Script for Safe Zero-Downtime Column Renaming:\n// Using Expand/Contract: Instead of dropping old column, add new column and trigger/copy.\npublic partial class RenameUserFullName : Migration\n{\n    protected override void Up(MigrationBuilder migrationBuilder)\n    {\n        // Step 1: Add new columns (Non-breaking for old app versions)\n        migrationBuilder.AddColumn<string>(\"FirstName\", \"Users\", nullable: true, maxLength: 100);\n        migrationBuilder.AddColumn<string>(\"LastName\", \"Users\", nullable: true, maxLength: 100);\n\n        // Step 2: Backfill existing data without locking entire table\n        migrationBuilder.Sql(@\"\n            UPDATE Users \n            SET FirstName = SUBSTRING(FullName, 1, CHARINDEX(' ', FullName + ' ') - 1),\n                LastName = LTRIM(SUBSTRING(FullName, CHARINDEX(' ', FullName + ' '), 100))\n            WHERE FirstName IS NULL;\n        \");\n    }\n\n    protected override void Down(MigrationBuilder migrationBuilder)\n    {\n        migrationBuilder.DropColumn(\"FirstName\", \"Users\");\n        migrationBuilder.DropColumn(\"LastName\", \"Users\");\n    }\n}",
          "Pro tip: Never run 'context.Database.Migrate()' in production startup code (Program.cs). In multi-instance cloud deployments, always apply migrations via idempotent SQL scripts or Migration Bundles inside your CI/CD release pipeline."),
        DC("Migrations Overview & Deployment Strategies — Microsoft Learn", "https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/", "Microsoft Learn"),
        YT("Why context.Database.Migrate() is a Trap in Production — Nick Chapsas", "https://www.youtube.com/watch?v=M9K7b4f5E3A", "Nick Chapsas"),
        CR("Zero Downtime Database Deployments with EF Core — Redgate Books", "https://www.red-gate.com/library/database-lifecycle-management", "Redgate")
      ],
      prac: [
        EX("Generate Idempotent SQL Scripts and Build a Migration Bundle", "https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/applying?tabs=dotnet-core-cli#bundles", "Microsoft Learn", "Migrations Lab"),
        CH("Execute an Expand-Contract Zero Downtime Database Refactoring on a Live Production Schema", "https://github.com/dotnet/EntityFramework.Docs", "GitHub", "DevOps Challenge")
      ],
      cert: [
        CO("Microsoft Certified: DevOps Engineer Expert (AZ-400)", "https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/", "Microsoft", "Professional Certification"),
        CP("EF Core Migrations and Schema Deployment — Pluralsight", "https://www.pluralsight.com/courses/ef-core-6-fundamentals", "Pluralsight", "Core Skills")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Migration Engine & ModelSnapshot Mechanics",
          subtitle: "How EF Core Detects Schema Diffs and Generates DDL Migrations",
          content: `Understanding how EF Core tracks schema state is crucial for debugging migration collisions.

The Migration Anatomy:
1. Current C# Code Model: Your entity classes and Fluent API configurations in OnModelCreating.
2. AppDbContextModelSnapshot.cs: A generated C# file representing the complete state of the database schema as of the LAST generated migration.
3. Diff Calculation: When you execute 'dotnet ef migrations add AddUserRole', EF Core compares your current C# Model against the 'ModelSnapshot'. The calculated difference is synthesized into the 'Up' and 'Down' methods of the new migration file.
4. Database History Table ('__EFMigrationsHistory'): A metadata table in your target database tracking every migration ID applied to that specific environment.`,
          codeSnippet: `// Anatomy of an EF Core Generated Migration
public partial class AddUserStatus : Migration
{
    // Executes when migrating forward
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "Status",
            table: "Users",
            type: "nvarchar(50)",
            maxLength: 50,
            nullable: false,
            defaultValue: "Active");

        migrationBuilder.CreateIndex(
            name: "IX_Users_Status",
            table: "Users",
            column: "Status");
    }

    // Executes when rolling back
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(name: "IX_Users_Status", table: "Users");
        migrationBuilder.DropColumn(name: "Status", table: "Users");
    }
}`,
          keyTakeaways: [
            "EF Core compares the current DbContext model against ModelSnapshot to generate new migrations.",
            "The __EFMigrationsHistory table ensures a migration is never applied twice to the same database.",
            "Always commit the ModelSnapshot.cs file to Git alongside the generated migration files."
          ],
          proTip: "If you work on a team with parallel Git branches modifying the database model, merging both branches can cause ModelSnapshot conflicts. Resolve by generating a fresh migration after merging or manually adjusting the snapshot."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Why Database.Migrate() is a Production Anti-Pattern",
          subtitle: "Race Conditions, Deadlocks, and Permission Violations in Multi-Node Clusters",
          content: `Many tutorials teach developers to put 'await context.Database.MigrateAsync()' in Program.cs. In production cloud environments, this causes catastrophic outages:

Why Database.Migrate() Fails in Production:
1. Multi-Pod Race Conditions: When deploying 10 replicas to Kubernetes, all 10 pods start concurrently and attempt to execute DDL migrations simultaneously. This leads to DDL locks, deadlocks, and corrupted migration history.
2. Least Privilege Security: Web applications in production should connect to the database with restricted DML permissions (SELECT, INSERT, UPDATE, DELETE). Running migrations requires high-privilege DDL permissions (ALTER TABLE, CREATE INDEX, DROP COLUMN), violating security compliance.
3. Long-Running Locks: If a migration takes 2 minutes to backfill millions of rows, the web app will exceed its container startup readiness timeout and get killed in a restart loop by Kubernetes.`,
          codeSnippet: `// ❌ DANGEROUS IN PRODUCTION KUBERNETES / AUTO-SCALING APPS:
var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    // Multiple pods starting simultaneously will deadlock here!
    await db.Database.MigrateAsync(); 
}

app.Run();`,
          keyTakeaways: [
            "Database.Migrate() in startup code causes concurrency race conditions in multi-replica deployments.",
            "Web applications should not hold high-privilege DDL database credentials.",
            "Schema migrations should be decoupled from application startup."
          ],
          proTip: "Use Database.Migrate() only for local development or automated integration test spin-up (e.g. Testcontainers). For staging and production, use Migration Bundles or Idempotent SQL scripts in CI/CD."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Production Deployment with Idempotent Scripts & Migration Bundles",
          subtitle: "Automating Database Deployment in GitHub Actions & Azure Pipelines",
          content: `Enterprise deployments require reliable, repeatable, and audited database schema changes.

Two Gold-Standard Approaches:

1. Idempotent SQL Scripts:
   Generates a raw SQL script containing IF NOT EXISTS checks against __EFMigrationsHistory:
   'dotnet ef migrations script --idempotent --output ./migrations.sql'
   - Can be reviewed and approved by Database Administrators (DBAs).
   - Can be executed against any environment via standard database deployment tasks.

2. Migration Bundles (EF Core 6+):
   Compiles migrations into a single, self-contained native executable binary:
   'dotnet ef migrations bundle --output ./migrate-bundle'
   - Self-contained: Runs without needing the .NET SDK installed on the target machine.
   - Executes inside a Kubernetes Pre-Deploy Job or CI/CD pipeline step with dedicated DDL credentials.`,
          codeSnippet: `// GitHub Actions CI/CD Step for Migration Bundles
/*
- name: Build Migration Bundle
  run: dotnet ef migrations bundle --project src/Infrastructure --startup-project src/WebAPI --output ./artifacts/bundle --self-contained -r linux-x64

- name: Execute Migration on Production Database
  run: ./artifacts/bundle --connection "\${{ secrets.PROD_DB_CONNECTION }}"
*/`,
          keyTakeaways: [
            "Idempotent scripts can be safely run multiple times without throwing errors.",
            "Migration Bundles pack the migration engine into a standalone binary for CI/CD execution.",
            "Separates DDL administrative execution from runtime application startup."
          ],
          proTip: "Always generate an idempotent script and archive it as a build artifact in your CI/CD pipeline so you have an exact audit trail of all DDL applied to production."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The Zero-Downtime Expand & Contract (Parallel Run) Pattern",
          subtitle: "Refactoring Production Databases Without Taking the Application Offline",
          content: `In high-availability 24/7 systems, taking the database offline for schema updates is unacceptable. Breaking changes (renaming columns, splitting tables, changing column types) must follow the Expand/Contract pattern across multiple releases.

The 4 Phases of Expand & Contract:

Phase 1 (Expand - Release N):
- Add the new column/table as nullable in the database.
- Deploy Application N: It writes data to BOTH the old and new columns, but reads from the old column.

Phase 2 (Backfill):
- Run a background batch script to copy historic data from the old column to the new column.

Phase 3 (Switch - Release N+1):
- Deploy Application N+1: It now reads from the new column and writes to both.

Phase 4 (Contract - Release N+2):
- Remove the old column from C# code and drop the column from the database via a final migration.`,
          codeSnippet: `// Phase 1: Expanding Schema (Adding new column without breaking running v1 pods)
public partial class ExpandCustomerName : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Add new column as nullable so running pods don't crash on insert
        migrationBuilder.AddColumn<string>(
            name: "FullName",
            table: "Customers",
            nullable: true,
            maxLength: 200);
    }
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "FullName", table: "Customers");
    }
}`,
          keyTakeaways: [
            "Never perform breaking schema changes (like dropping or immediately renaming columns) in a single deployment.",
            "The Expand/Contract pattern ensures both old and new application versions can run concurrently during rolling updates.",
            "Backfill operations should be executed in non-blocking batches."
          ],
          proTip: "When adding a NOT NULL column to an existing table with millions of rows, first add it as NULLABLE with a default value, backfill existing rows, and only then alter it to NOT NULL to prevent prolonged exclusive table locks."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Data Seeding Strategies: HasData vs Custom Migrations",
          subtitle: "Managing Static Master Data, Lookups, and Environment-Specific Seeders",
          content: `Seeding initial data (roles, currencies, country codes, system settings) is required in almost every application.

Seeding Approaches in EF Core:
1. Model-Level Seeding ('HasData()'):
   - Configured inside OnModelCreating.
   - Generates INSERT statements directly inside migration files.
   - Restriction: Requires primary keys to be explicitly specified (even for auto-increment IDs). Changing seeded data generates UPDATE/DELETE migration statements.
2. Custom SQL in Migrations ('migrationBuilder.Sql()'):
   - Useful for dynamic data generation or large lookup tables from external scripts.
3. Runtime Seeder Service:
   - Dedicated service executed during environment bootstrapping (e.g. for development dummy data or Faker generation).`,
          codeSnippet: `// 1. Model Seeding with HasData in Entity Configuration
public class RoleConfiguration : IEntityTypeConfiguration<Role>
{
    public void Configure(EntityTypeBuilder<Role> builder)
    {
        builder.HasData(
            new Role { Id = 1, Name = "Administrator", NormalizedName = "ADMINISTRATOR" },
            new Role { Id = 2, Name = "SupportAgent", NormalizedName = "SUPPORTAGENT" },
            new Role { Id = 3, Name = "Customer", NormalizedName = "CUSTOMER" }
        );
    }
}

// 2. Custom SQL Migration for Complex Seeding
public partial class SeedLookupData : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql(@"
            IF NOT EXISTS (SELECT 1 FROM Currencies WHERE Code = 'USD')
            BEGIN
                INSERT INTO Currencies (Code, Name, Symbol) VALUES ('USD', 'US Dollar', '$');
                INSERT INTO Currencies (Code, Name, Symbol) VALUES ('EUR', 'Euro', '€');
            END
        ");
    }
    protected override void Down(MigrationBuilder migrationBuilder) { }
}`,
          keyTakeaways: [
            "HasData() couples static seed data directly to migration history files.",
            "All entities in HasData() MUST specify explicit primary key values.",
            "Use custom migration SQL or runtime seeders for large or environment-specific data sets."
          ],
          proTip: "Reserve 'HasData()' strictly for immutable lookup values (e.g. static permission IDs). Never use 'HasData()' for large mock data sets because every single row will be compiled into your ModelSnapshot and migration files."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the purpose of the AppDbContextModelSnapshot.cs file in EF Core?", options: ["It contains a backup of the database data in JSON format", "It represents the complete state of the database schema as of the latest migration, used to calculate diffs for new migrations", "It stores database connection strings", "It is an internal cache for compiled LINQ queries"], correctAnswer: 1 },
          { id: "q2", question: "Why is calling 'context.Database.MigrateAsync()' in Program.cs hazardous in Kubernetes environments?", options: ["It disables Kestrel HTTPS", "Multiple replica pods starting simultaneously will race to apply DDL, causing deadlocks, timeouts, and corrupted migration states", "It consumes 100% of the CPU permanently", "It deletes existing data automatically"], correctAnswer: 1 },
          { id: "q3", question: "What does the '--idempotent' flag generate when running 'dotnet ef migrations script'?", options: ["A script that deletes the database first", "A script wrapped in conditional checks (IF NOT EXISTS) that can be safely run multiple times against any environment", "A script that only runs on Linux", "A C# executable binary"], correctAnswer: 1 },
          { id: "q4", question: "What is an EF Core Migration Bundle?", options: ["A compressed ZIP file of source code", "A single, self-contained native executable binary containing the migrations and runner, suitable for CI/CD execution", "A collection of NuGet packages", "A visual diagram of entity relationships"], correctAnswer: 1 },
          { id: "q5", question: "What is the primary goal of the Expand and Contract pattern in database refactoring?", options: ["To compress the database file size", "To allow zero-downtime schema evolution where both old and new application versions operate simultaneously during deployment", "To delete unused tables automatically", "To encrypt table columns with AES"], correctAnswer: 1 },
          { id: "q6", question: "In the __EFMigrationsHistory table, what information is stored for each applied migration?", options: ["The complete SQL script", "The MigrationId and the ProductVersion of EF Core that applied it", "The user's Windows login name", "The database backup file path"], correctAnswer: 1 },
          { id: "q7", question: "What mandatory requirement must be met when seeding entities using the 'HasData()' method?", options: ["All entities must be structs", "All entities must have explicitly assigned primary key values", "Entities cannot have foreign keys", "The table must have fewer than 10 rows"], correctAnswer: 1 },
          { id: "q8", question: "How do you roll back the database to a specific earlier migration using the .NET CLI?", options: ["dotnet ef database rollback", "dotnet ef database update <TargetMigrationName>", "dotnet ef migrations remove --force", "dotnet ef schema restore"], correctAnswer: 1 },
          { id: "q9", question: "What command generates a pure SQL script between two specific migrations?", options: ["dotnet ef migrations script <FromMigration> <ToMigration>", "dotnet ef sql export", "dotnet ef schema diff", "dotnet ef database script"], correctAnswer: 0 },
          { id: "q10", question: "When adding a NOT NULL column to a live table with millions of rows without locking the table, what is the best practice?", options: ["Run DROP TABLE and re-create it", "Add it as nullable, backfill data in batches, and then alter the column to NOT NULL in a subsequent migration", "Run ALTER TABLE with NOCHECK", "Delete all historic records first"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
