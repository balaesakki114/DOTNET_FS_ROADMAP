import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO } from "./aspnetHelpers";

export const ASPNET_PHASE_3: Phase = {
  label: "Phase 3 — Security, Authentication, Authorization & Data Protection",
  subs: [
    {
      title: "1. Authentication Architecture & JWT (JSON Web Tokens)",
      detail: "Master modern API authentication architecture: Authentication Schemes and Handlers (AddAuthentication, AddJwtBearer), JWT token anatomy (Header, Payload, Cryptographic Signature), Symmetric (HMAC-SHA256) vs Asymmetric (RSA/ECDSA/JWKS) signature validation, Token lifetimes, Clock Skew configuration, Refresh Token rotation with HttpOnly secure SameSite cookies, and OAuth2 / OpenID Connect (OIDC) identity provider integration (Auth0, Duende IdentityServer, Microsoft Entra ID).",
      tags: ["Authentication", "JWT", "AddJwtBearer", "Tokens", "Refresh Tokens", "OAuth2", "OIDC", "JWKS", "Cryptography"],
      key: ["JWT Anatomy & Signature Verification", "AddJwtBearer Scheme Configuration", "Refresh Token Rotation Pattern", "JWKS Asymmetric Key Discovery"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Zero-Trust Microservice JWT Authentication with JWKS Key Rotation",
          "Architecting identity for a multi-cloud fintech banking core: Front-facing gateways authenticate user logins against an OpenID Connect identity provider (OIDC/Entra ID). The API Gateway issues short-lived 15-minute asymmetric RSA-signed JWTs. Downstream microservices validate tokens locally without calling the identity server on every request by pulling public JSON Web Key Sets (JWKS) and caching them in memory with automated key rotation. Secure refresh tokens stored in HttpOnly, SameSite=Strict cookies rotate automatically to prevent replay attacks.",
          "Analogy: Authentication is like a VIP concert wristband: The box office (Identity Server) verifies your driver's license (Login Credentials) and fastens an encrypted tamper-proof wristband with a holographic stamp (JWT with RSA Signature) onto your arm. Security guards at stage doors (API Microservices) don't need to call the box office every time; they simply inspect the holographic signature with their UV light (JWKS Public Key) and verify the expiration timestamp.",
          "// 1. Production AddJwtBearer Setup with Asymmetric Validation in Program.cs\nbuilder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)\n    .AddJwtBearer(options =>\n    {\n        options.Authority = \"https://identity.enterprise.com\"; // OIDC Provider\n        options.Audience = \"api://fintech-gateway\";\n        options.RequireHttpsMetadata = true;\n        options.SaveToken = true;\n        options.TokenValidationParameters = new TokenValidationParameters\n        {\n            ValidateIssuer = true,\n            ValidIssuer = \"https://identity.enterprise.com\",\n            ValidateAudience = true,\n            ValidAudience = \"api://fintech-gateway\",\n            ValidateLifetime = true,\n            ClockSkew = TimeSpan.FromSeconds(30), // Reduce default 5min clock skew!\n            ValidateIssuerSigningKey = true,\n            RequireSignedTokens = true\n        };\n    });\n\n// 2. Cryptographic JWT Token Generation Utility\npublic string GenerateAccessToken(User user, RsaSecurityKey privateKey)\n{\n    var tokenHandler = new JsonWebTokenHandler();\n    var claims = new[]\n    {\n        new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),\n        new Claim(JwtRegisteredClaimNames.Email, user.Email),\n        new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString(\"N\")),\n        new Claim(\"tenant_id\", user.TenantId)\n    };\n\n    var descriptor = new SecurityTokenDescriptor\n    {\n        Subject = new ClaimsIdentity(claims),\n        Expires = DateTime.UtcNow.AddMinutes(15),\n        SigningCredentials = new SigningCredentials(privateKey, SecurityAlgorithms.RsaSha256)\n    };\n    return tokenHandler.CreateToken(descriptor);\n}",
          "Pro tip: Always reduce 'TokenValidationParameters.ClockSkew' from the default 5 minutes down to 30 seconds or 'TimeSpan.Zero'. Otherwise, expired tokens will continue to be accepted for up to 5 full minutes after their designated expiration time!"),
        DC("Overview of ASP.NET Core Authentication — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/security/authentication/", "Microsoft Learn"),
        YT("JWT Authentication in ASP.NET Core (.NET 8) — Nick Chapsas", "https://www.youtube.com/watch?v=mgeuh8ybE4Q", "Nick Chapsas"),
        RD("Refresh Token Rotation with ASP.NET Core — Code-Maze", "https://code-maze.com/using-refresh-tokens-in-asp-net-core-web-api/", "Code Maze")
      ],
      prac: [
        EX("Implement JWT Bearer Authentication with Refresh Tokens", "https://github.com/dotnet/AspNetCore.Docs", "GitHub", "Auth Practice"),
        CH("Build a Secure OIDC / OAuth2 Integration with Asymmetric JWKS Keys", "https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity", "Microsoft Learn", "Security Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("Securing ASP.NET Core Web APIs with JWT & OAuth — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Anatomy of a JSON Web Token (JWT)",
          subtitle: "Base64Url Encoding, Claims Payloads, and Cryptographic Signatures",
          content: "A JSON Web Token (JWT) is a compact, URL-safe means of representing claims to be transferred between two parties.\n\nStructure of a JWT (Separated by dots '.'):\n1. Header: Specifies the token type ('JWT') and cryptographic signing algorithm (e.g. 'alg: RS256' or 'alg: HS256').\n2. Payload (Claims): Contains standard claims (sub, iss, aud, exp, nbf, iat, jti) and custom application claims (role, tenant_id).\n3. Signature: Cryptographic hash calculated over Base64Url(Header) + '.' + Base64Url(Payload) using a private key. Any tampering with claims invalidates the signature immediately.",
          codeSnippet: `// Standard JWT Claims Definition:
// Header:    { "alg": "RS256", "typ": "JWT" }
// Payload:   { 
//              "sub": "usr_9981", 
//              "iss": "https://auth.company.com", 
//              "aud": "api://sales", 
//              "exp": 1776512400,
//              "scope": "orders.read orders.write"
//            }
// Signature: RSA-SHA256(Base64Url(Header) + "." + Base64Url(Payload), PrivateKey)`,
          keyTakeaways: [
            "JWTs consist of three parts: Header, Payload, and Signature.",
            "Payload claims are Base64Url encoded, NOT encrypted — never store passwords or secrets in JWT claims.",
            "The signature guarantees token integrity and authenticity."
          ],
          proTip: "Never put sensitive confidential data (like social security numbers or API secrets) into JWT claims because anyone with the token can decode the Base64 payload in plaintext."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: AddJwtBearer Pipeline Architecture",
          subtitle: "Authentication Handlers, TokenValidationParameters, and Clock Skew",
          content: "In ASP.NET Core, 'AddJwtBearer' hooks into the authentication middleware to extract the 'Bearer <token>' string from the 'Authorization' HTTP header and validate it against 'TokenValidationParameters'.\n\nValidation Checklist:\n1. Issuer & Audience: Ensures the token was generated by a trusted authority and intended for this specific API.\n2. Expiration (exp): Verifies current UTC time < expiration timestamp + ClockSkew.\n3. Signature: Cryptographically verifies signature using the configured SecurityKey or discovery endpoint (JWKS).\n4. Principal Creation: On success, transforms JWT claims into a populated 'ClaimsPrincipal' accessible via 'HttpContext.User'.",
          codeSnippet: `// TokenValidationParameters Configuration
services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = "https://auth.mycompany.com",
            ValidateAudience = true,
            ValidAudience = "api://finance",
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(30), // Prevent 5-minute extension!
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
            ValidateIssuerSigningKey = true
        };
    });`,
          keyTakeaways: [
            "AddJwtBearer extracts the bearer token from the Authorization header.",
            "TokenValidationParameters enforces issuer, audience, lifetime, and signing keys.",
            "Successfully validated tokens hydrate 'HttpContext.User' (ClaimsPrincipal)."
          ],
          proTip: "Always use 'JsonWebTokenHandler' (the modern high-performance handler in Microsoft.IdentityModel.JsonWebTokens) instead of the legacy 'JwtSecurityTokenHandler' for 30% faster token parsing."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Symmetric vs Asymmetric Signatures & JWKS",
          subtitle: "HMAC-SHA256 vs RSA-256 and JSON Web Key Sets Discovery",
          content: "Understanding the difference between symmetric and asymmetric signing algorithms is critical for distributed microservices:\n\n1. Symmetric (HS256):\n- The same secret string is used to BOTH sign and verify tokens.\n- Major Risk: Every single microservice that verifies tokens must possess the secret key. If one service is compromised, attackers can forge tokens for all services.\n\n2. Asymmetric (RS256 / ES256 / JWKS):\n- The Identity Provider uses a Private Key to sign tokens. Microservices use only the Public Key to verify signatures.\n- Zero Risk of Forgery: Microservices fetch public keys from the provider's '/.well-known/jwks.json' endpoint with automated key rotation.",
          codeSnippet: `// Asymmetric OIDC Key Discovery via Authority (No shared secrets!):
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // Automatically fetches and caches public keys from Authority's JWKS endpoint:
        options.Authority = "https://login.microsoftonline.com/tenant-id/v2.0";
        options.Audience = "api://my-backend-api";
    });`,
          keyTakeaways: [
            "Symmetric (HS256) shares a secret key; risk of compromise across microservices.",
            "Asymmetric (RS256) uses public/private key pairs; identity provider signs, APIs verify.",
            "JWKS discovery automatically rotates public keys without server restarts."
          ],
          proTip: "Always use Asymmetric (RS256/ES256) signing with JWKS in production microservices; reserve Symmetric (HS256) only for single-monolith prototypes."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Refresh Token Rotation & Cookie Storage",
          subtitle: "Mitigating Token Theft with Sliding Expiration and Replay Detection",
          content: "Because access tokens are short-lived (e.g. 15 minutes), applications use Refresh Tokens (long-lived, e.g. 7 days) to acquire new access tokens without prompting the user to re-authenticate.\n\nRefresh Token Security Rules:\n1. Secure Cookie Storage: Store refresh tokens in 'HttpOnly', 'Secure', 'SameSite=Strict' cookies (completely inaccessible to malicious JavaScript XSS scripts).\n2. Token Rotation: Every time a refresh token is used, invalidate it immediately and issue a brand-new refresh token.\n3. Replay Detection: If an invalidated/used refresh token is presented again, it indicates token theft — immediately revoke ALL refresh tokens for that entire user account!",
          codeSnippet: `// Setting HttpOnly Refresh Token Cookie in ASP.NET Core:
public void SetRefreshTokenCookie(string refreshToken, DateTime expiresUtc)
{
    var cookieOptions = new CookieOptions
    {
        HttpOnly = true,   // Blocks XSS access!
        Secure = true,     // Transmitted only over HTTPS!
        SameSite = SameSiteMode.Strict, // Blocks CSRF!
        Expires = expiresUtc
    };
    Response.Cookies.Append("refreshToken", refreshToken, cookieOptions);
}`,
          keyTakeaways: [
            "Short-lived access tokens (15 mins) combined with long-lived refresh tokens (7 days).",
            "Store refresh tokens in HttpOnly, Secure, SameSite=Strict cookies.",
            "Implement refresh token rotation and revoke all sessions upon replay detection."
          ],
          proTip: "Never return refresh tokens in JSON response bodies to frontend Single Page Applications (SPAs); always use HttpOnly cookies to protect against XSS token harvesting."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Claims Transformation & IClaimsTransformation",
          subtitle: "Enriching User Identities with Database Roles on the Fly",
          content: "When users authenticate via external OAuth/OIDC providers (Google, Azure AD, GitHub), external tokens may lack application-specific database permissions.\n\nIClaimsTransformation Solution:\n- Intercepts the authenticated 'ClaimsPrincipal' on every request.\n- Injects internal database roles, tenant assignments, and permission flags into the principal before authorization checks execute.",
          codeSnippet: `// Custom Claims Transformation
public class RoleClaimsTransformation : IClaimsTransformation
{
    private readonly IUserPermissionService _permissionService;
    public RoleClaimsTransformation(IUserPermissionService permissionService) 
        => _permissionService = permissionService;

    public async Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal principal)
    {
        var identity = (ClaimsIdentity)principal.Identity!;
        var userId = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (userId is not null)
        {
            var permissions = await _permissionService.GetPermissionsForUserAsync(userId);
            foreach (var perm in permissions)
            {
                identity.AddClaim(new Claim("permission", perm));
            }
        }
        return principal;
    }
}

// In Program.cs:
builder.Services.AddTransient<IClaimsTransformation, RoleClaimsTransformation>();`,
          keyTakeaways: [
            "IClaimsTransformation enriches the ClaimsPrincipal after successful authentication.",
            "Allows appending database permissions without bloating JWT token payload sizes.",
            "Executes dynamically for every incoming authenticated HTTP request."
          ],
          proTip: "Cache database permissions in memory using 'IMemoryCache' inside your claims transformer to avoid hitting SQL on every incoming HTTP request."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What are the three components that make up a JSON Web Token (JWT)?", options: ["Header, Payload, and Signature", "Username, Password, and Salt", "Certificate, SSL, and Handshake", "XML, SOAP, and WSDL"], correctAnswer: 0 },
          { id: "q2", question: "Why should sensitive data like passwords or credit card numbers NEVER be stored in JWT claims?", options: ["The payload is only Base64Url encoded (not encrypted), allowing anyone with the token to read the claims in plaintext", "JWTs only accept integers", "It causes database lockups", "JWT tokens are deleted after 1 second"], correctAnswer: 0 },
          { id: "q3", question: "What is the default ClockSkew applied by ASP.NET Core TokenValidationParameters if not explicitly modified?", options: ["5 minutes", "0 seconds", "1 hour", "24 hours"], correctAnswer: 0 },
          { id: "q4", question: "Why is Asymmetric (RS256) signing superior to Symmetric (HS256) in multi-service microservice architectures?", options: ["Microservices only need the public key (JWKS) to verify tokens, so private signing keys are never shared or exposed to downstream services", "It makes JSON files smaller", "It bypasses firewalls", "It requires no CPU"], correctAnswer: 0 },
          { id: "q5", question: "Where should refresh tokens be stored in web applications to protect them against Cross-Site Scripting (XSS) attacks?", options: ["In an HttpOnly, Secure, SameSite=Strict cookie", "In browser localStorage", "In sessionStorage", "In a public JavaScript global variable"], correctAnswer: 0 },
          { id: "q6", question: "What security mechanism immediately invalidates all tokens if an already-used refresh token is presented a second time?", options: ["Refresh Token Rotation & Replay Detection", "CORS Preflight", "SSL Handshake", "SQL Index Rebuilding"], correctAnswer: 0 },
          { id: "q7", question: "What interface allows dynamically appending internal database roles and permission claims to an authenticated user's ClaimsPrincipal?", options: ["IClaimsTransformation", "IActionFilter", "IAuthorizationHandler", "IUserStore"], correctAnswer: 0 },
          { id: "q8", question: "What endpoint does ASP.NET Core connect to when configured with 'options.Authority' to discover public keys and token signing configurations?", options: ["/.well-known/openid-configuration and JWKS endpoint", "/swagger.json", "/admin/keys", "/robots.txt"], correctAnswer: 0 },
          { id: "q9", question: "Which high-performance class in modern .NET is recommended over the legacy 'JwtSecurityTokenHandler' for parsing tokens?", options: ["JsonWebTokenHandler", "TokenParser", "BinaryTokenReader", "JwtStreamReader"], correctAnswer: 0 },
          { id: "q10", question: "What standard claim in a JWT payload uniquely identifies the subject (the user or entity the token was issued to)?", options: ["sub", "iss", "aud", "jti"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "2. Advanced Authorization: Claims, Roles & Policy-Based Auth",
      detail: "Master enterprise authorization engines in ASP.NET Core: Role-based vs Claims-based vs Policy-based Authorization, Custom Authorization Policies (AuthorizationPolicyBuilder, IAuthorizationRequirement, AuthorizationHandler<T>), Resource-Based Authorization (IAuthorizationService.AuthorizeAsync for document/tenant ownership), Custom Authorization Attributes, and Dynamic Policy Providers (IAuthorizationPolicyProvider) for permission-based RBAC/ABAC.",
      tags: ["Authorization", "Policies", "Claims", "RBAC", "ABAC", "Resource-Based Auth", "IAuthorizationHandler", "IAuthorizationPolicyProvider"],
      key: ["Policy-Based Authorization Architecture", "IAuthorizationRequirement & Handler", "Resource-Based Authorization (Document Ownership)", "Dynamic Permission Policy Provider"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Fine-Grained Document Ownership & Attribute-Based Access Control (ABAC)",
          "Building a regulated healthcare medical records portal: Doctors can only edit clinical notes if they are the designated attending physician for that specific patient record, or if emergency triage mode is active (ABAC). Implementing Resource-Based Authorization via 'IAuthorizationService.AuthorizeAsync(User, record, \"CanEditMedicalRecord\")' evaluates runtime entity properties and tenant boundaries, enforcing absolute isolation across multi-tenant hospital networks.",
          "Analogy: Authorization is like building access keys. Role-Based Auth is having a 'Janitor' or 'Manager' badge (crude, coarse-grained). Policy-Based Auth is having a smart badge programmed with rules: 'Must have Security Clearance Level 3 AND be within working hours'. Resource-Based Auth is checking whether the smart badge belongs to the specific person assigned to Safety Deposit Box #402 before the vault lock turns.",
          "// 1. Requirement & Resource-Based Authorization Handler for Document Ownership\npublic class DocumentOwnershipRequirement : IAuthorizationRequirement { }\n\npublic class DocumentOwnershipHandler : AuthorizationHandler<DocumentOwnershipRequirement, DocumentEntity>\n{\n    protected override Task HandleRequirementAsync(\n        AuthorizationHandlerContext context, \n        DocumentOwnershipRequirement requirement, \n        DocumentEntity resource)\n    {\n        var userId = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;\n        var isSuperAdmin = context.User.IsInRole(\"SuperAdmin\");\n\n        if (resource.OwnerId == userId || isSuperAdmin)\n        {\n            context.Succeed(requirement); // Access granted!\n        }\n        return Task.CompletedTask;\n    }\n}\n\n// 2. Enforcing Resource Authorization inside Controller / Minimal API\n[HttpPut(\"documents/{id:guid}\")]\npublic async Task<IActionResult> UpdateDocument(\n    Guid id, \n    [FromBody] UpdateDocRequest request, \n    IAuthorizationService authService, \n    IDocumentRepo repo)\n{\n    var document = await repo.GetByIdAsync(id);\n    if (document is null) return NotFound();\n\n    // Evaluate resource-based policy against current document instance:\n    var authResult = await authService.AuthorizeAsync(User, document, new DocumentOwnershipRequirement());\n    if (!authResult.Succeeded)\n    {\n        return Forbid(); // Returns 403 Forbidden!\n    }\n\n    await repo.UpdateAsync(document, request);\n    return NoContent();\n}",
          "Pro tip: Return 'Forbid()' (HTTP 403 Forbidden) when an authenticated user lacks permissions for a resource, and 'Challenge()' (HTTP 401 Unauthorized) when the user is not authenticated at all. Never return 401 for permission denials!"),
        DC("Policy-based Authorization in ASP.NET Core — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/security/authorization/policies", "Microsoft Learn"),
        YT("Policy & Resource-Based Authorization in .NET 8 — Nick Chapsas", "https://www.youtube.com/watch?v=5rLzW8x9Fw8", "Nick Chapsas"),
        RD("Permission-Based Authorization with Dynamic Policy Provider — Code-Maze", "https://code-maze.com/permission-based-authorization-in-aspnet-core/", "Code Maze")
      ],
      prac: [
        EX("Build Custom Authorization Requirement and Handler", "https://learn.microsoft.com/en-us/aspnet/core/security/authorization/policies#requirements-and-handlers", "Microsoft Learn", "AuthZ Practice"),
        CH("Implement Dynamic IAuthorizationPolicyProvider for Granular Permissions", "https://learn.microsoft.com/en-us/aspnet/core/security/authorization/iauthorizationpolicyprovider", "Microsoft Learn", "Policy Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("Authorization & Security in ASP.NET Core — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Role-Based vs Policy-Based Authorization",
          subtitle: "Overcoming Role Explosion with Declarative Policies",
          content: "Traditional Role-Based Access Control (e.g. '[Authorize(Roles = \"Admin,Manager,Supervisor\")]') couples controller code directly to database role strings.\n\nWhy Policy-Based Authorization is Superior:\n1. Decoupled Business Rules: Controllers annotate '[Authorize(Policy = \"CanManageFinances\")]', while Program.cs configures what constitutes that policy.\n2. Multi-Claim Expressions: Combine roles, claims, issuer restrictions, and custom logic.\n3. Maintainability: If business rules change (e.g. 'CanManageFinances now requires MFA verification'), you modify only the policy definition in Program.cs without touching 50 controller files.",
          codeSnippet: `// Declarative Policy Definition in Program.cs
builder.Services.AddAuthorization(options =>
{
    // Require Role AND specific Claim AND minimum Age:
    options.AddPolicy("CanApproveLoans", policy => policy
        .RequireRole("LoanOfficer")
        .RequireClaim("department", "Underwriting")
        .RequireAssertion(ctx => ctx.User.HasClaim(c => c.Type == "clearance" && int.Parse(c.Value) >= 3)));
});

// Applied on Controller or Minimal API:
[Authorize(Policy = "CanApproveLoans")]
public class LoansController : ControllerBase { ... }`,
          keyTakeaways: [
            "Policy-based authorization decouples controller endpoints from crude role names.",
            "Policies combine roles, claims, and boolean assertions.",
            "Configured centrally in Program.cs using AddAuthorization."
          ],
          proTip: "Never hardcode multiple role strings across your codebase; always encapsulate them behind semantic policy names like 'RequireAdminAccess'."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: IAuthorizationRequirement & AuthorizationHandler",
          subtitle: "Decoupled Logic, Dependency Injection, and Multi-Handler Fallbacks",
          content: "Complex authorization requirements are built by implementing 'IAuthorizationRequirement' (data marker) and 'AuthorizationHandler<TRequirement>' (evaluation logic).\n\nKey Execution Rules:\n- 'context.Succeed(requirement)': Marks requirement as satisfied.\n- 'context.Fail()': Hard-fails the requirement (overrides all other handlers).\n- Multiple handlers can evaluate the same requirement (e.g. one checks database, another checks active office hours). If ANY handler succeeds and none hard-fail, access is granted.",
          codeSnippet: `// Custom Requirement: Minimum Age
public class MinimumAgeRequirement : IAuthorizationRequirement
{
    public int MinimumAge { get; }
    public MinimumAgeRequirement(int minimumAge) => MinimumAge = minimumAge;
}

public class MinimumAgeHandler : AuthorizationHandler<MinimumAgeRequirement>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context, 
        MinimumAgeRequirement requirement)
    {
        var dobClaim = context.User.FindFirst(ClaimTypes.DateOfBirth);
        if (dobClaim is not null && DateTime.TryParse(dobClaim.Value, out var dob))
        {
            if (dob.AddYears(requirement.MinimumAge) <= DateTime.Today)
                context.Succeed(requirement);
        }
        return Task.CompletedTask;
    }
}`,
          keyTakeaways: [
            "IAuthorizationRequirement defines the requirement contract.",
            "AuthorizationHandler<T> contains the business evaluation logic.",
            "Registered in DI container as 'builder.Services.AddSingleton<IAuthorizationHandler, MyHandler>()'."
          ],
          proTip: "Never call 'context.Fail()' unless you want to permanently block access regardless of other handlers; simply doing nothing allows fallback handlers a chance to succeed."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Resource-Based Authorization",
          subtitle: "Authorizing Data Instances: Ownership, Multi-Tenancy, and Entity State",
          content: "Route-level attributes ('[Authorize(Policy = \"...\")]') execute before the action method runs, before the target database entity is loaded. They cannot verify whether the user owns the specific document ID passed in the route.\n\nResource-Based Authorization Pattern:\n1. Controller action loads the target database entity.\n2. Inject 'IAuthorizationService' and call 'await _authService.AuthorizeAsync(User, entity, \"EditDocumentPolicy\")'.\n3. If authorization fails ('!result.Succeeded'), return 'Forbid()' (403 Forbidden).",
          codeSnippet: `// Resource-Based Authorization Flow:
// 1. HTTP PUT /api/orders/55
// 2. Controller loads Order #55 from SQL DbContext
// 3. IAuthorizationService evaluates: Does User.Id == Order.CustomerId?
// 4. If yes -> Proceed with update. If no -> Return Forbid() (403).`,
          keyTakeaways: [
            "Resource-based authorization validates the loaded entity instance against user identity.",
            "Invoked via IAuthorizationService.AuthorizeAsync(User, resource, policy).",
            "Returns Forbid() (403 Forbidden) on authorization failure."
          ],
          proTip: "Use Resource-Based Authorization to enforce strict multi-tenant isolation and prevent Insecure Direct Object Reference (IDOR) vulnerabilities."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Dynamic Policy Providers (IAuthorizationPolicyProvider)",
          subtitle: "Eliminating Registration Boilerplate for Granular Permission Systems",
          content: "In enterprise RBAC systems with 500+ granular permissions (e.g. 'Permission:Users.Create', 'Permission:Reports.Export'), registering 500 individual policies in 'Program.cs' is unmaintainable.\n\nIAuthorizationPolicyProvider Pattern:\n- Intercepts policy name lookups dynamically at runtime.\n- When '[HasPermission(\"Users.Create\")]' is requested, the custom policy provider generates an 'AuthorizationPolicy' on the fly containing a 'PermissionRequirement(\"Users.Create\")'.",
          codeSnippet: `// Dynamic Permission Policy Provider
public class PermissionPolicyProvider : IAuthorizationPolicyProvider
{
    public DefaultAuthorizationPolicyProvider FallbackPolicyProvider { get; }

    public PermissionPolicyProvider(IOptions<AuthorizationOptions> options)
        => FallbackPolicyProvider = new DefaultAuthorizationPolicyProvider(options);

    public Task<AuthorizationPolicy?> GetPolicyAsync(string policyName)
    {
        if (policyName.StartsWith("Permission:", StringComparison.OrdinalIgnoreCase))
        {
            var permission = policyName["Permission:".Length..];
            var policy = new AuthorizationPolicyBuilder()
                .AddRequirements(new PermissionRequirement(permission))
                .Build();
            return Task.FromResult<AuthorizationPolicy?>(policy);
        }
        return FallbackPolicyProvider.GetPolicyAsync(policyName);
    }

    public Task<AuthorizationPolicy> GetDefaultPolicyAsync() => FallbackPolicyProvider.GetDefaultPolicyAsync();
    public Task<AuthorizationPolicy?> GetFallbackPolicyAsync() => FallbackPolicyProvider.GetFallbackPolicyAsync();
}`,
          keyTakeaways: [
            "IAuthorizationPolicyProvider dynamically synthesizes policies at runtime.",
            "Eliminates the need to pre-register hundreds of static policies in Program.cs.",
            "Powers custom attributes like [HasPermission(\"Orders.Refund\")]."
          ],
          proTip: "Always wrap and delegate to 'DefaultAuthorizationPolicyProvider' inside your custom provider so standard ASP.NET Core policies continue to function seamlessly."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: HTTP 401 Unauthorized vs HTTP 403 Forbidden",
          subtitle: "Authentication Challenge vs Authorization Denial Semantics",
          content: "Confusing HTTP 401 and 403 is one of the most common REST API anti-patterns.\n\nStrict Semantic Definitions:\n1. HTTP 401 Unauthorized (Unauthenticated):\n- The client has not provided valid authentication credentials (missing, invalid, or expired JWT).\n- Triggered via 'Challenge()' or when unauthenticated requests hit '[Authorize]'.\n\n2. HTTP 403 Forbidden (Unauthorized):\n- The server knows WHO the user is (authenticated), but the user does NOT have permission to perform this action or view this resource.\n- Triggered via 'Forbid()' or failed policy evaluations.",
          codeSnippet: `// Correct Status Code Responses:
[HttpGet("payroll")]
public IActionResult GetPayroll()
{
    if (!User.Identity?.IsAuthenticated ?? true)
        return Challenge(); // 401: You need to log in!

    if (!User.HasClaim("department", "Payroll"))
        return Forbid();    // 403: We know who you are, but you are not allowed in here!

    return Ok();
}`,
          keyTakeaways: [
            "401 Unauthorized means Unauthenticated (who are you?).",
            "403 Forbidden means Authenticated but Not Authorized (you cannot touch this).",
            "Use Challenge() for 401 and Forbid() for 403 in controller actions."
          ],
          proTip: "Never return HTTP 401 if a valid JWT is present; return HTTP 403 so the frontend knows that refreshing the login token will not grant them access to this restricted resource."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary difference between HTTP 401 Unauthorized and HTTP 403 Forbidden?", options: ["401 means the client is unauthenticated (missing/invalid credentials), while 403 means the user is authenticated but lacks required permissions", "401 is for GET, 403 is for POST", "401 is XML, 403 is JSON", "They are completely identical"], correctAnswer: 0 },
          { id: "q2", question: "Why is Resource-Based Authorization required when verifying if a user owns a specific database record?", options: ["Because route-level attributes execute before the database entity is loaded from SQL, making it impossible to compare user ID with record owner ID at route time", "Because C# attributes cannot access RAM", "Because SQL requires it", "To encrypt the database"], correctAnswer: 0 },
          { id: "q3", question: "What service is injected into controllers to evaluate resource-based authorization policies against loaded entities?", options: ["IAuthorizationService (via .AuthorizeAsync())", "IAuthenticationService", "IValidator", "IModelBinder"], correctAnswer: 0 },
          { id: "q4", question: "What method should an 'AuthorizationHandler<T>' call on 'AuthorizationHandlerContext' to indicate that a requirement has been successfully satisfied?", options: ["context.Succeed(requirement);", "context.Pass();", "context.Done();", "context.Approve();"], correctAnswer: 0 },
          { id: "q5", question: "What interface allows dynamically creating authorization policies at runtime to support hundreds of granular permissions without registering each one in Program.cs?", options: ["IAuthorizationPolicyProvider", "IPolicyFactory", "IAuthorizationEngine", "IPermissionResolver"], correctAnswer: 0 },
          { id: "q6", question: "What happens if multiple AuthorizationHandlers are registered for the same requirement and one calls 'context.Succeed()' while others do nothing?", options: ["The requirement is successfully satisfied and access is granted", "Access is denied", "An exception is thrown", "The server restarts"], correctAnswer: 0 },
          { id: "q7", question: "What helper method should a controller return when resource authorization fails for an authenticated user?", options: ["Forbid() (HTTP 403)", "Challenge() (HTTP 401)", "BadRequest() (HTTP 400)", "NotFound() (HTTP 404)"], correctAnswer: 0 },
          { id: "q8", question: "What method in Program.cs is used to define named authorization policies?", options: ["builder.Services.AddAuthorization(options => options.AddPolicy(...))", "builder.Services.AddPolicies()", "app.UsePolicy()", "app.MapPolicies()"], correctAnswer: 0 },
          { id: "q9", question: "Why should an AuthorizationHandler avoid calling 'context.Fail()' unless an explicit security override is desired?", options: ["context.Fail() causes a hard failure that immediately denies access, even if other handlers for the requirement succeed", "It crashes the DI container", "It logs a warning in C#", "It cancels the database transaction"], correctAnswer: 0 },
          { id: "q10", question: "What interface marks a class as an authorization requirement in ASP.NET Core?", options: ["IAuthorizationRequirement", "IPolicyRequirement", "IAuthRule", "ISecurityContract"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. API Security Hardening, CORS & Threat Mitigation",
      detail: "Master enterprise web security hardening and defense-in-depth: Cross-Origin Resource Sharing (CORS) policy architecture (Preflight OPTIONS requests, AllowCredentials, origin restrictions), Security Headers (HSTS, CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy), SQL Injection & Mass Assignment defense, Anti-CSRF protection, and ASP.NET Core Data Protection API (key ring persistence in Redis / Azure Key Vault).",
      tags: ["CORS", "Security Headers", "HSTS", "CSP", "Data Protection", "CSRF", "XSS", "Mass Assignment", "Key Ring"],
      key: ["CORS Preflight & Credential Rules", "Strict Security Headers (HSTS/CSP)", "Data Protection Key Ring Persistence", "Mass Assignment & IDOR Prevention"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Distributed Multi-Instance Data Protection Key Ring in Kubernetes",
          "Deploying an ASP.NET Core Web API cluster scaled to 20 Kubernetes pods across 3 availability zones: By default, ASP.NET Core stores Data Protection cryptographic keys in the local pod filesystem. When Pod A issues an encrypted authentication cookie or antiforgery token, Pod B cannot decrypt it, resulting in sporadic 'CryptographicException: Key not found' errors. Configuring Data Protection with Redis key storage and Azure Key Vault master encryption synchronizes the cryptographic key ring across all pods with zero key leakage.",
          "Analogy: Distributed Data Protection is like hotel room keycards across a hotel chain. If each room lock (pod) generates its own independent random encryption cipher, a keycard programmed at Front Desk A won't open Room 302 managed by Guard B. Storing keys in a central encrypted safe (Redis + Azure Key Vault) allows all locks (pods) to recognize and validate the same cryptographic signatures.",
          "// 1. Production Distributed Data Protection Setup in Program.cs\nvar redis = ConnectionMultiplexer.Connect(\"redis-cluster:6379\");\nbuilder.Services.AddDataProtection()\n    .SetApplicationName(\"FintechEnterpriseApp\")\n    .PersistKeysToStackExchangeRedis(redis, \"DataProtection-Keys\")\n    .ProtectKeysWithAzureKeyVault(new Uri(\"https://vault.vault.azure.net/keys/dp-key\"), new DefaultAzureCredential());\n\n// 2. Strict Production CORS Policy\nbuilder.Services.AddCors(options =>\n{\n    options.AddPolicy(\"StrictFrontendPolicy\", policy =>\n    {\n        policy.WithOrigins(\"https://app.company.com\", \"https://admin.company.com\")\n              .WithMethods(\"GET\", \"POST\", \"PUT\", \"DELETE\")\n              .WithHeaders(\"Authorization\", \"Content-Type\", \"X-Correlation-Id\")\n              .AllowCredentials(); // Required for HttpOnly Cookies!\n    });\n});\n\n// 3. Automated Security Headers Middleware\napp.Use(async (context, next) =>\n{\n    context.Response.Headers.Append(\"X-Content-Type-Options\", \"nosniff\");\n    context.Response.Headers.Append(\"X-Frame-Options\", \"DENY\");\n    context.Response.Headers.Append(\"Referrer-Policy\", \"strict-origin-when-cross-origin\");\n    context.Response.Headers.Append(\"Content-Security-Policy\", \"default-src 'self'; frame-ancestors 'none';\");\n    await next(context);\n});",
          "Pro tip: Never combine 'AllowAnyOrigin()' with 'AllowCredentials()'. Modern browsers strictly forbid wildcard origins with credentials and will reject all requests with a fatal CORS error!"),
        DC("CORS in ASP.NET Core — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/security/cors", "Microsoft Learn"),
        YT("ASP.NET Core Security Headers & Data Protection — Nick Chapsas", "https://www.youtube.com/watch?v=JmY05G8lW7c", "Nick Chapsas"),
        RD("ASP.NET Core Data Protection in Clustered Environments — Microsoft Docs", "https://learn.microsoft.com/en-us/aspnet/core/security/data-protection/configuration/overview", "Microsoft Docs")
      ],
      prac: [
        EX("Configure Strict CORS and Custom Security Headers", "https://learn.microsoft.com/en-us/aspnet/core/security/cors", "Microsoft Learn", "CORS Practice"),
        CH("Implement Distributed Data Protection with Redis Key Storage", "https://learn.microsoft.com/en-us/aspnet/core/security/data-protection/implementation/key-storage-providers", "Microsoft Learn", "Security Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("ASP.NET Core Web API Security Hardening — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Cross-Origin Resource Sharing (CORS) Internals",
          subtitle: "Preflight OPTIONS, Access-Control Headers, and Credential Policies",
          content: "CORS is a browser security mechanism that restricts web applications running on one domain from making HTTP requests to a different domain.\n\nCORS Mechanics:\n1. Simple Requests: Standard GET/POST requests without custom headers emit 'Origin: https://frontend.com'. Server responds with 'Access-Control-Allow-Origin'.\n2. Preflight Requests: Requests with custom headers (e.g. 'Authorization') or methods (PUT/DELETE) trigger an automated browser 'OPTIONS' preflight request. The server must reply with 'Access-Control-Allow-Methods' and 'Access-Control-Allow-Headers' before the browser sends the actual payload.",
          codeSnippet: `// Production CORS Policy in Program.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("ProductionPolicy", policy =>
    {
        policy.WithOrigins("https://portal.mycompany.com")
              .WithHeaders("Authorization", "Content-Type", "X-Requested-With")
              .WithMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
              .AllowCredentials() // Allows sending cookies & auth headers
              .SetPreflightMaxAge(TimeSpan.FromHours(1)); // Cache preflight response!
    });
});

// Middleware Registration (MUST be between UseRouting and UseAuthentication):
app.UseRouting();
app.UseCors("ProductionPolicy");
app.UseAuthentication();
app.UseAuthorization();`,
          keyTakeaways: [
            "CORS is enforced by the client browser, not the server.",
            "Preflight OPTIONS requests verify permissions before sending complex requests.",
            "SetPreflightMaxAge caches OPTIONS preflight results to boost client performance."
          ],
          proTip: "Always set '.SetPreflightMaxAge(TimeSpan.FromHours(1))' in production CORS policies to prevent browsers from sending redundant OPTIONS requests on every single API call."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Essential HTTP Security Headers",
          subtitle: "HSTS, Content Security Policy (CSP), and Clickjacking Defense",
          content: "HTTP response headers instruct browsers to activate built-in security defenses against XSS, clickjacking, and protocol downgrades.\n\nMandatory Security Headers for APIs:\n1. 'Strict-Transport-Security (HSTS)': Enforces HTTPS and blocks SSL stripping attacks ('max-age=31536000; includeSubDomains; preload').\n2. 'X-Content-Type-Options: nosniff': Prevents MIME-sniffing vulnerabilities.\n3. 'X-Frame-Options: DENY': Blocks clickjacking by preventing the API from being embedded in iframes.\n4. 'Content-Security-Policy (CSP)': Restricts script execution origins.",
          codeSnippet: `// Security Headers Middleware
public class SecurityHeadersMiddleware
{
    private readonly RequestDelegate _next;
    public SecurityHeadersMiddleware(RequestDelegate next) => _next = next;

    public async Task InvokeAsync(HttpContext context)
    {
        var headers = context.Response.Headers;
        headers["X-Content-Type-Options"] = "nosniff";
        headers["X-Frame-Options"] = "DENY";
        headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
        headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none';";
        headers["X-XSS-Protection"] = "0"; // Modern standard: rely on CSP instead of flawed XSS auditor

        await _next(context);
    }
}`,
          keyTakeaways: [
            "HSTS forces browsers to connect exclusively via HTTPS.",
            "X-Content-Type-Options: nosniff prevents MIME execution exploits.",
            "X-Frame-Options: DENY prevents UI redressing and clickjacking."
          ],
          proTip: "Use 'app.UseHsts()' in non-development environments to automatically inject compliant HSTS headers with preload directives."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: ASP.NET Core Data Protection API",
          subtitle: "Cryptographic Key Rings, Redis Persistence, and Azure Key Vault",
          content: "The Data Protection API ('IDataProtectionProvider') is used by ASP.NET Core to encrypt sensitive payloads, session cookies, antiforgery tokens, and password reset tokens.\n\nClustering Challenge:\n- By default, encryption keys are stored on the local disk. In a containerized or multi-server environment, requests encrypted on Server A cannot be decrypted on Server B.\n- Solution: Store keys in a shared Redis cache or Azure Blob Storage, and encrypt the key ring using Azure Key Vault or AWS KMS.",
          codeSnippet: `// Distributed Data Protection Configuration
builder.Services.AddDataProtection()
    .SetApplicationName("EnterpriseSharedCluster")
    .PersistKeysToStackExchangeRedis(redisMultiplexer, "DataProtection-Keys")
    .ProtectKeysWithCertificate(x509Certificate); // Master key encryption`,
          keyTakeaways: [
            "Data Protection encrypts cookies, antiforgery tokens, and state ciphers.",
            "In multi-server deployments, keys must be persisted to a centralized store (Redis/Azure Blob).",
            "Master keys should be protected with certificates or Cloud Key Vaults."
          ],
          proTip: "Always set a distinct '.SetApplicationName(\"MyApp\")' so multiple services sharing the same Redis instance do not accidentally overwrite or cross-decrypt each other's keys."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Mass Assignment & Over-Posting Defense",
          subtitle: "Preventing Privilege Escalation with Strict Request DTOs",
          content: "Mass Assignment occurs when an API binds client JSON properties directly into internal database entities (e.g. binding '{ \"isAdmin\": true, \"balance\": 99999 }' to a 'User' entity).\n\nMitigation Rules:\n1. Never bind database entity models directly in controller action parameters.\n2. Always create explicit, dedicated Request DTOs containing ONLY the fields the client is legally allowed to modify.\n3. Map DTO properties explicitly to domain models.",
          codeSnippet: `// ❌ VULNERABLE: Direct entity binding allows client to overwrite 'IsAdmin'
[HttpPost("users")]
public async Task<IActionResult> CreateUser([FromBody] User user) // DANGER!
{
    _db.Users.Add(user); // If JSON contains "isAdmin": true, user becomes admin!
    await _db.SaveChangesAsync();
    return Ok();
}

// ✅ SECURE: Dedicated Request DTO with strict whitelist
public record CreateUserDto(string Name, string Email);

[HttpPost("users")]
public async Task<IActionResult> CreateUserSecure([FromBody] CreateUserDto dto)
{
    var user = new User { Name = dto.Name, Email = dto.Email, IsAdmin = false };
    _db.Users.Add(user);
    await _db.SaveChangesAsync();
    return Ok();
}`,
          keyTakeaways: [
            "Never use database entities as controller action parameters.",
            "Always use dedicated Request DTOs to enforce strict property whitelisting.",
            "Prevents attackers from modifying internal flags (IsAdmin, Role, Balance)."
          ],
          proTip: "Use C# records for Request DTOs to guarantee immutability and prevent accidental parameter mutation during request processing."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: SQL Injection & Entity Framework Core Safety",
          subtitle: "Parameterized Queries vs Raw String Interpolation Risks",
          content: "While Entity Framework Core parameterizes LINQ queries automatically, raw SQL methods ('FromSqlRaw', 'ExecuteSqlRaw') present severe SQL Injection risks if used carelessly.\n\nSafe SQL Rules:\n1. 'FromSqlInterpolated': Safely converts C# string interpolation variables into SQL parameters ('@p0', '@p1').\n2. 'FromSqlRaw': Requires explicit 'SqlParameter' arrays. Never concatenate raw strings inside 'FromSqlRaw'.",
          codeSnippet: `// ❌ VULNERABLE: Raw string concatenation is prone to SQL Injection
var query = _db.Users.FromSqlRaw($"SELECT * FROM Users WHERE Email = '{email}'"); // DANGER!

// ✅ SECURE: FromSqlInterpolated automatically parameterizes variables
var safeQuery = _db.Users.FromSqlInterpolated($"SELECT * FROM Users WHERE Email = {email}");

// ✅ SECURE: FromSqlRaw with explicit SqlParameter objects
var secureQuery = _db.Users.FromSqlRaw(
    "SELECT * FROM Users WHERE Email = @email", 
    new SqlParameter("@email", email));`,
          keyTakeaways: [
            "LINQ queries are parameterized automatically by EF Core.",
            "Never use string concatenation in FromSqlRaw or ExecuteSqlRaw.",
            "Use FromSqlInterpolated to safely parameterize interpolated string variables."
          ],
          proTip: "Enable automated static code analysis tools (like Roslyn Security Analyzers) in your CI/CD pipeline to detect accidental raw SQL string concatenation at build time."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Why is it forbidden by browsers to configure a CORS policy with both 'AllowAnyOrigin()' and 'AllowCredentials()' simultaneously?", options: ["Browsers reject wildcard origins with credentials for security to prevent arbitrary third-party websites from stealing authenticated cookies", "C# does not support it", "It slows down TCP handshakes", "It disables HTTPS"], correctAnswer: 0 },
          { id: "q2", question: "What problem occurs in a multi-instance Kubernetes deployment if ASP.NET Core Data Protection is left in its default configuration?", options: ["Each pod uses its own local encryption keys, causing cryptographic failures when tokens encrypted by Pod A are decrypted by Pod B", "Pods run out of CPU", "The database is deleted", "The application cannot compile"], correctAnswer: 0 },
          { id: "q3", question: "What shared backing store is commonly used with 'PersistKeysToStackExchangeRedis' to synchronize Data Protection keys across microservice pods?", options: ["Redis", "Local C:\\ drive", "Browser Cookie", "RAM Cache"], correctAnswer: 0 },
          { id: "q4", question: "What security vulnerability occurs when an API binds request JSON directly into a database entity, allowing attackers to overwrite protected fields like 'IsAdmin'?", options: ["Mass Assignment / Over-Posting", "Cross-Site Scripting (XSS)", "SQL Injection", "Buffer Overflow"], correctAnswer: 0 },
          { id: "q5", question: "Which EF Core method safely converts C# interpolated strings into parameterized SQL queries to prevent SQL Injection?", options: ["FromSqlInterpolated()", "FromSqlRaw() with string concatenation", "ExecuteSql()", "SqlQuery()"], correctAnswer: 0 },
          { id: "q6", question: "What HTTP header enforces HTTPS connections and blocks protocol downgrade attacks?", options: ["Strict-Transport-Security (HSTS)", "Content-Security-Policy", "X-Frame-Options", "ETag"], correctAnswer: 0 },
          { id: "q7", question: "What HTTP header prevents clickjacking attacks by forbidding the API/UI from being loaded inside an iframe?", options: ["X-Frame-Options: DENY", "X-Content-Type-Options", "Access-Control-Allow-Origin", "Cache-Control"], correctAnswer: 0 },
          { id: "q8", question: "What HTTP request method is sent automatically by browsers as a CORS preflight probe before executing complex requests with custom headers?", options: ["OPTIONS", "HEAD", "TRACE", "CONNECT"], correctAnswer: 0 },
          { id: "q9", question: "What method in CORS configuration allows browsers to cache the results of preflight OPTIONS requests, eliminating redundant network roundtrips?", options: ["SetPreflightMaxAge()", "CacheOptions()", "EnablePreflightCache()", "SaveOptions()"], correctAnswer: 0 },
          { id: "q10", question: "Why should you always use dedicated Request DTOs instead of raw domain entities for incoming API payloads?", options: ["To strictly control which fields can be modified by the client and prevent mass assignment attacks", "To make the file size larger", "Because C# records cannot be stored in SQL", "To disable JSON serialization"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "4. Rate Limiting, Throttling & DDoS Protection",
      detail: "Master API rate limiting and traffic shaping in .NET 7/8+: Built-in Rate Limiting Middleware (Microsoft.AspNetCore.RateLimiting), Algorithm internals (Fixed Window, Sliding Window, Token Bucket, Concurrency Limiter), Partitioned Rate Limiters (by Client IP, API Key, Authenticated User ID), custom rejection callbacks (HTTP 429 Too Many Requests with Retry-After headers), and distributed rate limiting with Redis.",
      tags: ["Rate Limiting", "Throttling", "Token Bucket", "Sliding Window", "Fixed Window", "Concurrency Limiter", "HTTP 429", "Retry-After", "Redis Rate Limiter"],
      key: ["The 4 Rate Limiting Algorithms", "PartitionedRateLimiter by IP/User", "Custom 429 Rejection & Retry-After", "Distributed Rate Limiting with Redis"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Distributed Multi-Tiered Tier-Based Rate Limiting for Public SaaS Gateway",
          "Protecting a public AI developer API against scraping and Denial of Service (DoS): Free tier users are limited to 20 req/min via a Sliding Window limiter. Enterprise paid tiers are allocated 10,000 req/min with Token Bucket burst handling. Unauthenticated traffic is throttled by client IP address. When limits are exceeded, the middleware returns HTTP 429 Too Many Requests with an RFC-compliant 'Retry-After' header indicating the exact seconds until quota reset.",
          "Analogy: Rate limiting algorithms are like subway turnstiles and theme park queues: Fixed Window is a subway turnstile resetting a counter every hour on the hour (vulnerable to bursts at 1:59 and 2:01). Sliding Window smooths the count over a moving 60-minute window. Token Bucket is an arcade dispenser dropping 1 token every second up to a bucket capacity of 10 (allows short rapid bursts of gaming, but throttles sustained play). Concurrency Limiter is an elevator that strictly permits maximum 10 passengers inside at any given moment.",
          "// 1. Production Partitioned Rate Limiter Configuration in Program.cs (.NET 8)\nbuilder.Services.AddRateLimiter(options =>\n{\n    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;\n    \n    // Custom 429 ProblemDetails Rejection Callback with Retry-After Header:\n    options.OnRejected = async (context, token) =>\n    {\n        context.HttpContext.Response.Headers.Append(\"Retry-After\", \"60\");\n        await context.HttpContext.Response.WriteAsJsonAsync(new ProblemDetails\n        {\n            Status = StatusCodes.Status429TooManyRequests,\n            Title = \"Rate Limit Exceeded\",\n            Detail = \"You have exceeded your permitted API request quota. Please retry in 60 seconds.\",\n            Type = \"https://httpstatuses.io/429\"\n        }, cancellationToken: token);\n    };\n\n    // Partition Limiter by User ID (Authenticated) or IP Address (Anonymous):\n    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>\n    {\n        var userId = httpContext.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;\n        var partitionKey = userId ?? httpContext.Connection.RemoteIpAddress?.ToString() ?? \"anonymous\";\n\n        return RateLimitPartition.GetTokenBucketLimiter(partitionKey, key => new TokenBucketRateLimiterOptions\n        {\n            TokenLimit = 100, // Maximum burst capacity\n            ReplenishmentPeriod = TimeSpan.FromMinutes(1),\n            TokensPerPeriod = 20, // Refill 20 tokens per minute\n            QueueLimit = 0 // Reject immediately when empty\n        });\n    });\n});\n\n// 2. Wire Middleware into Program.cs:\napp.UseRateLimiter();\napp.MapControllers().RequireRateLimiting(\"GlobalLimiter\");",
          "Pro tip: Always include the 'Retry-After' HTTP response header on 429 responses. Well-behaved automated HTTP clients and SDKs (like Polly and HttpClient) use this header to automatically back off and retry requests without human intervention!"),
        DC("Rate Limiting Middleware in ASP.NET Core — Microsoft Learn", "https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit", "Microsoft Learn"),
        YT("Built-in Rate Limiting in .NET 7/8 — Nick Chapsas", "https://www.youtube.com/watch?v=wXJmJp5q2i4", "Nick Chapsas"),
        RD("Token Bucket vs Sliding Window Rate Limiting — ByteByteGo", "https://bytebytego.com/courses/system-design-interview/design-a-rate-limiter", "ByteByteGo")
      ],
      prac: [
        EX("Configure Token Bucket and Concurrency Rate Limiters", "https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit", "Microsoft Learn", "Rate Limit Practice"),
        CH("Build a Multi-Tenant Tiered Rate Limiter with Redis Backplane", "https://github.com/dotnet/AspNetCore.Docs", "GitHub", "Limiter Challenge")
      ],
      cert: [
        CO("Microsoft Certified: Azure Developer Associate (AZ-204)", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Professional Certification"),
        CF("High-Performance ASP.NET Core API Design — Pluralsight", "https://www.pluralsight.com/", "Pluralsight", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The 4 Rate Limiting Algorithms",
          subtitle: "Fixed Window, Sliding Window, Token Bucket, and Concurrency Limiter",
          content: "ASP.NET Core (.NET 7/8+) includes native implementations of the four industry-standard rate limiting algorithms:\n\n1. Fixed Window: Allows N requests per fixed time interval (e.g. 100 req/min). Vulnerable to boundary traffic bursts (e.g. 100 requests at 0:59 and 100 requests at 1:01).\n2. Sliding Window: Divides the time window into segments, smoothing out boundary bursts by computing a weighted moving average.\n3. Token Bucket: Maintains a bucket with maximum capacity T. Tokens refill at a steady rate. Allows burst traffic up to capacity while enforcing average throughput.\n4. Concurrency Limiter: Restricts the number of SIMULTANEOUS in-flight requests executing concurrently, protecting CPU and database connection pools.",
          codeSnippet: `// 1. Sliding Window Limiter Registration
options.AddSlidingWindowLimiter("SlidingPolicy", opt =>
{
    opt.PermitLimit = 50;
    opt.Window = TimeSpan.FromMinutes(1);
    opt.SegmentsPerWindow = 6; // 10-second segments
    opt.QueueLimit = 5;
});

// 2. Concurrency Limiter for Heavy Reporting Endpoints
options.AddConcurrencyLimiter("ReportingPolicy", opt =>
{
    opt.PermitLimit = 5; // Max 5 simultaneous reports executing at once!
    opt.QueueLimit = 10;
});`,
          keyTakeaways: [
            "Fixed Window is simple but vulnerable to edge boundary bursts.",
            "Sliding Window smooths traffic across sub-segments.",
            "Token Bucket allows controlled burst traffic with constant refill rate.",
            "Concurrency Limiter bounds simultaneous active executions."
          ],
          proTip: "Use Concurrency Limiters on heavy CPU or database-intensive endpoints (like PDF generation or bulk CSV exports) to prevent resource starvation on the server."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: PartitionedRateLimiter Architecture",
          subtitle: "Partitioning by Client IP, Tenant Slug, and Authenticated User ID",
          content: "Applying a single global rate limit across all traffic punishes legitimate users when an attacker floods the server.\n\nPartitioned Limiting Mechanics:\n- 'PartitionedRateLimiter.Create<HttpContext, TKey>()' partitions limits by a unique partition key.\n- For authenticated requests: Partition by 'User.Id' or 'TenantId'.\n- For anonymous requests: Partition by 'HttpContext.Connection.RemoteIpAddress'.",
          codeSnippet: `// Partitioned Rate Limiter Strategy
PartitionedRateLimiter.Create<HttpContext, string>(context =>
{
    // Authenticated users get partitioned by User ID:
    if (context.User.Identity?.IsAuthenticated == true)
    {
        var userId = context.User.FindFirst(ClaimTypes.NameIdentifier)!.Value;
        return RateLimitPartition.GetSlidingWindowLimiter(userId, _ => new SlidingWindowRateLimiterOptions
        {
            PermitLimit = 1000,
            Window = TimeSpan.FromHours(1)
        });
    }

    // Anonymous users get partitioned by IP Address:
    var clientIp = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    return RateLimitPartition.GetFixedWindowLimiter(clientIp, _ => new FixedWindowRateLimiterOptions
    {
        PermitLimit = 30,
        Window = TimeSpan.FromMinutes(1)
    });
});`,
          keyTakeaways: [
            "PartitionedRateLimiter isolates rate limits per user, tenant, or client IP.",
            "Prevents a single malicious IP from exhausting API capacity for other users.",
            "Enables dynamic tier-based rate limits (Free vs Enterprise)."
          ],
          proTip: "When running behind a reverse proxy (like Cloudflare or NGINX), ensure 'app.UseForwardedHeaders()' is configured so 'RemoteIpAddress' reflects the real client IP rather than the proxy's IP."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Custom OnRejected Callbacks & HTTP 429 Specs",
          subtitle: "Retry-After Headers, RFC 7807 ProblemDetails, and Client Telemetry",
          content: "When rate limits are exceeded, APIs must return HTTP 429 Too Many Requests with informative headers and payloads.\n\nKey Rejection Elements:\n1. 'Retry-After: <seconds>': Informs the client when the quota will replenish.\n2. 'OnRejected' Callback: Allows customizing the JSON response payload to output RFC 7807 ProblemDetails.",
          codeSnippet: `// Customizing Rejection Response
options.OnRejected = async (context, cancellationToken) =>
{
    context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
    context.HttpContext.Response.Headers["Retry-After"] = "30";

    await context.HttpContext.Response.WriteAsJsonAsync(new ProblemDetails
    {
        Status = StatusCodes.Status429TooManyRequests,
        Title = "Too Many Requests",
        Detail = "Rate limit threshold reached. Please throttle your requests.",
        Instance = context.HttpContext.Request.Path
    }, cancellationToken: cancellationToken);
};`,
          keyTakeaways: [
            "HTTP 429 is the official status code for rate limit rejection.",
            "Retry-After header instructs client SDKs how long to wait before retrying.",
            "OnRejected callback emits clean ProblemDetails JSON payloads."
          ],
          proTip: "Log rate limit rejections as Warnings in your logging infrastructure to detect ongoing DDoS attacks and brute-force attempts in real time."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Endpoint Policy Assignment",
          subtitle: "[EnableRateLimiting], [DisableRateLimiting], and Minimal API Integration",
          content: "Rate limiting policies can be applied globally or selectively targeted to individual controllers, actions, or Minimal API route groups.\n\nApplying Policies:\n1. Controller Attribute: '[EnableRateLimiting(\"SlidingPolicy\")]'.\n2. Exemption Attribute: '[DisableRateLimiting]' (e.g. for health checks).\n3. Minimal APIs: '.RequireRateLimiting(\"SlidingPolicy\")'.",
          codeSnippet: `// 1. Controller Endpoint Policy Assignment
[ApiController]
[Route("api/[controller]")]
[EnableRateLimiting("StrictApiLimit")]
public class AuthController : ControllerBase
{
    [HttpPost("login")] // Inherits StrictApiLimit (5 attempts/min)
    public IActionResult Login() => Ok();

    [HttpGet("public-key")]
    [DisableRateLimiting] // Exempt from rate limiting!
    public IActionResult GetPublicKey() => Ok();
}

// 2. Minimal API Policy Assignment:
app.MapGet("/api/search", () => ...).RequireRateLimiting("SearchLimiter");`,
          keyTakeaways: [
            "EnableRateLimiting attaches specific rate policies to controllers or actions.",
            "DisableRateLimiting exempts critical endpoints (like health checks or static keys).",
            "Minimal APIs use .RequireRateLimiting(\"policyName\")."
          ],
          proTip: "Apply strict rate limiting (e.g. 5 requests per minute) to authentication and password reset endpoints to thwart automated credential stuffing and brute-force attacks."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Distributed Rate Limiting with Redis",
          subtitle: "Synchronizing Rate Limiter State Across Multiple Server Nodes",
          content: "Built-in ASP.NET Core rate limiting runs in-memory on each local server node. In a cluster of 10 load-balanced servers, a user limited to 10 req/min could theoretically execute 100 requests across all servers.\n\nDistributed Rate Limiting with Redis:\n- Store token counters and sliding timestamps in a central Redis instance using atomic Redis Lua scripts.\n- Guarantees exact global request limits regardless of which backend server node handles the request.",
          codeSnippet: `// Distributed Rate Limiting via Redis Lua Script Architecture:
// HTTP Request -> [Node 1] -> Redis EVAL (Atomic INCR + EXPIRE)
// If count > limit -> Return 429 Too Many Requests!`,
          keyTakeaways: [
            "In-memory rate limiters track counters per individual server process.",
            "Multi-node cloud deployments require a distributed Redis backplane for exact limits.",
            "Atomic Redis Lua scripts prevent race conditions during concurrent request bursts."
          ],
          proTip: "When using Redis rate limiting, ensure low Redis network latency (<1ms) or use local in-memory token buffering with asynchronous Redis sync to avoid adding latency to every API call."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What HTTP status code must be returned when an API client exceeds its allowed request rate limit?", options: ["HTTP 429 Too Many Requests", "HTTP 400 Bad Request", "HTTP 403 Forbidden", "HTTP 503 Service Unavailable"], correctAnswer: 0 },
          { id: "q2", question: "What standard HTTP response header should be included with a 429 response to indicate how many seconds the client must wait before retrying?", options: ["Retry-After", "Wait-Time", "Reset-In", "RateLimit-Reset"], correctAnswer: 0 },
          { id: "q3", question: "Which rate limiting algorithm allows short rapid bursts of traffic up to a maximum bucket capacity while continuously replenishing permits at a constant rate?", options: ["Token Bucket", "Fixed Window", "Concurrency Limiter", "FIFO Queue"], correctAnswer: 0 },
          { id: "q4", question: "Which rate limiting algorithm is specifically designed to bound the number of concurrent in-flight requests executing simultaneously on the server?", options: ["Concurrency Limiter", "Sliding Window", "Token Bucket", "Fixed Window"], correctAnswer: 0 },
          { id: "q5", question: "What class is used in ASP.NET Core to partition rate limits by client IP address, authenticated user ID, or tenant key?", options: ["PartitionedRateLimiter", "RateLimiterGroup", "IpThrottler", "TenantLimiter"], correctAnswer: 0 },
          { id: "q6", question: "What callback on RateLimiterOptions allows writing custom ProblemDetails JSON responses and setting response headers on rejection?", options: ["options.OnRejected", "options.OnThrottled", "options.OnError", "options.OnBlock"], correctAnswer: 0 },
          { id: "q7", question: "What attribute can be placed on an individual controller action to exempt it from rate limiting policies?", options: ["[DisableRateLimiting]", "[BypassLimit]", "[AllowAll]", "[IgnoreThrottle]"], correctAnswer: 0 },
          { id: "q8", question: "Why is a single Fixed Window rate limiter vulnerable to traffic spikes at window boundaries?", options: ["A client can send the maximum limit at the end of window 1 and another full limit at the start of window 2, doubling throughput in a short span", "It runs out of RAM", "It resets the database", "It requires HTTPS"], correctAnswer: 0 },
          { id: "q9", question: "What backing store is used to synchronize rate limiting counters across multiple load-balanced ASP.NET Core container instances?", options: ["Redis (using atomic operations or Lua scripts)", "Local SSD", "Browser Cookie", "Windows Registry"], correctAnswer: 0 },
          { id: "q10", question: "Where in Program.cs must 'app.UseRateLimiter()' be placed relative to 'app.UseRouting()' and 'app.MapControllers()'?", options: ["Between UseRouting and MapControllers", "Before UseExceptionHandler", "After app.Run()", "Inside ConfigureKestrel"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
