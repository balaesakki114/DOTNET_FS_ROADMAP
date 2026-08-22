import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./azureHelpers";

export const AZURE_PHASE_1: Phase = {
  label: "Phase 1 — Azure Compute: PaaS Web Apps, Serverless Functions & Container Apps",
  subs: [
    {
      title: "1. Azure App Service & Enterprise Web App Architecture",
      detail: "Master hosting production web applications and REST APIs on Azure App Service: App Service Plans (Free/Shared, Basic, Standard, Premium v3, Isolated v2 for dedicated hardware), Deployment Slots for zero-downtime Blue/Green releases (Auto-Swap, traffic percentage routing for Canary testing), Horizontal & Vertical Autoscale rules (CPU, memory, custom metrics, scheduled scale), Regional VNet Integration for secure outbound access to private databases, Custom Domains with free managed TLS/SSL certificates, Health Check auto-healing, and Kudu Diagnostic Console.",
      tags: ["App Service", "PaaS", "Deployment Slots", "Autoscale", "VNet Integration", "Kudu", "Blue/Green", "TLS", "AZ-204"],
      key: ["App Service Plan Tiers & Sizing", "Deployment Slots & Zero-Downtime Swap", "Autoscale Metric Rules", "Regional VNet Integration"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Zero-Downtime Canary Deployment with Azure App Service Slots & Traffic Routing",
          "Operating an e-commerce platform during Black Friday: Deploying a new checkout service directly to production risks catastrophic downtime if a bug slips through. Using App Service Deployment Slots, the new release is deployed to a 'staging' slot, warmed up with pre-flight smoke tests against private databases via VNet Integration, and allocated 10% of real production traffic using Slot Traffic Routing. Once error rates stay at 0%, a single slot swap switches staging to production instantly with zero dropped HTTP requests.",
          "Analogy: App Service is like a fully managed high-rise office building. You don't have to maintain the structural foundation, air conditioning, or electricity (OS, hardware, hypervisor patches)—you simply move your team and furniture (your code and containers) into the suite. Deployment slots are like having an identical mirrored suite next door to test your new setup before switching the room key card.",
          `# 1. Azure CLI: Create Premium App Service Plan with Regional VNet Integration
az appservice plan create \\
  --name "asp-enterprise-prod" \\
  --resource-group "rg-enterprise-prod" \\
  --location "eastus" \\
  --sku "P1v3" \\
  --is-linux

# 2. Create Web App for .NET 8 / 9 with Staging Slot
az webapp create \\
  --name "app-ecommerce-api" \\
  --plan "asp-enterprise-prod" \\
  --resource-group "rg-enterprise-prod" \\
  --runtime "DOTNETCORE:8.0"

az webapp deployment slot create \\
  --name "app-ecommerce-api" \\
  --resource-group "rg-enterprise-prod" \\
  --slot "staging"

# 3. Route 10% Production Traffic to Staging (Canary Testing)
az webapp traffic-routing set \\
  --name "app-ecommerce-api" \\
  --resource-group "rg-enterprise-prod" \\
  --distribution staging=10

# 4. Atomic Zero-Downtime Swap after Validation
az webapp deployment slot swap \\
  --name "app-ecommerce-api" \\
  --resource-group "rg-enterprise-prod" \\
  --slot "staging" \\
  --target-slot "production"`,
          "Pro tip: App settings marked as 'Deployment slot setting' (sticky settings) do NOT swap when you perform a slot swap. Use this for environment-specific variables like database connection strings or third-party test API keys!"),
        DC("Azure App Service Official Documentation", "https://learn.microsoft.com/en-us/azure/app-service/", "Microsoft Learn"),
        YT("Azure App Service Deep Dive — John Savill's Technical Training", "https://www.youtube.com/watch?v=Kz_W6_O8N8U", "John Savill"),
        CR("AZ-204: Create Azure App Service Web Apps — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/create-azure-app-service-web-apps/", "Microsoft Learn")
      ],
      prac: [
        EX("Deploy and Configure Deployment Slots in App Service", "https://learn.microsoft.com/en-us/training/modules/stage-deploy-app-service-deployment-slots/", "MS Learn", "Interactive Lab"),
        CH("Configure Metric-Based Autoscale Rules for an App Service Plan", "https://learn.microsoft.com/en-us/azure/app-service/manage-scale-up", "Microsoft Docs", "Autoscale Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("AZ-204 Azure Developer Associate Exam Prep — Alan Rodrigues", "https://www.udemy.com/course/az-204-developing-solutions-for-microsoft-azure-developer-associate/", "Udemy", "Top-Rated Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Azure App Service Architecture & Zero-Downtime Swaps",
          subtitle: "App Service Plans, Scaling Dimensions, Deployment Slots, and VNet Integration",
          content: `Azure App Service is Microsoft's enterprise Platform as a Service (PaaS) for hosting web apps, mobile backends, and RESTful APIs.\n\nApp Service Plan Sizing:\n- The App Service Plan (ASP) defines the region, instance size (CPU/RAM), and scaling limits.\n- All apps assigned to the same ASP share the exact same underlying VM compute resources.\n- Scale Up (Vertical): Increase CPU/Memory/Features (e.g. Basic -> Premium v3).\n- Scale Out (Horizontal): Increase number of VM instances (e.g. 1 -> 10 instances) via metric rules (Average CPU > 75% for 5 mins) or schedules.\n\nDeployment Slots & Swap Mechanics:\n1. Deploy artifact to Staging slot.\n2. Warm up staging instances (App Service pings the root URL or 'applicationInitialization' path in web.config).\n3. Swap: Azure's load balancers seamlessly update internal routing rules to point production IP traffic to the warm staging instance.\n4. Previous production instance becomes the new staging instance, enabling instant 1-click rollbacks if issues arise.`,
          codeSnippet: `// ASP.NET Core Program.cs configuring Health Check for App Service Auto-Heal:
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHealthChecks();

var app = builder.Build();
app.MapHealthChecks("/healthz"); // Configured in App Service -> Monitoring -> Health Check
app.Run();`,
          keyTakeaways: [
            "App Service Plans define the compute boundary; multiple web apps can share a single plan.",
            "Deployment slot swaps execute zero-downtime traffic rerouting at the Azure load balancer level.",
            "Regional VNet Integration allows App Service to securely access private subnets and databases without public internet exposure."
          ],
          proTip: "Always configure the 'Health Check' feature in App Service. If an instance fails 3 consecutive health probes at `/healthz`, Azure automatically removes it from the load balancer rotation and replaces it with a healthy VM."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the relationship between an Azure App Service Plan and an App Service Web App?", options: ["An App Service Plan is a billing invoice only", "The App Service Plan defines the physical compute resources (CPU, RAM, region, and scale limits) shared by all web apps hosted inside it", "A Web App can only have one App Service Plan in the entire Azure subscription", "They are identical"], correctAnswer: 1 },
          { id: "q2", question: "What is the primary benefit of using Azure App Service Deployment Slots?", options: ["Free storage", "Zero-downtime deployments by allowing code to be deployed, warmed up, and tested in a staging slot before performing an instantaneous atomic traffic swap with production", "Automatic database backup", "Disables CORS"], correctAnswer: 1 },
          { id: "q3", question: "What happens to App Settings marked as 'Deployment slot setting' (sticky settings) during a slot swap?", options: ["They are deleted", "They remain anchored to their specific slot and do NOT move or swap environments", "They swap with production", "They are converted to environment secrets"], correctAnswer: 1 },
          { id: "q4", question: "Which feature enables an Azure App Service hosted on Linux or Windows to make outbound calls directly into a private Azure Virtual Network (VNet)?", options: ["Azure ExpressRoute only", "Regional VNet Integration", "Public IP whitelist", "FTP publishing"], correctAnswer: 1 },
          { id: "q5", question: "What does 'Scale Out' mean in the context of Azure App Service?", options: ["Upgrading from 4GB RAM to 16GB RAM", "Increasing the number of virtual machine instances running your application to distribute traffic load", "Deleting older web apps", "Changing cloud region"], correctAnswer: 1 },
          { id: "q6", question: "How does App Service 'Traffic Routing' support Canary releases?", options: ["By blocking 90% of requests", "By directing a specified percentage (e.g. 10%) of live production requests to a staging slot to test a new version under real user conditions", "By converting HTTP to gRPC", "By caching HTML"], correctAnswer: 1 },
          { id: "q7", question: "What is 'Kudu' (SCM) in Azure App Service?", options: ["A machine learning model", "The administrative backend and diagnostic developer portal accessible via `https://<app-name>.scm.azurewebsites.net` for log inspection, environment exploration, and deployment management", "A NoSQL database", "A firewall"], correctAnswer: 1 },
          { id: "q8", question: "Which App Service pricing tier is the minimum required to enable Deployment Slots and manual/autoscale?", options: ["Free Tier", "Standard Tier (S1)", "Basic Tier (B1)", "Consumption Tier"], correctAnswer: 1 },
          { id: "q9", question: "What happens when you configure the 'Always On' setting in an App Service Plan (Standard or higher)?", options: ["Bills you double", "Keeps the app loaded into memory continuously to eliminate cold-start latencies for incoming requests", "Prevents server reboots forever", "Disables SSL"], correctAnswer: 1 },
          { id: "q10", question: "What tool in Azure App Service automatically restarts your application instance if it exceeds memory limits or request failure thresholds?", options: ["Azure Bastion", "Auto-Heal (Diagnostic Rules)", "Azure Policy", "Cost Management"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Azure Functions & Modern Serverless Architectures (.NET Isolated Worker)",
      detail: "Master event-driven serverless computing on Azure: .NET 8 / 9 Isolated Worker Model (`Microsoft.Azure.Functions.Worker`), In-process vs Isolated model architectural differences, Declarative Triggers (HTTP, Timer cron, Blob Storage, Cosmos DB Change Feed, Service Bus Queue/Topic, Event Hubs, Event Grid), Input and Output Bindings, Hosting Plans (Consumption plan pay-per-execution, Flex Consumption with fast scaling, Premium plan with dedicated pre-warmed instances and VNet integration), Cold Start mitigation strategies, Application Insights distributed telemetry, and local debugging with Azure Functions Core Tools (`func start`).",
      tags: ["Azure Functions", "Serverless", "Isolated Worker", "Triggers", "Bindings", "Flex Consumption", "Cold Start", "Event-Driven", "AZ-204"],
      key: [".NET Isolated Worker Model", "Declarative Triggers & Output Bindings", "Consumption vs Premium vs Flex Plans", "Application Insights Distributed Telemetry"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Real-Time Payment Event Processing with Cosmos DB & Service Bus Triggers in .NET Isolated Worker",
          "Building a high-throughput payment processing pipeline handling 50,000 transactions/minute: Orders submitted via API are published to an Azure Service Bus queue. An Azure Function running on .NET 8 Isolated Worker triggers on incoming queue messages, verifies fraud parameters, updates an order document in Cosmos DB via an output binding, and dispatches a confirmation email event via an Event Grid output binding—scaling automatically from 0 to 200 concurrent worker instances in seconds.",
          "Analogy: Serverless Functions are like hiring a master on-demand emergency electrician. You don't pay a full-time monthly salary when no electrical work is needed (zero idle cost). When a wire sparks (trigger event fires), the electrician arrives immediately, performs the exact repair (function executes), and leaves, billing you strictly for the exact gigabyte-seconds of work performed.",
          `// Production .NET 8 / 9 Isolated Worker Azure Function with Service Bus & Cosmos DB Bindings
using System.Net;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Azure.Functions.Worker.Http;
using Microsoft.Extensions.Logging;

public class PaymentProcessorFunction
{
    private readonly ILogger<PaymentProcessorFunction> _logger;

    public PaymentProcessorFunction(ILogger<PaymentProcessorFunction> logger)
    {
        _logger = logger;
    }

    // 1. Service Bus Trigger + Cosmos DB Output Binding in Isolated Worker Model
    [Function("ProcessPaymentQueue")]
    [CosmosDBOutput(
        databaseName: "ECommerceDB",
        containerName: "Payments",
        Connection = "CosmosDbConnectionString",
        CreateIfNotExists = true)]
    public PaymentRecord Run(
        [ServiceBusTrigger("payment-orders", Connection = "ServiceBusConnection")] OrderMessage order,
        FunctionContext context)
    {
        _logger.LogInformation("Processing payment for Order: {OrderId}, Amount: {Amount}", 
            order.OrderId, order.TotalAmount);

        // Transform and return entity directly to Cosmos DB via output binding!
        return new PaymentRecord
        {
            id = Guid.NewGuid().ToString(),
            OrderId = order.OrderId,
            UserId = order.UserId,
            Amount = order.TotalAmount,
            Status = "Paid",
            ProcessedAt = DateTime.UtcNow
        };
    }
}

public record OrderMessage(string OrderId, string UserId, decimal TotalAmount);
public record PaymentRecord
{
    public string id { get; init; } = default!;
    public string OrderId { get; init; } = default!;
    public string UserId { get; init; } = default!;
    public decimal Amount { get; init; }
    public string Status { get; init; } = default!;
    public DateTime ProcessedAt { get; init; }
}`,
          "Pro tip: In .NET 8/9, Microsoft standardized exclusively on the 'Isolated Worker Model'. It runs your function code in a separate .NET process from the Azure Functions host runtime, giving you 100% control over dependency injection, middleware pipelines, and package versions with zero version conflicts!"),
        DC("Azure Functions .NET Isolated Worker Guide", "https://learn.microsoft.com/en-us/azure/azure-functions/dotnet-isolated-process-guide", "Microsoft Learn"),
        YT("Azure Functions Isolated Worker Model in .NET — Tim Corey", "https://www.youtube.com/watch?v=Fj2F70WcZ_Q", "IAmTimCorey"),
        CR("AZ-204: Develop Azure Functions — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/create-serverless-applications/", "Microsoft Learn")
      ],
      prac: [
        EX("Create an Event-Driven Azure Function with Azure Cosmos DB Triggers", "https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger", "MS Learn", "Lab"),
        CH("Build a Resilient Retry Pipeline with Azure Functions & Dead-Letter Queues", "https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-service-bus-trigger", "Microsoft Docs", "Serverless Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("Azure Serverless Architectures & Functions Masterclass", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Azure Functions Isolated Worker Paradigm",
          subtitle: "Process Isolation, Trigger Dispatching, Bindings, and Hosting Plans",
          content: `Azure Functions enables developers to write event-driven code that scales dynamically on demand.\n\nIsolated Worker vs In-Process Model:\n- In-Process (Legacy): Ran in the same .NET process as the Functions host runtime. Bound to host dependencies and specific .NET versions.\n- Isolated Worker (Modern Standard): Runs your code in an independent, lightweight .NET console process. You configure standard ASP.NET Core middleware, custom Dependency Injection via 'HostBuilder', and can use any .NET version immediately upon release.\n\nHosting Plan Comparison:\n1. Consumption Plan: Scales from 0 to 200 instances automatically based on event queue depth. Pay strictly for memory consumed per millisecond of execution. Subject to initial cold-starts when scaling from 0.\n2. Premium Plan: Pre-warmed instances to eliminate cold starts completely, VNet integration for private corporate network access, and unlimited execution duration.\n3. Flex Consumption Plan: Modern high-concurrency plan offering virtual network support, fast scale-out, and per-instance concurrency controls at lower entry costs.`,
          codeSnippet: `// Program.cs for .NET Isolated Worker Host:
using Microsoft.Extensions.Hosting;

var host = new HostBuilder()
    .ConfigureFunctionsWebApplication() // Integrates ASP.NET Core integration!
    .ConfigureServices(services => {
        // Register standard DI services
    })
    .Build();

host.Run();`,
          keyTakeaways: [
            "The Isolated Worker model isolates your application code from the Azure Functions host runtime.",
            "Declarative input and output bindings eliminate boilerplate SDK connection code.",
            "Use Premium or Flex Consumption plans when zero cold-start latency and VNet connectivity are mandatory."
          ],
          proTip: "Use `[CosmosDBTrigger]` to listen to the Cosmos DB Change Feed. It automatically maintains lease collections across scaled-out function instances to ensure each database change event is processed at least once without manual concurrency locks."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary architectural advantage of the .NET Isolated Worker Model for Azure Functions?", options: ["It compiles C# to Python", "It runs your function code in a separate process from the Functions host runtime, granting full control over dependencies, middleware, and .NET runtime versions", "It makes all functions synchronous", "It removes the need for Azure"], correctAnswer: 1 },
          { id: "q2", question: "What is the difference between an Azure Function 'Trigger' and an 'Input Binding'?", options: ["Triggers are only for HTTP", "A Trigger defines WHAT causes a function to execute (and only one trigger per function is allowed), whereas an Input Binding declaratively pulls external data (e.g. Blob, Cosmos DB) into the function parameters", "They are synonyms", "Input bindings execute first"], correctAnswer: 1 },
          { id: "q3", question: "Which Azure Functions hosting plan scales dynamically from 0 instances and bills you strictly for the execution time (GB-seconds) used?", options: ["Dedicated App Service Plan", "Consumption Plan", "Isolated v2 Plan", "Static Web Apps"], correctAnswer: 1 },
          { id: "q4", question: "What is a 'Cold Start' in Azure Functions?", options: ["A hardware failure", "The latency incurred when a function app must allocate a new container VM and initialize the .NET runtime after being idle at 0 instances", "A scheduled timer", "A database timeout"], correctAnswer: 1 },
          { id: "q5", question: "Which hosting plan guarantees pre-warmed instances to eliminate cold starts while supporting Virtual Network (VNet) integration?", options: ["Free Plan", "Premium Plan (EP1/EP2/EP3)", "Shared Plan", "Basic Plan"], correctAnswer: 1 },
          { id: "q6", question: "What does an 'Output Binding' in Azure Functions accomplish?", options: ["Logs messages to the console only", "Declaratively writes the return value or out parameters of a function directly to an external service (like Cosmos DB, Queue, or Blob) without manually writing SDK client code", "Sends an email to the administrator", "Terminates the function"], correctAnswer: 1 },
          { id: "q7", question: "How does the Azure Cosmos DB Trigger track which document changes have already been processed across multiple scaled function instances?", options: ["By locking the database", "By maintaining a distributed state in a dedicated 'Lease Collection' container", "Using cookies", "By saving state on local disk"], correctAnswer: 1 },
          { id: "q8", question: "What CLI tool allows developers to run, test, and debug Azure Functions locally with full trigger emulation?", options: ["Azure Functions Core Tools ('func start')", "kubectl", "az serverless", "npm start"], correctAnswer: 0 },
          { id: "q9", question: "Can a single Azure Function have multiple Triggers defined simultaneously?", options: ["Yes, up to 10 triggers", "No, an Azure Function must have exactly one single trigger that initiates its execution", "Only in the Premium plan", "Only on Windows"], correctAnswer: 1 },
          { id: "q10", question: "What is the default execution timeout limit for an Azure Function running on the Consumption Plan?", options: ["1 second", "5 minutes (can be configured up to a maximum of 10 minutes)", "24 hours", "Unlimited"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Durable Functions & Stateful Serverless Workflow Orchestration",
      detail: "Master stateful workflow orchestration on top of serverless infrastructure: Durable Functions architecture (Storage provider state persistence via Azure Storage Tables/Blobs/Queues or Netherite engine), The 4 Function Types (Client Starter, Orchestrator, Activity, and Entity functions), Orchestrator code determinism constraints (No DateTime.UtcNow, no Guid.NewGuid(), no I/O or database calls directly in orchestrators), Enterprise Workflow Patterns: 1) Function Chaining, 2) Fan-Out / Fan-In parallel batching, 3) Async HTTP API Polling (202 Accepted + Location header), 4) External Event Monitoring / Human Approval with durable timers and cancellation.",
      tags: ["Durable Functions", "Workflow Orchestration", "Serverless", "Fan-Out Fan-In", "Determinism", "Stateful", "Human Interaction", "AZ-204"],
      key: ["Orchestrator, Activity & Entity Functions", "Orchestrator Determinism Invariants", "Fan-Out / Fan-In Parallel Pattern", "Human Approval & External Event Polling"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Order Fulfillment Workflow with Human Approval & Fan-Out Inventory Checks",
          "Building an enterprise logistics processing workflow: When an order exceeds $10,000, the system must perform parallel inventory checks across 5 regional warehouses (Fan-Out/Fan-In), reserve funds via credit gateway, and pause execution for up to 72 hours awaiting manager approval via a signed email webhook (Human Interaction pattern). If approved within 72 hours, the shipment activity is triggered; if the durable timer expires, the reservation is rolled back automatically.",
          "Analogy: A Durable Orchestrator is like a corporate project manager with a notebook. The manager never does physical labor (activity work like packing boxes or calling banks)—they simply write down the plan, assign tasks to workers (Activity functions), and go to sleep (consume 0 compute/RAM). When a worker completes a task, the manager wakes up, checks off the notebook step, and assigns the next job.",
          `// Production .NET Durable Functions Orchestrator Pattern (Fan-Out/Fan-In + Human Approval)
using Microsoft.Azure.Functions.Worker;
using Microsoft.Azure.Functions.Worker.Http;
using Microsoft.DurableTask;
using Microsoft.Extensions.Logging;

public class OrderFulfillmentWorkflow
{
    // 1. Client Starter Function: Initiates the Orchestration via HTTP
    [Function("StartOrderWorkflow")]
    public static async Task<HttpResponseData> Start(
        [HttpTrigger(AuthorizationLevel.Anonymous, "post")] HttpRequestData req,
        [DurableClient] DurableTaskClient client,
        FunctionContext context)
    {
        string instanceId = await client.ScheduleNewOrchestrationInstanceAsync(nameof(OrderOrchestrator));
        // Returns 202 Accepted with statusQueryGetUri polling URL automatically!
        return await client.CreateCheckStatusResponseAsync(req, instanceId);
    }

    // 2. Durable Orchestrator Function: MUST BE 100% DETERMINISTIC!
    [Function(nameof(OrderOrchestrator))]
    public static async Task<string> OrderOrchestrator(
        [OrchestrationTrigger] TaskOrchestrationContext context)
    {
        ILogger logger = context.CreateReplaySafeLogger(nameof(OrderFulfillmentWorkflow));

        // Pattern 1: Function Chaining
        bool paymentApproved = await context.CallActivityAsync<bool>(nameof(ChargePaymentActivity), 12500m);
        if (!paymentApproved) return "Payment Rejected";

        // Pattern 2: Fan-Out / Fan-In (Parallel Inventory Reservation across 3 Warehouses)
        var warehouseTasks = new List<Task<bool>>
        {
            context.CallActivityAsync<bool>(nameof(ReserveStockActivity), "Warehouse-East"),
            context.CallActivityAsync<bool>(nameof(ReserveStockActivity), "Warehouse-West"),
            context.CallActivityAsync<bool>(nameof(ReserveStockActivity), "Warehouse-Central")
        };
        await Task.WhenAll(warehouseTasks); // Fan-in: Wait for all parallel jobs to finish

        // Pattern 3: Human Interaction with Durable Timer Timeout (72 Hours)
        using var cts = new CancellationTokenSource();
        Task timeoutTask = context.CreateTimer(context.CurrentUtcDateTime.AddHours(72), cts.Token);
        Task<bool> approvalTask = context.WaitForExternalEvent<bool>("ManagerApprovalEvent");

        Task winner = await Task.WhenAny(approvalTask, timeoutTask);
        if (winner == approvalTask && approvalTask.Result)
        {
            cts.Cancel(); // Cancel durable timer
            await context.CallActivityAsync(nameof(DispatchShipmentActivity), "Order-1001");
            return "Order Shipped Successfully";
        }

        return "Order Cancelled due to Manager Rejection or Timeout";
    }

    // 3. Activity Functions: Non-deterministic work (DB, APIs, Network I/O)
    [Function(nameof(ChargePaymentActivity))]
    public static bool ChargePaymentActivity([ActivityTrigger] decimal amount) => true;

    [Function(nameof(ReserveStockActivity))]
    public static bool ReserveStockActivity([ActivityTrigger] string warehouse) => true;

    [Function(nameof(DispatchShipmentActivity))]
    public static void DispatchShipmentActivity([ActivityTrigger] string orderId) { /* ... */ }
}`,
          "Pro tip: Orchestrator functions use Event Sourcing (Replay). Never do direct network I/O, SQL queries, or use `DateTime.UtcNow` / `Guid.NewGuid()` inside an orchestrator! Always use `context.CurrentUtcDateTime`, `context.NewGuid()`, and offload I/O to Activity Functions."),
        DC("Azure Durable Functions Overview — Microsoft Learn", "https://learn.microsoft.com/en-us/azure/azure-functions/durable/durable-functions-overview", "Microsoft Learn"),
        YT("Durable Functions in .NET Deep Dive — Microsoft Developer", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "Microsoft Developer"),
        CR("AZ-204: Implement Azure Durable Functions — Microsoft Learn", "https://learn.microsoft.com/en-us/training/modules/create-long-running-serverless-workflow-with-durable-functions/", "Microsoft Learn")
      ],
      prac: [
        EX("Build a Long-Running Approval Workflow with Durable Functions", "https://learn.microsoft.com/en-us/azure/azure-functions/durable/durable-functions-sequence", "MS Learn", "Hands-On Lab"),
        CH("Implement Fan-Out/Fan-In Batch Image Processor with Durable Tasks", "https://learn.microsoft.com/en-us/azure/azure-functions/durable/durable-functions-cloud-backup", "Microsoft Docs", "Workflow Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("Azure Serverless Orchestrations with Durable Functions", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Event Sourcing Mechanics of Durable Functions",
          subtitle: "Replay Model, Orchestrator Constraints, and the 4 Core Workflow Patterns",
          content: `Durable Functions is an extension of Azure Functions that enables stateful serverless orchestrations in code.\n\nThe Event Sourcing Replay Model:\n- When an orchestrator calls 'await context.CallActivityAsync()', the runtime schedules an activity message and suspends the orchestrator instance (releasing CPU/memory to 0 cost).\n- When the activity completes, the orchestrator function is RE-INVOKED from the very top (line 1).\n- During replay, previous completed awaits are returned instantly from the execution history table in Azure Storage without re-executing!\n\nOrchestrator Code Constraints (Strict Determinism Rule):\n1. Must NEVER call 'DateTime.UtcNow' or 'DateTime.Now' -> Use 'context.CurrentUtcDateTime'.\n2. Must NEVER call 'Guid.NewGuid()' -> Use 'context.NewGuid()'.\n3. Must NEVER call database queries, HTTP APIs, or file I/O -> Offload strictly into Activity Functions.\n4. Must NEVER create non-durable threads ('Task.Run') or infinite unbounded loops.`,
          codeSnippet: `// Raising an external human approval event via REST or SDK:
await client.RaiseEventAsync(instanceId, "ManagerApprovalEvent", true);`,
          keyTakeaways: [
            "Durable Functions automatically manage state checkpoints and replay history in Azure Storage.",
            "Orchestrator functions must remain 100% deterministic to survive event-sourcing replays.",
            "Fan-Out/Fan-In runs multiple activities in parallel and aggregates results with 'Task.WhenAll'."
          ],
          proTip: "When starting a durable workflow via HTTP, calling `client.CreateCheckStatusResponseAsync(req, instanceId)` returns an HTTP 202 Accepted response with pre-built status and termination webhook endpoints out of the box."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary role of an 'Orchestrator Function' in Azure Durable Functions?", options: ["To execute direct database queries", "To define the workflow logic, sequence, and coordination of activity functions in code while maintaining state across replays", "To compile C# to WebAssembly", "To host Docker containers"], correctAnswer: 1 },
          { id: "q2", question: "Why must code inside an Azure Durable Orchestrator function be strictly deterministic?", options: ["To reduce file size", "Because the orchestrator function is replayed from the beginning multiple times as activities finish, and non-deterministic logic would cause replay state mismatch exceptions", "To prevent SQL injection", "Because C# requires it"], correctAnswer: 1 },
          { id: "q3", question: "Which of the following is FORBIDDEN inside a Durable Orchestrator function body?", options: ["Calling 'context.CallActivityAsync()'", "Directly making an HTTP call using 'HttpClient' or reading 'DateTime.UtcNow'", "Calling 'Task.WhenAll()'", "Calling 'context.CreateTimer()'"], correctAnswer: 1 },
          { id: "q4", question: "What workflow pattern executes multiple activity tasks concurrently in parallel and waits for all of them to finish before continuing?", options: ["Function Chaining", "Fan-Out / Fan-In", "Async HTTP Polling", "Circuit Breaker"], correctAnswer: 1 },
          { id: "q5", question: "How does an Orchestrator function safely obtain the current timestamp without violating determinism rules?", options: ["DateTime.Now", "context.CurrentUtcDateTime", "DateTime.UtcNow", "new Date()"], correctAnswer: 1 },
          { id: "q6", question: "What HTTP response code is returned by 'CreateCheckStatusResponseAsync()' when a client starts a long-running Durable orchestration?", options: ["200 OK", "202 Accepted (with status query URLs in headers)", "301 Moved Permanently", "500 Internal Error"], correctAnswer: 1 },
          { id: "q7", question: "What is an 'Activity Function' in Durable Functions?", options: ["A function that performs physical CPU/IO work (database queries, network requests) scheduled by the orchestrator", "A function that runs in the browser", "A game engine loop", "A timer only"], correctAnswer: 0 },
          { id: "q8", question: "How can a Durable Orchestrator wait for external human approval (e.g. manager clicking an email link) with a timeout?", options: ["Using a while(true) loop with Thread.Sleep()", "Using 'context.WaitForExternalEvent<T>()' combined with 'context.CreateTimer()' via 'Task.WhenAny()'", "By polling a database every second", "By rebooting the server"], correctAnswer: 1 },
          { id: "q9", question: "What underlying storage engine does Durable Functions use by default to persist execution history and message queues?", options: ["Azure Storage Tables, Queues & Blobs", "Local RAM only", "MySQL", "Redis only"], correctAnswer: 0 },
          { id: "q10", question: "What are 'Durable Entities' used for in Azure Durable Functions?", options: ["Drawing 3D graphics", "Implementing the Virtual Actor pattern to manage fine-grained, stateful serverless objects with explicit operations and state persistence", "Configuring virtual networks", "Managing Azure billing"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. Azure Container Apps (ACA) & Microservices Container Ecosystem",
      detail: "Master modern microservices and containerized workloads on Azure: Azure Container Apps (ACA) serverless container platform built on Kubernetes (AKS), Azure Container Registry (ACR tasks, geo-replication, vulnerability scanning), KEDA (Kubernetes Event-driven Autoscaling) for scaling containers from 0 to N instances based on HTTP requests, Kafka/Service Bus queue depth, or CPU/Memory, Dapr (Distributed Application Runtime) integration for service invocation, state management, and pub/sub, Envoy proxy ingress (Split-traffic Blue/Green revisions, internal vs external ingress), and ACA vs AKS (Azure Kubernetes Service) architectural selection criteria.",
      tags: ["Container Apps", "ACA", "ACR", "Containers", "Docker", "KEDA", "Dapr", "Microservices", "AKS", "AZ-204"],
      key: ["Serverless Containers with Azure Container Apps", "KEDA Event-Driven Scale-to-Zero", "Dapr Microservice Building Blocks", "Revision Management & Traffic Splitting"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Event-Driven Video Transcoding Microservice with Azure Container Apps & KEDA",
          "Operating a media platform transcoding user-uploaded 4K videos: Running a permanent AKS Kubernetes cluster with dedicated GPU VMs costs $3,000/month even during idle nighttime hours. Migrating the transcoding workers to Azure Container Apps with KEDA scaling on Azure Storage Queue length scales instances to zero (0 containers = $0 cost) when no videos are in queue, and scales out dynamically to 50 parallel container instances when a batch upload occurs, slashing cloud costs by 80%.",
          "Analogy: AKS (Kubernetes) is like owning and maintaining a fleet of 50 tractor-trailer semi-trucks—you are responsible for managing engine diagnostics, tire rotations, and transmission fluid (nodes, control planes, ingress controllers, cluster upgrades). Azure Container Apps is like on-demand container shipping—you just hand them your standardized shipping container (Docker image), and Azure scales and drives the trucks automatically!",
          `# 1. Create Azure Container Registry (ACR) & Build Image
az acr create --resource-group "rg-microservices" --name "acrenterpriseprod" --sku "Standard"

az acr build --registry "acrenterpriseprod" --image "orders-api:v1.0" .

# 2. Create Azure Container Apps Managed Environment
az containerapp env create \\
  --name "aca-env-prod" \\
  --resource-group "rg-microservices" \\
  --location "eastus"

# 3. Deploy Container App with KEDA Service Bus Queue Scale-to-Zero Rule
az containerapp create \\
  --name "orders-processor" \\
  --resource-group "rg-microservices" \\
  --environment "aca-env-prod" \\
  --image "acrenterpriseprod.azurecr.io/orders-api:v1.0" \\
  --target-port 80 \\
  --ingress "external" \\
  --min-replicas 0 \\
  --max-replicas 30 \\
  --scale-rule-name "servicebus-scale" \\
  --scale-rule-type "azure-servicebus" \\
  --scale-rule-metadata \\
      queueName="orders-queue" \\
      messageCount="5" \\
      namespace="sb-enterprise-prod"`,
          "Pro tip: Use Azure Container Apps when you want the power of Kubernetes (KEDA autoscaling, Dapr microservice sidecars, ingress traffic splitting) without the operational burden of managing Kubernetes control planes, node pools, or helm charts!"),
        DC("Azure Container Apps Official Documentation", "https://learn.microsoft.com/en-us/azure/container-apps/", "Microsoft Learn"),
        YT("Azure Container Apps Deep Dive — John Savill", "https://www.youtube.com/watch?v=ui_04_hR2aA", "John Savill"),
        CR("Dapr on Azure Container Apps — Microsoft Learn", "https://learn.microsoft.com/en-us/azure/container-apps/dapr-overview", "Microsoft Learn")
      ],
      prac: [
        EX("Deploy Microservices with Dapr and Azure Container Apps", "https://learn.microsoft.com/en-us/training/modules/deploy-microservice-azure-container-apps/", "MS Learn", "Lab"),
        CH("Configure KEDA Scale-to-Zero Rules on Azure Service Bus", "https://learn.microsoft.com/en-us/azure/container-apps/scale-app", "Microsoft Docs", "Scaling Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("Microservices in Azure Container Apps & Kubernetes", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Azure Container Apps & the Serverless Microservices Platform",
          subtitle: "Kubernetes without Cluster Management, KEDA Autoscaling, and Dapr Sidecars",
          content: `Azure Container Apps (ACA) is a fully managed serverless container runtime designed specifically for microservices and event-driven background jobs.\n\nCore Architectural Components:\n1. Managed Environment: The secure boundary and Virtual Network enclosing a group of container apps sharing the same log workspace and Dapr components.\n2. Revisions & Traffic Splitting: Every container update creates an immutable Revision. The built-in Envoy ingress proxy allows splitting live HTTP traffic (e.g. 80% to Rev-1, 20% to Rev-2) for zero-downtime Canary testing.\n3. KEDA (Kubernetes Event-driven Autoscaling):\n   - Scales replicas from 0 to N based on real-time event triggers (HTTP concurrent requests, Azure Service Bus queue depth, Kafka lag, cron schedules).\n4. Dapr (Distributed Application Runtime) Integration:\n   - Injects sidecar containers providing uniform HTTP/gRPC APIs for service-to-service invocation (with mTLS encryption), distributed state management (Redis/Cosmos), pub/sub messaging, and secret stores.`,
          codeSnippet: `// Dapr Service Invocation in C# .NET:
var daprClient = new DaprClientBuilder().Build();
var response = await daprClient.InvokeMethodAsync<Order, Confirmation>(
    "inventory-service", // Target ACA app name
    "reserve-stock",     // Method endpoint
    new Order { Id = "101" });`,
          keyTakeaways: [
            "Azure Container Apps provides serverless container hosting with native scale-to-zero capabilities.",
            "KEDA scales container instances based on external event metrics, not just CPU/Memory.",
            "Dapr simplifies microservice communication, distributed state, and pub/sub via sidecars."
          ],
          proTip: "Set `minReplicas: 0` in Azure Container Apps for background queue workers to completely eliminate compute costs when your message queues are empty."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is Azure Container Apps (ACA)?", options: ["A virtual machine manager", "A fully managed serverless container platform built on Kubernetes that allows running microservices and jobs with automatic scale-to-zero without managing K8s clusters", "A source code repository", "A database engine"], correctAnswer: 1 },
          { id: "q2", question: "What is 'KEDA' in Azure Container Apps?", options: ["A database driver", "Kubernetes Event-driven Autoscaling: an engine that drives container scaling (including scaling to 0) based on external event sources like queue depth or HTTP load", "A network firewall", "A container compiler"], correctAnswer: 1 },
          { id: "q3", question: "What capability does Dapr (Distributed Application Runtime) provide to Azure Container Apps?", options: ["CSS styling", "Standardized microservice building blocks for service-to-service invocation, state stores, pub/sub messaging, and secret access via sidecars", "Docker image creation only", "Operating system updates"], correctAnswer: 1 },
          { id: "q4", question: "How does Azure Container Apps handle Blue/Green deployments and Canary testing?", options: ["By rebooting the server", "Through Revisions and built-in Envoy ingress traffic splitting (e.g. routing 10% traffic to Revision B and 90% to Revision A)", "By creating a new subscription", "Using DNS records only"], correctAnswer: 1 },
          { id: "q5", question: "What is the primary difference between Azure Container Apps (ACA) and Azure Kubernetes Service (AKS)?", options: ["ACA is only for Windows", "AKS gives full low-level control over Kubernetes nodes, control planes, and cluster configs, while ACA abstracts all cluster management and provides serverless scaling", "AKS is serverless, ACA is not", "There is no difference"], correctAnswer: 1 },
          { id: "q6", question: "What is an 'Azure Container Apps Environment'?", options: ["A development computer", "A secure administrative and network boundary around a group of container apps that share a Virtual Network and Log Analytics workspace", "An npm package", "A Dockerfile"], correctAnswer: 1 },
          { id: "q7", question: "What is Azure Container Registry (ACR)?", options: ["A private Docker container registry hosted in Azure for storing, building, and managing OCI container images", "A public search engine", "A code editor", "A database"], correctAnswer: 0 },
          { id: "q8", question: "What setting in Azure Container Apps allows a worker app to scale completely down to zero instances when idle?", options: ["replicas: -1", "minReplicas: 0", "autoShutdown: true", "scale: off"], correctAnswer: 1 },
          { id: "q9", question: "What is 'ACR Tasks' in Azure Container Registry?", options: ["A project management tool", "A suite of features for automated container image building, patching, and automated builds triggered by source code git commits", "A billing calculator", "A virtual network"], correctAnswer: 1 },
          { id: "q10", question: "Can Azure Container Apps communicate internally with other container apps in the same environment without public internet exposure?", options: ["No, all apps must have public IPs", "Yes, using Internal Ingress with private service discovery (`http://<app-name>`)", "Only via external VPN", "Only with Azure ExpressRoute"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
