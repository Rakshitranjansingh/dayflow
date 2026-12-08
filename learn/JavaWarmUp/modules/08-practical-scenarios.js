window.javaWarmUpData = window.javaWarmUpData || [];

window.javaWarmUpData.push(
  {
    id: "scenario-1-concurrenthashmap-cache-stampede",
    num: "S01",
    title: "Scenario 1: Redis Down + Cache Stampede Crashing Downstream Postgres",
    category: "SCENARIOS",
    icon: "🔥",
    tag: "Practical Scenario · Caching · Single-Flight · Circuit Breaker",
    content: `
      <div class="scenario-box">
        <b>Production Scenario:</b> At peak flash sale (15,000 RPS), a hot product key expires in Redis simultaneously across 40 pods (or Redis briefly restarts). All 15,000 requests miss the cache and slam PostgreSQL with the exact same heavy join query, saturating HikariCP and crashing the DB. How do you fix this in Java?
      </div>
      <h3>7–8 YOE Solution</h3>
      <ol>
        <li><b>Single-Flight / Request Coalescing:</b> Within each JVM pod, coalesce concurrent misses for the same key using <code>ConcurrentHashMap&lt;String, CompletableFuture&lt;T&gt;&gt;</code> (or Caffeine <code>LoadingCache</code>) so only 1 thread per pod hits the DB while others await the same future.</li>
        <li><b>Distributed Lock + Stale-While-Revalidate (SWV):</b> Store soft-TTL inside the cached payload; when soft-TTL expires, 1 background winner refreshes via Redis <code>SET NX EX</code> while other callers immediately get slightly stale data!</li>
        <li><b>Jittered TTL + Circuit Breaker + Bulkhead:</b> Add random ±15% jitter to Redis TTLs so keys never expire together, and wrap DB fallback with a Resilience4j Semaphore Bulkhead.</li>
      </ol>
<pre class="code-block">private final ConcurrentHashMap&lt;String, CompletableFuture&lt;Product&gt;&gt; inFlight = new ConcurrentHashMap&lt;&gt;();

public Product getProductCoalesced(String id) {
    Product cached = redis.get(id);
    if (cached != null) return cached;

    // Single-flight per JVM: only ONE DB query per key even under 1,000 concurrent threads!
    CompletableFuture&lt;Product&gt; future = inFlight.computeIfAbsent(id, k -&gt;
        CompletableFuture.supplyAsync(() -&gt; {
            try {
                Product p = dbRepo.findDetailed(k);
                redis.setWithJitteredTtl(k, p, Duration.ofMinutes(10), 0.15);
                return p;
            } finally {
                inFlight.remove(k);
            }
        }, ioExecutor)
    );
    return future.join();
}</pre>
      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li>Never execute blocking DB calls directly inside <code>computeIfAbsent</code> without async wrapping or releasing fast; here <code>supplyAsync</code> returns the <code>CompletableFuture</code> immediately so the CHM bin isn't locked during I/O!</li>
        <li>Always remove the key in <code>finally</code> so a transient DB exception doesn't poison the <code>inFlight</code> map forever.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Why does the single-flight pattern above return CompletableFuture.supplyAsync(...) inside computeIfAbsent instead of calling dbRepo.findDetailed(k) directly inside computeIfAbsent?",
        opts: [
          "ConcurrentHashMap forbids DB drivers",
          "Calling blocking I/O directly inside computeIfAbsent holds the CHM bucket synchronized lock for the entire DB query, blocking unrelated keys in the same bucket",
          "supplyAsync bypasses PostgreSQL locks",
          "computeIfAbsent cannot return domain objects"
        ],
        correct: 1,
        explain: "In Java 8+ ConcurrentHashMap, computeIfAbsent holds the bucket monitor lock while the lambda executes. Returning a CompletableFuture finishes the lambda in nanoseconds so no lock is held during DB I/O."
      }
    ]
  },
  {
    id: "scenario-2-kafka-poison-pill-rebalance",
    num: "S02",
    title: "Scenario 2: Kafka Consumer Group Stuck in Infinite Rebalance Loop & Poison Pill",
    category: "SCENARIOS",
    icon: "🚨",
    tag: "Practical Scenario · Kafka · max.poll.interval.ms · Deserialization · DLQ",
    content: `
      <div class="scenario-box">
        <b>Production Scenario:</b> A producer accidentally publishes a malformed JSON message to topic <code>payments.events</code>. Immediately, your Spring Boot consumer group stops making progress—logs show endless <code>SerializationException</code> restarts, or another partition takes 6 minutes per batch and triggers constant consumer group rebalances. Diagnose &amp; resolve both!
      </div>
      <h3>7–8 YOE Root Cause &amp; Fix</h3>
      <ul>
        <li><b>Cause 1 (Poison Pill):</b> Standard <code>JsonDeserializer</code> throws <i>before</i> entering <code>@KafkaListener</code>, so the offset never advances and the consumer polls the exact same offset forever. <b>Fix:</b> Wrap with Spring Kafka <code>ErrorHandlingDeserializer</code> + <code>DeadLetterPublishingRecoverer</code> so unparseable records are routed straight to <code>payments.events.DLT</code> with original headers/stacktrace!</li>
        <li><b>Cause 2 (Rebalance Storm):</b> A batch of 500 slow records took 6 minutes (&gt; <code>max.poll.interval.ms</code> default 300s), so the broker assumed the consumer died and revoked partitions repeatedly. <b>Fix:</b> Lower <code>max.poll.records</code> (e.g., from 500 to 50), switch to <code>CooperativeStickyAssignor</code>, and enable <code>group.instance.id</code>.</li>
      </ul>
<pre class="code-block">// application.yml: Poison-Pill Safe Deserializer + Bounded Poll Batch
spring:
  kafka:
    consumer:
      enable-auto-commit: false
      max-poll-records: 50
      properties:
        max.poll.interval.ms: 300000
        partition.assignment.strategy: org.apache.kafka.clients.consumer.CooperativeStickyAssignor
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer</pre>
      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li>Never retry non-transient errors (<code>DeserializationException</code>, <code>NullPointerException</code>, <code>400 Bad Request</code>)—send directly to DLT.</li>
        <li>Ensure <code>max.poll.records * worst_case_record_processing_ms &lt; max.poll.interval.ms</code> with 2x headroom.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Why doesn't a try/catch block inside @KafkaListener catch a malformed JSON payload error?",
        opts: [
          "Kafka compresses JSON payloads",
          "Value deserialization happens inside KafkaConsumer.poll() BEFORE the Spring listener method is ever invoked",
          "@KafkaListener ignores try/catch blocks",
          "Offsets auto-commit before deserialization"
        ],
        correct: 1,
        explain: "The ConsumerRecord deserializer executes during poll() inside the Kafka client loop. Without ErrorHandlingDeserializer, the exception bypasses the listener and leaves the offset uncommitted."
      }
    ]
  },
  {
    id: "scenario-3-duplicate-payment-webhook",
    num: "S03",
    title: "Scenario 3: Preventing Double Charges Under Network Retries & Concurrent Webhooks",
    category: "SCENARIOS",
    icon: "💳",
    tag: "Practical Scenario · Idempotency · Unique Constraint · Optimistic Locking",
    content: `
      <div class="scenario-box">
        <b>Production Scenario:</b> A mobile user double-taps "Pay" on flaky 4G, AND Stripe sends the <code>payment.succeeded</code> webhook twice concurrently 5ms apart. How do you guarantee the user is charged once and order inventory is deducted once?
      </div>
      <h3>7–8 YOE Multi-Layer Defense</h3>
      <ol>
        <li><b>Idempotency Key at Edge + DB Unique Constraint:</b> Client sends <code>Idempotency-Key: &lt;uuid&gt;</code>. Never rely on a "select-then-insert" check in Java (race condition under 5ms concurrent requests!). Rely on a PostgreSQL <code>UNIQUE(idempotency_key)</code> constraint or atomic <code>INSERT ... ON CONFLICT DO NOTHING RETURNING ...</code>.</li>
        <li><b>State Machine Guard + Optimistic Locking (<code>@Version</code>):</b> Update order only when current status matches expected transition: <code>UPDATE orders SET status = 'PAID', version = version + 1 WHERE id = ? AND status = 'PENDING' AND version = ?</code>. If <code>rowsUpdated == 0</code>, another thread/webhook already transitioned it!</li>
        <li><b>Forward Idempotency Key to Downstream Gateway:</b> Pass the same deterministic key (e.g., <code>orderId</code>) to Stripe's <code>Idempotency-Key</code> header so even if our pod crashes right after Stripe charges, retrying won't double-charge.</li>
      </ol>
<pre class="code-block">@Transactional
public PaymentOutcome processWebhook(String eventId, Long orderId) {
    // Atomic deduplication via primary/unique key in processed_webhooks(event_id)
    int inserted = webhookRepo.insertIfAbsent(eventId); // INSERT ... ON CONFLICT DO NOTHING
    if (inserted == 0) {
        return PaymentOutcome.ALREADY_PROCESSED;
    }

    int updated = orderRepo.transitionToPaidIfPending(orderId);
    if (updated == 0) {
        throw new InvalidStateTransitionException("Order not in PENDING state: " + orderId);
    }
    return PaymentOutcome.APPLIED;
}</pre>
      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Application-level <code>if (!existsById)</code> is NEVER thread-safe</b> across pods without a DB unique constraint or serializable lock.</li>
        <li><b>Forward idempotency keys end-to-end</b> to third-party APIs (Stripe/Adyen) and downstream Kafka events.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Two concurrent webhooks for the same eventId arrive 2ms apart on two Kubernetes pods. Why does 'if (!repo.existsById(id)) { repo.save(new Event(id)); }' fail?",
        opts: [
          "Spring Data JPA caches existsById",
          "Both pods read existsById == false simultaneously (TOCTOU race) before either commits, unless backed by a DB unique constraint / ON CONFLICT",
          "PostgreSQL ignores primary keys across pods",
          "Transactional annotations fail on 2ms intervals"
        ],
        correct: 1,
        explain: "Check-then-act across two separate queries has a classic Time-Of-Check to Time-Of-Use (TOCTOU) race. Atomic INSERT ... ON CONFLICT DO NOTHING (or catching DataIntegrityViolationException) delegates mutual exclusion to the DB."
      }
    ]
  },
  {
    id: "scenario-4-memory-leak-thread-dump",
    num: "S04",
    title: "Scenario 4: Spring Boot Pod OOMs Every 12 Hours — Step-by-Step Diagnosis",
    category: "SCENARIOS",
    icon: "🔬",
    tag: "Practical Scenario · JVM Diagnostics · Heap Dump · Unbounded Map/ThreadLocal",
    content: `
      <div class="scenario-box">
        <b>Production Scenario:</b> A Java 17 microservice runs fine after deployment, then Old Gen memory climbs steadily in Grafana until Full GCs spike CPU to 100% and Kubernetes kills it with <code>OOMKilled (Exit 137)</code> every 12 hours. Walk through your exact investigation and common culprits.
      </div>
      <h3>7–8 YOE Diagnostic Runbook</h3>
      <ol>
        <li><b>Check Exit 137 Type:</b> Was it JVM Heap OOM (<code>java.lang.OutOfMemoryError: Java heap space</code>) or Native/OS Container OOM (Direct ByteBuffers, Metaspace, thread stacks exceeding cgroup limit)? Always set <code>-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps</code> and <code>-XX:MaxRAMPercentage=75.0</code> (leaving 25% for Metaspace, CodeCache, Direct memory, OS).</li>
        <li><b>Capture Live Histogram Before Crash:</b> Run <code>jcmd &lt;pid&gt; GC.class_histogram</code> or capture heap dump via <code>jcmd &lt;pid&gt; GC.heap_dump /tmp/heap.hprof</code> and analyze Dominator Tree in <b>Eclipse MAT</b>.</li>
        <li><b>Top Culprits in Java Backends:</b>
          <ul>
            <li>Unbounded <code>HashMap</code> / <code>ConcurrentHashMap</code> used as an in-memory cache without eviction (fix: Caffeine <code>maximumSize + expireAfterWrite</code>).</li>
            <li><code>ThreadLocal</code> in pooled Tomcat/Executor threads without <code>try { ... } finally { tl.remove(); }</code>.</li>
            <li>Hibernate <code>JOIN FETCH</code> + <code>Pageable</code> loading whole tables, or streaming 1M rows via <code>findAll()</code> instead of keyset/cursor streaming.</li>
            <li>Unclosed streams/Netty <code>ByteBuf</code> leaks (off-heap native OOM).</li>
          </ul>
        </li>
      </ol>
      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Exit Code 137 != Java Heap OOM always:</b> If JVM <code>-Xmx</code> is set to 95% of pod RAM, native allocations (Netty DirectBuffer, JNI, thread stacks) push RSS over the K8s cgroup limit and trigger Linux OOM killer!</li>
        <li><b>Always pair <code>ThreadLocal.set()</code> with <code>finally { remove(); }</code></b>—pooled worker threads live forever.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "A container has a 2GB Kubernetes memory limit and JVM is configured with -Xmx1950m. Why might Kubernetes kill the pod with Exit 137 even when JVM Heap usage is only 1.6GB?",
        opts: [
          "Java heap shrinks automatically at 1.6GB",
          "JVM also uses non-heap memory (Metaspace, Thread Stacks, CodeCache, Direct ByteBuffers), pushing total process RSS past the 2GB cgroup limit",
          "Kubernetes caps heap at 50% regardless of -Xmx",
          "G1GC disables garbage collection above 1.5GB"
        ],
        correct: 1,
        explain: "Total container RSS = Heap + Metaspace + Thread Stacks + JIT CodeCache + Direct/Native memory. Leaving only 50MB headroom causes the Linux kernel OOM killer to send SIGKILL (Exit 137). Use -XX:MaxRAMPercentage=70-75."
      }
    ]
  },
  {
    id: "scenario-5-deadlock-db-and-java",
    num: "S05",
    title: "Scenario 5: Fixing a Production Deadlock (Java Locks & Database Row Locks)",
    category: "SCENARIOS",
    icon: "🔒",
    tag: "Practical Scenario · Lock Ordering · jstack · PostgreSQL Deadlock",
    content: `
      <div class="scenario-box">
        <b>Production Scenario:</b> During concurrent wallet transfers between two users (<code>transfer(A -&gt; B)</code> and <code>transfer(B -&gt; A)</code> happening simultaneously), requests hang (Java lock deadlock) OR PostgreSQL throws <code>ERROR: deadlock detected</code>. How do you reproduce, diagnose, and permanently eliminate it?
      </div>
      <h3>7–8 YOE Solution: Canonical Lock Ordering</h3>
      <p>Deadlock requires all 4 Coffman conditions (Mutual Exclusion, Hold &amp; Wait, No Preemption, Circular Wait). Breaking <b>Circular Wait</b> via deterministic <b>Canonical Lock Ordering</b> eliminates deadlocks permanently in both Java and SQL!</p>
<pre class="code-block">// 1. Java In-Memory Transfer: Order locks by unique account ID (tie-breaker if same hash!)
public void transfer(Account from, Account to, long amount) {
    if (from.getId() == to.getId()) return;
    Account first  = from.getId() &lt; to.getId() ? from : to;
    Account second = from.getId() &lt; to.getId() ? to : from;

    synchronized (first) {
        synchronized (second) {
            from.debit(amount);
            to.credit(amount);
        }
    }
}

// 2. Database Row Locks (PostgreSQL / MySQL): Lock BOTH rows in deterministic ASC ID order!
-- Transaction 1 &amp; 2 BOTH acquire locks in ascending account_id order:
SELECT id, balance FROM accounts
WHERE id IN (:fromId, :toId)
ORDER BY id ASC
FOR UPDATE;</pre>
      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>In Java, diagnose with <code>jcmd &lt;pid&gt; Thread.print</code> (or <code>jstack</code>):</b> HotSpot explicitly reports <code>Found 1 Java-level deadlock</code> with exact monitor addresses and thread stacks.</li>
        <li><b>In SQL, never run two separate <code>SELECT ... FOR UPDATE</code> in arbitrary caller order:</b> Use a single <code>WHERE id IN (...) ORDER BY id ASC FOR UPDATE</code>!</li>
        <li><b>Tie-breaker rule:</b> If ordering Java objects by <code>System.identityHashCode</code>, handle rare hash collisions with a global tie-breaker lock!</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Two concurrent transactions transfer money in opposite directions: Tx1 (A->B) and Tx2 (B->A). Which SQL pattern prevents PostgreSQL deadlocks?",
        opts: [
          "Lock sender first, then receiver",
          "Acquire pessimistic row locks in a single query with ORDER BY id ASC FOR UPDATE",
          "Switch isolation level to READ UNCOMMITTED",
          "Disable foreign keys"
        ],
        correct: 1,
        explain: "Locking both accounts sorted by id ASC guarantees Tx1 and Tx2 always lock the lower ID first, breaking circular wait and making deadlocks impossible."
      }
    ]
  },
  {
    id: "scenario-6-virtual-threads-pinning",
    num: "S06",
    title: "Scenario 6: Migrating to Java 21 Virtual Threads Made Latency WORSE!",
    category: "SCENARIOS",
    icon: "🚀",
    tag: "Practical Scenario · Virtual Threads · Carrier Pinning · ReentrantLock",
    content: `
      <div class="scenario-box">
        <b>Production Scenario:</b> You flipped <code>spring.threads.virtual.enabled=true</code> on Java 21 in a microservice calling a legacy JDBC driver and an internal SDK. Under load, throughput actually <i>dropped</i> and p99 latency spiked. Why, and how do you fix it?
      </div>
      <h3>7–8 YOE Root Cause &amp; Fix</h3>
      <ol>
        <li><b>Carrier Thread Pinning (JDK 21–23):</b> Virtual threads mount onto a small pool of OS Carrier threads (<code>ForkJoinPool</code> sized to CPU cores). If a virtual thread executes blocking I/O (JDBC socket read, HTTP wait) <i>inside</i> a <code>synchronized</code> block or native JNI frame, it <b>pins</b> the OS carrier thread instead of unmounting! With 8 CPU cores, 8 pinned calls freeze the whole JVM. (Note: Fixed in JDK 24 via JEP 491, but critical in JDK 21!)</li>
        <li><b>Diagnostic Flag:</b> Run with <code>-Djdk.tracePinnedThreads=full</code> (or JFR event <code>jdk.VirtualThreadPinned</code>) to pinpoint exact stack traces.</li>
        <li><b>Fixes:</b> Replace <code>synchronized</code> around I/O with <code>ReentrantLock</code>; upgrade older MySQL/Postgres JDBC drivers &amp; Apache HttpClient that held <code>synchronized</code> locks during socket reads; NEVER pool virtual threads (create 1 per task) and control DB concurrency with a <code>Semaphore</code> instead of thread-pool caps!</li>
      </ol>
      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Virtual threads accelerate I/O-bound waiting, NOT CPU-bound math:</b> Using virtual threads for heavy encryption/video encoding adds overhead without benefit.</li>
        <li><b>Memory pitfall:</b> Don't combine virtual threads with large <code>ThreadLocal</code> byte buffers—100,000 virtual threads * 1MB ThreadLocal = 100GB OOM! Use Java 21+ <code>ScopedValue</code>.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "In Java 21, why can a legacy synchronized block wrapping a JDBC call degrade throughput severely under Virtual Threads?",
        opts: [
          "Virtual Threads throw UnsupportedOperationException on synchronized",
          "Blocking inside synchronized pins the underlying OS carrier thread (pre-JDK 24), starving other virtual threads from running on that CPU core",
          "JDBC refuses connections from Virtual Threads",
          "Virtual Threads disable HikariCP"
        ],
        correct: 1,
        explain: "In JDK 21, a virtual thread blocked inside synchronized cannot unmount from its OS carrier thread, shrinking concurrency down to the number of CPU cores."
      }
    ]
  },
  {
    id: "scenario-7-rate-limiter-redis",
    num: "S07",
    title: "Scenario 7: Designing a Distributed Rate Limiter (100 req/min per User) in Java",
    category: "SCENARIOS",
    icon: "🚦",
    tag: "Practical Scenario · Token Bucket / Sliding Window · Redis Lua Atomicity",
    content: `
      <div class="scenario-box">
        <b>Production Scenario:</b> Your public API runs across 25 Spring Boot pods behind an ALB. You must enforce <code>100 requests/minute per API Key</code> accurately without race conditions, boundary bursts (200 requests in 2 seconds at 00:59–01:01), or taking down the API if Redis blips.
      </div>
      <h3>7–8 YOE Architecture &amp; Atomic Redis Lua</h3>
      <ul>
        <li><b>Why Fixed Window Fails:</b> 100 requests at <code>00:59.9</code> + 100 requests at <code>01:00.1</code> = 200 requests in 0.2s! Use <b>Sliding Window Log/Counter</b> or <b>Token Bucket</b>.</li>
        <li><b>Why Redis <code>GET</code> + <code>INCR</code> in Java Fails:</b> Non-atomic across 25 pods. Execute the check-and-increment atomically in a single <b>Redis Lua script</b> (single-threaded execution in Redis).</li>
        <li><b>Fail-Open Fallback:</b> Wrap Redis calls with a fast timeout (20ms) + Circuit Breaker; if Redis is unreachable for non-billing endpoints, fail-open with a conservative local Caffeine bucket so customers aren't locked out by a cache outage.</li>
      </ul>
<pre class="code-block">-- Atomic Sliding Window Counter in Redis Lua (executed via StringRedisTemplate.execute)
-- KEYS[1] = rate_limit:{apiKey}, ARGV[1] = nowMs, ARGV[2] = windowMs (60000), ARGV[3] = limit (100)
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])

redis.call('ZREMRANGEBYSCORE', key, 0, now - window)
local count = redis.call('ZCARD', key)
if count &lt; limit then
    redis.call('ZADD', key, now, now .. ':' .. math.random(1000000))
    redis.call('PEXPIRE', key, window)
    return 1 -- Allowed
end
return 0 -- 429 Too Many Requests (return Retry-After header)</pre>
      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li>Return standard HTTP <code>429 Too Many Requests</code> with <code>X-RateLimit-Remaining</code> and <code>Retry-After</code> headers.</li>
        <li>For extreme scale (millions of RPS), avoid storing per-request ZSET members (memory heavy); use a <b>Token Bucket</b> storing only 2 numbers (<code>tokens, last_refill_ts</code>) in a Redis Hash via Lua!</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Why is executing rate-limit logic inside a single Redis Lua script preferred over calling Redis ZREMRANGEBYSCORE, ZCARD, and ZADD sequentially from Java?",
        opts: [
          "Lua compresses strings automatically",
          "Redis executes a Lua script atomically in 1 network round-trip without interleaving commands from other pods",
          "Java cannot call ZADD",
          "Lua bypasses Redis memory limits"
        ],
        correct: 1,
        explain: "Running 3 separate Redis commands from Java incurs 3 network RTTs and allows race conditions between pods; a Lua script is atomic and takes 1 RTT."
      }
    ]
  },
  {
    id: "scenario-8-zero-downtime-migration-bq-aws",
    num: "S08",
    title: "Scenario 8: Zero-Downtime Cloud + DB Cutover (GCP Function -> AWS Lambda & BigQuery)",
    category: "SCENARIOS",
    icon: "🌉",
    tag: "Practical Scenario · Shadow Traffic · BigQuery Quota · Lambda SnapStart",
    content: `
      <div class="scenario-box">
        <b>Production Scenario:</b> Your company is migrating an analytics ingestion pipeline from a GCP Cloud Function (triggered by Pub/Sub, running row-by-row DML updates into BigQuery) to AWS Lambda (triggered by SQS, writing into BigQuery cross-cloud or Redshift/S3). You are hitting BigQuery DML quota errors AND cannot lose or duplicate events during cutover. How do you execute?
      </div>
      <h3>7–8 YOE Execution Plan</h3>
      <ol>
        <li><b>Fix the Architecture First (Don't Lift-and-Shift Broken DML):</b> Instead of Lambda firing individual BigQuery <code>UPDATE</code>s, have Lambda buffer/batch events (SQS batch size 100 + batching window, or Kinesis Firehose -&gt; S3 -&gt; BigQuery Storage Write API / staged <code>MERGE</code> every 5 minutes).</li>
        <li><b>AWS Lambda Adaptation:</b> Implement <code>RequestHandler&lt;SQSEvent, SQSBatchResponse&gt;</code> for partial-batch failure reporting, enable <b>SnapStart</b> for Java 21 cold starts, store GCP service-account credentials or STS workload identity federation cleanly in <b>AWS Secrets Manager</b> (never long-lived static JSON keys if OIDC/Workload Identity Federation is available!).</li>
        <li><b>Zero-Downtime Cutover:</b> Run <b>Dual-Ingest / Shadow Mode</b> to a staging BigQuery table comparing row counts &amp; checksums (<code>FARM_FINGERPRINT</code>), enable idempotent <code>MERGE</code> on <code>event_id</code> so overlap produces zero duplicates, shift 10% -&gt; 50% -&gt; 100% producer routing, and drain GCP Pub/Sub backlog before decommissioning.</li>
      </ol>
      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Workload Identity Federation:</b> AWS Lambda can exchange its AWS IAM role OIDC token for short-lived GCP tokens—eliminating static GCP service account JSON keys!</li>
        <li><b>Idempotent <code>MERGE</code> makes cutover overlap safe:</b> You can briefly run both pipelines in parallel during migration without corrupting analytics counts.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "How can an AWS Lambda securely authenticate to GCP BigQuery without storing a static GCP Service Account JSON key file?",
        opts: [
          "Hardcode the JSON key in Java source code",
          "Use GCP Workload Identity Federation so AWS IAM credentials exchange for short-lived GCP OAuth tokens via STS",
          "Disable BigQuery authentication for AWS IPs",
          "Pass the key in HTTP GET query params"
        ],
        correct: 1,
        explain: "GCP Workload Identity Federation trusts AWS IAM identities via OIDC/STS token exchange, removing the security risk of static exported private keys."
      }
    ]
  },
  {
    id: "scenario-9-hikari-exhaustion-osiv",
    num: "S09",
    title: "Scenario 9: HikariCP Pool Exhaustion Under Slow Downstream Payment Gateway",
    category: "SCENARIOS",
    icon: "🩸",
    tag: "Practical Scenario · HikariCP · OSIV · @Transactional Scope · Connection Leak",
    content: `
      <div class="scenario-box">
        <b>Production Scenario:</b> Your Spring Boot service starts throwing <code>HikariPool-1 - Connection is not available, request timed out after 30000ms</code> whenever a third-party KYC/Payment API slows down—even though PostgreSQL CPU is only at 15%! Why is the DB connection pool starving when the DB itself isn't busy?
      </div>
      <h3>7–8 YOE Root Cause &amp; Fix</h3>
      <ol>
        <li><b>External HTTP Call Inside <code>@Transactional</code>:</b> Putting <code>restClient.post(...)</code> inside a <code>@Transactional</code> method holds a scarce PostgreSQL connection idle for the entire 5–10s HTTP wait! With 20 Hikari connections, just 20 slow HTTP calls freeze the entire app.</li>
        <li><b>OSIV (<code>open-in-view=true</code> by default!):</b> Spring Boot keeps the Hibernate Session &amp; JDBC connection open across the <i>entire HTTP controller + JSON serialization phase</i>—even for endpoints that aren't transactional!</li>
        <li><b>Fixes:</b> Set <code>spring.jpa.open-in-view=false</code>, NEVER call external HTTP/Kafka inside <code>@Transactional</code> (split into: TX1 save <code>PENDING</code> -&gt; external HTTP call -&gt; TX2 update <code>CONFIRMED</code>, or Transactional Outbox), and enable <code>spring.datasource.hikari.leak-detection-threshold=5000</code> in staging/prod!</li>
      </ol>
<pre class="code-block">// BAD: Holds DB connection open for 10s while waiting on external HTTP!
@Transactional
public void processCheckout(OrderReq req) {
    orderRepo.save(Order.pending(req));
    stripeClient.charge(req); // &lt;-- External network I/O holding Postgres lock &amp; connection!
}

// GOOD: Short DB transactions + No HTTP I/O holding JDBC connections!
public void processCheckoutSafe(OrderReq req) {
    Order order = txTemplate.execute(s -&gt; orderRepo.save(Order.pending(req))); // &lt;5ms DB conn
    PaymentRes res = stripeClient.charge(order.getId(), req);                 // 0 DB conns held!
    txTemplate.executeWithoutResult(s -&gt; orderRepo.markPaid(order.getId(), res.txId()));
}</pre>
      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Keep <code>@Transactional</code> strictly around local DB operations</b>—never wrap HTTP calls, file uploads, or <code>Thread.sleep</code> inside a transaction.</li>
        <li><b>Use <code>TransactionTemplate</code></b> for fine-grained programmatic transactions instead of large <code>@Transactional</code> service methods.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Why does disabling spring.jpa.open-in-view=false improve HikariCP connection availability under heavy traffic?",
        opts: [
          "It doubles the HikariCP maximum-pool-size automatically",
          "It stops Spring from holding a JDBC connection open during view rendering / slow client JSON streaming after the @Transactional service method returns",
          "It disables PostgreSQL MVCC",
          "It converts all queries to Redis"
        ],
        correct: 1,
        explain: "With OSIV enabled, the EntityManager keeps its JDBC connection checked out until the HTTP response finishes writing, tying DB pool capacity to slow network clients."
      }
    ]
  },
  {
    id: "scenario-10-saga-compensation-failure",
    num: "S10",
    title: "Scenario 10: Saga Compensation Fails Halfway — Recovering Without Corrupted Money",
    category: "SCENARIOS",
    icon: "🧯",
    tag: "Practical Scenario · Saga · Idempotent Compensation · Reconciliation",
    content: `
      <div class="scenario-box">
        <b>Production Scenario:</b> In a 3-step Travel Booking Saga (<code>ReserveFlight -&gt; ChargeCard -&gt; BookHotel</code>), Flight succeeds, Card succeeds, Hotel fails—and while compensating <code>RefundCard</code>, the Payment Gateway returns <code>503 Service Unavailable</code>! How do you guarantee the customer isn't left un-refunded?
      </div>
      <h3>7–8 YOE Production Solution</h3>
      <ol>
        <li><b>Compensating Transactions Must Be Retriable Until Success (Backward Recovery):</b> Unlike forward steps that can abort, once a Saga enters compensation mode, compensations MUST succeed eventually. Persist the Saga state machine in durable storage (Temporal workflow or Postgres Saga state table + Outbox).</li>
        <li><b>Exponential Backoff + DLQ + Human Escalation Alert:</b> Retry <code>RefundCard</code> with exponential backoff using a deterministic <code>Idempotency-Key: "refund-" + sagaId</code>. If retries exhaust (e.g., after 1 hour), park the Saga in <code>COMPENSATION_FAILED</code>, emit a high-severity PagerDuty alert, and expose an automated/admin replay queue.</li>
        <li><b>Nightly Settlement Reconciliation Job:</b> Never trust event flows alone for financial systems—run a scheduled reconciliation job comparing internal Saga ledger state vs Stripe settlement reports to auto-detect and heal any discrepancy!</li>
      </ol>
      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Forward steps may fail and roll back; compensation steps MUST be idempotent and retried indefinitely (or escalated)</b> until settled.</li>
        <li><b>Every financial/inventory distributed workflow needs a reconciliation safety net</b> as the ultimate source of truth.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "In a Saga pattern, what happens if a compensating transaction (e.g., RefundPayment) fails transiently?",
        opts: [
          "You roll back the failed compensation and leave the customer charged",
          "You persist Saga state and retry the idempotent compensation until it succeeds (or alert/DLQ for manual intervention), backed by reconciliation",
          "You use 2PC across the payment gateway",
          "You ignore the failure and mark the booking successful"
        ],
        correct: 1,
        explain: "Compensating actions are part of backward recovery and cannot simply be abandoned; they must be idempotent, durably persisted, retried until completion, and audited via reconciliation."
      }
    ]
  }
);
