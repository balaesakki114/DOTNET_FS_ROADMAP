import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP, SB, CO, CR } from "./sdHelpers";

export const SD_PHASE_1: Phase = {
  label: "Phase 1 — Distributed Foundations, Networking & Traffic Management",
  subs: [
    {
      title: "1. Scalability Foundations: Vertical vs Horizontal Scaling, Throughput & High Availability",
      detail: "Master fundamental distributed systems principles: Vertical scaling (Scale-up: CPU/RAM/IOPS physical ceilings and diminishing returns) vs Horizontal scaling (Scale-out: Distributed stateless tiers, commodity hardware, auto-scaling groups), Latency (P50, P90, P99, P99.9 tail latency distributions) vs Throughput (Requests Per Second [RPS], Queries Per Second [QPS], IOPS), High Availability (HA) calculation: The 'Nines of Availability' (99.9% [8.76 hrs downtime/yr] vs 99.999% [5.26 mins downtime/yr]), SLAs vs SLOs vs SLIs, Mean Time Between Failures (MTBF), Mean Time To Recovery (MTTR), and eliminating Single Points of Failure (SPOF) through active-passive and active-active redundancy.",
      tags: ["Scalability", "High Availability", "Latency", "Throughput", "SLA", "SLO", "SPOF", "Tail Latency", "System Design"],
      key: ["Vertical vs Horizontal Scaling Trade-offs", "P99 Tail Latency vs Throughput (QPS/RPS)", "High Availability & The Nines of Uptime", "SLAs, SLOs, SLIs & Eliminating SPOFs"],
      diff: "easy",
      level: "Basic",
      res: [
        AI("Real-World: Architecting for High Availability (99.999%) and Eliminating Single Points of Failure",
          "Designing an enterprise payment processing gateway handling 25,000 transactions per second: A single monolithic database server (Vertical Scaling) hits a hardware wall at 128 cores and 2TB RAM during flash sales, causing P99 latency to spike from 15ms to 12,000ms. By refactoring the application tier into stateless microservices behind an auto-scaling group (Horizontal Scaling) and deploying active-active redundant database clusters across three distinct availability zones with automatic health check failover, the system eliminates all Single Points of Failure (SPOF) and achieves 99.999% uptime ('five nines' = less than 5.26 minutes of unplanned downtime per year).",
          "Analogy: Vertical scaling is like trying to move an entire city by building a single gigantic 500-seat hyper-truck—if it gets a flat tire, everything halts. Horizontal scaling is deploying a fleet of 500 standard delivery vans—if two vans break down, the remaining 498 instantly absorb the traffic with zero interruption.",
          "// High Availability Calculation & SLA Formula:\n" +
          "// Uptime Percentage = (Total Operating Time - Downtime) / Total Operating Time * 100\n\n" +
          "// Annual Downtime by 'Nines':\n" +
          "// 99.0% (Two Nines):   3.65 days / year\n" +
          "// 99.9% (Three Nines): 8.76 hours / year\n" +
          "// 99.99% (Four Nines): 52.60 minutes / year\n" +
          "// 99.999% (Five Nines): 5.26 minutes / year\n\n" +
          "// Latency Percentile Definition:\n" +
          "// P50 (Median): 50% of requests are faster than this value\n" +
          "// P99: 99% of requests are faster; 1 in 100 users experiences this or worse\n" +
          "// P99.9 (Tail Latency): 1 in 1,000 users experiences this latency threshold",
          "Pro tip: Never optimize solely for average latency! In high-throughput distributed systems making 50 downstream service calls per page load, a bad P99 tail latency on one backend service will degrade the user experience for over 40% of all end users (1 - 0.99^50 = 39.5%)."),
        DC("System Design Primer — Scalability & Performance", "https://github.com/donnemartin/system-design-primer", "GitHub"),
        YT("System Design Fundamentals: Scalability & Latency — Gaurav Sen", "https://www.youtube.com/watch?v=xpDnVSmNFX0", "Gaurav Sen"),
        CR("Grokking the System Design Interview — Educative", "https://www.educative.io/courses/grokking-the-system-design-interview", "Educative.io")
      ],
      prac: [
        EX("Capacity Estimation & Back-of-the-Envelope Math Practice", "https://github.com/donnemartin/system-design-primer#capacity-estimation", "GitHub", "Math Lab"),
        CH("Architect an Active-Active Multi-Region Resilient Web Tier", "https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/multi-region", "Microsoft Learn", "Architecture Lab")
      ],
      cert: [
        CF("Grokking Modern System Design Interview for Engineers & Managers", "https://www.educative.io/", "Educative.io", "System Design"),
        CO("System Design Masterclass by ByteByteGo", "https://bytebytego.com/", "ByteByteGo", "Alex Xu")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Foundations of Scalability & Availability",
          subtitle: "Vertical vs Horizontal Scaling, P99 Tail Latency, and SLAs",
          content: "Scalability is the property of a system to handle a growing amount of work by adding resources to the system.\n\nKey Concepts:\n1. Vertical Scaling (Scale Up): Adding more power (CPU, RAM, Disk) to an existing server. Fast to implement without code changes, but bounded by physical hardware limits and introduces a Single Point of Failure (SPOF).\n2. Horizontal Scaling (Scale Out): Adding more server instances to a pool. Requires stateless application design, load balancing, and distributed data partitioning, but offers near-infinite scaling.\n3. Latency vs. Throughput: Latency is the time taken to process a single request (measured in milliseconds). Throughput is the volume of requests processed per unit time (measured in RPS/QPS).\n4. Tail Latency (P99/P99.9): The worst-case latency experienced by the top 1% or 0.1% of requests. Crucial in microservice fan-out architectures where one slow dependency stalls the root request.\n5. Availability Metrics: SLAs (Service Level Agreements - legal commitments to clients), SLOs (Service Level Objectives - internal target metrics), and SLIs (Service Level Indicators - real-time telemetry).",
          codeSnippet: "// Back-of-the-Envelope Storage & QPS Formula:\n// Daily Active Users (DAU) = 50 Million\n// Average Requests/User/Day = 20\n// Total Daily Requests = 1 Billion (10^9)\n// Average QPS = 1,000,000,000 / 86,400 ≈ 11,574 QPS\n// Peak QPS (2x - 3x Average) ≈ 25,000 - 35,000 QPS\n// Storage per request = 500 Bytes\n// Daily Storage = 1B * 500B = 500 GB / day\n// 5-Year Storage = 500 GB * 365 * 5 ≈ 912.5 Terabytes",
          keyTakeaways: [
            "Horizontal scaling with stateless application servers provides fault tolerance and elasticity.",
            "Always measure P95, P99, and P99.9 tail latencies rather than arithmetic averages.",
            "Five Nines of availability (99.999%) allows only 5.26 minutes of total downtime per year."
          ],
          proTip: "In system design interviews, always start with back-of-the-envelope calculations: estimate Daily Active Users (DAU), Read vs. Write ratio, QPS (average vs. peak), and 5-year storage capacity requirements."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the key limitation of Vertical Scaling (Scale Up)?", options: ["It requires rewriting the application as microservices", "It is constrained by physical hardware ceilings (max CPU/RAM) and introduces a Single Point of Failure (SPOF)", "It cannot work with relational databases", "It increases network latency between nodes"], correctAnswer: 1 },
          { id: "q2", question: "What does 'P99 Latency' measure?", options: ["The average response time of all requests", "The latency threshold below which 99% of all requests complete (the worst 1% experience higher latency)", "The time taken to process 99 parallel requests", "The network ping time to 99 servers"], correctAnswer: 1 },
          { id: "q3", question: "How much unplanned downtime is permitted annually by a 99.999% ('Five Nines') SLA?", options: ["8.76 hours", "52.6 minutes", "5.26 minutes", "31.5 seconds"], correctAnswer: 2 },
          { id: "q4", question: "What is the difference between an SLA, an SLO, and an SLI?", options: ["SLA is the legal contract, SLO is the internal target, SLI is the measured metric", "They are identical terms used interchangeably in cloud contracts", "SLI is the legal contract, SLA is the code metric, SLO is the server log", "SLO is the hardware spec, SLA is the database index, SLI is the API"], correctAnswer: 0 },
          { id: "q5", question: "What is a 'Single Point of Failure' (SPOF)?", options: ["A software bug that causes a 404 error", "Any single component in an architecture whose failure will cause the entire system to stop functioning", "A failed hard disk on a backup server", "A slow network switch with redundant backup"], correctAnswer: 1 },
          { id: "q6", question: "If an application receives 86.4 million requests per day, what is its average Queries Per Second (QPS)?", options: ["100 QPS", "1,000 QPS", "10,000 QPS", "86,400 QPS"], correctAnswer: 1 },
          { id: "q7", question: "Why is stateless application architecture essential for horizontal scaling?", options: ["Because stateless servers consume zero RAM", "Because any incoming request can be routed to any arbitrary server instance without losing user session state", "Because stateless servers do not require database connections", "Because it eliminates the need for an operating system"], correctAnswer: 1 },
          { id: "q8", question: "What is 'Mean Time To Recovery' (MTTR)?", options: ["The average time between hardware failures", "The average time required to diagnose, repair, and restore a failed system to full operation", "The time taken to deploy code to staging", "The time to execute a database backup"], correctAnswer: 1 },
          { id: "q9", question: "In a microservice fan-out architecture where a single web page makes 50 concurrent downstream RPC calls, why does tail latency matter?", options: ["It does not matter because requests run in parallel", "The total page response time is bounded by the slowest of the 50 calls; if P99 latency is high, a large percentage of total users will experience severe delay", "It only affects offline batch processing", "Tail latency only applies to mobile networks"], correctAnswer: 1 },
          { id: "q10", question: "What is the difference between 'Throughput' and 'Latency'?", options: ["Latency is the speed of light in fiber; Throughput is disk size", "Latency measures time per request (e.g. 50ms); Throughput measures volume of requests processed per unit of time (e.g. 10,000 RPS)", "Throughput is for SQL; Latency is for NoSQL", "They are inversely proportional mathematical constants"], correctAnswer: 1 }
        ]
      }
    },
    {
      title: "2. Networking Protocols: DNS, TCP/UDP, HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC), WebSockets & gRPC",
      detail: "Master modern communication protocols and network transport layers: DNS hierarchy (Root, TLD, Authoritative nameservers, Anycast routing, A, CNAME, ALIAS, MX records, TTL caching), OSI 7-Layer Model vs TCP/IP stack, TCP (3-way handshake SYN/SYN-ACK/ACK, flow control, congestion window, Head-of-Line [HoL] blocking at transport layer) vs UDP (Connectionless, low-latency, packet loss tolerance for gaming/streaming), Protocol Evolution: HTTP/1.1 (Keep-Alive, pipeline HoL blocking) vs HTTP/2 (Binary framing, single TCP multiplexing, header compression HPACK, server push) vs HTTP/3 (QUIC over UDP, zero round-trip 0-RTT connection resumption, solving transport HoL blocking), and Real-Time & RPC Protocols: WebSockets (Full-duplex persistent TCP connection), Server-Sent Events (SSE - unidirectional HTTP streaming for AI/LLM tokens and stock feeds), Long Polling, and gRPC (HTTP/2 binary Protocol Buffers serialization vs REST JSON).",
      tags: ["Networking", "DNS", "TCP", "UDP", "HTTP/2", "HTTP/3", "QUIC", "WebSockets", "gRPC", "Protobuf", "SSE"],
      key: ["DNS Anycast & Name Resolution Flow", "TCP Handshake & Congestion Control vs UDP", "HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC over UDP)", "WebSockets vs SSE vs Long Polling vs gRPC"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Choosing Communication Protocols for High-Frequency FinTech & AI Streaming",
          "Architecting a next-generation trading platform with AI financial assistants: 1) For low-latency inter-service microservice communication, adopting gRPC over HTTP/2 with Protocol Buffers yields 7x higher throughput and 10x smaller payload serialization than legacy JSON REST APIs. 2) For streaming generative AI token responses, Server-Sent Events (SSE) over HTTP/2 provides lightweight, auto-reconnecting unidirectional streams without the overhead of WebSockets. 3) For real-time multi-party bidirectional trading order books, WebSockets over TLS delivers full-duplex sub-millisecond updates across open TCP connections.",
          "Analogy: HTTP/1.1 is like ordering meals at a restaurant where the waiter can only bring one plate at a time—if the soup spills, all other courses are delayed (Head-of-Line blocking). HTTP/2 is like a large tray carrying multiple labeled plates simultaneously over one trip. HTTP/3 (QUIC) is giving every diner their own private pneumatic tube system over UDP—if one tube gets clogged, the other 99 meals arrive without a second of delay.",
          "// Comparison of Real-Time & Transport Protocols:\n" +
          "// 1. Long Polling: Client sends HTTP request -> Server holds connection until data is ready -> Connection closes -> Repeat. (High overhead)\n" +
          "// 2. Server-Sent Events (SSE): Unidirectional server-to-client streaming over standard HTTP (Content-Type: text/event-stream). Built-in browser reconnection. Ideal for LLM token streaming & dashboards.\n" +
          "// 3. WebSockets: Full-duplex bidirectional communication over a single persistent TCP connection (ws:// or wss://). Ideal for multiplayer games & collaborative documents.\n" +
          "// 4. gRPC: High-performance binary RPC framework built on HTTP/2 multiplexing + Protocol Buffers (.proto contract). Strongly typed, polyglot, microservice-to-microservice standard.\n\n" +
          "// Protocol Buffer (.proto) Example:\n" +
          "syntax = 'proto3';\n" +
          "package trade;\n" +
          "service OrderService {\n" +
          "  rpc ExecuteOrder (OrderRequest) returns (OrderResponse);\n" +
          "}\n" +
          "message OrderRequest {\n" +
          "  string user_id = 1;\n" +
          "  string symbol = 2;\n" +
          "  double price = 3;\n" +
          "  int32 quantity = 4;\n" +
          "}",
          "Pro tip: For AI LLM streaming (ChatGPT style), always use Server-Sent Events (SSE) instead of WebSockets. SSE works natively over HTTP/2, traverses enterprise firewalls/proxies without special websocket upgrade headers, and supports automatic reconnection with the `Last-Event-ID` header."),
        DC("Cloudflare: How DNS & Modern Web Protocols Work", "https://www.cloudflare.com/learning/dns/what-is-dns/", "Cloudflare"),
        YT("HTTP/1 to HTTP/2 to HTTP/3 Explained — ByteByteGo", "https://www.youtube.com/watch?v=a-sBfyiXysI", "ByteByteGo"),
        YT("gRPC Crash Course with Protocol Buffers — Hussein Nasser", "https://www.youtube.com/watch?v=gnchfOojMk4", "Hussein Nasser")
      ],
      prac: [
        EX("Build a High-Performance gRPC Microservice with Protobuf", "https://grpc.io/docs/languages/csharp/quickstart/", "gRPC.io", "Coding Lab"),
        CH("Implement an LLM Token Streaming Endpoint with Server-Sent Events (SSE)", "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events", "MDN Docs", "Hands-on Lab")
      ],
      cert: [
        CF("CompTIA Network+ / Distributed Systems Foundations", "https://www.comptia.org/certifications/network", "CompTIA", "Networking"),
        CO("High Performance Browser Networking by Ilya Grigorik", "https://hpbn.co/", "O'Reilly", "Book")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Network Protocols in Distributed Systems",
          subtitle: "DNS Resolution, TCP vs UDP, HTTP Evolution, and gRPC",
          content: "Modern distributed systems rely on layered networking protocols to achieve low latency, reliability, and security.\n\nDNS Resolution Lifecycle:\n1. Browser cache -> OS resolver -> Recursive DNS Resolver (ISP/Cloudflare 1.1.1.1).\n2. Root Nameserver (.) -> TLD Nameserver (.com) -> Authoritative Nameserver (e.g. AWS Route53).\n3. Anycast DNS routes queries to the topologically nearest physical datacenter via BGP routing.\n\nTransport Protocols:\n- TCP: Connection-oriented, guaranteed delivery, ordered packet sequencing, flow control, congestion window. Used for web, databases, and APIs.\n- UDP: Connectionless, lightweight, zero-overhead, fire-and-forget. Used for DNS queries, video streaming, VoIP, and HTTP/3 QUIC.\n\nHTTP Protocol Generations:\n- HTTP/1.1: Text-based headers, Keep-Alive persistent TCP connections, suffers from Head-of-Line (HoL) blocking on single connections.\n- HTTP/2: Binary framing, multiplexes multiple streams over a single TCP connection, HPACK header compression. However, packet loss on the underlying TCP connection stalls all streams.\n- HTTP/3: Built on QUIC (over UDP). Independent streams prevent transport HoL blocking; features 0-RTT connection establishment and connection migration across WiFi/Cellular IP changes.\n\ngRPC vs REST:\ngRPC uses Protocol Buffers (compact binary format) over HTTP/2 streams. Payloads are 5-10x smaller and 7x faster to serialize/deserialize than verbose JSON, making it the industry standard for internal microservice communication.",
          codeSnippet: "// HTTP/2 vs HTTP/3 Multiplexing Matrix:\n// Protocol   | Transport | Multiplexing | HoL Blocking Fixed? | Connection Setup\n// HTTP/1.1   | TCP       | No           | No                  | 1 RTT (TCP) + 1-2 RTT (TLS)\n// HTTP/2     | TCP       | Yes (Streams)| Application Only    | 1 RTT (TCP) + 1 RTT (TLS 1.3)\n// HTTP/3     | QUIC(UDP) | Yes (Native) | Complete (Transport)| 0-RTT / 1-RTT (QUIC+Crypto)",
          keyTakeaways: [
            "DNS Anycast routes users to the closest geographical nameserver to minimize lookup latency.",
            "HTTP/3 uses QUIC over UDP to eliminate TCP-level Head-of-Line blocking and enable instant 0-RTT reconnects.",
            "Use gRPC + Protobuf for high-throughput internal microservices, and REST/JSON for public developer APIs."
          ],
          proTip: "Use `gRPC-Web` or an Envoy proxy translation bridge when front-end browsers need to talk directly to backend gRPC services without native HTTP/2 trailer support."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary innovation of HTTP/3 compared to HTTP/2?", options: ["It replaces JSON with XML", "It runs over QUIC (a UDP-based transport protocol), eliminating TCP Head-of-Line blocking and enabling 0-RTT connection setup", "It deprecates TLS encryption", "It only works over satellite internet"], correctAnswer: 1 },
          { id: "q2", question: "How does gRPC achieve significantly higher throughput than traditional REST JSON APIs?", options: ["By using plain text unencrypted sockets", "By serializing data into compact binary Protocol Buffers and multiplexing calls over HTTP/2 streams", "By executing queries directly in the GPU", "By caching all database responses on the client hard drive"], correctAnswer: 1 },
          { id: "q3", question: "What is 'Head-of-Line (HoL) Blocking' in HTTP/1.1?", options: ["When the server CPU is at 100%", "When a slow or blocked request at the front of a TCP connection prevents all subsequent queued requests from being processed", "When a DNS server fails to respond", "When a firewall blocks IP addresses"], correctAnswer: 1 },
          { id: "q4", question: "Which protocol is best suited for streaming generative AI (LLM) tokens from server to client with automatic reconnection?", options: ["UDP Multicast", "Server-Sent Events (SSE) over HTTP/2", "FTP", "SOAP over XML"], correctAnswer: 1 },
          { id: "q5", question: "What is the key difference between WebSockets and standard HTTP/1.1?", options: ["WebSockets only support GET requests", "WebSockets establish a persistent, full-duplex bidirectional TCP communication channel between client and server", "WebSockets are stateless and connectionless", "WebSockets cannot be encrypted with TLS"], correctAnswer: 1 },
          { id: "q6", question: "In DNS resolution, what is an 'Authoritative Nameserver'?", options: ["The local browser memory cache", "The nameserver that holds the actual definitive DNS records (A, CNAME, TXT) for a specific domain", "The ISP's router", "The root server of the internet"], correctAnswer: 1 },
          { id: "q7", question: "Why is UDP preferred over TCP for real-time video multiplayer gaming and voice calls?", options: ["UDP is encrypted by default", "UDP does not require connection handshakes, retransmissions, or ordered delivery, trading minor packet loss for minimal latency", "UDP guarantees 100% data delivery", "UDP uses 64-bit memory addressing"], correctAnswer: 1 },
          { id: "q8", question: "What does DNS 'Anycast' routing do?", options: ["Broadcasts every DNS query to all computers worldwide", "Allows multiple physical servers in different locations to share the same IP address, routing clients to the nearest topological server via BGP", "Encrypts DNS queries with AES-256", "Converts domain names to IPv6 only"], correctAnswer: 1 },
          { id: "q9", question: "What is 'HPACK' in HTTP/2?", options: ["A hardware acceleration chip", "A specialized header compression algorithm that eliminates redundant HTTP header transmission across requests", "A package manager for Linux", "A database connection pool"], correctAnswer: 1 },
          { id: "q10", question: "What is 'Long Polling'?", options: ["A technique where a client opens an HTTP request and the server holds it open until new data is available before responding", "A method for crawling websites with web scrapers", "A high-speed fiber optic networking standard", "Polling a database every 1 millisecond in a tight while-loop"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. Load Balancing & Reverse Proxies: L4 vs L7, Hashing Algorithms, SSL Offloading & Reverse Proxies",
      detail: "Master layer 4 and layer 7 load balancing architectures: Reverse Proxy (NGINX, HAProxy, Envoy, Traefik) vs Forward Proxy (Corporate egress filtering), Layer 4 (Transport Layer: TCP/UDP routing based on IP/Port, high packet throughput, zero inspection) vs Layer 7 (Application Layer: HTTP/HTTPS routing based on URLs, cookies, HTTP headers, gRPC service methods, SSL/TLS Termination and offloading), Load Balancing Algorithms: Round Robin, Weighted Round Robin, Least Connections, Weighted Least Response Time, IP Hash, and Consistent Hashing (Virtual nodes on a 360-degree hash ring for deterministic routing and cache locality), Health Checks: Active vs Passive probing, and Session Management: Stateless JWTs vs Sticky Sessions (Session Affinity cookie tracking).",
      tags: ["Load Balancing", "Reverse Proxy", "L4 vs L7", "NGINX", "HAProxy", "Envoy", "Consistent Hashing", "SSL Termination"],
      key: ["L4 (Transport) vs L7 (Application) Load Balancing", "Load Balancing Algorithms & Consistent Hashing", "Reverse Proxy vs Forward Proxy Architecture", "SSL/TLS Termination & Active Health Probing"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Architecting Multi-Tier L4/L7 Load Balancing with Consistent Hashing for 10M Users",
          "Designing ingress traffic architecture for a global SaaS application: At the outer boundary, a pair of Layer 4 Load Balancers (Maglev/HAProxy) running ECMP (Equal-Cost Multi-Path) routes 500,000 TCP packets/sec across a pool of Layer 7 Envoy/NGINX reverse proxies. The L7 proxies handle SSL/TLS offloading (decrypting certificates once so internal servers run plain HTTP), inspect HTTP headers to route `/api/checkout` to the billing cluster, and use Consistent Hashing with 256 virtual nodes per server to route customer media requests to the exact backend server holding the warm in-memory cache, minimizing cache misses during auto-scaling events.",
          "Analogy: A Layer 4 load balancer is like a postal sorting warehouse that reads only the zip code on the outside of the envelope and routes the unopened box to truck 4. A Layer 7 load balancer is an airport customs inspector who opens the package, inspects the contents, translates the language, checks the visa type, and escorts the passenger to the exact specialized terminal gate.",
          "// NGINX Layer 7 Reverse Proxy & Load Balancer Configuration:\n" +
          "upstream backend_api {\n" +
          "    least_conn; # Route to server with fewest active connections\n" +
          "    server api1.internal:8080 weight=3 max_fails=3 fail_timeout=10s;\n" +
          "    server api2.internal:8080 weight=2 max_fails=3 fail_timeout=10s;\n" +
          "    server api3.internal:8080 backup; # Standby failover node\n" +
          "}\n\n" +
          "server {\n" +
          "    listen 443 ssl http2;\n" +
          "    server_name api.enterprise.com;\n\n" +
          "    ssl_certificate /etc/ssl/certs/api.crt;\n" +
          "    ssl_certificate_key /etc/ssl/private/api.key;\n\n" +
          "    # L7 Path-Based Routing\n" +
          "    location /api/v1/ {\n" +
          "        proxy_pass http://backend_api;\n" +
          "        proxy_set_header Host $host;\n" +
          "        proxy_set_header X-Real-IP $remote_addr;\n" +
          "        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n" +
          "        proxy_set_header X-Forwarded-Proto https;\n" +
          "    }\n" +
          "}",
          "Pro tip: Offload SSL/TLS termination at the Layer 7 load balancer or API Gateway! Decrypting TLS certificates consumes substantial CPU cycles. Terminating TLS at the ingress edge allows internal microservices in your private VPC to communicate with minimal CPU overhead."),
        DC("HAProxy Architecture Guide — Load Balancing Fundamentals", "https://www.haproxy.com/documentation/hapee/latest/onepage/", "HAProxy"),
        YT("L4 vs L7 Load Balancers in 100 Seconds — ByteByteGo", "https://www.youtube.com/watch?v=aKMLgFVxZYk", "ByteByteGo"),
        YT("Consistent Hashing Algorithm Explained — Gaurav Sen", "https://www.youtube.com/watch?v=zaRkONvyGr8", "Gaurav Sen")
      ],
      prac: [
        EX("Configure NGINX as an L7 Load Balancer with Health Checks", "https://nginx.org/en/docs/http/load_balancing.html", "NGINX.org", "Hands-on"),
        CH("Implement a Consistent Hashing Ring with Virtual Nodes in Code", "https://github.com/donnemartin/system-design-primer#consistent-hashing", "GitHub", "Algorithm Challenge")
      ],
      cert: [
        CF("Envoy Proxy Certified Associate", "https://training.linuxfoundation.org/", "Linux Foundation", "Cloud Native"),
        CO("NGINX Fundamentals & Advanced Architecture", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Load Balancing & Reverse Proxy Architecture",
          subtitle: "L4 vs L7, Consistent Hashing, SSL Termination, and Health Checks",
          content: "Load balancers distribute incoming network traffic across multiple servers to ensure responsiveness, fault tolerance, and high availability.\n\nReverse Proxy vs Forward Proxy:\n- Forward Proxy: Sits in front of clients (e.g. corporate intranet) to regulate outbound traffic, enforce firewalls, and anonymize client IPs.\n- Reverse Proxy: Sits in front of backend servers to intercept incoming client requests, perform load balancing, terminate SSL/TLS, and cache static assets.\n\nL4 vs L7 Load Balancing:\n- Layer 4 (Transport): Operates at TCP/UDP level. Routes packets based on source/dest IP and Port without inspecting packet payloads. Super-fast, lightweight, handles raw bandwidth.\n- Layer 7 (Application): Operates at HTTP/HTTPS/gRPC level. Reads URLs, cookies, HTTP headers, and message bodies. Can perform smart path routing (e.g. `/images` vs `/checkout`), header rewrites, and SSL offloading.\n\nConsistent Hashing with Virtual Nodes:\nTraditional modulo hashing (`hash(key) % N`) causes massive cache thrashing when a node is added or removed (almost all keys remap). Consistent Hashing places nodes and keys on a 360-degree circular ring. When a server joins/leaves, only `k/N` keys are remapped on average. Adding virtual nodes (e.g. 100-250 virtual tokens per physical server) ensures uniform key distribution across unequal physical hardware.",
          codeSnippet: "// Consistent Hashing Concept:\n// 1. Hash space is a 360° ring from 0 to 2^32 - 1.\n// 2. Both servers and keys are hashed into this space.\n// 3. To find the server for Key K, walk clockwise on the ring until you hit the first server node.\n// 4. If a server is removed, only its immediate keys transfer to the next clockwise server.",
          keyTakeaways: [
            "L4 load balancing offers raw packet throughput; L7 load balancing offers smart application-aware routing.",
            "Consistent Hashing minimizes data redistribution and cache invalidation when servers scale up or down.",
            "SSL/TLS Termination at the load balancer relieves backend application servers of cryptographic compute load."
          ],
          proTip: "Beware of Sticky Sessions (Session Affinity)! While sticky sessions solve state storage on legacy servers, they create uneven server load distributions and break auto-scaling. Always design stateless applications backed by Redis or distributed token stores."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary difference between a Layer 4 and a Layer 7 Load Balancer?", options: ["L4 works on 4 servers; L7 works on 7 servers", "L4 routes traffic based on TCP/UDP IP and port without payload inspection; L7 inspects HTTP headers, URLs, and cookies for application-level routing", "L4 is software; L7 is hardware only", "L4 does not support SSL encryption"], correctAnswer: 1 },
          { id: "q2", question: "What major problem occurs when using simple modulo hashing (`hash(key) % N`) to distribute cached data across N servers?", options: ["It requires too much CPU", "When a server is added or removed (N changes), almost 100% of all keys are remapped to new servers, causing a massive cache stampede and database crash", "It only works with string keys", "It requires 64-bit operating systems"], correctAnswer: 1 },
          { id: "q3", question: "How does Consistent Hashing solve the cache remapping problem when cluster size changes?", options: ["By storing all keys in a central relational database", "By mapping servers and keys onto a circular hash ring so that adding/removing a node only remaps `1/N` of the keys", "By assigning all traffic to one primary master server", "By rebooting all servers simultaneously"], correctAnswer: 1 },
          { id: "q4", question: "Why are 'Virtual Nodes' used in a Consistent Hashing ring?", options: ["To run docker containers inside the load balancer", "To ensure uniform, balanced distribution of keys across physical servers and prevent hotspots", "To simulate network latency", "To provide offline backups"], correctAnswer: 1 },
          { id: "q5", question: "What is 'SSL/TLS Termination' (SSL Offloading)?", options: ["Cancelling an expired SSL certificate", "Decrypting incoming HTTPS traffic at the load balancer so traffic inside the private internal network travels as unencrypted HTTP to save backend CPU", "Blocking encrypted traffic at the firewall", "Encrypting database hard drives"], correctAnswer: 1 },
          { id: "q6", question: "Which load balancing algorithm routes incoming traffic to the server currently processing the fewest active client requests?", options: ["Round Robin", "Least Connections", "Random Selection", "IP Hash"], correctAnswer: 1 },
          { id: "q7", question: "What is a 'Reverse Proxy'?", options: ["A proxy used by employees to browse social media anonymously", "A server that sits in front of backend web servers, intercepting client requests to provide load balancing, caching, security, and routing", "A reverse compiler for C#", "A backup database server"], correctAnswer: 1 },
          { id: "q8", question: "What is a downside of using 'Sticky Sessions' (Session Affinity) based on client cookies?", options: ["It makes HTTP requests illegal", "It can lead to uneven load distribution (traffic hotspots) and complicates server restarts and auto-scaling", "It increases database size by 10x", "It disables HTTPS encryption"], correctAnswer: 1 },
          { id: "q9", question: "What is the function of an 'Active Health Check' in a load balancer?", options: ["Sending an email to developers weekly", "Periodically sending ping/HTTP requests to each backend server to ensure it is healthy before routing live user traffic to it", "Checking the developer's pulse rate", "Running automated unit tests in production"], correctAnswer: 1 },
          { id: "q10", question: "What HTTP header is added by reverse proxies to pass the original client IP address to backend services?", options: ["X-Forwarded-For", "Authorization", "Content-Type", "Cache-Control"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "4. Content Delivery Networks (CDNs), Edge Caching & Static/Dynamic Asset Optimization",
      detail: "Master Content Delivery Networks and Edge infrastructure: CDN architecture (Edge servers, Points of Presence [PoPs], Origin shielding, Origin servers), Push CDNs (Pre-uploading assets to edge storage) vs Pull CDNs (Edge pulls and caches content on-demand upon first cache miss), Caching Headers (`Cache-Control: public, max-age=31536000, immutable`, `s-maxage`, `ETag` validation and `If-None-Match` HTTP 304 responses), Cache Invalidation strategies (TTL expiration vs Active Purge vs Content-addressable URL Versioning/Fingerprinting `bundle.a8f9c.js`), Static vs Dynamic Content Acceleration (TCP connection pooling to origin, Route optimization, TLS 1.3 session resumption), and Edge Computing (Running lightweight V8/Wasm compute at the edge: Cloudflare Workers, Fastly Compute@Edge, AWS CloudFront Functions for auth validation, A/B testing, and geo-redirection).",
      tags: ["CDN", "Edge Caching", "Cache-Control", "ETag", "Cloudflare", "Edge Compute", "Static Assets", "PoP"],
      key: ["Push CDN vs Pull CDN Architecture", "HTTP Caching Headers: Cache-Control, s-maxage, ETag", "Cache Invalidation: Purge vs Content Fingerprinting", "Edge Compute (Workers) & Dynamic Content Acceleration"],
      diff: "easy",
      level: "Basic",
      res: [
        AI("Real-World: Slashing Global Video Streaming Latency from 800ms to 25ms with Edge CDNs",
          "Distributing high-definition video thumbnails and media streams for 50 million worldwide users: Directly serving 100TB of media from a single central US origin server results in 800ms latency for Asian and European viewers and collapses origin bandwidth. Implementing a global Pull CDN (Cloudflare/CloudFront) with 300+ Edge Points of Presence (PoPs) caches 96% of all media requests directly at the edge nearest to the user, reducing average latency to under 25ms. For cache busting during production deployments, Webpack generates content-hashed filenames (`app.7d8a9e.js`) with 1-year immutable caching headers, eliminating origin hits entirely.",
          "Analogy: Without a CDN, every customer in the world must travel by airplane to a single bakery in Paris to buy a croissant. With a CDN, the bakery ships frozen dough to 300 local neighborhood bakery kiosks (Edge PoPs); customers walk 2 minutes to buy freshly baked pastries instantly.",
          "// HTTP Response Headers for Optimal Edge & Browser Caching:\n" +
          "// 1. Versioned / Fingerprinted Static Assets (CSS/JS/Images):\n" +
          "Cache-Control: public, max-age=31536000, immutable\n\n" +
          "// 2. Dynamic HTML Pages with Edge Revalidation:\n" +
          "Cache-Control: public, max-age=0, s-maxage=3600, must-revalidate\n" +
          "ETag: \"33a64df551425fcc55e4d42a148795d9f25f89d4\"\n\n" +
          "// Cloudflare Edge Worker (Edge Compute) for Geo-Redirection & Auth:\n" +
          "export default {\n" +
          "  async fetch(request) {\n" +
          "    const country = request.cf.country; // Edge geo-location\n" +
          "    if (country === 'FR') {\n" +
          "      return Response.redirect('https://enterprise.com/fr', 302);\n" +
          "    }\n" +
          "    return fetch(request); // Pass to origin\n" +
          "  }\n" +
          "};",
          "Pro tip: Always use content-hashed file names (`bundle.4f9e1.js`) for static assets with `Cache-Control: public, max-age=31536000, immutable`. This allows you to set infinite cache lifetimes safely, because every code release produces a brand new unique URL that bypasses stale caches instantly!"),
        DC("Cloudflare Learning Center — What is a CDN?", "https://www.cloudflare.com/learning/cdn/what-is-a-cdn/", "Cloudflare"),
        YT("How Content Delivery Networks (CDNs) Work — ByteByteGo", "https://www.youtube.com/watch?v=RI9np1LWzqw", "ByteByteGo"),
        CR("High Performance Web Sites by Steve Souders", "https://www.oreilly.com/library/view/high-performance-web/9780596529307/", "O'Reilly")
      ],
      prac: [
        EX("Deploy a Serverless Edge Worker on Cloudflare / Fastly", "https://developers.cloudflare.com/workers/get-started/guide/", "Cloudflare", "Edge Lab"),
        CH("Optimize Web Core Vitals & Caching Headers for Global Delivery", "https://web.dev/articles/http-cache", "web.dev", "Performance Challenge")
      ],
      cert: [
        CF("AWS Certified Solutions Architect — CDN & Global Architectures", "https://aws.amazon.com/certification/", "AWS", "Certification"),
        CO("Cloudflare Network & Edge Computing Masterclass", "https://www.udemy.com/", "Udemy", "Course")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Content Delivery Networks & Edge Caching",
          subtitle: "Edge Points of Presence, Push vs Pull CDNs, and Cache Headers",
          content: "A Content Delivery Network (CDN) is a geographically distributed network of proxy servers and data centers designed to deliver high availability and performance by serving content closer to end users.\n\nCDN Architectures:\n- Point of Presence (PoP): Strategically located physical datacenter at internet exchange points (IXPs) containing hundreds of edge caching servers.\n- Push CDN: The content author actively uploads (pushes) content directly to the CDN storage. Best for huge, predictable static files (e.g. video game install patches).\n- Pull CDN (Origin-Pull): The CDN edge server fetches content from the origin server automatically on the first user cache miss, caches it locally for subsequent users, and serves it directly. Easiest to maintain.\n\nEssential Caching Headers:\n1. 'max-age': Duration (in seconds) the browser can cache the response.\n2. 's-maxage': Duration (in seconds) that public shared caches (CDNs) can cache the response, overriding 'max-age' for CDNs.\n3. 'immutable': Tells the browser that the file contents will NEVER change during its lifetime, preventing revalidation requests on page refresh.\n4. 'ETag' & 'If-None-Match': Cryptographic hash of content. If the resource hasn't changed, origin responds with lightweight HTTP 304 Not Modified (zero payload body).",
          codeSnippet: "// Cache Invalidation Strategies:\n// 1. TTL-based: Automatic expiration after X seconds (can serve stale data until TTL expires).\n// 2. Active Purge API: Making an API call to CDN to invalidate `/images/logo.png` across 300 PoPs (takes 10-150 seconds).\n// 3. Content Fingerprinting (URL versioning): Appending content hash to URL (`app.v3.1.js` or `main.e8b1.css`). Zero latency, 100% reliable cache busting.",
          keyTakeaways: [
            "CDNs dramatically reduce origin server load and eliminate geographical network latency.",
            "Use Pull CDNs with content fingerprinting (`style.8f2a.css`) and 1-year immutable caching headers.",
            "Edge computing (Workers) allows running authentication, redirects, and A/B tests at edge PoPs with < 5ms latency."
          ],
          proTip: "Use 'Origin Shielding' (a central parent caching tier between edge PoPs and the origin) when traffic spikes to prevent thousands of global edge PoPs from stampeding your origin server simultaneously on a cache miss."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary operational difference between a 'Push CDN' and a 'Pull CDN'?", options: ["Push CDNs are for videos; Pull CDNs are for text", "In a Push CDN, content is manually uploaded to the CDN by the origin; in a Pull CDN, the edge automatically fetches and caches content from the origin on the first cache miss", "Push CDNs are slower than Pull CDNs", "Pull CDNs do not store any files"], correctAnswer: 1 },
          { id: "q2", question: "What does the `Cache-Control: immutable` directive tell the client browser?", options: ["The file cannot be read by JavaScript", "The response body will never change during its max-age lifetime, so the browser should never send conditional validation requests on page refresh", "The file is saved in read-only memory", "The file is encrypted"], correctAnswer: 1 },
          { id: "q3", question: "What HTTP status code is returned by a server when an ETag matches the client's `If-None-Match` header?", options: ["200 OK", "304 Not Modified (with no response body)", "404 Not Found", "502 Bad Gateway"], correctAnswer: 1 },
          { id: "q4", question: "What is an Edge 'Point of Presence' (PoP)?", options: ["A point-of-sale terminal in a retail store", "A geographically distributed datacenter containing edge caching and computing servers located close to end users", "A software bug", "A database index type"], correctAnswer: 1 },
          { id: "q5", question: "What is 'Content Fingerprinting' (URL Versioning) in web performance?", options: ["Scanning user fingerprints for login", "Appending a hash of the file contents to the filename (e.g. `main.a9b3c.js`) to guarantee instant cache busting when code changes", "Watermarking images", "A cryptographic digital signature"], correctAnswer: 1 },
          { id: "q6", question: "What does `s-maxage=86400` in a `Cache-Control` header specify?", options: ["The browser caches the file for 86,400 seconds", "Public intermediate proxy caches (like CDNs) cache the file for 86,400 seconds, overriding `max-age` for the CDN", "The server reboots in 86,400 seconds", "The maximum file size is 86.4 KB"], correctAnswer: 1 },
          { id: "q7", question: "What is 'Edge Computing' (e.g. Cloudflare Workers, Fastly VCL)?", options: ["Running programs on edge computing servers in global PoPs close to users to execute auth, redirects, and transformations with minimal latency", "Running software inside computer monitors", "Mining cryptocurrency on routers", "Compiling code in the browser"], correctAnswer: 0 },
          { id: "q8", question: "What is 'Origin Shielding' in CDN architecture?", options: ["A firewall that blocks all traffic", "An intermediate centralized caching layer between global edge PoPs and the origin server to prevent origin overload on cache misses", "An SSL certificate manager", "A database backup"], correctAnswer: 1 },
          { id: "q9", question: "How do CDNs accelerate dynamic, non-cacheable API content (Dynamic Site Acceleration)?", options: ["By storing dynamic passwords in plain text", "By optimizing TCP connection routing, maintaining persistent warm TCP/TLS pools to origin, and using optimized transit backbones", "By converting dynamic data into static HTML files", "By disabling HTTPS encryption"], correctAnswer: 1 },
          { id: "q10", question: "What happens during a 'Cache Stampede' (Thundering Herd) on a CDN origin?", options: ["The CDN servers run out of hard drive space", "When a popular cached item expires, thousands of simultaneous incoming user requests all hit the origin server at the same instant, overwhelming it", "The database automatically shards", "The network cable disconnects"], correctAnswer: 1 }
        ]
      }
    }
  ]
};
