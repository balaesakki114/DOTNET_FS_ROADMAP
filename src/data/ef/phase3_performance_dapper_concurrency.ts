import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./efHelpers";

export const EF_PHASE_3: Phase = {
  label: "Phase 3 — High Performance, Dapper Micro-ORM, Concurrency & Transactions",
  subs: [
    {
      title: "1. Compiled Queries, Advanced Indexing & Keyset/Cursor Pagination",
      detail: "Master extreme performance tuning in EF Core: Compiled Queries with EF.CompileAsyncQuery (bypassing Expression Tree parsing on ultra-hot paths), Keyset (Cursor-based) pagination vs Skip/Take offset pagination, advanced database indexing (Composite indexes, Filtered/Partial indexes, Included columns with IncludeProperties), full-text search indexing, and eliminating Large Object Heap (LOH) memory fragmentation.",
      tags: ["Compiled Queries", "EF.CompileAsyncQuery", "Keyset Pagination", "Cursor Pagination", "Filtered Indexes", "IncludeProperties", "Performance Tuning"],
      key: ["EF.CompileAsyncQuery for Hot Paths", "Keyset vs Offset Pagination", "Filtered & Covering Indexes", "BenchmarkDotNet Profiling"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Sub-Millisecond High-Frequency Financial Ticker & Infinite-Scroll Feed",
          "Building a high-frequency trading ticker API serving 100,000 queries per second for currency exchange rates, paired with a social financial feed with 50,000,000 posts. Standard Skip(100000).Take(20) offset queries were taking 3.4 seconds due to database B-tree page scans. We implemented: 1) Pre-compiled LINQ queries with EF.CompileAsyncQuery (reducing query execution overhead to near-zero CPU time), 2) Keyset pagination ('WHERE Id < lastSeenId ORDER BY Id DESC TAKE 20') utilizing covering indexes with included columns, dropping response latency from 3.4s down to 1.2ms.",
          "Analogy: Offset pagination (Skip/Take) is like asking someone to count out 100,000 physical cards one by one from the top of the deck just to read cards 100,001 through 100,020 (huge wasted work). Keyset pagination (Cursor) is like opening a book directly to bookmark #100,000 and reading the next paragraph immediately. Compiled queries are like having a photographic memory of the exact sentence structure so you don't even have to read the grammar rules first.",
          "// 1. Pre-Compiled Async Query for Ultra-Hot Execution Paths\npublic static class CompiledQueries\n{\n    public static readonly Func<AppDbContext, Guid, Task<ProductPriceDto?>> GetProductPriceById =\n        EF.CompileAsyncQuery((AppDbContext context, Guid productId) =>\n            context.Products\n                .AsNoTracking()\n                .Where(p => p.Id == productId)\n                .Select(p => new ProductPriceDto(p.Id, p.Price, p.StockQuantity))\n                .FirstOrDefault());\n}\n\n// 2. High-Performance Keyset (Cursor-Based) Pagination (O(1) Performance at Any Depth!)\npublic async Task<List<PostDto>> GetFeedKeysetAsync(\n    AppDbContext context, DateTime? lastCreatedAt, Guid? lastId, int pageSize = 20)\n{\n    var query = context.Posts.AsNoTracking();\n\n    if (lastCreatedAt.HasValue && lastId.HasValue)\n    {\n        // Seek directly using composite B-Tree index (CreatedAtUtc, Id)\n        query = query.Where(p => \n            p.CreatedAtUtc < lastCreatedAt.Value || \n            (p.CreatedAtUtc == lastCreatedAt.Value && p.Id < lastId.Value));\n    }\n\n    return await query\n        .OrderByDescending(p => p.CreatedAtUtc)\n        .ThenByDescending(p => p.Id)\n        .Take(pageSize)\n        .Select(p => new PostDto(p.Id, p.Title, p.CreatedAtUtc, p.Author.Username))\n        .ToListAsync();\n}",
          "Pro tip: Always use Keyset/Cursor pagination for infinite scrolling and large dataset browsing. Traditional 'Skip(N).Take(M)' scales at O(N) complexity and will destroy database performance on deep pages."),
        DC("Performance Best Practices & Compiled Queries — Microsoft Learn", "https://learn.microsoft.com/en-us/ef/core/performance/advanced-performance-topics", "Microsoft Learn"),
        YT("Deep Dive: Keyset Pagination vs Offset Pagination in .NET — Milan Jovanović", "https://www.youtube.com/watch?v=kYJ8QjV5Fbg", "Milan Jovanović"),
        CR("High Performance SQL Server Indexing — Brent Ozar", "https://www.brentozar.com/", "Brent Ozar Unlimited")
      ],
      prac: [
        EX("Implement Keyset Pagination with Covering Indexes and Benchmark with BenchmarkDotNet", "https://learn.microsoft.com/en-us/ef/core/querying/pagination#keyset-pagination", "Microsoft Learn", "Keyset Lab"),
        CH("Optimize an Ultra-Hot API Endpoint Using EF.CompileAsyncQuery and Covering Indexes", "https://github.com/dotnet/EntityFramework.Docs", "GitHub", "Performance Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Database Administrator Associate (DP-300)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-database-administrator-associate/", "Microsoft", "Professional Certification"),
        CP("High Performance EF Core Tuning — Pluralsight", "https://www.pluralsight.com/courses/ef-core-6-performance-tuning", "Pluralsight", "Expert Path")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Pre-Compiled Queries with EF.CompileAsyncQuery",
          subtitle: "Bypassing Expression Tree Compilation for Ultra-High-Throughput Hot Paths",
          content: `Every time EF Core processes a standard LINQ query, it must evaluate the C# Expression Tree, calculate the cache key, verify the compiled query cache, and generate the SQL command. While fast, this introduces microsecond overhead on ultra-high-frequency hot paths.

EF.CompileAsyncQuery:
- Pre-compiles the query once into a static, thread-safe delegate ('Func<TContext, TParam, Task<TResult>>').
- Completely bypasses the Expression Tree parsing pipeline on every invocation.
- Ideal for microservices executing the exact same query shape millions of times per hour (e.g. GetUserById, ValidateSessionToken, GetExchangeRate).`,
          codeSnippet: `// Defining and Consuming Compiled Queries
public class OrderRepository
{
    private readonly AppDbContext _context;

    // Static compiled query delegate - compiled ONCE at application startup
    private static readonly Func<AppDbContext, int, Task<OrderHeaderDto?>> _getOrderHeaderCompiled =
        EF.CompileAsyncQuery((AppDbContext db, int orderId) =>
            db.Orders
                .AsNoTracking()
                .Where(o => o.Id == orderId)
                .Select(o => new OrderHeaderDto(o.Id, o.CustomerId, o.TotalAmount, o.Status))
                .FirstOrDefault());

    public OrderRepository(AppDbContext context) => _context = context;

    public async Task<OrderHeaderDto?> GetOrderHeaderAsync(int orderId)
    {
        // Executes instantly via compiled delegate
        return await _getOrderHeaderCompiled(_context, orderId);
    }
}`,
          keyTakeaways: [
            "EF.CompileAsyncQuery creates static compiled query delegates for zero-overhead hot paths.",
            "Bypasses Expression Tree parsing and cache-lookup routines.",
            "Use compiled queries on endpoints with extreme traffic (thousands of queries/sec per instance)."
          ],
          proTip: "Only use compiled queries on the top 1-5% hottest queries in your system. For ordinary queries, standard EF Core query caching is already fast enough and much more flexible."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Keyset (Cursor) Pagination vs Offset (Skip/Take) Pagination",
          subtitle: "Why Skip(100000) Kills Databases & How Keyset Delivers O(1) Pagination",
          content: `Pagination is fundamental to data access. However, the naive implementation causes massive performance degradations:

The Offset (Skip/Take) Trap:
- Query: 'context.Users.OrderBy(u => u.Id).Skip(100000).Take(20)'
- Translates to: 'OFFSET 100000 ROWS FETCH NEXT 20 ROWS ONLY'
- Database Mechanics: The database must read all 100,000 index rows, traverse 100,000 records in memory, throw them away, and return only the next 20 rows!
- Performance: As page number increases, latency scales linearly (O(N)), exhausting DB buffer cache.

The Keyset (Cursor) Solution:
- Query: 'context.Users.OrderBy(u => u.Id).Where(u => u.Id > lastSeenId).Take(20)'
- Translates to: 'SELECT TOP 20 ... WHERE Id > @lastSeenId ORDER BY Id'
- Database Mechanics: Performs an instant B-Tree index seek directly to '@lastSeenId' and reads the next 20 rows.
- Performance: Constant O(1) latency whether you are on Page 1 or Page 1,000,000!`,
          codeSnippet: `// Comparing Offset vs Keyset Pagination Mechanics:

// ❌ SLOW AT DEPTH (O(N) Complexity - Table / Index Scan):
var slowPage = await context.Orders
    .OrderBy(o => o.Id)
    .Skip(500000) // Reads 500,000 rows and throws them in the trash!
    .Take(20)
    .ToListAsync();

//  FAST AT ANY DEPTH (O(1) Complexity - Instant Index Seek):
var fastPage = await context.Orders
    .OrderBy(o => o.Id)
    .Where(o => o.Id > 500000) // Seeks directly to row in B-Tree
    .Take(20)
    .ToListAsync();`,
          keyTakeaways: [
            "Offset pagination (Skip/Take) degrades linearly with page depth, causing heavy database I/O.",
            "Keyset pagination (Cursor) uses the values of the last retrieved item to seek directly in the index.",
            "Keyset pagination also solves the 'duplicate/missing rows' problem caused when new items are inserted during pagination."
          ],
          proTip: "For infinite-scroll mobile feeds and high-volume data grids, always implement Keyset pagination using composite keys (e.g. `Where(x => x.CreatedAt < lastDate || (x.CreatedAt == lastDate && x.Id < lastId))`)."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Advanced Indexing: Filtered & Covering Indexes",
          subtitle: "HasIndex, HasFilter, and IncludeProperties in Fluent API",
          content: `A slow query is almost always an unindexed or poorly indexed query. EF Core allows full configuration of enterprise index strategies:

1. Composite Indexes:
   Indexes across multiple columns: 'builder.HasIndex(x => new { x.TenantId, x.Status, x.CreatedAtUtc })'.
   Crucial rule: The leftmost column in the index must match the most selective filter.

2. Filtered (Partial) Indexes:
   Indexes that only include rows matching a WHERE predicate:
   'builder.HasIndex(u => u.Email).HasFilter("[IsDeleted] = 0").IsUnique()'
   - Keeps index tiny and fast by excluding millions of soft-deleted or inactive records.

3. Covering Indexes (Included Columns):
   Includes non-key columns in the leaf level of the index:
   'builder.HasIndex(o => o.CustomerId).IncludeProperties(o => new { o.OrderDate, o.TotalAmount })'
   - Allows queries to be satisfied entirely from the index (Index Seek) without touching the data table (Key Lookup).`,
          codeSnippet: `// Enterprise Index Configuration in Fluent API
public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.HasKey(o => o.Id);

        // 1. Composite Index with Included Covering Columns
        builder.HasIndex(o => new { o.CustomerId, o.Status })
            .IncludeProperties(o => new { o.OrderDate, o.TotalAmount })
            .HasDatabaseName("IX_Orders_Customer_Status_Covering");

        // 2. Unique Filtered Index for Active Subscriptions Only
        builder.HasIndex(o => new { o.CustomerId, o.SubscriptionPlanId })
            .HasFilter("[Status] = 'Active'")
            .IsUnique()
            .HasDatabaseName("IX_Unique_Active_Subscription_Per_Customer");
    }
}`,
          keyTakeaways: [
            "Covering indexes eliminate expensive Key Lookups by storing all selected columns in the index leaf nodes.",
            "Filtered indexes dramatically reduce index size and maintenance cost by indexing only active rows.",
            "Always match composite index column ordering to query WHERE and ORDER BY clauses."
          ],
          proTip: "Use 'IncludeProperties' in SQL Server / PostgreSQL covering indexes for columns used in 'SELECT' projections that are not part of 'WHERE' filters, avoiding bloated composite key tree structures."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What does 'EF.CompileAsyncQuery' do in Entity Framework Core?", options: ["Compiles C# code into a WebAssembly module", "Pre-compiles a LINQ query into a static reusable delegate, bypassing Expression Tree parsing on subsequent executions", "Executes migrations at compile time", "Translates SQL into C# classes"], correctAnswer: 1 },
          { id: "q2", question: "Why does Offset Pagination using 'Skip(N).Take(M)' suffer from severe performance degradation at high page numbers?", options: ["Because C# async/await locks up", "Because the database engine must scan and discard all N preceding records in the index before returning the M records", "Because EF Core disables query caching", "Because of network packet loss"], correctAnswer: 1 },
          { id: "q3", question: "How does Keyset (Cursor-based) pagination achieve constant O(1) query time?", options: ["By loading the whole table into Redis", "By using the values of the last item on the previous page in a 'WHERE' clause (e.g. Id > lastId) to perform an instant index seek", "By skipping database validation", "By caching the results in memory"], correctAnswer: 1 },
          { id: "q4", question: "What is a 'Filtered Index' in database modeling?", options: ["An index applied only to string columns", "An index that contains only rows meeting a specific predicate condition (e.g. WHERE IsDeleted = 0)", "An index that scrambles data for security", "An index created in C# memory"], correctAnswer: 1 },
          { id: "q5", question: "What is the purpose of 'IncludeProperties' when configuring an index in EF Core?", options: ["To import C# namespaces", "To create a covering index by appending non-key columns to the leaf level, eliminating table key lookups", "To enforce unique foreign keys", "To enable JSON queries"], correctAnswer: 1 },
          { id: "q6", question: "In a composite index on (TenantId, Status, CreatedAt), what is the 'Leftmost Prefix' rule?", options: ["The index can only be used if the query filters include the leading columns (e.g. TenantId)", "The index only sorts in descending order", "The first column must be an integer", "The index is only valid on Linux"], correctAnswer: 0 },
          { id: "q7", question: "When should you NOT use Keyset pagination?", options: ["When you need infinite scrolling", "When you need random access to arbitrary page numbers (e.g. jumping directly to Page 452 from a UI dropdown)", "When sorting by primary key", "When querying millions of records"], correctAnswer: 1 },
          { id: "q8", question: "What tool is the industry standard for accurately measuring microsecond performance and memory allocations in .NET?", options: ["Notepad++", "BenchmarkDotNet", "Postman", "SQL Server Management Studio"], correctAnswer: 1 },
          { id: "q9", question: "How does a covering index prevent 'Key Lookups' (Bookmark Lookups) in SQL Server?", options: ["It disables transactions", "All columns requested by the SELECT and WHERE clauses are present directly inside the index pages", "It replaces the primary key", "It keeps the table locked"], correctAnswer: 1 },
          { id: "q10", question: "What is the memory impact of EF.CompileAsyncQuery compared to dynamic LINQ queries?", options: ["It allocates 10x more heap memory", "It produces zero Expression Tree allocations per request", "It creates memory leaks in Kestrel", "It requires 64GB of RAM"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Micro-ORM Integration (Dapper) & CQRS Dual-Stack Architecture",
      detail: "Master hybrid high-performance data architectures: Dapper micro-ORM fundamentals (direct ADO.NET wrapper, IL emission, zero tracking overhead), Dapper Core APIs (QueryAsync, QueryMultipleAsync for multiple result grids in 1 roundtrip, ExecuteAsync, DynamicParameters, Table-Valued Parameters), building a CQRS Dual-Stack architecture (EF Core for transactional writes/domain aggregates + Dapper for ultra-fast read models on shared DbConnection and DbTransaction), and comprehensive BenchmarkDotNet performance analysis.",
      tags: ["Dapper", "Micro-ORM", "CQRS", "QueryMultipleAsync", "DynamicParameters", "Shared Connection", "BenchmarkDotNet", "Performance"],
      key: ["Dapper IL Emission Speed", "CQRS Write (EF) / Read (Dapper) Split", "QueryMultipleAsync (Multiple Grids in 1 RTT)", "Sharing DbConnection & DbTransaction between EF and Dapper"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: High-Volume E-Commerce Platform with CQRS Dual-Stack",
          "An enterprise retail system processes 50,000 checkout writes per hour and 5,000,000 product browsing reads per hour. For writes (Checkout, Payment, Inventory Allocation), we use EF Core with full ChangeTracker, rich Domain-Driven Design entities, and optimistic concurrency. For reads (Product Catalog, Order History, Admin Analytics), we use Dapper executing hand-tuned SQL with QueryMultipleAsync to fetch parent order headers, child line items, and tracking status in a single network roundtrip with sub-5ms response times on shared transactions.",
          "Analogy: EF Core is like a fully automated luxury SUV with navigation, collision detection, automatic parking, and climate control (convenient, protects invariants, handles complex state changes). Dapper is like a Formula 1 racing engine strapped to a lightweight carbon-fiber chassis (stripped of all luxury conveniences, zero air conditioning, but blisteringly fast on a straight racetrack). Using CQRS Dual-Stack gives you the SUV for family cargo (Writes) and the F1 racer for track day (Reads).",
          "// 1. Production CQRS Dual-Stack Implementation\npublic class OrderReadService : IOrderReadService\n{\n    private readonly AppDbContext _context; // Uses EF Core's underlying DbConnection\n\n    public OrderReadService(AppDbContext context) => _context = context;\n\n    public async Task<OrderDetailDto?> GetOrderDetailsWithDapperAsync(Guid orderId)\n    {\n        var connection = _context.Database.GetDbConnection();\n        \n        const string sql = @\"\n            -- Query 1: Order Header\n            SELECT Id, OrderNumber, TotalAmount, Status, CreatedAtUtc FROM Orders WHERE Id = @OrderId;\n            \n            -- Query 2: Order Items\n            SELECT Id, OrderId, ProductTitle, UnitPrice, Quantity FROM OrderItems WHERE OrderId = @OrderId;\n            \n            -- Query 3: Payment History\n            SELECT Id, Amount, PaymentMethod, ProcessedAtUtc FROM Payments WHERE OrderId = @OrderId;\";\n\n        // QueryMultipleAsync fetches all 3 result sets in ONE database network roundtrip!\n        using var multi = await connection.QueryMultipleAsync(sql, new { OrderId = orderId });\n        \n        var order = await multi.ReadSingleOrDefaultAsync<OrderDetailDto>();\n        if (order is null) return null;\n\n        order.Items = (await multi.ReadAsync<OrderItemDto>()).ToList();\n        order.Payments = (await multi.ReadAsync<PaymentRecordDto>()).ToList();\n\n        return order;\n    }\n}\n\n// 2. Sharing Transaction Between EF Core Write and Dapper Read/Execute\npublic async Task ExecuteTransactionalWorkflowAsync(AppDbContext context, Guid orderId)\n{\n    await using var transaction = await context.Database.BeginTransactionAsync();\n    var dbConn = context.Database.GetDbConnection();\n    var dbTx = transaction.GetDbTransaction();\n\n    // Step 1: Write via EF Core\n    var order = await context.Orders.FindAsync(orderId);\n    order.Status = OrderStatus.Paid;\n    await context.SaveChangesAsync();\n\n    // Step 2: High-speed batch audit insert via Dapper on the SAME transaction\n    const string auditSql = \"INSERT INTO AuditLogs (Action, EntityId, TimestampUtc) VALUES (@Action, @EntityId, @TimestampUtc)\";\n    await dbConn.ExecuteAsync(auditSql, new { Action = \"OrderPaid\", EntityId = orderId, TimestampUtc = DateTime.UtcNow }, transaction: dbTx);\n\n    await transaction.CommitAsync();\n}",
          "Pro tip: You can call 'context.Database.GetDbConnection()' to get the active ADO.NET connection and pass it to Dapper without opening a second database connection pool entry!"),
        DC("Dapper Official Documentation & GitHub Repository", "https://github.com/DapperLib/Dapper", "DapperLib"),
        YT("EF Core vs Dapper: The Definitive Benchmark & Architectural Guide — Nick Chapsas", "https://www.youtube.com/watch?v=gnCHmbqzM_w", "Nick Chapsas"),
        CR("CQRS & Micro-ORM Patterns in .NET — Microsoft Architecture Guide", "https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/", "Microsoft Architecture")
      ],
      prac: [
        EX("Implement a CQRS Dual-Stack Repository with EF Core and Dapper Sharing Connections", "https://github.com/DapperLib/Dapper#features", "Dapper", "Dapper Lab"),
        CH("Benchmark EF Core Tracking vs EF Core NoTracking vs EF Core Projection vs Dapper using BenchmarkDotNet", "https://github.com/dotnet/BenchmarkDotNet", "GitHub", "Benchmarking Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CP("Advanced Dapper & Micro-ORMs in .NET — Pluralsight", "https://www.pluralsight.com/courses/dapper-getting-started", "Pluralsight", "Expert Path")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Dapper Philosophy & Internal Mechanics",
          subtitle: "Lightweight ADO.NET Extension, Direct IL Emission, and Zero Tracking",
          content: `Dapper is an open-source micro-ORM created by Sam Saffron and Marc Gravell at Stack Overflow to power the extreme read performance requirements of Stack Overflow.

How Dapper Works:
1. Thin Extension on IDbConnection: Dapper does not have a DbContext, ChangeTracker, or LINQ expression parser. It extends IDbConnection with methods like QueryAsync<T> and ExecuteAsync.
2. Dynamic IL Emission (Reflection.Emit): When mapping raw IDataReader columns to C# object properties, Dapper generates and compiles native Intermediate Language (IL) bytecodes on the fly. This makes object deserialization as fast as hand-written ADO.NET code.
3. Zero Memory Overhead: Does not track entities, create snapshots, or maintain identity maps.`,
          codeSnippet: `// Standard Dapper Query Execution
using var connection = new SqlConnection(connectionString);

// Strongly typed query with parameterized SQL
var activeProducts = await connection.QueryAsync<ProductDto>(
    "SELECT Id, Name, Price, StockQuantity FROM Products WHERE Price > @MinPrice AND IsActive = 1",
    new { MinPrice = 49.99m } // Anonymous object converts to DbParameter automatically
);`,
          keyTakeaways: [
            "Dapper is a micro-ORM extending IDbConnection with ultra-fast IL object deserialization.",
            "Zero change tracking, zero expression tree parsing, near-native ADO.NET speed.",
            "Created and battle-tested on Stack Overflow to serve millions of daily page views."
          ],
          proTip: "Use Dapper's 'CommandDefinition' struct to pass cancellation tokens, command timeouts, and flags to queries for enterprise resiliency."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Dapper Advanced Features: QueryMultipleAsync & DynamicParameters",
          subtitle: "Fetching Multiple Result Sets in 1 RTT & Table-Valued Parameters",
          content: `In high-performance systems, network roundtrips are the largest latency bottleneck.

1. QueryMultipleAsync:
   Allows executing multiple SQL SELECT statements in a single database command and streaming back multiple IDataReader result grids sequentially over a single connection stream.

2. DynamicParameters:
   Programmatically building complex dynamic WHERE filters and adding output parameters, return values, or Table-Valued Parameters (TVPs).`,
          codeSnippet: `// 1. QueryMultipleAsync Example
public async Task<UserDashboardDto> GetUserDashboardAsync(IDbConnection db, Guid userId)
{
    const string sql = @"
        SELECT Id, Username, Email, CreatedAtUtc FROM Users WHERE Id = @UserId;
        SELECT TOP 5 Id, Title, CreatedAtUtc FROM Posts WHERE AuthorId = @UserId ORDER BY CreatedAtUtc DESC;
        SELECT COUNT(1) FROM Followers WHERE FollowedUserId = @UserId;";

    using var multi = await db.QueryMultipleAsync(sql, new { UserId = userId });
    
    var user = await multi.ReadSingleAsync<UserDto>();
    var recentPosts = (await multi.ReadAsync<PostSummaryDto>()).ToList();
    int followerCount = await multi.ReadSingleAsync<int>();

    return new UserDashboardDto(user, recentPosts, followerCount);
}

// 2. DynamicParameters for Dynamic Search Filters
var parameters = new DynamicParameters();
parameters.Add("Status", "Active");
parameters.Add("MinTotal", 100m);
parameters.Add("TotalCount", dbType: DbType.Int32, direction: ParameterDirection.Output);

var results = await db.QueryAsync<OrderDto>(
    "sp_SearchOrders", parameters, commandType: CommandType.StoredProcedure);
int total = parameters.Get<int>("TotalCount");`,
          keyTakeaways: [
            "QueryMultipleAsync fetches multiple queries in a single database roundtrip, slashing latency.",
            "DynamicParameters enables dynamic query building and stored procedure output parameters.",
            "Table-Valued Parameters (TVP) allow passing C# collections as relational tables to SQL Server."
          ],
          proTip: "Use 'QueryMultipleAsync' when constructing aggregate dashboards to replace 4-5 separate database calls with a single network roundtrip."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: The CQRS Dual-Stack Architecture (EF Core + Dapper)",
          subtitle: "Coexisting on the Same DbConnection and Transaction in Clean Architecture",
          content: `Command Query Responsibility Segregation (CQRS) states that operations that mutate data (Commands) should use a different model than operations that read data (Queries).

The Dual-Stack Architecture:
- Write Stack (Commands): Entity Framework Core handles domain aggregates, relationship mapping, business invariants, and optimistic concurrency via SaveChangesAsync.
- Read Stack (Queries): Dapper executes hand-crafted, covering-indexed SQL queries returning flat, tailored DTOs.
- Shared Infrastructure: Both stacks share the SAME DbContext connection ('context.Database.GetDbConnection()') and can participate in the SAME active database transaction ('transaction.GetDbTransaction()').`,
          codeSnippet: `// CQRS Architecture Structure:
// Web API Controller -> Mediator (MediatR)
// -> CreateOrderCommand -> Handled by EF Core (DbContext) -> SQL INSERT
// -> GetOrderReportQuery -> Handled by Dapper (DbConnection) -> SQL SELECT

public class CompleteCheckoutCommandHandler : IRequestHandler<CompleteCheckoutCommand, bool>
{
    private readonly AppDbContext _context;

    public CompleteCheckoutCommandHandler(AppDbContext context) => _context = context;

    public async Task<bool> Handle(CompleteCheckoutCommand request, CancellationToken ct)
    {
        // 1. Transactional Write using EF Core (Protects Aggregate Invariants)
        var order = await _context.Orders.Include(o => o.Items).FirstAsync(o => o.Id == request.OrderId, ct);
        order.MarkAsPaid(request.TransactionId);

        await _context.SaveChangesAsync(ct);
        return true;
    }
}`,
          keyTakeaways: [
            "CQRS decouples the write domain model from the read query model.",
            "EF Core powers the Command/Write pipeline with rich domain invariants and change tracking.",
            "Dapper powers the Query/Read pipeline with maximum throughput and zero allocation overhead."
          ],
          proTip: "Never create two separate database connection strings for EF Core and Dapper in the same service. Pass 'context.Database.GetDbConnection()' into your Dapper repositories to maximize connection pool efficiency."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is Dapper?", options: ["A full-featured ORM with change tracking and migrations", "A high-performance micro-ORM that extends IDbConnection with fast IL-emitted object mapping", "A database engine like SQLite", "A front-end CSS framework"], correctAnswer: 1 },
          { id: "q2", question: "Why was Dapper created by the Stack Overflow engineering team?", options: ["Because Entity Framework was not written in C#", "To achieve maximum possible read throughput and lowest CPU/memory allocation for millions of queries", "To replace SQL Server with MongoDB", "To automate database backups"], correctAnswer: 1 },
          { id: "q3", question: "What is the primary architectural benefit of a CQRS Dual-Stack pattern (EF Core for Writes, Dapper for Reads)?", options: ["It requires half as many servers", "It allows using rich domain validation and change tracking for writes while utilizing maximum-speed raw SQL for reads", "It eliminates the need for database indexes", "It makes all queries synchronous"], correctAnswer: 1 },
          { id: "q4", question: "What method in Dapper allows retrieving multiple separate SQL result sets in a single network roundtrip?", options: ["QueryMultipleAsync", "QueryBatchAsync", "ExecuteAllAsync", "ReadGridAsync"], correctAnswer: 0 },
          { id: "q5", question: "How can Dapper reuse the existing active database connection and transaction from an EF Core DbContext?", options: ["It cannot; Dapper must open its own separate connection", "By calling 'context.Database.GetDbConnection()' and 'transaction.GetDbTransaction()'", "By setting EF_DAPPER_SHARE=true", "By restarting the database service"], correctAnswer: 1 },
          { id: "q6", question: "Does Dapper support automatic schema migrations or change tracking?", options: ["Yes, Dapper has built-in change tracking", "No, Dapper is strictly a mapping and query execution library", "Only on PostgreSQL", "Only when configured with XML files"], correctAnswer: 1 },
          { id: "q7", question: "How does Dapper achieve object deserialization speeds comparable to hand-written ADO.NET code?", options: ["By using C# Reflection.Emit to generate and compile dynamic IL bytecodes at runtime", "By caching everything on disk", "By converting SQL to JSON first", "By running queries on GPUs"], correctAnswer: 0 },
          { id: "q8", question: "What Dapper class is used to dynamically construct SQL parameters and handle stored procedure output parameters?", options: ["SqlParameterCollection", "DynamicParameters", "DapperParamMap", "QueryParameters"], correctAnswer: 1 },
          { id: "q9", question: "How does Dapper protect against SQL Injection attacks?", options: ["By removing spaces from queries", "By using parameterized queries via the anonymous object or DynamicParameters parameters argument", "By running queries in a sandbox", "By validating inputs with regex"], correctAnswer: 1 },
          { id: "q10", question: "In BenchmarkDotNet tests, what is the primary memory advantage of Dapper over tracked EF Core queries?", options: ["Dapper uses 0KB of RAM", "Dapper produces zero ChangeTracker snapshot and StateEntry allocations, allocating only the target DTO objects", "Dapper stores data on the hard drive instead of RAM", "Dapper compresses integers to 1 bit"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Concurrency Control, Transactions, Savepoints & Unit of Work Patterns",
      detail: "Master data integrity under high concurrency: Optimistic Concurrency Control with RowVersion/Timestamp tokens, catching and resolving DbUpdateConcurrencyException (Database Wins, Client Wins, Value Merging), Pessimistic locking patterns (UPDLOCK, ROWLOCK, FOR UPDATE), explicit database transactions, Savepoints (CreateSavepointAsync, RollbackToSavepointAsync), ambient TransactionScope, and the architectural debate surrounding Repository and Unit of Work patterns over DbContext.",
      tags: ["Concurrency", "Optimistic Concurrency", "RowVersion", "DbUpdateConcurrencyException", "Transactions", "Savepoints", "Pessimistic Locking", "Repository Pattern"],
      key: ["Optimistic Concurrency & RowVersion", "Resolving DbUpdateConcurrencyException", "Database Transactions & Savepoints", "Pessimistic Locking Strategies", "DbContext as Unit of Work"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Airline Seat Booking with Optimistic & Pessimistic Concurrency Controls",
          "An airline ticket reservation system where 5,000 customers race to reserve the last remaining seat on a flight. If two customers click 'Book' simultaneously, standard reads will cause double-booking. We implement Optimistic Concurrency with byte[] RowVersion tokens: when Customer B attempts to save over Customer A's reservation, EF Core throws DbUpdateConcurrencyException. The application catches the exception, inspects database values, and gracefully notifies Customer B that the seat was booked 50ms earlier. For critical payment settlements, explicit transactions with SQL Server UPDLOCK/ROWLOCK guarantee serializable isolation without race conditions.",
          "Analogy: Optimistic Concurrency is like Google Docs collaboration with conflict warning: you work freely assuming no one else is editing your paragraph; if someone saves before you, the system alerts you to reconcile the changes. Pessimistic Concurrency is like locking the bathroom door: no one else can even enter or look inside until you unlock and exit the door (safe, but causes people to queue outside).",
          "// 1. Configuring Optimistic Concurrency Token via Fluent API\npublic class FlightSeatConfiguration : IEntityTypeConfiguration<FlightSeat>\n{\n    public void Configure(EntityTypeBuilder<FlightSeat> builder)\n    {\n        builder.HasKey(s => s.Id);\n        builder.Property(s => s.RowVersion)\n            .IsRowVersion(); // Configures SQL Server rowversion/timestamp column\n    }\n}\n\n// 2. Catching and Resolving Concurrency Conflicts in C#\npublic async Task<bool> ReserveSeatAsync(AppDbContext context, int seatId, Guid customerId)\n{\n    try\n    {\n        var seat = await context.FlightSeats.FindAsync(seatId);\n        if (seat is null || seat.IsBooked) return false;\n\n        seat.IsBooked = true;\n        seat.BookedByCustomerId = customerId;\n        seat.BookedAtUtc = DateTime.UtcNow;\n\n        await context.SaveChangesAsync();\n        return true;\n    }\n    catch (DbUpdateConcurrencyException ex)\n    {\n        // Conflict detected! Another thread modified the rowversion.\n        var entry = ex.Entries.Single();\n        var databaseValues = await entry.GetDatabaseValuesAsync();\n\n        if (databaseValues is null)\n        {\n            // The record was deleted by another user\n            throw new InvalidOperationException(\"The selected seat no longer exists.\");\n        }\n\n        var currentDbSeat = (FlightSeat)databaseValues.ToObject();\n        Console.WriteLine($\"Seat conflict: Already booked by customer {currentDbSeat.BookedByCustomerId}\");\n        return false; // Concurrency conflict handled cleanly without data corruption\n    }\n}\n\n// 3. Explicit Transactions with Savepoints\npublic async Task ProcessComplexOrderWithSavepointAsync(AppDbContext context)\n{\n    await using var transaction = await context.Database.BeginTransactionAsync();\n    try\n    {\n        await context.Database.ExecuteSqlRawAsync(\"...\"); // Step 1\n        await context.SaveChangesAsync();\n\n        // Create Savepoint before risky optional step\n        await transaction.CreateSavepointAsync(\"BeforeGiftCardRedemption\");\n        try\n        {\n            await ApplyGiftCardAsync(context); // Step 2 (Risky)\n            await context.SaveChangesAsync();\n        }\n        catch (GiftCardException)\n        {\n            // Rollback ONLY Step 2, keep Step 1 intact!\n            await transaction.RollbackToSavepointAsync(\"BeforeGiftCardRedemption\");\n        }\n\n        await transaction.CommitAsync();\n    }\n    catch\n    {\n        await transaction.RollbackAsync();\n    }\n}",
          "Pro tip: Always add a 'byte[] RowVersion' property configured with '.IsRowVersion()' to financial, inventory, and status-sensitive entities to completely eliminate race condition data overwrites."),
        DC("Handling Concurrency Conflicts & Transactions in EF Core — Microsoft Learn", "https://learn.microsoft.com/en-us/ef/core/saving/concurrency", "Microsoft Learn"),
        YT("Optimistic Concurrency and Transactions in EF Core — Milan Jovanović", "https://www.youtube.com/watch?v=F3G8KxWp5aI", "Milan Jovanović"),
        CR("Enterprise Transaction Management Patterns — Martin Fowler", "https://martinfowler.com/eaaCatalog/unitOfWork.html", "Martin Fowler")
      ],
      prac: [
        EX("Implement Optimistic Concurrency with RowVersion and Conflict Resolution Handlers", "https://learn.microsoft.com/en-us/ef/core/saving/concurrency#resolving-concurrency-conflicts", "Microsoft Learn", "Concurrency Lab"),
        CH("Build a Multi-Step Financial Settlement Engine with Explicit Transactions and Savepoints", "https://github.com/dotnet/EntityFramework.Docs", "GitHub", "Transaction Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Database Administrator Associate (DP-300)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-database-administrator-associate/", "Microsoft", "Professional Certification"),
        CP("EF Core Concurrency and Enterprise Patterns — Pluralsight", "https://www.pluralsight.com/courses/ef-core-6-advanced-features", "Pluralsight", "Expert Path")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Optimistic Concurrency Control & Concurrency Tokens",
          subtitle: "RowVersion, Timestamp Columns, and DbUpdateConcurrencyException",
          content: `In high-scale web applications, multiple users frequently read and update the same records simultaneously.

Optimistic Concurrency Control (OCC):
1. Principle: Assume conflicts are rare. Allow users to read and modify records without locking database rows.
2. Concurrency Token: A column (e.g. 'byte[] RowVersion' in SQL Server or 'uint xmin' in PostgreSQL) whose value is automatically incremented by the database engine on every row update.
3. Verification at Save: When EF Core generates an UPDATE statement, it includes the token in the WHERE clause:
   'UPDATE Accounts SET Balance = @p0 WHERE Id = @p1 AND RowVersion = @originalRowVersion'
4. Conflict Detection: If another user modified the row first, the RowVersion has changed. Zero rows are updated, causing EF Core to immediately throw 'DbUpdateConcurrencyException'.`,
          codeSnippet: `// 1. Entity with Concurrency Token
public class BankAccount
{
    public int Id { get; set; }
    public string AccountNumber { get; set; } = string.Empty;
    public decimal Balance { get; set; }
    
    // Concurrency Token (SQL Server ROWVERSION / PostgreSQL xmin)
    public byte[] RowVersion { get; set; } = null!;
}

// 2. Fluent API Configuration
modelBuilder.Entity<BankAccount>()
    .Property(b => b.RowVersion)
    .IsRowVersion(); // Automatically configures concurrency check`,
          keyTakeaways: [
            "Optimistic Concurrency uses version tokens to detect concurrent modifications at save time.",
            "EF Core verifies original concurrency token values in the SQL UPDATE WHERE clause.",
            "Throws DbUpdateConcurrencyException if another transaction modified the row in the meantime."
          ],
          proTip: "In PostgreSQL, you can use the built-in system column 'xmin' as a concurrency token using 'builder.Entity<MyEntity>().Property(e => e.Version).IsRowVersion();' via Npgsql."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Resolving Concurrency Conflicts: Database Wins vs Client Wins",
          subtitle: "Handling Disconnected Conflicts, Inspecting Values, and Merging Changes",
          content: `When a DbUpdateConcurrencyException is caught, the application must choose a conflict resolution strategy:

1. Database Wins (Store Wins):
   - Discard the current user's changes.
   - Reload current values from the database: 'entry.ReloadAsync()'.
   - The user is notified that their action failed because the record was updated by someone else.

2. Client Wins:
   - Overwrite whatever is in the database with the current user's values.
   - Update the entry's original RowVersion to match the database's new RowVersion:
     'entry.OriginalValues.SetValues(databaseValues);'
   - Retry SaveChangesAsync().

3. Custom Value Merging:
   - Inspect individual property values: compare CurrentValues, OriginalValues, and DatabaseValues.
   - Merge non-conflicting field updates and prompt user for conflicting fields.`,
          codeSnippet: `// Resolving Concurrency Conflict with Custom Merge Logic
try
{
    await context.SaveChangesAsync();
}
catch (DbUpdateConcurrencyException ex)
{
    foreach (var entry in ex.Entries)
    {
        var currentValues = entry.CurrentValues;
        var databaseValues = await entry.GetDatabaseValuesAsync();

        if (databaseValues is null)
        {
            throw new Exception("Entity was deleted by another user.");
        }

        // Strategy: Keep database values for Balance, but accept client's notes
        var dbBalance = databaseValues["Balance"];
        currentValues["Balance"] = dbBalance; // Merge

        // Refresh original values to current DB values to pass concurrency check
        entry.OriginalValues.SetValues(databaseValues);
    }

    // Retry save with merged values
    await context.SaveChangesAsync();
}`,
          keyTakeaways: [
            "DbUpdateConcurrencyException gives access to CurrentValues, OriginalValues, and DatabaseValues.",
            "Database Wins protects against overwriting newer data.",
            "Client Wins forces the update by resetting original token values to current database values."
          ],
          proTip: "In financial and inventory applications, default to Database Wins: reject the transaction, reload latest state, and inform the user of the updated balance or quantity."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Explicit Transactions, Savepoints & The Unit of Work Debate",
          subtitle: "ACID Guarantees, Nested Savepoint Rollbacks, and DbContext vs Repository",
          content: `1. Transactions & ACID:
   - By default, every call to 'SaveChangesAsync()' executes inside an implicit database transaction.
   - For multi-step workflows spanning multiple SaveChanges calls or raw SQL commands, use 'await using var tx = await context.Database.BeginTransactionAsync()'.

2. Savepoints (EF Core 5+):
   - Savepoints allow rolling back a specific sub-operation within a transaction without aborting the entire transaction.

3. The Great Architectural Debate: Is Repository/Unit of Work an Anti-Pattern over DbContext?
   - DbContext ALREADY implements the Unit of Work pattern (ChangeTracker + SaveChanges) and DbSet<T> ALREADY implements the Repository pattern.
   - Wrapping DbContext in a generic 'IRepository<T>' often hides powerful EF Core capabilities (Include, AsNoTracking, Bulk Updates, Projections) behind lowest-common-denominator abstractions.
   - Modern Recommendation: In Clean Architecture, define domain-specific, high-level repository interfaces (e.g. 'IOrderRepository.GetPendingOrdersForSettlementAsync') rather than generic CRUD wrappers.`,
          codeSnippet: `// Explicit Transaction with Savepoints
public async Task ProcessOrderWorkflowAsync(AppDbContext context)
{
    await using var tx = await context.Database.BeginTransactionAsync();
    try
    {
        // Step 1: Create Order
        context.Orders.Add(new Order { TotalAmount = 250m });
        await context.SaveChangesAsync();

        // Step 2: Create Savepoint
        await tx.CreateSavepointAsync("OrderCreated");

        try
        {
            // Step 3: Attempt Loyalty Points Deduction (External/Risky)
            await DeductLoyaltyPointsAsync(context);
            await context.SaveChangesAsync();
        }
        catch (LoyaltyException)
        {
            // Rollback ONLY Step 3, keeping Step 1 intact!
            await tx.RollbackToSavepointAsync("OrderCreated");
        }

        // Commit transaction (Order is saved, loyalty failure was safely rolled back)
        await tx.CommitAsync();
    }
    catch
    {
        await tx.RollbackAsync();
    }
}`,
          keyTakeaways: [
            "SaveChangesAsync wraps all pending changes in an implicit transaction automatically.",
            "Savepoints enable granular partial rollbacks within a single larger transaction.",
            "DbContext is natively a Unit of Work; avoid bloated generic IRepository<T> abstractions."
          ],
          proTip: "Never create a generic 'IRepository<T>' with methods like 'GetAll()' and 'Find(Expression<Func<T, bool>>)' over EF Core. It leaks LINQ expressions across layers while stripping away EF Core performance features."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is Optimistic Concurrency Control?", options: ["Locking the entire database table during every read operation", "Allowing concurrent reads and writes without locking, detecting conflicts at save time via version tokens", "A protocol that prevents users from logging in at the same time", "A technique for speeding up CPU clock speed"], correctAnswer: 1 },
          { id: "q2", question: "What exception is thrown when an optimistic concurrency collision occurs in EF Core?", options: ["SqlException (Error 547)", "DbUpdateConcurrencyException", "NullReferenceException", "InvalidOperationException"], correctAnswer: 1 },
          { id: "q3", question: "Which Fluent API method designates a property as a SQL Server timestamp/rowversion concurrency token?", options: ["builder.Property(x => x.RowVersion).IsRowVersion()", "builder.Property(x => x.RowVersion).IsConcurrencyToken()", "builder.Property(x => x.RowVersion).IsTimestamp()", "builder.HasRowVersion(x => x.RowVersion)"], correctAnswer: 0 },
          { id: "q4", question: "In a DbUpdateConcurrencyException handler, what method retrieves the latest current row values from the database?", options: ["entry.GetDatabaseValuesAsync()", "entry.FetchLatest()", "context.RefreshDb()", "entry.GetServerSnapshot()"], correctAnswer: 0 },
          { id: "q5", question: "What is a Database Savepoint in EF Core?", options: ["A complete backup of the database to disk", "A marker within an open database transaction that allows rolling back subsequent sub-operations without aborting the parent transaction", "An automatic checkpoint in migrations", "A Redis cache snapshot"], correctAnswer: 1 },
          { id: "q6", question: "Why is wrapping DbContext inside a generic 'IRepository<T>' often considered an anti-pattern?", options: ["Because C# does not support generics", "Because DbContext and DbSet already implement Unit of Work and Repository patterns, and generic wrappers often hide essential features like Projections and AsNoTracking", "Because it makes queries run 100x slower", "Because it is banned by Microsoft"], correctAnswer: 1 },
          { id: "q7", question: "Does SaveChangesAsync execute in a database transaction by default?", options: ["No, you must always call BeginTransactionAsync manually", "Yes, SaveChangesAsync wraps all pending changes in an implicit transaction automatically", "Only on SQL Server", "Only when using stored procedures"], correctAnswer: 1 },
          { id: "q8", question: "What is Pessimistic Concurrency Locking?", options: ["Assuming conflicts never happen", "Placing exclusive locks on database rows during read/write operations to prevent other transactions from modifying or reading them", "Deleting data when a conflict happens", "Throwing exceptions on every query"], correctAnswer: 1 },
          { id: "q9", question: "What isolation level provides the highest level of transaction isolation by preventing dirty reads, non-repeatable reads, and phantom reads?", options: ["Read Uncommitted", "Read Committed", "Repeatable Read", "Serializable"], correctAnswer: 3 },
          { id: "q10", question: "How do you roll back an explicit EF Core database transaction on error?", options: ["await transaction.RollbackAsync()", "context.Cancel()", "transaction.Abort()", "context.Database.Rollback()"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
