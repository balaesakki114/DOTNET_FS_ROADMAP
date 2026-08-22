import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./azureHelpers";

export const AZURE_PHASE_5: Phase = {
  label: "Phase 5 — Azure DevOps, IaC (Bicep/Terraform), Observability & SRE",
  subs: [
    {
      title: "1. Infrastructure as Code (IaC) with Azure Bicep & Declarative Templates",
      detail: "Master modern declarative infrastructure provisioning on Azure: Azure Bicep domain-specific language (DSL) vs legacy JSON ARM templates, Bicep syntax (Parameters, Variables, Resource definitions, Outputs, Decorators like `@secure()`), Modularization with Bicep Modules & Private Module Registries, Loops (`[for in]`), Conditional deployments (`if`), Template functions, Bicep Linter, 'What-If' (`az deployment group what-if`) deployment change impact preview, and Terraform AzureRM provider integration.",
      tags: ["IaC", "Bicep", "ARM", "Terraform", "DevOps", "What-If", "Modules", "AZ-400", "AZ-204"],
      key: ["Azure Bicep vs JSON ARM Templates", "Bicep Modularization & Parameters", "Deployment Previews with 'What-If'", "Secure Decorators & Outputs"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Automated Multi-Tier Cloud Provisioning with Modular Azure Bicep & What-If Previews",
          "Provisioning an enterprise production environment consisting of App Services, Azure SQL, Redis Cache, and Key Vault: Writing 2,500 lines of complex JSON ARM templates leads to syntax bugs and merge conflicts. Refactoring the infrastructure into concise, modular Azure Bicep files ('appservice.bicep', 'database.bicep', 'network.bicep') reduces code volume by 70%. Running 'az deployment group what-if' in the CI/CD pull request outputs a visual color-coded diff of every resource to be created or modified, preventing accidental resource deletions before merging to main.",
          "Analogy: Legacy ARM JSON templates are like writing a novel in raw binary machine code—verbose, hard to read, and full of repetitive syntax noise. Azure Bicep is like writing clean, readable modern English that compiles automatically into the exact same low-level machine instructions, making infrastructure as expressive and modular as modern software code.",
          "// main.bicep — Production Azure Infrastructure Definition\n" +
          "@description('The deployment environment name (dev, staging, prod)')\n" +
          "@allowed(['dev', 'staging', 'prod'])\n" +
          "param environmentName string = 'prod'\n\n" +
          "@description('The primary Azure location for all resources')\n" +
          "param location string = resourceGroup().location\n\n" +
          "@secure()\n" +
          "@description('Administrator password for Azure SQL Server')\n" +
          "param sqlAdminPassword string\n\n" +
          "var appServicePlanName = 'asp-enterprise-' + environmentName\n" +
          "var webAppName = 'app-api-' + environmentName\n\n" +
          "// 1. Deploy App Service Plan (PaaS Compute)\n" +
          "resource appServicePlan 'Microsoft.Web/serverfarms@2023-01-01' = {\n" +
          "  name: appServicePlanName\n" +
          "  location: location\n" +
          "  sku: {\n" +
          "    name: 'P1v3'\n" +
          "    tier: 'PremiumV3'\n" +
          "  }\n" +
          "  properties: {\n" +
          "    reserved: true // Linux runtime\n" +
          "  }\n" +
          "}\n\n" +
          "// 2. Deploy Linux Web App with System-Assigned Managed Identity\n" +
          "resource webApp 'Microsoft.Web/sites@2023-01-01' = {\n" +
          "  name: webAppName\n" +
          "  location: location\n" +
          "  identity: {\n" +
          "    type: 'SystemAssigned'\n" +
          "  }\n" +
          "  properties: {\n" +
          "    serverFarmId: appServicePlan.id\n" +
          "    siteConfig: {\n" +
          "      linuxFxVersion: 'DOTNETCORE|8.0'\n" +
          "      alwaysOn: true\n" +
          "      http20Enabled: true\n" +
          "      minTlsVersion: '1.2'\n" +
          "    }\n" +
          "  }\n" +
          "}\n\n" +
          "// 3. Output Web App Hostname & Managed Identity PrincipalId\n" +
          "output webAppHostName string = webApp.properties.defaultHostName\n" +
          "output webAppPrincipalId string = webApp.identity.principalId",
          "Pro tip: Always run `az deployment group what-if --template-file main.bicep` in your pull request pipeline! It simulates the deployment against live Azure state and highlights created (green), modified (purple), and deleted (orange) resources before any changes are committed."),
        DC("Azure Bicep Official Documentation", "https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/", "Microsoft Learn"),
        YT("Azure Bicep Complete Masterclass — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-400: Manage infrastructure as code with Bicep — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/bicep-author/", "Microsoft Learn")
      ],
      prac: [
        EX("Build and Deploy a Modular Multi-Tier Environment using Azure Bicep", "https://learn.microsoft.com/en-us/training/modules/build-first-bicep-template/", "MS Learn", "Lab"),
        CH("Implement Bicep Conditional Deployments and Resource Loops", "https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/loops", "Microsoft Docs", "Bicep Challenge")
      ],
      cert: [
        CF("AZ-400: Designing and Implementing Microsoft DevOps Solutions", "https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/", "Microsoft", "DevOps Engineer Expert"),
        CO("Azure Bicep & Terraform Infrastructure as Code Masterclass", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Azure Bicep Declarative Engine",
          subtitle: "Bicep Syntax, Type Safety, Modules, and What-If Deployment Verification",
          content: "Azure Bicep is a transparent abstraction over ARM templates designed to provide a cleaner syntax and first-class tooling for Infrastructure as Code.\n\nBicep Advantages over ARM JSON:\n- Concise syntax with type inference and automatic dependency resolution.\n- No complex 'concat()' or '[parameters('x')]' boilerplate strings.\n- Modularization: Reference child templates with 'module myModule \"./modules/storage.bicep\" = { ... }'.\n- Day-Zero Resource Support: All new Azure features and API versions are supported in Bicep immediately upon release.\n\nKey Language Features:\n1. Decorators: '@secure()' (prevents logging passwords), '@allowed()', '@minLength()', '@description()'.\n2. Loops: '[for item in list:]' for provisioning multiple resources dynamically.\n3. Conditionals: 'if (isProduction) { ... }' for toggling resource tiers or diagnostic settings based on environment.\n4. What-If Operation: Pre-flight preview that calculates the exact delta against active Azure Resource Manager state without making changes.",
          codeSnippet: "// Bicep Module Invocation:\n" +
            "module databaseModule './modules/sqlDatabase.bicep' = {\n" +
            "  name: 'sqlDeployment'\n" +
            "  params: {\n" +
            "    serverName: 'sql-enterprise-' + environmentName\n" +
            "    adminPassword: sqlAdminPassword\n" +
            "  }\n" +
            "}",
          keyTakeaways: [
            "Bicep compiles directly into standard ARM template JSON during deployment.",
            "Use `@secure()` decorator on sensitive parameters to keep them out of deployment logs.",
            "`what-if` analysis allows teams to verify infrastructure changes before execution."
          ],
          proTip: "Use Bicep's `existing` keyword (`resource kv 'Microsoft.KeyVault/vaults@2023-01-01' existing = { name: 'my-kv' }`) to reference pre-existing cloud resources without redeploying them."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is Azure Bicep?", options: ["A programming language for iOS apps", "A domain-specific language (DSL) that uses declarative syntax to deploy and manage Azure resources as Infrastructure as Code", "A database query engine", "A virtual machine operating system"], correctAnswer: 1 },
          { id: "q2", question: "What does the '@secure()' decorator on a Bicep parameter ensure?", options: ["Encrypts the parameter with BitLocker", "Prevents parameter values (such as passwords or API keys) from being saved in deployment history or logged in cleartext", "Makes the parameter mandatory", "Requires two-factor authentication to compile"], correctAnswer: 1 },
          { id: "q3", question: "What command in Azure CLI performs a pre-flight simulation of a Bicep template against live Azure state to display a color-coded change delta?", options: ["az bicep test", "az deployment group what-if", "az dry-run", "az simulate"], correctAnswer: 1 },
          { id: "q4", question: "How does Azure Bicep handle dependencies between resources (e.g. creating an App Service Plan before the Web App)?", options: ["You must specify manual sleep timers", "Bicep automatically infers and creates implicit dependencies when one resource references the ID or property of another resource", "Dependencies are not supported", "You must order lines alphabetically"], correctAnswer: 1 },
          { id: "q5", question: "What is the purpose of a Bicep 'Module'?", options: ["To install npm packages", "To package and reuse multi-resource Bicep definitions into composable, testable components across different projects", "To compile C# classes", "To compress files into ZIP format"], correctAnswer: 1 },
          { id: "q6", question: "What keyword in Bicep allows you to reference an already existing Azure resource without redeploying it?", options: ["import", "existing", "reference", "include"], correctAnswer: 1 },
          { id: "q7", question: "Does Azure Bicep require an external state file (like Terraform's `.tfstate`) to track cloud state?", options: ["Yes, stored in Azure Storage", "No, Azure Resource Manager (ARM) itself acts as the native source of truth for all resource state", "Yes, stored locally on the developer machine", "Only in production"], correctAnswer: 1 },
          { id: "q8", question: "How do you conditionally deploy a resource in Azure Bicep based on an environment parameter?", options: ["Using a switch statement", "Using the `if (condition)` expression before the resource body", "By deleting the file in dev", "Using try/catch"], correctAnswer: 1 },
          { id: "q9", question: "What file extension is used for Azure Bicep template files?", options: [".arm", ".bicep", ".tf", ".json"], correctAnswer: 1 },
          { id: "q10", question: "Can Azure Bicep templates be transpiled/compiled directly into standard ARM JSON templates?", options: ["No", "Yes, using the `az bicep build` command", "Only on Windows", "Only through Visual Studio Enterprise"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. CI/CD Automation with GitHub Actions & Azure DevOps (OIDC Workload Identity)",
      detail: "Master continuous integration and continuous delivery (CI/CD) pipelines targeting Azure: Multi-stage YAML pipelines (Build, Unit Test, Publish Artifacts, Multi-Environment Deployments), GitHub Actions workflows vs Azure Pipelines, OIDC (OpenID Connect) Workload Identity Federation (Eliminating stored long-lived Service Principal secrets/passwords in CI/CD runners), Deployment Environments with approval gates, variable groups, secret masking, and Zero-Downtime Blue/Green Slot swap deployment actions.",
      tags: ["CI/CD", "DevOps", "GitHub Actions", "Azure Pipelines", "OIDC", "Workload Identity", "Zero-Downtime", "AZ-400"],
      key: ["OIDC Workload Identity Federation in CI/CD", "Multi-Stage YAML Deployment Pipelines", "Zero-Downtime Slot Deployment Automation", "Deployment Approvals & Environments"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Passwordless Enterprise CI/CD Pipeline with GitHub Actions, OIDC & Azure App Service",
          "Operating an automated enterprise release pipeline: Storing long-lived Azure Service Principal client secrets inside GitHub Actions repository secrets creates a severe security vulnerability if secrets expire or are exfiltrated. Configuring OIDC Workload Identity Federation allows GitHub Actions to exchange an ephemeral OIDC token directly with Microsoft Entra ID. The pipeline securely logs in ('azure/login@v2'), deploys the .NET artifact to the staging slot, runs integration smoke tests, and executes an automated slot swap with zero long-lived passwords!",
          "Analogy: OIDC Workload Identity in CI/CD is like an airport passport scanner. Instead of giving the GitHub build robot a master physical key to all company servers (storing long-lived passwords in git secrets), the robot presents its verified digital passport (GitHub OIDC cryptographic token) at the gate; Azure verifies the signature and grants a 15-minute temporary visitor pass.",
          "# .github/workflows/deploy-azure.yml — Passwordless OIDC CI/CD Pipeline\n" +
          "name: Deploy .NET API to Azure App Service\n\n" +
          "on:\n" +
          "  push:\n" +
          "    branches: [ main ]\n\n" +
          "permissions:\n" +
          "  id-token: write # Mandatory for OIDC token exchange!\n" +
          "  contents: read\n\n" +
          "jobs:\n" +
          "  build-and-deploy:\n" +
          "    runs-on: ubuntu-latest\n" +
          "    environment: production\n" +
          "    steps:\n" +
          "      - uses: actions/checkout@v4\n\n" +
          "      - name: Setup .NET 8 SDK\n" +
          "        uses: actions/setup-dotnet@v4\n" +
          "        with:\n" +
          "          dotnet-version: '8.0.x'\n\n" +
          "      - name: Build & Publish Release Artifacts\n" +
          "        run: dotnet publish -c Release -o ./publish\n\n" +
          "      # 1. Passwordless OIDC Login to Microsoft Azure\n" +
          "      - name: Azure Login via OIDC Workload Identity\n" +
          "        uses: azure/login@v2\n" +
          "        with:\n" +
          "          client-id: ${{ secrets.AZURE_CLIENT_ID }}\n" +
          "          tenant-id: ${{ secrets.AZURE_TENANT_ID }}\n" +
          "          subscription-id: ${{ secrets.AZURE_SUBSCRIPTION_ID }}\n\n" +
          "      # 2. Deploy Artifact to Staging Slot\n" +
          "      - name: Deploy to Azure Web App Staging Slot\n" +
          "        uses: azure/webapps-deploy@v3\n" +
          "        with:\n" +
          "          app-name: 'app-ecommerce-api'\n" +
          "          slot-name: 'staging'\n" +
          "          package: './publish'\n\n" +
          "      # 3. Swap Staging Slot to Production\n" +
          "      - name: Swap Staging Slot to Production\n" +
          "        run: |\n" +
          "          az webapp deployment slot swap \\\n" +
          "            --name 'app-ecommerce-api' \\\n" +
          "            --resource-group 'rg-enterprise-prod' \\\n" +
          "            --slot 'staging' \\\n" +
          "            --target-slot 'production'",
          "Pro tip: Always configure OIDC Workload Identity Federation for GitHub Actions and Azure DevOps instead of storing Service Principal client secrets. OIDC tokens expire automatically after each job run, completely eliminating credential leak risks!"),
        DC("Azure DevOps Pipelines Documentation", "https://learn.microsoft.com/en-us/azure/devops/pipelines/", "Microsoft Learn"),
        YT("GitHub Actions with Azure OIDC Workload Identity — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-400: Implement continuous deployment with GitHub Actions — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/implement-continuous-deployment/", "Microsoft Learn")
      ],
      prac: [
        EX("Configure GitHub Actions CI/CD to Deploy .NET to Azure using OIDC Authentication", "https://learn.microsoft.com/en-us/azure/developer/github/connect-from-azure", "MS Learn", "Lab"),
        CH("Build a Multi-Stage Azure DevOps Pipeline with Deployment Gates", "https://learn.microsoft.com/en-us/azure/devops/pipelines/release/approvals/", "Microsoft Docs", "DevOps Challenge")
      ],
      cert: [
        CF("AZ-400: Designing and Implementing Microsoft DevOps Solutions", "https://learn.microsoft.com/en-us/credentials/certifications/devops-engineer/", "Microsoft", "DevOps Engineer Expert"),
        CO("Azure DevOps & GitHub Actions CI/CD Masterclass", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Zero-Secret CI/CD with OIDC Workload Identity",
          subtitle: "YAML Multi-Stage Pipelines, OIDC Federation, and Release Gates",
          content: "Modern cloud DevOps eliminates hardcoded credentials in continuous integration and deployment pipelines.\n\nOIDC Workload Identity Federation Mechanics:\n1. The CI runner (GitHub Actions / Azure DevOps) requests an ephemeral JWT identity token signed by the provider's private key.\n2. The runner presents this token to Microsoft Entra ID.\n3. Entra ID validates the cryptographic token issuer and subject (e.g. 'repo:myorg/myrepo:ref:refs/heads/main').\n4. If valid, Entra ID returns a short-lived Azure access token (valid for ~15 minutes) with RBAC permissions.\n\nEnterprise Release Best Practices:\n- Multi-Stage Pipelines: Separate Build, Test, Staging, and Production stages.\n- Deployment Approvals: Require manual review from lead engineers or security audits before promoting to production.\n- Automated Health Verification: Run smoke tests against /healthz on staging before triggering slot swaps.",
          codeSnippet: `// Azure CLI: Configure OIDC Federated Credential for GitHub Actions:
az ad app federated-credential create \\
  --id {app-registration-id} \\
  --parameters '{"name":"gh-actions-main","issuer":"https://token.actions.githubusercontent.com","subject":"repo:myorg/myrepo:ref:refs/heads/main","audiences":["api://AzureADTokenExchange"]}'`,
          keyTakeaways: [
            "OIDC eliminates long-lived Service Principal client secrets from CI/CD repositories.",
            "Multi-stage YAML pipelines ensure artifacts are tested before reaching production.",
            "Automated slot swaps provide zero-downtime releases with instant rollback capability."
          ],
          proTip: "In GitHub Actions, use `environment: production` to configure required reviewers and deployment protection rules directly in the GitHub repository settings."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary security advantage of using OIDC Workload Identity Federation in GitHub Actions and Azure DevOps?", options: ["It speeds up compilation", "It eliminates the need to create, store, or rotate long-lived Azure Service Principal passwords/secrets in CI/CD runners", "It allows deploying without Azure permissions", "It bypasses firewalls"], correctAnswer: 1 },
          { id: "q2", question: "What permission in a GitHub Actions workflow YAML is required to allow OIDC token generation?", options: ["permissions: admin", "permissions: id-token: write", "permissions: root: true", "permissions: secrets: all"], correctAnswer: 1 },
          { id: "q3", question: "What is a 'Deployment Environment' in Azure DevOps Pipelines and GitHub Actions used for?", options: ["Installing Node.js", "Defining a logical deployment target (e.g. 'production') with approval gates, manual review requirements, and deployment history tracking", "A local virtual machine", "An Azure billing group"], correctAnswer: 1 },
          { id: "q4", question: "What action is used to authenticate GitHub Actions to Microsoft Azure using OIDC?", options: ["azure/login@v2", "docker/login", "azure/auth-secret", "ssh/connect"], correctAnswer: 0 },
          { id: "q5", question: "How does a CI/CD pipeline execute a zero-downtime deployment to Azure App Service?", options: ["By rebooting the server at midnight", "By deploying the build artifact to a staging slot, verifying health, and executing a slot swap with production", "By editing files live over FTP", "By deleting the old web app"], correctAnswer: 1 },
          { id: "q6", question: "What is an 'Artifact' in a CI/CD pipeline?", options: ["A historical computer museum piece", "The compiled, tested, and packaged output (e.g. zip file or container image) produced by the build stage and consumed by deployment stages", "An error log", "A database backup"], correctAnswer: 1 },
          { id: "q7", question: "What is a 'Service Connection' in Azure DevOps?", options: ["An internet router", "A secure configuration that stores authentication details (such as OIDC Workload Identity) allowing Azure DevOps pipelines to access external systems like Azure subscriptions", "A database connection string", "A VPN tunnel"], correctAnswer: 1 },
          { id: "q8", question: "What happens if an approval gate on a Production stage is rejected by a reviewer?", options: ["The repository is deleted", "The production deployment is cancelled immediately, and no changes are made to the production environment", "The pipeline retries infinitely", "The previous version is deleted"], correctAnswer: 1 },
          { id: "q9", question: "Which file format is the standard for defining modern multi-stage pipelines in both Azure DevOps and GitHub Actions?", options: ["XML", "YAML", "JSON", "INI"], correctAnswer: 1 },
          { id: "q10", question: "What is 'Branch Protection' in git repositories?", options: ["Locking the hard drive", "Enforcing rules (e.g. requiring PR reviews and passing CI checks) before code can be merged into critical branches like `main`", "Encrypting branch names", "A local firewall"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Azure Monitor, Application Insights & Distributed Tracing (KQL & OpenTelemetry)",
      detail: "Master enterprise cloud observability, monitoring, and diagnostic troubleshooting on Azure: Azure Monitor architecture (Metrics vs Logs), Log Analytics Workspaces, Kusto Query Language (KQL for log analysis, aggregations, time-series, and joins), Application Insights for APM (Application Performance Monitoring: Requests, Dependencies, Exceptions, Page Views, Custom Telemetry), Distributed Tracing with OpenTelemetry (.NET `System.Diagnostics.Activity` & W3C TraceContext headers), Live Metrics Stream, Metric Alert Rules & Action Groups (PagerDuty, SMS, Email, Webhooks), and Azure Dashboards & Workbooks.",
      tags: ["Azure Monitor", "Application Insights", "KQL", "Observability", "Distributed Tracing", "OpenTelemetry", "Alerts", "APM", "AZ-204", "AZ-400"],
      key: ["Log Analytics & Kusto Query Language (KQL)", "Application Insights APM & Distributed Tracing", "OpenTelemetry & W3C TraceContext", "Metric Alerts & Action Groups"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Troubleshooting Distributed Microservice Latency Spikes with Application Insights & KQL",
          "Diagnosing an intermittent 5-second latency spike in an e-commerce checkout flow spanning 4 microservices: Using Application Insights with OpenTelemetry distributed tracing, the W3C `traceparent` header correlates the HTTP request across all 4 services. Executing a Kusto Query Language (KQL) query in Log Analytics isolates the exact bottleneck: an unindexed database query in the inventory service taking 4,800ms. An automated Metric Alert fires whenever P95 request duration exceeds 1,000ms, immediately alerting on-call engineers via SMS and Slack webhook.",
          "Analogy: Application Insights distributed tracing is like a FedEx package barcode tracking system. When a customer orders a gift, the package receives a single unique tracking number (TraceId). As the package moves through trucks, airplanes, customs, and local delivery vans (different microservices and database calls), every scan is logged against that exact same barcode—allowing you to see instantly which specific sorting station held the package for 3 days!",
          `// 1. C# .NET 8 Program.cs: Register Application Insights & OpenTelemetry Telemetry
using Azure.Monitor.OpenTelemetry.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// Zero-Code Config: Pulls 'APPLICATIONINSIGHTS_CONNECTION_STRING' from App Service settings
builder.Services.AddOpenTelemetry()
       .UseAzureMonitor();

var app = builder.Build();
app.MapGet("/api/checkout", async (ILogger<Program> logger, HttpClient httpClient) =>
{
    logger.LogInformation("Processing Checkout for User 402");
    
    // Automatically propagates W3C TraceContext headers across HTTP microservices!
    var response = await httpClient.GetAsync("https://inventory-service/api/stock");
    return Results.Ok(new { status = "Confirmed" });
});
app.Run();

// 2. KQL (Kusto Query Language) in Log Analytics: Find Top 10 Slowest Endpoints
/*
requests
| where timestamp > ago(24h)
| where success == true
| summarize RequestCount = count(), 
            AvgDurationMs = avg(duration), 
            P95DurationMs = percentile(duration, 95) by name
| where RequestCount > 100
| order by P95DurationMs desc
| take 10
*/`,
          "Pro tip: In Log Analytics, use `dependencies | where success == false` to instantly pinpoint third-party API or SQL database call failures across your distributed application without sifting through millions of lines of raw logs!"),
        DC("Azure Monitor & Application Insights Documentation", "https://learn.microsoft.com/en-us/azure/azure-monitor/", "Microsoft Learn"),
        YT("KQL & Application Insights Deep Dive — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-204: Monitor, troubleshoot, and optimize Azure solutions — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/monitor-and-troubleshoot-azure-solutions/", "Microsoft Learn")
      ],
      prac: [
        EX("Write KQL Queries in Log Analytics to Diagnose Exceptions and Latency", "https://learn.microsoft.com/en-us/azure/azure-monitor/logs/log-analytics-tutorial", "MS Learn", "Lab"),
        CH("Configure Metric Alerts and Action Groups for High Error Rates", "https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/tutorial-metric-alert", "Microsoft Docs", "Alerting Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("Azure Monitor, KQL & Observability Masterclass", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Azure Monitor & Observability Ecosystem",
          subtitle: "Metrics vs Logs, KQL Syntax, Application Insights APM, and Alerting",
          content: `Observability provides deep actionable insights into cloud health, performance, and user behavior.\n\nMetrics vs Logs:\n- Metrics: Numerical time-series data measured at regular intervals (e.g. CPU %, Memory %, HTTP Request Rate). Extremely lightweight, stored for 93 days, ideal for real-time alerting.\n- Logs: Structured event records (Requests, Exceptions, Traces, Custom events) stored in a Log Analytics Workspace and queried with KQL.\n\nApplication Insights Core Telemetry Tables:\n1. 'requests': Incoming HTTP requests (URL, duration, status code, success/fail).\n2. 'dependencies': Outbound calls to SQL, Redis, HTTP APIs, and Azure SDKs.\n3. 'exceptions': Unhandled exceptions and stack traces.\n4. 'traces': Application log messages emitted via 'ILogger'.\n\nAlerting & Action Groups:\n- Metric Alert: Fires when a metric crosses a threshold (e.g. P95 Duration > 2s for 5m).\n- Log Alert: Fires when a KQL query returns matching records (e.g. > 10 HTTP 500 errors in 5m).\n- Action Groups: Define WHO to notify (SMS, Email, PagerDuty, Webhooks, Azure Logic Apps).`,
          codeSnippet: `// KQL Query to track Exception rate by type:
exceptions
| where timestamp > ago(1h)
| summarize ErrorCount = count() by type, problemId
| order by ErrorCount desc`,
          keyTakeaways: [
            "Metrics are ideal for real-time alerts; Logs are ideal for deep root-cause diagnostic queries.",
            "KQL (Kusto Query Language) provides fast filtering, aggregation, and time-series analysis.",
            "OpenTelemetry and Application Insights correlate distributed requests across microservice boundaries."
          ],
          proTip: "Use 'Live Metrics Stream' in Application Insights during a deployment to watch incoming requests, exceptions, and server CPU in real time (< 1s latency) as users hit the new release."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What query language is used to analyze logs in Azure Monitor Log Analytics workspaces?", options: ["SQL", "KQL (Kusto Query Language)", "GraphQL", "Python only"], correctAnswer: 1 },
          { id: "q2", question: "What is the primary purpose of 'Application Insights' in Microsoft Azure?", options: ["To design UI layouts", "Application Performance Monitoring (APM) to track incoming requests, outbound dependencies, exceptions, performance bottlenecks, and distributed traces", "A database server", "To send promotional emails"], correctAnswer: 1 },
          { id: "q3", question: "What open standard does modern Azure Application Insights use for distributed tracing across microservices?", options: ["OpenTelemetry (W3C TraceContext)", "Corba", "SOAP", "Telnet"], correctAnswer: 0 },
          { id: "q4", question: "What is the difference between Azure Monitor 'Metrics' and 'Logs'?", options: ["Metrics are stored on disk, Logs in RAM", "Metrics are lightweight, numerical time-series values updated every minute for real-time alerts; Logs are structured records and text messages queried with KQL for deep diagnosis", "There is no difference", "Metrics are deprecated"], correctAnswer: 1 },
          { id: "q5", question: "In Application Insights telemetry, which table records outbound calls to databases, external HTTP APIs, and storage queues?", options: ["requests", "dependencies", "traces", "customEvents"], correctAnswer: 1 },
          { id: "q6", question: "What is an 'Action Group' in Azure Monitor?", options: ["A group of developers writing code", "A reusable collection of notification preferences (email, SMS, push, PagerDuty) and automated actions (Webhook, Logic App, Function) triggered by alerts", "A billing account", "A security role"], correctAnswer: 1 },
          { id: "q7", question: "What feature in Application Insights provides real-time (< 1-second latency) monitoring of request rates, failures, and CPU utilization?", options: ["Live Metrics Stream", "Azure Backup", "Azure Archive", "Kudu only"], correctAnswer: 0 },
          { id: "q8", question: "Which KQL operator is used to aggregate data and compute counts, averages, or percentiles (e.g. `percentile(duration, 95)`)?", options: ["where", "summarize", "project", "order by"], correctAnswer: 1 },
          { id: "q9", question: "What header is automatically propagated across HTTP requests by OpenTelemetry to maintain distributed trace context?", options: ["X-Forwarded-For", "traceparent (W3C TraceContext)", "Authorization", "Accept-Language"], correctAnswer: 1 },
          { id: "q10", question: "What is 'Application Map' in Azure Application Insights?", options: ["A geographic GPS map of servers", "An interactive visual topology diagram showing all connected components, microservices, and backend dependencies with call rates, latencies, and failure alerts", "A site map for SEO", "A database ER diagram"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. Cloud Cost Optimization, Reliability & the Azure Well-Architected Framework",
      detail: "Master cloud economics, financial operations (FinOps), and enterprise site reliability engineering on Azure: Azure Well-Architected Framework (The 5 Pillars: Reliability, Security, Cost Optimization, Operational Excellence, Performance Efficiency), Azure Advisor automated recommendations, Cost Management & Budgets (Budget alerts, Cost anomaly detection, Tagging strategies for cost allocation), Pricing Models (Pay-As-You-Go, Reserved Instances [1-year / 3-year commitments for up to 72% savings], Azure Savings Plans, Spot VMs for fault-tolerant batch workloads), and Disaster Recovery (Availability Zones, Region Pairs, RPO & RTO metrics, Chaos Studio for resilience testing).",
      tags: ["FinOps", "Cost Optimization", "Well-Architected", "Reliability", "Disaster Recovery", "Reserved Instances", "Chaos Studio", "AZ-305"],
      key: ["The 5 Well-Architected Framework Pillars", "Reserved Instances & Savings Plans vs Pay-As-You-Go", "Availability Zones, RPO and RTO Disaster Recovery", "Azure Advisor & Cost Allocation Tagging"],
      diff: "med",
      level: "Advanced",
      res: [
        AI("Real-World: Slashing Cloud Spend by 45% & Architecting Multi-Zone High Availability (99.99%)",
          "Optimizing a $200,000/month enterprise Azure cloud footprint: Reviewing resource utilization reveals dozens of over-provisioned idle VMs and unattached premium SSD managed disks. Implementing FinOps best practices: 1) Purchasing 3-Year Azure Savings Plans for steady-state compute workloads saves 50% on VM costs, 2) Applying strict resource tagging (`CostCenter`, `Environment`, `Owner`) enables chargeback to business units, and 3) Migrating App Services and SQL Databases to Availability Zones (Zone-Redundancy) guarantees 99.99% uptime during single-datacenter power outages.",
          "Analogy: Cloud cost optimization and reliability are like operating an airline fleet. Flying half-empty first-class jumbo jets on every route (over-provisioned VMs) burns money needlessly. Purchasing long-term fuel hedging contracts (Reserved Instances / Savings Plans) locks in massive discounts for predictable routes, while having backup aircraft stationed across multiple regional hangars (Availability Zones) ensures flight schedules are never disrupted by a storm.",
          `# 1. Create a Cost Budget Alert at the Subscription Level
az consumption budget create \\
  --budget-name "Monthly-Production-Budget" \\
  --amount 10000 \\
  --time-grain "monthly" \\
  --start-date "2026-01-01" \\
  --end-date "2030-12-31" \\
  --notification-key "approaching-80-percent" \\
  --threshold 80 \\
  --operator "GreaterThan" \\
  --contact-emails "finops@enterprise.com" "lead-architect@enterprise.com"

# 2. Tag Resource Groups for Cost Allocation & Chargeback
az group update \\
  --name "rg-enterprise-prod" \\
  --set tags.CostCenter="FinTech-102" tags.Environment="Production" tags.Owner="Bala"`,
          "Pro tip: Check 'Azure Advisor' weekly! Advisor continuously analyzes your active cloud telemetry against the Well-Architected Framework, providing actionable 1-click recommendations to shut down unutilized resources, reserve compute for discounts, and harden security posture."),
        DC("Azure Well-Architected Framework Documentation", "https://learn.microsoft.com/en-us/azure/well-architected/", "Microsoft Learn"),
        YT("Azure Cost Optimization & Architecture Best Practices — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-305: Design solutions for business continuity — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/design-business-continuity-solutions/", "Microsoft Learn")
      ],
      prac: [
        EX("Configure Monthly Budget Alerts and Resource Cost Tags in Azure Cost Management", "https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets", "MS Learn", "Lab"),
        CH("Simulate Cloud Fault Injections with Azure Chaos Studio", "https://learn.microsoft.com/en-us/azure/chaos-studio/chaos-studio-tutorial-service-direct-portal", "Microsoft Docs", "Chaos Challenge")
      ],
      cert: [
        CF("AZ-305: Designing Microsoft Azure Infrastructure Solutions", "https://learn.microsoft.com/en-us/credentials/certifications/azure-solutions-architect/", "Microsoft", "Solutions Architect Expert"),
        CF("AZ-900: Microsoft Azure Fundamentals", "https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/", "Microsoft", "Cloud Fundamentals")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Azure Well-Architected Framework & FinOps",
          subtitle: "The 5 Pillars, Pricing Models, Availability Zones, and RPO/RTO",
          content: `The Azure Well-Architected Framework is a set of guiding tenets to improve architectural quality.\n\nThe 5 Core Pillars:\n1. Reliability: Ability of a system to recover from infrastructure failures and continue operating (Availability Zones, multi-region failover).\n2. Security: Protecting data, systems, and identities through Zero-Trust and least privilege.\n3. Cost Optimization: Managing costs to maximize business value delivered (FinOps).\n4. Operational Excellence: DevOps practices, automated deployments, IaC, and monitoring.\n5. Performance Efficiency: Ability to scale dynamically to meet demands.\n\nPricing Models & Savings:\n- Pay-As-You-Go: Maximum flexibility, highest unit cost. Best for short-term or spiky dev/test workloads.\n- Reserved Instances (RI): 1-year or 3-year commitment for specific VM SKUs/regions offering up to 72% savings.\n- Azure Savings Plans: Flexible hourly spend commitment across any compute service (VMs, App Service, Container Apps).\n- Spot VMs: Up to 90% discount on spare Azure compute capacity, with the caveat that Azure can evict the VM with a 30-second notice.\n\nDisaster Recovery Metrics:\n- RTO (Recovery Time Objective): Maximum acceptable duration of downtime during an outage.\n- RPO (Recovery Point Objective): Maximum acceptable duration of data loss measured in time.`,
          codeSnippet: `// Well-Architected Availability Zone configuration in Bicep:
resource appServicePlan 'Microsoft.Web/serverfarms@2023-01-01' = {
  name: 'asp-prod'
  location: 'eastus'
  sku: { name: 'P1v3', tier: 'PremiumV3', capacity: 3 }
  properties: {
    zoneRedundant: true // Deploys across 3 distinct physical Availability Zones!
  }
}`,
          keyTakeaways: [
            "The 5 Well-Architected pillars guide reliable, secure, and cost-effective cloud design.",
            "Use Reserved Instances and Savings Plans for steady-state workloads to save up to 72%.",
            "Enable Zone-Redundancy across Availability Zones to survive physical datacenter outages."
          ],
          proTip: "Use Spot VMs for stateless batch processing, CI/CD build agents, and machine learning training jobs to slash compute costs by up to 90%."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What are the 5 pillars of the Azure Well-Architected Framework?", options: ["Compute, Storage, Networking, Database, Security", "Reliability, Security, Cost Optimization, Operational Excellence, and Performance Efficiency", "Frontend, Backend, Database, DevOps, Testing", "Speed, Scale, Savings, Servers, Storage"], correctAnswer: 1 },
          { id: "q2", question: "What is an Azure 'Availability Zone'?", options: ["A time zone setting", "Physically separate datacenters within an Azure region, each with independent power, cooling, and networking to protect against datacenter-level failures", "A billing region", "A DNS record"], correctAnswer: 1 },
          { id: "q3", question: "What pricing model provides up to 72% savings compared to Pay-As-You-Go in exchange for a 1-year or 3-year commitment on predictable compute?", options: ["Azure Free Tier", "Reserved Instances / Azure Savings Plans", "Spot Instances", "Developer Subscription"], correctAnswer: 1 },
          { id: "q4", question: "What is 'Recovery Point Objective' (RPO) in disaster recovery planning?", options: ["The time it takes to reboot a server", "The maximum acceptable amount of data loss measured in time (e.g. losing at most 5 minutes of transaction data)", "The cost of cloud recovery", "The number of engineers on call"], correctAnswer: 1 },
          { id: "q5", question: "What is 'Recovery Time Objective' (RTO)?", options: ["The maximum acceptable duration of downtime before a system must be fully restored and operational", "The time to write code", "The warranty period of hardware", "The duration of an outage meeting"], correctAnswer: 0 },
          { id: "q6", question: "What are Azure 'Spot Virtual Machines' best suited for?", options: ["Mission-critical primary databases", "Fault-tolerant, interruptible workloads (like batch processing, rendering, and test CI/CD agents) that can handle sudden 30-second eviction notices in exchange for up to 90% discounts", "Active corporate websites", "Domain controllers"], correctAnswer: 1 },
          { id: "q7", question: "What tool in the Azure Portal provides continuous, automated, personalized best-practice recommendations across all 5 Well-Architected pillars?", options: ["Azure Advisor", "Windows Defender", "Azure Calculator only", "Event Viewer"], correctAnswer: 0 },
          { id: "q8", question: "What is the primary benefit of applying consistent 'Resource Tags' (e.g. `CostCenter`, `Environment`, `Owner`) across Azure resources?", options: ["Speeds up network routing", "Enables granular cost allocation, chargeback reporting to business units, and automated lifecycle management", "Encrypts data automatically", "Increases VM CPU"], correctAnswer: 1 },
          { id: "q9", question: "What does 'Zone-Redundant' configuration mean for an Azure PaaS service like App Service or Azure SQL?", options: ["The service is deployed in only one datacenter", "The platform automatically distributes and balances instances across multiple physical Availability Zones within the region for 99.99% high availability", "The service is replicated to another continent", "The service is in-memory only"], correctAnswer: 1 },
          { id: "q10", question: "What is 'Azure Chaos Studio'?", options: ["A game development suite", "A fully managed experimentation platform for deliberately injecting controlled faults (like network latency, VM shutdowns, CPU spikes) to test and measure application resilience", "A tool that generates random passwords", "A stress test for CSS"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
