import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO } from "./aspnetHelpers";

export const ASPNET_PHASE_4: Phase = {
  label: "Phase 4 — High Performance, Real-Time, Resilience & Microservices",
  subs: [
    {
      title: "1. Caching Strategies: In-Memory, Distributed (Redis) & Output Caching",
      detail: "Master high-performance caching in ASP.NET Core: IMemoryCache (Sliding vs Absolute Expiration, Size Limits, Eviction Callbacks), IDistributedCache with Redis (Cache-Aside pattern, Cache Stampede prevention with Distributed Locks / RedLock), Response Caching (ETags, 304 Not Modified, Cache-Control headers), and the modern Output Caching Middleware (.NET 7/8+) with Tag-based Invalidation (EvictByTagAsync) and locking.",
      tags: ["Caching", "Redis", "IMemoryCache", "IDistributedCache", "OutputCache", "Cache Stampede", "Tag Invalidation", "ETag"],
      key: ["IMemoryCache vs IDistributedCache", "Cache Stampede Mitigation", "Output Caching Middleware (.NET 8)", "Tag-Based Cache Invalidation"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Flash Sale E-Commerce Product Catalog with Tag-Based Output Caching",
          "Handling a viral Black Friday flash sale with 80,000 requests per second hitting the product catalog API: Direct SQL queries would crash the database cluster within seconds. Implementing ASP.NET Core Output Caching with Redis caching serves 99.4% of product views directly from RAM/Redis in 0.8ms. When an inventory admin updates product prices, calling 'OutputCacheStore.EvictByTagAsync(\"products\")' purges all stale cached responses across the entire cluster instantly without restarting servers.",
          "Analogy: Caching is like a student studying for an exam: Direct Database Queries are like driving to the central city library every single time you need to answer a single homework question (slow, high disk/travel I/O). In-Memory Caching is keeping sticky notes on your desk (instant microsecond retrieval, but lost when you leave the desk). Distributed Redis Caching is a shared digital whiteboard in a study hall that all your classmates can read and update simultaneously.",
          "// 1. Production Output Caching with Tag-Based Eviction in .NET 8\nvar builder = WebApplication.CreateBuilder(args);\n\nbuilder.Services.AddOutputCache(options =>\n{\n    options.AddBasePolicy(builder => builder.Expire(TimeSpan.FromMinutes(10)));\n    options.AddPolicy(\"ProductCatalogPolicy\", builder => \n        builder.Expire(TimeSpan.FromHours(1))\n               .SetVaryByQuery(\"category\", \"page\")\n               .Tag(\"products\")); // Tag for cluster-wide invalidation!\n});\n\nvar app = builder.Build();\napp.UseOutputCache();\n\n// Cached Minimal API Endpoint:\napp.MapGet(\"/api/products\", async (string category, int page, IProductService service) =>\n{\n    return TypedResults.Ok(await service.GetProductsAsync(category, page));\n})\n.CacheOutput(\"ProductCatalogPolicy\");\n\n// Admin Mutation Endpoint Evicting Cached Products by Tag:\napp.MapPost(\"/api/admin/products\", async (CreateProductDto dto, IProductService service, IOutputCacheStore cacheStore) =>\n{\n    await service.CreateAsync(dto);\n    await cacheStore.EvictByTagAsync(\"products\", default); // Purge all cached product pages instantly!\n    return TypedResults.Created();\n});",
          "Pro tip: Always combine 'SlidingExpiration' with an 'AbsoluteExpirationRelativeToNow' in 'IMemoryCache'. Otherwise, frequently requested cache entries will slide indefinitely and never refresh from the database!"),
        DC("Output Caching Middleware in ASP.NET Core — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/performance/caching/output", "Microsoft Learn"),
        YT("Output Caching in .NET 8 (It Changes Everything) — Nick Chapsas", "https://www.youtube.com/watch?v=Fj7n0s8h10g", "Nick Chapsas"),
        RD("Cache Stampede Mitigation Strategies — Redis Docs", "https://redis.io/docs/manual/patterns/distributed-locks/", "Redis Official")
      ],
      prac: [
        EX("Implement IDistributedCache with Redis & Cache-Aside Pattern", "https://learn.microsoft.com/en-us/aspnet/core/performance/caching/distributed", "Microsoft Learn", "Caching Practice"),
        CH("Build Tag-Based Output Cache with Custom Locking Policies", "https://learn.microsoft.com/en-us/aspnet/core/performance/caching/output#cache-revalidation", "Microsoft Learn", "Performance Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("High-Performance ASP.NET Core Microservices — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: In-Memory Caching (IMemoryCache) Internals",
          subtitle: "Absolute vs Sliding Expiration, Size Limits, and Post-Eviction Callbacks",
          content: "IMemoryCache stores objects directly in the memory of the local ASP.NET Core web server process.\n\nCore Concepts:\n1. Absolute Expiration: Cache entry expires at a fixed UTC time, regardless of how frequently it is accessed.\n2. Sliding Expiration: Cache entry lifetime is extended every time it is read within the sliding window.\n3. Size Limits ('SizeLimit'): Prevents OutOfMemory exceptions by bounding the total cache capacity and setting 'SetSize(1)' per entry.\n4. Post-Eviction Callbacks: Executes cleanup delegates when an entry is evicted due to expiration, manual removal, or memory pressure compaction.",
          codeSnippet: `// Safe IMemoryCache Usage Pattern with Expiration & Size Limits
public async Task<UserProfile> GetUserProfileAsync(Guid userId)
{
    string cacheKey = $"user_profile_{userId}";

    if (!_memoryCache.TryGetValue(cacheKey, out UserProfile? profile))
    {
        profile = await _db.Users.FindAsync(userId);

        var cacheOptions = new MemoryCacheEntryOptions()
            .SetSize(1) // Mandatory when SizeLimit is configured!
            .SetSlidingExpiration(TimeSpan.FromMinutes(5))
            .SetAbsoluteExpiration(TimeSpan.FromHours(1)) // Hard cap!
            .RegisterPostEvictionCallback((key, value, reason, state) =>
            {
                Console.WriteLine($"Cache key {key} evicted due to {reason}");
            });

        _memoryCache.Set(cacheKey, profile, cacheOptions);
    }
    return profile!;
}`,
          keyTakeaways: [
            "IMemoryCache runs locally inside the application process; fast sub-microsecond reads.",
            "Always set both Sliding and Absolute expiration to prevent indefinite stale data.",
            "Always configure a SizeLimit on IMemoryCache in production to prevent RAM exhaustion."
          ],
          proTip: "Never use 'IMemoryCache' without a configured 'SizeLimit' in production; unbounded memory caches are the #1 cause of server process memory crashes."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Distributed Caching with Redis & IDistributedCache",
          subtitle: "The Cache-Aside Pattern and Multi-Node Data Synchronization",
          content: "In multi-instance cloud deployments (Kubernetes, Azure App Service), each server process has its own isolated RAM. An update cached on Server A is invisible to Server B.\n\nDistributed Cache Architecture:\n- 'IDistributedCache' abstracts shared external key-value stores (Redis, Memcached, SQL Server, NCache).\n- Standard Operations: 'GetStringAsync()', 'SetStringAsync()', 'GetAsync()', 'RemoveAsync()'.\n- Cache-Aside (Lazy Loading): Check Redis -> On Miss, query SQL -> Write to Redis -> Return.",
          codeSnippet: `// Generic Cache-Aside Helper for Redis
public static async Task<T> GetOrCreateAsync<T>(
    this IDistributedCache cache, 
    string key, 
    Func<Task<T>> factory, 
    TimeSpan? expiry = null)
{
    var cachedData = await cache.GetStringAsync(key);
    if (!string.IsNullOrEmpty(cachedData))
    {
        return JsonSerializer.Deserialize<T>(cachedData)!;
    }

    var freshData = await factory();
    var options = new DistributedCacheEntryOptions
    {
        AbsoluteExpirationRelativeToNow = expiry ?? TimeSpan.FromMinutes(30)
    };

    await cache.SetStringAsync(key, JsonSerializer.Serialize(freshData), options);
    return freshData;
}`,
          keyTakeaways: [
            "IDistributedCache synchronizes cache across all server instances via Redis.",
            "Cache-Aside pattern queries cache first, falls back to database on miss.",
            "Data is serialized as JSON or binary byte arrays."
          ],
          proTip: "Use binary MessagePack or Protobuf serialization instead of JSON with 'IDistributedCache.SetAsync()' for 4x faster caching and 60% less Redis memory usage."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Cache Stampede & Distributed Locking (RedLock)",
          subtitle: "Thundering Herd Mitigation with SemaphoreSlim and Distributed Mutexes",
          content: "A Cache Stampede (or Thundering Herd) occurs when a hot cache entry expires under heavy load (e.g. 5,000 concurrent req/sec for the homepage). All 5,000 concurrent threads detect a cache miss simultaneously and hammer the SQL database at the exact same instant, causing a database outage.\n\nStampede Solutions:\n1. Single Node: 'SemaphoreSlim(1, 1)' locks database access per key on the local process.\n2. Distributed Cluster: Use RedLock (Redis Distributed Lock) so only ONE server node queries SQL while other nodes wait for Redis to populate.",
          codeSnippet: `// Preventing Stampede with Distributed Lock
public async Task<ProductDto> GetHotProductAsync(int id)
{
    string cacheKey = $"product_{id}";
    var cached = await _redisCache.GetStringAsync(cacheKey);
    if (cached is not null) return JsonSerializer.Deserialize<ProductDto>(cached)!;

    // Acquire distributed lock to ensure only 1 node queries the database:
    await using (var redLock = await _lockFactory.CreateLockAsync($"lock_{cacheKey}", TimeSpan.FromSeconds(5)))
    {
        if (redLock.IsAcquired)
        {
            // Double-check cache inside lock:
            cached = await _redisCache.GetStringAsync(cacheKey);
            if (cached is not null) return JsonSerializer.Deserialize<ProductDto>(cached)!;

            var product = await _db.Products.FindAsync(id);
            await _redisCache.SetStringAsync(cacheKey, JsonSerializer.Serialize(product));
            return product!;
        }
    }

    // Fallback if lock timed out:
    return await _db.Products.FindAsync(id);
}`,
          keyTakeaways: [
            "Cache Stampedes crash databases when hot cache keys expire under heavy concurrency.",
            "Mitigated using double-checked locking patterns with SemaphoreSlim or RedLock.",
            "Guarantees exactly one database query while other concurrent requests wait."
          ],
          proTip: "Use probabilistic early expiration (XFetch algorithm) where the cache refreshes asynchronously before the official TTL expires if traffic is high."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Modern Output Caching Middleware (.NET 7/8+)",
          subtitle: "Whole-Response Caching, Resource Locking, and Tag-Based Eviction",
          content: "Introduced in .NET 7 and enhanced in .NET 8, Output Caching replaces legacy Response Caching.\n\nWhy Output Caching is Superior:\n1. Server-Side Execution: Caches entire HTTP responses on the server (in-memory or Redis) regardless of client request headers.\n2. Resource Locking: Built-in stampede protection! When 1,000 requests hit an uncached endpoint simultaneously, Output Caching executes the action ONCE and serves the result to all 1,000 requests.\n3. Tag-Based Invalidation: Group cached endpoints under semantic tags (e.g. 'Tag(\"catalog\")') and evict them on demand with 'EvictByTagAsync(\"catalog\")'.",
          codeSnippet: `// Output Caching Configuration with Custom VaryBy and Tags
builder.Services.AddOutputCache(options =>
{
    options.AddPolicy("TenantUserPolicy", policy => policy
        .Expire(TimeSpan.FromMinutes(15))
        .SetVaryByHeader("X-Tenant-Id")
        .SetVaryByQuery("page", "filter")
        .Tag("tenant-users"));
});

// Minimal API Mapping:
app.MapGet("/users", GetUsers).CacheOutput("TenantUserPolicy");`,
          keyTakeaways: [
            "Output Caching caches full HTTP responses on the server.",
            "Includes built-in resource locking to prevent thundering herd crashes.",
            "Tagging enables instant cluster-wide invalidation via IOutputCacheStore.EvictByTagAsync."
          ],
          proTip: "Use Output Caching over manual IMemoryCache for read-heavy GET endpoints because Output Caching bypasses controller activation, DI resolution, and model binding entirely on cache hits!"
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: HTTP 304 Not Modified & ETag Validation",
          subtitle: "Conditional HTTP Requests, If-None-Match, and Client Bandwidth Savings",
          content: "ETags (Entity Tags) allow browsers and CDNs to validate cached content with the server without re-downloading the response payload.\n\nETag Lifecycle:\n1. First Request: Server returns '200 OK', body payload, and 'ETag: \"abc123hash\"'.\n2. Subsequent Request: Client sends 'If-None-Match: \"abc123hash\"'.\n3. Validation: Server checks if current data hash matches. If identical, server returns '304 Not Modified' with an EMPTY body, saving 99% network bandwidth.",
          codeSnippet: `// ETag Action Result Helper
[HttpGet("catalog/{id}")]
public async Task<IActionResult> GetCatalog(string id)
{
    var item = await _repo.GetAsync(id);
    var etag = $"\"{item.VersionHash}\"";

    if (Request.Headers.IfNoneMatch == etag)
    {
        return StatusCode(StatusCodes.Status304NotModified); // Zero payload sent!
    }

    Response.Headers.ETag = etag;
    return Ok(item);
}`,
          keyTakeaways: [
            "ETag represents a hash or version of the resource state.",
            "If-None-Match sends the client's cached ETag back to the server.",
            "Returning 304 Not Modified saves network bandwidth by sending zero response body."
          ],
          proTip: "Generate ETags using fast non-cryptographic hashing algorithms (like MurmurHash3 or XxHash64) on database version timestamps rather than computing full MD5 hashes over large payloads."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary difference between IMemoryCache and IDistributedCache in ASP.NET Core?", options: ["IMemoryCache stores data in the local server process RAM, while IDistributedCache stores data in an external shared store like Redis across all cluster nodes", "IMemoryCache only stores strings", "IDistributedCache is slower than hard drives", "IMemoryCache requires Azure"], correctAnswer: 0 },
          { id: "q2", question: "What occurs during a 'Cache Stampede' (Thundering Herd problem)?", options: ["A hot cache key expires under high concurrency, causing thousands of simultaneous requests to hammer the SQL database at the exact same instant", "The Redis server runs out of disk space", "The C# compiler runs out of memory", "Network packets are corrupted"], correctAnswer: 0 },
          { id: "q3", question: "What breakthrough feature of .NET 7/8+ Output Caching allows purging multiple related cached endpoints across the entire cluster with a single method call?", options: ["Tag-based invalidation with 'EvictByTagAsync(\"tagName\")'", "Clearing RAM manually", "Restarting Kestrel", "Deleting the SQL database"], correctAnswer: 0 },
          { id: "q4", question: "Why should you always configure a 'SizeLimit' on IMemoryCache in production?", options: ["To prevent unbounded memory growth from exhausting server RAM and crashing the process with an OutOfMemoryException", "To make keys shorter", "Because C# arrays are limited to 10 items", "To enable JSON parsing"], correctAnswer: 0 },
          { id: "q5", question: "What built-in feature of Output Caching prevents Cache Stampedes automatically when multiple requests hit an uncached endpoint simultaneously?", options: ["Resource Locking (executes endpoint once and shares response with all waiting callers)", "Thread.Sleep()", "Disabling HTTP/2", "Dropping incoming connections"], correctAnswer: 0 },
          { id: "q6", question: "What HTTP status code is returned when a client sends an 'If-None-Match' ETag header matching the current server data version, indicating no data transfer is required?", options: ["304 Not Modified", "200 OK", "412 Precondition Failed", "204 No Content"], correctAnswer: 0 },
          { id: "q7", question: "Why should you combine Sliding Expiration with Absolute Expiration in IMemoryCache?", options: ["To prevent frequently accessed hot entries from sliding indefinitely and remaining stale forever", "To compress the memory", "Because ASP.NET Core throws an error otherwise", "To encrypt the cache key"], correctAnswer: 0 },
          { id: "q8", question: "What distributed lock library for Redis is commonly used to prevent multi-node cache stampedes across a Kubernetes cluster?", options: ["RedLock", "MutexSlim", "Monitor.Enter", "ThreadLock"], correctAnswer: 0 },
          { id: "q9", question: "What serialization format is significantly faster and more compact than JSON for storing objects in Redis via IDistributedCache?", options: ["MessagePack or Protocol Buffers (Protobuf)", "XML", "CSV", "Plain Text"], correctAnswer: 0 },
          { id: "q10", question: "Where in Program.cs should 'app.UseOutputCache()' be placed?", options: ["After UseRouting and UseCors, but before MapControllers / MapEndpoints", "Before UseExceptionHandler", "Inside Startup constructor", "After app.Run()"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "2. Real-Time Communication with SignalR Core",
      detail: "Master real-time bidirectional web communication with SignalR Core: Hub lifecycle and strongly-typed Hubs (Hub<T>), Transport protocols (WebSockets, Server-Sent Events, Long Polling negotiation), Client Targeting (Caller, Others, Group, User), Stateful Connection Management (OnConnectedAsync, OnDisconnectedAsync), Horizontal Scaling with Azure SignalR Service / Redis Backplane, and High-Throughput Binary MessagePack Protocol.",
      tags: ["SignalR", "WebSockets", "Real-Time", "Hub<T>", "Redis Backplane", "Azure SignalR", "Server-Sent Events", "MessagePack"],
      key: ["Strongly-Typed Hub<T>", "Transport Negotiation & Fallbacks", "Horizontal Scaling (Redis & Azure SignalR)", "Binary MessagePack Protocol"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Real-Time Collaborative Financial Trading Terminal with 100,000 Connected Clients",
          "Building an institutional multi-asset trading platform: 100,000 active trader sessions receive sub-10ms tick updates across 50 server nodes. Connecting browsers directly via pure WebSockets would require custom reconnection protocols, heartbeat pings, and horizontal pub/sub infrastructure. Using SignalR with strongly-typed 'Hub<ITradingClient>' and Azure SignalR Service backplane multiplexes 100,000 connections over managed infrastructure with binary MessagePack serialization.",
          "Analogy: SignalR is like an interactive conference call system: Standard REST APIs are like sending letters in the mail (you ask a question, wait 2 days for a reply). Pure WebSockets is like an open phone line (fast, but if the line drops, you must dial again manually and invent your own protocol). SignalR is a full-featured video conference platform with automatic reconnection, breakout rooms (Groups), one-on-one direct messages (User), and automated language translation (MessagePack/JSON).",
          "// 1. Strongly-Typed Client Interface & Production SignalR Hub\npublic interface IOrderNotificationClient\n{\n    Task OrderFilled(OrderFilledDto dto);\n    Task PriceUpdated(string symbol, decimal newPrice);\n    Task NotificationReceived(string message);\n}\n\n[Authorize]\npublic class TradingHub : Hub<IOrderNotificationClient>\n{\n    public override async Task OnConnectedAsync()\n    {\n        var userId = Context.UserIdentifier;\n        await Groups.AddToGroupAsync(Context.ConnectionId, \"ActiveTraders\");\n        await base.OnConnectedAsync();\n    }\n\n    public async Task SubscribeToSymbol(string symbol)\n    {\n        await Groups.AddToGroupAsync(Context.ConnectionId, $\"Symbol_{symbol}\");\n    }\n\n    public override async Task OnDisconnectedAsync(Exception? exception)\n    {\n        await Groups.RemoveFromGroupAsync(Context.ConnectionId, \"ActiveTraders\");\n        await base.OnDisconnectedAsync(exception);\n    }\n}\n\n// 2. Invoking SignalR from External Background Workers or Controllers\npublic class TradeExecutionEngine\n{\n    private readonly IHubContext<TradingHub, IOrderNotificationClient> _hubContext;\n    public TradeExecutionEngine(IHubContext<TradingHub, IOrderNotificationClient> hubContext)\n        => _hubContext = hubContext;\n\n    public async Task PublishFillAsync(string userId, OrderFilledDto fill)\n    {\n        // Push real-time event directly to all active connections for that specific user:\n        await _hubContext.Clients.User(userId).OrderFilled(fill);\n    }\n}",
          "Pro tip: Always use strongly-typed 'Hub<T>' rather than untyped 'Hub'. Strongly-typed hubs eliminate magic strings ('Clients.All.SendAsync(\"MyMethodName\", ...)') by providing compile-time type safety and IntelliSense for all RPC method invocations!"),
        DC("SignalR Core Overview — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/signalr/introduction", "Microsoft Learn"),
        YT("SignalR in .NET 8 Masterclass — Nick Chapsas", "https://www.youtube.com/watch?v=F07yPj_aU9s", "Nick Chapsas"),
        RD("Scale ASP.NET Core SignalR with Redis — Microsoft Docs", "https://learn.microsoft.com/en-us/aspnet/core/signalr/redis-backplane", "Microsoft Docs")
      ],
      prac: [
        EX("Build a Strongly-Typed SignalR Hub with Groups & User Targeting", "https://learn.microsoft.com/en-us/aspnet/core/tutorials/signalr", "Microsoft Learn", "SignalR Practice"),
        CH("Implement SignalR Binary MessagePack Protocol with Redis Backplane", "https://learn.microsoft.com/en-us/aspnet/core/signalr/messagepackhubprotocol", "Microsoft Learn", "Scaling Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("Real-Time Web Applications with ASP.NET Core SignalR — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Three Transport Protocols & Negotiation",
          subtitle: "WebSockets, Server-Sent Events (SSE), and Long Polling Fallback",
          content: "SignalR automatically negotiates the best available transport mechanism between the client browser and the server:\n\n1. WebSockets (Preferred): Full-duplex, bidirectional TCP connection. Sub-millisecond latency. Zero HTTP request header overhead after handshake.\n2. Server-Sent Events (SSE): Persistent HTTP connection for unidirectional server-to-client streaming. Used when corporate proxies block raw WebSockets.\n3. Long Polling (Fallback): Client opens an HTTP request that the server holds open until new data arrives, then immediately re-establishes. Highest latency, universal compatibility.",
          codeSnippet: `// Transport Negotiation Mechanics:
// Client -> HTTP POST /hub/negotiate -> Server responds with supported transports
// Client -> Tries WebSockets (Upgrade: websocket) -> If successful: Connected!
// Client -> If firewall blocks WebSockets -> Fallback to Server-Sent Events (SSE)
// Client -> If SSE fails -> Fallback to Long Polling`,
          keyTakeaways: [
            "SignalR abstracts transport protocols with automatic negotiation.",
            "WebSockets is full-duplex; SSE is server-to-client; Long Polling is universal fallback.",
            "Client connection handles heartbeat pings and auto-reconnection seamlessly."
          ],
          proTip: "If you know your clients and proxies support WebSockets (e.g. mobile apps or desktop clients), skip negotiation: 'connection = new HubConnectionBuilder().WithUrl(\"/hub\", HttpTransportType.WebSockets).Build();' to establish connections instantly!"
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Strongly-Typed Hubs (Hub<T>)",
          subtitle: "Eliminating Magic Strings with Compile-Time Client Interfaces",
          content: "Standard SignalR 'Hub' relies on string-based invocation ('Clients.All.SendAsync(\"ReceiveMessage\", user, msg)'), which is prone to silent runtime typos.\n\nStrongly-Typed Hubs ('Hub<T>'):\n- Define a C# interface representing all client-side callable methods (e.g. 'IChatClient').\n- Inherit from 'Hub<IChatClient>'.\n- Invoking 'Clients.All.ReceiveMessage(user, msg)' provides compile-time type safety, automated parameter refactoring, and zero magic strings.",
          codeSnippet: `// 1. Client Interface
public interface IChatClient
{
    Task ReceiveMessage(string user, string message);
    Task UserJoined(string user);
}

// 2. Strongly-Typed Hub
public class ChatHub : Hub<IChatClient>
{
    public async Task SendMessage(string message)
    {
        var user = Context.User?.Identity?.Name ?? "Anonymous";
        await Clients.All.ReceiveMessage(user, message); // Compile-time safe!
    }
}`,
          keyTakeaways: [
            "Hub<T> replaces string-based RPC with strongly-typed interface methods.",
            "Guarantees compile-time verification of method names and parameter types.",
            "Enables seamless refactoring across client and server contracts."
          ],
          proTip: "Always return 'Task' from all methods in your client interface 'T' to support non-blocking asynchronous dispatch."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Client Targeting: Caller, Others, Groups & Users",
          subtitle: "Broadcasting Scopes and Multi-Room Architecture",
          content: "SignalR provides fine-grained scopes for broadcasting real-time events:\n\n1. 'Clients.Caller': Sends exclusively to the connection that initiated the request.\n2. 'Clients.Others': Sends to everyone EXCEPT the caller.\n3. 'Clients.Group(\"RoomA\")': Sends to all connections registered in a named group.\n4. 'Clients.User(\"user_123\")': Sends to ALL active connections (phone, laptop, tablet) belonging to a specific authenticated user ID ('ClaimTypes.NameIdentifier').",
          codeSnippet: `// Scoped Client Dispatch Examples:
public class GameHub : Hub<IGameClient>
{
    public async Task JoinRoom(string roomName)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, roomName);
        await Clients.Group(roomName).PlayerJoined(Context.ConnectionId);
    }

    public async Task SendDirectWhisper(string targetUserId, string text)
    {
        // Pushes to all active tabs/devices for targetUserId:
        await Clients.User(targetUserId).ReceiveWhisper(Context.UserIdentifier!, text);
    }
}`,
          keyTakeaways: [
            "Groups allow multi-room pub/sub messaging.",
            "Clients.User(id) automatically targets all active devices of an authenticated user.",
            "Groups are dynamic and stored in-memory or in the scale-out backplane."
          ],
          proTip: "Groups are not persisted automatically across server restarts; re-add connections to their groups inside 'OnConnectedAsync' if your server reboots."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Horizontal Scaling: Redis Backplane & Azure SignalR",
          subtitle: "Multi-Server Pub/Sub and Connection Offloading",
          content: "In a multi-server cluster, Client A is connected to Server 1, while Client B is connected to Server 2. When Server 1 broadcasts a message to 'Clients.All', Client B on Server 2 will NOT receive it by default.\n\nScale-Out Solutions:\n1. Redis Backplane: Uses Redis Pub/Sub to forward messages between server nodes.\n2. Azure SignalR Service: Fully managed service where all client WebSockets terminate on Azure's edge, while your ASP.NET Core servers maintain lightweight gRPC tunnels to Azure.",
          codeSnippet: `// 1. Scaling with Redis Backplane:
builder.Services.AddSignalR()
    .AddStackExchangeRedis("redis-cluster:6379", options =>
    {
        options.Configuration.ChannelPrefix = "SignalR_Trading";
    });

// 2. Scaling with Azure SignalR Service (Zero Server Connection Overhead!):
builder.Services.AddSignalR()
    .AddAzureSignalR("Endpoint=https://mysignalr.service.signalr.net;...");`,
          keyTakeaways: [
            "Multi-node deployments require a scale-out backplane for cross-server message distribution.",
            "Redis backplane uses Pub/Sub channels to sync servers.",
            "Azure SignalR Service offloads millions of concurrent WebSocket connections from your servers."
          ],
          proTip: "Use Azure SignalR Service when scaling past 10,000 concurrent connections to offload WebSocket TLS termination and socket thread management from your app containers."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Binary MessagePack Protocol",
          subtitle: "High-Throughput Serialization for High-Frequency Real-Time Feeds",
          content: "By default, SignalR serializes RPC payloads as JSON text. For high-frequency real-time systems (gaming, telemetry, stock tickers), JSON string serialization produces significant GC pressure and large network packets.\n\nMessagePack Integration:\n- Serializes data into compact, binary format (like a fast binary JSON).\n- 60% reduction in packet size and 4x faster serialization.",
          codeSnippet: `// Enabling MessagePack in Program.cs
builder.Services.AddSignalR()
    .AddMessagePackProtocol();

// JavaScript Client configuration:
// const connection = new signalR.HubConnectionBuilder()
//     .withUrl("/hub")
//     .withHubProtocol(new signalR.protocols.msgpack.MessagePackHubProtocol())
//     .build();`,
          keyTakeaways: [
            "MessagePack replaces JSON with compact binary serialization.",
            "Dramatically reduces network bandwidth and CPU serialization overhead.",
            "Supported across C#, JavaScript, Swift, and Java SignalR clients."
          ],
          proTip: "Use MessagePack for high-throughput live streaming data feeds, and retain JSON if your clients require human-readable browser network tab inspection during debugging."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary transport protocol preferred and prioritized by SignalR Core for bidirectional real-time communication?", options: ["WebSockets", "Server-Sent Events", "Long Polling", "FTP"], correctAnswer: 0 },
          { id: "q2", question: "What is the major benefit of using strongly-typed 'Hub<T>' over standard 'Hub'?", options: ["It replaces magic strings with a C# interface, providing compile-time type safety and IntelliSense for client RPC invocations", "It bypasses TCP", "It encrypts the database", "It requires no JavaScript"], correctAnswer: 0 },
          { id: "q3", question: "What method on 'IHubContext' allows sending a message to ALL active connection devices (phone, laptop) of a specific authenticated user?", options: ["Clients.User(userId)", "Clients.Caller", "Clients.All", "Clients.Group(userId)"], correctAnswer: 0 },
          { id: "q4", question: "What problem occurs in a multi-server ASP.NET Core deployment when SignalR is run without a Redis backplane or Azure SignalR Service?", options: ["Messages sent by a user connected to Server 1 are not received by users connected to Server 2", "Servers run out of disk space", "The C# code fails to compile", "Passwords are reset"], correctAnswer: 0 },
          { id: "q5", question: "What compact binary protocol can be enabled in SignalR to achieve 4x faster serialization and 60% smaller packet sizes compared to JSON?", options: ["MessagePack", "XML", "CSV", "SOAP"], correctAnswer: 0 },
          { id: "q6", question: "What interface allows injecting SignalR hub functionality into external services like background workers or standard controllers?", options: ["IHubContext<THub, TClient>", "ISignalRService", "IWebSocketProvider", "IChannelReader"], correctAnswer: 0 },
          { id: "q7", question: "Which SignalR lifecycle method is invoked automatically whenever a client establishes a connection to the hub?", options: ["OnConnectedAsync()", "StartAsync()", "Initialize()", "OnOpen()"], correctAnswer: 0 },
          { id: "q8", question: "What managed Azure service offloads millions of concurrent WebSocket connections from your ASP.NET Core server infrastructure?", options: ["Azure SignalR Service", "Azure Cosmos DB", "Azure App Configuration", "Azure Key Vault"], correctAnswer: 0 },
          { id: "q9", question: "What method is used to dynamically add a client connection to a named broadcast group in SignalR?", options: ["Groups.AddToGroupAsync(Context.ConnectionId, groupName)", "Groups.Join()", "Clients.Add()", "Context.Enroll()"], correctAnswer: 0 },
          { id: "q10", question: "What HTTP transport fallback is used by SignalR when WebSockets are blocked by a corporate firewall but unidirectional server streaming is supported?", options: ["Server-Sent Events (SSE)", "Long Polling", "SMTP", "UDP"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. High-Performance Inter-Service RPC with gRPC",
      detail: "Master high-performance inter-service communication with gRPC on ASP.NET Core: Protocol Buffers (.proto contract definition, scalar types, messages, services), HTTP/2 multiplexing & binary framing, The 4 RPC patterns (Unary, Server Streaming, Client Streaming, Bidirectional Streaming), gRPC Interceptors for cross-cutting auth & tracing, gRPC-JSON Transcoding (REST gateway on gRPC), and gRPC-Web for browser clients.",
      tags: ["gRPC", "Protobuf", "HTTP/2", "Microservices", "RPC", "Streaming", "Interceptors", "gRPC-JSON Transcoding", "gRPC-Web"],
      key: ["Protocol Buffers & Contract-First Design", "The 4 gRPC Communication Patterns", "gRPC Interceptors Pipeline", "gRPC-JSON Transcoding (REST Gateway)"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Ultra-Low Latency Payment Settlement Engine with gRPC & HTTP/2 Multiplexing",
          "Connecting high-frequency payment microservices in an enterprise Kubernetes cluster: REST/JSON communication suffers from text parsing overhead, large HTTP/1.1 headers, and TCP connection exhaustion under 40,000 req/sec. Migrating internal service-to-service communication to gRPC over HTTP/2 multiplexes hundreds of concurrent calls over a single persistent TCP connection with binary Protocol Buffers serialization, reducing inter-service latency from 18ms to 1.2ms.",
          "Analogy: REST/JSON is like sending full business letters on heavy paper: each letter includes greetings, address headers, and wordy English sentences (JSON text). gRPC/Protobuf is like military tactical radio codes: strict numeric message formats (Field #1 = ID, Field #2 = Amount) transmitted in compressed binary bursts over an open satellite link (HTTP/2 multiplexing).",
          "// 1. Protobuf Contract Definition (greet.proto)\n// syntax = \"proto3\";\n// option csharp_namespace = \"PaymentService.Protos\";\n// \n// service PaymentEngine {\n//   rpc ProcessPayment (PaymentRequest) returns (PaymentResponse);\n//   rpc StreamTransactions (TransactionFilter) returns (stream TransactionRecord);\n// }\n// \n// message PaymentRequest {\n//   string order_id = 1;\n//   double amount = 2;\n//   string currency = 3;\n// }\n\n// 2. C# gRPC Service Implementation in ASP.NET Core (.NET 8)\npublic class PaymentEngineService : PaymentEngine.PaymentEngineBase\n{\n    private readonly ILogger<PaymentEngineService> _logger;\n    public PaymentEngineService(ILogger<PaymentEngineService> logger) => _logger = logger;\n\n    public override Task<PaymentResponse> ProcessPayment(PaymentRequest request, ServerCallContext context)\n    {\n        _logger.LogInformation(\"Processing gRPC payment for order {OrderId}\", request.OrderId);\n        \n        return Task.FromResult(new PaymentResponse\n        {\n            TransactionId = Guid.NewGuid().ToString(\"N\"),\n            Status = PaymentStatus.Success,\n            ProcessedAt = Timestamp.FromDateTime(DateTime.UtcNow)\n        });\n    }\n\n    // Server Streaming RPC\n    public override async Task StreamTransactions(\n        TransactionFilter filter, \n        IServerStreamWriter<TransactionRecord> responseStream, \n        ServerCallContext context)\n    {\n        while (!context.CancellationToken.IsCancellationRequested)\n        {\n            var tx = await FetchNextTransactionAsync();\n            await responseStream.WriteAsync(tx); // Stream directly to client!\n            await Task.Delay(100);\n        }\n    }\n}",
          "Pro tip: In .NET 8, enable 'gRPC-JSON Transcoding' by adding 'google.api.http' annotations in your .proto file. ASP.NET Core will automatically expose both a high-performance binary gRPC endpoint AND a standard RESTful JSON API from the exact same C# service class!"),
        DC("gRPC Services with C# — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/grpc/", "Microsoft Learn"),
        YT("gRPC in .NET 8 Deep Dive — Nick Chapsas", "https://www.youtube.com/watch?v=F07yPj_aU9s", "Nick Chapsas"),
        RD("gRPC-JSON Transcoding in ASP.NET Core — Microsoft Docs", "https://learn.microsoft.com/en-us/aspnet/core/grpc/json-transcoding", "Microsoft Docs")
      ],
      prac: [
        EX("Build a Bidirectional Streaming gRPC Service in C#", "https://learn.microsoft.com/en-us/aspnet/core/tutorials/grpc/grpc-start", "Microsoft Learn", "gRPC Practice"),
        CH("Implement gRPC Interceptors for Distributed Tracing & Auth", "https://learn.microsoft.com/en-us/aspnet/core/grpc/interceptors", "Microsoft Learn", "Interceptors Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("Building High Performance Microservices with gRPC — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Protocol Buffers & Contract-First Design",
          subtitle: ".proto Syntax, Tag Numbers, Field Rules, and Roslyn Code Generation",
          content: "gRPC uses Protocol Buffers (Protobuf) as its Interface Definition Language (IDL) and wire format.\n\nKey Protobuf Rules:\n1. Field Tag Numbers: Numbers (e.g. 'string name = 1;') are the binary keys written over the wire, NOT field names. Changing a field name is non-breaking; changing a tag number is a catastrophic breaking change!\n2. Contract-First Tooling: The '.proto' file is compiled at build time by the 'Grpc.Tools' package into strongly-typed C# client and server base classes.",
          codeSnippet: `// Example Protobuf Contract (orders.proto)
syntax = "proto3";
option csharp_namespace = "Orders.Protos";

service OrderGrpcService {
  rpc GetOrder (GetOrderRequest) returns (OrderResponse);
}

message GetOrderRequest {
  string order_id = 1; // Field tag 1
}

message OrderResponse {
  string order_id = 1;
  double total = 2;
  bool is_paid = 3;
}`,
          keyTakeaways: [
            "Protobuf contracts define services and messages in a language-agnostic format.",
            "Binary serialization relies on tag numbers (1, 2, 3) rather than field names.",
            "Grpc.Tools automatically generates strongly-typed C# models and base classes."
          ],
          proTip: "Never change or reuse existing field tag numbers in a '.proto' file when evolving your API; mark obsolete fields as 'reserved' to maintain backwards compatibility."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The 4 gRPC Communication Patterns",
          subtitle: "Unary, Server Streaming, Client Streaming, and Bidirectional Streaming",
          content: "gRPC supports four distinct communication paradigms over HTTP/2:\n\n1. Unary RPC: Single request -> Single response (standard request-response).\n2. Server Streaming RPC: Single request -> Continuous stream of responses (e.g. live stock feeds).\n3. Client Streaming RPC: Continuous stream of client requests -> Single response (e.g. uploading large sensor data chunks).\n4. Bidirectional Streaming RPC: Both client and server send independent asynchronous streams simultaneously (e.g. live multiplayer gaming).",
          codeSnippet: `// The 4 RPC Definitions in Protobuf:
service TelemetryService {
  rpc Ping (PingRequest) returns (PingResponse); // 1. Unary
  rpc StreamLogs (LogQuery) returns (stream LogMessage); // 2. Server Streaming
  rpc UploadTelemetry (stream SensorData) returns (UploadSummary); // 3. Client Streaming
  rpc ChatChannel (stream ChatMsg) returns (stream ChatMsg); // 4. Bidirectional Streaming
}`,
          keyTakeaways: [
            "gRPC supports Unary, Server Streaming, Client Streaming, and Bidirectional streaming.",
            "Built natively on HTTP/2 multiplexed streams.",
            "CancellationTokens propagate across streams for immediate termination."
          ],
          proTip: "Always monitor 'ServerCallContext.CancellationToken.IsCancellationRequested' inside long-running streaming RPC loops to terminate database reads when clients disconnect."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: gRPC Interceptors Pipeline",
          subtitle: "Cross-Cutting Logging, Metrics, Authentication, and Exception Handling",
          content: "Interceptors are the gRPC equivalent of ASP.NET Core middleware. They allow intercepting incoming and outgoing RPC calls on both client and server.\n\nInterceptor Lifecycle:\n- Inherit from 'Interceptor'.\n- Override 'UnaryServerHandler', 'ServerStreamingServerHandler', etc.\n- Inspect metadata headers, validate tokens, start distributed tracing activities, and catch exceptions.",
          codeSnippet: `// Server-Side Logging Interceptor
public class LoggingInterceptor : Interceptor
{
    private readonly ILogger<LoggingInterceptor> _logger;
    public LoggingInterceptor(ILogger<LoggingInterceptor> logger) => _logger = logger;

    public override async Task<TResponse> UnaryServerHandler<TRequest, TResponse>(
        TRequest request, 
        ServerCallContext context, 
        UnaryServerMethod<TRequest, TResponse> continuation)
    {
        _logger.LogInformation("gRPC Method {Method} started", context.Method);
        try
        {
            return await continuation(request, context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "gRPC Method {Method} failed", context.Method);
            throw new RpcException(new Status(StatusCode.Internal, "Internal RPC failure"));
        }
    }
}`,
          keyTakeaways: [
            "Interceptors provide cross-cutting interception for all gRPC invocations.",
            "Can intercept Unary, Client Streaming, Server Streaming, and Bidirectional calls.",
            "Registered via 'builder.Services.AddGrpc(o => o.Interceptors.Add<LoggingInterceptor>())'."
          ],
          proTip: "Use gRPC interceptors to translate internal C# exceptions into standard 'RpcException' with appropriate gRPC StatusCodes (e.g. StatusCode.NotFound, StatusCode.Unauthenticated)."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: gRPC-JSON Transcoding (Dual Protocol REST/gRPC)",
          subtitle: "Exposing RESTful JSON APIs and Swagger directly from gRPC Services",
          content: "Maintaining separate REST controllers and gRPC services creates duplicated code. gRPC-JSON Transcoding automatically generates RESTful JSON endpoints from your gRPC service.\n\nTranscoding Mechanics:\n- Add 'google.api.http' annotations to your '.proto' file.\n- In Program.cs, call 'builder.Services.AddGrpc().AddJsonTranscoding()'.\n- ASP.NET Core automatically parses JSON requests, invokes the gRPC service, and returns JSON responses!",
          codeSnippet: `// Protobuf with HTTP Annotations:
// import "google/api/annotations.proto";
// 
// service Greeter {
//   rpc SayHello (HelloRequest) returns (HelloReply) {
//     option (google.api.http) = {
//       get: "/v1/greeter/{name}"
//     };
//   }
// }

// In Program.cs:
builder.Services.AddGrpc().AddJsonTranscoding();
app.MapGrpcService<GreeterService>();
// Now accessible via BOTH binary gRPC on port 5001 AND GET /v1/greeter/Alice via HTTP/JSON!`,
          keyTakeaways: [
            "gRPC-JSON Transcoding generates RESTful JSON APIs directly from gRPC services.",
            "Single codebase supports internal microservice gRPC and public external REST clients.",
            "Integrates seamlessly with Swagger/OpenAPI spec generation."
          ],
          proTip: "Use gRPC-JSON Transcoding to build high-performance microservices that are instantly accessible to legacy web browsers and third-party REST consumers with zero code duplication."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: gRPC-Web for Browser Clients",
          subtitle: "Bridging the Gap Between Browser HTTP/1.1 and Backend HTTP/2 gRPC",
          content: "Web browsers cannot initiate raw HTTP/2 gRPC calls because JavaScript browser APIs cannot control HTTP/2 framing and trailers.\n\ngRPC-Web Solution:\n- A lightweight translation protocol that packages gRPC over standard browser HTTP/1.1 or HTTP/2.\n- Enabled in ASP.NET Core via 'app.UseGrpcWeb()' and '.EnableGrpcWeb()'.\n- Allows React/Vue/Angular frontend apps to consume gRPC services directly using generated TypeScript clients.",
          codeSnippet: `// Enabling gRPC-Web in ASP.NET Core
var app = builder.Build();

app.UseRouting();
app.UseGrpcWeb(new GrpcWebOptions { DefaultEnabled = true });
app.UseCors();

app.MapGrpcService<OrderService>().EnableGrpcWeb().RequireCors("AllowFrontend");`,
          keyTakeaways: [
            "gRPC-Web allows browser Single Page Applications to call backend gRPC services.",
            "Translates browser HTTP requests into gRPC binary payloads.",
            "Enabled with 2 lines of configuration in ASP.NET Core via UseGrpcWeb."
          ],
          proTip: "Always configure a CORS policy supporting custom gRPC headers ('x-grpc-web', 'x-user-agent', 'grpc-status', 'grpc-message') when exposing gRPC-Web to browser frontends."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary underlying network transport protocol used by gRPC that provides multiplexing over a single TCP connection?", options: ["HTTP/2", "HTTP/1.0", "FTP", "SMTP"], correctAnswer: 0 },
          { id: "q2", question: "In Protocol Buffers (.proto files), what represents the binary key written over the wire for fields?", options: ["Field tag numbers (e.g. = 1;)", "The field name string", "The data type", "The line number"], correctAnswer: 0 },
          { id: "q3", question: "What are the four communication RPC patterns supported by gRPC?", options: ["Unary, Server Streaming, Client Streaming, and Bidirectional Streaming", "GET, POST, PUT, DELETE", "Push, Pull, Fetch, Store", "Sync, Async, Fast, Slow"], correctAnswer: 0 },
          { id: "q4", question: "What is the gRPC equivalent of ASP.NET Core middleware used for cross-cutting authentication, logging, and error handling?", options: ["Interceptors", "Action Filters", "Model Binders", "Formatters"], correctAnswer: 0 },
          { id: "q5", question: "What feature in .NET 8 allows exposing standard RESTful JSON HTTP endpoints directly from a gRPC service implementation without writing controllers?", options: ["gRPC-JSON Transcoding", "SignalR Hub", "WCF Gateway", "Swagger UI"], correctAnswer: 0 },
          { id: "q6", question: "Why cannot standard web browser JavaScript make direct HTTP/2 gRPC calls without gRPC-Web?", options: ["Browser JavaScript APIs do not expose low-level control over HTTP/2 framing, trailers, and stream control", "Browsers only support HTML", "JavaScript is not typed", "Chrome bans gRPC"], correctAnswer: 0 },
          { id: "q7", question: "What exception type should be thrown in a C# gRPC service to communicate error status codes (like NotFound or Unauthenticated) back to the client?", options: ["RpcException (with StatusCode)", "NullReferenceException", "HttpRequestException", "BadImageFormatException"], correctAnswer: 0 },
          { id: "q8", question: "What tool automatically compiles .proto files into strongly-typed C# base classes during dotnet build?", options: ["Grpc.Tools", "Roslyn Analyzer", "Nuget Package Manager", "MSBuild Clean"], correctAnswer: 0 },
          { id: "q9", question: "Why should you never alter the tag number of an existing field in a production .proto file?", options: ["Tag numbers identify fields in binary serialization; changing a tag number corrupts data and breaks all existing clients", "It crashes the C# IDE", "It deletes the database", "Protobuf files are read-only"], correctAnswer: 0 },
          { id: "q10", question: "What context object is passed to every server-side gRPC method providing access to cancellation tokens, response headers, and caller metadata?", options: ["ServerCallContext", "HttpContext", "RequestContext", "RpcContext"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "4. Resilience, Health Checks, Background Workers & Observability",
      detail: "Master cloud-native resilience and telemetry: Health Checks architecture (AddHealthChecks, IHealthCheck, HealthCheckUI, Kubernetes Liveness & Readiness probes), Fault Tolerance & Resilience with Microsoft.Extensions.Http.Resilience / Polly (Exponential Backoff Retries, Circuit Breaker pattern, Timeout, Rate Limiter), Long-running Background Workers (IHostedService, BackgroundService, high-throughput bounded System.Threading.Channels), and Distributed Tracing & Metrics with OpenTelemetry (ActivitySource, Prometheus, Jaeger).",
      tags: ["Resilience", "Polly", "Circuit Breaker", "Health Checks", "Kubernetes Probes", "BackgroundService", "Channels", "OpenTelemetry", "Prometheus"],
      key: ["Polly & Microsoft.Extensions.Http.Resilience", "Kubernetes Liveness vs Readiness Probes", "BackgroundService with Bounded Channels", "OpenTelemetry Distributed Tracing"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Resilient Microservice Gateway with Polly Circuit Breakers & OpenTelemetry Tracing",
          "Operating an order fulfillment gateway calling third-party payment and shipping APIs: When the shipping provider suffers an outage, outgoing HTTP requests hang for 60 seconds, exhausting container thread pools and causing cascading system failure. Implementing Polly Circuit Breakers ('AddStandardResilienceHandler') trips the circuit after 5 consecutive failures, failing fast in 0.1ms and falling back to cached shipping estimates. OpenTelemetry activity tracing tracks request spans across downstream services in Jaeger.",
          "Analogy: Resilience patterns are like home electrical breakers: A Retry Policy is attempting to flip a light switch again if it flickered. A Circuit Breaker is the fuse box tripping off when a power surge occurs to prevent your entire house (server cluster) from burning down. A Health Check is the smoke detector chirping periodically to verify all safety systems are fully operational.",
          "// 1. Modern .NET 8 Standard Resilience Handler (Polly V8) in Program.cs\nbuilder.Services.AddHttpClient<IShippingClient, ShippingClient>(client =>\n{\n    client.BaseAddress = new Uri(\"https://api.shipping-partner.com\");\n})\n.AddStandardResilienceHandler(options =>\n{\n    // Exponential Backoff Retry:\n    options.Retry.MaxRetryAttempts = 3;\n    options.Retry.BackoffType = DelayBackoffType.Exponential;\n    options.Retry.UseJitter = true; // Prevent retry thundering herd!\n\n    // Circuit Breaker:\n    options.CircuitBreaker.SamplingDuration = TimeSpan.FromSeconds(30);\n    options.CircuitBreaker.FailureRatio = 0.5; // Trip if >50% fail\n    options.CircuitBreaker.BreakDuration = TimeSpan.FromSeconds(15);\n\n    // Timeout:\n    options.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(10);\n});\n\n// 2. High-Throughput Queue Processing Background Worker with Channels\npublic class OrderFulfillmentWorker : BackgroundService\n{\n    private readonly ChannelReader<OrderFulfillmentTask> _channel;\n    private readonly IServiceScopeFactory _scopeFactory;\n    private readonly ILogger<OrderFulfillmentWorker> _logger;\n\n    public OrderFulfillmentWorker(\n        ChannelReader<OrderFulfillmentTask> channel, \n        IServiceScopeFactory scopeFactory, \n        ILogger<OrderFulfillmentWorker> logger)\n    {\n        _channel = channel;\n        _scopeFactory = scopeFactory;\n        _logger = logger;\n    }\n\n    protected override async Task ExecuteAsync(CancellationToken ct)\n    {\n        await foreach (var task in _channel.ReadAllAsync(ct))\n        {\n            using var scope = _scopeFactory.CreateScope();\n            var processor = scope.ServiceProvider.GetRequiredService<IOrderProcessor>();\n            await processor.ProcessAsync(task, ct);\n        }\n    }\n}",
          "Pro tip: Always enable 'UseJitter = true' on exponential backoff retries. Jitter adds randomized milliseconds to retry intervals, preventing thousands of retrying clients from hitting the recovering dependency at the exact same millisecond!"),
        DC("Resilient HTTP Requests with Polly in .NET 8 — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/core/resilience/http-resilience", "Microsoft Learn"),
        YT("Polly V8 & Resilience in .NET 8 — Nick Chapsas", "https://www.youtube.com/watch?v=F_Yv2nLp1pM", "Nick Chapsas"),
        RD("Kubernetes Health Probes & OpenTelemetry in .NET — Microsoft Docs", "https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/health-checks", "Microsoft Docs")
      ],
      prac: [
        EX("Configure Microsoft.Extensions.Http.Resilience with Circuit Breakers", "https://learn.microsoft.com/en-us/dotnet/core/resilience/http-resilience", "Microsoft Learn", "Resilience Practice"),
        CH("Build Kubernetes Liveness & Readiness Probes with HealthCheckUI", "https://github.com/Xabaril/AspNetCore.Diagnostics.HealthChecks", "GitHub", "Health Check Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("Cloud-Native Microservice Architecture with .NET — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Kubernetes Liveness vs Readiness Probes",
          subtitle: "IHealthCheck, HealthStatus, and Container Lifecycle Orchestration",
          content: "In cloud environments (Kubernetes, Azure Container Apps), container orchestrators rely on Health Checks to manage pod lifecycles.\n\nProbe Distinctions:\n1. Liveness Probe ('/health/live'): Is the application process running and responsive? If this fails (e.g. process deadlock), Kubernetes KILLS and restarts the container immediately.\n2. Readiness Probe ('/health/ready'): Is the application ready to receive traffic (e.g. connected to SQL, Redis, RabbitMQ)? If this fails, Kubernetes removes the pod from load balancer routing until it recovers.",
          codeSnippet: `// Health Checks Configuration in Program.cs
builder.Services.AddHealthChecks()
    .AddCheck("self", () => HealthCheckResult.Healthy(), tags: new[] { "live" })
    .AddSqlServer(builder.Configuration.GetConnectionString("Sql")!, tags: new[] { "ready" })
    .AddRedis(builder.Configuration.GetConnectionString("Redis")!, tags: new[] { "ready" });

var app = builder.Build();

// Liveness Endpoint (Fails only if process deadlocked):
app.MapHealthChecks("/health/live", new HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("live")
});

// Readiness Endpoint (Fails if SQL or Redis is down):
app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("ready"),
    ResponseWriter = UIResponseWriter.WriteHealthCheckUIResponse
});`,
          keyTakeaways: [
            "Liveness probes verify process health; failure triggers container restart.",
            "Readiness probes verify external dependencies (SQL/Redis); failure stops traffic routing.",
            "Tagging isolates liveness checks from dependency readiness checks."
          ],
          proTip: "Never include external database or third-party API checks in your Liveness probe! If your database goes down temporarily, a Liveness probe failure will cause Kubernetes to restart all your web pods in an infinite crash loop."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Polly V8 & Microsoft.Extensions.Http.Resilience",
          subtitle: "Standard Resilience Pipelines, Circuit Breakers, and Exponential Backoff",
          content: ".NET 8 introduced 'Microsoft.Extensions.Http.Resilience', built on the completely rewritten, zero-allocation Polly V8 engine.\n\nThe 5 Core Resilience Strategies:\n1. Rate Limiter: Rejects calls if outgoing concurrency limit is exceeded.\n2. Total Request Timeout: Bounds maximum time for the entire operation (including all retries).\n3. Retry: Retries transient errors (503, 504, 408) with Exponential Backoff and Jitter.\n4. Circuit Breaker: Temporarily halts outgoing requests when failure rate exceeds threshold.\n5. Attempt Timeout: Bounds duration of an individual HTTP attempt.",
          codeSnippet: `// 1-Line Standard Resilience Pipeline in .NET 8
builder.Services.AddHttpClient<IPaymentService, PaymentService>()
    .AddStandardResilienceHandler(); // Automatically configures Retries, Circuit Breaker, & Timeouts!`,
          keyTakeaways: [
            "AddStandardResilienceHandler wires industry-standard resilience policies in 1 line.",
            "Polly V8 is zero-allocation and natively integrated with HttpClientFactory.",
            "Combines retry, circuit breaker, rate limiter, and multi-tier timeouts."
          ],
          proTip: "Always use 'AddStandardResilienceHandler()' on all external HttpClient registrations to protect your microservices from third-party network degradation."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Background Workers & High-Performance Channels",
          subtitle: "IHostedService, BackgroundService, and System.Threading.Channels",
          content: "Offloading long-running CPU or I/O work (sending emails, processing video, generating PDFs) from HTTP request threads is essential for low API latency.\n\nArchitecture:\n- 'Channel<T>' (System.Threading.Channels): High-performance, thread-safe, zero-allocation in-memory producer-consumer queue.\n- Controller acts as Producer: Writes message to 'ChannelWriter<T>'.\n- 'BackgroundService' acts as Consumer: Reads stream from 'ChannelReader<T>' via 'await foreach'.",
          codeSnippet: `// 1. Register Bounded Channel in DI:
builder.Services.AddSingleton(Channel.CreateBounded<EmailMessage>(new BoundedChannelOptions(1000)
{
    FullMode = BoundedChannelFullMode.Wait
}));
builder.Services.AddSingleton(svc => svc.GetRequiredService<Channel<EmailMessage>>().Reader);
builder.Services.AddSingleton(svc => svc.GetRequiredService<Channel<EmailMessage>>().Writer);
builder.Services.AddHostedService<EmailBackgroundWorker>();

// 2. Controller writes to Channel in 0.1ms:
app.MapPost("/send-email", async (EmailMessage msg, ChannelWriter<EmailMessage> writer) =>
{
    await writer.WriteAsync(msg);
    return TypedResults.Accepted(); // 202 Accepted!
});`,
          keyTakeaways: [
            "BackgroundService executes asynchronous background loops alongside ASP.NET Core.",
            "Channels provide thread-safe, high-throughput producer-consumer queuing.",
            "Enables instant 202 Accepted HTTP responses by offloading heavy work."
          ],
          proTip: "Always use 'Channel.CreateBounded<T>(capacity)' instead of unbounded channels to prevent memory exhaustion if the background worker falls behind the producer rate."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Distributed Tracing with OpenTelemetry",
          subtitle: "W3C TraceContext, ActivitySource, Spans, and Jaeger/Otel Collector",
          content: "In distributed microservices, a single user transaction travels across 10+ distinct services. OpenTelemetry provides unified observability across traces, metrics, and logs.\n\nTracing Mechanics:\n1. W3C TraceContext: Injects 'traceparent' header into outgoing HTTP requests.\n2. Spans & ActivitySource: Create custom spans in C# to record operation durations and tags.\n3. OpenTelemetry Collector: Exports traces to Jaeger, Zipkin, Dynatrace, or Azure App Insights.",
          codeSnippet: `// 1. OpenTelemetry Setup in Program.cs
builder.Services.AddOpenTelemetry()
    .WithTracing(tracing => tracing
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddEntityFrameworkCoreInstrumentation()
        .AddOtlpExporter(opt => opt.Endpoint = new Uri("http://otel-collector:4317")));

// 2. Creating Custom Tracing Spans in Code:
private static readonly ActivitySource AppActivity = new("Enterprise.Payments");

public async Task ExecutePayment(Order order)
{
    using var activity = AppActivity.StartActivity("ProcessPaymentSpan");
    activity?.SetTag("order.id", order.Id);
    activity?.SetTag("payment.amount", order.Amount);

    await _paymentGateway.ChargeAsync(order);
}`,
          keyTakeaways: [
            "OpenTelemetry standardizes distributed tracing across all languages and platforms.",
            "Automatically traces ASP.NET Core requests, HttpClient calls, and EF Core queries.",
            "Custom spans are created using .NET's native System.Diagnostics.ActivitySource."
          ],
          proTip: "Use 'Activity.Current?.AddEvent(new ActivityEvent(\"PaymentAuthorized\"))' to record point-in-time domain events directly inside distributed trace spans."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Metrics & Prometheus Scraping",
          subtitle: "System.Diagnostics.Metrics, Counter<T>, Histograms, and Grafana Dashboards",
          content: "Metrics provide aggregated numerical measurements over time (requests per second, database query latencies, active memory usage).\n\nMetrics Architecture in .NET:\n- Use native 'System.Diagnostics.Metrics.Meter' to define Counters, Histograms, and UpDownCounters.\n- Expose a '/metrics' endpoint using Prometheus exporter for scraping by Prometheus and visualization in Grafana.",
          codeSnippet: `// Defining Custom Business Metrics in C#
public class BusinessMetrics
{
    private readonly Counter<int> _ordersPlacedCounter;
    private readonly Histogram<double> _orderProcessingTime;

    public BusinessMetrics(IMeterFactory meterFactory)
    {
        var meter = meterFactory.Create("Enterprise.Orders");
        _ordersPlacedCounter = meter.CreateCounter<int>("orders_placed_total", "orders", "Total orders placed");
        _orderProcessingTime = meter.CreateHistogram<double>("order_duration_ms", "ms", "Order latency");
    }

    public void RecordOrder(double durationMs)
    {
        _ordersPlacedCounter.Add(1);
        _orderProcessingTime.Record(durationMs);
    }
}`,
          keyTakeaways: [
            "Metrics track aggregated numerical data (rates, percentiles, gauges).",
            "Built on native System.Diagnostics.Metrics in .NET.",
            "Exposed via /metrics endpoint for Prometheus scraping and Grafana dashboards."
          ],
          proTip: "Avoid high-cardinality tags (like User IDs or Order IDs) in metric tags, as each unique combination creates a new time-series metric in Prometheus, exhausting memory."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary difference between a Kubernetes Liveness probe and a Readiness probe?", options: ["Liveness verifies if the process is responsive (failure restarts the pod), while Readiness verifies if the pod is ready to accept traffic (failure removes pod from load balancing)", "Liveness is for databases, Readiness is for RAM", "They are identical", "Liveness is only for Windows"], correctAnswer: 0 },
          { id: "q2", question: "Why should external database or third-party API dependencies NEVER be included in a Kubernetes Liveness probe?", options: ["If the database goes down temporarily, all web pods will fail their liveness checks and Kubernetes will crash-loop restart all containers simultaneously", "Liveness probes cannot use HTTP", "It corrupts the SSL certificate", "C# forbids database checks"], correctAnswer: 0 },
          { id: "q3", question: "What single extension method in .NET 8 configures standard exponential retries, circuit breakers, and timeouts on an HttpClient via Polly V8?", options: [".AddStandardResilienceHandler()", ".EnablePolly()", ".AddFaultTolerance()", ".UseRetryPolicy()"], correctAnswer: 0 },
          { id: "q4", question: "Why is 'UseJitter = true' essential when configuring exponential backoff retry policies in high-traffic microservices?", options: ["It adds randomized millisecond variations to retry intervals, preventing thousands of retrying clients from hitting the recovering backend at the exact same millisecond", "It compresses the HTTP payload", "It encrypts the TCP connection", "It reduces CPU temperature"], correctAnswer: 0 },
          { id: "q5", question: "What high-performance, thread-safe in-memory queue primitive in .NET is ideal for background producer-consumer processing?", options: ["System.Threading.Channels.Channel<T>", "ArrayList", "Stack<T>", "Hashtable"], correctAnswer: 0 },
          { id: "q6", question: "What HTTP status code is returned on POST endpoints when work is accepted and queued into a Channel for background processing?", options: ["202 Accepted", "200 OK", "201 Created", "204 No Content"], correctAnswer: 0 },
          { id: "q7", question: "What standard protocol and header is used by OpenTelemetry to propagate distributed trace IDs across HTTP microservice boundaries?", options: ["W3C TraceContext ('traceparent' header)", "X-Forwarded-For", "Authorization: Bearer", "ETag"], correctAnswer: 0 },
          { id: "q8", question: "What native .NET class is used to create and start custom distributed tracing spans for OpenTelemetry?", options: ["System.Diagnostics.ActivitySource", "Thread", "Process", "TaskCompletionSource"], correctAnswer: 0 },
          { id: "q9", question: "Why must you avoid attaching high-cardinality tags (like User IDs or GUIDs) to Prometheus metrics?", options: ["Each unique tag value creates a separate time-series in Prometheus memory, rapidly exhausting storage and crashing the metrics server", "Prometheus only accepts numbers", "It is illegal in C#", "It breaks HTTP/2"], correctAnswer: 0 },
          { id: "q10", question: "What base class should you inherit from to create a long-running background worker in ASP.NET Core?", options: ["BackgroundService (or implement IHostedService)", "ControllerBase", "Hub", "DbContext"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
