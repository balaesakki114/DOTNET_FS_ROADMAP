import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./sdHelpers";

export const SD_PHASE_2: Phase = {
  label: "Phase 2 — High-Performance Data Architecture, Caching & NoSQL Scaling",
  subs: [
    {
      title: "1. Caching Architectures: Patterns (Cache-Aside, Write-Through, Write-Behind), Eviction & Redis",
      detail: "Master high-throughput in-memory data caching architectures: Caching Patterns (Cache-Aside / Lazy Loading, Read-Through, Write-Through, Write-Behind / Write-Back asynchronous batch persistence, Refresh-Ahead), Cache Eviction Algorithms (LRU - Least Recently Used, LFU - Least Frequently Used, FIFO, Random Eviction, TTL expiration), Cache Anomalies & Mitigations (Cache Stampede / Thundering Herd mitigation using distributed mutex locks or probabilistic early expiration [XFetch], Cache Penetration mitigation with Bloom Filters or empty value caching, Cache Breakdown with single-flight mutexes, Cache Avalanche with jittered random TTLs), In-Memory Engines: Redis vs Memcached (Multi-threaded simple key-value vs Single-threaded event-loop with rich data structures: Hashes, Sets, Sorted Sets, HyperLogLog, Geospatial, Streams), and High Availability: Redis Sentinel (Automatic master failover) vs Redis Cluster (16,384 hash slots distributed partitioning).",
      tags: ["Caching", "Redis", "Cache-Aside", "Write-Through", "Write-Behind", "LRU", "Cache Stampede", "Bloom Filter", "Redis Cluster"],
      key: ["Cache-Aside vs Write-Through vs Write-Behind", "Cache Stampede & Cache Penetration Mitigations", "Eviction Policies: LRU vs LFU vs TTL", "Redis Architecture, Sentinel & 16,384 Hash Slots"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Eliminating Database Overload for 50M QPS with Multi-Tier Redis & Bloom Filters",
          "Operating an e-commerce flash sale with 50 million requests per second: Directly querying PostgreSQL for product inventory collapses database connection pools in seconds. Implementing the Cache-Aside pattern in Redis with random TTL jitter (300s ± 30s) prevents Cache Avalanche. To prevent malicious attackers from causing Cache Penetration by querying millions of non-existent product IDs, a Redis-backed Bloom Filter intercepts requests at the application edge, dropping 100% of fake queries before hitting the database. During heavy updates, Write-Behind queues order updates into Redis Streams, asynchronously flushing batched writes to Postgres with sub-millisecond user response times.",
          "Analogy: Cache-Aside is like a chef checking the prep counter for chopped onions before slicing a fresh one from the basement pantry. Write-Through is like updating your whiteboard and filing cabinet simultaneously. Write-Behind is jotting notes on a sticky pad during a busy rush and filing them into the heavy cabinet at the end of the evening.",
          "// Cache-Aside Pattern with Mutex Lock to Prevent Cache Stampede:\n" +
          "public async Task<ProductDto> GetProductAsync(string productId)\n" +
          "{\n" +
          "    string cacheKey = $\"product:{productId}\";\n" +
          "    var cached = await _redis.StringGetAsync(cacheKey);\n" +
          "    if (cached.HasValue)\n" +
          "        return JsonSerializer.Deserialize<ProductDto>(cached!);\n\n" +
          "    // Acquire distributed lock to ensure only ONE worker queries DB on cache miss\n" +
          "    string lockKey = $\"lock:product:{productId}\";\n" +
          "    bool acquired = await _redis.LockTakeAsync(lockKey, Environment.MachineName, TimeSpan.FromSeconds(5));\n" +
          "    if (acquired)\n" +
          "    {\n" +
          "        try {\n" +
          "            var product = await _dbContext.Products.FindAsync(productId);\n" +
          "            // Add random jitter to TTL to prevent simultaneous cache avalanche\n" +
          "            var ttl = TimeSpan.FromMinutes(10) + TimeSpan.FromSeconds(Random.Shared.Next(0, 60));\n" +
          "            await _redis.StringSetAsync(cacheKey, JsonSerializer.Serialize(product), ttl);\n" +
          "            return product;\n" +
          "        } finally {\n" +
          "            await _redis.LockReleaseAsync(lockKey, Environment.MachineName);\n" +
          "        }\n" +
          "    }\n" +
          "    await Task.Delay(50); // Wait briefly and retry cache\n" +
          "    return await GetProductAsync(productId);\n" +
          "}",
          "Pro tip: Always add random time jitter (e.g. `baseTTL + Random(0, 60)`) to your cache expirations! If thousands of keys are created at midnight with an exact 24-hour TTL, they will all expire simultaneously the next night, triggering a catastrophic Cache Avalanche on your database."),
        DC("Redis Official Documentation & Architecture Guide", "https://redis.io/docs/", "Redis.io"),
        YT("System Design: Caching Strategies & Cache Stampede — ByteByteGo", "https://www.youtube.com/watch?v=d_E_q1T-p-8", "ByteByteGo"),
        YT("Redis Internal Architecture & Data Structures — Hussein Nasser", "https://www.youtube.com/watch?v=5UyluN_t4cE", "Hussein Nasser")
      ],
      prac: [
        EX("Implement Cache-Aside with Distributed Mutex Locks in Redis", "https://redis.io/docs/manual/patterns/distributed-locks/", "Redis.io", "Lab"),
        CH("Build a High-Capacity Bloom Filter to Prevent Cache Penetration", "https://redis.io/docs/data-types/probabilistic/bloom-filter/", "Redis Docs", "Probabilistic Challenge")
      ],
      cert: [
        CF("Redis Certified Professional Developer", "https://university.redis.com/", "Redis University", "Official Cert"),
        CO("Distributed In-Memory Systems & Caching Masterclass", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Distributed Caching Architectures & Redis",
          subtitle: "Caching Patterns, Cache Stampede, Bloom Filters, and Redis Cluster",
          content: "Caching is the primary architectural technique for scaling read-heavy distributed systems by placing frequently accessed data in ultra-fast volatile memory (RAM).\n\nCore Caching Patterns:\n1. Cache-Aside (Lazy Loading): The application checks the cache. On miss, it reads from the DB, writes to the cache, and returns. Most versatile, but initial reads have higher latency.\n2. Read-Through: The cache sits in-line between application and DB. The application only queries the cache; the cache provider automatically fetches from the DB on misses.\n3. Write-Through: Data is written synchronously to the cache and the database in one transaction. Strong consistency, but increases write latency.\n4. Write-Behind (Write-Back): Data is written immediately to the cache, which acknowledges the client instantly, and writes to the DB asynchronously in batches. Highest write throughput, risk of data loss if cache node crashes before flush.\n\nClassic Cache Failure Modes:\n- Cache Stampede (Thundering Herd): High-concurrency item expires; thousands of threads concurrently query DB. Fix: Distributed Mutex Locks or Probabilistic Early Expiration (XFetch).\n- Cache Penetration: Queries for non-existent keys bypass cache and hammer DB. Fix: Bloom Filters or caching null values (`key: null, TTL=60s`).\n- Cache Avalanche: Massive number of keys expire at the exact same moment. Fix: Add random TTL jitter.",
          codeSnippet: "// Redis Cluster Hash Slot Calculation:\n// Total Hash Slots = 16,384 (0 to 16383)\n// Slot = CRC16(key) % 16384\n// Example: 3 Master Nodes\n// Node A holds slots 0 - 5460\n// Node B holds slots 5461 - 10922\n// Node C holds slots 10923 - 16383\n// Using Hash Tags: '{user123}:profile' and '{user123}:orders' hash to the same node!",
          keyTakeaways: [
            "Use Cache-Aside for read-heavy workloads and Write-Behind for extreme write throughput.",
            "Always use random TTL jitter to prevent Cache Avalanche and Bloom Filters to prevent Cache Penetration.",
            "Redis Cluster partitions keys across 16,384 hash slots with automatic master-replica failover."
          ],
          proTip: "Use Redis Hash Tags (`{userId}:profile`, `{userId}:settings`) to force related multi-key commands for a user into the exact same Redis Cluster hash slot for atomic multi-key transactions."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What happens in the 'Write-Behind' (Write-Back) caching pattern?", options: ["Data is written directly to the database only", "Data is written to the cache first and acknowledged immediately, while an asynchronous background worker flushes writes to the database in batches", "Data is written to the backup tape drive", "Data is written to the cache only on read misses"], correctAnswer: 1 },
          { id: "q2", question: "What is a 'Cache Stampede' (Thundering Herd problem)?", options: ["When a server runs out of disk space", "When a hot cached key expires and thousands of concurrent client requests simultaneously hit the database to recompute the value", "When all cache servers lose power", "When a user deletes their profile"], correctAnswer: 1 },
          { id: "q3", question: "How does a 'Bloom Filter' prevent 'Cache Penetration'?", options: ["By encrypting passwords with AES-256", "By acting as a space-efficient probabilistic data structure that quickly checks whether a requested key definitely does not exist, dropping invalid queries before they reach the database", "By compressing images", "By running SQL queries in parallel"], correctAnswer: 1 },
          { id: "q4", question: "What is 'Cache Avalanche' and how is it prevented?", options: ["When cache nodes overheat; prevented by liquid cooling", "When a large number of cached keys expire at the exact same second, overwhelming the database; prevented by adding random jitter to key TTLs", "When data is corrupted; prevented by CRC checks", "When users clear their browser history"], correctAnswer: 1 },
          { id: "q5", question: "How many total hash slots are used in a Redis Cluster to partition keys across master nodes?", options: ["256", "1,024", "16,384", "65,536"], correctAnswer: 2 },
          { id: "q6", question: "Which cache eviction algorithm removes the item that has not been accessed for the longest period of time?", options: ["LFU (Least Frequently Used)", "LRU (Least Recently Used)", "FIFO (First In First Out)", "Random"], correctAnswer: 1 },
          { id: "q7", question: "What is the primary operational difference between Redis and Memcached?", options: ["Redis is multi-threaded; Memcached is single-threaded", "Redis is single-threaded event-loop with rich data structures (Hashes, Sorted Sets, Streams) and persistence; Memcached is multi-threaded simple key-value memory store", "Memcached supports clustering natively, Redis does not", "Redis only works on Windows"], correctAnswer: 1 },
          { id: "q8", question: "What is the purpose of 'Redis Sentinel'?", options: ["To compile C++ code", "To provide high availability for standalone Redis by monitoring master nodes and performing automated failover to replicas when a master crashes", "To encrypt network cables", "To generate SSL certificates"], correctAnswer: 1 },
          { id: "q9", question: "What are Redis 'Hash Tags' (e.g. `{user_101}:orders`) used for in Redis Cluster?", options: ["To categorize hashtags in social media", "To force keys with the same hash tag to map to the exact same hash slot on the same master node, enabling multi-key transactions", "To delete keys automatically", "To encrypt user data"], correctAnswer: 1 },
          { id: "q10", question: "What is 'Cache Penetration'?", options: ["When hackers gain root access to the cache server", "When clients repeatedly request non-existent keys (e.g. negative IDs), causing all requests to miss the cache and hit the database directly", "When the cache is 100% full", "When a network cable is unplugged"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Relational Databases (RDBMS): ACID Transactions, Isolation Levels, B+ Trees & Read Replicas",
      detail: "Master relational database architecture and query performance: ACID Guarantees (Atomicity via Write-Ahead Logging [WAL], Consistency through schema constraints, Isolation via Concurrency Control, Durability via disk fsync), ANSI SQL Transaction Isolation Levels (Read Uncommitted [Dirty Reads], Read Committed [Non-repeatable reads], Repeatable Read [Phantom Reads], Serializable [Strict serial execution]), Concurrency Control: Two-Phase Locking (2PL - Shared vs Exclusive locks, Deadlocks) vs Multi-Version Concurrency Control (MVCC - Snapshots, row versioning, non-blocking reads in PostgreSQL/MySQL InnoDB), Indexing Deep Dive: B-Tree vs B+ Tree internals (Node branching factor, leaf node linked lists for range scans, sequential disk I/O), Clustered vs Non-Clustered / Secondary indexes, Composite index column ordering (Leftmost prefix rule), Covering Indexes, Query Execution Plans (`EXPLAIN ANALYZE`), and Scaling Reads: Read Replicas with asynchronous replication lag considerations.",
      tags: ["RDBMS", "SQL", "ACID", "Isolation Levels", "MVCC", "B+ Tree", "Indexing", "Read Replicas", "PostgreSQL", "MySQL"],
      key: ["ACID Internals & Write-Ahead Logging (WAL)", "4 ANSI Isolation Levels & MVCC Concurrency", "B+ Tree Index Internals & Covering Indexes", "Read Replicas & Replication Lag Mitigation"],
      diff: "hard",
      level: "Intermediate",
      res: [
        AI("Real-World: Tuning Postgres for 100,000 QPS with MVCC, Composite B+ Tree Indexes & Read Replicas",
          "Scaling an enterprise banking and ledger platform handling millions of daily transactions: Financial transfers require ACID isolation to prevent double-spending. Using PostgreSQL's MVCC with `Repeatable Read` isolation eliminates dirty reads and phantom updates without taking blocking table locks on concurrent readers. By analyzing slow query execution plans with `EXPLAIN (ANALYZE, BUFFERS)`, adding a composite covering B+ Tree index `CREATE INDEX idx_user_orders ON orders(user_id, status, created_at) INCLUDE (total_amount)` converts 2.5-second full table scans into 0.8ms Index-Only Scans. Read-heavy analytical dashboard traffic is routed to 5 asynchronous Read Replicas, preserving primary database IOPS.",
          "Analogy: A B+ Tree index is like the indexed thumb tabs on the edge of a 3,000-page dictionary plus a detailed index in the back. Instead of reading all 3,000 pages from front to back to find a word (Full Table Scan), you jump through 3 tab levels in 3 milliseconds to find the exact page and paragraph.",
          "// SQL Query Optimization & Covering Index:\n" +
          "-- Slow Query: Table Scan without covering index\n" +
          "SELECT user_id, status, total_amount, created_at \n" +
          "FROM orders \n" +
          "WHERE user_id = 49201 AND status = 'COMPLETED'\n" +
          "ORDER BY created_at DESC LIMIT 20;\n\n" +
          "-- 1. Create Optimal Covering B+ Tree Index (Leftmost Prefix Rule + INCLUDE):\n" +
          "CREATE INDEX idx_orders_user_status_covering \n" +
          "ON orders(user_id, status, created_at DESC) \n" +
          "INCLUDE (total_amount);\n\n" +
          "-- 2. Result in EXPLAIN ANALYZE:\n" +
          "-- Index Only Scan using idx_orders_user_status_covering (cost=0.42..8.45 rows=20 width=32)\n" +
          "-- Execution Time: 0.284 ms (Zero Heap Page Lookups!)",
          "Pro tip: In composite indexes `(A, B, C)`, column order matters! The database can only utilize the index for queries filtering on `(A)`, `(A, B)`, or `(A, B, C)` (Leftmost Prefix Rule). A query filtering only on `(B, C)` cannot use the index effectively!"),
        DC("PostgreSQL Architecture & Indexing Guide", "https://www.postgresql.org/docs/current/indexes.html", "PostgreSQL"),
        YT("Database Transactions, Isolation Levels & ACID — Hussein Nasser", "https://www.youtube.com/watch?v=pomx4VJbgDU", "Hussein Nasser"),
        YT("B-Trees and B+ Trees Explained — Gaurav Sen", "https://www.youtube.com/watch?v=aZjYr87r1b8", "Gaurav Sen")
      ],
      prac: [
        EX("Analyze and Optimize SQL Queries using EXPLAIN ANALYZE", "https://use-the-index-luke.com/", "Use The Index Luke", "Interactive Tutorial"),
        CH("Configure PostgreSQL Multi-Node Read Replication & Connection Pooling (PgBouncer)", "https://www.pgbouncer.org/", "PgBouncer Docs", "Lab")
      ],
      cert: [
        CF("PostgreSQL Certified Administrator / Developer", "https://www.postgresql.org/", "PostgreSQL Community", "Certification"),
        CO("Database Internals & High-Performance SQL", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Relational Database Internals & Indexing",
          subtitle: "ACID Guarantees, Isolation Levels, MVCC, and B+ Trees",
          content: "Relational Database Management Systems (RDBMS) provide strong consistency guarantees for structured data via relational models and ACID properties.\n\nACID Internals:\n- Atomicity: All operations in a transaction succeed or all rollback. Implemented via Write-Ahead Logging (WAL) and undo logs.\n- Consistency: Data satisfies all defined schema constraints (foreign keys, uniqueness, check constraints).\n- Isolation: Concurrent transactions do not interfere with each other. Implemented via 2PL (Pessimistic Locking) or MVCC.\n- Durability: Committed transactions persist even across sudden power failure. Implemented via WAL write and disk flush.\n\nANSI SQL Isolation Levels & Concurrency Anomalies:\n1. Read Uncommitted: Allows Dirty Reads (reading uncommitted changes from another transaction).\n2. Read Committed: Prevents Dirty Reads; permits Non-Repeatable Reads (data row changes if re-read during same transaction).\n3. Repeatable Read: Prevents Dirty and Non-Repeatable Reads; permits Phantom Reads in standard SQL (new rows inserted by concurrent transactions).\n4. Serializable: Highest isolation. Transactions execute as if run serially one after another. Prevents all anomalies at the cost of high lock contention or transaction aborts.\n\nB+ Tree Index Architecture:\nUnlike standard B-Trees where data is stored in all nodes, B+ Trees store data pointers exclusively in the leaf nodes. All leaf nodes are linked together in a doubly linked list, providing high cache efficiency for range queries (`WHERE age BETWEEN 20 AND 30`) and sequential disk scans.",
          codeSnippet: "// ACID Isolation Level vs Concurrency Anomaly Matrix:\n// Isolation Level   | Dirty Read | Non-Repeatable Read | Phantom Read\n// Read Uncommitted  | YES        | YES                 | YES\n// Read Committed    | NO         | YES                 | YES\n// Repeatable Read   | NO         | NO                  | YES (except in MVCC Postgres)\n// Serializable      | NO         | NO                  | NO",
          keyTakeaways: [
            "MVCC allows readers to not block writers, and writers to not block readers, by keeping row version snapshots.",
            "B+ Trees store records only at leaf nodes, enabling fast sequential range scans via leaf node pointers.",
            "Covering indexes satisfy the entire SQL query directly from the index tree without fetching heap data blocks."
          ],
          proTip: "Use Connection Poolers like PgBouncer or HikariCP! PostgreSQL forks a separate OS process per database connection (~10MB RAM each); pooling keeps database CPU focused on query execution rather than thread context switching."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary structural difference between a standard B-Tree and a B+ Tree index?", options: ["B+ Trees only store integers", "In a B+ Tree, data records/pointers are stored exclusively in the leaf nodes, and all leaf nodes are connected via a linked list for fast range scans", "B-Trees are stored in RAM, B+ Trees on SSD", "B+ Trees do not require rebalancing"], correctAnswer: 1 },
          { id: "q2", question: "What is 'Multi-Version Concurrency Control' (MVCC)?", options: ["A tool for managing git branches in SQL", "A concurrency control technique where each write creates a new version of the row, allowing readers to read older consistent snapshots without locking writers", "A database backup utility", "A multi-server clustering protocol"], correctAnswer: 1 },
          { id: "q3", question: "Which isolation anomaly allows a transaction to read uncommitted changes made by another concurrently running transaction?", options: ["Non-repeatable Read", "Dirty Read", "Phantom Read", "Write Skew"], correctAnswer: 1 },
          { id: "q4", question: "What is a 'Covering Index' in relational databases?", options: ["An index that covers the entire hard drive", "An index that contains all the columns requested by a SQL query (both in `WHERE` and `SELECT`), allowing the engine to return results purely from the index without reading the table data pages", "An encrypted index", "An index for full-text search"], correctAnswer: 1 },
          { id: "q5", question: "What is 'Write-Ahead Logging' (WAL) used for in database engines?", options: ["To generate user access reports", "To ensure Atomicity and Durability by appending transaction changes to an append-only log on disk before modifying the actual data tables in memory", "To log website errors", "To speed up network routing"], correctAnswer: 1 },
          { id: "q6", question: "According to the 'Leftmost Prefix Rule', if an index is created on `(A, B, C)`, which query can use the index efficiently?", options: ["WHERE B = 5 AND C = 10", "WHERE A = 1 AND B = 5", "WHERE C = 10", "WHERE B = 5"], correctAnswer: 1 },
          { id: "q7", question: "What is 'Replication Lag' in a database cluster with asynchronous Read Replicas?", options: ["The time taken to compile SQL queries", "The delay between a write being committed on the Primary database and that change being replicated and visible on the Read Replica", "Network latency between browser and server", "The time to restart a replica"], correctAnswer: 1 },
          { id: "q8", question: "How does an application prevent reading stale data immediately after a user updates their profile when using Read Replicas with replication lag?", options: ["By disabling all database caching", "By implementing 'Read-Your-Own-Writes' consistency (routing the user's reads to the Primary master for 5-10 seconds after a write before falling back to replicas)", "By rebooting the replica server", "By making users wait 1 minute before viewing their page"], correctAnswer: 1 },
          { id: "q9", question: "What is a 'Clustered Index' in SQL (e.g. MySQL InnoDB)?", options: ["An index distributed across a cluster of 10 servers", "The index that defines the physical on-disk sorting order of the actual table rows (typically the Primary Key)", "An index on foreign keys only", "A temporary in-memory index"], correctAnswer: 1 },
          { id: "q10", question: "What is a 'Phantom Read' anomaly?", options: ["When a database crashes unexpectedly", "When a transaction queries a range of rows, and a concurrent transaction inserts/deletes rows in that range, causing the first transaction to see new 'phantom' rows when re-executing the query", "When data is corrupted on disk", "When a query returns null"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "3. NoSQL Paradigms, Polyglot Persistence & Distributed Document/Key-Value/Wide-Column Stores",
      detail: "Master the NoSQL spectrum and polyglot persistence architectures: The 4 Primary NoSQL Categories: 1. Key-Value Stores (Redis, AWS DynamoDB - ultra-fast O(1) point lookups, single partition key routing), 2. Document Stores (MongoDB, Couchbase - flexible semi-structured JSON/BSON documents, secondary indexes, nested aggregates), 3. Wide-Column / Column-Family Stores (Apache Cassandra, ScyllaDB, Google Bigtable - LSM-tree storage engine, distributed ring architecture, massive write throughput for IoT and time-series), 4. Graph Databases (Neo4j, AWS Neptune - Index-free adjacency, nodes/edges/properties for social graphs, fraud detection, Cypher query language), When to use SQL vs NoSQL, and Polyglot Persistence (Combining specialized database engines within a single enterprise architecture: Postgres for financial ledger + Redis for session cache + Cassandra for audit telemetry logs + Elasticsearch for search).",
      tags: ["NoSQL", "MongoDB", "DynamoDB", "Cassandra", "Wide-Column", "Graph DB", "Neo4j", "Polyglot Persistence"],
      key: ["The 4 NoSQL Database Categories", "Key-Value (DynamoDB) vs Document (MongoDB)", "Wide-Column (Cassandra) vs Graph (Neo4j)", "Polyglot Persistence Architectural Design"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Polyglot Architecture for an Uber-Scale Logistics Platform",
          "Designing the data architecture for a global ride-sharing and delivery application: A single database engine cannot satisfy conflicting requirements. Implementing Polyglot Persistence: 1) PostgreSQL handles transactional user billing and driver payment accounts (ACID compliance), 2) Apache Cassandra ingests 500,000 driver GPS coordinates per second across an LSM-tree cluster (massive write throughput), 3) Redis stores active driver live locations using Geospatial indexes (`GEOADD`, `GEORADIUS`) for sub-millisecond proximity matching, 4) Neo4j maps road topologies and transit relationships for graph pathfinding, and 5) Elasticsearch powers search and address autocomplete.",
          "Analogy: Polyglot persistence is like an Olympic decathlon team. You don't ask your 300lb shotput champion to run the 100m sprint or high jump. You use the specialized athlete (SQL for transactions, Cassandra for massive writes, Redis for in-memory caching, Neo4j for graphs) for the exact task they were engineered to win.",
          "// Polyglot Architecture Service Routing Matrix:\n" +
          "// 1. User Billing & Accounts  -> PostgreSQL (Relational, Strict ACID, Foreign Keys)\n" +
          "// 2. Driver Live GPS Telemetry -> Cassandra / ScyllaDB (Wide-Column, 500k writes/sec, LSM-Tree)\n" +
          "// 3. Proximity Matching Cache -> Redis Geo (In-Memory, GEORADIUS by lat/long)\n" +
          "// 4. Social Friends & Fraud   -> Neo4j (Graph DB, Cypher graph traversals)\n" +
          "// 5. Catalog Search Engine    -> Elasticsearch (Inverted Indexes, Fuzzy Search)\n\n" +
          "// Cassandra CQL Data Definition for Time-Series Telemetry:\n" +
          "CREATE TABLE driver_locations (\n" +
          "    driver_id uuid,\n" +
          "    recorded_at timestamp,\n" +
          "    latitude double,\n" +
          "    longitude double,\n" +
          "    speed float,\n" +
          "    PRIMARY KEY ((driver_id), recorded_at)\n" +
          ") WITH CLUSTERING ORDER BY (recorded_at DESC);",
          "Pro tip: In Apache Cassandra and DynamoDB, you must design your table schema specifically around your application's query access patterns, NOT around normalized entity relationships. Joins do not exist in distributed NoSQL—denormalize data at write time!"),
        DC("Apache Cassandra Architecture & Wide-Column Storage", "https://cassandra.apache.org/doc/latest/", "Apache Foundation"),
        YT("SQL vs NoSQL: The Ultimate Guide — Fireship", "https://www.youtube.com/watch?v=ZS_kXvOeQ5Y", "Fireship"),
        YT("Cassandra Internal Architecture & Ring Topology — ByteByteGo", "https://www.youtube.com/watch?v=yofjG3wepkg", "ByteByteGo")
      ],
      prac: [
        EX("Model High-Throughput E-Commerce Data in MongoDB & DynamoDB", "https://learn.mongodb.com/", "MongoDB University", "Data Modeling Lab"),
        CH("Query Complex Social Relationships with Neo4j & Cypher", "https://neo4j.com/sandbox/", "Neo4j Sandbox", "Graph Challenge")
      ],
      cert: [
        CF("MongoDB Certified Developer Associate", "https://university.mongodb.com/", "MongoDB", "Certification"),
        CO("Apache Cassandra Deep Dive & Distributed Architecture", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The NoSQL Spectrum & Polyglot Persistence",
          subtitle: "Key-Value, Document, Wide-Column, Graph, and Polyglot Design",
          content: "NoSQL (Not Only SQL) databases were developed to address the scalability, high write throughput, and schema flexibility demands of web-scale distributed systems.\n\nNoSQL Database Categories:\n1. Key-Value Stores (Redis, DynamoDB): Stores data as opaque key-value pairs. Super-fast point lookups (`O(1)`), partitions data using hash of key, excellent for session management and shopping carts.\n2. Document Stores (MongoDB, Couchbase): Encapsulates data in hierarchical JSON/BSON documents. Supports dynamic schema, nested documents, and rich secondary indexes. Best for content management, product catalogs, and user profiles.\n3. Wide-Column Stores (Cassandra, ScyllaDB, Bigtable): Organizes data into rows with dynamic column families. Uses LSM-Trees for extreme write performance. No master node (peer-to-peer ring topology). Ideal for IoT telemetry, audit logging, and messaging history.\n4. Graph Databases (Neo4j, Amazon Neptune): Uses nodes (entities), edges (relationships), and properties. Employs 'Index-Free Adjacency' where every node contains direct memory pointers to adjacent nodes, enabling constant-time relationship traversals regardless of total graph size. Best for social networks, fraud rings, and recommendation engines.\n\nPolyglot Persistence:\nThe practice of utilizing different database technologies within a single distributed architecture to match the distinct storage and query characteristics of each individual bounded context.",
          codeSnippet: "// Neo4j Cypher Graph Traversal Query:\n// Find friends of friends who bought product X:\nMATCH (u:User {id: 'user_101'})-[:FRIEND]->(f:User)-[:PURCHASED]->(p:Product {name: 'Noise-Cancelling Headphones'})\nRETURN f.name, p.name LIMIT 10;",
          keyTakeaways: [
            "Choose Key-Value for simple low-latency lookups, Document for flexible nested data, and Wide-Column for high write throughput.",
            "Graph databases provide constant-time relationship traversals via index-free adjacency.",
            "Polyglot persistence matches specific storage technologies to distinct microservice requirements."
          ],
          proTip: "Avoid 'RDBMS-style thinking' when designing NoSQL schemas! Do not create separate tables and expect to join them. In NoSQL, duplicate and denormalize data freely to satisfy specific queries in a single round-trip read."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is 'Index-Free Adjacency' in Graph Databases (e.g. Neo4j)?", options: ["The database does not have any indexes", "Every node holds direct physical memory pointers to its adjacent connected nodes, allowing constant-time `O(1)` relationship traversals without expensive index lookups", "The database runs only on free open-source software", "A method for sharding graphs"], correctAnswer: 1 },
          { id: "q2", question: "Which NoSQL category is best suited for ingesting 1,000,000 time-series sensor readings per second with high write throughput and no single point of failure?", options: ["Relational SQL database with foreign keys", "Wide-Column store (e.g. Apache Cassandra / ScyllaDB)", "Graph Database (e.g. Neo4j)", "XML database"], correctAnswer: 1 },
          { id: "q3", question: "What is 'Polyglot Persistence'?", options: ["Translating database error messages into multiple languages", "The architectural practice of using multiple specialized database technologies (e.g. SQL + Redis + Cassandra + Elasticsearch) within the same application ecosystem", "Writing SQL queries in Python and C#", "Storing data in multiple cloud providers"], correctAnswer: 1 },
          { id: "q4", question: "Why do distributed NoSQL databases (like DynamoDB and Cassandra) avoid supporting relational JOIN operations?", options: ["Because developers dislike writing SQL joins", "Because joining tables scattered across hundreds of independent distributed network nodes requires massive cross-network data shuffling, destroying latency and scale", "Because NoSQL databases only have 1MB of memory", "Because joins are patented by Oracle"], correctAnswer: 1 },
          { id: "q5", question: "In MongoDB and Document stores, what is the trade-off of 'Embedding' related data inside a single document vs 'Referencing' it with an ID?", options: ["Embedding is illegal in NoSQL", "Embedding provides fast single-query atomic reads without joins, but can lead to data duplication and document size limits (16MB in MongoDB)", "Referencing is always faster than embedding", "There is no difference"], correctAnswer: 1 },
          { id: "q6", question: "How does Apache Cassandra achieve high availability without a master node?", options: ["By using a peer-to-peer distributed ring topology where all nodes are equal and communicate cluster health via a Gossip Protocol", "By storing all data in a single master VM", "By rebooting nodes every 10 minutes", "By running on Windows Server only"], correctAnswer: 0 },
          { id: "q7", question: "What is a 'Primary Key' composed of in Apache Cassandra and DynamoDB?", options: ["A simple auto-incrementing integer", "A Partition Key (which determines which cluster node holds the data) and an optional Clustering Key (which determines sorting order on disk)", "An email address only", "A random GUID without ordering"], correctAnswer: 1 },
          { id: "q8", question: "Which database would you choose to detect complex circular money-laundering rings and social influencer networks?", options: ["Redis Key-Value store", "Graph Database (e.g. Neo4j / AWS Neptune)", "Flat CSV files", "Memcached"], correctAnswer: 1 },
          { id: "q9", question: "What does 'Denormalization' mean in NoSQL schema design?", options: ["Deleting corrupted data", "Intentionally duplicating data across multiple collections/tables to enable fast, single-operation read queries without runtime joins", "Encrypting database tables", "Converting SQL to JSON"], correctAnswer: 1 },
          { id: "q10", question: "What is the primary architectural purpose of Elasticsearch / OpenSearch in a polyglot system?", options: ["Primary transactional ledger for bank accounts", "Full-text search, fuzzy matching, faceted filtering, and log analytics powered by Inverted Indexes", "In-memory session caching", "Graph pathfinding"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "4. Database Scaling: Vertical Partitioning, Horizontal Sharding & Consistent Hashing",
      detail: "Master database sharding and partitioning strategies for petabyte-scale data: Vertical Partitioning (Splitting database by functional domains/tables: User table vs Order table vs Billing table, or column splitting: moving large BLOBs/text columns to auxiliary tables) vs Horizontal Partitioning / Sharding (Distributing rows of a single table across multiple physical database instances/shards), Sharding Strategies: 1. Range-Based Sharding (Partitioning by ID ranges or dates: Shard 1 holds IDs 1-1M; risk of write hotspots on recent data), 2. Hash-Based Sharding (`hash(key) % N`: Uniform distribution; difficult to add nodes), 3. Directory-Based / Lookup Sharding (Central mapping service; lookup overhead and SPOF risk), 4. Consistent Hashing with Virtual Nodes (Dynamic shard rebalancing with minimal data migration), Shard Key Selection Criteria (High cardinality, uniform distribution, matching query patterns), Sharding Challenges & Mitigations: Cross-shard joins (Denormalization / Application-level joins), Distributed transactions (Saga / 2PC), Cross-shard pagination and aggregations (Scatter-Gather query pattern), and Hotspot mitigation.",
      tags: ["Sharding", "Partitioning", "Consistent Hashing", "Shard Key", "Scatter-Gather", "Database Scaling", "Distributed DB"],
      key: ["Vertical Partitioning vs Horizontal Sharding", "Sharding Strategies: Range vs Hash vs Directory", "Shard Key Selection & Hotspot Prevention", "Scatter-Gather Queries & Cross-Shard Joins"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Sharding a 50TB Multi-Tenant Database Across 64 PostgreSQL Shards",
          "Scaling a global SaaS CRM holding 50 Terabytes of relational data and 500 million customer records: A single primary database server runs out of disk IOPS and memory. Implementing Horizontal Sharding: 1) The team chooses `tenant_id` as the Shard Key because 98% of all application queries filter by tenant, ensuring all customer operations execute on a single physical shard without cross-node network hops. 2) A Consistent Hashing router directs queries to one of 64 PostgreSQL shards. 3) For global cross-tenant administrative reports, a Scatter-Gather query proxy executes parallel queries across all 64 shards and merges the sorted result streams with zero downtime.",
          "Analogy: Sharding is like running a massive international library. Instead of forcing all 10 million visitors into a single giant building with one front desk (monolith), you open 26 separate buildings, each dedicated to a letter of the alphabet (Shards). Readers looking for 'Shakespeare' walk directly to building 'S' without waiting in the crowd at 'A'.",
          "// Shard Routing Logic with Consistent Hashing in C#:\n" +
          "public class ShardRouter\n" +
          "{\n" +
          "    private readonly ConsistentHashRing<string> _ring = new(virtualNodesPerNode: 200);\n" +
          "    private readonly Dictionary<string, string> _connectionStrings;\n\n" +
          "    public ShardRouter(IEnumerable<string> shardNodeIds, Dictionary<string, string> connectionStrings)\n" +
          "    {\n" +
          "        _connectionStrings = connectionStrings;\n" +
          "        foreach (var shardId in shardNodeIds)\n" +
          "            _ring.AddNode(shardId);\n" +
          "    }\n\n" +
          "    public string GetConnectionStringForTenant(string tenantId)\n" +
          "    {\n" +
          "        // Resolves shard deterministically using Consistent Hashing on Tenant ID\n" +
          "        string targetShardId = _ring.GetNode(tenantId);\n" +
          "        return _connectionStrings[targetShardId];\n" +
          "    }\n" +
          "}",
          "Pro tip: Choose your Shard Key with extreme care! A bad shard key (e.g. `created_at` timestamp) will route 100% of current write traffic to the single shard representing 'today', creating a massive write hotspot while the other 63 shards sit idle."),
        DC("Database Sharding Concepts & Architecture — Microsoft Learn", "https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding", "Microsoft Learn"),
        YT("Database Sharding Explained — Gaurav Sen", "https://www.youtube.com/watch?v=5faMjKuB9bc", "Gaurav Sen"),
        YT("How Discord Scaled to Billions of Messages with Sharding & ScyllaDB", "https://www.youtube.com/watch?v=kYQ_8bC8vFs", "Discord Engineering")
      ],
      prac: [
        EX("Design and Simulate a Sharded Database Architecture with Citus / Vitess", "https://www.citusdata.com/", "Citus Data", "Sharding Lab"),
        CH("Implement a Scatter-Gather Query Aggregator Across Distributed Shards", "https://github.com/donnemartin/system-design-primer#database-sharding", "GitHub", "Architecture Lab")
      ],
      cert: [
        CF("Database System Architect — Distributed Scaling & Sharding", "https://www.coursera.org/", "Coursera", "Specialization"),
        CO("Distributed Database Architecture & Sharding Masterclass", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Database Partitioning & Horizontal Sharding",
          subtitle: "Vertical vs Horizontal, Sharding Algorithms, Shard Keys, and Scatter-Gather",
          content: "When a single database instance exceeds physical compute, memory, or disk storage limits, partitioning and sharding become mandatory.\n\nVertical vs Horizontal Partitioning:\n- Vertical Partitioning: Splitting tables by functional domains (e.g. moving the `payments` schema to a separate DB) or splitting wide columns into separate tables.\n- Horizontal Sharding: Splitting the rows of a single table across multiple separate database servers (shards), each holding an identical schema.\n\nSharding Strategies:\n1. Range-Based Sharding: Partitioning by natural key ranges (e.g. User IDs 1-1M -> Shard 1, 1M-2M -> Shard 2). Simple to implement, but vulnerable to uneven data distribution and hotspots.\n2. Hash-Based Sharding: Applying a hash function to the shard key (`hash(key) % N`). Produces uniform data distribution, but adding new shards requires migrating almost all records unless Consistent Hashing is used.\n3. Directory-Based Sharding: A central lookup table tracks which shard holds which partition key. Flexible, allows dynamic shard moves, but the lookup service is a performance bottleneck and potential SPOF.\n\nShard Key Selection Rules:\n- High Cardinality: Must have millions of distinct values (e.g. `user_id`, `tenant_id` instead of `country` or `gender`).\n- Uniform Distribution: Avoid keys that cluster around specific values.\n- Co-location of Queries: The shard key should be present in 90%+ of application queries to avoid cross-shard queries.",
          codeSnippet: "// Scatter-Gather Query Pattern:\n// 1. Client sends query: 'SELECT * FROM orders WHERE status = 'PENDING'' (No Shard Key specified!)\n// 2. Query Router broadcasts (scatters) the query to ALL N shards in parallel.\n// 3. Router collects, merges, and sorts (gathers) the partial result streams.\n// 4. Returns consolidated result to client (High CPU & network overhead!).",
          keyTakeaways: [
            "Sharding splits rows across multiple database servers to scale past single-node physical limits.",
            "Choose a shard key with high cardinality and even distribution to prevent hot partitions.",
            "Avoid scatter-gather queries by including the shard key in the `WHERE` clause whenever possible."
          ],
          proTip: "In multi-tenant B2B architectures, always shard by `tenant_id` (or `organization_id`). This guarantees that 100% of a tenant's queries stay localized to a single shard, completely eliminating cross-shard joins and distributed transactions!"
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is 'Horizontal Database Sharding'?", options: ["Adding more RAM to a single database server", "Distributing the rows of a single database table across multiple independent database servers (shards)", "Converting SQL tables to JSON documents", "Creating read replicas in the same datacenter"], correctAnswer: 1 },
          { id: "q2", question: "What is the primary risk of using a Timestamp or `created_at` date as your Sharding Key?", options: ["Dates take up too much disk space", "All current write traffic will hammer the single shard corresponding to 'today', creating a severe write hotspot while older shards sit idle", "Databases cannot index dates", "Timestamps cause network latency"], correctAnswer: 1 },
          { id: "q3", question: "What is a 'Scatter-Gather' query in a sharded database architecture?", options: ["A query that deletes random records", "A query executed without a shard key, requiring the router to broadcast the query to ALL shards in parallel and merge the sorted results", "A query that updates the database schema", "A backup command"], correctAnswer: 1 },
          { id: "q4", question: "Why is 'High Cardinality' a critical requirement for a good Shard Key?", options: ["It means the key is written in uppercase", "It ensures there are a massive number of distinct unique values, allowing data to be evenly distributed across dozens of shards without clustering", "It encrypts the key with SHA-256", "It reduces memory usage to zero"], correctAnswer: 1 },
          { id: "q5", question: "What is 'Vertical Partitioning'?", options: ["Splitting a database by business domains/tables or dividing wide columns into separate auxiliary tables", "Splitting rows across multiple servers", "Running the database in a cloud VM", "Rotating hard drives vertically"], correctAnswer: 0 },
          { id: "q6", question: "What is the main drawback of 'Directory-Based (Lookup) Sharding'?", options: ["It does not support string keys", "The central lookup directory service becomes a performance bottleneck and potential Single Point of Failure (SPOF)", "It requires restarting servers daily", "It only works with MySQL"], correctAnswer: 1 },
          { id: "q7", question: "Why are cross-shard JOINs avoided in high-scale distributed systems?", options: ["Because SQL syntax does not allow joins", "Because fetching and joining data across multiple physically separated database servers over the network causes massive latency, network saturation, and lock contention", "Because joins crash CPU chips", "Because foreign keys are illegal in cloud systems"], correctAnswer: 1 },
          { id: "q8", question: "How does Consistent Hashing improve database sharding when scaling the number of shard nodes?", options: ["By encrypting all database passwords", "By ensuring that adding or removing a shard node only requires remapping a small fraction (`1/N`) of data rather than rehashing the entire database", "By eliminating database backups", "By making queries execute in zero milliseconds"], correctAnswer: 1 },
          { id: "q9", question: "In a multi-tenant B2B SaaS application, what is typically the ideal Shard Key?", options: ["User's first name", "Tenant ID / Organization ID", "Created timestamp", "Country code only"], correctAnswer: 1 },
          { id: "q10", question: "What is a 'Celebrity Problem' (Hotspot) in database sharding?", options: ["When a famous person hacks the database", "When an extremely popular user (e.g. an account with 100M followers) receives so much traffic that the specific shard hosting their data becomes overwhelmed", "When database costs exceed budget", "When the database name is copyrighted"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
