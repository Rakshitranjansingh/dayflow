window.javaWarmUpData = window.javaWarmUpData || [];

window.javaWarmUpData.push(
  {
    id: "current-project-walkthrough",
    num: "32",
    title: "Project Discussion — Walkthrough of Your Current Project, Flow & Role",
    category: "CAREER",
    icon: "🏗️",
    tag: "3-Min Executive Pitch · End-to-End Flow · Trade-Offs · Ownership",
    content: `
      <p>At 7–8 YOE, interviewers use the project walkthrough to assess whether you were a <b>ticket-taker</b> or an <b>architecture owner</b>. Never start with "My project uses React, Spring Boot, and MySQL." Start with <b>Business Context &amp; Scale</b>, walk through the <b>End-to-End Request/Event Flow</b>, highlight <b>Your Specific Ownership</b>, and dive into <b>2 Hard Trade-offs / Production Incidents</b>.</p>

      <h3>The 5-Part Senior Walkthrough Blueprint (3–5 Min Initial Pitch)</h3>
      <ol>
        <li><b>Context &amp; Scale (30s):</b> What problem it solves, traffic profile (e.g., <i>"High-throughput Order &amp; Settlement Platform handling ~40M events/day, peak 5k RPS, 99.95% SLA, p99 &lt; 180ms"</i>).</li>
        <li><b>End-to-End Architecture Flow (90s):</b> Trace a request from Edge (API Gateway / Auth / Rate Limiter) -&gt; Core Service (Spring Boot / Java 17/21) -&gt; Sync/Async boundary (DB + Transactional Outbox -&gt; Kafka -&gt; Downstream Workers -&gt; Cache / Analytics).</li>
        <li><b>Your Exact Role (60s):</b> Separate <i>"what the team built"</i> from <i>"what I personally designed, implemented, and owned"</i> (e.g., partitioning strategy, Saga failure recovery, N+1/p99 latency reduction, mentoring 4 engineers, on-call runbooks).</li>
        <li><b>Hardest Engineering Trade-off (45s):</b> Example: Choosing <i>Eventual Consistency + Outbox + Idempotency</i> over distributed locks/2PC, or <i>Redis Lua sliding window</i> vs centralized DB locks.</li>
        <li><b>Measurable Impact (15s):</b> Concrete numbers (e.g., <i>"Cut p99 API latency from 620ms to 110ms, eliminated duplicate webhook charges, reduced BigQuery/RDS cost by 35%"</i>).</li>
      </ol>

<pre class="code-block">// Reference Flow Diagram to Sketch on Whiteboard / Excalidraw:
[Client / Mobile]
   --HTTPS--&gt; [API Gateway (JWT Auth + Rate Limit)]
   --REST/gRPC--&gt; [Order Service (Spring Boot 3 / Java 21)]
                     |-- (1) Local ACID Tx: Save Order + OutboxEvent (PostgreSQL)
                     |-- (2) Cache Update / Read-Through (Redis)
                     '-- (3) Debezium CDC --&gt; [Kafka: orders.events (12 partitions, key=orderId)]
                                                  |--&gt; [Payment Worker (CircuitBreaker + Idempotency)]
                                                  |--&gt; [Inventory Worker (Optimistic Lock + DLQ)]
                                                  '--&gt; [BigQuery Storage Write API -&gt; Analytics]</pre>

      <div class="callout-box">
        <strong class="callout-title">Cross-Questions Interviewers Will Immediately Fire</strong>
        <ul>
          <li><i>"If Kafka goes down for 10 minutes during checkout, what happens to your users?"</i> (Outbox keeps Postgres commits succeeding; Debezium resumes from LSN once Kafka recovers!)</li>
          <li><i>"Where is the single point of failure in your diagram, and how did you test failover?"</i></li>
          <li><i>"Why did you pick Kafka over SQS/RabbitMQ, or Postgres over MongoDB here?"</i></li>
        </ul>
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Speak in "I designed / I debugged / I measured"</b> for your owned components, not vague "we did."</li>
        <li><b>Know every number cold:</b> RPS, DB table sizes, Kafka partition count, p95/p99 latency, JVM heap/GC collector (G1GC/ZGC), Hikari pool size.</li>
        <li><b>Always proactively mention failure handling, observability (traces/metrics/alerts), and security</b>—that immediately signals 7–8 YOE seniority.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "When starting a 7-8 YOE project walkthrough, what is the strongest opening structure?",
        opts: [
          "List every Maven dependency in pom.xml first",
          "State business domain & traffic/SLA scale -> trace end-to-end data flow -> isolate your personal architectural ownership & measurable trade-offs",
          "Start directly by explaining database column types",
          "Read your resume bullet points verbatim"
        ],
        correct: 1,
        explain: "Senior interviewers evaluate scale awareness, end-to-end systems thinking, personal ownership, and concrete engineering trade-offs before zooming into implementation details."
      }
    ]
  },
  {
    id: "last-3-companies-roles",
    num: "33",
    title: "Roles & Responsibilities Across Your Last 3 Companies (+ Tech Stack)",
    category: "CAREER",
    icon: "🏢",
    tag: "Career Progression · Ownership Arc · Tech Stack Evolution · Impact Metrics",
    content: `
      <p>Interviewers ask about your last 3 companies to verify <b>scope growth</b>: moving from implementing well-defined tasks -&gt; owning end-to-end services &amp; production SLAs -&gt; driving cross-team architecture, migrations, and technical mentorship.</p>

      <h3>Structured Narrative Template (Adapt with Your Real Dates &amp; Projects)</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Stage</th><th>Role &amp; Focus</th><th>Typical Tech Stack</th><th>Key Seniority Signals to Highlight</th></tr></thead>
          <tbody>
            <tr>
              <td><b>Company 1 (Early / Foundation)</b></td>
              <td>Software Engineer — Feature delivery, REST APIs, bug triage, SQL &amp; unit testing</td>
              <td>Java 8, Spring Boot 2, Hibernate/JPA, MySQL/Oracle, REST, Git, Jenkins, JUnit/Mockito</td>
              <td>Learned core Java internals, clean OOP, writing defensive SQL, and debugging production issues under mentorship</td>
            </tr>
            <tr>
              <td><b>Company 2 (Mid / Service Owner)</b></td>
              <td>Senior Software Engineer — End-to-end microservice ownership, performance tuning, async messaging</td>
              <td>Java 11/17, Spring Boot, Kafka, Redis, PostgreSQL, Docker, Kubernetes, AWS (SQS/S3/Lambda), Prometheus/Grafana</td>
              <td>Eliminated N+1 &amp; latency bottlenecks, built idempotent Kafka consumers/DLQs, participated in on-call &amp; incident postmortems</td>
            </tr>
            <tr>
              <td><b>Company 3 (Current / Lead-Level Scope)</b></td>
              <td>Lead / Senior Backend Engineer — System design, monolith extraction, cloud/data scale, mentoring</td>
              <td>Java 17/21, Spring Boot 3, Kafka EOS/Outbox, Resilience4j, Docker/K8s, GCP (Cloud Functions, BigQuery, Pub/Sub) &amp; AWS (Lambda, ECS, RDS), OpenTelemetry</td>
              <td>Led architecture RFCs, decomposed critical workflows, mitigated cloud/BigQuery quotas, drove CI/CD quality gates &amp; mentored 3–6 engineers</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="callout-box">
        <strong class="callout-title">How to Keep It Crisp (Under 3 Minutes!)</strong>
        Spend <b>30 seconds</b> on Company 1, <b>45 seconds</b> on Company 2, and <b>90 seconds</b> on Company 3 (your most relevant &amp; senior work). Tie every company to <b>1 concrete business impact metric</b> (latency cut, cost saved, uptime improved, deployment velocity gained).
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Show progression, not repetition:</b> Avoid describing 3 companies as doing the exact same CRUD REST APIs—highlight growing blast-radius ownership.</li>
        <li><b>Connect stack choices to reasons:</b> Explain <i>why</i> you moved from monolith/SQL polling to Kafka/Redis/Cloud Functions/BigQuery, not just a laundry list of buzzwords.</li>
        <li><b>Prepare 1 transition story ("Why did you leave?"):</b> Keep it strictly positive and growth-oriented (seeking larger distributed-scale ownership, product impact, or architecture scope).</li>
      </ol>
    `,
    quizzes: [
      {
        q: "How should you allocate time when walking through your last 3 companies in a 45-minute interview?",
        opts: [
          "Spend 10 minutes on Company 1 from 6 years ago",
          "Spend brief time on earlier roles (30-45s each) showing growth, and spend the majority of time on your latest/most senior role and impact",
          "Skip Company 3 and talk only about college projects",
          "List every JIRA ticket you closed"
        ],
        correct: 1,
        explain: "Interviewers care most about your current operating level (scope, system complexity, leadership) while using earlier roles to confirm steady growth."
      }
    ]
  },
  {
    id: "greenfield-vs-monolith-migration",
    num: "34",
    title: "Greenfield Build vs Converting a Monolith to Microservices",
    category: "CAREER",
    icon: "🧩",
    tag: "Strangler Fig Pattern · DDD Bounded Contexts · DB Decomposition · Anti-Patterns",
    content: `
      <p>Whether you built a greenfield service or extracted microservices from a monolith, interviewers want proof that you avoided the #1 failure mode: creating a <b>"Distributed Monolith"</b> (services tightly coupled over synchronous RPCs sharing one database).</p>

      <h3>7-Step Playbook: Monolith -&gt; Microservices (Strangler Fig Pattern)</h3>
      <ol>
        <li><b>Define Clear Drivers First:</b> Never split "because microservices are trendy." Split for concrete pain: independent scaling (checkout vs reporting), team autonomy, isolated blast radius, or release bottlenecks.</li>
        <li><b>Identify Seams via DDD Bounded Contexts:</b> Start with high-cohesion, low-coupling domains (e.g., Notifications, Billing, Inventory) rather than deeply entangled core tables.</li>
        <li><b>Place an API Gateway / Routing Proxy in Front:</b> Route legacy endpoints to the monolith and incrementally shift new/migrated routes (canary % traffic) to the new microservice without breaking clients.</li>
        <li><b>Decouple Data Safely (Hardest Step!):</b>
          <ul>
            <li><i>Phase A:</i> Stop cross-module SQL <code>JOIN</code>s inside the monolith first (replace with internal Java service interfaces).</li>
            <li><i>Phase B:</i> Split tables into a dedicated schema/DB; keep data synced during migration using <b>CDC (Debezium)</b> or dual-read verification shadows before cutting over writes.</li>
          </ul>
        </li>
        <li><b>Replace In-Memory Calls with Resilient Contracts:</b> Move in-process calls to async Kafka events (Outbox) or versioned REST/gRPC with Circuit Breakers + timeouts.</li>
        <li><b>Establish Platform Foundations Day 1:</b> Centralized auth (JWT/OAuth2 at gateway), distributed tracing (OpenTelemetry <code>traceId</code> propagation), centralized logs, and automated CI/CD contract tests.</li>
        <li><b>Decommission Monolith Modules Safely:</b> Shadow-compare outputs, drain traffic, archive dead tables, and remove feature flags.</li>
      </ol>

<pre class="code-block">// Greenfield Service Readiness Checklist (What I Set Up From Day 0):
1. Clean Hexagonal / Layered Package Structure (domain pure, adapters at edge)
2. OpenAPI / Protobuf contract-first API + Flyway/Liquibase DB migrations
3. Observability: Micrometer/Prometheus metrics, OpenTelemetry tracing, structured JSON logs
4. Resilience: HikariCP bounds, Timeouts, Resilience4j CircuitBreaker, Idempotency keys
5. Testing Pyramid: Fast JUnit 5 unit tests + Testcontainers (real Postgres/Kafka in CI!)</pre>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Never do a "Big Bang Rewrite":</b> Rewriting a 5-year monolith from scratch for 12 months while freezing features almost always fails; use incremental <b>Strangler Fig</b> extraction.</li>
        <li><b>Database-per-service is non-negotiable:</b> Two microservices writing directly to the same tables creates hidden schema coupling and destroys independent deployability.</li>
        <li><b>Modular Monolith first:</b> If a small team doesn't have strong DevOps/observability maturity, a clean Modular Monolith often beats premature microservices.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "What is the biggest danger during a monolith-to-microservices migration if two new services continue reading and writing the same shared database tables?",
        opts: [
          "Java throws ClassCastException",
          "It creates a 'Distributed Monolith' with tight schema coupling, zero independent deployability, and network latency overhead",
          "Docker refuses to build images",
          "REST controllers stop accepting JSON"
        ],
        correct: 1,
        explain: "Sharing a database across services couples schema migrations, locks, and contention across teams—giving you all the operational overhead of microservices with none of the decoupling benefits."
      }
    ]
  },
  {
    id: "fresher-and-growth-arc",
    num: "35",
    title: "Fresher Experience & Lessons Learned Across Your Career (3.9 -> 7–8 YOE)",
    category: "CAREER",
    icon: "🌱",
    tag: "Mindset Shift · Production Ownership · Code Reviews · Growth Narrative",
    content: `
      <p>Questions like <i>"How was your experience as a fresher, and what have you learned over your 3.9 years (or 7–8 years)?"</i> measure <b>self-awareness, humility, and engineering maturity</b>. You want to contrast how you thought on Day 1 versus how you design and ship software today.</p>

      <h3>The Engineering Maturity Contrast</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Dimension</th><th>As a Fresher (Year 0–1)</th><th>Experienced / Senior Mindset (3.9 -&gt; 7–8 YOE)</th></tr></thead>
          <tbody>
            <tr><td><b>Definition of "Done"</b></td><td>"It compiles and passes happy-path Postman tests on localhost."</td><td>"Edge cases, idempotency, timeouts, DB indexes, metrics, alerts, rollback plan, and Testcontainers tests are in place."</td></tr>
            <tr><td><b>Debugging</b></td><td>Guessing &amp; restarting the server; adding random <code>System.out.println</code></td><td>Reading thread dumps, heap histograms, SQL <code>EXPLAIN ANALYZE</code>, distributed traces, and isolating root causes systematically</td></tr>
            <tr><td><b>Code Design</b></td><td>Clever one-liners or premature over-abstraction</td><td>Simple, boring, readable code optimized for the engineer debugging it at 2 AM</td></tr>
            <tr><td><b>Collaboration</b></td><td>Working silently until stuck for days</td><td>Timeboxing blockers, writing clear RFCs/design docs, reviewing PRs constructively, and amplifying team velocity</td></tr>
          </tbody>
        </table>
      </div>

      <div class="callout-box">
        <strong class="callout-title">Sample High-Impact Interview Answer</strong>
        <i>"As a fresher, my biggest shock was realizing how small writing new code is compared to reading, debugging, and operating existing systems in production. Early on, I focused purely on syntax and making the happy path work—until an unindexed query and missing timeout taught me that production cares about tail latency, failure modes, and observability. Over the last several years, I've shifted from feature-level thinking to systems-level ownership: designing for idempotency and graceful degradation, backing architecture decisions with profiling data rather than assumptions, and mentoring junior engineers so the whole team ships safer systems faster."</i>
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Tailor the timeline cleanly:</b> If your resume reflects 3.9 years or 7–8 years, anchor the story in concrete milestones (first production incident, first major service owned, first architecture trade-off led).</li>
        <li><b>Keep it positive about early mentors/teams:</b> Frame fresher struggles as steep, valuable learning curves rather than blaming former employers.</li>
        <li><b>Highlight operational empathy:</b> Senior engineers build systems that are easy to monitor, debug, and roll back.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "What quality most clearly separates a senior engineer's answer about their career growth from a junior's answer?",
        opts: [
          "Listing the largest number of Java frameworks memorized",
          "Demonstrating a shift from 'happy-path coding' to owning failure modes, observability, maintainability, and team leverage",
          "Saying they never made mistakes in production",
          "Claiming they rewrote every legacy codebase from scratch"
        ],
        correct: 1,
        explain: "Senior maturity is reflected in thinking about blast radius, failure recovery, operational visibility, trade-offs, and multiplying team effectiveness."
      }
    ]
  },
  {
    id: "lessons-from-mistakes",
    num: "36",
    title: "What Have You Learned from Your Past Mistakes?",
    category: "CAREER",
    icon: "🛠️",
    tag: "Blameless Postmortem · Systemic Guardrails · Real Production Stories",
    content: `
      <p>Saying <i>"I'm a perfectionist"</i> or <i>"I can't recall a big mistake"</i> is an instant red flag at 7–8 YOE. Every experienced engineer has broken something or made a suboptimal design call. What interviewers test is: <b>Accountability (no finger-pointing) + Root-Cause Depth + Systemic Fix (changing process/automation so the mistake can never happen again)</b>.</p>

      <h3>3 Authentic, Senior-Caliber Mistake Stories (Pick the Closest to Your Real Experience)</h3>

      <div class="scenario-box">
        <b>Story 1: Missing HTTP Timeout &amp; Unbounded Retry (Cascading Outage)</b><br>
        <b>Mistake:</b> Integrated a third-party webhook client using default library settings (no read timeout + aggressive synchronous retries on 500s). When the vendor slowed down, our Tomcat worker threads blocked indefinitely, starving health checks and restarting our entire service.<br>
        <b>Systemic Guardrail:</b> Enforced strict connect/read timeouts, Resilience4j Circuit Breaker + Bulkhead isolation, exponential backoff with jitter, and added a custom ArchUnit/CI lint rule forbidding unconfigured HTTP clients.
      </div>

      <div class="scenario-box">
        <b>Story 2: JPA <code>JOIN FETCH</code> + <code>Pageable</code> Memory Spike</b><br>
        <b>Mistake:</b> Added <code>JOIN FETCH</code> to fix an N+1 query on a paginated endpoint; it worked in staging (500 rows) and caused OOM crashes in prod (400k rows) due to Hibernate's in-memory pagination (<code>HHH90003004</code>).<br>
        <b>Systemic Guardrail:</b> Switched to 2-step ID pagination + <code>@BatchSize</code>, enabled <code>hibernate.query.fail_on_pagination_over_collection_fetch=true</code> in Spring config so CI immediately throws an error if anyone introduces that pattern again!
      </div>

      <div class="scenario-box">
        <b>Story 3: Adding a Non-Null Column / Index Lockout During Peak Traffic</b><br>
        <b>Mistake:</b> Shipped a Flyway migration running an <code>ALTER TABLE</code> lock on a 50M-row table during business hours, blocking writes for minutes.<br>
        <b>Systemic Guardrail:</b> Adopted online zero-downtime schema migration rules (PostgreSQL <code>CREATE INDEX CONCURRENTLY</code>, expand-and-contract nullable-first migrations, and automated migration review checks).
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Follow the S-R-G Formula:</b> <b>Situation/Mistake</b> (own it directly) -&gt; <b>Root Cause</b> (why it slipped past tests) -&gt; <b>Systemic Guardrail</b> (config flag, CI check, monitoring alert, or pattern change—not just <i>"I'll be more careful next time"</i>!).</li>
        <li><b>Never blame QA or juniors:</b> Even if QA missed it, own what engineering safeguards (integration tests, realistic data volume, canary rollouts) you added afterward.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "What makes a 'lessons from past mistakes' answer truly compelling for a 7-8 YOE interview?",
        opts: [
          "Saying you once forgot a semicolon",
          "Blaming the product manager for rushing the deadline",
          "Owning a real technical mistake and describing the automated/systemic guardrail put in place so the whole team avoids it permanently",
          "Claiming you have never caused a production bug"
        ],
        correct: 2,
        explain: "Senior engineers turn individual mistakes into permanent team safeguards (CI lint rules, Hibernate fail-fast flags, circuit breakers, canary checks) rather than relying on memory."
      }
    ]
  }
);
