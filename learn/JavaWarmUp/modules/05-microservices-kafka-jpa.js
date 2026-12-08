window.javaWarmUpData = window.javaWarmUpData || [];

window.javaWarmUpData.push(
  {
    id: "http-get-vs-post",
    num: "22",
    title: "Difference Between GET and POST HTTP Methods",
    category: "DISTRIBUTED",
    icon: "🌐",
    tag: "Safety · Idempotency · Caching · HTTP/2 · Security Semantics",
    content: `
      <p>At 7–8 YOE, never answer GET vs POST with just "GET puts params in URL and POST puts them in body." Frame your answer around <b>RFC 9110 HTTP Semantics: Safety, Idempotency, Cacheability, and Proxy/Browser Retry guarantees</b>.</p>

      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Property</th><th><code>GET</code></th><th><code>POST</code></th></tr></thead>
          <tbody>
            <tr><td><b>Safe (Read-only)?</b></td><td>✅ <b>Yes</b> (must not trigger state changes/side effects)</td><td>❌ No (creates/processes resources, triggers side effects)</td></tr>
            <tr><td><b>Idempotent?</b></td><td>✅ <b>Yes</b> (N identical calls have same server effect as 1)</td><td>❌ <b>No</b> (retrying POST <code>/orders</code> creates duplicate orders unless an <code>Idempotency-Key</code> is used!)</td></tr>
            <tr><td><b>Cacheable?</b></td><td>✅ Yes (CDN, browser, proxy caches via <code>Cache-Control</code> / <code>ETag</code>)</td><td>⚠️ Only in rare cases with explicit freshness headers (practically never cached)</td></tr>
            <tr><td><b>Request Body</b></td><td>Semantically undefined (many proxies/Spring/APIGW reject or ignore GET bodies)</td><td>Standard payload carrier (JSON, Protobuf, multipart)</td></tr>
            <tr><td><b>URL / Size Limits</b></td><td>Bound by URL length (~2KB–8KB across proxies/CDNs); query params leak into access logs &amp; browser history!</td><td>Unlimited by URL (bounded by server/API gateway max payload size, e.g., 6MB–10MB)</td></tr>
          </tbody>
        </table>
      </div>

      <div class="callout-box">
        <strong class="callout-title">7–8 YOE Real-World Nuances</strong>
        <b>1. HTTPS Security Myth:</b> People claim "POST is encrypted, GET is not." In reality, <b>TLS encrypts BOTH the URL path/query string and the POST body</b> over the wire! The real risk with sensitive tokens in <code>GET ?token=xyz</code> is that URLs are logged in plaintext in Nginx/ALB access logs, browser history, and <code>Referer</code> headers.<br>
        <b>2. Complex Search Queries:</b> When a search endpoint has 50 filters (exceeding 8KB URL limits), use <code>POST /orders/search</code> — and make it logically read-only, or accept an idempotency/pagination cursor.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Retry behavior in Load Balancers &amp; Service Meshes:</b> Envoy/NGINX/browsers may auto-retry failed <code>GET</code> requests on network reset, but should NEVER blindly retry non-idempotent <code>POST</code> requests without an explicit <code>Idempotency-Key</code>.</li>
        <li><b>Status codes:</b> <code>GET</code> returns <code>200 OK</code> (or <code>304 Not Modified</code> with <code>ETag</code>); <code>POST</code> returns <code>201 Created</code> (with <code>Location</code> header), <code>200 OK</code>, or <code>202 Accepted</code> (async).</li>
        <li><b>Redirect difference:</b> HTTP <code>302</code>/<code>303</code> historically turns a <code>POST</code> redirect into a <code>GET</code>; use <code>307</code>/<code>308</code> to preserve the <code>POST</code> method.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Why should an API never accept an auth token or SSN in a GET query parameter, even over HTTPS?",
        opts: [
          "HTTPS only encrypts POST request bodies, not GET URLs",
          "Query strings are recorded in plaintext in load balancer/Nginx logs, browser history, and Referer headers",
          "GET requests cannot send TLS certificates",
          "GET limits query parameters to 64 bytes"
        ],
        correct: 1,
        explain: "TLS encrypts the entire HTTP message on the wire, including the URL, but web servers, proxies, APM tools, and browser histories routinely log full request URLs in plaintext."
      }
    ]
  },
  {
    id: "inter-service-communication",
    num: "23",
    title: "Inter-Service Communication Patterns & Resilience",
    category: "DISTRIBUTED",
    icon: "📡",
    tag: "REST/HTTP2 · gRPC · Kafka · Timeouts · Jittered Retries · Contract Testing",
    content: `
      <p>Microservices fail over the network. At 7–8 YOE, choosing between <b>Synchronous</b> and <b>Asynchronous</b> communication—and hardening the wire against partial failures—defines system reliability.</p>

      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Pattern</th><th>Protocol</th><th>Coupling &amp; Latency</th><th>Best For</th></tr></thead>
          <tbody>
            <tr><td><b>Sync REST / HTTP2</b></td><td>JSON over HTTP/1.1 or HTTP/2</td><td>Tight temporal coupling; human-readable</td><td>Public edge APIs, low-to-medium internal QPS, external partners</td></tr>
            <tr><td><b>Sync gRPC</b></td><td>Protobuf binary over HTTP/2 multiplexing</td><td>60–80% smaller payloads, strongly typed contracts, streaming</td><td>High-throughput internal RPCs, polyglot services</td></tr>
            <tr><td><b>Async Event-Driven</b></td><td>Kafka / RabbitMQ / SQS / SNS</td><td>Temporal decoupling, natural load leveling &amp; fan-out</td><td>Order workflows, notifications, audit, analytics, cross-service sync</td></tr>
          </tbody>
        </table>
      </div>

<pre class="code-block">// Production Spring Boot WebClient / RestClient with strict Timeouts &amp; Jittered Retry
@Bean
RestClient paymentRestClient(RestClient.Builder builder) {
    SimpleClientHttpRequestFactory rf = new SimpleClientHttpRequestFactory();
    rf.setConnectTimeout(Duration.ofMillis(500)); // Fail fast on TCP handshake
    rf.setReadTimeout(Duration.ofMillis(1500));   // NEVER leave infinite socket read timeout!

    return builder
        .baseUrl("https://payments.internal")
        .requestFactory(rf)
        .defaultHeader("X-Caller-Service", "order-service")
        .build();
}

// Always propagate Correlation ID (traceId) &amp; Idempotency-Key across hops!</pre>

      <h3>7–8 YOE Production Hardening Checklist</h3>
      <ul>
        <li><b>Deadline Propagation:</b> If upstream API gateway has a 2s SLA and Service A already spent 1.4s, pass remaining deadline (<code>600ms</code>) to Service B so Service B doesn't waste DB CPU finishing a request the client already timed out!</li>
        <li><b>Retry Storm Prevention:</b> Never use fixed retries! Use <b>Exponential Backoff + Full Jitter</b> + a <b>Retry Budget</b> (e.g., cap retries at 10% of traffic) + <code>Idempotency-Key</code> headers.</li>
        <li><b>Service Discovery &amp; Security:</b> Kubernetes DNS / Consul + mTLS via Envoy/Istio service mesh for zero-trust service-to-service identity.</li>
        <li><b>Schema Evolution &amp; Contract Tests:</b> Use Pact (consumer-driven contracts) or Protobuf/Avro Schema Registry (<code>BACKWARD</code> compatibility) so deployments don't break consumers.</li>
      </ul>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Never chain 4+ synchronous HTTP calls:</b> Availability multiplies (<code>0.99⁴ = 96.06%</code>) and tail latencies sum up. Flatten with async events or BFF/aggregator patterns.</li>
        <li><b>No timeouts = thread pool exhaustion:</b> One slow downstream dependency with infinite read timeouts takes down the entire upstream JVM.</li>
        <li><b>Sync for queries/immediate user feedback; Async for commands/side-effects</b> that can be eventually consistent.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Four synchronous microservices sit in a chain (A -> B -> C -> D), each with 99.0% availability. What is the composite availability of an A request?",
        opts: [
          "99.0%",
          "~96.06% (0.99^4)",
          "99.9%",
          "97.5%"
        ],
        correct: 1,
        explain: "For independent synchronous serial dependencies, availability compounds multiplicatively: 0.99 * 0.99 * 0.99 * 0.99 = 0.9606 (nearly 4x the downtime!)."
      }
    ]
  },
  {
    id: "circuit-breaker",
    num: "24",
    title: "Circuit Breaker Pattern (Resilience4j & State Machine)",
    category: "DISTRIBUTED",
    icon: "🔌",
    tag: "Closed/Open/Half-Open · Sliding Window · Bulkhead · Retry Ordering Trap",
    content: `
      <p>When a downstream service is degraded or timing out, continuing to hammer it exhausts caller threads/connections and prevents the downstream from recovering (<b>cascading failure</b>). A <b>Circuit Breaker</b> detects failures and fails fast locally without making the network call.</p>

      <h3>State Machine Transitions</h3>
      <ol>
        <li><b>CLOSED (Normal):</b> Requests pass through. A sliding window (Count-based, e.g. last 100 calls, or Time-based, e.g. last 60s) tracks failure rate and <b>slow-call rate</b>. If threshold breaches (e.g., <code>&gt;= 50%</code> failures or slow calls &gt; 2s), trip to <code>OPEN</code>.</li>
        <li><b>OPEN (Fail Fast):</b> Requests immediately fail with <code>CallNotPermittedException</code> (or route to a <code>fallback</code>) for <code>waitDurationInOpenState</code> (e.g. 30s), giving the downstream time to heal.</li>
        <li><b>HALF-OPEN (Probing):</b> After cooldown, allows a small number of probe calls (<code>permittedNumberOfCallsInHalfOpenState = 5</code>). If they succeed, reset to <code>CLOSED</code>; if they fail, trip back to <code>OPEN</code>.</li>
      </ol>

<pre class="code-block">// Resilience4j Spring Boot Configuration (application.yml)
resilience4j:
  circuitbreaker:
    instances:
      inventoryService:
        slidingWindowType: COUNT_BASED
        slidingWindowSize: 50
        minimumNumberOfCalls: 20
        failureRateThreshold: 50
        slowCallDurationThreshold: 2s
        slowCallRateThreshold: 80
        waitDurationInOpenState: 30s
        permittedNumberOfCallsInHalfOpenState: 5
        ignoreExceptions:
          - com.app.BusinessValidationException # 4xx client errors MUST NOT trip breaker!

// Java Usage with Fallback + Bulkhead
@CircuitBreaker(name = "inventoryService", fallbackMethod = "cachedInventoryFallback")
@Bulkhead(name = "inventoryService", type = Bulkhead.Type.SEMAPHORE)
public InventoryStatus checkStock(String sku) {
    return inventoryClient.fetch(sku);
}

private InventoryStatus cachedInventoryFallback(String sku, Throwable ex) {
    return localRedisFallback.getLastKnown(sku).orElse(InventoryStatus.UNKNOWN);
}</pre>

      <div class="callout-box">
        <strong class="callout-title">Critical 7–8 YOE Architecture Trap: Retry vs CircuitBreaker Aspect Order!</strong>
        In Resilience4j, the default aspect order puts <b>Retry OUTSIDE CircuitBreaker</b> (<code>Retry -&gt; CircuitBreaker -&gt; Call</code>). Why? If Retry were <i>inside</i> CircuitBreaker, 1 user call failing 3 retries would look like 1 failure to the breaker (or worse, if CB is OPEN, Retry would still waste attempts!). Conversely, putting Retry outside means each retry sees <code>CallNotPermittedException</code> immediately when OPEN (or configure Retry to abort on <code>CallNotPermittedException</code>). Always verify your aspect order and ensure <code>4xx</code> business exceptions are in <code>ignoreExceptions</code>!
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Ignore 4xx business errors:</b> User entering an invalid coupon (<code>400 Bad Request</code>) is NOT a downstream outage—exclude it via <code>ignoreExceptions</code>.</li>
        <li><b>Monitor Slow Calls, not just Exceptions:</b> A zombie server hanging for 10s per request is worse than fast 500s. Always set <code>slowCallDurationThreshold</code>.</li>
        <li><b>Pair with Bulkhead:</b> Isolate thread pools/semaphores per downstream dependency so one slow endpoint cannot starve the entire JVM's Tomcat/Netty worker pool.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Why should 400 Bad Request / ValidationException be listed under ignoreExceptions in a Circuit Breaker?",
        opts: [
          "400 errors cannot be serialized in JSON",
          "Client validation errors do not indicate downstream service health degradation; tripping the breaker would block valid users",
          "Resilience4j crashes on 4xx codes",
          "It speeds up Half-Open recovery"
        ],
        correct: 1,
        explain: "A burst of bad user inputs (400/404) doesn't mean the server is unhealthy. Counting them as failures would falsely trip the circuit breaker and cause a self-inflicted outage for all valid traffic."
      }
    ]
  },
  {
    id: "kafka-deep-dive",
    num: "25",
    title: "Kafka — Architecture, Offsets, Consumer Groups, Failure Handling, EOS & Point-to-Point",
    category: "DISTRIBUTED",
    icon: "📨",
    tag: "Partitions · ISR · __consumer_offsets · Cooperative Rebalance · DLQ · EOS · P2P",
    content: `
      <p>Kafka is a distributed, partitioned, immutable append-only commit log. At 7–8 YOE, interviewers expect deep command of its storage, delivery guarantees, rebalancing, failure topologies, and messaging patterns.</p>

      <h3>1. Architecture &amp; Replication</h3>
      <ul>
        <li><b>Topic &amp; Partitions:</b> Topics split into ordered, immutable <b>Partitions</b> distributed across <b>Brokers</b>. Ordering is guaranteed <b>only within a single partition</b> (via message key hash). Each partition stores log <code>.log</code> segments + <code>.index</code> / <code>.timeindex</code> files on disk, leveraging OS Page Cache and <code>sendfile()</code> zero-copy.</li>
        <li><b>Leader, Followers &amp; ISR:</b> Each partition has 1 Leader and N-1 Followers. Followers in sync within <code>replica.lag.time.max.ms</code> form the <b>ISR (In-Sync Replicas)</b>. Durability comes from <code>acks=all</code> + topic config <code>min.insync.replicas=2</code> (with <code>replication.factor=3</code>).</li>
        <li><b>KRaft (ZooKeeper Removal):</b> Modern Kafka (3.3+/4.0) replaces ZooKeeper with an internal Raft quorum controller (KRaft), scaling to millions of partitions with millisecond failover.</li>
      </ul>

      <h3>2. Offsets &amp; Consumer Groups (Point-to-Point vs Pub/Sub!)</h3>
      <ul>
        <li><b>Offsets:</b> Every message in a partition has a monotonic 64-bit offset. Consumers track progress by committing offsets to the internal compacted topic <b><code>__consumer_offsets</code></b>.</li>
        <li><b>Consumer Groups:</b> Each partition in a topic is assigned to <b>at most one consumer within a given Consumer Group</b>. Therefore, max parallelism within a group = number of partitions!</li>
        <li><b>Point-to-Point (Queue) vs Pub/Sub in Kafka:</b>
          <ul>
            <li><b>Point-to-Point (Competing Consumers):</b> Put all worker instances in the <b>SAME <code>group.id</code></b>. Each message is processed by <b>exactly one worker</b> in that group (load-balanced across partitions).</li>
            <li><b>Pub/Sub (Broadcast):</b> Give each subscribing service its <b>OWN distinct <code>group.id</code></b> (e.g., <code>billing-group</code>, <code>analytics-group</code>). Every service receives every message independently!</li>
          </ul>
        </li>
        <li><b>Rebalancing:</b> Avoid stop-the-world <code>RangeAssignor</code>/<code>Eager</code> pauses; use <b><code>CooperativeStickyAssignor</code></b> for incremental rebalancing + <code>group.instance.id</code> (Static Membership) to prevent unnecessary rebalances during rolling restarts.</li>
      </ul>

      <h3>3. Failure Handling (Non-Blocking Retries + DLQ)</h3>
      <p>Never block a partition consumer thread sleeping 30 seconds on a transient error (blocks all healthy messages behind it) or blindly auto-commit offsets before processing finishes! Use <b>Non-Blocking Retry Topics + Dead Letter Topic (DLQ)</b> (e.g., Spring Kafka <code>@RetryableTopic</code>) and handle poison pills with <code>ErrorHandlingDeserializer</code>.</p>

      <h3>4. Exactly-Once Semantics (EOS)</h3>
      <p>Kafka achieves EOS across <b>Consume -&gt; Process -&gt; Produce</b> workflows using three pieces together:</p>
      <ol>
        <li><b>Idempotent Producer</b> (<code>enable.idempotence=true</code>): Broker deduplicates retries via <code>(ProducerID, SequenceNumber)</code> per partition.</li>
        <li><b>Transactional Producer</b> (<code>transactional.id="tx-1"</code>): Atomically writes output records AND commits consumer offsets into <code>__consumer_offsets</code> in a single 2PC transaction via the Transaction Coordinator.</li>
        <li><b>Transactional Consumer</b> (<code>isolation.level=read_committed</code>): Skips uncommitted or aborted transaction markers (LSO — Last Stable Offset).</li>
      </ol>

<pre class="code-block">// Spring Kafka Production Consumer + Non-Blocking Retry + EOS Producer Config
@RetryableTopic(
    attempts = "4",
    backoff = @Backoff(delay = 2000, multiplier = 2.0),
    dltStrategy = DltStrategy.FAIL_ON_ERROR,
    exclude = { DeserializationException.class, IllegalArgumentException.class }
)
@KafkaListener(topics = "orders.created", groupId = "inventory-service")
public void onOrderCreated(OrderEvent event, Acknowledgment ack) {
    // Idempotent DB update (dedup table by eventId) before manual ack!
    inventoryService.reserveIdempotently(event);
    ack.acknowledge();
}

@DltHandler
public void handleDlt(OrderEvent event, @Header(KafkaHeaders.RECEIVED_TOPIC) String topic) {
    alertOpsAndPersistForReplay(topic, event);
}</pre>

      <div class="callout-box">
        <strong class="callout-title">Senior Trap: Kafka EOS Only Covers Kafka-to-Kafka!</strong>
        Kafka transactions do NOT span an external Postgres DB or Stripe API! If your consumer writes to Postgres AND commits a Kafka offset, a crash between them causes duplicate or lost DB writes. Solution: <b>Idempotent consumer (<code>processed_events(event_id PK)</code>)</b> or the <b>Transactional Outbox Pattern</b>.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b><code>enable.auto.commit=false</code>:</b> Always use manual ack (<code>AckMode.MANUAL_IMMEDIATE</code>) AFTER processing succeeds; otherwise auto-commit loses messages on crash.</li>
        <li><b><code>max.poll.interval.ms</code> vs <code>max.poll.records</code>:</b> If processing a batch takes longer than <code>max.poll.interval.ms</code> (default 5m), the broker kicks the consumer out and triggers a rebalance storm! Lower <code>max.poll.records</code> or offload with pause/resume.</li>
        <li><b>Point-to-Point limit:</b> Because 1 partition maps to 1 consumer per group, you cannot scale beyond partition count without over-partitioning or decoupled worker threads with in-order key sharding.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "How do you achieve Point-to-Point (competing consumer queue) semantics in Kafka where each message is processed by only one instance of Service X?",
        opts: [
          "Give each instance of Service X a unique group.id",
          "Assign all instances of Service X the exact same group.id and ensure partition count >= instance count",
          "Set acks=0 on the producer",
          "Disable __consumer_offsets"
        ],
        correct: 1,
        explain: "Within a single Consumer Group (shared group.id), Kafka assigns each partition exclusively to one consumer instance, giving point-to-point load balancing."
      }
    ]
  },
  {
    id: "distributed-transactions",
    num: "26",
    title: "Handling Transactions Between Multiple Microservices",
    category: "DISTRIBUTED",
    icon: "🔄",
    tag: "Saga (Choreography vs Orchestration) · Transactional Outbox · CDC · No 2PC",
    content: `
      <p>In microservices with database-per-service, a single ACID transaction cannot span multiple services. <b>Two-Phase Commit (2PC / XA)</b> is avoided at scale because it holds distributed locks across network partitions, couples availability to the coordinator, and isn't supported by modern brokers/NoSQL stores. Instead, we use <b>Sagas + Transactional Outbox + Idempotency</b>.</p>

      <h3>1. Saga Pattern: Choreography vs Orchestration</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Aspect</th><th>Choreography (Event-Driven)</th><th>Orchestration (Central Coordinator / Temporal)</th></tr></thead>
          <tbody>
            <tr><td><b>Control Flow</b></td><td>Each service listens to events and emits next event</td><td>A Saga Orchestrator commands each step &amp; triggers compensations</td></tr>
            <tr><td><b>Best For</b></td><td>Simple 2–3 step flows</td><td>Complex 4+ step workflows with branching, timeouts &amp; visibility</td></tr>
            <tr><td><b>Risk</b></td><td>Cyclic dependencies &amp; hard-to-trace flow ("pinball architecture")</td><td>Orchestrator can become bloated if business logic leaks into it</td></tr>
          </tbody>
        </table>
      </div>

      <h3>2. Transactional Outbox Pattern (Solving Dual-Write!)</h3>
      <p><b>Dual-Write Bug:</b> Saving to Postgres and calling <code>kafkaTemplate.send()</code> are NOT atomic—if Kafka fails or the pod crashes between them, DB and Kafka drift permanently. <b>Outbox Fix:</b> Insert the domain row AND an <code>outbox_event</code> row in the <b>SAME local ACID DB transaction</b>. Then <b>Debezium CDC</b> (reading Postgres WAL) or a polling relay publishes the outbox event to Kafka with at-least-once delivery, while consumers deduplicate via a <code>processed_events</code> table.</p>

<pre class="code-block">@Transactional
public Order createOrder(CreateOrderCmd cmd) {
    // 1. Save domain entity in local ACID transaction
    Order order = orderRepo.save(Order.pending(cmd));

    // 2. Write event to outbox table in the SAME local DB transaction (NO dual-write!)
    outboxRepo.save(OutboxEvent.of(
        "Order",
        order.getId().toString(),
        "OrderCreated",
        serializer.toJson(new OrderCreatedPayload(order.getId(), cmd.amount()))
    ));
    return order; // Debezium CDC tails WAL -&gt; publishes to Kafka reliably!
}</pre>

      <h3>3. Designing Compensating Transactions &amp; Semantic Locks</h3>
      <ul>
        <li><b>Compensating Action != Undo:</b> You cannot "undo" a sent email or charged card—you emit a <i>semantic compensation</i> (<code>RefundPayment</code>, <code>ReleaseInventory</code>).</li>
        <li><b>Isolation Anomalies (Dirty Reads in Sagas):</b> Because Step 1 commits locally before Step 3 completes, use <b>Semantic Locks</b> (status = <code>PENDING_APPROVAL</code> / <code>RESERVED</code> instead of <code>CONFIRMED</code>) until the Saga finalizes, and make compensations <b>idempotent &amp; commutative</b> (handle out-of-order Cancel arriving before Reserve!).</li>
      </ul>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Pivot Transaction:</b> Every Saga has a point of no return (e.g., charging payment): steps <i>before</i> it are compensatable; steps <i>after</i> it must be retriable until they succeed.</li>
        <li><b>Always pair Outbox with Idempotent Consumers</b> because CDC/relay guarantees <i>at-least-once</i> delivery, not exactly-once.</li>
        <li><b>Temporal / AWS Step Functions</b> are production-grade orchestrators for long-running Sagas with built-in timers, retries, and audit histories.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Why does calling repository.save(order) followed by kafkaTemplate.send(event) inside @Transactional NOT guarantee atomicity?",
        opts: [
          "Spring disables Kafka inside @Transactional",
          "Database commit and Kafka network send are two separate systems (dual-write); a crash after DB commit or Kafka failure causes permanent inconsistency",
          "Kafka rejects JSON payloads inside transactions",
          "Debezium blocks @Transactional methods"
        ],
        correct: 1,
        explain: "Without XA (or Outbox), a DB commit succeeds while Kafka send fails (lost event), or Kafka sends before DB commit rolls back (phantom event). Transactional Outbox + CDC fixes this atomically."
      }
    ]
  },
  {
    id: "hibernate-n-plus-1",
    num: "27",
    title: "N+1 Problem in Hibernate / JPA (Detection, Fixes & Pagination Trap)",
    category: "DISTRIBUTED",
    icon: "🐢",
    tag: "LAZY/EAGER · JOIN FETCH · HHH90003004 OOM Trap · EntityGraph · BatchSize",
    content: `
      <p>The <b>N+1 Select Problem</b> occurs when fetching <code>N</code> parent entities executes <code>1</code> SQL query, and then accessing a lazy (or eager <code>@ManyToOne</code>/<code>@OneToMany</code>!) association triggers <code>N</code> additional SQL round-trips—turning a 5ms endpoint into 500ms+ under load.</p>

      <h3>Common Misconception: "Changing <code>FetchType.EAGER</code> Fixes N+1" — FALSE!</h3>
      <p><code>FetchType.EAGER</code> on JPQL queries (<code>SELECT o FROM Order o</code>) STILL triggers <b>N+1 queries</b> in Hibernate! Only <code>EntityManager.find()</code> joins EAGER associations automatically. Worse, EAGER loads unused associations everywhere.</p>

<pre class="code-block">// 1. BAD: Triggers 1 query for Orders + N queries for each order.getItems()!
List&lt;Order&gt; orders = orderRepo.findAll();
orders.forEach(o -&gt; o.getItems().size());

// 2. FIX A: JOIN FETCH (Best for non-paginated queries)
@Query("SELECT DISTINCT o FROM Order o JOIN FETCH o.items WHERE o.customerId = :cid")
List&lt;Order&gt; findWithItemsByCustomer(@Param("cid") Long cid);

// 3. FIX B: @EntityGraph (Clean declarative override without polluting JPQL)
@EntityGraph(attributePaths = {"items", "customer"})
List&lt;Order&gt; findByStatus(OrderStatus status);

// 4. FIX C: Safe PAGINATED Fix (Avoids HHH90003004 IN-MEMORY pagination OOM!)
// Step 1: Page ONLY parent IDs (or parents with @BatchSize(size = 50))
@BatchSize(size = 50) // or global: spring.jpa.properties.hibernate.default_batch_fetch_size=50
@OneToMany(mappedBy = "order", fetch = FetchType.LAZY)
private List&lt;OrderItem&gt; items;
// Fetching 100 orders -&gt; 1 query for orders + 2 IN(...) batch queries (50 IDs each) instead of 100 queries!

// 5. FIX D: DTO / Interface Projection (Best for read-heavy APIs — zero dirty-checking overhead!)
@Query("SELECT new com.app.OrderSummaryDto(o.id, o.total, COUNT(i)) " +
       "FROM Order o LEFT JOIN o.items i GROUP BY o.id, o.total")
Page&lt;OrderSummaryDto&gt; findOrderSummaries(Pageable pageable);</pre>

      <div class="callout-box">
        <strong class="callout-title">Critical 7–8 YOE Production Trap: <code>JOIN FETCH</code> + <code>Pageable</code> = <code>HHH90003004</code> OOM!</strong>
        Combining <code>JOIN FETCH</code> on a collection (<code>@OneToMany</code>) with <code>Pageable</code> forces Hibernate to log <code>HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory!</code> — it fetches the <b>ENTIRE TABLE into JVM memory</b> before slicing Page 1! Fix this with <b>2-query ID pagination</b> (fetch paged IDs first, then <code>JOIN FETCH WHERE o.id IN :ids</code>) or <b><code>default_batch_fetch_size</code></b>.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Always set <code>spring.jpa.open-in-view=false</code>:</b> Leaving OSIV enabled hides N+1 queries inside Jackson JSON serialization in controllers while pinning DB connections across slow network writes!</li>
        <li><b>Detect N+1 automatically in CI:</b> Use <code>datasource-proxy</code> / <code>vladmihalcea db-util</code> (<code>SQLStatementCountValidator</code>) in integration tests to fail builds if query count exceeds expected threshold.</li>
        <li><b>Multiple Bags Trap:</b> Fetching 2+ <code>List</code> collections via <code>JOIN FETCH</code> throws <code>MultipleBagFetchException</code>—use <code>Set</code>, split into 2 queries on the same persistence context, or use <code>@BatchSize</code>.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "What happens in Hibernate when you run a @Query with 'JOIN FETCH o.items' on a @OneToMany List alongside a Pageable parameter?",
        opts: [
          "Hibernate adds SQL LIMIT/OFFSET safely and returns exact pages",
          "Hibernate emits HHH90003004 and loads ALL matching rows into JVM memory to paginate in-memory, risking OOM",
          "Hibernate automatically switches to @BatchSize",
          "Spring throws PageableNotSupportedException"
        ],
        correct: 1,
        explain: "SQL LIMIT on a 1-to-N join limits child rows, not parent entities. Hibernate refuses to break entity multiplicity, drops LIMIT, loads the full result set into memory, and paginates in Java!"
      }
    ]
  },
  {
    id: "improve-api-latency",
    num: "28",
    title: "How Have You Improved API Response Time? (7–8 YOE Playbook)",
    category: "DISTRIBUTED",
    icon: "⚡",
    tag: "p95/p99 Profiling · Indexing · Caching · Parallel I/O · HikariCP · GC Tuning",
    content: `
      <p>Never jump straight to "I added Redis." At 7–8 YOE, show a <b>systematic, metrics-driven optimization loop</b>: Measure p95/p99 spans (APM/OpenTelemetry) -&gt; Eliminate wasteful work -&gt; Parallelize I/O -&gt; Cache smartly -&gt; Tune infra/JVM.</p>

      <h3>6 High-Impact Levers (With Real Metrics Story)</h3>
      <ol>
        <li><b>Database &amp; Query Optimization (Often 60–80% of Latency):</b>
          <ul>
            <li>Eliminate Hibernate N+1 queries; switch heavy read endpoints to <b>read-only DTO projections</b> (<code>@Transactional(readOnly = true)</code> skips dirty checking &amp; routes to read replicas).</li>
            <li>Add <b>composite &amp; covering indexes</b> (<code>EXPLAIN ANALYZE</code> to eliminate sequential scans &amp; heap fetches) and switch offset pagination (<code>OFFSET 100000</code>) to <b>keyset/cursor pagination</b>.</li>
          </ul>
        </li>
        <li><b>Parallelize Independent Downstream Calls:</b> Replace sequential REST/DB calls (<code>200ms + 250ms + 150ms = 600ms</code>) with <code>CompletableFuture.allOf()</code> (or Java 21 <b>Virtual Threads / Structured Concurrency</b>) so total wait = <code>max(250ms)</code>.</li>
        <li><b>Multi-Tier Caching + Stampede Protection:</b> L1 local Caffeine cache (sub-ms, tiny TTL) + L2 Redis cluster for hot read-heavy data. Use <code>MGET</code> pipelining instead of loops, and prevent cache stampedes with single-flight / probabilistic early expiration.</li>
        <li><b>Connection Pooling &amp; Keep-Alive:</b> Tune <b>HikariCP</b> (formula: <code>connections ≈ (core_count * 2) + effective_spindle_count</code>—avoid oversized 200-connection pools that thrash DB CPU!), enable HTTP/2 or persistent HTTP connection pools instead of new TLS handshakes per call.</li>
        <li><b>Payload &amp; Serialization:</b> Slim bloated JSON payloads (projection/GraphQL/field masks), enable <b>Gzip/Brotli</b> compression, or use <b>gRPC/Protobuf</b> internally.</li>
        <li><b>Async Offloading:</b> Move non-critical side effects (emails, audit logs, PDF gen, analytics) off the HTTP thread onto Kafka / SQS and return <code>202 Accepted</code> or fast <code>200 OK</code>.</li>
      </ol>

<pre class="code-block">// Parallel Fan-Out with Timeouts (Java 21 StructuredTaskScope / CompletableFuture)
public ProductDashboardDto getDashboard(long userId) {
    CompletableFuture&lt;Profile&gt; profileF = CompletableFuture
        .supplyAsync(() -&gt; profileClient.get(userId), ioExecutor)
        .orTimeout(300, TimeUnit.MILLISECONDS);

    CompletableFuture&lt;List&lt;Order&gt;&gt; ordersF = CompletableFuture
        .supplyAsync(() -&gt; orderService.recent(userId), ioExecutor)
        .orTimeout(400, TimeUnit.MILLISECONDS)
        .exceptionally(ex -&gt; List.of()); // Graceful degradation on non-critical panel!

    CompletableFuture.allOf(profileF, ordersF).join();
    return new ProductDashboardDto(profileF.join(), ordersF.join());
}</pre>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Measure p95 &amp; p99, not average latency:</b> Averages hide tail-latency spikes caused by GC pauses, Hikari pool starvation, or cold caches.</li>
        <li><b>Always bound async fan-out with per-call timeouts</b> and a dedicated bounded executor (never block <code>ForkJoinPool.commonPool()</code> with HTTP/JDBC I/O!).</li>
        <li><b>Smaller DB pools often run faster:</b> PostgreSQL/MySQL degrade via lock &amp; context-switch contention when Hikari pool size is set blindly to 100+ per pod across 20 pods.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Why should you NEVER execute blocking HTTP or JDBC calls inside CompletableFuture.supplyAsync(fn) without passing a custom Executor?",
        opts: [
          "CompletableFuture rejects JDBC drivers",
          "It defaults to ForkJoinPool.commonPool() (sized to CPU cores - 1), starving all parallel streams and async tasks across the JVM",
          "It runs sequentially on the main thread",
          "It disables JVM JIT compilation"
        ],
        correct: 1,
        explain: "ForkJoinPool.commonPool() is sized for CPU-bound tasks (cores - 1). Blocking I/O threads on it starves the entire JVM's shared async pool. Always pass a dedicated I/O Executor (or VirtualThreadPerTaskExecutor in Java 21)."
      }
    ]
  }
);
