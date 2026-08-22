import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./azureHelpers";

export const AZURE_PHASE_4: Phase = {
  label: "Phase 4 — Azure Security, Identity, Governance & Zero-Trust Architecture",
  subs: [
    {
      title: "1. Microsoft Entra ID (Azure AD), Managed Identities & OAuth 2.0 / OIDC",
      detail: "Master cloud identity and passwordless security on Azure: Microsoft Entra ID tenant architecture, App Registrations vs Enterprise Applications (Service Principals), OAuth 2.0 authorization code flows and OpenID Connect (OIDC), Microsoft Authentication Library (MSAL in .NET & SPA), Managed Identities for Azure Resources (System-assigned tied to resource lifecycle vs User-assigned shared across fleet), Passwordless cloud architecture, and `Azure.Identity` with `DefaultAzureCredential` token acquisition chain.",
      tags: ["Entra ID", "Azure AD", "Managed Identity", "MSAL", "OAuth 2.0", "OIDC", "DefaultAzureCredential", "Zero-Trust", "AZ-204"],
      key: ["System-Assigned vs User-Assigned Managed Identity", "DefaultAzureCredential Token Resolution Chain", "App Registrations & Service Principals", "OAuth 2.0 & MSAL Authentication Flows"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Eliminating Database Connection Strings & Passwords via Managed Identity & Entra ID in ASP.NET Core",
          "Operating an enterprise banking backend with 15 microservices: Storing SQL Server passwords or Storage connection strings in appsettings.json or environment variables risks credential leaks in git repositories and requires painful manual password rotation cycles every 90 days. Enabling a System-Assigned Managed Identity on the Azure App Service grants the application an automatic Entra ID identity. The .NET backend uses `DefaultAzureCredential` to acquire ephemeral OAuth tokens automatically—connecting to Azure SQL, Key Vault, and Service Bus with zero passwords or credentials in code or config!",
          "Analogy: Managed Identity is like having biometric facial recognition built into your company car. Instead of employees carrying physical brass keys or writing down padlock combinations on sticky notes (connection strings and passwords), the car immediately recognizes the authorized driver via facial scan (Azure platform identity) and unlocks the engine automatically.",
          `// Production C# .NET 8 Passwordless Azure Connection using DefaultAzureCredential
using Azure.Identity;
using Azure.Security.KeyVault.Secrets;
using Microsoft.Data.SqlClient;

public class SecureCloudService
{
    private readonly SecretClient _keyVaultClient;

    public SecureCloudService(IConfiguration config)
    {
        // 1. Zero Secrets! DefaultAzureCredential automatically probes:
        // EnvironmentVars -> WorkloadIdentity -> ManagedIdentity -> AzureCLI -> VSCode
        var keyVaultUri = new Uri(config["KeyVault:VaultUri"]!);
        _keyVaultClient = new SecretClient(keyVaultUri, new DefaultAzureCredential());
    }

    public async Task<string> GetSecretAsync(string secretName)
    {
        KeyVaultSecret secret = await _keyVaultClient.GetSecretAsync(secretName);
        return secret.Value;
    }

    public static async Task QuerySqlWithManagedIdentityAsync(string serverName, string databaseName)
    {
        // 2. Passwordless Azure SQL Connection String using Entra ID Default Credential
        var connStr = $"Server=tcp:{serverName}.database.windows.net,1433;Database={databaseName};Authentication=Active Directory Default;Encrypt=True;";
        
        using var connection = new SqlConnection(connStr);
        await connection.OpenAsync(); // Seamlessly acquires Entra ID OAuth token under the hood!

        using var command = new SqlCommand("SELECT COUNT(*) FROM Customers", connection);
        var count = await command.ExecuteScalarAsync();
        Console.WriteLine($"Total Customers: {count}");
    }
}`,
          "Pro tip: Always use `DefaultAzureCredential` from `Azure.Identity`. In local development, it authenticates via your Visual Studio or Azure CLI login (`az login`); in production on Azure, it seamlessly switches to the VM/App Service Managed Identity with zero code changes!"),
        DC("Microsoft Entra ID Documentation", "https://learn.microsoft.com/en-us/entra/identity/", "Microsoft Learn"),
        YT("Managed Identities in Azure Deep Dive — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-204: Implement secure cloud solutions — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/implement-managed-identities-and-key-vault/", "Microsoft Learn")
      ],
      prac: [
        EX("Configure System-Assigned Managed Identity and Access Azure SQL with DefaultAzureCredential", "https://learn.microsoft.com/en-us/azure/app-service/tutorial-connect-msi-sql-database", "MS Learn", "Lab"),
        CH("Implement OAuth 2.0 Auth Code Flow with PKCE using MSAL.NET", "https://learn.microsoft.com/en-us/entra/identity-platform/v2-overview", "Microsoft Docs", "OAuth Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CF("SC-300: Microsoft Identity and Access Administrator", "https://learn.microsoft.com/en-us/credentials/certifications/identity-and-access-administrator/", "Microsoft", "Identity Specialist")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Microsoft Entra ID & Managed Identities Architecture",
          subtitle: "App Registrations, Service Principals, and Passwordless Azure Auth",
          content: `Microsoft Entra ID (formerly Azure Active Directory) is the cloud-based identity and access management backbone of Microsoft Azure.\n\nKey Identity Objects:\n1. App Registration: The global definition and metadata of your application (client ID, redirect URIs, exposed API scopes, secrets/certificates).\n2. Service Principal (Enterprise App): The local instance representation of that application inside a specific Entra ID tenant. Permissions and RBAC roles are assigned to the Service Principal.\n\nManaged Identities for Azure Resources:\n- Provides an automatically managed identity in Entra ID for Azure resources (App Service, Azure Functions, VMs, Container Apps).\n- Eliminates the need for developers to manage credentials or rotate secrets!\n- System-Assigned: Tied directly to the lifecycle of the single Azure resource (deleted automatically if resource is deleted).\n- User-Assigned: Standalone Azure resource that can be assigned to multiple VMs or Container instances across a fleet.`,
          codeSnippet: `// Azure CLI: Enable System-Assigned Managed Identity on Web App and assign RBAC role:
az webapp identity assign --name "app-api" --resource-group "rg-prod"

# Grant 'Key Vault Secrets User' role to the web app's identity
az role assignment create \\
  --role "Key Vault Secrets User" \\
  --assignee-object-id $(az webapp identity show --name "app-api" --resource-group "rg-prod" --query principalId -o tsv) \\
  --scope "/subscriptions/{sub-id}/resourceGroups/rg-prod/providers/Microsoft.KeyVault/vaults/kv-prod"`,
          keyTakeaways: [
            "Managed Identities eliminate secrets and connection strings from application code and configuration.",
            "System-assigned identity lifecycle is bound to the resource; User-assigned identity exists independently.",
            "`DefaultAzureCredential` enables seamless transition between local developer auth and production cloud auth."
          ],
          proTip: "Never use client secrets in production if you can use Managed Identities. Managed identities use certificate-backed OAuth tokens issued directly by the Azure control plane with zero secret storage required."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is a 'Managed Identity' in Azure?", options: ["A paid username and password", "A feature of Microsoft Entra ID that provides an automatically managed identity for Azure resources, eliminating credentials in code and config", "A social media login", "An on-premises Active Directory domain controller"], correctAnswer: 1 },
          { id: "q2", question: "What is the difference between a System-Assigned and a User-Assigned Managed Identity?", options: ["System-assigned is for Windows, User-assigned is for Linux", "System-assigned is tied directly to the lifecycle of a single Azure resource (deleted when the resource is deleted), while User-assigned is a standalone resource that can be assigned to multiple Azure resources", "User-assigned costs more money", "There is no difference"], correctAnswer: 1 },
          { id: "q3", question: "How does 'DefaultAzureCredential' in the Azure.Identity SDK authenticate when running locally vs in Azure production?", options: ["It fails locally", "Locally it uses developer credentials (Azure CLI, Visual Studio, VS Code login); in Azure, it automatically uses the resource's Managed Identity or Workload Identity", "It hardcodes admin passwords", "It requires an appsettings.json password"], correctAnswer: 1 },
          { id: "q4", question: "What is the relationship between an App Registration and a Service Principal in Microsoft Entra ID?", options: ["They are completely unrelated", "The App Registration is the abstract blueprint/definition of the app; the Service Principal is the concrete instance of that app inside a specific tenant to which RBAC permissions are assigned", "Service Principal is deprecated", "App Registration is only for mobile apps"], correctAnswer: 1 },
          { id: "q5", question: "What OAuth 2.0 grant flow is recommended for Single Page Applications (React, Angular) to prevent authorization code interception?", options: ["Resource Owner Password Credentials", "Authorization Code Flow with Proof Key for Code Exchange (PKCE)", "Implicit Flow", "Client Credentials Flow"], correctAnswer: 1 },
          { id: "q6", question: "What library is the official Microsoft SDK for authenticating users and acquiring tokens against Microsoft Entra ID?", options: ["Passport.js only", "Microsoft Authentication Library (MSAL)", "Azure Auth Pro", "DotNetAuth"], correctAnswer: 1 },
          { id: "q7", question: "What OAuth 2.0 flow is used for daemon services or background cron jobs authenticating without user interaction?", options: ["Authorization Code Flow", "Client Credentials Flow", "Implicit Flow", "Device Code Flow"], correctAnswer: 1 },
          { id: "q8", question: "Can a User-Assigned Managed Identity be shared across multiple Azure Virtual Machines and Container Apps?", options: ["No, only one resource per identity", "Yes, a User-Assigned Managed Identity can be associated with multiple Azure resources", "Only in the same datacenter rack", "Only for read operations"], correctAnswer: 1 },
          { id: "q9", question: "What header is used to pass a Microsoft Entra ID access token to a protected backend Web API?", options: ["Cookie: auth=token", "Authorization: Bearer <access_token>", "X-Auth-Token: <token>", "Proxy-Authenticate: <token>"], correctAnswer: 1 },
          { id: "q10", question: "What is 'Conditional Access' in Microsoft Entra ID?", options: ["A C# IF statement", "An identity security policy engine that evaluates signals (user risk, location, device compliance) to enforce decisions (MFA, block access) before granting entry", "A database query filter", "An App Service scaling rule"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Azure Key Vault & Azure App Configuration (Secrets & Feature Flags)",
      detail: "Master centralized secrets management and dynamic cloud configuration: Azure Key Vault (Secrets for API keys/connection strings, Keys for HSM cryptographic operations and envelope encryption, Certificates for automated TLS lifecycle with DigiCert/Let's Encrypt), Key Vault References in App Service & Azure Functions (`@Microsoft.KeyVault(SecretUri=...)`), Soft-Delete & Purge Protection retention, Azure App Configuration (Centralized key-value management, Labeling for environments [dev/staging/prod], Dynamic configuration refresh without application restarts via Sentinel keys, and Feature Management with Feature Flags and targeted percentage rollouts).",
      tags: ["Key Vault", "App Configuration", "Secrets", "Feature Flags", "HSM", "Soft-Delete", "Purge Protection", "Sentinel Key", "AZ-204"],
      key: ["Key Vault References in App Service", "Soft-Delete & Purge Protection", "Azure App Configuration & Sentinel Refresh", "Feature Management & Percentage Filters"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Dynamic Feature Flags & Zero-Restart Configuration Refresh with Azure App Configuration & Key Vault",
          "Operating an enterprise banking portal deploying a new AI Financial Advisor feature: Hardcoding feature toggles in code requires rebuilding and restarting the entire web fleet. By connecting ASP.NET Core to Azure App Configuration with a Key Vault reference and a Sentinel key (`TestApp:Settings:Sentinel`), product managers can toggle the `BetaFinancialAdvisor` feature flag in the Azure Portal or roll it out to 10% of users. The web fleet detects the sentinel change within 30 seconds and refreshes configuration in-memory with zero application downtime!",
          "Analogy: Azure Key Vault is like a state-of-the-art titanium bank safety deposit box guarded by armed security (HSMs, Entra ID RBAC, audit logging). Azure App Configuration is like the centralized digital departure billboard at an international airport—whenever flight gate details change (config values/feature flags), the board updates instantly for all travelers across all terminals without closing the airport.",
          `// Production C# .NET 8 Program.cs: Azure App Configuration + Key Vault + Dynamic Sentinel Refresh
using Azure.Identity;
using Microsoft.FeatureManagement;

var builder = WebApplication.CreateBuilder(args);

// 1. Connect to Azure App Configuration with Managed Identity
string endpoint = builder.Configuration["AppConfig:Endpoint"]!;
builder.Configuration.AddAzureAppConfiguration(options =>
{
    options.Connect(new Uri(endpoint), new DefaultAzureCredential())
           // Resolve Key Vault references securely via Managed Identity
           .ConfigureKeyVault(kv => kv.SetCredential(new DefaultAzureCredential()))
           // Configure dynamic refresh on Sentinel Key change
           .ConfigureRefresh(refresh =>
           {
               refresh.Register("EnterpriseApp:Sentinel", refreshAll: true)
                      .SetCacheExpiration(TimeSpan.FromSeconds(30));
           })
           // Enable Feature Flags Management
           .UseFeatureFlags();
});

builder.Services.AddAzureAppConfiguration();
builder.Services.AddFeatureManagement();

var app = builder.Build();
app.UseAzureAppConfiguration(); // Middleware to check for config/flag updates

// 2. Consume Feature Flag in Minimal API
app.MapGet("/api/advisor", async (IFeatureManager featureManager) =>
{
    if (await featureManager.IsEnabledAsync("AIAdvisorBeta"))
    {
        return Results.Ok(new { message = "AI Financial Advisor Engine Active" });
    }
    return Results.Ok(new { message = "Standard Advisory Service" });
});

app.Run();`,
          "Pro tip: In Azure App Service, use 'Key Vault References' in your Environment Variables: `@Microsoft.KeyVault(SecretUri=https://mykv.vault.azure.net/secrets/MySecret/)`. App Service resolves the secret value directly into memory on boot using the web app's Managed Identity—your code reads `builder.Configuration[\"MySecret\"]` as a normal string without even importing the Key Vault SDK!"),
        DC("Azure Key Vault Documentation", "https://learn.microsoft.com/en-us/azure/key-vault/", "Microsoft Learn"),
        YT("Azure App Configuration & Feature Flags — Tim Corey", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "IAmTimCorey"),
        CR("AZ-204: Implement Azure Key Vault — Microsoft Learn", "https://learn.microsoft.com/en-us/training/modules/manage-secrets-with-azure-key-vault/", "Microsoft Learn")
      ],
      prac: [
        EX("Store Secrets in Key Vault and Reference them in Azure App Service", "https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references", "MS Learn", "Lab"),
        CH("Implement Dynamic Feature Flags in ASP.NET Core using Azure App Configuration", "https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-feature-flag-dotnet", "Microsoft Docs", "Feature Flag Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("Azure Security Engineering & Secret Management", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Centralized Cloud Secrets & Dynamic Feature Management",
          subtitle: "Key Vault Objects, Soft-Delete/Purge Protection, and App Configuration Sentinels",
          content: `Azure Key Vault is a secure cloud service for safeguarding cryptographic keys, secrets, and TLS certificates.\n\nThe 3 Key Vault Object Types:\n1. Secrets: Sensitive plaintext strings (DB passwords, third-party API tokens, storage keys). Size limit: 25 KB.\n2. Keys: Cryptographic keys (RSA, EC) protected by software or FIPS 140 validated Hardware Security Modules (HSM) for signing and encryption operations without exposing private key material.\n3. Certificates: X.509 certificates with automated enrollment and renewal integration with Certificate Authorities (DigiCert, GlobalSign).\n\nData Loss Protection:\n- Soft-Delete (Mandatory): Deleted vaults and objects are retained in a recoverable state for a retention window (default 90 days).\n- Purge Protection: Prevents anyone (including subscription Owners) from permanently deleting secrets until the retention window expires—critical defense against ransomware!\n\nAzure App Configuration:\n- Decouples feature flags and dynamic settings from secrets.\n- Uses 'Sentinel Keys' (e.g. updating a single key timestamp triggers background refresh of all application settings across thousands of servers in under 30s).`,
          codeSnippet: `// Key Vault Reference syntax in App Service / Azure Functions:
// Setting Name: PaymentApiKey
// Setting Value: @Microsoft.KeyVault(SecretUri=https://kv-prod-eastus.vault.azure.net/secrets/StripeApiKey/7a8e9f...)`,
          keyTakeaways: [
            "Use Key Vault for secrets/keys and App Configuration for dynamic settings/feature flags.",
            "Enable Purge Protection on Key Vaults to prevent malicious ransomware deletions.",
            "App Service Key Vault References inject secrets automatically without code changes."
          ],
          proTip: "Use 'Feature Filters' in Azure App Configuration (such as Target Audience or Percentage Rollout) to gradually enable features for 10% -> 25% -> 100% of users while monitoring error rates."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What are the three primary object types stored and managed inside Azure Key Vault?", options: ["Files, Folders, Blobs", "Secrets (passwords/strings), Keys (cryptographic keys/HSM), and Certificates (X.509 TLS/SSL)", "Databases, Tables, Rows", "Docker images, Git repos, Packages"], correctAnswer: 1 },
          { id: "q2", question: "What does 'Purge Protection' do on an Azure Key Vault?", options: ["Deletes secrets every night", "Enforces a mandatory retention period during which deleted secrets and vaults cannot be permanently purged or destroyed by anyone, protecting against ransomware", "Cleans up temporary files", "Compacts database logs"], correctAnswer: 1 },
          { id: "q3", question: "What is the syntax for an App Service Key Vault Reference in an application setting?", options: ["keyvault://secret-name", "@Microsoft.KeyVault(SecretUri=https://<vault-name>.vault.azure.net/secrets/<secret-name>/)", "AZURE_SECRET(<secret>)", "#include <keyvault>"], correctAnswer: 1 },
          { id: "q4", question: "What is the primary role of 'Azure App Configuration' compared to 'Azure Key Vault'?", options: ["App Configuration is for database backups", "App Configuration is designed for centralized, non-secret application settings, labels, dynamic configuration refresh, and Feature Flags, while Key Vault is dedicated to sensitive secrets and keys", "Key Vault is deprecated", "There is no difference"], correctAnswer: 1 },
          { id: "q5", question: "What is a 'Sentinel Key' used for in Azure App Configuration dynamic refresh?", options: ["An encryption master password", "A designated key whose value change signals client applications to reload and refresh all registered configuration settings and feature flags in-memory without restarting", "A firewall rule", "A database index"], correctAnswer: 1 },
          { id: "q6", question: "What permission model is recommended for Azure Key Vault access management in modern cloud architectures?", options: ["Legacy Vault Access Policies", "Azure Role-Based Access Control (Azure RBAC with roles like 'Key Vault Secrets User')", "Hardcoded admin password", "Anonymous public access"], correctAnswer: 1 },
          { id: "q7", question: "What is the default retention period for soft-deleted secrets in Azure Key Vault?", options: ["1 day", "90 days (configurable between 7 and 90 days)", "10 years", "0 seconds"], correctAnswer: 1 },
          { id: "q8", question: "What is 'Envelope Encryption' using Azure Key Vault Keys?", options: ["Sending keys by postal mail", "Encrypting plaintext data with a local Data Encryption Key (DEK), and then encrypting the DEK using a Key Encryption Key (KEK) stored inside Key Vault HSMs", "A compression algorithm", "A TLS handshake"], correctAnswer: 1 },
          { id: "q9", question: "Can Azure App Configuration store references to Azure Key Vault secrets?", options: ["No, they cannot integrate", "Yes, App Configuration natively supports Key Vault References, allowing applications to fetch both settings and secrets through a single configuration provider", "Only in the Premium tier", "Only using Python"], correctAnswer: 1 },
          { id: "q10", question: "What feature in the Microsoft.FeatureManagement library allows enabling a feature for a specific percentage of users?", options: ["Percentage Filter / Targeting Filter", "Math.Random()", "Time filter", "CPU load filter"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. Azure RBAC, Zero-Trust Governance, Policy & Resource Locks",
      detail: "Master enterprise cloud governance, access control, and compliance on Azure: Azure Role-Based Access Control (RBAC: Security Principals, Role Definitions [Owner, Contributor, Reader, User Access Administrator, built-in vs custom roles], Scopes: Management Group -> Subscription -> Resource Group -> Resource), Azure Policy (Policy definitions, Parameters, Effects [Deny, Audit, Modify, Append, DeployIfNotExists], Policy Initiatives/Set Definitions), Zero-Trust Architecture principles (Verify explicitly, Use least privilege access, Assume breach), and Resource Locks (`CanNotDelete` vs `ReadOnly`) for accidental deletion prevention.",
      tags: ["RBAC", "Azure Policy", "Governance", "Resource Locks", "Zero-Trust", "Least Privilege", "Initiatives", "AZ-104", "AZ-305"],
      key: ["Azure RBAC Scope Hierarchy & Role Assignment", "Azure Policy Effects & Remediation Tasks", "Resource Locks (CanNotDelete vs ReadOnly)", "Zero-Trust Architectural Pillars"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Enforcing Zero-Trust Cloud Compliance & Preventing Production Outages with Azure Policy & Locks",
          "Governing a 500-developer enterprise Azure cloud footprint: Developers accidentally deploy expensive unapproved GPU VMs in non-compliant overseas regions and accidentally delete critical production SQL databases during testing. Implementing Azure Policy enforces a strict `Deny` effect on non-approved VM SKUs and restricts resource creation strictly to `East US` and `West US`. Applying an immutable `CanNotDelete` Resource Lock on production resource groups prevents any developer or script from deleting production databases without multi-person approval.",
          "Analogy: Azure RBAC and Policies are like building security and city building codes. RBAC is your security badge determining which floors you have access to enter (e.g. Reader = lobby only, Contributor = development lab). Azure Policy is the municipal building inspector who blocks illegal construction regardless of who holds the badge (e.g. blocking combustible materials or unapproved electrical wiring).",
          `# 1. Create a "CanNotDelete" Resource Lock on Production Resource Group
az lock create \\
  --name "lock-prevent-accidental-deletion" \\
  --resource-group "rg-enterprise-prod" \\
  --lock-type "CanNotDelete" \\
  --notes "Production resources protected from accidental script deletion."

# 2. Assign Built-In Azure Policy: Restrict Allowed Regions to US Only
az policy assignment create \\
  --name "enforce-allowed-locations" \\
  --scope "/subscriptions/{subscription-id}" \\
  --policy "e56962a6-4747-49cd-b67b-1f9746e50e97" \\
  --params '{"listOfAllowedLocations": {"value": ["eastus", "eastus2", "westus2"]}}'

# 3. Assign Custom Least-Privilege RBAC Role via Azure CLI
az role assignment create \\
  --assignee "developer@enterprise.com" \\
  --role "Reader" \\
  --resource-group "rg-enterprise-prod"`,
          "Pro tip: Resource Locks apply to all users and service principals regardless of their RBAC role! Even an Azure Subscription `Owner` cannot delete a resource locked with `CanNotDelete` until they explicitly remove the lock first."),
        DC("Azure Governance Documentation", "https://learn.microsoft.com/en-us/azure/governance/", "Microsoft Learn"),
        YT("Azure RBAC & Policy Deep Dive — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-104: Manage governance and compliance — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/manage-identity-and-governance/", "Microsoft Learn")
      ],
      prac: [
        EX("Create and Assign Azure Policy Initiatives with Remediation Tasks", "https://learn.microsoft.com/en-us/azure/governance/policy/tutorials/create-and-manage", "MS Learn", "Lab"),
        CH("Define a Custom Azure RBAC Role with Fine-Grained Actions & NotActions", "https://learn.microsoft.com/en-us/azure/role-based-access-control/custom-roles-cli", "Microsoft Docs", "RBAC Challenge")
      ],
      cert: [
        CF("AZ-104: Microsoft Azure Administrator", "https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/", "Microsoft", "Administrator Specialty"),
        CF("AZ-305: Designing Microsoft Azure Infrastructure Solutions", "https://learn.microsoft.com/en-us/credentials/certifications/azure-solutions-architect/", "Microsoft", "Solutions Architect Expert")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Azure Governance, RBAC & Policy Architecture",
          subtitle: "Scope Hierarchy, Policy Effects, Remediation, and Resource Locks",
          content: `Enterprise governance ensures security, compliance, and cost control across multi-subscription Azure environments.\n\nAzure RBAC Scope Hierarchy (Permissions inherit downward):\n1. Management Groups (Group multiple subscriptions together)\n2. Subscriptions (Billing and technical isolation boundary)\n3. Resource Groups (Logical lifecycle container)\n4. Individual Resources (VM, App Service, SQL DB)\n\nAzure Policy Effects:\n- Deny: Intercepts and blocks the REST API request before the resource is provisioned.\n- Audit: Allows creation but logs non-compliance in Azure Policy compliance dashboard.\n- Append / Modify: Adds required tags or properties (e.g. adding 'CostCenter: IT' tag) during deployment.\n- DeployIfNotExists: Automatically triggers a template deployment (e.g. installing monitoring agent) if missing.\n\nResource Locks:\n- CanNotDelete: Authorized users can read and modify a resource, but cannot delete it.\n- ReadOnly: Authorized users can read a resource, but cannot modify or delete it.`,
          codeSnippet: `// Custom RBAC Role Definition JSON:
{
  "Name": "Virtual Machine Restart Operator",
  "IsCustom": true,
  "Description": "Allows restarting VMs without modifying configs.",
  "Actions": [ "Microsoft.Compute/virtualMachines/restart/action", "Microsoft.Compute/virtualMachines/read" ],
  "NotActions": [],
  "AssignableScopes": [ "/subscriptions/{subscription-id}" ]
}`,
          keyTakeaways: [
            "RBAC manages WHO has access; Azure Policy manages WHAT properties resources can have.",
            "Permissions inherit downward through Management Groups -> Subscriptions -> Resource Groups -> Resources.",
            "Use CanNotDelete Resource Locks on production databases and networking infrastructure."
          ],
          proTip: "Use 'Management Groups' to organize multiple subscriptions (e.g. Production vs Non-Production). Assigning an Azure Policy at the root Management Group automatically enforces compliance across all child subscriptions!"
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the correct hierarchical order of Azure RBAC inheritance from broadest to narrowest scope?", options: ["Resource -> Resource Group -> Subscription -> Management Group", "Management Group -> Subscription -> Resource Group -> Resource", "Subscription -> Management Group -> Resource -> Resource Group", "Tenant -> User -> Role -> Resource"], correctAnswer: 1 },
          { id: "q2", question: "What is the primary difference between Azure RBAC and Azure Policy?", options: ["RBAC is for Linux, Policy is for Windows", "RBAC controls WHO has permission to perform actions on resources, while Azure Policy enforces WHAT resource properties, locations, and configurations are allowed", "They are identical", "Policy controls billing only"], correctAnswer: 1 },
          { id: "q3", question: "Which Azure Policy effect completely blocks a non-compliant resource deployment request from succeeding?", options: ["Audit", "Deny", "Append", "Disabled"], correctAnswer: 1 },
          { id: "q4", question: "What is the difference between a 'CanNotDelete' lock and a 'ReadOnly' lock on an Azure resource?", options: ["CanNotDelete prevents deletion but allows configuration updates, whereas ReadOnly prevents both deletion AND any modifications/writes", "ReadOnly is for storage only", "CanNotDelete costs extra", "There is no difference"], correctAnswer: 0 },
          { id: "q5", question: "If a user has the 'Contributor' role at the Resource Group scope, what permissions do they have on individual resources inside that group?", options: ["No permissions", "Full Contributor permissions inherited automatically from the parent Resource Group", "Reader permissions only", "Only if explicitly granted"], correctAnswer: 1 },
          { id: "q6", question: "What is a 'Policy Initiative' (Set Definition) in Azure Policy?", options: ["A legal contract", "A logical grouping of multiple individual policy definitions grouped together to assess compliance against a broader goal (e.g. ISO 27001 or PCI-DSS)", "A billing discount", "A virtual machine script"], correctAnswer: 1 },
          { id: "q7", question: "What Azure RBAC built-in role has permissions to create, modify, and delete resources, but CANNOT grant access or assign roles to other users?", options: ["Owner", "Contributor", "Reader", "User Access Administrator"], correctAnswer: 1 },
          { id: "q8", question: "What happens to child resources when a 'CanNotDelete' lock is placed on their parent Resource Group?", options: ["Only the resource group is locked", "All existing and newly created child resources inside that resource group inherit the 'CanNotDelete' lock automatically", "The resources are paused", "The lock is ignored"], correctAnswer: 1 },
          { id: "q9", question: "What are the three core pillars of the Zero-Trust security model?", options: ["Speed, Agility, Scale", "Verify Explicitly, Use Least Privilege Access, and Assume Breach", "Passwords, Antivirus, Firewalls", "Cloud, Edge, Mobile"], correctAnswer: 1 },
          { id: "q10", question: "What Azure feature allows organizing and grouping multiple subscriptions into a hierarchical structure for unified governance?", options: ["Management Groups", "Resource Groups", "Active Directory Groups", "Virtual Networks"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "4. Network Security, Private Endpoints, VNets & Firewalls (WAF & Front Door)",
      detail: "Master zero-trust network isolation and perimeter security on Azure: Virtual Networks (VNets, Subnets, CIDR IP planning), Network Security Groups (NSGs with stateful 5-tuple rules) and Application Security Groups (ASGs), Azure Private Link & Private Endpoints (Disabling public internet endpoints for PaaS services [SQL, Storage, Key Vault] and projecting them into private VNet subnets with private DNS zones), Service Endpoints vs Private Endpoints, Azure Application Gateway (Layer 7 reverse proxy, URL-based routing, SSL offloading, Web Application Firewall WAF v2 with OWASP Core Rule Sets), and Azure Front Door (Global Anycast CDN, Layer 7 load balancer, and edge WAF).",
      tags: ["Networking", "VNet", "Private Endpoints", "Private Link", "NSG", "WAF", "Application Gateway", "Front Door", "AZ-204", "AZ-305"],
      key: ["Azure Private Link & Private Endpoints", "Private DNS Zones for PaaS Services", "Application Gateway WAF vs Azure Front Door", "Network Security Groups & Service Endpoints"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Securing Enterprise PaaS Architecture with Private Endpoints & Zero Public IP Exposure",
          "Operating a compliance-restricted banking API on Azure: Regulatory standards mandate that customer databases, Redis caches, and Key Vaults must NEVER have public IP addresses or listen on public internet interfaces. By creating Azure 'Private Endpoints' inside a dedicated private database subnet, Azure SQL and Key Vault receive private RFC 1918 IP addresses (`10.0.2.5`). Azure Private DNS Zones resolve `mybankdb.database.windows.net` directly to the internal IP. Public network access is disabled 100%, rendering the database completely invisible to internet port scans.",
          "Analogy: Disabling public endpoints and using Azure Private Endpoints is like removing the public exterior doors of a bank vault and instead digging a secure underground pneumatic tube tunnel directly from the teller desk (App Service via VNet integration) to the vault room. No one on the public sidewalk can even see or touch the vault door!",
          `# 1. Disable Public Network Access on Azure SQL Server
az sql server update \\
  --name "sql-enterprise-prod" \\
  --resource-group "rg-enterprise-network" \\
  --public-network-access "Disabled"

# 2. Create Private Endpoint in Subnet for Azure SQL Server
az network private-endpoint create \\
  --name "pe-sql-database" \\
  --resource-group "rg-enterprise-network" \\
  --vnet-name "vnet-enterprise-prod" \\
  --subnet "snet-database-private" \\
  --private-connection-resource-id "/subscriptions/{sub-id}/resourceGroups/rg-enterprise-network/providers/Microsoft.Sql/servers/sql-enterprise-prod" \\
  --group-id "sqlServer" \\
  --connection-name "conn-sql-pe"

# 3. Create Private DNS Zone & Link to VNet for Name Resolution
az network private-dns zone create \\
  --resource-group "rg-enterprise-network" \\
  --name "privatelink.database.windows.net"

az network private-dns link vnet create \\
  --resource-group "rg-enterprise-network" \\
  --zone-name "privatelink.database.windows.net" \\
  --name "link-vnet-prod" \\
  --virtual-network "vnet-enterprise-prod" \\
  --registration-enabled false`,
          "Pro tip: When using Private Endpoints, never change the connection string hostname in your application code (keep `mybank.database.windows.net`)! Instead, link a Private DNS Zone (`privatelink.database.windows.net`) to your VNet—Azure DNS will resolve the public name to the private internal IP (`10.0.2.5`) automatically!"),
        DC("Azure Private Link Official Documentation", "https://learn.microsoft.com/en-us/azure/private-link/", "Microsoft Learn"),
        YT("Azure Networking & Private Endpoints Masterclass — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-305: Design networking and security solutions — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/design-network-solutions/", "Microsoft Learn")
      ],
      prac: [
        EX("Configure Azure Private Endpoints and Private DNS Zones for Storage and SQL", "https://learn.microsoft.com/en-us/azure/private-link/create-private-endpoint-portal", "MS Learn", "Lab"),
        CH("Deploy an Application Gateway with WAF v2 and OWASP Rule Sets", "https://learn.microsoft.com/en-us/azure/web-application-firewall/ag/ag-overview", "Microsoft Docs", "WAF Challenge")
      ],
      cert: [
        CF("AZ-700: Designing and Implementing Microsoft Azure Networking Solutions", "https://learn.microsoft.com/en-us/credentials/certifications/azure-network-engineer-associate/", "Microsoft", "Networking Specialty"),
        CF("AZ-305: Designing Microsoft Azure Infrastructure Solutions", "https://learn.microsoft.com/en-us/credentials/certifications/azure-solutions-architect/", "Microsoft", "Solutions Architect Expert")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Zero-Trust Networking with Private Endpoints & WAF",
          subtitle: "VNets, NSGs, Private Link, Application Gateway, and Azure Front Door",
          content: `Enterprise cloud security demands establishing strict perimeter defense and private service isolation.\n\nPrivate Endpoints vs Service Endpoints:\n- Service Endpoints: Optimizes routing across the Azure backbone to the public PaaS IP, but the service still maintains a public IP address.\n- Private Endpoints (Private Link - Best Practice): Assigns a private IP address from your own VNet subnet directly to the PaaS resource (SQL, Storage, Key Vault). Allows completely disabling public internet access to the resource!\n\nApplication Gateway vs Azure Front Door:\n1. Azure Application Gateway: Regional Layer 7 load balancer with Web Application Firewall (WAF v2), URL-path routing, cookie affinity, and SSL/TLS termination inside a VNet.\n2. Azure Front Door: Global Layer 7 Anycast CDN and reverse proxy. Operates at Microsoft's global edge network (100+ POPs worldwide) to accelerate content delivery, manage global multi-region failover, and provide edge WAF inspection.`,
          codeSnippet: `// NSG Inbound Security Rule: Allow HTTPS from Application Gateway subnet only:
// Priority: 100, Source: 10.0.1.0/24 (AppGW Subnet), Destination Port: 443, Action: Allow`,
          keyTakeaways: [
            "Private Endpoints assign private VNet IPs to Azure PaaS services, completely eliminating public exposure.",
            "Application Gateway provides regional Layer 7 load balancing with OWASP WAF protection.",
            "Azure Front Door accelerates global web traffic and handles global multi-region failover at the edge."
          ],
          proTip: "Deploy Azure Front Door in front of regional Azure Application Gateways for a defense-in-depth architecture: Front Door stops DDoS attacks and inspects WAF at the global edge, while Application Gateway inspects private internal traffic inside the VNet."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is an Azure 'Private Endpoint'?", options: ["A public Wi-Fi hotspot", "A network interface that connects you privately and securely to a service powered by Azure Private Link, assigning a private IP from your VNet to a PaaS service (e.g. Azure SQL)", "A password-protected URL", "An FTP server"], correctAnswer: 1 },
          { id: "q2", question: "How does an Azure Private Endpoint differ from an Azure Service Endpoint?", options: ["Private Endpoints assign a private RFC 1918 IP address within your VNet and allow completely disabling public access, while Service Endpoints still route to the service's public IP address", "Service Endpoints are faster", "Private Endpoints only work on Linux", "There is no difference"], correctAnswer: 0 },
          { id: "q3", question: "What is the primary role of Azure Private DNS Zones when configuring Private Endpoints for PaaS resources?", options: ["Hosting company email servers", "Automatically resolving the standard public FQDN (e.g. `mydb.database.windows.net`) to the private internal IP address (e.g. `10.0.2.4`) for resources within the VNet", "Blocking pop-up ads", "Compressing HTTP traffic"], correctAnswer: 1 },
          { id: "q4", question: "What is a 'Network Security Group' (NSG) in Azure?", options: ["A team of security engineers", "A virtual stateful firewall that filters network traffic to and from Azure resources in a VNet using 5-tuple security rules (Source IP/Port, Destination IP/Port, Protocol)", "An antivirus program", "A domain registrar"], correctAnswer: 1 },
          { id: "q5", question: "What is the key architectural difference between Azure Application Gateway and Azure Front Door?", options: ["Application Gateway is a regional Layer 7 load balancer inside a VNet, while Azure Front Door is a global Layer 7 Anycast CDN and reverse proxy operating at Microsoft's global edge network", "Front Door is only for images", "Application Gateway is Layer 4 only", "There is no difference"], correctAnswer: 0 },
          { id: "q6", question: "What standard rule set does the Web Application Firewall (WAF) in Application Gateway and Front Door use to protect against SQL Injection and XSS attacks?", options: ["ISO 9001", "OWASP Core Rule Set (CRS 3.x)", "PCI DSS only", "NIST 800-53"], correctAnswer: 1 },
          { id: "q7", question: "What is an 'Application Security Group' (ASG)?", options: ["A software development team", "A grouping of virtual machines under a single moniker that allows defining NSG security rules based on application roles rather than explicit IP addresses", "A Docker registry", "A backup vault"], correctAnswer: 1 },
          { id: "q8", question: "What does 'SSL/TLS Offloading' on Azure Application Gateway do?", options: ["Deletes all security certificates", "Terminates HTTPS traffic at the gateway and forwards unencrypted HTTP traffic to backend servers across a secure VNet, relieving backend servers of decryption CPU overhead", "Encrypts data twice", "Disables SSL entirely"], correctAnswer: 1 },
          { id: "q9", question: "What is 'Azure Bastion'?", options: ["A cloud video game", "A fully managed PaaS service that provides secure, seamless RDP/SSH connectivity to Azure VMs directly through the Azure Portal via browser over TLS, without exposing public IPs on the VMs", "A database firewall", "A load balancer"], correctAnswer: 1 },
          { id: "q10", question: "What protocol port is used for secure outbound Azure Private Endpoint communication to Azure SQL Database?", options: ["Port 80", "Port 1433", "Port 443 only", "Port 3389"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
