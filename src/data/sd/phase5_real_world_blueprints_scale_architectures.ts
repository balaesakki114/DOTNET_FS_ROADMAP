import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./sdHelpers";

export const SD_PHASE_5: Phase = {
  label: "Phase 5 — Classic Real-World System Design Blueprints & High-Scale Architectures",
  subs: [
    {
      title: "1. Blueprint: Design a Global URL Shortener & Real-Time Analytics Pipeline (TinyURL / Bitly)",
      detail: "Master the complete end-to-end blueprint for a distributed URL shortener and click analytics engine: Functional & Non-Functional Requirements (100M new URLs created/month, 100:1 read-to-write ratio = 10B redirects/month, sub-10ms redirection latency, 99.999% availability), Capacity Estimations & Math (Storage calculation: 100M * 500B * 12 * 5 years ≈ 3 Terabytes; QPS math: Write QPS ≈ 40, Read QPS ≈ 4,000, Peak Read QPS ≈ 10,000), Short Key Generation Algorithms: 1. MD5/SHA-256 Hashing with Base62 Encoding (`[a-zA-Z0-9]` = 62^7 ≈ 3.5 Trillion unique 7-character URLs; Collision resolution challenges), 2. Distributed Unique Counter / Range Token Server (ZooKeeper/etcd dispensing 1M ID ranges to worker nodes), HTTP Redirection Trade-offs: HTTP 301 Permanent Redirect (Browser caches redirect -> zero origin load, but cannot track click analytics) vs HTTP 302 Temporary Redirect (Browser always hits shortener server -> accurate real-time click analytics at higher server load), In-Memory Caching (Redis LRU caching top 20% hot URLs), and Real-Time Click Analytics Pipeline (Asynchronous event publishing to Apache Kafka, stream processing with Apache Flink, aggregation storage in ClickHouse column-oriented database).",
      tags: ["URL Shortener", "TinyURL", "Base62", "System Design Blueprint", "Capacity Estimation", "Redis LRU", "ClickHouse", "Analytics"],
      key: ["Capacity Math: 10B Reads/Month & Storage Sizing", "Base62 Encoding vs Token Range Servers", "HTTP 301 vs 302 Redirection & Analytics Trade-offs", "Real-Time Click Stream Aggregation (Kafka + ClickHouse)"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Architecting a High-Throughput URL Shortener Serving 15,000 QPS with Sub-5ms Latency",
          "Designing an enterprise URL shortening and marketing analytics platform: 1) To guarantee zero hash collisions without expensive DB uniqueness checks, a ZooKeeper Key Generation Service assigns non-overlapping integer ranges (e.g. Server 1 gets IDs 1,000,000 to 1,999,999) to worker nodes, which convert IDs to 7-character strings using Base62 encoding (`http://tiny.link/9aZ4e1`). 2) High-throughput read redirection routes requests through a Redis LRU cluster holding the top 20% hot links, resolving 85% of traffic in 1.2ms without touching the Primary SQL database. 3) For every redirect, the server returns an HTTP 302 and asynchronously emits a click event (IP, User-Agent, Referrer, Timestamp) to Apache Kafka, where Apache Flink aggregates real-time geographical analytics into ClickHouse.",
          "Analogy: Base62 encoding is like converting long decimal numbers into a super-compact alphabet using 62 characters (0-9, a-z, A-Z). Just like Roman numerals or license plate letters, using 62 possible characters per slot allows a short 7-character string to represent over 3.5 Trillion unique web addresses.",
          "// Base62 Encoding Algorithm in C#:\n" +
          "public static class Base62Encoder\n" +
          "{\n" +
          "    private const string Alphabet = \"0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ\";\n\n" +
          "    public static string Encode(long id)\n" +
          "    {\n" +
          "        if (id == 0) return Alphabet[0].ToString();\n" +
          "        var sb = new StringBuilder();\n" +
          "        while (id > 0)\n" +
          "        {\n" +
          "            sb.Insert(0, Alphabet[(int)(id % 62)]);\n" +
          "            id /= 62;\n" +
          "        }\n" +
          "        return sb.ToString().PadLeft(7, '0'); // e.g. '000ab9Z'\n" +
          "    }\n" +
          "}",
          "Pro tip: In system design interviews, always explain the critical trade-off between HTTP 301 and 302! Use HTTP 301 if your priority is minimizing server load and bandwidth (browsers cache the destination URL). Use HTTP 302 if tracking real-time click metrics (clicks, country, referrer, bot detection) is a business requirement!"),
        DC("System Design Primer — Design TinyURL Step-by-Step", "https://github.com/donnemartin/system-design-primer#design-a-url-shortener", "GitHub"),
        YT("System Design Interview: Design TinyURL / Bitly — Gaurav Sen", "https://www.youtube.com/watch?v=fMZMm_0ZhK4", "Gaurav Sen"),
        YT("Design a URL Shortener & Capacity Estimation — ByteByteGo", "https://www.youtube.com/watch?v=JQDHz72OA3c", "ByteByteGo")
      ],
      prac: [
        EX("Design and Code a High-Performance URL Shortener Microservice with Redis & PostgreSQL", "https://github.com/donnemartin/system-design-primer#design-a-url-shortener", "GitHub", "Architecture Lab"),
        CH("Implement Base62 Encoding and Token Range Generator in .NET", "https://learn.microsoft.com/en-us/dotnet/csharp/", "Microsoft Learn", "Coding Lab")
      ],
      cert: [
        CF("Grokking the System Design Interview Certification", "https://www.educative.io/", "Educative.io", "Certification"),
        CO("System Design Masterclass by Alex Xu (ByteByteGo)", "https://bytebytego.com/", "ByteByteGo", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Blueprint — Design a Global URL Shortener",
          subtitle: "Capacity Math, Base62 Encoding, HTTP 301/302, and Analytics",
          content: "Designing a URL Shortener (TinyURL) is the quintessential system design interview problem that touches capacity estimation, encoding, caching, and streaming analytics.\n\n1. Scope & Estimation:\n- Write QPS: 100M URLs/month ≈ 40 writes/sec (Peak: 100 writes/sec).\n- Read QPS: 10B Redirects/month ≈ 4,000 reads/sec (Peak: 10,000 reads/sec).\n- Storage: 100M URLs * 500 bytes * 12 months * 5 years ≈ 3 TB.\n- Cache: 20% of daily read traffic (Pareto 80/20 rule) ≈ 0.2 * (4,000 * 86,400) * 500 bytes ≈ 35 GB RAM in Redis.\n\n2. Key Generation Service (KGS):\n- Base62 characters: `[0-9, a-z, A-Z]` (62 unique characters).\n- 7-character string: `62^7 = 3,521,614,606,208` (3.52 Trillion URLs), more than enough for centuries.\n- Implementation: A Range-Based Token Server in ZooKeeper dispenses sequential integer ranges (e.g. Node 1 gets 1-1M; Node 2 gets 1M-2M). Nodes convert numbers to Base62 strings locally. Zero collisions and zero database lock contention!\n\n3. Redirection Flow:\n- Client GET `http://tiny.url/xyz123` -> Load Balancer -> Web Server.\n- Check Redis cache. If hit, return HTTP 302 with `Location: https://longurl.com/destination`.\n- If cache miss, query Database (Index on `short_key`), populate Redis with TTL, and return HTTP 302.\n- Asynchronously emit ClickEvent to Kafka -> Flink -> ClickHouse for analytics.",
          codeSnippet: "// Data Schema for URL Shortener (PostgreSQL):\nCREATE TABLE url_mappings (\n    id BIGSERIAL PRIMARY KEY,\n    short_key VARCHAR(7) UNIQUE NOT NULL,\n    original_url TEXT NOT NULL,\n    user_id UUID NULL,\n    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),\n    expires_at TIMESTAMP WITH TIME ZONE NULL\n);\nCREATE UNIQUE INDEX idx_url_short_key ON url_mappings(short_key);",
          keyTakeaways: [
            "A 7-character Base62 string provides 3.5 Trillion unique combinations (`62^7`).",
            "Use Range-Based Token Servers in ZooKeeper to eliminate hash collision overhead.",
            "Use HTTP 302 to capture accurate click analytics on every redirection hop.",
            "Cache the top 20% hot URLs in Redis to serve 80%+ of redirects with sub-2ms latency."
          ],
          proTip: "Apply the 80/20 Pareto rule when sizing cache memory in system design interviews: 20% of your URLs generate 80% of your total read traffic. Caching only that top 20% keeps in-memory RAM costs tiny while delivering near-instant performance."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "How many unique 7-character URLs can be represented using Base62 encoding (`[0-9, a-z, A-Z]`)?", options: ["62,000", "10 Million", "Approximately 3.52 Trillion (`62^7`)", "Unlimited"], correctAnswer: 2 },
          { id: "q2", question: "What is the primary difference between using HTTP 301 vs HTTP 302 status codes in a URL shortener?", options: ["HTTP 301 is an error; HTTP 302 is success", "HTTP 301 is a permanent redirect cached by the browser (saving server traffic but losing click analytics); HTTP 302 is a temporary redirect where browsers always re-query the server (enabling accurate click tracking)", "HTTP 301 only works on mobile", "HTTP 302 requires SSL certificates"], correctAnswer: 1 },
          { id: "q3", question: "Why is a Range-Based Token Server (using ZooKeeper/etcd) superior to simple MD5 hashing for generating short URL keys?", options: ["MD5 hashing is illegal", "MD5 hashes require expensive collision detection and retry loops in the database; range token servers guarantee 100% collision-free unique integer IDs without database lookups", "MD5 hashes are only 4 characters long", "Range token servers consume zero electricity"], correctAnswer: 1 },
          { id: "q4", question: "According to the Pareto Principle (80/20 Rule), how much cache memory is needed if a system receives 300 million daily URL read requests (each request record is 500 bytes)?", options: ["1 MB", "Approximately 30 Gigabytes of RAM (20% of 300M * 500B)", "100 Terabytes", "500 Kilobytes"], correctAnswer: 1 },
          { id: "q5", question: "Which database type is best suited for storing real-time, aggregated click analytics (clicks per country, device, referrer per hour)?", options: ["Column-oriented analytical database (e.g. ClickHouse / Apache Pinot)", "Document store (MongoDB)", "Flat text file on desktop", "Redis simple string key-value"], correctAnswer: 0 },
          { id: "q6", question: "Why should click analytics logging be performed asynchronously via Kafka rather than synchronously during the URL redirection request?", options: ["Because Kafka is free", "To keep the user's redirection latency sub-5ms without blocking on database analytics writes or risking analytics pipeline failures breaking the redirect", "Because web servers cannot write to databases", "Because synchronous HTTP redirects are not supported"], correctAnswer: 1 },
          { id: "q7", question: "What cache eviction policy is ideal for a URL shortener's Redis cluster?", options: ["FIFO (First In First Out)", "LRU (Least Recently Used)", "Random Eviction", "No eviction (Crash when full)"], correctAnswer: 1 },
          { id: "q8", question: "If a system creates 100 million new URLs per month and each record consumes 500 bytes, how much storage is required over 5 years?", options: ["300 Megabytes", "Approximately 3 Terabytes (100M * 500B * 12 * 5)", "500 Gigabytes", "10 Petabytes"], correctAnswer: 1 },
          { id: "q9", question: "How does a URL Shortener handle custom short aliases requested by users (e.g. `tiny.url/blackfriday2026`)?", options: ["By ignoring the custom alias", "By checking if the custom string already exists in the database index; if available, stores it; otherwise prompts the user with an HTTP 409 Conflict", "By rebooting the server", "By overwriting existing links"], correctAnswer: 1 },
          { id: "q10", question: "What is the primary benefit of using a CDN in front of static marketing landing pages linked by a URL shortener?", options: ["It compiles the JavaScript code", "It serves cached static assets from edge points of presence close to users, dramatically reducing origin bandwidth and latency", "It prevents users from clicking links", "It deletes old URLs automatically"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Blueprint: Design a Real-Time Scalable Chat & Presence Platform (WhatsApp / Discord / Slack)",
      detail: "Master the architecture for real-time messaging, group chat fan-out, and active presence at scale: Functional Requirements (1-on-1 direct messaging, Group channels up to 100,000 members, Online/Offline presence indicators, Message delivery receipts: Sent/Delivered/Read, Media attachments, Push notifications for offline users), Capacity Math (500M Daily Active Users [DAU], 50B messages/day = ~600,000 msgs/sec peak throughput, 100 bytes/msg = 5TB storage/day), Connection Architecture: Stateful WebSocket / TCP Gateway Servers (Maintaining 10M concurrent persistent TCP sockets per cluster, Connection Registry in Redis mapping `userId -> gateway_server_ip`), Message Storage Engine: Apache Cassandra / ScyllaDB (LSM-tree wide-column storage partitioned by `conversation_id` and clustered by sequential `message_id` timestamp for sub-millisecond chat history range queries), Presence Service: Heartbeat ping over WebSocket every 30s + Redis TTL keys with Pub/Sub status broadcast, Group Chat Fan-Out Architecture (Small group push vs Large channel pull/lazy fetch to avoid Fan-Out storms), and Offline Notifications (APNs / FCM push notification worker queues via RabbitMQ/Kafka).",
      tags: ["Chat System", "WhatsApp", "Discord", "Slack", "WebSockets", "Cassandra", "Presence Service", "Fan-Out", "FCM"],
      key: ["WebSocket Gateway & Redis Connection Registry", "Cassandra Data Modeling for Chat History", "Active Presence Heartbeats & Status Broadcasting", "Group Chat Fan-Out Optimization for 100k Members"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Architecting a Discord-Scale Real-Time Chat Engine for 500 Million Users",
          "Designing the real-time messaging infrastructure for 500M users with millions of concurrent voice/chat channels: 1) Client mobile and desktop apps maintain persistent WebSocket connections to an auto-scaling cluster of stateless WebSocket Gateways. A distributed Redis Hash maps active user socket IDs to their specific gateway IP. 2) Chat messages are persisted into a 100-node Apache Cassandra cluster partitioned by `channel_id` and sorted by 64-bit Snowflake timestamp IDs, enabling instant chronological message history pagination with zero joins. 3) For large public servers with 100,000 members, presence updates are throttled and batch-broadcasted using Redis Pub/Sub to prevent connection gateway saturation.",
          "Analogy: A real-time chat gateway is like an air traffic control radio tower. Every airplane (client) maintains an open, live radio channel (WebSocket). When flight 402 sends a message, the radio controller instantly transmits the audio directly to flight 108's open channel without the passengers needing to dial a phone number every 2 seconds.",
          "// Cassandra Chat Message Table Schema:\n" +
          "CREATE TABLE chat_messages (\n" +
          "    channel_id uuid,\n" +
          "    message_id timeuuid, -- 64-bit time-ordered unique ID\n" +
          "    sender_id uuid,\n" +
          "    content text,\n" +
          "    media_url text,\n" +
          "    created_at timestamp,\n" +
          "    PRIMARY KEY ((channel_id), message_id)\n" +
          ") WITH CLUSTERING ORDER BY (message_id DESC); -- Instant fetch of recent messages!\n\n" +
          "-- Fetch Last 50 Messages in a Channel in 0.8ms:\n" +
          "SELECT * FROM chat_messages \n" +
          "WHERE channel_id = 7a8f9c12-45e6-789a-bcde-f0123456789a \n" +
          "LIMIT 50;",
          "Pro tip: For presence status (Online/Away/Offline), never broadcast every individual user's state change to all 100,000 members of a large group in real time! That creates an `O(N^2)` Fan-Out explosion. Instead, fetch presence lazily ONLY for friends on the user's active viewport screen!"),
        DC("Discord Engineering — How Discord Scaled to Billions of Messages", "https://discord.com/blog/how-discord-stores-billions-of-messages", "Discord Blog"),
        YT("System Design Interview: Design WhatsApp / Messenger — ByteByteGo", "https://www.youtube.com/watch?v=vvhC64hQZMk", "ByteByteGo"),
        YT("Design a Real-Time Chat System — Gaurav Sen", "https://www.youtube.com/watch?v=zKPNUMkwOJE", "Gaurav Sen")
      ],
      prac: [
        EX("Build a Real-Time Full-Duplex Chat App with WebSockets & Redis Pub/Sub", "https://learn.microsoft.com/en-us/aspnet/core/signalr/introduction", "Microsoft Learn", "SignalR Lab"),
        CH("Model High-Throughput Chat Message History in Apache Cassandra / ScyllaDB", "https://cassandra.apache.org/doc/latest/cassandra/data_modeling/", "Cassandra Docs", "Data Modeling Lab")
      ],
      cert: [
        CF("Real-Time Cloud Systems & WebSocket Architect", "https://www.udemy.com/", "Udemy", "Specialization"),
        CO("System Design Masterclass: Messaging & Real-Time Protocols", "https://bytebytego.com/", "ByteByteGo", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Blueprint — Design a Real-Time Chat & Presence System",
          subtitle: "WebSocket Gateways, Cassandra History, Presence, and Fan-Out",
          content: "Designing a high-concurrency real-time messaging application like WhatsApp, Slack, or Discord requires stateful connection management and write-optimized data stores.\n\n1. Network & Protocol Layer:\n- HTTP/REST is inefficient for real-time messaging due to connection overhead.\n- WebSockets provide a persistent, full-duplex, low-latency bidirectional TCP channel for sending and receiving messages instantly.\n- WebSocket Gateway Servers manage open client sockets. A Redis Registry stores `userId -> gateway_ip` mappings.\n\n2. Message Routing Flow (1-on-1 Direct Message):\n- User A sends message to Gateway Server 1 via WebSocket.\n- Gateway 1 writes message to Cassandra database and publishes event to Kafka.\n- Message Router queries Redis for User B's active Gateway IP (e.g. Gateway Server 4).\n- If User B is online, Message Router pushes message to Gateway 4 -> User B receives instantly.\n- If User B is offline, an asynchronous worker routes a Push Notification via Apple APNs / Google FCM.\n\n3. Storage Architecture (Cassandra / ScyllaDB):\n- Chat history is heavily write-intensive and queried sequentially by channel.\n- Cassandra's LSM-tree architecture delivers sub-millisecond write throughput.\n- Composite Primary Key `((channel_id), message_id)` partitions all messages of a chat onto the same node, sorted chronologically on disk.",
          codeSnippet: "// Presence Heartbeat Protocol:\n// 1. Client sends a lightweight ping every 30s over WebSocket.\n// 2. Server updates Redis key: SET presence:user_123 'online' EX 60\n// 3. If client loses network or battery dies, the key expires in 60s -> User is marked OFFLINE automatically!",
          keyTakeaways: [
            "Use persistent WebSockets for bidirectional real-time messaging and Redis for connection routing.",
            "Model chat history in Cassandra with `((channel_id), message_id DESC)` for fast pagination.",
            "Use TTL-based Redis keys for presence heartbeats to detect disconnected users gracefully.",
            "Mitigate group chat fan-out storms by throttling presence broadcasts in large channels."
          ],
          proTip: "Use Twitter Snowflake IDs (64-bit integer containing 41-bit timestamp, 10-bit worker ID, and 12-bit sequence) for `message_id`. Snowflake IDs sort chronologically across distributed nodes without requiring a central relational database auto-increment counter."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Why are WebSockets preferred over HTTP Long Polling for real-time bidirectional chat applications?", options: ["WebSockets are simpler to write in HTML", "WebSockets establish a persistent, full-duplex TCP connection with tiny 2-byte frame overhead, eliminating the latency and HTTP header bloat of opening new requests for every message", "WebSockets eliminate the need for servers", "WebSockets only work with JSON"], correctAnswer: 1 },
          { id: "q2", question: "In a distributed chat system with multiple WebSocket Gateway servers, how does the system know which gateway server holds the active connection for User B?", options: ["By broadcasting the message to every server on the internet", "By querying a centralized in-memory session registry (e.g. Redis) that maintains a key-value mapping of `userId -> gateway_server_ip`", "By asking the client's browser", "By restarting all gateways"], correctAnswer: 1 },
          { id: "q3", question: "Why is Apache Cassandra / ScyllaDB the industry standard for storing chat message history instead of traditional relational SQL?", options: ["Cassandra supports drag-and-drop UI", "Cassandra's LSM-Tree storage engine provides massive sequential write throughput and fast range scans on partitioned conversation logs `((channel_id), message_id)` without relational lock contention", "Cassandra is written in JavaScript", "Cassandra stores data only in RAM"], correctAnswer: 1 },
          { id: "q4", question: "How is an active 'User Presence' (Online/Away/Offline) system implemented reliably using Redis?", options: ["By calling the user on the phone", "The client sends a periodic heartbeat ping over WebSocket every 30s, refreshing a Redis key with a 60s TTL (`SET presence:user_id 'online' EX 60`); if the client crashes or disconnects, the key automatically expires to 'offline'", "By scanning the user's webcam", "By running an infinite SQL query"], correctAnswer: 1 },
          { id: "q5", question: "What is the 'Fan-Out Storm' problem in large group chat channels (e.g. 100,000 members)?", options: ["The server fans get physically loud", "When one user sends a message or status update in a 100k channel, pushing that single event to 100k active WebSockets simultaneously produces 100,000 network writes, overwhelming gateway servers", "A storm cuts the power line", "A database disk fills up with images"], correctAnswer: 1 },
          { id: "q6", question: "How does a chat system handle message delivery when the recipient user is currently offline?", options: ["The message is deleted permanently", "The message is persisted in the database, and an asynchronous worker dispatches a Push Notification via Apple APNs / Google Firebase Cloud Messaging (FCM)", "The sender's phone is blocked", "The server waits in an infinite loop"], correctAnswer: 1 },
          { id: "q7", question: "What is a 64-bit 'Snowflake ID' and why is it used as the Primary Key for chat messages?", options: ["An encrypted password format", "A time-ordered 64-bit unique integer composed of timestamp, machine/node ID, and sequence counter that sorts chronologically across distributed nodes without centralized coordination", "A snowflake icon in Unicode", "A random GUID string"], correctAnswer: 1 },
          { id: "q8", question: "What are the three message delivery status indicators in modern chat apps (WhatsApp style)?", options: ["Draft, Pending, Closed", "Sent (reached server), Delivered (reached recipient device), and Read (opened by recipient)", "Blue, Green, Yellow", "Encoded, Compressed, Decrypted"], correctAnswer: 1 },
          { id: "q9", question: "Why are media files (images, audio, videos) sent in chat NOT stored directly in the chat database?", options: ["Databases cannot store files", "Storing large binary BLOBs in databases degrades indexing, I/O performance, and memory caching; media is uploaded to Object Storage (S3/Blob) and only the CDN URL is saved in the chat message record", "Media files are too expensive", "Images are illegal in NoSQL"], correctAnswer: 1 },
          { id: "q10", question: "How does end-to-end encryption (E2EE) like the Signal Protocol operate in secure chat applications?", options: ["The server decrypts messages and reads them before forwarding", "Messages are encrypted on the sender's device using the recipient's public key and can ONLY be decrypted on the recipient's physical device with their private key; the server acts only as an opaque transport pipe", "The ISP encrypts the Wi-Fi router", "Encryption is disabled during the day"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. Blueprint: Design a High-Throughput Social Media Feed & Recommendation Pipeline (Twitter / Instagram)",
      detail: "Master the architecture for high-concurrency social media feeds and news timeline generation: Functional Requirements (Post text/images/video, Follow users, Generate personalized chronological or algorithmic home timeline of followed users' posts, High read-to-write ratio: 300M DAU, 500M tweets/day, 300B timeline views/day), Feed Generation Strategies Deep Dive: 1. Fan-Out on Write (Push Model: When user posts, write post ID to every follower's Redis timeline cache; Fast `O(1)` read latency, but catastrophic write latency for celebrity accounts with 50M followers), 2. Fan-Out on Read (Pull Model: When user opens timeline, query all followed users and merge sort recent posts; Fast writes, but slow `O(N)` heavy reads on timeline load), 3. Hybrid Fan-Out Architecture (Push model for standard users with < 10k followers; Pull model for celebrity/influencer accounts, merging the two streams in-memory on read), Media Upload Pipeline (Direct-to-S3 pre-signed URLs, asynchronous video transcoding workers, CDN caching), and Real-Time Distributed Counters (Sharded counters for high-concurrency Likes/Retweets).",
      tags: ["Social Media Feed", "Twitter", "Instagram", "News Feed", "Fan-Out on Write", "Fan-Out on Read", "Hybrid Fan-Out", "Sharded Counters"],
      key: ["Fan-Out on Write (Push) vs Fan-Out on Read (Pull)", "Hybrid Fan-Out for Celebrity Hotspot Mitigation", "Pre-Signed S3 Uploads & Media Transcoding Pipeline", "Sharded Distributed Counters for Viral Posts"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Architecting Twitter/X Hybrid Fan-Out Feed Engine for 300 Million Daily Users",
          "Designing the News Feed timeline generation pipeline for 300 million active users: 1) For 99% of normal users (who have < 5,000 followers), the system uses Fan-Out on Write (Push Model): When a user tweets, background Celery/Kafka workers inject the `tweet_id` into all followers' Redis Sorted Sets (`ZADD timeline:user_id timestamp tweet_id`). Reading the home feed takes < 2ms via `ZREVRANGEBYSCORE`. 2) For celebrities with 80 million followers (e.g. Elon Musk, Cristiano Ronaldo), Fan-Out on Write would require 80 million database writes per tweet and collapse the queue. The system uses a Hybrid Model: Celebrity tweets are NOT pushed to followers; instead, when a user opens their timeline, their client fetches their Redis feed and merges the recent tweets from celebrities they follow on-the-fly in 3ms.",
          "Analogy: Fan-Out on Write is like a daily newspaper delivery: the delivery boy throws a copy onto every subscriber's driveway at 5:00 AM so the reader just picks it up instantly at 7:00 AM. But if the President writes a tweet to 80 million people, printing 80 million individual newspapers is impossible—instead, the reader simply turns on the TV to watch the speech live (Fan-Out on Read).",
          "// Redis Timeline Data Structure with Sorted Sets (ZSET):\n" +
          "// 1. Ingest Tweet into Follower's In-Memory Timeline (Push Fan-out):\n" +
          "// ZADD timeline:{follower_id} {timestamp_score} {tweet_id}\n" +
          "// Example: ZADD timeline:user_9921 1718000500 8920192830192\n\n" +
          "// 2. Fetch Top 20 Most Recent Tweets for User's Feed in 1ms:\n" +
          "// ZREVRANGE timeline:user_9921 0 19 WITHSCORES\n\n" +
          "// 3. Sharded Distributed Counter for Viral Likes in C# / Redis:\n" +
          "public async Task IncrementViralLikeAsync(long tweetId)\n" +
          "{\n" +
          "    // Distribute like increments across 10 random sub-keys to prevent Redis key hotspot\n" +
          "    int shard = Random.Shared.Next(0, 10);\n" +
          "    string counterKey = $\"likes:tweet:{tweetId}:shard:{shard}\";\n" +
          "    await _redis.StringIncrementAsync(counterKey);\n" +
          "}",
          "Pro tip: Always use Distributed Sharded Counters for viral items! If 10 million users click 'Like' on a Super Bowl post in 60 seconds, sending 10M `INCR` commands to a single Redis key will saturate that single Redis CPU core. Sharding the counter into `post:101:shard:0` through `post:101:shard:9` spreads the load across multiple cores and slots."),
        DC("Twitter Engineering Blog — Timelines at Scale", "https://blog.x.com/engineering/en_us/topics/infrastructure/2013/timelines-at-scale", "Twitter / X Engineering"),
        YT("System Design: Design Twitter / Instagram Feed — ByteByteGo", "https://www.youtube.com/watch?v=KmAyPUv9gOY", "ByteByteGo"),
        YT("How News Feed Generation Works — Gaurav Sen", "https://www.youtube.com/watch?v=S2y9_NeYrqM", "Gaurav Sen")
      ],
      prac: [
        EX("Implement a Timeline Feed using Redis Sorted Sets and C# / Python", "https://redis.io/docs/data-types/sorted-sets/", "Redis Docs", "Hands-on Lab"),
        CH("Design a Chunked Direct-to-S3 Video Upload & Async Transcoding Pipeline", "https://aws.amazon.com/blogs/compute/uploading-to-amazon-s3-directly-from-a-web-application/", "AWS Architecture", "Media Lab")
      ],
      cert: [
        CF("Large-Scale Data Architecture & Feed Systems Engineer", "https://www.coursera.org/", "Coursera", "Specialization"),
        CO("System Design Masterclass: High-Scale Feeds and Social Networks", "https://bytebytego.com/", "ByteByteGo", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Blueprint — Design a Social Media Feed Engine",
          subtitle: "Fan-Out on Write vs Read, Hybrid Architecture, and Sharded Counters",
          content: "Designing a high-throughput social news feed (like Twitter, Instagram, or TikTok) requires balancing heavy read traffic (reading timelines) with bursty write traffic (publishing posts).\n\n1. Fan-Out on Write (Push Model):\n- When User A posts a tweet, a background worker queries User A's followers list and inserts the `tweet_id` into every follower's pre-computed Redis timeline cache.\n- Pros: Reading the home feed is instantaneous (`O(1)` from Redis).\n- Cons: The 'Celebrity Problem'. If a celebrity with 80 million followers posts, the system must perform 80,000,000 cache writes, overloading queues and lagging delivery for minutes.\n\n2. Fan-Out on Read (Pull Model):\n- When a user opens their timeline, the server queries all users they follow, fetches their latest posts from the database, and merges/sorts them by timestamp in memory.\n- Pros: Publishing a tweet is instant (`O(1)` single write).\n- Cons: Reading the timeline is very slow and computationally expensive (`O(N)` queries across thousands of followed users).\n\n3. The Hybrid Model (Production Standard):\n- Standard Users (< 10k followers): Use Fan-Out on Write (Push). Posts are pre-computed into followers' Redis caches.\n- Celebrities / VIPs (> 10k followers): Use Fan-Out on Read (Pull). Celebrity posts are NOT pushed to followers.\n- On Feed Load: The server fetches the user's pre-computed Redis timeline and merges the recent posts from the few celebrities they follow on-the-fly in < 3ms!",
          codeSnippet: "// Hybrid Feed Merge Algorithm:\n// 1. Fetch user's pre-computed Redis timeline (Push feed of standard friends): [Post1, Post4, Post7]\n// 2. Fetch recent posts from celebrities user follows (Pull feed): [CelebPost9]\n// 3. In-memory K-way merge sort by timestamp:\n// Final Feed: [CelebPost9, Post7, Post4, Post1] -> Return to user in 2.5ms!",
          keyTakeaways: [
            "Fan-Out on Write provides sub-millisecond timeline reads by pre-computing feeds in Redis Sorted Sets.",
            "The Hybrid Fan-Out model solves the celebrity hotspot problem by pulling celebrity tweets on read.",
            "Sharded Counters prevent Redis CPU core saturation on viral posts with millions of concurrent likes."
          ],
          proTip: "Use Pre-Signed S3 URLs for photo and video uploads! Clients upload media directly to cloud storage (AWS S3 or Azure Blob) from the browser/mobile app, bypassing your application API servers and saving massive bandwidth."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary operational problem with 'Fan-Out on Write' (Push Model) in a social media feed system?", options: ["It does not support images", "When a celebrity with 50 million followers publishes a post, the system must execute 50,000,000 cache write operations, creating huge queue lag and system overload ('Celebrity Problem')", "It requires SQL databases only", "It deletes old posts automatically"], correctAnswer: 1 },
          { id: "q2", question: "How does the 'Hybrid Fan-Out' model solve the Celebrity Problem in Twitter / Instagram architecture?", options: ["By banning celebrities from posting", "By using Fan-Out on Write (Push) for normal users with small follower counts, and Fan-Out on Read (Pull) for high-follower celebrity accounts, merging the two streams in memory when a user loads their feed", "By making users pay for feeds", "By caching everything on the client device"], correctAnswer: 1 },
          { id: "q3", question: "Which Redis data structure is ideal for storing a user's pre-computed chronological timeline of post IDs?", options: ["Redis Strings", "Redis Sorted Sets (ZSET), using the post timestamp as the score for instant pagination", "Redis Bitmap", "Redis HyperLogLog"], correctAnswer: 1 },
          { id: "q4", question: "What is a 'Sharded Distributed Counter' and why is it used for viral posts with 5 million likes?", options: ["A counter that counts in hexadecimal", "A technique that splits a single counter across multiple sub-keys (e.g. `likes:post_1:shard_0` to `likes:post_1:shard_9`) to distribute write concurrency across multiple CPU cores and prevent key hotspots", "A counter for deleting database shards", "A security encryption key"], correctAnswer: 1 },
          { id: "q5", question: "Why should media uploads (images and 4K videos) use 'Pre-Signed URLs' directly to Object Storage (S3/Azure Blob)?", options: ["Because web servers cannot receive files", "To offload heavy binary file bandwidth and TCP uploads directly to cloud storage, preventing application API servers from exhausting network sockets and CPU", "Because pre-signed URLs are free", "Because it converts videos to text"], correctAnswer: 1 },
          { id: "q6", question: "What is 'Fan-Out on Read' (Pull Model)?", options: ["Reading files from tape drive", "A feed strategy where a user's timeline is generated only when they open the app by querying all accounts they follow and merging recent posts dynamically in memory", "Reading posts out loud", "A database indexing method"], correctAnswer: 1 },
          { id: "q7", question: "In an algorithmic feed (like TikTok or Instagram Discover), what replaces simple timestamp sorting?", options: ["Random number generator", "A Machine Learning recommendation pipeline that scores candidate posts based on user affinity, engagement probabilities (likes, watch time, shares), and recency", "Alphabetical sorting by author name", "Sort by post length"], correctAnswer: 1 },
          { id: "q8", question: "How are video files processed for adaptive streaming across different mobile network speeds (HLS / DASH)?", options: ["By saving the original raw video file", "An asynchronous worker pipeline transcodes the uploaded video into multiple resolutions (1080p, 720p, 480p, 360p) and chunks them into 2-6 second `.ts` segments with an `.m3u8` manifest file", "By compressing videos with ZIP", "By streaming over UDP without encoding"], correctAnswer: 1 },
          { id: "q9", question: "What cache eviction strategy is used for timeline storage to avoid keeping inactive users' feeds in expensive RAM?", options: ["Keep all users in RAM forever", "Evict timelines of users who have not logged in for 7 days; generate their timeline on-demand upon their next login", "Delete all posts at midnight", "Clear cache every 5 minutes"], correctAnswer: 1 },
          { id: "q10", question: "What is the purpose of 'Reciprocal Rank Fusion' (RRF) or Multi-Stage Ranking in modern feed algorithms?", options: ["To delete duplicate database rows", "To combine and rank candidate posts generated from multiple diverse sources (friends graph, trending topics, AI vector embeddings) into a single cohesive, personalized user feed", "To encrypt user feeds", "To balance load balancer traffic"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. Blueprint: Design a Distributed Rate Limiter & Global 64-Bit Unique ID Generator (Twitter Snowflake)",
      detail: "Master the design of mission-critical distributed infrastructure primitives: 1. Distributed 64-Bit Unique ID Generator (Twitter Snowflake Architecture): Bit allocation (1 sign bit + 41 timestamp bits [69 years lifespan with custom epoch] + 10 machine/datacenter ID bits [1,024 worker nodes] + 12 sequence counter bits [4,096 IDs per millisecond per node = 4.096M IDs/sec/node]), Handling Clock Drift (NTP backwards synchronization mitigation via sleep-wait or backup machine IDs), Comparison: UUIDv4 (128-bit, non-sequential, breaks B+ Tree index locality) vs Database Auto-Increment (Single-node bottleneck and SPOF) vs Ticket Server (Flickr model) vs Snowflake, 2. Distributed Rate Limiter at Scale: Multi-datacenter Token Bucket synchronization, Redis + Lua scripts, Local in-memory caching with asynchronous batch sync to reduce Redis QPS, and 3. Distributed Mutual Exclusion: Distributed Locks with Redis (Redlock algorithm across N independent master nodes, fencing tokens to prevent split-brain zombies).",
      tags: ["Twitter Snowflake", "Unique ID Generator", "Distributed Rate Limiter", "Redlock", "Clock Drift", "UUID vs Snowflake", "Distributed Locks"],
      key: ["Twitter Snowflake 64-Bit Structure & Math", "Clock Drift Detection & NTP Mitigation", "UUIDv4 vs Snowflake B+ Tree Index Locality", "Distributed Locks: Redlock & Fencing Tokens"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Generating 10 Million Unique 64-Bit IDs/sec and Resilient Distributed Locks at Stripe Scale",
          "Designing foundational distributed primitives for high-concurrency payment processing: 1) Every transaction requires a globally unique, strictly time-sortable 64-bit ID. UUIDv4 (128-bit random strings) fragments PostgreSQL B+ Tree indexes and doubles index size. Implementing a Twitter Snowflake generator in C#: 41 bits for timestamp + 10 bits for worker node + 12 bits for sequence counter allows each node to generate 4,096 unique IDs per millisecond (4.096M IDs/sec) with zero network coordination. 2) For mutual exclusion across distributed microservices, the team implements the Redlock algorithm with Martin Kleppmann fencing tokens, ensuring distributed locks are immune to GC pauses and network split-brain.",
          "Analogy: A Snowflake ID generator is like a passport stamp: it contains the date and time (41-bit timestamp), the specific border customs station ID (10-bit worker ID), and the stamp counter number for that minute (12-bit sequence). Even if 1,000 stations stamp passports at the exact same second, every single stamp is globally unique and sorted in chronological order without needing to phone headquarters.",
          "// Twitter Snowflake 64-Bit ID Generator Implementation in C#:\n" +
          "public class SnowflakeIdGenerator\n" +
          "{\n" +
          "    private const long CustomEpoch = 1704067200000L; // 2024-01-01 00:00:00 UTC\n" +
          "    private const int WorkerIdBits = 10;             // 1024 unique workers\n" +
          "    private const int SequenceBits = 12;             // 4096 IDs per ms per worker\n" +
          "    private const long MaxSequence = (1L << SequenceBits) - 1; // 4095\n\n" +
          "    private readonly long _workerId;\n" +
          "    private long _lastTimestamp = -1L;\n" +
          "    private long _sequence = 0L;\n" +
          "    private readonly object _lock = new();\n\n" +
          "    public SnowflakeIdGenerator(long workerId)\n" +
          "    {\n" +
          "        _workerId = workerId & ((1L << WorkerIdBits) - 1);\n" +
          "    }\n\n" +
          "    public long NextId()\n" +
          "    {\n" +
          "        lock (_lock)\n" +
          "        {\n" +
          "            long timestamp = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();\n" +
          "            if (timestamp < _lastTimestamp) // Clock Drift Detected!\n" +
          "                throw new InvalidOperationException(\"Clock moved backwards. Refusing to generate ID.\");\n\n" +
          "            if (timestamp == _lastTimestamp)\n" +
          "            {\n" +
          "                _sequence = (_sequence + 1) & MaxSequence;\n" +
          "                if (_sequence == 0) // Sequence exhausted for this millisecond -> Wait for next ms\n" +
          "                    while ((timestamp = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()) <= _lastTimestamp) { }\n" +
          "            }\n" +
          "            else { _sequence = 0L; }\n\n" +
          "            _lastTimestamp = timestamp;\n" +
          "            return ((timestamp - CustomEpoch) << (WorkerIdBits + SequenceBits))\n" +
          "                 | (_workerId << SequenceBits)\n" +
          "                 | _sequence;\n" +
          "        }\n" +
          "    }\n" +
          "}",
          "Pro tip: Never use random UUIDv4 as primary keys in high-write SQL databases! Because UUIDv4 is completely random, inserting new rows forces random page lookups and expensive B+ Tree page splits across disk. Snowflake 64-bit IDs are monotonically increasing with time, meaning inserts always append cleanly to the right-most leaf page of the B+ Tree index!"),
        DC("Twitter Engineering — Announcing Snowflake Unique ID Service", "https://blog.x.com/engineering/en_us/a/2010/announcing-snowflake", "Twitter / X Blog"),
        YT("System Design: Design a Unique ID Generator (Snowflake) — ByteByteGo", "https://www.youtube.com/watch?v=gocwQv1C1ns", "ByteByteGo"),
        YT("Distributed Locks with Redis and Redlock — Hussein Nasser", "https://www.youtube.com/watch?v=J3nN9p0aTvg", "Hussein Nasser")
      ],
      prac: [
        EX("Implement and Benchmark a High-Concurrency Snowflake ID Generator in C#", "https://github.com/donnemartin/system-design-primer#design-a-unique-id-generator", "GitHub", "Coding Lab"),
        CH("Build a Distributed Lock Manager with Redis, Redlock and Fencing Tokens", "https://redis.io/docs/manual/patterns/distributed-locks/", "Redis Docs", "Locking Challenge")
      ],
      cert: [
        CF("Distributed Systems Primitives & Concurrency Engineer", "https://www.coursera.org/", "Coursera", "Specialization"),
        CO("Advanced System Design: Infrastructure Primitives by ByteByteGo", "https://bytebytego.com/", "ByteByteGo", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Blueprint — Unique ID Generation & Distributed Locks",
          subtitle: "Snowflake 64-Bit Structure, Clock Drift, and Redlock Architecture",
          content: "Distributed systems require globally unique, high-throughput identifiers and coordination mechanisms without single-point-of-failure bottlenecks.\n\n1. Unique ID Generation Options:\n- UUIDv4 (128-bit): Universally unique and distributed, but 128-bit strings consume double storage and are non-sequential, destroying B+ Tree database index page locality.\n- DB Auto-Increment: Simple, but single database server is an IOPS bottleneck and Single Point of Failure (SPOF).\n- Twitter Snowflake (64-bit Integer): 64-bit integer, sortable by time, highly compact, generated locally on worker nodes with zero network round-trips.\n\n2. Twitter Snowflake 64-Bit Structure:\n- 1 Bit: Sign bit (always 0, ensures positive integer).\n- 41 Bits: Milliseconds since custom epoch (e.g. Jan 1, 2024). `2^41 / (1000 * 60 * 60 * 24 * 365) ≈ 69.7 years`.\n- 10 Bits: Worker / Machine ID (`2^10 = 1,024` distinct worker nodes across datacenters).\n- 12 Bits: Sequence number (`2^12 = 4,096` unique IDs generated per millisecond per worker node).\n- Max Throughput: `1,024 nodes * 4,096 IDs/ms = 4,194,304 IDs/second` globally!\n\n3. Handling Clock Drift:\nNTP (Network Time Protocol) can occasionally adjust system clocks backwards. If `currentTimestamp < lastTimestamp`, the Snowflake generator must refuse to issue IDs and either wait until the clock catches up or throw an exception to prevent duplicate ID generation.",
          codeSnippet: "// Snowflake Bit Layout Representation:\n// | 1 bit | 41 bits (Timestamp) | 10 bits (Worker ID) | 12 bits (Sequence) |\n// 0 - 00010110010110101101010101010101010101011 - 0000000101 - 000000000001\n// Fits perfectly into standard 64-bit `long` / `BIGINT` in C# and SQL databases!",
          keyTakeaways: [
            "Twitter Snowflake packs 41-bit time, 10-bit machine ID, and 12-bit sequence into a 64-bit integer.",
            "Monotonically increasing 64-bit IDs preserve database B+ Tree index write locality.",
            "Detect and mitigate NTP clock drift to prevent duplicate ID collisions.",
            "Use Fencing Tokens with distributed locks (Redlock) to prevent race conditions during GC pauses."
          ],
          proTip: "Use 'Fencing Tokens' (monotonically increasing version numbers returned by the distributed lock server). When a worker writes to the database, the database rejects any write carrying a fencing token older than the latest committed token, preventing split-brain zombies!"
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the 64-bit layout breakdown in the Twitter Snowflake ID generation architecture?", options: ["16-bit IP, 16-bit Port, 32-bit Hash", "1-bit sign, 41-bit millisecond timestamp, 10-bit worker/machine ID, and 12-bit sequence counter", "64 bits of pure random cryptographic noise", "32-bit date, 32-bit user ID"], correctAnswer: 1 },
          { id: "q2", question: "Why are 64-bit Snowflake IDs superior to 128-bit random UUIDv4 as Primary Keys in relational databases (like MySQL InnoDB / Postgres)?", options: ["UUIDs cannot be converted to text", "Snowflake IDs are 64-bit integers (50% smaller) and monotonically increasing with time, appending cleanly to B+ Tree index leaf pages without causing expensive random disk I/O and B+ Tree page splits", "Snowflake IDs are encrypted with AES", "UUIDs are deprecated in cloud systems"], correctAnswer: 1 },
          { id: "q3", question: "How many unique IDs can a single Snowflake worker node generate per millisecond using its 12-bit sequence counter?", options: ["100", "1,024", "4,096 IDs per millisecond (`2^12`)", "Unlimited"], correctAnswer: 2 },
          { id: "q4", question: "What should a Snowflake ID generator do if it detects that the system clock has moved backwards (NTP Clock Drift)?", options: ["Generate IDs with negative timestamps", "Refuse to generate IDs and wait until the system clock catches up to `lastTimestamp` (or switch to a backup worker ID) to prevent issuing duplicate IDs", "Reboot the server immediately", "Delete previous database records"], correctAnswer: 1 },
          { id: "q5", question: "How long can a 41-bit timestamp last before exhausting its millisecond range from a custom epoch?", options: ["1 year", "10 years", "Approximately 69.7 years (`2^41 / (1000 * 60 * 60 * 24 * 365)`)", "1,000 years"], correctAnswer: 2 },
          { id: "q6", question: "What is a 'Fencing Token' in distributed locking (e.g. Redlock)?", options: ["A token used to purchase server hardware", "A monotonically increasing integer number returned with a distributed lock that storage engines check to reject delayed/zombie writes from clients whose locks have expired", "A security password", "A network firewall rule"], correctAnswer: 1 },
          { id: "q7", question: "What is the 'Ticket Server' (Flickr Model) for unique ID generation and what is its main flaw?", options: ["A ticketing system for movie theaters", "Using a central SQL database with `REPLACE INTO` auto-incrementing IDs; its main flaw is that the central database becomes a single point of failure (SPOF) and scaling bottleneck", "A ticketing system in Jira", "An encryption algorithm"], correctAnswer: 1 },
          { id: "q8", question: "How many distinct worker nodes can be addressed in a Snowflake cluster using 10 bits?", options: ["256", "512", "1,024 worker nodes (`2^10`)", "65,536"], correctAnswer: 2 },
          { id: "q9", question: "Why must distributed locks in Redis (Redlock) always have an explicit TTL / lease expiration time?", options: ["To delete Redis memory", "To prevent a deadlocked system if the client holding the lock crashes, loses network, or suffers a long Garbage Collection pause before releasing the lock", "To save electricity", "Because Redis requires hourly restarts"], correctAnswer: 1 },
          { id: "q10", question: "How does a local in-memory token bucket rate limiter coordinate with a centralized Redis rate limiter to minimize Redis QPS under extreme traffic?", options: ["By disabling rate limiting", "By acquiring token batches from Redis (e.g. 500 tokens at a time) and dispensing them locally in RAM, reducing network calls to Redis by 500x", "By rebooting Redis", "By using plain text files"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
