import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./azureHelpers";

export const AZURE_PHASE_2: Phase = {
  label: "Phase 2 — Azure Data, Storage, NoSQL & Distributed Caching",
  subs: [
    {
      title: "1. Azure Blob Storage, Data Lake Gen2 & Storage Security (SAS & Lifecycle)",
      detail: "Master enterprise object storage on Azure: Blob types (Block Blobs for documents/streaming, Append Blobs for audit logs, Page Blobs for VHD disks), Access Tiers (Hot, Cool, Cold, Archive with rehydration priorities), Automated Lifecycle Management policies (auto-tiering to Cold/Archive and auto-deletion rules), Shared Access Signatures (Account SAS, Service SAS, and security best-practice User Delegation SAS backed by Entra ID), Immutability policies (WORM — Write Once, Read Many for regulatory compliance), Cross-Region Object Replication, and Azure Data Lake Storage Gen2 hierarchical namespaces.",
      tags: ["Blob Storage", "ADLS Gen2", "SAS Tokens", "User Delegation SAS", "Access Tiers", "Lifecycle Management", "WORM", "Security", "AZ-204"],
      key: ["Blob Access Tiers & Lifecycle Policies", "User Delegation SAS vs Service SAS", "Hierarchical Namespace (ADLS Gen2)", "Immutable Storage (WORM Compliance)"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Secure Direct-to-Browser Document Uploads with User Delegation SAS Tokens in .NET",
          "Operating a healthcare document repository processing 100,000 PDF medical scans daily: Routing all file uploads through the web API server causes CPU spikes and memory exhaustion. The web API requests a time-limited (15-minute) 'User Delegation SAS' token from Azure Storage using its Entra ID Managed Identity and returns the presigned upload URL to the frontend. The browser client uploads the 50MB PDF directly to Azure Blob Storage over HTTPS, completely bypassing API server bandwidth and compute.",
          "Analogy: A User Delegation SAS token is like a hotel room keycard issued by the front desk. Instead of the hotel manager personally escorting every guest to their room every time they want to open the door (routing files through the API), the front desk gives the guest a digital keycard valid for 15 minutes to unlock only Room 402 directly.",
          `// Production C# .NET 8: Generating User Delegation SAS Token for Direct Upload
using Azure.Identity;
using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Azure.Storage.Sas;

public class BlobStorageService
{
    private readonly BlobServiceClient _blobServiceClient;

    public BlobStorageService(IConfiguration config)
    {
        // Zero Secrets! Authenticates via Entra ID (DefaultAzureCredential)
        var accountUri = new Uri(config["AzureStorage:AccountUri"]!);
        _blobServiceClient = new BlobServiceClient(accountUri, new DefaultAzureCredential());
    }

    public async Task<Uri> GenerateDirectUploadSasUriAsync(string containerName, string blobName)
    {
        var containerClient = _blobServiceClient.GetBlobContainerClient(containerName);
        var blobClient = containerClient.GetBlobClient(blobName);

        // 1. Request User Delegation Key from Entra ID (Valid for 1 hour)
        var startsOn = DateTimeOffset.UtcNow;
        var expiresOn = startsOn.AddMinutes(15);
        var userDelegationKey = await _blobServiceClient.GetUserDelegationKeyAsync(startsOn, expiresOn);

        // 2. Build Fine-Grained SAS Permissions (Write only, expires in 15 mins)
        var sasBuilder = new BlobSasBuilder
        {
            BlobContainerName = containerName,
            BlobName = blobName,
            Resource = "b", // Blob resource
            StartsOn = startsOn,
            ExpiresOn = expiresOn
        };
        sasBuilder.SetPermissions(BlobSasPermissions.Create | BlobSasPermissions.Write);

        // 3. Construct Secure SAS URI
        var sasUri = new BlobUriBuilder(blobClient.Uri)
        {
            Sas = sasBuilder.ToSasQueryParameters(userDelegationKey, _blobServiceClient.AccountName)
        }.ToUri();

        return sasUri;
    }
}`,
          "Pro tip: Always prefer 'User Delegation SAS' over Account SAS keys! User Delegation SAS tokens are signed using Entra ID credentials rather than the master storage account access keys, ensuring access can be revoked instantly via RBAC and logged in Entra ID audit trails!"),
        DC("Azure Blob Storage Official Documentation", "https://learn.microsoft.com/en-us/azure/storage/blobs/", "Microsoft Learn"),
        YT("Azure Blob Storage Deep Dive — John Savill", "https://www.youtube.com/watch?v=3R43i9Fq8Xw", "John Savill"),
        CR("AZ-204: Develop solutions that use Blob storage — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/create-azure-blob-storage-resources/", "Microsoft Learn")
      ],
      prac: [
        EX("Generate SAS Tokens and Upload Blobs using Azure SDK for .NET", "https://learn.microsoft.com/en-us/training/modules/work-with-mutable-data-azure-blob-storage/", "MS Learn", "Interactive Lab"),
        CH("Configure Automated Lifecycle Management Rules in Azure CLI", "https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview", "Microsoft Docs", "Storage Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("Azure Storage & Data Lake Masterclass", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Azure Storage Tiers, SAS Security & ADLS Gen2",
          subtitle: "Hot/Cool/Cold/Archive Tiers, User Delegation SAS, and Data Lake Namespaces",
          content: `Azure Blob Storage is Microsoft's massively scalable object store for cloud-native data.\n\nBlob Access Tiers:\n- Hot Tier: Optimized for frequent access and low transaction cost (highest storage cost).\n- Cool Tier: Stored for at least 30 days; lower storage cost, higher access cost.\n- Cold Tier: Stored for at least 90 days; lowest online tier cost.\n- Archive Tier: Offline storage for at least 180 days. Blobs must be 'rehydrated' (Standard: up to 15 hours, High: under 1 hour) before reading!\n\nShared Access Signatures (SAS):\n1. Account SAS: Grants access to all services (Blob, Queue, Table, File) using the master account key.\n2. Service SAS: Grants access to a specific container or blob using the master account key.\n3. User Delegation SAS (Best Practice): Signed with Microsoft Entra ID credentials instead of account keys. If the Entra ID user or Managed Identity is disabled, the SAS token is invalidated immediately.\n\nAzure Data Lake Storage Gen2 (ADLS Gen2):\n- Enables a true Hierarchical Namespace (file directories instead of flat blob prefixes).\n- Allows atomic directory renames and POSIX-compliant Access Control Lists (ACLs) for Big Data analytics (Databricks, Synapse).`,
          codeSnippet: `// Lifecycle Rule JSON in Azure CLI:
// Move to Cool after 30 days, Archive after 90 days, Delete after 365 days
{
  "rules": [{
    "enabled": true,
    "name": "archive-old-logs",
    "type": "Lifecycle",
    "definition": {
      "actions": {
        "baseBlob": {
          "tierToCool": { "daysAfterModificationGreaterThan": 30 },
          "tierToArchive": { "daysAfterModificationGreaterThan": 90 },
          "delete": { "daysAfterModificationGreaterThan": 365 }
        }
      },
      "filters": { "blobTypes": [ "blockBlob" ], "prefixMatch": [ "logs/" ] }
    }
  }]
}`,
          keyTakeaways: [
            "Use Lifecycle Management rules to automate cost-effective tier transitions.",
            "Use User Delegation SAS for generating secure, time-limited direct-upload URLs.",
            "ADLS Gen2 hierarchical namespaces enable high-performance directory operations for Big Data."
          ],
          proTip: "Blobs in the Archive tier cannot be read directly. You must first initiate a Rehydrate operation (`blobClient.SetAccessTierAsync(BlobAccessTier.Hot)`) and wait for the rehydration state to complete before downloading."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Which Azure Blob Storage access tier offers the lowest storage cost but requires 'rehydration' before data can be read?", options: ["Hot Tier", "Cool Tier", "Cold Tier", "Archive Tier"], correctAnswer: 3 },
          { id: "q2", question: "What is the primary security advantage of a 'User Delegation SAS' compared to a standard Service SAS?", options: ["It works without HTTPS", "It is secured using Microsoft Entra ID credentials and RBAC rather than the master storage account key", "It never expires", "It encrypts file contents with SHA-512"], correctAnswer: 1 },
          { id: "q3", question: "What capability does Azure Data Lake Storage Gen2 (ADLS Gen2) add to standard Blob Storage?", options: ["Relational SQL tables", "Hierarchical Namespace (directories and subfolders with atomic renames and POSIX ACLs)", "Automatic translation of text", "Replaces JSON with XML"], correctAnswer: 1 },
          { id: "q4", question: "What is an 'Append Blob' optimized for in Azure Storage?", options: ["Virtual Machine VHD disks", "Fast random read/write access", "Append operations such as real-time logging and telemetry streams", "Hosting static websites"], correctAnswer: 2 },
          { id: "q5", question: "What does 'Immutable Storage (WORM)' guarantee for Azure Blob Storage?", options: ["Data is deleted every 24 hours", "Data can be written once and cannot be modified or deleted by anyone (including administrators) for a specified retention period", "Data is compressed by 90%", "Data is converted to PDF"], correctAnswer: 1 },
          { id: "q6", question: "What happens when you delete an Azure Storage Lifecycle Management policy?", options: ["All blobs are deleted", "The automated transitions (tiering and deletions) stop, but existing blobs in storage remain unchanged", "The storage account is locked", "All archived blobs are deleted"], correctAnswer: 1 },
          { id: "q7", question: "What are the two Rehydration Priority options when moving a blob from Archive tier back to Hot or Cool tier?", options: ["Fast and Slow", "Standard Priority (up to 15 hours) and High Priority (typically under 1 hour for blobs under 10GB)", "Instant and Overnight", "Batch and Express"], correctAnswer: 1 },
          { id: "q8", question: "Which blob type is used to back Azure Virtual Machine operating system and data VHD disks?", options: ["Block Blobs", "Append Blobs", "Page Blobs", "Stream Blobs"], correctAnswer: 2 },
          { id: "q9", question: "What parameter in a SAS Token specifies the maximum IP address range permitted to use the token?", options: ["allowedOrigins", "ip (e.g. sip=198.51.100.1)", "mask", "cidrBlock"], correctAnswer: 1 },
          { id: "q10", question: "What feature in Azure Blob Storage automatically copies blobs asynchronously to a destination storage account in another region?", options: ["Object Replication", "AzCopy only", "Azure Migrate", "Blob Sync Pro"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "2. Azure Cosmos DB Globally Distributed Multi-Model NoSQL Database",
      detail: "Master planet-scale, single-digit millisecond NoSQL on Azure: Resource Hierarchy (Account, Database, Container/Collection, Item), Partitioning Architecture (Logical partitions vs Physical partitions, selecting high-cardinality Partition Keys, avoiding Hot Partitions), Request Units (RU/s throughput sizing: Provisioned vs Autoscale vs Serverless), Global Distribution & Multi-Region Writes, The 5 Consistency Levels (Strong, Bounded Staleness, Session [default], Consistent Prefix, Eventual), Cosmos DB Change Feed processor architecture, and .NET SDK v3 query optimization.",
      tags: ["Cosmos DB", "NoSQL", "Partition Key", "RU/s", "Consistency Levels", "Change Feed", "Multi-Region", "Autoscale", "AZ-204"],
      key: ["Partition Key Strategy & Hot Partitions", "The 5 Consistency Levels", "Request Units (RU/s) & Autoscale", "Cosmos DB Change Feed Processor"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Architecting a High-Throughput Global Gaming Leaderboard with Cosmos DB & Session Consistency",
          "Operating a global multiplayer mobile game with 10 million daily active users across North America, Europe, and Asia: Selecting an inappropriate partition key (e.g. 'CountryCode') causes a catastrophic hot partition on US players, throttling requests with HTTP 429 (Too Many Requests). Designing a synthetic partition key ('UserId_GameSessionId') distributes writes across thousands of physical partitions evenly. Using 'Session Consistency' guarantees that a player always reads their own latest high-score updates immediately (Read-Your-Writes) while maintaining 99.999% availability at low RU cost.",
          "Analogy: Cosmos DB's 5 Consistency Levels are like reading a breaking news bulletin across regional branches. 'Strong' consistency is like stopping all printing presses worldwide until every single office has the exact same word (highest latency, lowest availability). 'Session' consistency is like knowing that your own reporter notebook is always 100% up-to-date for your eyes, while others across the globe will see your published story within milliseconds.",
          `// Production C# .NET 8 Cosmos DB SDK v3: High-Performance Point Operations & Change Feed
using Microsoft.Azure.Cosmos;

public class CosmosProductRepository
{
    private readonly Container _container;

    public CosmosProductRepository(CosmosClient cosmosClient)
    {
        // Container with high-cardinality Partition Key: /category
        _container = cosmosClient.GetContainer("CatalogDB", "Products");
    }

    // 1. Point Read (Most cost-effective operation: Exactly 1 RU!)
    public async Task<ProductItem?> GetProductAsync(string id, string category)
    {
        try
        {
            // Supplying both ID AND PartitionKey achieves single-digit millisecond latency at 1 RU!
            ItemResponse<ProductItem> response = await _container.ReadItemAsync<ProductItem>(
                id: id,
                partitionKey: new PartitionKey(category)
            );
            return response.Resource;
        }
        catch (CosmosException ex) when (ex.StatusCode == System.Net.HttpStatusCode.NotFound)
        {
            return null;
        }
    }

    // 2. Change Feed Processor for Real-Time Event Streaming
    public ChangeFeedProcessor StartChangeFeedProcessor(Container leaseContainer)
    {
        return _container.GetChangeFeedProcessorBuilder<ProductItem>(
            processorName: "ProductInventorySync",
            onChangesDelegate: async (IReadOnlyCollection<ProductItem> changes, CancellationToken ct) =>
            {
                foreach (var product in changes)
                {
                    Console.WriteLine($"Change Feed Event: Updated product {product.id} in {product.category}");
                }
            })
            .WithInstanceName("Worker-Instance-1")
            .WithLeaseContainer(leaseContainer)
            .Build();
    }
}

public record ProductItem(string id, string category, string title, decimal price);`,
          "Pro tip: Always use Point Reads (`ReadItemAsync(id, partitionKey)`) instead of SQL queries (`SELECT * FROM c WHERE c.id = ...`) whenever fetching single items! Point Reads cost exactly 1 Request Unit (RU), whereas SQL queries consume 2.5 to 10+ RUs for the identical document."),
        DC("Azure Cosmos DB Official Documentation", "https://learn.microsoft.com/en-us/azure/cosmos-db/", "Microsoft Learn"),
        YT("Azure Cosmos DB Deep Dive & Architecture — John Savill", "https://www.youtube.com/watch?v=5rT1g8sQGVs", "John Savill"),
        CR("AZ-204: Develop solutions that use Azure Cosmos DB — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/work-with-cosmos-db-spatial-data/", "Microsoft Learn")
      ],
      prac: [
        EX("Work with Cosmos DB in .NET SDK v3 and Measure RU Consumption", "https://learn.microsoft.com/en-us/training/modules/work-with-cosmos-db/", "MS Learn", "Lab"),
        CH("Optimize Cosmos DB Partition Keys to Eliminate HTTP 429 Throttling", "https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/partitioning-overview", "Microsoft Docs", "Partitioning Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CF("DP-420: Designing and Implementing Cloud-Native Applications Using Microsoft Azure Cosmos DB", "https://learn.microsoft.com/en-us/credentials/certifications/azure-cosmos-db-developer-specialty/", "Microsoft", "Cosmos DB Specialty")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The 5 Consistency Levels & Partitioning Strategy",
          subtitle: "From Strong to Eventual Consistency and Request Unit (RU/s) Math",
          content: `Azure Cosmos DB is Microsoft's globally distributed, multi-model NoSQL database engine.\n\nThe 5 Consistency Levels (Trade-off between Consistency, Latency, and Availability):\n1. Strong: Linearizable reads. Guarantees reading the latest committed write. Highest latency, lowest availability, cannot span multiple write regions.\n2. Bounded Staleness: Reads lag behind writes by at most K versions or T time interval (e.g. 5 seconds). Strongest consistency available for multi-region writes.\n3. Session (Default - Used by 70% of apps): Guarantees monotonic reads, monotonic writes, and Read-Your-Own-Writes within the client session token.\n4. Consistent Prefix: Reads never see out-of-order writes (if updates occur in order A, B, C, readers will never see B, C, A).\n5. Eventual: Weakest consistency. No order guarantee; highest throughput and lowest latency.\n\nPartitioning Rules:\n- Logical Partition: Group of items sharing the same Partition Key (Max 20GB per logical partition).\n- Physical Partition: Internal SSD storage managed automatically by Azure (Each physical partition holds up to 50GB and supports up to 10,000 RU/s).\n- Always choose a Partition Key with high cardinality (thousands of unique values) and uniform access distribution to prevent 'Hot Partitions'.`,
          codeSnippet: `// Autoscale RU/s configuration in Bicep / ARM:
// Automatically scales between 400 RU/s and 4,000 RU/s based on live traffic
resource container 'Microsoft.DocumentDB/databaseAccounts/sqlDatabases/containers@2023-04-15' = {
  // ...
  options: {
    autoscaleSettings: { maxThroughput: 4000 }
  }
}`,
          keyTakeaways: [
            "A Point Read (ReadItemAsync with ID + PartitionKey) costs only 1 RU and provides <10ms latency.",
            "Session consistency provides Read-Your-Own-Writes guarantees without cross-region locking penalties.",
            "Cosmos DB Change Feed enables event-driven microservices by streaming all insert/update operations."
          ],
          proTip: "If Cosmos DB returns HTTP 429 (RequestRateTooLarge), it means your workload exceeded the provisioned RU/s. The .NET SDK automatically retries 429 errors using exponential backoff, but frequent 429s indicate a hot partition or undersized RU capacity."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is a 'Request Unit' (RU) in Azure Cosmos DB?", options: ["A billing currency for disk space only", "A normalized metric measuring the CPU, memory, and IOPS cost required to perform database operations (1 RU = reading a 1KB document via Point Read)", "The number of users logged in", "A network bandwidth packet"], correctAnswer: 1 },
          { id: "q2", question: "What is the default consistency level in Azure Cosmos DB?", options: ["Strong", "Bounded Staleness", "Session Consistency", "Eventual"], correctAnswer: 2 },
          { id: "q3", question: "What does 'Session Consistency' guarantee for an active client connection?", options: ["All users worldwide see identical data at the same microsecond", "Read-Your-Own-Writes and Monotonic Reads within the client's current session token", "Data is deleted after the user session ends", "It disables write operations"], correctAnswer: 1 },
          { id: "q4", question: "What is a 'Hot Partition' in Azure Cosmos DB?", options: ["A partition stored in a warm datacenter", "A physical partition that receives a disproportionately large percentage of write or read traffic due to a low-cardinality partition key, causing HTTP 429 throttling", "A partition with corrupted data", "A backup partition"], correctAnswer: 1 },
          { id: "q5", question: "What is the maximum storage capacity limit for a single 'Logical Partition' in Azure Cosmos DB?", options: ["20 GB", "100 MB", "1 TB", "Unlimited"], correctAnswer: 0 },
          { id: "q6", question: "What HTTP status code is returned by Cosmos DB when request volume exceeds provisioned RU/s capacity?", options: ["500 Internal Error", "429 Request Rate Too Large", "404 Not Found", "401 Unauthorized"], correctAnswer: 1 },
          { id: "q7", question: "What is the 'Cosmos DB Change Feed'?", options: ["A feature to change database passwords", "A persistent log of all document creations and updates in a container, enabling reactive event-driven architectures and streaming pipelines", "A database migration wizard", "An RSS feed"], correctAnswer: 1 },
          { id: "q8", question: "Which Cosmos DB operation consumes the least Request Units (exactly 1 RU for a 1KB document)?", options: ["SQL Query with WHERE clause", "Point Read (`ReadItemAsync(id, partitionKey)`)", "Cross-partition aggregate query", "Stored Procedure execution"], correctAnswer: 1 },
          { id: "q9", question: "What does Cosmos DB 'Autoscale' throughput do?", options: ["Scales your web app", "Automatically adjusts container throughput instantly between 10% of Max RU/s and 100% of Max RU/s based on real-time traffic demand", "Deletes old records", "Scales VM sizes"], correctAnswer: 1 },
          { id: "q10", question: "Can 'Strong Consistency' be configured on an Azure Cosmos DB account configured with Multi-Region Writes?", options: ["Yes, without restrictions", "No, Strong Consistency cannot be used with Multi-Region Writes due to distributed CAP theorem trade-offs (Bounded Staleness is the strongest multi-region write level)", "Only on Windows", "Only in the East US region"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Azure SQL Database, Hyperscale & Security (TDE & Masking)",
      detail: "Master enterprise relational databases on Azure: Azure SQL Database deployment models (Single Database, Elastic Pools for SaaS multi-tenancy, Managed Instance for lift-and-shift, Hyperscale tier scaling up to 100TB with rapid snapshot backups and read-replicas), High Availability & Disaster Recovery (Active Geo-Replication, Auto-Failover Groups, Point-in-Time Restore), and Enterprise Database Security: Transparent Data Encryption (TDE with customer-managed keys in Key Vault), Dynamic Data Masking (DDM), Always Encrypted, Row-Level Security (RLS), and Microsoft Defender for SQL.",
      tags: ["Azure SQL", "Relational", "Hyperscale", "Elastic Pools", "Geo-Replication", "Failover Groups", "TDE", "Dynamic Data Masking", "AZ-204"],
      key: ["Azure SQL vs Managed Instance vs Hyperscale", "Auto-Failover Groups & Geo-Replication", "Dynamic Data Masking & Always Encrypted", "Elastic Pools for Multi-Tenant SaaS"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Multi-Tenant SaaS Database Architecture with Azure SQL Elastic Pools & Auto-Failover",
          "Building a SaaS accounting platform hosting 500 small-business customers: Assigning each customer a dedicated 50 DTU database costs $75,000/month, yet 90% of tenants are idle at any given hour. Consolidating all 500 databases into an Azure SQL 'Elastic Pool' allows databases to share a pooled pool of eDTUs/vCores, dropping monthly database spend by 75%. An Auto-Failover Group replicates the pool to a secondary Azure region, providing automatic disaster failover in under 30 seconds with zero connection string changes.",
          "Analogy: Azure SQL Elastic Pools are like a shared fitness club membership for an office of 100 employees. Instead of buying 100 individual gym memberships where 80 go unused every day (dedicated databases), the company buys a shared corporate pool pass (Elastic Pool)—employees share the equipment whenever they need it, maximizing utilization at a fraction of the cost.",
          `-- 1. Configure Dynamic Data Masking (DDM) for PII Compliance in Azure SQL
ALTER TABLE Customers
ALTER COLUMN CreditCardNumber ADD MASKED WITH (FUNCTION = 'partial(0,"XXXX-XXXX-XXXX-",4)');

ALTER TABLE Customers
ALTER COLUMN Email ADD MASKED WITH (FUNCTION = 'email()');

-- Grant Masked View to Support Engineers (They see: XXXX-XXXX-XXXX-1234 and aXXX@XXXX.com)
CREATE USER SupportAgent WITHOUT LOGIN;
GRANT SELECT ON Customers TO SupportAgent;

-- 2. Configure Row-Level Security (RLS) for Multi-Tenant Isolation
CREATE SCHEMA Security;
GO

CREATE FUNCTION Security.fn_tenantSecurityPredicate(@TenantId int)
    RETURNS TABLE
WITH SCHEMABINDING
AS
    RETURN SELECT 1 AS fn_securityPredicate_result
    WHERE @TenantId = CAST(SESSION_CONTEXT(N'TenantId') AS int);
GO

CREATE SECURITY POLICY Security.TenantFilter
ADD FILTER PREDICATE Security.fn_tenantSecurityPredicate(TenantId) ON dbo.Orders
WITH (STATE = ON);`,
          "Pro tip: In Azure SQL, configure 'Auto-Failover Groups' for production workloads. Auto-Failover Groups provide a read/write listener URL (`<group-name>.database.windows.net`) and a read-only listener URL (`<group-name>.secondary.database.windows.net`) that automatically route traffic to the active region during an outage without changing application connection strings!"),
        DC("Azure SQL Database Documentation", "https://learn.microsoft.com/en-us/azure/azure-sql/database/", "Microsoft Learn"),
        YT("Azure SQL Architecture & Hyperscale Deep Dive — Bob Ward / John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "Microsoft Data"),
        CR("AZ-204: Develop solutions that use relational databases — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/azure-sql-fundamentals/", "Microsoft Learn")
      ],
      prac: [
        EX("Configure Dynamic Data Masking and Transparent Data Encryption in Azure SQL", "https://learn.microsoft.com/en-us/training/modules/secure-azure-sql-database/", "MS Learn", "Security Lab"),
        CH("Set up an Azure SQL Auto-Failover Group with Read-Scale Out", "https://learn.microsoft.com/en-us/azure/azure-sql/database/auto-failover-group-configure", "Microsoft Docs", "Failover Challenge")
      ],
      cert: [
        CF("DP-300: Administering Microsoft Azure SQL Solutions", "https://learn.microsoft.com/en-us/credentials/certifications/azure-database-administrator-associate/", "Microsoft", "SQL Specialty"),
        CO("Azure SQL Database Masterclass — Udemy", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Azure SQL Deployment Models & Advanced Security",
          subtitle: "Single DB, Elastic Pools, Hyperscale, and Always Encrypted",
          content: `Azure SQL Database provides fully managed relational SQL Server capabilities in the cloud.\n\nDeployment Options:\n1. Azure SQL Database (Single Database): Fully managed PaaS DB with serverless or provisioned compute.\n2. Elastic Pools: A shared pool of compute (vCores / eDTUs) shared among multiple databases—ideal for multi-tenant SaaS applications with unpredictable usage spikes.\n3. Azure SQL Managed Instance: 99.9% compatibility with on-premises SQL Server (cross-database queries, SQL Agent, CLR, linked servers) with PaaS management.\n4. Hyperscale Tier: Decouples compute from storage. Supports up to 100TB databases, rapid storage scaling (minutes), and zero-impact snapshot backups.\n\nEnterprise Security Controls:\n- Transparent Data Encryption (TDE): Encrypts data at rest (database, backups, transaction logs) using AES-256.\n- Dynamic Data Masking (DDM): Obfuscates sensitive data (credit cards, emails) in query results for non-privileged users without altering underlying disk data.\n- Always Encrypted: Encrypts data inside the client application BEFORE transmitting over network; the database engine only stores encrypted ciphertext and never sees plaintext keys!`,
          codeSnippet: `// ASP.NET Core EF Core Connection String with Azure SQL Auto-Failover Group:
// "Server=tcp:myfailovergroup.database.windows.net,1433;Database=ECommerceDB;Authentication=Active Directory Default;Encrypt=True;"`,
          keyTakeaways: [
            "Use Elastic Pools to consolidate multi-tenant SaaS databases and slash cloud costs.",
            "Auto-Failover Groups provide automated cross-region disaster recovery with stable connection listeners.",
            "Always Encrypted protects sensitive data from rogue DBAs and cloud administrators."
          ],
          proTip: "Use 'Serverless compute tier' in Azure SQL for dev/test databases. It automatically pauses compute during periods of inactivity (reducing compute bill to $0) and auto-resumes when the next query arrives."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary benefit of an Azure SQL 'Elastic Pool'?", options: ["Free storage for images", "Allows multiple databases to share a pooled allocation of compute resources (vCores/eDTUs) to cost-effectively handle unpredictable multi-tenant workloads", "Disables SQL indexes", "Converts SQL to JSON"], correctAnswer: 1 },
          { id: "q2", question: "What is the unique architectural capability of the Azure SQL Database 'Hyperscale' tier?", options: ["It runs on Raspberry Pi", "It separates compute from storage, supporting database sizes up to 100TB, instant backups, and rapid scale-out read replicas", "It is free forever", "It disables transactions"], correctAnswer: 1 },
          { id: "q3", question: "What does 'Dynamic Data Masking' (DDM) do in Azure SQL Database?", options: ["Permanently replaces database values with asterisks", "Obfuscates sensitive data (e.g. credit card or email) in real-time query results for non-privileged users without changing the actual stored data", "Encrypts the database with BitLocker", "Hides table names"], correctAnswer: 1 },
          { id: "q4", question: "How does 'Always Encrypted' differ from Transparent Data Encryption (TDE)?", options: ["Always Encrypted is only for passwords", "TDE encrypts data at rest on disk, whereas Always Encrypted encrypts data at the client driver level so the database engine itself never sees plaintext data", "TDE is deprecated", "There is no difference"], correctAnswer: 1 },
          { id: "q5", question: "What capability does an 'Auto-Failover Group' provide in Azure SQL?", options: ["Automatic database defragmentation", "Automated cross-region geo-replication and disaster failover using a unified read/write listener connection endpoint that doesn't change on failover", "Auto-deletes old records", "Backs up to Google Drive"], correctAnswer: 1 },
          { id: "q6", question: "What deployment option provides nearly 100% feature parity with on-premises SQL Server (including SQL Server Agent, Linked Servers, and Cross-Database Queries)?", options: ["Azure SQL Database Single DB", "Azure SQL Managed Instance", "Cosmos DB", "Table Storage"], correctAnswer: 1 },
          { id: "q7", question: "What feature in Azure SQL Serverless compute tier helps save costs when a database is idle?", options: ["Auto-Pause (pauses compute billing and resumes automatically on next connection)", "Auto-Delete", "Data Purge", "Thread Sleep"], correctAnswer: 0 },
          { id: "q8", question: "What is 'Transparent Data Encryption' (TDE) enabled by default in Azure SQL?", options: ["Real-time AES-256 encryption of database files, log files, and automated backups at rest", "A firewall rule", "A network VPN", "A password manager"], correctAnswer: 0 },
          { id: "q9", question: "How can you implement tenant data isolation in a shared multi-tenant Azure SQL table without separate databases?", options: ["Using Row-Level Security (RLS) security predicates", "Deleting tenant IDs", "Using Excel exports", "Disabling foreign keys"], correctAnswer: 0 },
          { id: "q10", question: "What is 'Microsoft Defender for SQL'?", options: ["A local antivirus software", "A cloud security package providing vulnerability assessments and detecting anomalous database activities, brute-force attacks, and SQL injection attempts", "A query optimization tool", "A database backup scheduler"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. Azure Cache for Redis & Distributed Performance Acceleration",
      detail: "Master in-memory caching and distributed state acceleration: Redis tiers (Basic, Standard with replication SLA, Premium with clustering/data persistence, Enterprise with active active geo-replication), Cache-Aside pattern (Lazy loading with TTL expiration, Stampede prevention), Distributed Caching in ASP.NET Core (`IDistributedCache`, `AddStackExchangeRedisCache`), Distributed Session state, Redis Pub/Sub for real-time SignalR backplanes, Redis Data Persistence (RDB snapshots vs AOF append-only logs), and Redis Clustering for horizontal shard scaling.",
      tags: ["Redis", "Caching", "Cache-Aside", "Distributed Cache", "IDistributedCache", "PubSub", "SignalR", "Clustering", "AZ-204"],
      key: ["Cache-Aside Architectural Pattern", "Distributed Caching in ASP.NET Core", "Redis Persistence (RDB vs AOF)", "Redis Clustering & Active-Active Geo-Replication"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Slashing SQL Database Load by 95% with Azure Cache for Redis & Cache-Aside in .NET",
          "Operating an enterprise catalog with 50,000 product reads/second: Direct database queries saturate SQL Server CPU to 100%. Implementing Azure Cache for Redis using the Cache-Aside pattern with a 10-minute sliding expiration serves 95% of read requests directly from Redis in-memory cache in under 1ms. When a product is updated via the admin portal, the cache key is explicitly invalidated, maintaining data consistency with zero database strain.",
          "Analogy: Azure Cache for Redis is like keeping the top 5 most frequently referenced books on your physical desktop workspace rather than walking down to the library basement archives (Azure SQL) every single time you need to look up a paragraph. 95% of your questions are answered in 1 second from your desk!",
          `// Production C# .NET 8: Cache-Aside Implementation with StackExchange.Redis
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;

public class CachedCatalogService
{
    private readonly IDistributedCache _cache;
    private readonly ISqlProductRepository _sqlRepo;

    public CachedCatalogService(IDistributedCache cache, ISqlProductRepository sqlRepo)
    {
        _cache = cache;
        _sqlRepo = sqlRepo;
    }

    public async Task<ProductDto?> GetProductByIdAsync(string productId)
    {
        string cacheKey = $"catalog:product:{productId}";

        // 1. Check Redis Cache First
        string? cachedJson = await _cache.GetStringAsync(cacheKey);
        if (!string.IsNullOrEmpty(cachedJson))
        {
            return JsonSerializer.Deserialize<ProductDto>(cachedJson);
        }

        // 2. Cache Miss: Fetch from SQL Database
        var product = await _sqlRepo.FindByIdAsync(productId);
        if (product == null) return null;

        // 3. Populate Redis Cache with Sliding & Absolute Expiration
        var cacheOptions = new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1),
            SlidingExpiration = TimeSpan.FromMinutes(15)
        };

        await _cache.SetStringAsync(cacheKey, JsonSerializer.Serialize(product), cacheOptions);
        return product;
    }

    public async Task InvalidateProductCacheAsync(string productId)
    {
        // Explicitly evict cache key on product update
        await _cache.RemoveAsync($"catalog:product:{productId}");
    }
}`,
          "Pro tip: Always configure both `AbsoluteExpiration` and `SlidingExpiration` in your cache options! Sliding expiration keeps frequently accessed items warm, while absolute expiration guarantees that stale data is eventually evicted even if accessed continuously."),
        DC("Azure Cache for Redis Documentation", "https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/", "Microsoft Learn"),
        YT("Azure Cache for Redis Deep Dive — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-204: Develop solutions that use Azure Cache for Redis — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/develop-for-azure-cache-for-redis/", "Microsoft Learn")
      ],
      prac: [
        EX("Implement Distributed Caching in ASP.NET Core with Azure Cache for Redis", "https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/cache-dotnet-core-quickstart", "MS Learn", "Lab"),
        CH("Configure Redis Clustering and RDB Persistence in Azure Portal", "https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/cache-how-to-premium-clustering", "Microsoft Docs", "Redis Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("Redis for High-Performance Distributed Caching", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Redis Caching Patterns & Data Persistence",
          subtitle: "Cache-Aside, Distributed Sessions, Clustering, and RDB/AOF Persistence",
          content: `Azure Cache for Redis is a fully managed in-memory data store providing sub-millisecond response times.\n\nKey Redis Tiers:\n- Basic: Single node (no replication SLA, non-production/dev only).\n- Standard: Primary/Replica two-node architecture with 99.9% SLA and automatic failover.\n- Premium: High throughput, enterprise networking (VNet), Redis Clustering (up to 30 shards), and Data Persistence.\n- Enterprise: Active-Active Geo-Replication across regions and RedisBloom / RediSearch modules.\n\nCaching Patterns:\n1. Cache-Aside (Lazy Loading): The application inspects the cache. On miss, it reads from the database and writes to the cache. On data mutation, the app invalidates the cache key.\n2. Write-Through: The app writes to cache and DB simultaneously.\n\nData Persistence in Premium Tier:\n- RDB (Redis Database Snapshot): Periodically writes point-in-time binary snapshots to an Azure Storage account.\n- AOF (Append-Only File): Logs every write command to disk for near-zero data loss on restart.`,
          codeSnippet: `// ASP.NET Core Program.cs Redis Configuration:
builder.Services.AddStackExchangeRedisCache(options => {
    options.Configuration = builder.Configuration.GetConnectionString("AzureRedisConnection");
    options.InstanceName = "ECommerce_";
});`,
          keyTakeaways: [
            "Use Cache-Aside to offload heavy read queries from relational databases.",
            "Standard tier provides two-node automatic replication; Premium tier adds Clustering and VNet isolation.",
            "Configure sliding and absolute expiration to prevent memory exhaustion and stale data."
          ],
          proTip: "Use Redis as a SignalR Backplane (`services.AddSignalR().AddStackExchangeRedis(...)`) when scaling out real-time chat or notification apps across multiple App Service instances to ensure messages reach all connected clients."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the 'Cache-Aside' (Lazy Loading) pattern in distributed caching?", options: ["Preloading the entire database into cache on application startup", "The application first checks the cache; on a miss, it queries the database, writes the result to cache, and returns it", "Writing only to cache and never to the database", "Caching data inside browser cookies only"], correctAnswer: 1 },
          { id: "q2", question: "What is the minimum Azure Cache for Redis tier recommended for production workloads requiring high availability replication and SLA?", options: ["Basic Tier", "Standard Tier (Primary/Replica with 99.9% SLA)", "Free Tier", "Shared Tier"], correctAnswer: 1 },
          { id: "q3", question: "What does 'Redis Clustering' in the Premium tier enable?", options: ["Hosting SQL databases inside Redis", "Horizontally partitioning and sharding keys across multiple Redis nodes to scale memory beyond single-node limits (up to 30 shards)", "Compressing images", "Disabling passwords"], correctAnswer: 1 },
          { id: "q4", question: "What is the difference between RDB and AOF persistence in Azure Cache for Redis Premium?", options: ["RDB is for Windows, AOF is for Linux", "RDB saves point-in-time binary snapshots at intervals, while AOF logs every single write command to disk for minimal data loss", "AOF is deprecated", "RDB is faster than RAM"], correctAnswer: 1 },
          { id: "q5", question: "Which interface in ASP.NET Core provides a standardized abstraction for distributed caching with Azure Redis?", options: ["IMemoryCache", "IDistributedCache", "IRedisClient", "ICacheManager"], correctAnswer: 1 },
          { id: "q6", question: "What is the purpose of 'Sliding Expiration' on a cache entry?", options: ["Deletes the entry after 1 second", "Extends the lifetime of a cached item by a set interval every time the item is accessed before it expires", "Moves the item to disk", "Changes the key name"], correctAnswer: 1 },
          { id: "q7", question: "Why is Azure Cache for Redis commonly used as a 'SignalR Backplane'?", options: ["To store user passwords", "To broadcast real-time messages across multiple scaled-out web server instances so all connected clients receive updates", "To render HTML templates", "To backup databases"], correctAnswer: 1 },
          { id: "q8", question: "What tier of Azure Cache for Redis supports 'Active-Active Geo-Replication' across multiple Azure regions?", options: ["Basic", "Standard", "Enterprise Tier", "Free"], correctAnswer: 2 },
          { id: "q9", question: "What happens when Redis runs out of memory and 'maxmemory-policy' is set to 'volatile-lru'?", options: ["The server crashes", "Redis evicts the least-recently used (LRU) keys that have an expiration (TTL) set to make room for new writes", "All data is wiped", "It throws an out-of-memory fatal exception"], correctAnswer: 1 },
          { id: "q10", question: "What is 'Cache Stampede' (Thundering Herd problem)?", options: ["A network cable disconnection", "When a popular cache key expires and thousands of concurrent requests simultaneously hit the database to recompute the data, crashing the database", "A security attack", "A Redis server reboot"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
