import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO } from "./aspnetHelpers";

export const ASPNET_PHASE_2: Phase = {
  label: "Phase 2 — Controller APIs, Routing, Model Binding & Validation",
  subs: [
    {
      title: "1. Controllers, Action Results & Content Negotiation",
      detail: "Master enterprise MVC Controller architecture: [ApiController] conventions and automatic 400 responses, ControllerBase vs Controller, strongly-typed Action Results (IActionResult, ActionResult<T>, CreatedAtAction, NoContent, Problem), Content Negotiation via Accept headers, Custom Formatters, and high-performance System.Text.Json source generation, custom JsonConverters, and circular reference handling.",
      tags: ["Controllers", "ApiController", "ActionResult", "Content Negotiation", "System.Text.Json", "JsonConverter", "Source Generators"],
      key: ["[ApiController] Conventions", "ActionResult<T> vs IActionResult", "Content Negotiation & Formatters", "System.Text.Json Source Generators"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Polyglot Financial API with JSON and MessagePack Serialization",
          "Building a high-frequency trading API: Standard web dashboards consume REST JSON endpoints ('Accept: application/json'), while internal algorithmic trading bots consume binary MessagePack ('Accept: application/x-msgpack') over the exact same controller endpoint. Implementing Content Negotiation and custom output formatters with System.Text.Json Source Generators cuts serialization payload sizes by 65% and eliminates runtime reflection.",
          "Analogy: Content Negotiation is like an international diplomatic summit with real-time translation headsets. A delegate (HTTP Client) asks for the treaty in French ('Accept: application/json') or German ('Accept: application/xml'). The speaker (Controller) produces the master treaty content (DataObject), and the translation booth (Output Formatter) serializes it into the requested dialect.",
          "// 1. Production Controller with Explicit Action Results & OpenAPI Metadata\n[ApiController]\n[Route(\"api/v{version:apiVersion}/[controller]\")]\n[Produces(\"application/json\", \"application/xml\")]\npublic class ProductsController : ControllerBase\n{\n    private readonly IProductService _productService;\n    public ProductsController(IProductService productService) => _productService = productService;\n\n    [HttpGet(\"{id:guid}\", Name = nameof(GetProductById))]\n    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status200OK)]\n    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]\n    public async Task<ActionResult<ProductDto>> GetProductById(Guid id, CancellationToken ct)\n    {\n        var product = await _productService.GetByIdAsync(id, ct);\n        if (product is null)\n        {\n            return NotFound(new ProblemDetails\n            {\n                Title = \"Product Not Found\",\n                Detail = $\"No active product matches ID: {id}\",\n                Status = StatusCodes.Status404NotFound\n            });\n        }\n        return Ok(product);\n    }\n\n    [HttpPost]\n    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status201Created)]\n    public async Task<ActionResult<ProductDto>> CreateProduct([FromBody] CreateProductRequest request)\n    {\n        var created = await _productService.CreateAsync(request);\n        return CreatedAtAction(nameof(GetProductById), new { id = created.Id }, created);\n    }\n}",
          "Pro tip: Always prefer 'ActionResult<T>' over 'IActionResult' in your controller actions. 'ActionResult<T>' preserves the underlying return type for compile-time type checking and allows Swagger/OpenAPI generators to infer the 200 response schema automatically!"),
        DC("Controller Action Return Types — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/web-api/action-return-types", "Microsoft Learn"),
        YT("System.Text.Json Source Generators in .NET — Nick Chapsas", "https://www.youtube.com/watch?v=Fj7n0s8h10g", "Nick Chapsas"),
        RD("Content Negotiation in ASP.NET Core — Code-Maze", "https://code-maze.com/content-negotiation-dotnet-core/", "Code Maze")
      ],
      prac: [
        EX("Build a REST Controller with XML and JSON Content Negotiation", "https://learn.microsoft.com/en-us/aspnet/core/web-api/advanced/formatting", "Microsoft Learn", "Formatting Practice"),
        CH("Implement a System.Text.Json Source Generator Context for Native AOT", "https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/source-generation", "Microsoft Learn", "Serialization Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("Building Web APIs with ASP.NET Core Controllers — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The [ApiController] Attribute & ControllerBase",
          subtitle: "Automatic Model Validation, ProblemDetails Responses, and Binding Inference",
          content: "In ASP.NET Core, API controllers inherit from 'ControllerBase' (unlike MVC web apps which inherit from 'Controller' with Razor View engine support).\n\nSuperpowers of the '[ApiController]' Attribute:\n1. Automatic HTTP 400 Responses: If 'ModelState.IsValid' is false, it automatically short-circuits the action and returns a standardized '400 Bad Request' ProblemDetails response.\n2. Intelligent Binding Source Inference: Parameters are automatically inferred as '[FromBody]' for complex types, '[FromRoute]' for route tokens, and '[FromQuery]' for primitives.\n3. Multipart/Form-Data Inference: Parameters of type 'IFormFile' or 'IFormFileCollection' are automatically inferred as '[FromForm]'.",
          codeSnippet: `// Standard Web API Controller Archetype
[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    // ControllerBase provides helper methods:
    // Ok(), NotFound(), CreatedAtAction(), BadRequest(), NoContent(), Problem()
}`,
          keyTakeaways: [
            "Always inherit Web API controllers from ControllerBase, not Controller.",
            "[ApiController] enforces attribute routing and automatically validates ModelState.",
            "Infers binding sources (body vs route vs query) without redundant attributes."
          ],
          proTip: "If you need to customize the automatic 400 validation error format, configure 'builder.Services.Configure<ApiBehaviorOptions>(options => options.InvalidModelStateResponseFactory = context => ...)'."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Action Results: IActionResult vs ActionResult<T>",
          subtitle: "Type Safety, Polymorphic Responses, and HTTP Status Codes",
          content: "ASP.NET Core provides three ways to return values from controller actions:\n\n1. Specific Type (e.g. 'public async Task<ProductDto> Get()'): Returns raw object serialized as JSON. Cannot return 404 or 400 status codes.\n2. 'IActionResult' (e.g. 'public async Task<IActionResult> Get()'): Can return any HTTP status code ('Ok()', 'NotFound()', 'BadRequest()'), but erases the return type for compile-time safety and Swagger.\n3. 'ActionResult<T>' (The Gold Standard): Combines specific type safety with dynamic status code flexibility. You can return either 'ProductDto' directly (implicit cast to 200 OK) or any 'ActionResult' (like 'NotFound()' or 'Forbid()').",
          codeSnippet: `// ActionResult<T> in Action
[HttpGet("{id:int}")]
public async Task<ActionResult<CustomerDto>> GetCustomer(int id)
{
    var customer = await _repo.FindCustomerAsync(id);
    if (customer is null)
        return NotFound(); // Returns 404 ActionResult

    return new CustomerDto(customer.Id, customer.Name); // Implicit cast to OkObjectResult (200)!
}`,
          keyTakeaways: [
            "ActionResult<T> provides compile-time safety while allowing any HTTP status code.",
            "Automatically informs Swagger of the 200 OK schema.",
            "Supports implicit conversions from T to ActionResult<T>."
          ],
          proTip: "Always use 'CreatedAtAction(nameof(GetById), new { id = created.Id }, created)' on POST requests to set the HTTP 201 Created status and standard 'Location' response header."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Content Negotiation (ConNeg) & Custom Formatters",
          subtitle: "Accept Headers, Media Types, and XML/MessagePack Serialization",
          content: "Content Negotiation allows clients to select the representation format of the response using the 'Accept' request header.\n\nMechanics of ConNeg:\n1. Client Request: 'GET /api/users Accept: application/xml'.\n2. Formatter Selection: ASP.NET Core inspects registered 'OutputFormatters'. If 'XmlSerializerOutputFormatter' is registered, it serializes the object to XML. If no formatter matches, it defaults to the first configured formatter (JSON).\n3. Strict Enforcement: Setting 'ReturnHttpNotAcceptable = true' instructs the server to return '406 Not Acceptable' if an unsupported format is requested.",
          codeSnippet: `// Enabling XML and Strict Content Negotiation in Program.cs
builder.Services.AddControllers(options =>
{
    options.RespectBrowserAcceptHeader = true;
    options.ReturnHttpNotAcceptable = true; // Returns 406 if unsupported format requested!
})
.AddXmlSerializerFormatters(); // Adds XML input & output formatters`,
          keyTakeaways: [
            "Content negotiation inspects the client's 'Accept' header to pick the appropriate formatter.",
            "AddXmlSerializerFormatters enables XML serialization alongside JSON.",
            "ReturnHttpNotAcceptable = true strictly enforces supported MIME types."
          ],
          proTip: "Use the '[Produces(\"application/json\", \"application/xml\")]' filter on controllers to explicitly document and restrict media types supported by specific endpoints."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: System.Text.Json Source Generators",
          subtitle: "Zero-Reflection Serialization for High-Throughput & Native AOT",
          content: "Traditional JSON serialization uses runtime reflection to inspect properties, generate IL, and serialize objects. This incurs substantial memory allocations and prevents Native AOT compilation.\n\nSource Generator Serialization (.NET 7/8+):\n- Roslyn inspects your DTO types at compile time and writes C# serialization code directly into your assembly.\n- Zero reflection, zero dynamic code generation, and up to 40% faster serialization throughput.",
          codeSnippet: `// 1. Define JsonSerializerContext with Source Generation
[JsonSourceGenerationOptions(
    WriteIndented = false,
    PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase,
    DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull)]
[JsonSerializable(typeof(UserDto))]
[JsonSerializable(typeof(List<UserDto>))]
[JsonSerializable(typeof(ProblemDetails))]
public partial class AppJsonSerializerContext : JsonSerializerContext
{
}

// 2. Wire into Program.cs:
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.TypeInfoResolverChain.Insert(0, AppJsonSerializerContext.Default);
});`,
          keyTakeaways: [
            "System.Text.Json source generation creates compile-time serialization logic.",
            "Eliminates reflection overhead and enables Native AOT deployment.",
            "Configured via [JsonSerializable(typeof(T))] and JsonSerializerContext."
          ],
          proTip: "Always register 'ProblemDetails' and 'ValidationProblemDetails' in your '[JsonSerializable]' attributes so error responses serialize correctly in AOT mode!"
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Custom JsonConverters & Handling Circular References",
          subtitle: "Custom Type Serialization, Epoch Timestamps, and ReferenceHandler.IgnoreCycles",
          content: "When serializing complex business entities (like converting custom Value Objects, Unix epoch timestamps, or handling bidirectional entity relationships), custom JsonConverters and ReferenceHandlers are essential.\n\nKey Serialization Solvers:\n1. Circular Reference Protection: 'ReferenceHandler.IgnoreCycles' prevents infinite JSON recursion crashes when parent-child navigation properties reference each other.\n2. Custom JsonConverter<T>: Implements 'Read()' and 'Write()' for custom parsing (e.g. serializing 'DateTime' as Unix Milliseconds).",
          codeSnippet: `// 1. Preventing Circular Reference Crashes
builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
});

// 2. Custom JsonConverter for Unix Epoch Milliseconds
public class UnixEpochDateTimeConverter : JsonConverter<DateTime>
{
    public override DateTime Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
        => DateTimeOffset.FromUnixTimeMilliseconds(reader.GetInt64()).UtcDateTime;

    public override void Write(Utf8JsonWriter writer, DateTime value, JsonSerializerOptions options)
        => writer.WriteNumberValue(new DateTimeOffset(value).ToUnixTimeMilliseconds());
}`,
          keyTakeaways: [
            "ReferenceHandler.IgnoreCycles prevents infinite loops in bidirectional entity graphs.",
            "Custom JsonConverters customize serialization formats for specific types.",
            "JsonSerializerOptions should be configured once globally in Program.cs."
          ],
          proTip: "Never serialize raw Entity Framework navigation entities directly to the client; always project to clean DTOs (Data Transfer Objects) to avoid accidental circular loops and sensitive data leaks."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What base class should ASP.NET Core Web API controllers inherit from when they do not require Razor View engine support?", options: ["ControllerBase", "Controller", "ApiControllerBase", "HttpContextBase"], correctAnswer: 0 },
          { id: "q2", question: "What is the primary benefit of returning 'ActionResult<T>' instead of 'IActionResult' from a controller action?", options: ["It provides compile-time type safety for the returned data model while retaining the ability to return any HTTP status code", "It runs synchronously", "It disables routing", "It encrypts the payload"], correctAnswer: 0 },
          { id: "q3", question: "What behavior does the '[ApiController]' attribute automatically enforce when 'ModelState.IsValid' is false?", options: ["It immediately short-circuits the request and returns an HTTP 400 Bad Request with a ProblemDetails error payload", "It throws a NullReferenceException", "It restarts the web server", "It ignores the error and proceeds"], correctAnswer: 0 },
          { id: "q4", question: "Which HTTP request header does ASP.NET Core inspect during Content Negotiation to determine whether to return JSON or XML?", options: ["Accept", "Content-Type", "User-Agent", "Authorization"], correctAnswer: 0 },
          { id: "q5", question: "What HTTP status code is returned when 'ReturnHttpNotAcceptable = true' and the client requests a format that no registered formatter can produce?", options: ["406 Not Acceptable", "415 Unsupported Media Type", "400 Bad Request", "500 Internal Server Error"], correctAnswer: 0 },
          { id: "q6", question: "What is the primary performance benefit of System.Text.Json source generation introduced in modern .NET?", options: ["It generates compile-time serialization logic, eliminating runtime reflection allocations and enabling Native AOT", "It compresses files into zip format", "It converts JSON to SQL queries", "It reduces CPU clock speed"], correctAnswer: 0 },
          { id: "q7", question: "How can you prevent fatal infinite recursion crashes when serializing objects with bidirectional navigation references in System.Text.Json?", options: ["Set 'ReferenceHandler = ReferenceHandler.IgnoreCycles' in JsonSerializerOptions", "Use XML instead", "Delete the child objects", "Make all properties private"], correctAnswer: 0 },
          { id: "q8", question: "What helper method should be returned on a successful POST request to return an HTTP 201 status code and set the 'Location' header?", options: ["CreatedAtAction() or CreatedAtRoute()", "Ok()", "Accepted()", "Redirect()"], correctAnswer: 0 },
          { id: "q9", question: "What attribute is applied to a class to generate a compile-time JsonSerializerContext?", options: ["[JsonSerializable(typeof(T))]", "[Serializable]", "[DataContract]", "[JsonObject]"], correctAnswer: 0 },
          { id: "q10", question: "Which method in a custom 'JsonConverter<T>' is responsible for writing the object to the Utf8JsonWriter?", options: ["Write()", "Serialize()", "Export()", "Emit()"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "2. Advanced Routing, Route Constraints & API Versioning",
      detail: "Master URL routing and API lifecycle management: Attribute routing tokens ([controller], [action]), custom route constraints (IRouteConstraint), Dynamic Route Transformers (DynamicRouteValueTransformer), API Versioning strategies (Asp.Versioning.Mvc / Asp.Versioning.Http, URL Path /v1/, Query Parameter ?api-version=2.0, HTTP Headers X-Version, Media Type versioning), Sunset & Deprecation headers (RFC 8594), and Versioned Swagger/OpenAPI Explorer integration.",
      tags: ["Routing", "Route Constraints", "API Versioning", "Asp.Versioning", "Sunset Headers", "Swagger Versioning", "Dynamic Routing"],
      key: ["Attribute Routing & Constraints", "API Versioning Strategies (URL, Header, Query)", "RFC 8594 Sunset & Deprecation", "Versioned Swagger Explorer"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Zero-Downtime Breaking API Version Migration with Sunset Headers",
          "Managing a public SaaS API consumed by 10,000 third-party developer integrations: Transitioning from v1 (monolithic user payload) to v2 (fine-grained granular scopes). Using 'Asp.Versioning', endpoints support seamless URL path ('/api/v1/users') and header ('X-API-Version: 2.0') resolution. Deprecated v1 endpoints automatically emit RFC 8594 'Sunset: Wed, 11 Nov 2026 00:00:00 GMT' and 'Deprecation: true' headers, notifying third-party clients of scheduled decommissioning.",
          "Analogy: API Versioning is like electrical outlets across the globe. V1 is a 110V Type-A plug; V2 is a 230V Type-G plug. You don't burn down the building when upgrading the grid; you provide multi-plug universal sockets (Versioning Middleware) that gracefully support legacy appliances while encouraging adoption of modern high-power connections.",
          "// 1. Enterprise API Versioning Configuration in Program.cs (.NET 8)\nbuilder.Services.AddApiVersioning(options =>\n{\n    options.DefaultApiVersion = new ApiVersion(1, 0);\n    options.AssumeDefaultVersionWhenUnspecified = true;\n    options.ReportApiVersions = true; // Emits 'api-supported-versions' and 'api-deprecated-versions' headers!\n    options.ApiVersionReader = ApiVersionReader.Combine(\n        new UrlSegmentApiVersionReader(),\n        new HeaderApiVersionReader(\"X-Api-Version\"),\n        new QueryStringApiVersionReader(\"api-version\"));\n})\n.AddApiExplorer(options =>\n{\n    options.GroupNameFormat = \"'v'VVV\";\n    options.SubstituteApiVersionInUrl = true;\n});\n\n// 2. Controller Versioning with Sunset Deprecation Policy\n[ApiVersion(\"1.0\", Deprecated = true)]\n[ApiVersion(\"2.0\")]\n[Route(\"api/v{version:apiVersion}/orders\")]\npublic class OrdersController : ControllerBase\n{\n    [HttpGet]\n    [MapToApiVersion(\"1.0\")]\n    public IActionResult GetV1() => Ok(new { version = \"1.0 (Legacy)\" });\n\n    [HttpGet]\n    [MapToApiVersion(\"2.0\")]\n    public IActionResult GetV2() => Ok(new { version = \"2.0 (Modern)\" });\n}",
          "Pro tip: Always enable 'options.ReportApiVersions = true'. This automatically appends 'api-supported-versions' and 'api-deprecated-versions' HTTP response headers, allowing frontend clients to programmatically detect API lifecycle changes!"),
        DC("API Versioning in ASP.NET Core — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/web-api/versioning", "Microsoft Learn"),
        YT("API Versioning Done Right in .NET 8 — Nick Chapsas", "https://www.youtube.com/watch?v=2nptK_3pY70", "Nick Chapsas"),
        RD("ASP.NET Core API Versioning Guide — Code-Maze", "https://code-maze.com/aspnet-core-api-versioning/", "Code Maze")
      ],
      prac: [
        EX("Configure Asp.Versioning with URL and Header Readers", "https://github.com/dotnet/aspnet-api-versioning", "GitHub", "Versioning Practice"),
        CH("Build a Custom Slug Route Constraint with Regex Validation", "https://learn.microsoft.com/en-us/aspnet/core/fundamentals/routing", "Microsoft Learn", "Routing Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("RESTful API Design & Versioning in ASP.NET Core — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Route Templates & Built-In Constraints",
          subtitle: "Tokens, Optional Parameters, Defaults, and Inline Constraint Syntax",
          content: "ASP.NET Core routing matches incoming URL paths against route templates.\n\nRoute Template Syntax:\n1. Tokens: '[controller]' and '[action]' dynamically resolve to class and method names.\n2. Inline Route Constraints: Restrict route parameters by data type or format (e.g. '{id:int}', '{slug:minlength(3)}', '{guid:guid}', '{regex(^[a-z]+$)}').\n3. Disambiguation: If a request matches multiple routes, the routing engine selects the most specific constraint match.",
          codeSnippet: `// Advanced Route Constraints in Controllers
[Route("api/[controller]")]
public class ArticlesController : ControllerBase
{
    // Matches: /api/articles/123 (int)
    [HttpGet("{id:int:min(1)}")]
    public IActionResult GetById(int id) => Ok();

    // Matches: /api/articles/clean-code-guide (slug string)
    [HttpGet("{slug:alpha:minlength(3)}")]
    public IActionResult GetBySlug(string slug) => Ok();

    // Matches: /api/articles/by-date/2026/08/17
    [HttpGet("by-date/{date:datetime}")]
    public IActionResult GetByDate(DateTime date) => Ok();
}`,
          keyTakeaways: [
            "Route constraints prevent invalid parameters from matching endpoint actions.",
            "Inline constraints include :int, :guid, :datetime, :minlength, :range, :regex.",
            "Failed constraint matches return 404 Not Found rather than 400 Bad Request."
          ],
          proTip: "Do NOT use route constraints for business validation (e.g. checking if a user exists in the DB); route constraints are purely for routing disambiguation."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Custom Route Constraints (IRouteConstraint)",
          subtitle: "Validating Proprietary Token Formats and Localization Slugs",
          content: "When built-in constraints (:int, :guid) are insufficient, you can create custom route constraints by implementing 'IRouteConstraint'.\n\nImplementation Steps:\n1. Implement 'IRouteConstraint.Match(HttpContext?, IRouter?, string, RouteValueDictionary, RouteDirection)'.\n2. Register the constraint in 'Program.cs' via 'builder.Services.Configure<RouteOptions>(o => o.ConstraintMap.Add(\"myConstraint\", typeof(MyConstraint)))'.",
          codeSnippet: `// 1. Custom Constraint for Hexadecimal Color Codes
public class HexColorConstraint : IRouteConstraint
{
    public bool Match(
        HttpContext? httpContext, 
        IRouter? route, 
        string routeKey, 
        RouteValueDictionary values, 
        RouteDirection routeDirection)
    {
        if (values.TryGetValue(routeKey, out var value) && value is string hex)
        {
            return Regex.IsMatch(hex, "^[0-9a-fA-F]{6}$");
        }
        return false;
    }
}

// 2. Registration in Program.cs:
builder.Services.Configure<RouteOptions>(options =>
{
    options.ConstraintMap.Add("hexColor", typeof(HexColorConstraint));
});

// 3. Usage in Route: [HttpGet("themes/{color:hexColor}")]`,
          keyTakeaways: [
            "Custom route constraints implement IRouteConstraint.",
            "Registered globally in RouteOptions.ConstraintMap.",
            "Returns boolean indicating whether the current route value is a valid match."
          ],
          proTip: "Keep 'IRouteConstraint.Match' logic fast and non-blocking. Never make database or HTTP calls inside a route constraint, as it executes synchronously on every routing evaluation."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: The 4 API Versioning Strategies",
          subtitle: "URL Path, Query String, Request Header, and Media Type Versioning",
          content: "The official 'Asp.Versioning' package supports four distinct versioning mechanisms:\n\n1. URL Path Segment (e.g. '/api/v1/orders' vs '/api/v2/orders'): Most popular, highly cacheable, explicitly visible in URLs.\n2. Query String (e.g. '/api/orders?api-version=2.0'): Clean URLs with optional query fallback.\n3. Custom Request Header (e.g. 'X-Api-Version: 2.0'): Keeps URLs pristine; ideal for internal service-to-service communication.\n4. Media Type / Accept Header (e.g. 'Accept: application/json;v=2.0'): Strictly follows RESTful HATEOAS standards.",
          codeSnippet: `// Combining Multiple Version Readers in Program.cs
builder.Services.AddApiVersioning(options =>
{
    options.DefaultApiVersion = new ApiVersion(1, 0);
    options.AssumeDefaultVersionWhenUnspecified = true;
    options.ReportApiVersions = true;

    // Support URL Segment, Header, and Query String simultaneously:
    options.ApiVersionReader = ApiVersionReader.Combine(
        new UrlSegmentApiVersionReader(),
        new HeaderApiVersionReader("X-Api-Version"),
        new QueryStringApiVersionReader("api-version")
    );
});`,
          keyTakeaways: [
            "URL Path Segment is the most transparent and easily cached versioning scheme.",
            "ApiVersionReader.Combine allows supporting multiple versioning schemes concurrently.",
            "ReportApiVersions emits standard headers indicating supported and deprecated versions."
          ],
          proTip: "Use 'ApiVersionReader.Combine' during enterprise migrations so modern web clients can use URL segments while legacy mobile apps use headers."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Deprecation Policies & RFC 8594 Sunset Headers",
          subtitle: "Proactive API Decommissioning and Client Telemetry",
          content: "When deprecating old API versions, enterprise APIs must inform consumers of upcoming shutdowns before hard decommissioning.\n\nDeprecation Protocols:\n1. 'ApiVersion(\"1.0\", Deprecated = true)': Automatically includes '1.0' in the 'api-deprecated-versions' response header.\n2. RFC 8594 Sunset Header: Attaches a 'Sunset: <HTTP-Date>' header indicating the exact date and time the endpoint will be permanently terminated.\n3. Sunset Link Header: Links clients to migration documentation ('Link: <https://api.example.com/migration-guide>; rel=\"sunset\"').",
          codeSnippet: `// Action Filter for RFC 8594 Sunset Headers
public class SunsetHeaderFilter : IActionFilter
{
    private readonly DateTime _sunsetDate;
    public SunsetHeaderFilter(DateTime sunsetDate) => _sunsetDate = sunsetDate;

    public void OnActionExecuting(ActionExecutingContext context)
    {
        context.HttpContext.Response.Headers["Sunset"] = _sunsetDate.ToUniversalTime().ToString("r");
        context.HttpContext.Response.Headers["Deprecation"] = "true";
    }

    public void OnActionExecuted(ActionExecutedContext context) { }
}

// Controller Annotation:
[ApiVersion("1.0", Deprecated = true)]
[ServiceFilter(typeof(SunsetHeaderFilter))]
public class LegacyUsersController : ControllerBase { ... }`,
          keyTakeaways: [
            "Deprecated = true marks versions as obsolete in response headers.",
            "RFC 8594 Sunset header communicates exact decommissioning dates in standard HTTP format.",
            "Prevents abrupt breaking changes for external API consumers."
          ],
          proTip: "Configure monitoring alerts to track traffic hitting deprecated versions; once traffic drops to zero, safely delete the legacy controller code."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Versioned OpenAPI / Swagger Documentation",
          subtitle: "Asp.Versioning.Mvc.ApiExplorer and Multi-Version Swagger UI",
          content: "When APIs have multiple active versions (v1, v2, v3), Swagger must generate separate OpenAPI specifications for each version, complete with a top-right version dropdown in Swagger UI.\n\nIntegration Architecture:\n- 'AddApiExplorer()' integrates versioning metadata into API descriptions.\n- Configure 'SwaggerGen' with 'IApiVersionDescriptionProvider' to create a distinct Swagger document per discovered version.",
          codeSnippet: `// Multi-Version Swagger Configuration in Program.cs
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddTransient<IConfigureOptions<SwaggerGenOptions>, ConfigureSwaggerOptions>();
builder.Services.AddSwaggerGen();

// Configure Swagger UI Dropdown in Program.cs:
var apiVersionDescriptionProvider = app.Services.GetRequiredService<IApiVersionDescriptionProvider>();
app.UseSwaggerUI(options =>
{
    foreach (var description in apiVersionDescriptionProvider.ApiVersionDescriptions)
    {
        options.SwaggerEndpoint(
            $"/swagger/{description.GroupName}/swagger.json",
            $"My API {description.GroupName.ToUpperInvariant()} {(description.IsDeprecated ? "(Deprecated)" : "")}"
        );
    }
});`,
          keyTakeaways: [
            "ApiExplorer automatically groups endpoints by API version.",
            "Generates distinct swagger.json specs for v1, v2, and v3.",
            "Displays clean version selector dropdowns and marks deprecated endpoints in Swagger UI."
          ],
          proTip: "Set 'options.SubstituteApiVersionInUrl = true' in ApiExplorer so Swagger generates executable URLs with 'v1' or 'v2' substituted in place of '{version:apiVersion}'."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What happens when an incoming HTTP request does not satisfy an inline route constraint like '{id:int}'?", options: ["The routing engine skips the action, returning an HTTP 404 Not Found if no other route matches", "It returns an HTTP 500 Internal Server Error", "It converts the string to 0", "It crashes the application"], correctAnswer: 0 },
          { id: "q2", question: "Which interface must be implemented to create a custom route constraint in ASP.NET Core?", options: ["IRouteConstraint", "IActionFilter", "IRouteHandler", "IEndpointFilter"], correctAnswer: 0 },
          { id: "q3", question: "What is the most widely used and proxy-friendly API versioning strategy?", options: ["URL Path Segment (e.g. /api/v1/orders)", "Cookies", "IP Address Versioning", "User-Agent Header"], correctAnswer: 0 },
          { id: "q4", question: "What setting in 'AddApiVersioning' instructs ASP.NET Core to emit 'api-supported-versions' and 'api-deprecated-versions' response headers?", options: ["options.ReportApiVersions = true;", "options.EmitHeaders = true;", "options.EnableTelemetry = true;", "options.LogVersions = true;"], correctAnswer: 0 },
          { id: "q5", question: "What standard HTTP header specified by RFC 8594 is used to communicate the scheduled decommissioning date of a deprecated API endpoint?", options: ["Sunset", "Expires", "Decommission-Date", "Dead-After"], correctAnswer: 0 },
          { id: "q6", question: "How can an API support both URL segment versioning and Header versioning simultaneously in Asp.Versioning?", options: ["By using 'ApiVersionReader.Combine(new UrlSegmentApiVersionReader(), new HeaderApiVersionReader(\"X-Api-Version\"))'", "By writing two separate web apps", "By creating duplicate controllers", "It is impossible in .NET"], correctAnswer: 0 },
          { id: "q7", question: "What provider interface is injected to dynamically discover all registered API versions when configuring multi-version Swagger UI?", options: ["IApiVersionDescriptionProvider", "ISwaggerProvider", "IVersionContext", "IEndpointRouteBuilder"], correctAnswer: 0 },
          { id: "q8", question: "Why should you never execute slow asynchronous database calls inside a custom 'IRouteConstraint'?", options: ["Route constraints execute synchronously on the main thread during route matching for every request, creating severe performance bottlenecks", "Database connections are banned in C#", "Route constraints cannot access RAM", "It triggers an infinite loop"], correctAnswer: 0 },
          { id: "q9", question: "What attribute maps a controller action to a specific API version in a multi-version controller?", options: ["[MapToApiVersion(\"2.0\")]", "[Version(\"2.0\")]", "[ApiTarget(\"2.0\")]", "[RouteVersion(\"2.0\")]"], correctAnswer: 0 },
          { id: "q10", question: "What property in ApiExplorer configuration replaces the '{version:apiVersion}' token with actual version numbers in generated Swagger documentation?", options: ["options.SubstituteApiVersionInUrl = true;", "options.ReplaceTokens = true;", "options.InlineVersions = true;", "options.AutoFormat = true;"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. Model Binding, Custom Model Binders & Formatters",
      detail: "Master the ASP.NET Core data ingestion pipeline: Standard Model Binding sources ([FromRoute], [FromQuery], [FromBody], [FromForm], [FromHeader], [FromServices]), complex object graph construction, Custom Model Binders with IModelBinder and IModelBinderProvider, zero-allocation body streaming for multi-gigabyte file uploads using MultipartReader, and implementing custom Input/Output Formatters (MessagePack, CSV, BSON).",
      tags: ["Model Binding", "IModelBinder", "IModelBinderProvider", "MultipartReader", "Streaming Uploads", "InputFormatter", "OutputFormatter", "MessagePack"],
      key: ["Model Binding Sources & Pipeline", "Custom IModelBinder & Provider", "Zero-Allocation File Streaming (MultipartReader)", "Custom Formatters"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Multi-Gigabyte Medical DICOM Imaging Upload Service",
          "Building a radiology imaging PACS gateway: Hospital scanners upload 4GB high-resolution DICOM medical scan archives. Buffering entire files in RAM via standard 'IFormFile' causes catastrophic OutOfMemory (OOM) exceptions. Implementing zero-allocation streaming model binding with 'MultipartReader' and 'ArrayPool<byte>' streams raw file chunks directly to Azure Blob Storage / AWS S3 with under 15MB of RAM footprint.",
          "Analogy: Model Binding is like a bank teller processing deposits. If a customer hands over a check (JSON in body), cash (Query params), and ID card (Headers), the teller (Model Binder) validates each item, verifies the signatures, and binds them into a unified 'DepositReceipt' object for the backend accounting system.",
          "// 1. Custom IModelBinder: Parsing Comma-Separated Values (CSV) from Query String\npublic class CsvArrayModelBinder : IModelBinder\n{\n    public Task BindModelAsync(ModelBindingContext bindingContext)\n    {\n        var valueProviderResult = bindingContext.ValueProvider.GetValue(bindingContext.ModelName);\n        if (valueProviderResult == ValueProviderResult.None) return Task.CompletedTask;\n\n        var rawValue = valueProviderResult.FirstValue;\n        if (string.IsNullOrWhiteSpace(rawValue))\n        {\n            bindingContext.Result = ModelBindingResult.Success(Array.Empty<string>());\n            return Task.CompletedTask;\n        }\n\n        var parsed = rawValue.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);\n        bindingContext.Result = ModelBindingResult.Success(parsed);\n        return Task.CompletedTask;\n    }\n}\n\n// 2. High-Performance Zero-Allocation File Streaming with MultipartReader\n[HttpPost(\"upload-stream\")]\n[DisableFormValueModelBinding] // Disable memory buffering!\npublic async Task<IActionResult> StreamUpload()\n{\n    var boundary = HeaderUtilities.RemoveQuotes(MediaTypeHeaderValue.Parse(Request.ContentType).Boundary).Value;\n    var reader = new MultipartReader(boundary, Request.Body);\n    MultipartSection? section;\n\n    while ((section = await reader.ReadNextSectionAsync()) is not null)\n    {\n        if (ContentDispositionHeaderValue.TryParse(section.ContentDisposition, out var cd) && cd.IsFileDisposition())\n        {\n            using var targetStream = System.IO.File.Create($\"/storage/{cd.FileName.Value}\");\n            await section.Body.CopyToAsync(targetStream); // Stream directly to disk without RAM buffer!\n        }\n    }\n    return Ok(new { status = \"uploaded\" });\n}",
          "Pro tip: When handling multi-gigabyte file uploads, never use 'IFormFile' because ASP.NET Core buffers large form files to temporary disk and RAM. Always disable default model binding and use 'MultipartReader' to stream chunks directly to storage!"),
        DC("Model Binding in ASP.NET Core — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/mvc/models/model-binding", "Microsoft Learn"),
        YT("Custom Model Binders in ASP.NET Core — Raw Coding", "https://www.youtube.com/watch?v=kYJzXvR5_7E", "Raw Coding"),
        RD("Streaming Large File Uploads in ASP.NET Core — Microsoft Docs", "https://learn.microsoft.com/en-us/aspnet/core/mvc/models/file-uploads#upload-large-files-with-streaming", "Microsoft Docs")
      ],
      prac: [
        EX("Build a Custom Comma-Separated List Model Binder", "https://learn.microsoft.com/en-us/aspnet/core/mvc/models/custom-model-binding", "Microsoft Learn", "Binder Practice"),
        CH("Build a Streaming Multipart File Uploader with Hash Verification", "https://github.com/dotnet/AspNetCore.Docs", "GitHub", "Streaming Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("Advanced ASP.NET Core Model Binding & Serialization — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Model Binding Pipeline & Sources",
          subtitle: "ValueProviders, Formatter Binders, and Order of Evaluation",
          content: "Model Binding is the process of mapping data from HTTP requests (route, query string, form, headers, body) into strongly-typed C# objects and action parameters.\n\nBinding Sources & Order of Evaluation:\n1. '[FromForm]': Form data in the request body.\n2. '[FromRoute]': Route values from matched route templates.\n3. '[FromQuery]': Query string parameters in the URL.\n4. '[FromHeader]': HTTP request headers.\n5. '[FromBody]': Request body parsed via registered 'InputFormatter' (System.Text.Json).\n6. '[FromServices]': Resolved from the DI container.",
          codeSnippet: `// Explicit Model Binding Sources in Action
[HttpPost("users/{id:guid}/avatar")]
public async Task<IActionResult> UpdateAvatar(
    [FromRoute] Guid id,
    [FromHeader(Name = "X-Upload-Mode")] string uploadMode,
    [FromQuery] bool overwrite,
    [FromForm] IFormFile file,
    [FromServices] IAvatarService avatarService)
{
    await avatarService.ProcessAsync(id, uploadMode, overwrite, file);
    return NoContent();
}`,
          keyTakeaways: [
            "Model binding extracts values from Route, Query, Form, Header, Body, and Services.",
            "Explicit attributes prevent parameter hijacking and ambiguous binding.",
            "Only one parameter per action can be decorated with [FromBody] (the body stream is non-rewindable by default)."
          ],
          proTip: "By default, the HTTP request body stream can only be read once. If you need to read it multiple times (e.g. in logging middleware), call 'context.Request.EnableBuffering()' before reading."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Authoring Custom IModelBinder & IModelBinderProvider",
          subtitle: "Decrypting Tokens, Parsing Delimited Strings, and Polymorphic Records",
          content: "When models cannot be bound by standard convention, custom Model Binders provide full control over request data extraction.\n\nArchitecture:\n1. 'IModelBinder': Executes 'BindModelAsync(ModelBindingContext)' and calls 'bindingContext.Result = ModelBindingResult.Success(model)'.\n2. 'IModelBinderProvider': Inspects property types or custom attributes and returns the appropriate 'IModelBinder' instance.\n3. ModelBinder Providers are registered in 'MvcOptions.ModelBinderProviders.Insert(0, new MyModelBinderProvider())'.",
          codeSnippet: `// 1. Custom Model Binder Provider
public class CustomModelBinderProvider : IModelBinderProvider
{
    public IModelBinder? GetBinder(ModelBinderProviderContext context)
    {
        if (context.Metadata.ModelType == typeof(SecurityContextToken))
            return new BinderTypeModelBinder(typeof(SecurityTokenModelBinder));

        return null; // Fallback to standard binders
    }
}

// 2. Register in Program.cs at index 0:
builder.Services.AddControllers(options =>
{
    options.ModelBinderProviders.Insert(0, new CustomModelBinderProvider());
});`,
          keyTakeaways: [
            "IModelBinder parses raw values and sets ModelBindingResult.Success(model).",
            "IModelBinderProvider decides when to activate a specific binder based on type metadata.",
            "Custom providers should be inserted at index 0 in ModelBinderProviders."
          ],
          proTip: "Use custom model binders to automatically decrypt sensitive query tokens or bind custom strongly-typed IDs (like 'UserId(Guid Value)') directly in controller parameters."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Zero-Allocation Large File Streaming",
          subtitle: "MultipartReader, Form Value Disabling, and Avoiding RAM Exhaustion",
          content: "Standard ASP.NET Core 'IFormFile' model binding buffers incoming files to temporary disk files ('%TEMP%') or memory buffers. For high-volume multi-gigabyte uploads, this triggers high disk I/O, server throttling, and GC memory pressure.\n\nStreaming Pattern:\n1. Disable Form Binding: Use a custom resource filter or attribute '[DisableFormValueModelBinding]' to prevent ASP.NET Core from parsing the body.\n2. Stream with 'MultipartReader': Read MIME sections iteratively as raw data streams and pipe directly to cloud blob storage.",
          codeSnippet: `// Streaming Pattern Architecture:
// Incoming Stream -> [MultipartReader] -> [Direct Pipe to Azure Blob / S3] -> 200 OK
// Zero Temporary Disk I/O | Zero RAM Buffer allocations (<15MB RAM total)`,
          keyTakeaways: [
            "IFormFile buffers files to disk/RAM, making it unsuitable for multi-gigabyte files.",
            "MultipartReader streams MIME sections directly to storage targets with constant low memory.",
            "Requires disabling default form binding via custom resource filters."
          ],
          proTip: "Set 'KestrelServerLimits.MaxRequestBodySize = null' or apply '[RequestSizeLimit(524288000)]' (500MB) on upload endpoints to allow large payloads without Kestrel 413 Payload Too Large rejections."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Custom Input and Output Formatters",
          subtitle: "MessagePack, Protobuf, BSON, and Binary Media Types",
          content: "Formatters handle serialization and deserialization of request bodies ('InputFormatter') and response bodies ('OutputFormatter') based on MIME types.\n\nCreating a Custom Formatter:\n1. Inherit from 'TextInputFormatter' (for text formats like CSV/TSV) or 'OutputFormatter' / 'InputFormatter' (for binary formats like MessagePack/Protobuf).\n2. Register supported media types in constructor: 'SupportedMediaTypes.Add(MediaTypeHeaderValue.Parse(\"text/csv\"))'.\n3. Implement 'ReadRequestBodyAsync' and 'WriteResponseBodyAsync'.",
          codeSnippet: `// Custom CSV Output Formatter
public class CsvOutputFormatter : TextInputFormatter
{
    public CsvOutputFormatter()
    {
        SupportedMediaTypes.Add(MediaTypeHeaderValue.Parse("text/csv"));
        SupportedEncodings.Add(Encoding.UTF8);
    }

    protected override bool CanWriteType(Type? type) => typeof(IEnumerable<IExportable>).IsAssignableFrom(type);

    public override async Task WriteResponseBodyAsync(OutputFormatterWriteContext context, Encoding selectedEncoding)
    {
        var response = context.HttpContext.Response;
        var buffer = new StringBuilder();
        if (context.Object is IEnumerable<IExportable> items)
        {
            foreach (var item in items) buffer.AppendLine(item.ToCsvRow());
        }
        await response.WriteAsync(buffer.ToString(), selectedEncoding);
    }
}`,
          keyTakeaways: [
            "InputFormatters deserialize request bodies; OutputFormatters serialize response bodies.",
            "Formatters declare SupportedMediaTypes (e.g. application/x-msgpack, text/csv).",
            "Enables plug-and-play polyglot serialization for specialized protocols."
          ],
          proTip: "Use MessagePack formatters for internal high-throughput microservice communication to achieve 5x faster serialization and 70% smaller network payloads compared to JSON."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Body Buffering & EnableBuffering Mechanics",
          subtitle: "Multi-Read Request Streams for Audit Logging and Cryptographic Verification",
          content: "Under standard Kestrel hosting, the 'HttpRequest.Body' is a forward-only stream. Attempting to seek backwards ('stream.Position = 0') throws a 'NotSupportedException'.\n\nEnableBuffering Solution:\n- Calling 'context.Request.EnableBuffering()' intercepts the body stream with a rewindable 'FileBufferingReadStream'.\n- Memory Threshold: Buffers in RAM up to 30KB; payloads larger than 30KB are automatically spooled to an ephemeral temporary disk buffer to preserve server memory.\n- Allows middleware to read the body for HMAC hashing or audit logging, rewind 'Position = 0', and let downstream controllers read it again.",
          codeSnippet: `// Middleware Reading Request Body with EnableBuffering
public async Task InvokeAsync(HttpContext context, RequestDelegate next)
{
    context.Request.EnableBuffering(); // Enable seeking!

    using (var reader = new StreamReader(context.Request.Body, Encoding.UTF8, leaveOpen: true))
    {
        var body = await reader.ReadToEndAsync();
        Console.WriteLine($"Raw Request Body: {body}");

        context.Request.Body.Position = 0; // CRUCIAL: Rewind for controller model binder!
    }

    await next(context); // Proceed downstream
}`,
          keyTakeaways: [
            "HttpRequest.Body is forward-only by default to prevent memory overhead.",
            "EnableBuffering() swaps the stream with a rewindable FileBufferingReadStream.",
            "Always rewind 'stream.Position = 0' after reading in middleware."
          ],
          proTip: "Always pass 'leaveOpen: true' to 'StreamReader' when reading buffered request streams in middleware so the underlying stream is not prematurely closed before reaching the controller!"
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Why can only ONE parameter in a controller action be decorated with the '[FromBody]' attribute?", options: ["The HTTP request body is a forward-only stream that is consumed entirely by the registered InputFormatter during the first read", "C# does not allow multiple parameters", "JSON cannot store more than one type", "Kestrel only supports 1 parameter"], correctAnswer: 0 },
          { id: "q2", question: "Why is 'IFormFile' unsuitable for multi-gigabyte file uploads in high-throughput production services?", options: ["It buffers the entire file to temporary server disk and RAM, causing heavy disk I/O, latency, and memory spikes", "It only works on Windows", "It truncates files at 10MB", "It does not support HTTPS"], correctAnswer: 0 },
          { id: "q3", question: "What class from Microsoft.AspNetCore.WebUtilities is used to stream large multipart/form-data uploads with near-zero memory footprint?", options: ["MultipartReader", "BinaryReader", "FileStream", "BufferedStream"], correctAnswer: 0 },
          { id: "q4", question: "What interface must be implemented to create a custom Model Binder in ASP.NET Core?", options: ["IModelBinder", "IActionFilter", "IFormatter", "IModelProvider"], correctAnswer: 0 },
          { id: "q5", question: "What method must be invoked on 'HttpContext.Request' before reading the body in middleware if downstream controllers also need to read the body?", options: ["context.Request.EnableBuffering();", "context.Request.Rewind();", "context.Request.Save();", "context.Request.Clone();"], correctAnswer: 0 },
          { id: "q6", question: "What must you do after reading a buffered request stream in custom middleware before calling 'await next(context)'?", options: ["Reset 'context.Request.Body.Position = 0;'", "Dispose the stream", "Close the HTTP connection", "Call Flush()"], correctAnswer: 0 },
          { id: "q7", question: "Which base class should be inherited when implementing a custom text-based formatter (like CSV or TSV)?", options: ["TextInputFormatter", "JsonConverter", "BinaryFormatter", "StreamFormatter"], correctAnswer: 0 },
          { id: "q8", question: "What attribute allows pulling an action parameter directly from an HTTP request header?", options: ["[FromHeader]", "[FromRoute]", "[FromQuery]", "[FromBody]"], correctAnswer: 0 },
          { id: "q9", question: "What occurs if you attempt to seek ('stream.Position = 0') on HttpRequest.Body without first calling 'EnableBuffering()'?", options: ["It throws a NotSupportedException", "It restarts Kestrel", "It returns null", "It deletes the file"], correctAnswer: 0 },
          { id: "q10", question: "Why should you pass 'leaveOpen: true' when creating a StreamReader over HttpRequest.Body in middleware?", options: ["To prevent the StreamReader from disposing and closing the underlying request stream when the reader is disposed", "To enable compression", "To speed up async reads", "To bypass authentication"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "4. Validation Pipeline & Standardized Error Handling (RFC 7807 / RFC 9457)",
      detail: "Master enterprise validation pipelines and standardized error handling: FluentValidation architecture (IValidator<T>, RuleSet, cascade modes, asynchronous validation, custom property validators), RFC 7807 / RFC 9457 ProblemDetails standardization, modern .NET 8 IExceptionHandler & IProblemDetailsService, Global Exception Handling Middleware vs Action Filters, and structured machine-readable error responses with trace IDs.",
      tags: ["Validation", "FluentValidation", "ProblemDetails", "RFC 7807", "RFC 9457", "IExceptionHandler", "IProblemDetailsService", "Global Error Handling"],
      key: ["FluentValidation Architecture", "RFC 7807 / 9457 ProblemDetails", "IExceptionHandler (.NET 8)", "Global Exception Middleware"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Standardized Enterprise Banking RFC 7807 ProblemDetails Error Engine",
          "Building a regulated Open Banking API: Payment submissions must adhere to strict validation and produce uniform machine-readable error contracts. Replacing inconsistent try-catch blocks with FluentValidation and .NET 8's 'IExceptionHandler' guarantees that every validation failure (400), unauthorized access (403), or unexpected server crash (500) returns a compliant RFC 7807 'ProblemDetails' JSON object containing error codes, invalid field paths, and correlation trace IDs.",
          "Analogy: ProblemDetails (RFC 7807) is like a standardized medical diagnostic report. Instead of an emergency room doctor scribbling random illegible notes on napkins (arbitrary JSON error formats like '{ err: \"bad\" }' or '{ message: \"fail\" }'), the hospital issues a standardized diagnostic form with Title, Status Code, Detailed Symptoms, and Case File Number (TraceId).",
          "// 1. FluentValidation Validator with Async DB Uniqueness Rule & Cascade Mode\npublic class CreateUserRequestValidator : AbstractValidator<CreateUserRequest>\n{\n    public CreateUserRequestValidator(IUserRepository userRepo)\n    {\n        ClassLevelCascadeMode = CascadeMode.Stop;\n\n        RuleFor(x => x.Email)\n            .NotEmpty().WithMessage(\"Email is required.\")\n            .EmailAddress().WithMessage(\"Invalid email address format.\")\n            .MustAsync(async (email, ct) => !await userRepo.ExistsByEmailAsync(email, ct))\n            .WithMessage(\"Email address is already registered.\");\n\n        RuleFor(x => x.Password)\n            .NotEmpty()\n            .MinimumLength(8).WithMessage(\"Password must be at least 8 characters.\")\n            .Matches(@\"[A-Z]\").WithMessage(\"Password must contain at least one uppercase letter.\")\n            .Matches(@\"[0-9]\").WithMessage(\"Password must contain at least one number.\");\n    }\n}\n\n// 2. Modern .NET 8 IExceptionHandler Implementation\npublic class GlobalExceptionHandler : IExceptionHandler\n{\n    private readonly IProblemDetailsService _problemDetailsService;\n    private readonly ILogger<GlobalExceptionHandler> _logger;\n\n    public GlobalExceptionHandler(IProblemDetailsService problemDetailsService, ILogger<GlobalExceptionHandler> logger)\n    {\n        _problemDetailsService = problemDetailsService;\n        _logger = logger;\n    }\n\n    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken ct)\n    {\n        _logger.LogError(exception, \"Unhandled exception occurred: {Message}\", exception.Message);\n\n        httpContext.Response.StatusCode = exception switch\n        {\n            BadHttpRequestException or ValidationException => StatusCodes.Status400BadRequest,\n            KeyNotFoundException => StatusCodes.Status404NotFound,\n            UnauthorizedAccessException => StatusCodes.Status401Unauthorized,\n            _ => StatusCodes.Status500InternalServerError\n        };\n\n        return await _problemDetailsService.TryWriteAsync(new ProblemDetailsContext\n        {\n            HttpContext = httpContext,\n            ProblemDetails = new ProblemDetails\n            {\n                Status = httpContext.Response.StatusCode,\n                Title = \"An error occurred while processing your request\",\n                Detail = exception.Message,\n                Type = $\"https://httpstatuses.io/{httpContext.Response.StatusCode}\",\n                Extensions = { [\"traceId\"] = httpContext.TraceIdentifier }\n            }\n        });\n    }\n}",
          "Pro tip: In .NET 8+, register 'builder.Services.AddExceptionHandler<GlobalExceptionHandler>()' and 'builder.Services.AddProblemDetails()', then call 'app.UseExceptionHandler()' without parameters in Program.cs. This replaces legacy error handling middleware with clean, standardized, DI-activated handlers!"),
        DC("Handle Errors in ASP.NET Core — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/fundamentals/error-handling", "Microsoft Learn"),
        YT("Global Error Handling in .NET 8 with IExceptionHandler — Nick Chapsas", "https://www.youtube.com/watch?v=gOXGTuE_Hio", "Nick Chapsas"),
        RD("RFC 7807 Problem Details for HTTP APIs — IETF", "https://datatracker.ietf.org/doc/html/rfc7807", "IETF Standard")
      ],
      prac: [
        EX("Implement FluentValidation with Automatic Endpoint Validation", "https://docs.fluentvalidation.net/en/latest/aspnet.html", "FluentValidation", "Validation Practice"),
        CH("Build a Standardized RFC 7807 Exception Engine with .NET 8 IExceptionHandler", "https://learn.microsoft.com/en-us/aspnet/core/fundamentals/error-handling#iexceptionhandler", "Microsoft Learn", "Architecture Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("API Design & Error Handling in .NET — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: FluentValidation vs DataAnnotations",
          subtitle: "Separation of Concerns, Complex Business Rules, and Async Validation",
          content: "While DataAnnotations (e.g. '[Required]', '[StringLength]') embed validation rules directly on DTO properties, FluentValidation decouples validation rules into dedicated validator classes.\n\nWhy FluentValidation Wins in Enterprise Architecture:\n1. Clean Domain Models: DTOs remain pure data containers without cluttered attribute metadata.\n2. Complex & Conditional Rules: Supports '.When(x => x.IsCorporate, () => { ... })' and rule chaining.\n3. Async Database Validation: Supports asynchronous rules (e.g. checking if an email or tax ID is unique in SQL) via '.MustAsync()'.\n4. Reusable RuleSets: Allows validating partial subsets of properties for different workflow steps.",
          codeSnippet: `// FluentValidation Complex Conditional Rules
public class OrderValidator : AbstractValidator<OrderDto>
{
    public OrderValidator()
    {
        RuleFor(o => o.TotalAmount).GreaterThan(0);

        // Conditional validation based on payment method:
        When(o => o.PaymentMethod == PaymentType.CreditCard, () =>
        {
            RuleFor(o => o.CardNumber).CreditCard().NotEmpty();
            RuleFor(o => o.Cvv).Matches(@"^[0-9]{3,4}$");
        });
    }
}`,
          keyTakeaways: [
            "FluentValidation separates validation logic from data contracts.",
            "Supports asynchronous database checks via MustAsync.",
            "Provides fluent conditional validation using When() and Unless()."
          ],
          proTip: "Use 'CascadeMode.Stop' on validator rules so validation stops immediately on the first failed check for a property, preventing redundant expensive regex or database checks."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The RFC 7807 / RFC 9457 ProblemDetails Specification",
          subtitle: "Standardized Machine-Readable HTTP API Error Formats",
          content: "RFC 7807 (and updated RFC 9457) defines a standard JSON schema for returning error details from HTTP APIs.\n\nStandard ProblemDetails JSON Properties:\n1. 'type': A URI reference identifying the error type (e.g. 'https://example.com/errors/insufficient-funds').\n2. 'title': A short, human-readable summary of the problem type.\n3. 'status': The HTTP status code (e.g. 400, 404, 500).\n4. 'detail': A human-readable explanation specific to this occurrence of the problem.\n5. 'instance': A URI reference identifying the specific endpoint instance that failed.\n6. 'extensions': Custom key-value pairs (e.g. 'traceId', 'invalidParams', 'errorCode').",
          codeSnippet: `// Example RFC 7807 Standard Error JSON Payload:
// {
//   "type": "https://api.example.com/errors/validation-failed",
//   "title": "One or more validation errors occurred.",
//   "status": 400,
//   "detail": "The supplied payload contained 2 invalid fields.",
//   "instance": "/api/v1/users",
//   "traceId": "00-4bf92f3577b34da6a3ce929d0e0e4736-00",
//   "errors": {
//     "Email": ["Email is already registered."],
//     "Password": ["Password must contain at least one number."]
//   }
// }`,
          keyTakeaways: [
            "RFC 7807 eliminates fragmented and inconsistent error response shapes.",
            "Contains standard fields: type, title, status, detail, instance.",
            "Extensions dictionary stores custom application metadata (traceId, error codes)."
          ],
          proTip: "Call 'builder.Services.AddProblemDetails()' in Program.cs to automatically enable RFC 7807 standardized responses for all built-in HTTP status codes and unhandled errors."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Modern .NET 8 IExceptionHandler",
          subtitle: "Replacing Legacy Error Middleware with Dependency-Injected Handlers",
          content: "Prior to .NET 8, centralized error handling required custom middleware with try-catch blocks. .NET 8 introduced 'IExceptionHandler', a modern, composable interface for error handling.\n\nHow IExceptionHandler Works:\n1. Implement 'IExceptionHandler.TryHandleAsync(HttpContext, Exception, CancellationToken)'.\n2. Inspect exception type, log structured diagnostics, and write a ProblemDetails response.\n3. Return 'true' if the exception was handled, or 'false' to pass it to the next registered exception handler in the chain.\n4. Handlers are activated automatically by 'app.UseExceptionHandler()'.",
          codeSnippet: `// Registering Multiple Chained Exception Handlers in Program.cs
builder.Services.AddExceptionHandler<ValidationExceptionHandler>();
builder.Services.AddExceptionHandler<DatabaseExceptionHandler>();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>(); // Fallback 500 handler
builder.Services.AddProblemDetails();

var app = builder.Build();
app.UseExceptionHandler(); // Clean parameterless middleware!`,
          keyTakeaways: [
            "IExceptionHandler is the modern .NET 8 standard for centralized error handling.",
            "Multiple exception handlers can be chained in order of specificity.",
            "Returning 'true' marks the error as handled; 'false' passes to next handler."
          ],
          proTip: "Chain specialized handlers (e.g. 'ValidationExceptionHandler') before your generic fallback handler so business exceptions return 400/404 before reaching generic 500 handlers."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: IProblemDetailsService & Custom Error Customizers",
          subtitle: "Centralized Formatting, OpenTelemetry TraceIDs, and Sensitive Data Redaction",
          content: "ASP.NET Core provides 'IProblemDetailsService' to write ProblemDetails instances to the HTTP response stream.\n\nCustomizing ProblemDetails Globally:\n- Use 'builder.Services.AddProblemDetails(options => options.CustomizeProblemDetails = ctx => ...)' to append global extensions (like 'traceId', 'environment', and server timestamp) to EVERY error response automatically.\n- Protect sensitive internals: In production, ensure stack traces and internal SQL exceptions are NEVER exposed in the 'detail' field.",
          codeSnippet: `// Centralized ProblemDetails Customization in Program.cs
builder.Services.AddProblemDetails(options =>
{
    options.CustomizeProblemDetails = context =>
    {
        // Automatically inject W3C Trace Identifier into all errors:
        context.ProblemDetails.Extensions["traceId"] = context.HttpContext.TraceIdentifier;
        context.ProblemDetails.Extensions["serverTime"] = DateTime.UtcNow;

        // Strip stack traces in Production:
        if (!context.HttpContext.RequestServices.GetRequiredService<IHostEnvironment>().IsDevelopment())
        {
            if (context.ProblemDetails.Status == 500)
            {
                context.ProblemDetails.Detail = "An unexpected server error occurred. Please contact support.";
            }
        }
    };
});`,
          keyTakeaways: [
            "CustomizeProblemDetails attaches global properties (traceId, serverTime) to all errors.",
            "Automatically sanitizes internal error details in production environments.",
            "Wired directly into IProblemDetailsService and UseExceptionHandler."
          ],
          proTip: "Never return 'exception.ToString()' in production error responses, as stack traces expose internal database table names, source code paths, and third-party library versions to attackers."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Exception Filters vs Middleware",
          subtitle: "Action-Level Interception vs Full Pipeline Coverage",
          content: "Understanding the fundamental architectural difference between Exception Filters and Exception Middleware:\n\n1. Exception Filters ('IExceptionFilter'):\n- Run inside the MVC filter pipeline. ONLY catch exceptions thrown inside Controllers or Action Filters.\n- CANNOT catch exceptions thrown in routing, authentication, CORS, or middleware.\n\n2. Exception Middleware / IExceptionHandler:\n- Sits at the top of the entire HTTP pipeline. Catches ANY exception thrown anywhere in the application lifecycle.\n- Recommended by Microsoft as the sole global error handling mechanism for modern Web APIs.",
          codeSnippet: `// Architectural Pipeline Scope Comparison:
// Middleware:        [ExceptionHandler] -> [CORS] -> [AuthN] -> [Routing] -> [MVC Controller]
// Exception Filter:                                                      [ExceptionFilter] (Only wraps Controller!)`,
          keyTakeaways: [
            "Exception filters only catch errors inside MVC controller action invocations.",
            "Exception middleware catches unhandled exceptions across the entire HTTP request lifecycle.",
            "Always use IExceptionHandler / UseExceptionHandler for global API error handling."
          ],
          proTip: "Reserve Exception Filters only when you need to handle errors specific to a single controller or action using custom attribute decorators; use IExceptionHandler for everything else."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary advantage of FluentValidation over DataAnnotations in clean architecture?", options: ["It cleanly separates validation logic from DTO models and supports complex asynchronous database validation rules", "It makes the database 2x faster", "It converts JSON to HTML", "It removes the need for C# compiler"], correctAnswer: 0 },
          { id: "q2", question: "What IETF standard specification defines a standardized machine-readable JSON format for HTTP API error responses?", options: ["RFC 7807 (and RFC 9457) Problem Details", "RFC 2616 HTTP/1.1", "RFC 7519 JWT", "RFC 6455 WebSockets"], correctAnswer: 0 },
          { id: "q3", question: "What new interface was introduced in .NET 8 for centralized, dependency-injected global exception handling?", options: ["IExceptionHandler", "IErrorFilter", "ITryCatchHandler", "IProblemFilter"], correctAnswer: 0 },
          { id: "q4", question: "What should an 'IExceptionHandler.TryHandleAsync()' method return if it successfully handles an exception and writes an HTTP response?", options: ["ValueTask<bool> returning true", "false", "null", "Task.CompletedTask"], correctAnswer: 0 },
          { id: "q5", question: "Why is Exception Handling Middleware superior to MVC Exception Filters for global error handling?", options: ["Middleware wraps the entire HTTP pipeline and catches exceptions thrown in routing, authentication, CORS, and controllers, whereas filters only catch controller errors", "Middleware is written in C++", "Filters cannot return JSON", "There is no difference"], correctAnswer: 0 },
          { id: "q6", question: "Why must internal exception stack traces and SQL query strings NEVER be returned in production ProblemDetails responses?", options: ["They expose internal database schema names, file paths, and software versions, creating severe security vulnerabilities", "It slows down the network", "JSON cannot serialize stack traces", "It crashes the client browser"], correctAnswer: 0 },
          { id: "q7", question: "What method on a FluentValidation rule enables executing asynchronous validation logic (like querying a database)?", options: [".MustAsync()", ".CheckDb()", ".ValidateAsync()", ".RunParallel()"], correctAnswer: 0 },
          { id: "q8", question: "What method should be called on 'builder.Services' in Program.cs to enable standardized ProblemDetails generation across ASP.NET Core?", options: ["builder.Services.AddProblemDetails()", "builder.Services.AddErrors()", "builder.Services.AddRFC()", "builder.Services.AddDiagnostics()"], correctAnswer: 0 },
          { id: "q9", question: "What standard field in RFC 7807 contains a URI reference identifying the specific error category or type?", options: ["type", "title", "detail", "instance"], correctAnswer: 0 },
          { id: "q10", question: "How can you append custom metadata (like 'traceId' or 'errorCode') to a ProblemDetails object?", options: ["By adding key-value entries to the 'ProblemDetails.Extensions' dictionary", "By modifying the C# runtime", "By sending a second HTTP request", "By appending it to the URL"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
