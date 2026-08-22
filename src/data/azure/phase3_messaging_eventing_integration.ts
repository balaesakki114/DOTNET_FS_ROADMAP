import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./azureHelpers";

export const AZURE_PHASE_3: Phase = {
  label: "Phase 3 — Azure Messaging, Eventing, Streaming & API Integration",
  subs: [
    {
      title: "1. Azure Service Bus & Enterprise Message Broker Architecture",
      detail: "Master reliable enterprise messaging and asynchronous decoupling on Azure: Queues (Point-to-Point 1:1) vs Topics & Subscriptions (Publish/Subscribe 1:N with SQL filters and actions), Message Sessions for strict FIFO (First-In, First-Out) ordering, Dead-Letter Queues (DLQ) for poisonous message handling and automatic retry policies, Duplicate Detection window (deduplication via MessageId), Auto-Forwarding and message batching, Distributed Transactions across queues, and .NET Azure.Messaging.ServiceBus SDK with ServiceBusProcessor.",
      tags: ["Service Bus", "Messaging", "Queues", "Topics", "FIFO", "Message Sessions", "Dead-Letter Queue", "DLQ", "PubSub", "AZ-204"],
      key: ["Queues (1:1) vs Topics (1:N Pub/Sub)", "Message Sessions for Strict FIFO Ordering", "Dead-Letter Queue (DLQ) Handling", "SQL Filters & Subscription Rules"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Resilient Distributed Order Fulfillment with Service Bus Topics, Sessions & Dead-Letter Handling",
          "Building an enterprise logistics platform processing 100,000 orders/hour: Financial compliance requires that all status events for a single customer order (OrderCreated -> PaymentProcessed -> OrderShipped) are processed in strict sequential order. Using Service Bus Message Sessions with `SessionId = order.Id` locks the specific session to a single worker instance, guaranteeing strict FIFO execution. If an external carrier API fails 5 times, the message is routed to the Dead-Letter Queue (DLQ) with a diagnostic reason code without blocking other customer sessions.",
          "Analogy: Azure Service Bus is like a certified postal sorting facility with lockboxes. A standard Queue is like a conveyor belt where 10 workers grab packages as they arrive. A Message Session is like a numbered lockbox (SessionId)—only one postal worker at a time holds the key to Box #101, guaranteeing they process all envelopes inside that box in exact timestamp order before anyone else can touch it.",
          `// Production C# .NET 8 ServiceBusProcessor with Session Handling & Error Logging
using Azure.Identity;
using Azure.Messaging.ServiceBus;

public class OrderQueueConsumer
{
    private readonly ServiceBusClient _client;
    private ServiceBusSessionProcessor? _sessionProcessor;

    public OrderQueueConsumer(IConfiguration config)
    {
        // Passwordless authentication with Entra ID Managed Identity
        var fqdn = config["ServiceBus:FullyQualifiedNamespace"]!;
        _client = new ServiceBusClient(fqdn, new DefaultAzureCredential());
    }

    public async Task StartProcessingOrdersAsync()
    {
        // 1. Create Session Processor for strict FIFO order processing
        _sessionProcessor = _client.CreateSessionProcessor("orders-topic", "fulfillment-sub", new ServiceBusSessionProcessorOptions
        {
            MaxConcurrentSessions = 10,
            MaxConcurrentCallsPerSession = 1, // Strict sequential processing per order!
            AutoCompleteMessages = false
        });

        _sessionProcessor.ProcessMessageAsync += async (ProcessSessionMessageEventArgs args) =>
        {
            var body = args.Message.Body.ToString();
            Console.WriteLine($"Processing Order Event in Session [{args.SessionId}]: {body}");

            try
            {
                // Execute business logic
                await ProcessOrderFulfillmentAsync(body);

                // Complete message: Remove from Service Bus queue
                await args.CompleteMessageAsync(args.Message);
            }
            catch (Exception ex)
            {
                // If retries exceeded (e.g. DeliveryCount >= 5), move to Dead-Letter Queue (DLQ)
                if (args.Message.DeliveryCount >= 5)
                {
                    await args.DeadLetterMessageAsync(args.Message, "MaxRetriesExceeded", ex.Message);
                }
                else
                {
                    // Abandon: Releases message back to queue for retry
                    await args.AbandonMessageAsync(args.Message);
                }
            }
        };

        _sessionProcessor.ProcessErrorAsync += (ProcessErrorEventArgs args) =>
        {
            Console.WriteLine($"Service Bus Error: {args.Exception.Message}");
            return Task.CompletedTask;
        };

        await _sessionProcessor.StartProcessingAsync();
    }

    private Task ProcessOrderFulfillmentAsync(string body) => Task.CompletedTask;
}`,
          "Pro tip: Always use `ServiceBusProcessor` or `ServiceBusSessionProcessor` in .NET rather than manual message receiving loops! It handles internal connection caching, message concurrency, session management, and auto-renewing message locks seamlessly in the background."),
        DC("Azure Service Bus Official Documentation", "https://learn.microsoft.com/en-us/azure/service-bus-messaging/", "Microsoft Learn"),
        YT("Azure Service Bus Deep Dive — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-204: Discover Azure message queues — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/create-message-based-solutions/", "Microsoft Learn")
      ],
      prac: [
        EX("Publish and Consume Messages using Azure.Messaging.ServiceBus SDK", "https://learn.microsoft.com/en-us/training/modules/implement-message-workflows-with-service-bus/", "MS Learn", "Lab"),
        CH("Configure Service Bus Subscription SQL Filters and Dead-Letter Forwarding", "https://learn.microsoft.com/en-us/azure/service-bus-messaging/topic-filters", "Microsoft Docs", "Filter Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("Azure Service Bus Messaging Patterns Masterclass", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Azure Service Bus Messaging Fundamentals",
          subtitle: "Queues vs Topics, Subscription SQL Filters, Sessions, and Dead-Lettering",
          content: `Azure Service Bus is Microsoft's fully managed enterprise message broker for mission-critical decoupling.\n\nQueues vs Topics:\n1. Queues (1:1 Point-to-Point): Messages delivered to a single consumer. Load-balances processing across competing worker instances.\n2. Topics & Subscriptions (1:N Pub/Sub): Publishers send messages to a Topic. Multiple independent Subscriptions receive a copy. Each subscription can declare SQL Filters (e.g. 'sys.Label = \"VIP\" AND Cost > 500') to selectively receive only relevant messages.\n\nMessage Lifecycles & Dead-Letter Queue (DLQ):\n- Message Lock: When a worker receives a message (PeekLock mode), the message is hidden from other workers for the lock duration (default 1 min).\n- CompleteAsync: Acknowledges successful processing and permanently deletes the message.\n- AbandonAsync: Releases the lock immediately, making it visible for retry (increments DeliveryCount).\n- DeadLetterAsync: Moves poisonous or un-processable messages to a secondary sub-queue (DLQ) for offline inspection without blocking the primary queue.`,
          codeSnippet: `// Subscription SQL Filter Rule:
// Matches messages with user property region = 'EU' and priority = 'High'
var rule = new CreateRuleOptions("EURule", new SqlRuleFilter("region = 'EU' AND priority = 'High'"));
await adminClient.CreateRuleAsync("orders-topic", "eu-fulfillment-sub", rule);`,
          keyTakeaways: [
            "Use Service Bus Queues for load balancing work items across worker pools.",
            "Use Topics with SQL Filters for 1-to-many publish/subscribe event broadcasting.",
            "Enable Message Sessions when strict FIFO ordering per customer/entity is mandatory."
          ],
          proTip: "Enable 'Duplicate Detection' on your Service Bus Queues and Topics with a 10-minute window. If network blips cause a publisher to send the same message twice, Service Bus automatically discards the duplicate based on `MessageId`."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary difference between an Azure Service Bus Queue and a Service Bus Topic?", options: ["Queues are only for JSON, Topics are for XML", "A Queue delivers each message to exactly one consumer (1:1), while a Topic allows multiple independent subscriptions to receive copies of messages (1:N Pub/Sub)", "Topics are deprecated", "Queues are in-memory only"], correctAnswer: 1 },
          { id: "q2", question: "How do you guarantee strict First-In, First-Out (FIFO) sequential processing of related messages in Azure Service Bus?", options: ["Using a single thread in C#", "Enabling Message Sessions on the Queue/Topic and setting the 'SessionId' property on related messages", "Setting priority to 100", "Using timestamps"], correctAnswer: 1 },
          { id: "q3", question: "What is the 'Dead-Letter Queue' (DLQ) in Azure Service Bus?", options: ["A deleted queue", "A secondary sub-queue where poisonous, malformed, or expired messages (exceeding MaxDeliveryCount) are held for diagnostic inspection without blocking the main queue", "A spam folder for emails", "A backup database"], correctAnswer: 1 },
          { id: "q4", question: "What is the default message receive mode in Azure Service Bus SDK that prevents message loss if a worker crashes?", options: ["ReceiveAndDelete", "PeekLock (locks the message until explicitly completed, abandoned, or lock expires)", "AutoDrain", "FireAndForget"], correctAnswer: 1 },
          { id: "q5", question: "What do 'Subscription SQL Filters' allow developers to do in Service Bus Topics?", options: ["Run SQL queries against Cosmos DB", "Conditionally evaluate message headers and application properties to route only matching messages to specific subscriptions", "Delete SQL tables", "Format JSON into tables"], correctAnswer: 1 },
          { id: "q6", question: "What property does Azure Service Bus evaluate to automatically discard duplicate messages when Duplicate Detection is enabled?", options: ["MessageId", "CorrelationId", "SequenceNumber", "ContentType"], correctAnswer: 0 },
          { id: "q7", question: "What is the maximum message size supported in Azure Service Bus Premium tier?", options: ["256 KB", "100 MB (Standard tier supports 256 KB)", "1 GB", "1 MB"], correctAnswer: 1 },
          { id: "q8", question: "What does 'Auto-Forwarding' in Azure Service Bus do?", options: ["Sends an email to the user", "Automatically chains a queue or subscription directly to another queue or topic within the same namespace", "Forwards HTTP requests to App Service", "Backs up messages to Blob Storage"], correctAnswer: 1 },
          { id: "q9", question: "What happens when a consumer calls 'AbandonMessageAsync()' on a received message?", options: ["The message is deleted permanently", "The message lock is released immediately, and the message returns to the queue with its DeliveryCount incremented by 1 for retry", "The consumer app is shut down", "The message is sent to DLQ immediately"], correctAnswer: 1 },
          { id: "q10", question: "Which .NET SDK class is recommended for handling background Service Bus message consumption with automatic concurrency and lock renewals?", options: ["HttpClient", "ServiceBusProcessor / ServiceBusSessionProcessor", "QueueReader", "EventConsumer"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Azure Event Grid & Reactive Event-Driven Architectures",
      detail: "Master lightweight, hyper-scale reactive event routing on Azure: Event Grid architecture (Publishers, System Topics, Custom Topics, Domains, Event Subscriptions, Event Handlers), Event Schemas (CloudEvents v1.0 standard vs Event Grid Schema), Push-Push delivery model with automatic retries and exponential backoff, Event Filtering (Subject filters [beginsWith / endsWith], Advanced filters on event data properties), Webhook delivery with synchronous Validation Handshake, and Dead-lettering to Azure Blob Storage.",
      tags: ["Event Grid", "Serverless", "Event-Driven", "CloudEvents", "Webhooks", "System Topics", "Reactive", "AZ-204"],
      key: ["Event Grid Architecture & Push-Push Model", "CloudEvents 1.0 vs Event Grid Schema", "Webhook Validation Handshake", "Advanced Event Filtering"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Real-Time Media Ingestion Pipeline with Azure Blob System Topics & Event Grid",
          "Building an automated document recognition pipeline: When a user uploads a PDF or TIFF scan into Azure Blob Storage, the system must trigger OCR processing within 50ms without continuous polling loops. Configuring an Azure Event Grid System Topic on the Storage Account captures `Microsoft.Storage.BlobCreated` events and pushes them directly to an Azure Function or Webhook endpoint. Advanced filters ensure only `.pdf` files in the `/uploads/` container trigger the pipeline, eliminating 99% of unnecessary invocations.",
          "Analogy: Event Grid is like an ultra-fast news bulletin distribution wire service. When an event occurs (e.g. a new file is uploaded or a VM reboots), Event Grid immediately broadcasts the breaking news alert directly to all subscribed reporters and agencies (Azure Functions, Webhooks, Service Bus) in under 10 milliseconds without anyone needing to constantly call to ask for updates.",
          `// Production C# .NET 8 Webhook Controller handling Event Grid Validation Handshake & Events
using Azure.Messaging.EventGrid;
using Azure.Messaging.EventGrid.SystemEvents;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/events")]
public class EventGridWebhookController : ControllerBase
{
    [HttpPost("handler")]
    public async Task<IActionResult> HandleEvents([FromBody] EventGridEvent[] events)
    {
        foreach (var eventGridEvent in events)
        {
            // 1. Mandatory Synchronous Validation Handshake on Webhook Registration
            if (eventGridEvent.TryGetSystemEventData(out object eventData))
            {
                if (eventData is SubscriptionValidationEventData validationData)
                {
                    var responseData = new SubscriptionValidationResponse
                    {
                        ValidationResponse = validationData.ValidationCode
                    };
                    return Ok(responseData); // Echo back validation code!
                }
            }

            // 2. Process Custom or System Business Events
            if (eventGridEvent.EventType == "Microsoft.Storage.BlobCreated")
            {
                var blobCreatedData = eventGridEvent.Data.ToObjectFromJson<StorageBlobCreatedEventData>();
                Console.WriteLine($"New Blob Created via Event Grid: {blobCreatedData.Url}");
            }
            else if (eventGridEvent.EventType == "Enterprise.Order.Placed")
            {
                Console.WriteLine($"Custom Order Placed Event: {eventGridEvent.Data}");
            }
        }

        return Ok();
    }
}`,
          "Pro tip: When registering a custom HTTPS Webhook endpoint with Azure Event Grid, your endpoint MUST respond to the initial `SubscriptionValidationEvent` by echoing back the `validationCode` in an HTTP 200 OK response; otherwise, Azure will reject the webhook subscription!"),
        DC("Azure Event Grid Documentation", "https://learn.microsoft.com/en-us/azure/event-grid/", "Microsoft Learn"),
        YT("Azure Event Grid Deep Dive — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-204: Develop event-based solutions with Event Grid — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/create-event-based-solutions-event-grid/", "Microsoft Learn")
      ],
      prac: [
        EX("Route Custom Events to a Webhook using Azure Event Grid & Azure CLI", "https://learn.microsoft.com/en-us/azure/event-grid/custom-event-quickstart", "MS Learn", "Lab"),
        CH("Configure Event Grid Subscriptions with Dead-Lettering to Blob Storage", "https://learn.microsoft.com/en-us/azure/event-grid/manage-event-delivery", "Microsoft Docs", "Eventing Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("Event-Driven Cloud Architectures with Event Grid", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Event Grid Reactive Routing Model",
          subtitle: "System Topics, Custom Topics, CloudEvents 1.0, and Webhook Handshakes",
          content: `Azure Event Grid is a fully managed, hyper-scale reactive event routing service capable of routing millions of events per second with sub-10ms latency.\n\nEvents vs Messages:\n- Messages (Service Bus): Contain explicit intent, payload data, and expectations of delivery contracts (e.g. \"Process Payment for $500\").\n- Events (Event Grid): Lightweight notifications of state changes (e.g. \"BlobCreated\" or \"OrderStateChanged\") where publishers don't know or care who receives the notification.\n\nEvent Schema Standards:\n1. Event Grid Schema: Azure native format with properties: 'id', 'topic', 'subject', 'data', 'eventType', 'eventTime', 'dataVersion'.\n2. CloudEvents 1.0: Vendor-neutral CNCF open standard format ('specversion', 'type', 'source', 'id', 'data').\n\nDelivery and Retry Policies:\n- Event Grid uses a Push-Push delivery model (directly pushing events to destination endpoints).\n- If a destination fails, Event Grid retries with exponential backoff (e.g. 10s, 30s, 1m, 5m, up to 24 hours).\n- Un-deliverable events are written to an Azure Blob Storage Dead-Letter Container.`,
          codeSnippet: `// Publishing a CloudEvent in C# using Azure.Messaging:
var cloudEvent = new CloudEvent(
    source: "/ecommerce/checkout",
    type: "Enterprise.Order.Completed",
    jsonSerializableData: new { OrderId = "ord-99", Amount = 149.99 });
await eventGridPublisherClient.SendEventAsync(cloudEvent);`,
          keyTakeaways: [
            "Event Grid provides hyper-scale push-push event routing with sub-10ms latency.",
            "System Topics emit built-in events from Azure resources (Blob Storage, VMs, Subscriptions).",
            "Webhooks must complete the synchronous Validation Handshake upon subscription creation."
          ],
          proTip: "Use 'Advanced Filtering' on Event Grid subscriptions to filter on specific nested JSON properties inside the `data` payload (e.g. `data.totalAmount > 1000` or `data.status IN ('Urgent', 'Critical')`)."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary architectural difference between an Event (Event Grid) and a Message (Service Bus)?", options: ["Events are only in XML", "A Message contains raw command intent and payload contract expectations, whereas an Event is a lightweight notification indicating that a state change has occurred", "Events require SQL Server", "There is no difference"], correctAnswer: 1 },
          { id: "q2", question: "What must a custom HTTPS Webhook endpoint return during Azure Event Grid subscription creation?", options: ["HTTP 401 Unauthorized", "An HTTP 200 OK response echoing the 'validationCode' received in the SubscriptionValidationEvent", "A base64 certificate", "An empty string with HTTP 500"], correctAnswer: 1 },
          { id: "q3", question: "What vendor-neutral CNCF standard event format is natively supported by Azure Event Grid alongside its native schema?", options: ["Protobuf 2", "CloudEvents 1.0", "SOAP Envelope", "GraphQL AST"], correctAnswer: 1 },
          { id: "q4", question: "What is an 'Event Grid System Topic'?", options: ["A topic used by Linux kernels", "A pre-configured topic provided automatically by Azure resources (such as Azure Storage or Azure Subscriptions) that publishes built-in lifecycle events", "A billing report", "An on-premises server"], correctAnswer: 1 },
          { id: "q5", question: "What delivery mechanism does Azure Event Grid use to send events to subscribers?", options: ["Pull polling via HTTP GET", "Push-Push delivery directly invoking destination webhooks or services via HTTP POST", "FTP upload", "Telnet connection"], correctAnswer: 1 },
          { id: "q6", question: "Where does Azure Event Grid store events that fail all retry attempts (Dead-Lettering)?", options: ["In Windows Event Viewer", "In a configured Azure Blob Storage container", "In local RAM", "In a CSV file on desktop"], correctAnswer: 1 },
          { id: "q7", question: "What is the default event retention retry duration in Azure Event Grid before dead-lettering an un-deliverable event?", options: ["5 seconds", "24 hours (with exponential backoff)", "30 days", "10 minutes"], correctAnswer: 1 },
          { id: "q8", question: "What is an 'Event Grid Domain' used for?", options: ["DNS registration", "Managing and routing events across thousands of distinct tenant topics under a single administrative and security boundary", "Hosting WordPress blogs", "SSL certificate generation"], correctAnswer: 1 },
          { id: "q9", question: "Which filter type in an Event Grid Subscription matches the beginning or ending of the event subject path (e.g. '/blobServices/default/containers/images')?", options: ["Subject Filtering (beginsWith / endsWith)", "SQL WHERE clause only", "Regex compiler", "Port filter"], correctAnswer: 0 },
          { id: "q10", question: "Can Azure Event Grid push events directly to an Azure Service Bus Queue or Event Hub?", options: ["No, only HTTP webhooks", "Yes, Service Bus queues, topics, Event Hubs, and Azure Functions are native supported event handlers", "Only via third-party bridges", "Only in the East US region"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Azure Event Hubs & Real-Time Big Data Streaming (Kafka Compatibility)",
      detail: "Master massive-scale real-time data streaming and log ingestion on Azure: Event Hubs architecture (Partitions for parallel ingestion throughput, Consumer Groups for independent stream processing, Partition Keys, Throughput Units [TUs] and Processing Units [PUs]), Apache Kafka compatibility (Run Kafka producers/consumers against Event Hubs with zero code changes using Kafka 1.0+ endpoints), Event Hubs Capture (zero-code automated streaming of data directly into Azure Blob Storage or Azure Data Lake Storage in Avro/Parquet formats), and .NET EventProcessorClient with checkpointing in Blob storage.",
      tags: ["Event Hubs", "Big Data", "Streaming", "Kafka", "Partitions", "Consumer Groups", "Event Hubs Capture", "Avro", "AZ-204"],
      key: ["Partitioning & Consumer Group Architecture", "Apache Kafka Protocol Compatibility", "Event Hubs Capture to Blob / ADLS Gen2", "EventProcessorClient & Checkpointing"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Ingesting 2 Million IoT Telemetry Events/sec with Event Hubs, Kafka & Blob Capture",
          "Operating a connected fleet of 500,000 smart delivery vehicles streaming GPS and engine telemetry every second: Direct database insertion collapses under 2 million writes/second. Telemetry is streamed into Azure Event Hubs across 32 partitions. Apache Spark and Azure Stream Analytics consume the live stream via independent Consumer Groups for real-time anomaly detection, while 'Event Hubs Capture' automatically dumps immutable batches of telemetry into Azure Data Lake Gen2 in Avro format every 5 minutes for Big Data historical training.",
          "Analogy: Event Hubs is like a 32-lane superhighway with high-speed automated toll booths (Partitions). Instead of 2 million cars trying to squeeze into a single narrow driveway (database), the traffic is distributed across all 32 lanes simultaneously. Different monitoring teams (Consumer Groups) can stand on pedestrian bridges above the highway, observing and recording the traffic independently at their own reading pace without slowing down the cars.",
          `// Production C# .NET 8 Event Hubs Consumer using EventProcessorClient
using Azure.Identity;
using Azure.Messaging.EventHubs;
using Azure.Messaging.EventHubs.Consumer;
using Azure.Messaging.EventHubs.Processor;
using Azure.Storage.Blobs;

public class TelemetryStreamConsumer
{
    public static async Task RunProcessorAsync()
    {
        var fqdn = "eh-fleet-prod.servicebus.windows.net";
        var eventHubName = "vehicle-telemetry";
        var consumerGroup = EventHubConsumerClient.DefaultConsumerGroupName;

        // Storage container used to store partition checkpoint offsets!
        var storageClient = new BlobContainerClient(
            new Uri("https://stgtelemetry.blob.core.windows.net/checkpoints"),
            new DefaultAzureCredential());

        var processor = new EventProcessorClient(
            storageClient,
            consumerGroup,
            fqdn,
            eventHubName,
            new DefaultAzureCredential());

        processor.ProcessEventAsync += async (ProcessEventArgs args) =>
        {
            if (args.HasEvent)
            {
                var json = args.Data.EventBody.ToString();
                Console.WriteLine($"Partition [{args.Partition.PartitionId}] Received: {json}");

                // Checkpoint every 100 events to persist progress in Blob Storage
                if (args.Data.SequenceNumber % 100 == 0)
                {
                    await args.UpdateCheckpointAsync();
                }
            }
        };

        processor.ProcessErrorAsync += (ProcessErrorEventArgs args) =>
        {
            Console.WriteLine($"Stream Processing Error: {args.Exception.Message}");
            return Task.CompletedTask;
        };

        await processor.StartProcessingAsync();
    }
}`,
          "Pro tip: Never change the number of partitions on a standard Event Hub after creation! Choose a partition count (e.g. 16 or 32) that matches your anticipated peak parallel consumer threads from day one."),
        DC("Azure Event Hubs Official Documentation", "https://learn.microsoft.com/en-us/azure/event-hubs/", "Microsoft Learn"),
        YT("Azure Event Hubs Architecture Deep Dive — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-204: Build solutions with Azure Event Hubs — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/process-data-with-azure-event-hubs/", "Microsoft Learn")
      ],
      prac: [
        EX("Stream Events to Event Hubs and Process via EventProcessorClient in .NET", "https://learn.microsoft.com/en-us/azure/event-hubs/event-hubs-dotnet-standard-getstarted-send", "MS Learn", "Lab"),
        CH("Configure Event Hubs Capture to stream Avro records into Data Lake Gen2", "https://learn.microsoft.com/en-us/azure/event-hubs/event-hubs-capture-overview", "Microsoft Docs", "Big Data Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("Real-Time Data Streaming with Azure Event Hubs & Kafka", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Partitioned Consumer Architecture of Event Hubs",
          subtitle: "Partitions, Consumer Groups, Event Hubs Capture, and Kafka Integration",
          content: `Azure Event Hubs is Microsoft's Big Data streaming engine capable of ingesting millions of events per second with sub-second latency.\n\nCore Architecture:\n1. Partitions: Ordered physical commit logs. Events sent with the same Partition Key land in the exact same partition in timestamp order. Throughput scales linearly with partition count.\n2. Consumer Groups: A distinct view (cursor/offset) of the entire event stream. Multiple downstream applications (e.g. Real-Time Alerting, Cold Storage Archiver, ML Model Scorer) read the same stream independently without interfering with each other's read positions.\n3. Event Hubs Capture:\n   - Zero-code background archiver that automatically writes streaming micro-batches directly to Azure Blob Storage or Data Lake Gen2 in Apache Avro or Parquet format based on time window (e.g. every 5 mins) or size window (e.g. every 300MB).\n4. Apache Kafka API Compatibility:\n   - Event Hubs provides an endpoint compatible with Apache Kafka 1.0+ clients. Existing Kafka applications change only their connection string without rewriting any producer/consumer code!`,
          codeSnippet: `// Kafka Producer configuration in appsettings.json pointing to Event Hubs:
// "bootstrap.servers": "myeventhubns.servicebus.windows.net:9093",
// "security.protocol": "SASL_SSL",
// "sasl.mechanism": "PLAIN",
// "sasl.username": "$ConnectionString",
// "sasl.password": "Endpoint=sb://myeventhubns.servicebus.windows.net/;..."`,
          keyTakeaways: [
            "Event Hubs is optimized for append-only streaming ingestion at millions of events/sec.",
            "Consumer Groups allow multiple independent systems to read the same stream at their own pace.",
            "Event Hubs Capture automatically stores streaming data in Blob Storage/ADLS Gen2 without writing code."
          ],
          proTip: "Use `EventProcessorClient` in .NET. It coordinates distributed partition ownership across multiple worker container instances using Azure Blob Storage leases, automatically rebalancing partitions when workers join or leave."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary architectural purpose of Azure Event Hubs compared to Azure Service Bus?", options: ["Event Hubs is for sending emails", "Event Hubs is optimized for high-throughput, append-only streaming data ingestion (millions of events/sec) with partitioned consumer models, whereas Service Bus is for enterprise transactional messaging and workflows", "Service Bus is faster than Event Hubs", "Event Hubs is only for relational SQL queries"], correctAnswer: 1 },
          { id: "q2", question: "What is a 'Consumer Group' in Azure Event Hubs?", options: ["A group of users paying the same bill", "An independent view/state (cursor offset) of the entire stream that allows multiple separate applications to consume the same event stream at their own pace", "A cluster of virtual machines", "A security role"], correctAnswer: 1 },
          { id: "q3", question: "What is 'Event Hubs Capture'?", options: ["A screen recording tool", "An automated, zero-code feature that writes streaming data directly into Azure Blob Storage or Azure Data Lake in Avro or Parquet format based on time or size thresholds", "A tool to capture screenshots of VMs", "A network packet sniffer"], correctAnswer: 1 },
          { id: "q4", question: "Can existing applications written using Apache Kafka client libraries connect directly to Azure Event Hubs?", options: ["No, Kafka is incompatible with Azure", "Yes, Event Hubs provides a native Kafka 1.0+ compatible endpoint, allowing Kafka producers and consumers to communicate with Event Hubs simply by changing connection strings", "Only via an expensive third-party bridge", "Only on Linux"], correctAnswer: 1 },
          { id: "q5", question: "How does Azure Event Hubs scale its read and write throughput capacity across parallel streams?", options: ["By adding RAM to the client", "Through Partitions (each partition supports up to 1 MB/s ingress and 2 MB/s egress)", "By compressing files with ZIP", "By creating new databases"], correctAnswer: 1 },
          { id: "q6", question: "What mechanism does the .NET 'EventProcessorClient' use to keep track of which events have been processed in each partition across restarts?", options: ["Cookies", "Checkpointing (storing partition offsets in Azure Blob Storage leases)", "Local text files", "Memory variables"], correctAnswer: 1 },
          { id: "q7", question: "What is the retention period limit for events stored in Azure Event Hubs Standard tier?", options: ["1 hour", "Up to 7 days (Premium and Dedicated tiers support up to 90 days)", "Forever", "10 seconds"], correctAnswer: 1 },
          { id: "q8", question: "What file format does Event Hubs Capture write by default to Azure Blob Storage?", options: ["XML", "Apache Avro (and optionally Parquet)", "CSV only", "HTML"], correctAnswer: 1 },
          { id: "q9", question: "What unit of measure defines the provisioned throughput capacity (1 MB/s ingress, 2 MB/s egress) in Azure Event Hubs Standard tier?", options: ["Request Units (RU)", "Throughput Units (TUs)", "vCores", "DTUs"], correctAnswer: 1 },
          { id: "q10", question: "What happens when an event publisher specifies a 'PartitionKey' when sending events to Event Hubs?", options: ["The event is encrypted", "Event Hubs hashes the partition key to ensure all events with that exact key land on the exact same partition in sequential order", "The event is sent to all partitions", "The event is deleted"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. Azure API Management (APIM) & Enterprise Integration Gateways",
      detail: "Master enterprise API governance, security, and integration gateways on Azure: APIM Architecture (API Gateway, Management Plane, Developer Portal), Tiers (Consumption, Developer, Basic, Standard, Premium with Multi-region and VNet integration), APIM Policy Engine & XML policy expressions (Inbound, Backend, Outbound, On-Error scopes, `<rate-limit>`, `<validate-jwt>`, `<ip-filter>`, `<cors>`, `<cache-lookup>`, XML-to-JSON `<json-to-xml>` transformation), Backend Circuit Breakers & load balancing, Products & Subscriptions (Subscription Keys vs OAuth tokens), and Azure Logic Apps workflow integration.",
      tags: ["APIM", "API Management", "API Gateway", "Policies", "Rate Limiting", "JWT Validation", "Developer Portal", "Logic Apps", "AZ-204"],
      key: ["APIM Gateway & Architecture Tiers", "XML Policy Engine (Inbound/Outbound)", "JWT Validation & Rate Limiting", "Products, Subscriptions & Keys"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Protecting 50 Internal Microservices with Centralized JWT Auth & Rate Limiting in APIM",
          "Operating an enterprise banking ecosystem with 50 internal containerized microservices: Requiring every single microservice team to implement rate limiting, CORS, OAuth token introspection, and caching leads to duplicated effort and security holes. Placing Azure API Management (APIM) in front of the microservices centralizes security. A global inbound policy validates Entra ID JWT tokens, enforces a 100 req/min rate limit per client subscription key, and strips internal diagnostic headers from outbound responses before reaching external clients.",
          "Analogy: Azure API Management (APIM) is like the heavily guarded security entrance, reception desk, and executive concierge of a high-security corporate headquarters. Visitors (API consumers) cannot wander freely into private engineering offices (backend microservices); they must present their ID badge (JWT / subscription key) at the front desk, follow visitor limits (rate limiting), and receive approved company brochures (transformed JSON responses).",
          `<!-- Production APIM XML Policy Configuration (Inbound Rate-Limiting + JWT Validation + Caching) -->
<policies>
  <inbound>
    <base />
    <!-- 1. Enforce CORS -->
    <cors allow-credentials="true">
      <allowed-origins>
        <origin>https://app.enterprise.com</origin>
      </allowed-origins>
      <allowed-methods>
        <method>GET</method>
        <method>POST</method>
      </allowed-methods>
    </cors>

    <!-- 2. Rate-Limit by Subscription Key (Max 100 calls per 60 seconds) -->
    <rate-limit calls="100" renewal-period="60" />

    <!-- 3. Validate Microsoft Entra ID OAuth JWT Token -->
    <validate-jwt header-name="Authorization" failed-validation-httpcode="401" failed-validation-error-message="Unauthorized access">
      <openid-config url="https://login.microsoftonline.com/{tenant-id}/v2.0/.well-known/openid-configuration" />
      <required-claims>
        <claim name="aud">
          <value>api://enterprise-backend-api</value>
        </claim>
      </required-claims>
    </validate-jwt>

    <!-- 4. Distributed Response Cache Lookup (10 minute cache) -->
    <cache-lookup vary-by-developer="false" vary-by-developer-groups="false" downstream-caching-type="none">
      <vary-by-query-parameter>productId</vary-by-query-parameter>
    </cache-lookup>
  </inbound>

  <backend>
    <base />
  </backend>

  <outbound>
    <base />
    <!-- 5. Cache Backend Response & Strip Internal Server Headers -->
    <cache-store duration="600" />
    <set-header name="X-Powered-By" exists-action="delete" />
    <set-header name="Server" exists-action="delete" />
  </outbound>

  <on-error>
    <base />
  </on-error>
</policies>`,
          "Pro tip: APIM policies execute in a strict pipeline sequence: `inbound` (before reaching backend) -> `backend` (forwarding request) -> `outbound` (before returning response to client) -> `on-error` (if any exception occurs). Always place `<base />` in the policy to inherit parent-level global rules!"),
        DC("Azure API Management Official Documentation", "https://learn.microsoft.com/en-us/azure/api-management/", "Microsoft Learn"),
        YT("Azure API Management Deep Dive — John Savill", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "John Savill"),
        CR("AZ-204: Implement Azure API Management — Microsoft Learn", "https://learn.microsoft.com/en-us/training/paths/publish-manage-apis-with-azure-api-management/", "Microsoft Learn")
      ],
      prac: [
        EX("Create an API Management Instance and Apply Rate-Limiting Policies", "https://learn.microsoft.com/en-us/azure/api-management/get-started-create-service-instance", "MS Learn", "Lab"),
        CH("Configure JWT Validation and XML-to-JSON Transformations in APIM", "https://learn.microsoft.com/en-us/azure/api-management/api-management-transformation-policies", "Microsoft Docs", "Policy Challenge")
      ],
      cert: [
        CF("AZ-204: Developing Solutions for Microsoft Azure", "https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/", "Microsoft", "Official Certification"),
        CO("Azure API Management & Integration Architectures", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The APIM Gateway Architecture & Policy Engine",
          subtitle: "Inbound/Outbound Policies, Rate Limiting, JWT Validation, and Developer Portal",
          content: `Azure API Management (APIM) is a turnkey hybrid, multi-cloud management platform for APIs across all environments.\n\nCore APIM Components:\n1. API Gateway: Sits between clients and backend microservices. Handles TLS termination, routes requests, validates auth tokens, applies rate limits, and caches responses.\n2. Management Plane: Administrative interface (Azure Portal / REST API) to configure APIs, schemas, and policies.\n3. Developer Portal: Self-service customizable website where external developers explore API documentation, test endpoints interactively, and generate subscription keys.\n\nAPIM Policy Scopes & Execution Pipeline:\n- Global Scope -> Product Scope -> API Scope -> Operation Scope.\n- Inbound: Executes before forwarding request to backend (e.g. '<validate-jwt>', '<rate-limit-by-key>', '<set-header>').\n- Outbound: Executes before returning response to client (e.g. '<cache-store>', '<json-to-xml>', header stripping).\n- On-Error: Custom error normalization and alerting.`,
          codeSnippet: `// Transforming JSON to XML dynamically in APIM Outbound policy:
<outbound>
  <base />
  <json-to-xml apply="always" consider-accept-header="false" />
</outbound>`,
          keyTakeaways: [
            "APIM centralizes API security, rate-limiting, and transformation policies.",
            "Use `<validate-jwt>` in the inbound policy to secure APIs with Microsoft Entra ID tokens.",
            "Developer Portal enables self-service onboarding and subscription key management."
          ],
          proTip: "Use `rate-limit-by-key` instead of standard `rate-limit` to apply separate rate-limiting quotas per client IP address (`@(context.Request.IpAddress)`) or per authenticated User ID (`@(context.Request.Headers.GetValueOrDefault(\"Authorization\"))`)."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary role of the Azure API Management (APIM) Gateway component?", options: ["To store database tables", "To act as a reverse proxy fronting backend APIs, enforcing security policies, validating tokens, rate-limiting requests, and transforming payloads", "To compile C# source code", "To host virtual machines"], correctAnswer: 1 },
          { id: "q2", question: "What is the order of execution for the 4 policy scopes in Azure API Management?", options: ["Operation -> API -> Product -> Global", "Global -> Product -> API -> Operation", "Inbound -> Outbound -> Backend -> Error", "Random"], correctAnswer: 1 },
          { id: "q3", question: "Which APIM XML policy is used to validate Microsoft Entra ID (Azure AD) OAuth 2.0 access tokens?", options: ["<check-password>", "<validate-jwt>", "<verify-token>", "<oauth-guard>"], correctAnswer: 1 },
          { id: "q4", question: "What is the purpose of the '<base />' element inside an APIM policy block?", options: ["Deletes all styles", "Inherits and executes the policies defined at the parent higher-level scope (e.g. global or product level)", "Restarts the gateway", "Disables caching"], correctAnswer: 1 },
          { id: "q5", question: "What is the 'Developer Portal' in Azure API Management?", options: ["An IDE for writing C# code", "An automatically generated, customizable self-service web portal for API consumers to read documentation, test APIs interactively, and obtain subscription keys", "A billing dashboard only", "A private chat room"], correctAnswer: 1 },
          { id: "q6", question: "What is a 'Product' in Azure API Management?", options: ["A physical hardware box", "A logical packaging of one or more APIs with defined usage quotas, terms of use, and subscription approval requirements", "A database server", "An npm library"], correctAnswer: 1 },
          { id: "q7", question: "What is the difference between '<rate-limit>' and '<quota>' in APIM policies?", options: ["They are identical", "Rate-limit prevents sudden bursts over short intervals (e.g. 100 calls/minute), whereas Quota enforces overall long-term volume caps (e.g. 10,000 calls/month)", "Quota is for RAM only", "Rate-limit is deprecated"], correctAnswer: 1 },
          { id: "q8", question: "Which APIM tier is serverless, bills purely per API call, and scales to zero automatically?", options: ["Developer Tier", "Premium Tier", "Consumption Tier", "Basic Tier"], correctAnswer: 2 },
          { id: "q9", question: "How can APIM transform a legacy SOAP XML backend service response into a modern JSON response for mobile apps?", options: ["By compiling Java", "Using the `<xml-to-json>` outbound transformation policy", "By deleting XML tags manually", "Using an external Python script"], correctAnswer: 1 },
          { id: "q10", question: "What policy expression in APIM allows developers to write custom C# snippets to inspect headers or extract claims dynamically?", options: ["`@( ... )` policy expression (e.g. `@(context.Request.Headers.GetValueOrDefault(\"X-Tenant\"))`)", "eval()", "<?php ... ?>", "<csharp> ... </csharp>"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
