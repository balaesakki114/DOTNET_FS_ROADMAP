import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./aspnetHelpers";

export const ASPNET_PHASE_1: Phase = {
  label: "Phase 1 — Architecture, Hosting, Middleware & Minimal APIs",
  subs: [
    {
      title: "1. ASP.NET Core Architecture, Kestrel & Middleware Pipeline",
      detail: "Master the ASP.NET Core hosting architecture and HTTP request pipeline: Kestrel web server internals (HTTP/1.1, HTTP/2, HTTP/3, SocketsHttpHandler, reverse proxies with YARP/NGINX/IIS), the bidirectional Middleware execution pipeline, ordering rules (UseExceptionHandler, UseHsts, UseHttpsRedirection, UseRouting, UseCors, UseAuthentication, UseAuthorization, UseEndpoints), branching with Map/MapWhen, terminal short-circuiting with Run, and writing custom class-based vs factory-based (IMiddleware) middleware.",
      tags: ["Kestrel", "Middleware", "Pipeline", "Hosting", "Reverse Proxy", "HTTP/3", "IMiddleware", "Program.cs"],
      key: ["Kestrel Web Server", "Middleware Execution Order", "IMiddleware vs Inline", "Pipeline Branching & Short-Circuiting"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Multi-Tenant Request Context & Correlation ID Middleware",
          "Building a high-throughput enterprise SaaS gateway handling 50,000 req/sec across 1,200 enterprise tenants. Incoming requests contain custom headers ('X-Correlation-ID', 'X-Tenant-Slug'). A custom middleware intercepts every raw HTTP request before routing, extracts tenant credentials, binds an ambient 'TenantContext' to HttpContext.Items, generates distributed W3C TraceContext trace IDs, and instruments request latency logs before streaming the response back to the client.",
          "Analogy: The ASP.NET Core Middleware Pipeline is like a high-security airport terminal security checkpoint. Passengers (HTTP Requests) pass through a sequence of checkpoint gates: Ticket Scanner (Routing), Metal Detector (Authentication), Customs & Border Guard (Authorization), and Baggage Inspection (Model Validation). Once processed at the boarding gate (Endpoint Action), the return flow walks backwards through duty-free (Response Logging, GZip Compression, Security Headers) before boarding the plane.",
          "// 1. Production Correlation ID & Latency Logging Middleware\npublic class CorrelationIdMiddleware\n{\n    private readonly RequestDelegate _next;\n    public const string CorrelationHeader = \"X-Correlation-Id\";\n\n    public CorrelationIdMiddleware(RequestDelegate next) => _next = next;\n\n    public async Task InvokeAsync(HttpContext context, ILogger<CorrelationIdMiddleware> logger)\n    {\n        var correlationId = context.Request.Headers[CorrelationHeader].FirstOrDefault() \n            ?? Guid.NewGuid().ToString(\"N\");\n\n        context.Items[\"CorrelationId\"] = correlationId;\n        context.Response.Headers[CorrelationHeader] = correlationId;\n\n        var sw = System.Diagnostics.Stopwatch.StartNew();\n        using (logger.BeginScope(new Dictionary<string, object> { [\"CorrelationId\"] = correlationId }))\n        {\n            logger.LogInformation(\"HTTP {Method} {Path} started\", context.Request.Method, context.Request.Path);\n            try\n            {\n                await _next(context); // Advance downstream in pipeline\n            }\n            finally\n            {\n                sw.Stop();\n                logger.LogInformation(\"HTTP {Method} {Path} responded {StatusCode} in {ElapsedMs}ms\",\n                    context.Request.Method, context.Request.Path, context.Response.StatusCode, sw.ElapsedMilliseconds);\n            }\n        }\n    }\n}\n\n// 2. Extension Method for Clean Fluent Pipeline Registration\npublic static class MiddlewareExtensions\n{\n    public static IApplicationBuilder UseCorrelationId(this IApplicationBuilder app)\n        => app.UseMiddleware<CorrelationIdMiddleware>();\n}",
          "Pro tip: Always place exception handling middleware ('UseExceptionHandler' or custom error middleware) at the absolute top of the pipeline so it wraps all downstream middleware and catches unhandled exceptions thrown anywhere during request processing."),
        DC("ASP.NET Core Middleware Overview — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/fundamentals/middleware/", "Microsoft Learn"),
        YT("ASP.NET Core Middleware Pipeline Deep Dive — Nick Chapsas", "https://www.youtube.com/watch?v=gcS04S_m8_4", "Nick Chapsas"),
        CR("Enterprise Web Architecture with .NET 8 — Microsoft Docs", "https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/", "Microsoft Docs")
      ],
      prac: [
        EX("Build a Custom Rate Limiting & Latency Middleware", "https://learn.microsoft.com/en-us/aspnet/core/fundamentals/middleware/write", "Microsoft Learn", "Middleware Practice"),
        CH("Build a Multi-Tenant Route Branching Pipeline using MapWhen", "https://github.com/dotnet/aspnetcore", "GitHub", "Architecture Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("Build Web APIs with ASP.NET Core — freeCodeCamp", "https://www.freecodecamp.org/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Kestrel Web Server & Hosting Architecture",
          subtitle: "Cross-Platform Event Loop, Libuv, SocketsHttpHandler & Reverse Proxies",
          content: "ASP.NET Core applications run on Kestrel, an open-source, event-driven, asynchronous I/O cross-platform web server.\n\nKestrel Architectural Highlights:\n1. Direct Socket Engine: Built on modern .NET Sockets and System.IO.Pipelines for zero-copy memory parsing.\n2. Protocol Support: Native HTTP/1.1, HTTP/2 (multiplexing over a single TCP connection), and HTTP/3 (QUIC over UDP for zero head-of-line blocking and 0-RTT handshakes).\n3. Reverse Proxy Pairing: In production environments, Kestrel typically sits behind a reverse proxy (NGINX, YARP, Azure App Service, AWS ALB, Cloudflare, or IIS). The reverse proxy handles edge SSL termination, public IP filtering, and static content compression, while forwarding requests to Kestrel via HTTP or Unix domain sockets using 'ForwardedHeadersMiddleware'.",
          codeSnippet: `// Program.cs - High Performance Kestrel Server Configuration in .NET 8/9
var builder = WebApplication.CreateBuilder(args);

builder.WebHost.ConfigureKestrel(options =>
{
    // Configure HTTP/2 and HTTP/3 QUIC endpoints
    options.ListenAnyIP(5001, listenOptions =>
    {
        listenOptions.Protocols = Microsoft.AspNetCore.Server.Kestrel.Core.HttpProtocols.Http1AndHttp2AndHttp3;
        listenOptions.UseHttps(); // Requires TLS 1.3 for HTTP/3 QUIC
    });
    options.Limits.MaxRequestBodySize = 10 * 1024 * 1024; // 10 MB Max payload
    options.Limits.KeepAliveTimeout = TimeSpan.FromMinutes(2);
});

var app = builder.Build();
app.Run();`,
          keyTakeaways: [
            "Kestrel is an asynchronous, event-driven, zero-copy web server optimized for cloud workloads.",
            "Supports HTTP/1.1, HTTP/2 multiplexing, and HTTP/3 QUIC (UDP).",
            "Must use ForwardedHeadersMiddleware when hosted behind reverse proxies (YARP/NGINX/ALB)."
          ],
          proTip: "When running behind NGINX or AWS ALB, always enable 'app.UseForwardedHeaders()' with KnownNetworks to correctly populate 'HttpContext.Connection.RemoteIpAddress' and scheme."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Bidirectional Middleware Pipeline",
          subtitle: "Delegates, RequestDelegate Chains, and Russian Doll Execution",
          content: "The ASP.NET Core request pipeline consists of a sequence of RequestDelegate delegates called in order.\n\nBidirectional Execution Mechanics:\n1. Incoming Phase: Request enters the first middleware (e.g. Exception Handler). It performs pre-processing, then invokes 'await _next(context)'.\n2. Downstream Propagation: Each middleware sequentially passes execution to the next downstream component until reaching the endpoint action delegate.\n3. Outgoing Phase: The endpoint returns a response. Execution unwinds backwards up the call stack, allowing each middleware to inspect the response status code, attach response headers, or perform cleanup.\n4. Short-Circuiting: If a middleware does NOT call '_next(context)', execution stops immediately and unwinds back up without executing downstream endpoints (e.g. Authentication failure or Cache hit).",
          codeSnippet: `// Anatomy of a Middleware Delegate Chain:
// Request:  [Exception] -> [Routing] -> [AuthN] -> [AuthZ] -> [Endpoint Handler]
// Response: [Exception] <- [Routing] <- [AuthN] <- [AuthZ] <- [Endpoint Handler]

app.Use(async (context, next) =>
{
    // 1. INCOMING PRE-PROCESSING:
    Console.WriteLine($"Incoming request: {context.Request.Path}");

    // 2. PASS TO NEXT COMPONENT:
    await next(context);

    // 3. OUTGOING POST-PROCESSING:
    Console.WriteLine($"Outgoing response: {context.Response.StatusCode}");
});`,
          keyTakeaways: [
            "Middleware executes in a bidirectional 'Russian Doll' wrapping pattern.",
            "Calling 'await next(context)' passes control downstream; omitting it short-circuits the pipeline.",
            "Outgoing processing occurs after 'await next(context)' completes."
          ],
          proTip: "Never call 'context.Response.WriteAsync()' after calling 'await next(context)' if the downstream component has already started sending response headers, or it will throw an 'InvalidOperationException: Response headers already sent'."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Strict Middleware Ordering & Program.cs Setup",
          subtitle: "The Canonical Pipeline Sequence That Prevents Security Vulnerabilities",
          content: "Middleware execution ORDER is strictly deterministic. Registering middleware in the wrong sequence introduces critical bugs or security bypasses.\n\nThe Canonical ASP.NET Core Order:\n1. 'UseExceptionHandler' / 'UseDeveloperExceptionPage' (Catches all downstream exceptions)\n2. 'UseForwardedHeaders' (Translates proxy headers like X-Forwarded-For)\n3. 'UseHsts' & 'UseHttpsRedirection' (Enforces TLS)\n4. 'UseStaticFiles' (Serves static assets without hitting routing engine)\n5. 'UseRouting' (Matches HTTP request to an endpoint)\n6. 'UseCors' (Must be placed AFTER UseRouting and BEFORE UseAuthentication)\n7. 'UseAuthentication' (Validates JWT / Cookies and populates ClaimsPrincipal)\n8. 'UseAuthorization' (Evaluates roles and policies)\n9. 'UseRateLimiter' & 'UseOutputCache' (Protects endpoints)\n10. 'MapControllers()' / 'MapGet()' (Executes endpoint logic)",
          codeSnippet: `// Program.cs - Canonical Enterprise Pipeline Setup in .NET 8
var builder = WebApplication.CreateBuilder(args);

// Register Services in DI:
builder.Services.AddControllers();
builder.Services.AddAuthentication().AddJwtBearer();
builder.Services.AddAuthorization();
builder.Services.AddCors();

var app = builder.Build();

// Configure Middleware Pipeline in STRICT sequence:
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
}
else
{
    app.UseExceptionHandler("/error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseRouting(); // 1. Determine Endpoint

app.UseCors("AllowFrontend"); // 2. CORS evaluated after routing
app.UseAuthentication();     // 3. Authenticate user identity
app.UseAuthorization();      // 4. Authorize permissions

app.MapControllers(); // 5. Execute Action
app.Run();`,
          keyTakeaways: [
            "UseExceptionHandler must be registered first to catch all downstream failures.",
            "UseCors must sit between UseRouting and UseAuthentication.",
            "UseAuthentication must precede UseAuthorization so claims are populated before policy checks."
          ],
          proTip: "If you place 'UseCors' before 'UseRouting', route-specific CORS policies configured via attributes ('[EnableCors(\"...\")]') will fail to match because routing has not executed yet!"
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Class-Based vs IMiddleware (Factory) Middleware",
          subtitle: "Conventional Scoped Lifecycles vs Factory-Activated Dependency Injection",
          content: "ASP.NET Core supports two patterns for authoring custom middleware classes:\n\n1. Conventional Middleware (Singleton Lifetime):\n- Initialized once at application startup. Its constructor only receives Singleton dependencies.\n- Scoped dependencies (like EF Core 'DbContext') MUST be injected into the 'InvokeAsync(HttpContext context, MyDbContext db)' method parameters.\n\n2. Factory-Based Middleware ('IMiddleware'):\n- Implements 'IMiddleware'. Can be registered in DI as Scoped or Transient.\n- Constructor injection supports Scoped services directly. Must be registered in DI using 'builder.Services.AddTransient<MyMiddleware>()' and wired with 'app.UseMiddleware<MyMiddleware>()'.",
          codeSnippet: `// 1. Factory-Based IMiddleware (Supports Scoped Constructor Injection)
public class AuditLoggingMiddleware : IMiddleware
{
    private readonly IAuditRepository _auditRepo; // Injected Scoped Service!

    public AuditLoggingMiddleware(IAuditRepository auditRepo)
    {
        _auditRepo = auditRepo;
    }

    public async Task InvokeAsync(HttpContext context, RequestDelegate next)
    {
        await _auditRepo.LogAccessAsync(context.Request.Path, context.User.Identity?.Name);
        await next(context);
    }
}

// In Program.cs:
builder.Services.AddScoped<AuditLoggingMiddleware>();
app.UseMiddleware<AuditLoggingMiddleware>();`,
          keyTakeaways: [
            "Conventional middleware is a Singleton; scoped dependencies must be injected in 'InvokeAsync'.",
            "IMiddleware is resolved per-request via the DI container ('IMiddlewareFactory').",
            "IMiddleware prevents accidental captive dependencies by respecting configured service lifetimes."
          ],
          proTip: "Prefer conventional middleware for high-performance low-allocation plumbing, and use IMiddleware when you need clean constructor injection with Scoped services."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Pipeline Branching with Map and MapWhen",
          subtitle: "Branching Request Trees, Health Check Isolation, and Webhooks",
          content: "You can split the middleware pipeline into branching sub-pipelines based on request path or custom predicates.\n\nBranching Operators:\n1. 'app.Map(\"/api/v1\", subApp => ...)' : Matches path prefixes and branches execution. If the path matches, the branch does not re-join the main pipeline by default.\n2. 'app.MapWhen(context => predicate, subApp => ...)' : Evaluates any condition on HttpContext (e.g. header value, query param, or HTTP method).\n3. 'app.UseWhen(context => predicate, subApp => ...)' : Conditionally executes a middleware branch and RE-JOINS the main pipeline downstream!",
          codeSnippet: `// Branching Pipeline Example in Program.cs
var app = builder.Build();

// Branch for Health Check Probes (Skip Auth, CORS, and Heavy Middleware)
app.Map("/health", healthApp =>
{
    healthApp.Use((context, next) =>
    {
        context.Response.ContentType = "application/json";
        return context.Response.WriteAsync("{\"status\":\"healthy\",\"uptime\":\"ok\"}");
    });
});

// Conditionally branch for Webhooks (Require Special HMAC Signature Validation)
app.UseWhen(ctx => ctx.Request.Path.StartsWithSegments("/webhooks"), webhookApp =>
{
    webhookApp.UseMiddleware<HmacSignatureValidationMiddleware>();
});

app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();`,
          keyTakeaways: [
            "app.Map matches URL path prefixes to branch into isolated sub-pipelines.",
            "app.MapWhen branches based on custom boolean predicates evaluated against HttpContext.",
            "app.UseWhen executes conditional middleware and seamlessly re-joins the primary pipeline."
          ],
          proTip: "Use 'app.Map(\"/health\", ...)' before authentication and heavy logging middleware to ensure Kubernetes liveness and readiness probes execute in under 1ms without flooding application logs."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary high-performance cross-platform web server included by default in ASP.NET Core?", options: ["Kestrel", "IIS", "Apache HTTP Server", "Tomcat"], correctAnswer: 0 },
          { id: "q2", question: "In the ASP.NET Core middleware pipeline, what happens if a middleware does NOT call 'await next(context)'?", options: ["The pipeline short-circuits and execution unwinds back up without calling downstream endpoints", "The application throws a NullReferenceException", "Kestrel crashes", "The request hangs indefinitely"], correctAnswer: 0 },
          { id: "q3", question: "Why must 'UseExceptionHandler' be registered at the very beginning of the middleware pipeline?", options: ["So that its try-catch block wraps the entire downstream execution tree, catching any unhandled exception thrown in any middleware or controller", "To load environment variables", "Because C# requires it", "To compile endpoints into assembly"], correctAnswer: 0 },
          { id: "q4", question: "What is the correct relative ordering between UseRouting, UseCors, UseAuthentication, and UseAuthorization?", options: ["UseRouting -> UseCors -> UseAuthentication -> UseAuthorization", "UseCors -> UseAuthorization -> UseAuthentication -> UseRouting", "UseAuthentication -> UseAuthorization -> UseCors -> UseRouting", "UseRouting -> UseAuthorization -> UseAuthentication -> UseCors"], correctAnswer: 0 },
          { id: "q5", question: "How does 'app.UseWhen' differ from 'app.MapWhen'?", options: ["'app.UseWhen' executes a conditional sub-pipeline and then re-joins the main pipeline, whereas 'app.MapWhen' creates an isolated terminal branch", "'app.UseWhen' is only for Minimal APIs", "'app.UseWhen' is synchronous", "There is no difference"], correctAnswer: 0 },
          { id: "q6", question: "What is a major advantage of implementing 'IMiddleware' over conventional middleware?", options: ["It is resolved through the DI container per request, allowing Scoped dependencies to be injected directly into its constructor", "It runs 100x faster", "It bypasses Kestrel", "It replaces the C# compiler"], correctAnswer: 0 },
          { id: "q7", question: "Which new transport protocol supported by Kestrel in .NET 7/8+ runs over UDP and eliminates Head-of-Line blocking?", options: ["HTTP/3 (QUIC)", "HTTP/1.1", "WebSockets", "FTP"], correctAnswer: 0 },
          { id: "q8", question: "Why is it dangerous to write to the response body after 'await next(context)' has completed if headers were already sent?", options: ["It throws an 'InvalidOperationException: Response headers already sent'", "It triggers an infinite loop", "It corrupts the Kestrel thread pool", "It deletes the database session"], correctAnswer: 0 },
          { id: "q9", question: "What middleware must be configured when running ASP.NET Core behind an NGINX, YARP, or AWS ALB reverse proxy to properly recover client IP and SSL schemes?", options: ["ForwardedHeadersMiddleware (app.UseForwardedHeaders())", "UseHttpsRedirection", "UseCookiePolicy", "UseDefaultFiles"], correctAnswer: 0 },
          { id: "q10", question: "In conventional middleware (singleton by default), how must Scoped dependencies like Entity Framework's DbContext be injected?", options: ["Directly into the 'InvokeAsync(HttpContext context, MyDbContext db)' method parameters", "Into the middleware constructor", "Through a static variable", "Via ThreadLocal<T>"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "2. Minimal APIs & High-Performance Endpoint Architecture",
      detail: "Master modern Minimal APIs in .NET 8/9: Route mapping (MapGet, MapPost, MapPut, MapDelete, MapPatch), Endpoint Filters (IEndpointFilter) for cross-cutting validation and audit trails, Route Groups (MapGroup) with shared prefixes and policies, Parameter Binding ([FromRoute], [FromQuery], [FromBody], [FromHeader], [FromServices], AsParameters, BindAsync), TypedResults vs IResult for strong typing and OpenAPI spec generation, and AOT compilation readiness.",
      tags: ["Minimal APIs", "MapGroup", "IEndpointFilter", "TypedResults", "Parameter Binding", "AsParameters", "Native AOT", "OpenAPI"],
      key: ["Route Groups & MapGroup", "IEndpointFilter Pipeline", "TypedResults vs IResult", "AsParameters & Complex Binding"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: High-Throughput Fintech Ledger Minimal API",
          "Building a serverless payment ledger microservice running in AWS Lambda / Azure Container Apps with Native AOT compilation. Minimal APIs eliminate the reflection, controller activation, and action filter allocation overhead of MVC, achieving a 12ms cold start and handling 120,000 transactions per second with minimal memory footprint. Route groups encapsulate authorization, FluentValidation endpoint filters validate requests, and 'TypedResults.Ok()' produces compile-time OpenAPI specifications.",
          "Analogy: Controller-based APIs are like a luxury full-service hotel with concierge, bellhops, and front-desk bureaucracy (MVC filters, model binders, controller activators). Minimal APIs are like an automated express bullet-train ticket scanner: you tap your card (Endpoint Handler), the gate verifies the ticket directly (Endpoint Filter), and you board immediately with zero intermediate delays.",
          "// 1. Production Minimal API Route Group with Endpoint Filters\nvar builder = WebApplication.CreateBuilder(args);\nbuilder.Services.AddValidatorsFromAssemblyContaining<Program>();\nvar app = builder.Build();\n\nvar usersApi = app.MapGroup(\"/api/v1/users\")\n    .WithTags(\"Users\")\n    .RequireAuthorization()\n    .AddEndpointFilter<ValidationFilter<CreateUserDto>>(); // Cross-cutting filter\n\nusersApi.MapGet(\"/{id:guid}\", async (Guid id, IUserService service, CancellationToken ct) =>\n{\n    var user = await service.GetByIdAsync(id, ct);\n    return user is not null \n        ? TypedResults.Ok(user) \n        : TypedResults.NotFound(new ProblemDetails { Title = \"User not found\", Status = 404 });\n})\n.WithName(\"GetUserById\")\n.Produces<UserDto>(StatusCodes.Status200OK)\n.ProducesProblem(StatusCodes.Status404NotFound);\n\nusersApi.MapPost(\"/\", async ([FromBody] CreateUserDto dto, IUserService service) =>\n{\n    var created = await service.CreateAsync(dto);\n    return TypedResults.CreatedAtRoute(created, \"GetUserById\", new { id = created.Id });\n});\n\napp.Run();",
          "Pro tip: Always use 'TypedResults' instead of 'Results' in Minimal APIs. 'TypedResults' returns concrete 'Results<Ok<T>, NotFound>' types that enable complete compile-time type safety for unit testing and automatically generate accurate Swagger/OpenAPI schemas without manual '[ProducesResponseType]' attributes!"),
        DC("Minimal APIs Overview — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/fundamentals/minimal-apis", "Microsoft Learn"),
        YT("Building Modern Minimal APIs in .NET 8 — Nick Chapsas", "https://www.youtube.com/watch?v=k_lXf6l9l-Y", "Nick Chapsas"),
        RD("Minimal APIs vs MVC Controllers Benchmark — Code-Maze", "https://code-maze.com/aspnetcore-minimal-apis-vs-controllers/", "Code Maze")
      ],
      prac: [
        EX("Create a CRUD Minimal API with Route Groups and OpenAPI", "https://learn.microsoft.com/en-us/aspnet/core/tutorials/min-web-api", "Microsoft Learn", "Hands-on Exercise"),
        CH("Build a Generic FluentValidation EndpointFilter for Minimal APIs", "https://github.com/dotnet/aspnetcore", "GitHub", "Architecture Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("API Development with ASP.NET Core — freeCodeCamp", "https://www.freecodecamp.org/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Anatomy of Minimal APIs",
          subtitle: "Endpoint Routing, Delegate Handlers, and Zero-Boilerplate Execution",
          content: "Minimal APIs were introduced to provide a lightweight, high-performance architecture for building REST services without the ceremony of MVC Controllers.\n\nCore Minimal API Concepts:\n1. Direct Mapping: Uses extension methods on 'WebApplication' or 'IEndpointRouteBuilder' ('app.MapGet', 'app.MapPost', 'app.MapPut', 'app.MapDelete').\n2. Delegate Signature Flexibility: Handler parameters are resolved automatically using sophisticated reflection-free parameter binding conventions.\n3. Native AOT & Low Memory: Minimal APIs compile seamlessly with .NET Native AOT (Ahead-of-Time compilation), producing self-contained native machine code binaries with microsecond startup times and zero JIT compilation overhead.",
          codeSnippet: `// Direct Minimal API Mapping with Cancellation Tokens
app.MapGet("/api/products", async (
    [FromQuery] string? search,
    [FromQuery] int page = 1,
    [FromQuery] int pageSize = 20,
    IProductService productService = null!,
    CancellationToken ct = default) =>
{
    var paged = await productService.SearchAsync(search, page, pageSize, ct);
    return TypedResults.Ok(paged);
});`,
          keyTakeaways: [
            "Minimal APIs map routes directly to lambda expressions or method groups.",
            "Greatly reduces memory footprint and enables instant cold-starts for serverless containers.",
            "Supports full DI injection, async tasks, and CancellationTokens natively in delegate parameters."
          ],
          proTip: "Always accept a 'CancellationToken' parameter in your async Minimal API handlers and pass it to downstream database and HTTP calls to terminate abandoned requests when clients disconnect."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Route Groups (MapGroup) & Hierarchical Conventions",
          subtitle: "Prefix Sharing, Metadata Inheritance, and Route Organization",
          content: "In large enterprise microservices, having all routes mapped in 'Program.cs' quickly becomes unwieldy. Route Groups ('MapGroup') allow organizing endpoints into modular, reusable sub-trees.\n\nRoute Group Capabilities:\n1. Shared URL Prefix: 'app.MapGroup(\"/api/v1/orders\")' sets the common root path for all nested endpoints.\n2. Inherited Authorization: Calling '.RequireAuthorization(\"AdminOnly\")' on the group applies policy checks to all endpoints in the group.\n3. Inherited CORS, Tags & Filters: Adding OpenAPI tags, rate-limiting policies, or endpoint filters on the group cascades to every child route.",
          codeSnippet: `// Modular Route Group Extension Pattern
public static class OrderEndpoints
{
    public static RouteGroupBuilder MapOrderApi(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/api/v1/orders")
            .WithTags("Orders")
            .RequireAuthorization("OrdersPolicy")
            .RequireRateLimiting("StrictLimiter");

        group.MapGet("/", GetAllOrders);
        group.MapGet("/{id:guid}", GetOrderById);
        group.MapPost("/", CreateOrder);
        group.MapDelete("/{id:guid}", DeleteOrder);

        return group;
    }

    private static async Task<IResult> GetAllOrders(IOrderService service) => ...
}

// In Program.cs:
app.MapOrderApi(); // Clean 1-line registration!`,
          keyTakeaways: [
            "MapGroup enables clean modular organization of endpoints across separate files.",
            "Child endpoints automatically inherit authorization, rate limiting, and filters from the parent group.",
            "Route groups can be nested hierarchically for complex multi-level APIs."
          ],
          proTip: "Use static extension methods like 'MapOrderApi(this IEndpointRouteBuilder routes)' to keep your 'Program.cs' lean and split endpoint logic into clean domain modules."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Endpoint Filters (IEndpointFilter)",
          subtitle: "Cross-Cutting Validation, Logging, and Pipeline Interception for Endpoints",
          content: "Endpoint Filters are the Minimal API equivalent of MVC Action Filters. They allow intercepting endpoint execution to perform validation, logging, performance profiling, and transaction management.\n\nFilter Lifecycle:\n- Implements 'IEndpointFilter' with method 'InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)'.\n- Can inspect arguments via 'context.Arguments' or 'context.GetArgument<T>(index)'.\n- Can short-circuit the pipeline by returning an 'IResult' (e.g. 'TypedResults.ValidationProblem(...)') without invoking 'await next(context)'.",
          codeSnippet: `// Generic FluentValidation Endpoint Filter
public class ValidationFilter<T> : IEndpointFilter where T : class
{
    private readonly IValidator<T>? _validator;

    public ValidationFilter(IValidator<T>? validator = null) => _validator = validator;

    public async ValueTask<object?> InvokeAsync(
        EndpointFilterInvocationContext context, 
        EndpointFilterDelegate next)
    {
        if (_validator is not null)
        {
            var argument = context.Arguments.OfType<T>().FirstOrDefault();
            if (argument is not null)
            {
                var validationResult = await _validator.ValidateAsync(argument);
                if (!validationResult.IsValid)
                {
                    return TypedResults.ValidationProblem(validationResult.ToDictionary());
                }
            }
        }

        return await next(context); // Proceed downstream
    }
}`,
          keyTakeaways: [
            "Endpoint filters provide cross-cutting interception before and after endpoint handlers.",
            "Can short-circuit execution to return validation errors, 401s, or cached responses.",
            "Can be chained together and applied individually or across entire Route Groups."
          ],
          proTip: "You can define lightweight inline endpoint filters using lambda syntax: 'group.AddEndpointFilter(async (efiContext, next) => { ... return await next(efiContext); });'."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Parameter Binding & the [AsParameters] Attribute",
          subtitle: "FromRoute, FromQuery, FromBody, FromHeader, and Custom BindAsync Methods",
          content: "Minimal APIs use an intelligent parameter binding engine to resolve arguments from HTTP requests.\n\nBinding Resolution Rules:\n1. Route Values: Matched from URL route template parameters (e.g. '/orders/{id}').\n2. Query Strings: Simple primitive types not matching route templates (e.g. 'int page', 'string? sort').\n3. Request Body: Complex objects without attributes default to '[FromBody]' (parsed via System.Text.Json).\n4. Services from DI: Types registered in the 'IServiceProvider' container are automatically resolved without requiring '[FromServices]'.\n5. '[AsParameters]': Bundles 10+ query, route, header, and service parameters into a single strongly-typed struct or record.",
          codeSnippet: `// 1. AsParameters Record Consolidating Multiple Request Inputs
public record OrderQueryParameters(
    [FromQuery] string? Status,
    [FromQuery] DateTime? FromDate,
    [FromQuery] int Page = 1,
    [FromQuery] int PageSize = 20,
    [FromHeader(Name = "X-Tenant-Id")] string? TenantId = null
);

// 2. Minimal API Handler consuming the consolidated parameter object:
app.MapGet("/api/orders/search", ([AsParameters] OrderQueryParameters query, IOrderService service) =>
{
    return service.SearchOrders(query.Status, query.FromDate, query.Page, query.PageSize);
});`,
          keyTakeaways: [
            "DI services are automatically inferred and injected without requiring explicit attributes.",
            "[AsParameters] bundles large parameter lists into clean strongly-typed records.",
            "Classes can implement custom 'BindAsync' static methods for proprietary parsing logic."
          ],
          proTip: "Implement a static 'public static ValueTask<MyType?> BindAsync(HttpContext context, ParameterInfo parameter)' method on your custom models for fully tailored, zero-allocation request parsing."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: TypedResults vs IResult & OpenAPI Generation",
          subtitle: "Compile-Time Unit Testing, Strict Status Code Signatures, and Swagger Specs",
          content: "In .NET 6, Minimal APIs returned 'IResult' via the 'Results' factory, which erased return types at compile time.\n\nTypedResults Revolution (.NET 7/8+):\n1. Strongly-Typed Return Types: 'TypedResults.Ok(user)' returns 'Ok<UserDto>' instead of untyped 'IResult'.\n2. Discriminated Union Return Types: Use 'Results<Ok<UserDto>, NotFound<ProblemDetails>, ValidationProblem>' as the handler return type.\n3. Automatic OpenAPI Metadata: Swagger and OpenAPI generators inspect 'TypedResults' return types to generate 200, 404, and 400 schemas automatically without requiring repetitive '.Produces<T>()' annotations.\n4. Painless Unit Testing: You can invoke the endpoint delegate directly in a unit test and inspect 'result.Value' and 'result.StatusCode' without mocking HttpContext!",
          codeSnippet: `// Strongly-Typed Return Signatures with Discriminated Unions
app.MapGet("/api/users/{id:guid}", async Task<Results<Ok<UserDto>, NotFound<ProblemDetails>>> (
    Guid id, 
    IUserRepository repo, 
    CancellationToken ct) =>
{
    var user = await repo.FindByIdAsync(id, ct);
    if (user is null)
    {
        return TypedResults.NotFound(new ProblemDetails 
        { 
            Title = "User Not Found", 
            Detail = $"User with ID {id} does not exist.",
            Status = StatusCodes.Status404NotFound
        });
    }

    return TypedResults.Ok(new UserDto(user.Id, user.Name, user.Email));
});`,
          keyTakeaways: [
            "TypedResults returns concrete generic wrappers like Ok<T> and NotFound<T>.",
            "Supports union types via 'Results<T1, T2, T3>' for total compile-time exhaustiveness.",
            "Enables direct unit testing of endpoint delegates by asserting against 'result.Value'."
          ],
          proTip: "When writing unit tests for Minimal APIs using TypedResults, you can simply cast the result: 'var okResult = Assert.IsType<Ok<UserDto>>(result); Assert.Equal(\"Alice\", okResult.Value.Name);' with zero HTTP mocking!"
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary advantage of using 'TypedResults' over the legacy 'Results' class in Minimal APIs?", options: ["It provides compile-time type safety, enables direct unit testing of return values, and automatically generates OpenAPI response metadata", "It compiles faster in C++", "It disables HTTPS", "It converts JSON to XML automatically"], correctAnswer: 0 },
          { id: "q2", question: "What attribute allows grouping multiple route parameters, query strings, and headers into a single record parameter?", options: ["[AsParameters]", "[FromModel]", "[BindAll]", "[CompositeQuery]"], correctAnswer: 0 },
          { id: "q3", question: "What interface must be implemented to create a cross-cutting filter for Minimal APIs?", options: ["IEndpointFilter", "IActionFilter", "IMiddleware", "IAuthorizationFilter"], correctAnswer: 0 },
          { id: "q4", question: "How can you define a shared URL prefix and apply common authorization policies to a set of related Minimal API endpoints?", options: ["By using Route Groups with 'app.MapGroup(\"/prefix\")'", "By creating a Controller class", "By editing web.config", "By using a static dictionary"], correctAnswer: 0 },
          { id: "q5", question: "In Minimal APIs, how are registered DI services resolved in endpoint handler parameters?", options: ["They are automatically inferred from the DI container without needing any attributes", "You must always add [FromServices]", "Through global variables", "Via ThreadContext.Current"], correctAnswer: 0 },
          { id: "q6", question: "Which feature of .NET 8 allows Minimal APIs to achieve sub-millisecond startup times and ultra-low RAM usage in container environments?", options: ["Native AOT (Ahead-of-Time Compilation)", "Entity Framework Dynamic Proxies", "COM Interop", "WCF Silverlight"], correctAnswer: 0 },
          { id: "q7", question: "What static method can be implemented on a custom class to enable custom asynchronous parameter binding from HttpContext?", options: ["public static ValueTask<T?> BindAsync(HttpContext context, ParameterInfo parameter)", "public void Parse(string raw)", "public static T FromJson(string json)", "public void ReadHttp(HttpRequest request)"], correctAnswer: 0 },
          { id: "q8", question: "How can an endpoint filter short-circuit the execution pipeline and return an error before reaching the endpoint handler?", options: ["By returning an IResult (such as TypedResults.ValidationProblem()) directly without calling 'await next(context)'", "By throwing a ThreadAbortException", "By calling Environment.Exit(0)", "By deleting the HttpContext"], correctAnswer: 0 },
          { id: "q9", question: "What generic type is used to declare multiple possible return types for a Minimal API handler for OpenAPI documentation?", options: ["Results<Ok<T>, NotFound, BadRequest>", "Tuple<T1, T2>", "Either<Left, Right>", "Union<T1, T2>"], correctAnswer: 0 },
          { id: "q10", question: "Why is it best practice to pass a 'CancellationToken' parameter to async Minimal API endpoint delegates?", options: ["To allow canceling database and HTTP operations immediately if the client disconnects or aborts the HTTP request", "To encrypt the HTTP payload", "To validate passwords", "To speed up garbage collection"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. Dependency Injection (DI) & Service Lifetimes Internals",
      detail: "Master the ASP.NET Core Dependency Injection engine: Service lifetimes (Transient, Scoped, Singleton), IServiceProvider resolution, Keyed Services (.NET 8 [FromKeyedServices]), Captive Dependency detection (ValidateScopes and ValidateOnBuild), resolving Scoped services in BackgroundServices using IServiceScopeFactory, Scrutor assembly scanning for automated registration, and implementing the Decorator Pattern.",
      tags: ["Dependency Injection", "DI Lifetimes", "Transient", "Scoped", "Singleton", "Keyed Services", "Captive Dependency", "Scrutor", "IServiceScopeFactory"],
      key: ["Transient vs Scoped vs Singleton", "Captive Dependency Hazard", "Keyed Services (.NET 8)", "IServiceScopeFactory in Background Services"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Resolving Scoped DbContext in a Singleton Background RabbitMQ Consumer",
          "Building a high-volume background message processor: A Singleton 'IHostedService' consumes thousands of stock trade messages per second from RabbitMQ. Injecting a Scoped 'AppDbContext' directly into the Singleton constructor causes a fatal Captive Dependency (stale entity tracking, memory leaks, and multi-threaded race conditions). Implementing 'IServiceScopeFactory.CreateScope()' per message batch isolates DbContext instances, ensuring clean transaction lifecycles and zero memory leaks.",
          "Analogy: Dependency Injection lifetimes are like tools on a construction site: A Transient service is like a paper coffee cup (use once and immediately throw away). A Scoped service is like a hard hat assigned to a worker for their entire 8-hour shift (reused for that single shift / HTTP request, then returned). A Singleton service is like the site crane (one permanent machine shared by all workers for the entire duration of the project).",
          "// 1. Safe Scoped Service Resolution inside a Singleton Background Worker\npublic class StockOrderProcessingWorker : BackgroundService\n{\n    private readonly IServiceScopeFactory _scopeFactory;\n    private readonly ILogger<StockOrderProcessingWorker> _logger;\n\n    public StockOrderProcessingWorker(IServiceScopeFactory scopeFactory, ILogger<StockOrderProcessingWorker> logger)\n    {\n        _scopeFactory = scopeFactory;\n        _logger = logger;\n    }\n\n    protected override async Task ExecuteAsync(CancellationToken stoppingToken)\n    {\n        while (!stoppingToken.IsCancellationRequested)\n        {\n            // Create an isolated Scope for each unit of work:\n            using (var scope = _scopeFactory.CreateScope())\n            {\n                var dbContext = scope.ServiceProvider.GetRequiredService<TradingDbContext>();\n                var processor = scope.ServiceProvider.GetRequiredService<IOrderExecutionEngine>();\n\n                await processor.ProcessPendingOrdersAsync(dbContext, stoppingToken);\n            }\n            // Scope disposed -> DbContext & memory cleanly recycled!\n\n            await Task.Delay(1000, stoppingToken);\n        }\n    }\n}\n\n// 2. .NET 8 Keyed Services Registration\nbuilder.Services.AddKeyedSingleton<IPaymentGateway, StripeGateway>(\"stripe\");\nbuilder.Services.AddKeyedSingleton<IPaymentGateway, PayPalGateway>(\"paypal\");\n\n// Injection in Minimal API / Controller:\napp.MapPost(\"/pay\", ([FromKeyedServices(\"stripe\")] IPaymentGateway gateway) => gateway.Charge(100));",
          "Pro tip: Always enable 'ValidateScopes = true' and 'ValidateOnBuild = true' in 'DefaultServiceProviderOptions' during development. This instructs .NET to throw an immediate startup exception if a Scoped service is accidentally injected into a Singleton!"),
        DC("Dependency Injection in .NET — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection", "Microsoft Learn"),
        YT("Captive Dependencies & DI Mistakes in .NET — Nick Chapsas", "https://www.youtube.com/watch?v=hZ1DASYd9rk", "Nick Chapsas"),
        RD("Keyed Services in .NET 8 — Andrew Lock", "https://andrewlock.net/exploring-the-dotnet-8-preview-keyed-services-in-dependency-injection/", "Andrew Lock")
      ],
      prac: [
        EX("Implement Scrutor Assembly Scanning & Decorators", "https://github.com/khellang/Scrutor", "GitHub", "DI Practice"),
        CH("Build a Multi-Tenant Tenant-Scoped DbContext Resolver", "https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection-guidelines", "Microsoft Learn", "Architecture Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("Advanced C# & .NET Dependency Injection — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Three Service Lifetimes",
          subtitle: "Transient, Scoped, and Singleton Allocation & Disposal Cycles",
          content: "The ASP.NET Core IoC (Inversion of Control) container manages object creation, dependency wiring, and garbage collection lifecycles across three distinct lifetimes:\n\n1. Transient ('AddTransient<TInterface, TImpl>()'):\n- A new instance is created every single time it is requested from the container.\n- Ideal for lightweight, stateless utility services (e.g. calculators, formatters, cryptography hashing helpers).\n\n2. Scoped ('AddScoped<TInterface, TImpl>()'):\n- Created once per client request (per HTTP request scope).\n- All components resolving the dependency within the same HTTP request share the exact same instance.\n- Ideal for stateful request contexts (e.g. Entity Framework 'DbContext', Unit of Work, CurrentUserContext).\n\n3. Singleton ('AddSingleton<TInterface, TImpl>()'):\n- Created the first time it is requested and stays alive for the entire lifespan of the application process.\n- Shared concurrently across all HTTP requests.\n- Must be strictly thread-safe! Ideal for caching engines, memory brokers, telemetry clients, and background queue managers.",
          codeSnippet: `// Service Lifetime Registration in Program.cs
var builder = WebApplication.CreateBuilder(args);

// 1. Transient: Created every time requested
builder.Services.AddTransient<ITokenGenerator, TokenGenerator>();

// 2. Scoped: Created once per HTTP request
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddDbContext<AppDbContext>(options => ...);

// 3. Singleton: Created once for the entire application lifetime
builder.Services.AddSingleton<IMemoryCacheClient, RedisCacheClient>();
builder.Services.AddSingleton<MetricsCollector>();`,
          keyTakeaways: [
            "Transient creates fresh instances on every request; best for stateless helpers.",
            "Scoped shares a single instance across an individual HTTP request; standard for DbContext.",
            "Singleton lives for the entire application lifespan; must be thread-safe."
          ],
          proTip: "Any service that implements 'IDisposable' or 'IAsyncDisposable' will be automatically disposed by the DI container when its parent scope ends. Never call '.Dispose()' manually on DI-injected services!"
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Captive Dependency Anti-Pattern",
          subtitle: "How Singleton Lifecycles Hijack Scoped Dependencies and Cause State Leaks",
          content: "A Captive Dependency occurs when a service with a longer lifetime holds onto a service with a shorter lifetime.\n\nThe Fatal Scenario:\n- A Singleton service takes a Scoped service (e.g. 'AppDbContext') in its constructor.\n- Because the Singleton is instantiated only once at startup, the Scoped service injected into it is captured forever and never disposed.\n\nConsequences of Captive Dependencies:\n1. Memory Leaks: Entity Framework change trackers grow infinitely, consuming gigabytes of RAM.\n2. Concurrency Crashes: Multiple HTTP request threads access the same captured DbContext simultaneously, throwing 'InvalidOperationException: A second operation was started on this context instance before a previous operation completed'.\n3. Stale Data: Cached database entities never refresh.",
          codeSnippet: `// ❌ THE BUG: Captive Dependency
public class OrderProcessingSingleton
{
    private readonly AppDbContext _context; // DANGER: Scoped DbContext trapped in a Singleton!

    public OrderProcessingSingleton(AppDbContext context)
    {
        _context = context;
    }
}

// ✅ THE FIX: Inject IServiceScopeFactory into the Singleton
public class OrderProcessingSingletonFix
{
    private readonly IServiceScopeFactory _scopeFactory;

    public OrderProcessingSingletonFix(IServiceScopeFactory scopeFactory)
    {
        _scopeFactory = scopeFactory;
    }

    public async Task ProcessAsync()
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Orders.ToListAsync();
    }
}`,
          keyTakeaways: [
            "Captive dependencies occur when a Singleton takes a Scoped dependency.",
            "Causes concurrent multi-threaded crashes, memory leaks, and stale data.",
            "Resolved by injecting IServiceScopeFactory and creating manual scopes."
          ],
          proTip: "Enable scope validation in Program.cs: 'builder.Host.UseDefaultServiceProvider(o => { o.ValidateScopes = true; o.ValidateOnBuild = true; });'. This fails fast at startup if captive dependencies exist."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: .NET 8 Keyed Services",
          subtitle: "Discriminator-Based Dependency Resolution with [FromKeyedServices]",
          content: "Prior to .NET 8, registering multiple implementations of the same interface required complex Factory delegates or service locators. .NET 8 introduced native Keyed Services.\n\nKeyed Services Mechanics:\n- Register services with a key (string, enum, or object): 'builder.Services.AddKeyedScoped<INotificationService, EmailService>(\"email\")'.\n- Resolve keyed services via constructor or parameter attributes: '[FromKeyedServices(\"email\")] INotificationService service'.\n- Programmatic resolution: 'serviceProvider.GetRequiredKeyedService<T>(\"key\")'.",
          codeSnippet: `// 1. Registering Keyed Services in Program.cs
builder.Services.AddKeyedScoped<IStorageProvider, AzureBlobStorageProvider>("azure");
builder.Services.AddKeyedScoped<IStorageProvider, AwsS3StorageProvider>("aws");
builder.Services.AddKeyedScoped<IStorageProvider, LocalDiskStorageProvider>("local");

// 2. Injecting Keyed Services in Controllers or Minimal APIs
public class DocumentController : ControllerBase
{
    private readonly IStorageProvider _cloudStorage;
    private readonly IStorageProvider _backupStorage;

    public DocumentController(
        [FromKeyedServices("azure")] IStorageProvider cloudStorage,
        [FromKeyedServices("aws")] IStorageProvider backupStorage)
    {
        _cloudStorage = cloudStorage;
        _backupStorage = backupStorage;
    }
}`,
          keyTakeaways: [
            "Keyed services allow multiple implementations of an interface mapped to distinct keys.",
            "Injected using '[FromKeyedServices(key)]' in constructors and Minimal API parameters.",
            "Eliminates the need for custom factory classes and third-party containers."
          ],
          proTip: "Use strong typed enums instead of raw strings for service keys to prevent typos: 'builder.Services.AddKeyedSingleton<IQueue, SqsQueue>(QueueType.AwsSqs)'."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Assembly Scanning & Decorators with Scrutor",
          subtitle: "Convention-Based Registration and Clean Architecture Decorator Stacks",
          content: "Manually registering hundreds of repositories and handlers in 'Program.cs' violates the Open-Closed Principle. The open-source library Scrutor adds fluent assembly scanning and decorator capabilities to Microsoft's DI container.\n\nScrutor Superpowers:\n1. Assembly Scanning: Scan all types in an assembly and register them by convention (e.g. matching 'I{ClassName}' interfaces).\n2. The Decorator Pattern: Wrap existing services with cross-cutting concerns (Caching, Logging, Retry policies) without modifying the original implementation class.",
          codeSnippet: `// 1. Auto-Register all Repositories by Convention:
builder.Services.Scan(scan => scan
    .FromAssemblyOf<Program>()
    .AddClasses(classes => classes.Where(type => type.Name.EndsWith("Repository")))
    .AsImplementedInterfaces()
    .WithScopedLifetime());

// 2. Decorate IOrderRepository with a Caching Decorator:
builder.Services.AddScoped<IOrderRepository, SqlOrderRepository>();
builder.Services.Decorate<IOrderRepository, CachedOrderRepository>();
// Resolving IOrderRepository now yields: CachedOrderRepository -> SqlOrderRepository!`,
          keyTakeaways: [
            "Scrutor eliminates manual DI boilerplate through automated assembly scanning.",
            "Allows filtering by naming conventions (e.g. '*Repository', '*Handler').",
            "Decorate<TInterface, TDecorator>() transparently wraps services for caching/logging."
          ],
          proTip: "Use Scrutor decorators to cleanly separate caching logic from your database repositories, adhering to the Single Responsibility Principle."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Scope Management in Multi-Threaded Workers",
          subtitle: "Parallel.ForEachAsync, Channels, and Independent IServiceScope Lifecycles",
          content: "When building concurrent background consumers (e.g. consuming messages from a 'Channel<T>' or RabbitMQ with 'Parallel.ForEachAsync'), you MUST create a distinct 'IServiceScope' for each concurrent worker thread.\n\nConcurrency Rules:\n1. Never share an 'IServiceScope' across multiple threads.\n2. Always wrap manual scope creation in a 'using' statement to guarantee deterministic disposal of resources, database connections, and memory buffers.",
          codeSnippet: `// Concurrent Worker Consuming Messages with Independent Scopes
public class ConcurrentOrderConsumer : BackgroundService
{
    private readonly ChannelReader<OrderMessage> _channel;
    private readonly IServiceScopeFactory _scopeFactory;

    public ConcurrentOrderConsumer(ChannelReader<OrderMessage> channel, IServiceScopeFactory scopeFactory)
    {
        _channel = channel;
        _scopeFactory = scopeFactory;
    }

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        await Parallel.ForEachAsync(_channel.ReadAllAsync(ct), new ParallelOptions 
        { 
            MaxDegreeOfParallelism = 10, 
            CancellationToken = ct 
        }, 
        async (message, token) =>
        {
            // Crucial: Each parallel worker thread gets its own independent scope!
            using var scope = _scopeFactory.CreateScope();
            var handler = scope.ServiceProvider.GetRequiredService<IOrderHandler>();
            await handler.HandleAsync(message, token);
        });
    }
}`,
          keyTakeaways: [
            "Never share an IServiceScope or Scoped service across concurrent threads.",
            "Create independent scopes per background task or message batch.",
            "Always wrap scopes in 'using' statements to guarantee deterministic disposal."
          ],
          proTip: "Use 'AsyncServiceScope' ('await using var scope = _scopeFactory.CreateAsyncScope();') in async code to ensure asynchronous disposal of services implementing 'IAsyncDisposable'."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Which DI service lifetime creates a single shared instance for the entire lifetime of the application process?", options: ["Singleton", "Scoped", "Transient", "PerThread"], correctAnswer: 0 },
          { id: "q2", question: "Which DI lifetime is specifically designed to create an instance that is shared within a single HTTP request and disposed when the request finishes?", options: ["Scoped", "Transient", "Singleton", "Prototype"], correctAnswer: 0 },
          { id: "q3", question: "What is a 'Captive Dependency' in .NET Dependency Injection?", options: ["When a service with a longer lifetime (like Singleton) holds onto a service with a shorter lifetime (like Scoped), trapping it forever", "A circular dependency between two classes", "A missing package reference", "An unhandled exception in Program.cs"], correctAnswer: 0 },
          { id: "q4", question: "How can a Singleton background worker (IHostedService) safely consume a Scoped service like Entity Framework's DbContext?", options: ["By injecting IServiceScopeFactory and creating an explicit scope via 'using var scope = _scopeFactory.CreateScope()'", "By making DbContext static", "By injecting DbContext directly into the Singleton constructor", "By converting the application to console mode"], correctAnswer: 0 },
          { id: "q5", question: "What new feature in .NET 8 allows registering multiple implementations of an interface mapped to specific string/enum keys and injecting them via '[FromKeyedServices]'?", options: ["Keyed Services", "AutoFac Integration", "Source Generator DI", "Reflection Proxy"], correctAnswer: 0 },
          { id: "q6", question: "What happens to services implementing 'IDisposable' when their parent 'IServiceScope' is disposed?", options: ["The DI container automatically invokes their Dispose() / DisposeAsync() methods", "They remain in memory forever", "The application crashes", "Nothing happens"], correctAnswer: 0 },
          { id: "q7", question: "Which configuration option causes ASP.NET Core to fail fast at startup if a Scoped service is injected into a Singleton during development?", options: ["ValidateScopes = true", "EnableDiagnostics = true", "StrictCompilation = true", "AllowCaptive = false"], correctAnswer: 0 },
          { id: "q8", question: "What popular open-source library extends Microsoft's DI container with assembly scanning and Decorator pattern support?", options: ["Scrutor", "Dapper", "Newtonsoft.Json", "MediatR"], correctAnswer: 0 },
          { id: "q9", question: "Why must you NEVER share an Entity Framework Core DbContext instance across multiple concurrent threads in Parallel.ForEachAsync?", options: ["DbContext is not thread-safe and will throw concurrency exceptions or corrupt data", "EF Core only runs on CPU core 0", "It slows down internet speed", "C# does not allow parallel threads"], correctAnswer: 0 },
          { id: "q10", question: "What is the recommended modern method to create an asynchronously disposable scope in C#?", options: ["await using var scope = scopeFactory.CreateAsyncScope();", "var scope = new Scope();", "using var s = scopeFactory.CreateScope();", "Scope.Current.Start();"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "4. Configuration, Options Pattern & Logging Architecture",
      detail: "Master enterprise configuration management and structured observability: Multi-source configuration (appsettings.json, environment variables, command line, Azure Key Vault), the Options Pattern (IOptions, IOptionsSnapshot, IOptionsMonitor), Options validation (DataAnnotations & FluentValidation), Structured Logging with ILogger and Serilog, Log Levels, High-Performance LoggerMessage Source Generators (zero-allocation logging), and OpenTelemetry semantic logging.",
      tags: ["Configuration", "Options Pattern", "IOptions", "IOptionsSnapshot", "IOptionsMonitor", "Structured Logging", "Serilog", "LoggerMessage", "OpenTelemetry"],
      key: ["IOptions vs Snapshot vs Monitor", "Options Validation (ValidateDataAnnotations)", "Structured Logging & Message Templates", "LoggerMessage Source Generator"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Dynamic Feature Flags & Hot-Reloading Payment Limits",
          "Operating a payment gateway across 4 global cloud regions: Risk limits and merchant processing thresholds change continuously without restarting containers. Binding configuration to 'IOptionsMonitor<RiskOptions>' allows real-time hot-reloading when configuration keys update in Azure App Configuration or Kubernetes ConfigMaps. Concurrently, zero-allocation 'LoggerMessage' source generators log structured JSON audit events to Elasticsearch/Datadog without allocating string objects on the GC heap.",
          "Analogy: Configuration is like the control dials on an airplane cockpit: 'IOptions' is set once before takeoff (fixed for the flight). 'IOptionsSnapshot' reads the latest dial positions whenever a new air-traffic instruction arrives (recomputed per HTTP request). 'IOptionsMonitor' is a real-time digital heads-up display that instantly updates the moment a dial moves without requiring the pilot to blink (hot-reloading singleton).",
          "// 1. High-Performance Zero-Allocation Structured Logging with Source Generators\npublic static partial class LogMessages\n{\n    [LoggerMessage(\n        EventId = 1001,\n        Level = LogLevel.Information,\n        Message = \"Processing payment order {OrderId} for customer {CustomerId} with amount {Amount:C}\")]\n    public static partial void LogPaymentProcessing(\n        this ILogger logger, string orderId, string customerId, decimal amount);\n}\n\n// 2. Strongly-Typed Options with Validation in Program.cs\nbuilder.Services.AddOptions<PaymentSettings>()\n    .Bind(builder.Configuration.GetSection(\"Payment\"))\n    .ValidateDataAnnotations()\n    .Validate(config => config.TimeoutSeconds > 0, \"TimeoutSeconds must be positive\")\n    .ValidateOnStart(); // Fail fast at startup if configuration is missing!\n\n// 3. Injecting IOptionsMonitor for Dynamic Hot-Reloading in Singletons\npublic class PaymentProcessor\n{\n    private readonly IOptionsMonitor<PaymentSettings> _optionsMonitor;\n    public PaymentProcessor(IOptionsMonitor<PaymentSettings> optionsMonitor)\n    {\n        _optionsMonitor = optionsMonitor;\n        _optionsMonitor.OnChange(newConfig => \n            Console.WriteLine($\"Hot-Reloaded Gateway URL: {newConfig.GatewayUrl}\"));\n    }\n}",
          "Pro tip: Always add '.ValidateOnStart()' to your Options registrations. This causes the application to fail immediately on startup if an environment variable or configuration value is missing or invalid, rather than crashing at 3 AM when a user hits that code path!"),
        DC("Options Pattern in ASP.NET Core — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options", "Microsoft Learn"),
        YT("Options Pattern in .NET Deep Dive — Nick Chapsas", "https://www.youtube.com/watch?v=q6O9tV5zJ9M", "Nick Chapsas"),
        RD("High-Performance Logging with LoggerMessage — Andrew Lock", "https://andrewlock.net/exploring-dotnet-6-part-8-improving-logging-performance-with-source-generators/", "Andrew Lock")
      ],
      prac: [
        EX("Configure Serilog with Structured JSON Sinks & Correlation IDs", "https://github.com/serilog/serilog-aspnetcore", "GitHub", "Logging Practice"),
        CH("Build Hot-Reloading Options with FluentValidation and ValidateOnStart", "https://learn.microsoft.com/en-us/dotnet/core/extensions/options-validation", "Microsoft Learn", "Options Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("Logging and Monitoring in ASP.NET Core — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Multi-Source Configuration Hierarchy",
          subtitle: "appsettings.json, Environment Variables, Command Line, and Secret Management",
          content: "ASP.NET Core aggregates configuration from multiple heterogeneous sources into a unified key-value provider.\n\nDefault Configuration Order (Last Provider Wins):\n1. 'appsettings.json' (Base settings)\n2. 'appsettings.{Environment}.json' (e.g. appsettings.Production.json overrides base)\n3. User Secrets (Development only — stores API keys outside source control)\n4. Environment Variables (e.g. 'Payment__ApiKey' overrides 'Payment:ApiKey' in Docker/Kubernetes)\n5. Command Line Arguments (e.g. '--Payment:ApiKey=123')\n6. Cloud Secret Providers (Azure Key Vault, AWS Secrets Manager).",
          codeSnippet: `// Hierarchical JSON vs Environment Variable Translation:
// appsettings.json:
// {
//   "Database": {
//     "ConnectionString": "Server=localhost;...",
//     "Timeout": 30
//   }
// }
//
// Linux/Docker Environment Variable representation (Use double underscore '__'):
// DATABASE__CONNECTIONSTRING="Server=prod-db;..."
// DATABASE__TIMEOUT="60"`,
          keyTakeaways: [
            "Configuration sources load hierarchically; later providers override earlier ones.",
            "Docker and Linux environment variables use double underscores ('__') for nested sections.",
            "Never store production secrets or connection strings in source-controlled appsettings.json."
          ],
          proTip: "In Docker and Kubernetes, environment variables use double underscore ('__') delimiters to represent nested JSON properties (e.g. 'Logging__LogLevel__Default=Warning')."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Options Pattern (IOptions, Snapshot & Monitor)",
          subtitle: "Decoupling Configuration Models from Configuration Providers",
          content: "The Options pattern uses strongly-typed classes to provide strongly-typed access to related configuration settings.\n\nThe Three Options Flavors:\n1. 'IOptions<T>' (Singleton):\n- Read once at startup. Values never update during the application runtime. Low overhead. Safe to inject into Singletons.\n2. 'IOptionsSnapshot<T>' (Scoped):\n- Recomputed once per HTTP request. Reflects updated configuration values on each new request. Cannot be injected into Singletons!\n3. 'IOptionsMonitor<T>' (Singleton with Hot-Reloading):\n- Returns current configuration via '_optionsMonitor.CurrentValue'. Supports real-time change notifications via 'OnChange()'. Safe to inject into Singletons.",
          codeSnippet: `// Injecting the 3 Options Interfaces:
public class EmailService
{
    // 1. IOptions: Fixed at startup
    private readonly SmtpSettings _fixedSettings;

    // 2. IOptionsSnapshot: Fresh per HTTP request (Scoped only!)
    private readonly SmtpSettings _requestSettings;

    // 3. IOptionsMonitor: Dynamic real-time updates (Singleton safe!)
    private readonly IOptionsMonitor<SmtpSettings> _monitor;

    public EmailService(
        IOptions<SmtpSettings> fixedOptions,
        IOptionsSnapshot<SmtpSettings> snapshotOptions,
        IOptionsMonitor<SmtpSettings> monitor)
    {
        _fixedSettings = fixedOptions.Value;
        _requestSettings = snapshotOptions.Value;
        _monitor = monitor;
    }
}`,
          keyTakeaways: [
            "IOptions<T> is a Singleton fixed at application startup.",
            "IOptionsSnapshot<T> is Scoped and re-evaluates configuration per HTTP request.",
            "IOptionsMonitor<T> is a Singleton supporting real-time hot-reloading via CurrentValue."
          ],
          proTip: "If you need hot-reloading in a Singleton service (like a background worker), always inject 'IOptionsMonitor<T>' and access '_monitor.CurrentValue' at execution time."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Options Validation & ValidateOnStart",
          subtitle: "DataAnnotations, FluentValidation, and Fast Startup Failures",
          content: "Missing or malformed configuration should never cause runtime crashes in production. Options Validation guarantees settings meet business rules before the application handles traffic.\n\nValidation Techniques:\n1. 'ValidateDataAnnotations()': Validates attributes like '[Required]', '[Range]', '[Url]', '[EmailAddress]'.\n2. Inline Lambdas: '.Validate(c => c.RetryCount > 0, \"Must be > 0\")'.\n3. 'IValidateOptions<T>': Complex cross-property validation.\n4. 'ValidateOnStart()': Runs validation during application boot ('Program.cs') and terminates immediately if invalid.",
          codeSnippet: `// Options Validation with DataAnnotations and ValidateOnStart
public class S3Options
{
    [Required]
    public string BucketName { get; set; } = string.Empty;

    [Range(1, 10)]
    public int MaxRetries { get; set; } = 3;

    [Url]
    public string ServiceUrl { get; set; } = string.Empty;
}

// In Program.cs:
builder.Services.AddOptions<S3Options>()
    .Bind(builder.Configuration.GetSection("AWS:S3"))
    .ValidateDataAnnotations()
    .ValidateOnStart(); // Crashes on startup if BucketName or ServiceUrl is missing!`,
          keyTakeaways: [
            "Options validation ensures configuration integrity at startup.",
            "Supports DataAnnotations ([Required], [Range], [Url]) and custom validator classes.",
            "ValidateOnStart() catches missing environment variables during deployment."
          ],
          proTip: "Always chain '.ValidateOnStart()' when binding options in production to prevent containers from running in a zombie state with missing secrets or endpoints."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Structured Logging with ILogger & Serilog",
          subtitle: "Message Templates, Semantic Properties, and JSON Sinks",
          content: "Traditional string concatenation logging ('logger.LogInfo(\"User \" + id + \" logged in\")') produces unstructured plain text that cannot be queried effectively in centralized logging tools (Elasticsearch, Seq, Datadog, CloudWatch).\n\nStructured Logging Core Principles:\n1. Semantic Message Templates: Use named placeholders like '\"User {UserId} placed order {OrderId} for {Amount:C}\"'.\n2. JSON Metadata Extraction: Logging frameworks extract '{UserId}', '{OrderId}', and '{Amount}' as indexed queryable JSON fields while preserving the formatted message string.\n3. Log Scopes: Use 'logger.BeginScope(new { TenantId, RequestId })' to automatically attach ambient metadata to all downstream logs.",
          codeSnippet: `// ❌ BAD: String interpolation destroys structured search
logger.LogInformation($"Order {order.Id} failed for user {user.Id}");

// ✅ GOOD: Structured message template extracts indexed JSON fields
logger.LogInformation("Order {OrderId} failed for user {UserId} with status {Status}", 
    order.Id, user.Id, order.Status);

// Attaching Ambient Context with Log Scopes
using (logger.BeginScope(new Dictionary<string, object> 
{ 
    ["TenantId"] = tenantId,
    ["TraceId"] = traceId 
}))
{
    logger.LogInformation("Processing tenant payroll batch");
    // All logs inside this block automatically include TenantId & TraceId!
}`,
          keyTakeaways: [
            "Never use string interpolation ($) in ILogger calls; always use named message templates.",
            "Structured logging extracts properties into queryable JSON fields in Elasticsearch/Seq.",
            "BeginScope attaches ambient context (TenantId, CorrelationId) to all nested log events."
          ],
          proTip: "Configure Serilog with 'Enrich.FromLogContext()' and 'WriteTo.Console(new JsonFormatter())' in production container environments for automated log ingestion by FluentBit and Kubernetes."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Zero-Allocation Logging with LoggerMessage",
          subtitle: "Compile-Time Roslyn Source Generators for Ultra-Low Latency Logging",
          content: "Standard 'ILogger.LogInformation()' calls box value types (like integers, decimals, GUIDs) into 'object[]' arrays and format strings at runtime, causing significant Garbage Collection pressure on high-throughput microservices.\n\nLoggerMessage Source Generators (.NET 6/7/8+):\n1. Zero Boxing: Generates strongly-typed static methods with zero object allocations.\n2. Compile-Time Verification: Validates that template placeholders match method parameters at compile time.\n3. Extreme Performance: Up to 5x faster than conventional 'ILogger' extension methods.",
          codeSnippet: `// High-Performance LoggerMessage Source Generator Definition
public static partial class PerformanceLogs
{
    [LoggerMessage(
        EventId = 2001,
        Level = LogLevel.Warning,
        Message = "Slow database query detected: {QueryName} took {ElapsedMilliseconds}ms (Threshold: {Threshold}ms)")]
    public static partial void LogSlowQuery(
        this ILogger logger, 
        string queryName, 
        long elapsedMilliseconds, 
        long threshold);
}

// Usage in Service:
_logger.LogSlowQuery("GetTopCustomers", stopwatch.ElapsedMilliseconds, 500); // 0 Heap Allocations!`,
          keyTakeaways: [
            "LoggerMessage source generators produce compile-time zero-allocation logging code.",
            "Eliminates boxing of value types (ints, timestamps, GUIDs) into object[] arrays.",
            "Validates message template syntax at build time rather than failing at runtime."
          ],
          proTip: "Use 'LoggerMessage' source generators in high-frequency loops, middleware, and message queues to eliminate megabytes of GC allocations per second."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Which Options interface should be injected into a Singleton service when you require real-time hot-reloading of configuration values via 'CurrentValue'?", options: ["IOptionsMonitor<T>", "IOptions<T>", "IOptionsSnapshot<T>", "IConfigurationSection"], correctAnswer: 0 },
          { id: "q2", question: "Why cannot 'IOptionsSnapshot<T>' be injected into a Singleton service?", options: ["Because IOptionsSnapshot<T> is registered as a Scoped dependency, creating a Captive Dependency if injected into a Singleton", "Because it is static", "Because it requires Azure", "Because it only works in Razor pages"], correctAnswer: 0 },
          { id: "q3", question: "What method can be chained to 'builder.Services.AddOptions<T>()' to ensure missing or invalid configuration terminates the app immediately on startup?", options: [".ValidateOnStart()", ".FailFast()", ".AssertValid()", ".CheckNow()"], correctAnswer: 0 },
          { id: "q4", question: "In Docker and Linux environments, what delimiter is used in environment variable names to represent nested configuration sections (like 'Database:ConnectionString')?", options: ["Double underscore ('__')", "Colon (':')", "Dot ('.')", "Slash ('/')"], correctAnswer: 0 },
          { id: "q5", question: "Why is structured logging with message templates ('logger.LogInformation(\"User {UserId}\", id)') superior to string interpolation ('logger.LogInformation($\"User {id}\")')?", options: ["It preserves parameter names as indexed JSON metadata fields in Elasticsearch/Seq, allowing rich querying and filtering", "It makes the font colorful", "It compresses the text into zip files", "It runs synchronously"], correctAnswer: 0 },
          { id: "q6", question: "What Roslyn source generator feature introduced in modern .NET provides compile-time zero-allocation logging?", options: ["[LoggerMessage] partial methods", "Log4Net Static", "Console.WriteLine", "String.Format Generator"], correctAnswer: 0 },
          { id: "q7", question: "How do you attach ambient contextual properties (like TenantId or CorrelationId) to all log statements within a code block?", options: ["Using 'logger.BeginScope(...)' inside a 'using' statement", "By appending it to every string manually", "By restarting the server", "By writing to a text file"], correctAnswer: 0 },
          { id: "q8", question: "What is the order of precedence between 'appsettings.json' and 'Environment Variables' in default ASP.NET Core hosting?", options: ["Environment Variables override appsettings.json", "appsettings.json overrides Environment Variables", "They are merged randomly", "Only appsettings.json is read"], correctAnswer: 0 },
          { id: "q9", question: "Which interface reads configuration once at startup and never updates during the lifetime of the application?", options: ["IOptions<T>", "IOptionsSnapshot<T>", "IOptionsMonitor<T>", "IConfigurationLive"], correctAnswer: 0 },
          { id: "q10", question: "What attribute from System.ComponentModel.DataAnnotations can be validated on Options classes using '.ValidateDataAnnotations()'?", options: ["[Required], [Range], [Url], and [EmailAddress]", "[Authorize]", "[HttpGet]", "[Serializable]"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
