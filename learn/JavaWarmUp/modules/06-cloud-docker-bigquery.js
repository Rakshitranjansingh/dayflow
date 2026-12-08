window.javaWarmUpData = window.javaWarmUpData || [];

window.javaWarmUpData.push(
  {
    id: "docker-python-command",
    num: "29",
    title: "Docker — What It Is & Running a Standalone Python Script (Exact Commands)",
    category: "CLOUD_DEVOPS",
    icon: "🐳",
    tag: "Namespaces · cgroups · OverlayFS · Exact docker run Command · Multi-Stage",
    content: `
      <p><b>Docker</b> is an OS-level containerization platform that packages an application and all its dependencies (runtime, libraries, system tools) into an immutable, portable <b>OCI image</b> and runs it as an isolated <b>container</b> sharing the host Linux kernel.</p>

      <h3>How Containers Work Under the Hood (vs Virtual Machines)</h3>
      <ul>
        <li><b>Linux Namespaces:</b> Provide isolation—PID (process tree), NET (network interfaces/ports), MNT (filesystem mounts), UTS (hostname), IPC, USER.</li>
        <li><b>Control Groups (cgroups):</b> Enforce hard CPU, memory (<code>--memory</code>), and I/O limits so one container cannot starve the host.</li>
        <li><b>Union Filesystem (OverlayFS):</b> Images are stacked read-only layers + 1 thin copy-on-write container layer, enabling near-instant startup and shared base layers.</li>
        <li><b>Containers vs VMs:</b> VMs virtualize hardware + run a full guest OS kernel (GBs, 30–60s boot); containers share the host kernel (MBs, ms boot).</li>
      </ul>

      <h3>Running a Standalone Python Script in a Container (Exact Commands)</h3>
      <h4>Option A: Zero-Dockerfile Ephemeral Bind-Mount (Fastest for standalone script!)</h4>
<pre class="code-block"># Linux / macOS (Bash/Zsh):
docker run --rm -v "$(pwd)":/app -w /app python:3.12-slim python script.py

# Windows PowerShell:
docker run --rm -v "\${PWD}:/app" -w /app python:3.12-slim python script.py

# With pip dependencies installed on the fly:
docker run --rm -v "$(pwd)":/app -w /app python:3.12-slim sh -c "pip install --no-cache-dir -r requirements.txt &amp;&amp; python script.py"</pre>

      <p><b>Flag Breakdown:</b> <code>--rm</code> deletes the stopped container automatically so dead containers don't pile up; <code>-v "$(pwd)":/app</code> bind-mounts your local folder into <code>/app</code> inside the container; <code>-w /app</code> sets working directory; <code>python:3.12-slim</code> uses a lightweight Debian image (~130MB vs ~1GB full image); <code>python script.py</code> overrides the image's default command.</p>

      <h4>Option B: Self-Contained Production Dockerfile (Immutable Artifact)</h4>
<pre class="code-block"># Dockerfile
FROM python:3.12-slim

# Security: run as non-root user
RUN useradd --create-home appuser
WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY script.py .
USER appuser

ENTRYPOINT ["python", "-u", "script.py"]

# Exact build &amp; run commands:
# docker build -t my-python-job:1.0 .
# docker run --rm --memory=512m --cpus=1.0 my-python-job:1.0</pre>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Always pass <code>--rm</code></b> for one-off CLI/batch scripts so container layers don't leak disk space.</li>
        <li><b><code>python -u</code> (unbuffered stdout):</b> Crucial in containers so <code>print()</code> logs stream immediately to <code>docker logs</code> / CloudWatch instead of buffering until exit.</li>
        <li><b>Security &amp; Size:</b> Never run production containers as <code>root</code>, use <code>-slim</code> or <code>distroless</code> base images, pin exact tags (never <code>:latest</code> in prod), and maintain a <code>.dockerignore</code>.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "In: docker run --rm -v \"$(pwd)\":/app -w /app python:3.12-slim python script.py — what does '--rm' do?",
        opts: [
          "Removes the python:3.12-slim image after execution",
          "Automatically deletes the container filesystem and metadata as soon as script.py exits",
          "Mounts the volume as read-only",
          "Restarts the container on failure"
        ],
        correct: 1,
        explain: "--rm removes the ephemeral container once the process terminates (note: the pulled image stays cached locally, and your host bind-mounted files remain intact)."
      }
    ]
  },
  {
    id: "gcp-function-to-aws-lambda",
    num: "30",
    title: "Migrating Code from GCP Cloud Function to AWS Lambda",
    category: "CLOUD_DEVOPS",
    icon: "☁️",
    tag: "Handler Interface · Event Schemas · IAM & SDKs · SnapStart · Limits",
    content: `
      <p>While both are serverless FaaS platforms, migrating a Java (or Python/Node) workload from <b>GCP Cloud Functions (1st/2nd Gen)</b> to <b>AWS Lambda</b> requires changes across <b>6 concrete layers</b>—not just copying business logic.</p>

      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Migration Layer</th><th>GCP Cloud Functions</th><th>AWS Lambda Equivalent</th></tr></thead>
          <tbody>
            <tr><td><b>Java Handler Interface</b></td><td><code>HttpFunction.service(HttpRequest, HttpResponse)</code> or <code>CloudEventsFunction.accept(CloudEvent)</code></td><td><code>RequestHandler&lt;APIGatewayProxyRequestEvent, APIGatewayProxyResponseEvent&gt;</code> or <code>SQSEvent</code> / <code>S3Event</code></td></tr>
            <tr><td><b>HTTP Routing</b></td><td>Built-in public HTTPS URL directly on function</td><td>Needs <b>API Gateway (HTTP/REST API)</b>, ALB, or Lambda Function URL</td></tr>
            <tr><td><b>Event &amp; Messaging Payloads</b></td><td>CloudEvents / Base64 <code>PubSubMessage</code></td><td><code>SQSEvent</code> (batches!), <code>SNSEvent</code>, <code>EventBridge</code>, <code>KinesisEvent</code></td></tr>
            <tr><td><b>SDKs &amp; Secrets</b></td><td>GCS (<code>Storage</code>), Firestore, GCP Secret Manager</td><td>S3 (<code>S3Client</code>), DynamoDB, AWS Secrets Manager / SSM Parameter Store</td></tr>
            <tr><td><b>Execution &amp; Payload Limits</b></td><td>HTTP timeout up to 60m (Gen 2); 32MB request</td><td><b>Hard 15 min max timeout</b>; <b>6MB sync / 256KB async payload cap</b>!</td></tr>
            <tr><td><b>Cold Start Mitigation</b></td><td>Min instances (warm idle billing)</td><td><b>AWS Lambda SnapStart</b> (CRaC JVM snapshot — free &amp; cuts Java cold start 10x!) or Provisioned Concurrency</td></tr>
          </tbody>
        </table>
      </div>

<pre class="code-block">// BEFORE: GCP Cloud Function (Java)
public class OrderCloudFunction implements CloudEventsFunction {
    @Override
    public void accept(CloudEvent event) {
        // Parse GCP Pub/Sub base64 payload &amp; write to GCS
    }
}

// AFTER: AWS Lambda (Java 21 + SnapStart + Batch SQS Partial Failure Reporting!)
public class OrderLambdaHandler implements RequestHandler&lt;SQSEvent, SQSBatchResponse&gt; {
    // Initialize AWS SDK v2 clients in static/constructor OUTSIDE handleRequest for reuse!
    private static final S3Client S3 = S3Client.builder()
        .httpClientBuilder(UrlConnectionHttpClient.builder()) // Lightweight HTTP client cuts cold start!
        .build();

    @Override
    public SQSBatchResponse handleRequest(SQSEvent event, Context context) {
        List&lt;SQSBatchResponse.BatchItemFailure&gt; failures = new ArrayList&lt;&gt;();
        for (SQSEvent.SQSMessage msg : event.getRecords()) {
            try {
                processOrder(msg.getBody());
            } catch (Exception ex) {
                // Report ONLY failed message IDs so healthy messages in batch aren't reprocessed!
                failures.add(new SQSBatchResponse.BatchItemFailure(msg.getMessageId()));
            }
        }
        return new SQSBatchResponse(failures);
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">7–8 YOE Architecture Traps During Migration</strong>
        <b>1. 15-Minute Timeout Cliff:</b> If your GCP Gen-2 Cloud Function ran 45-minute ETL jobs, it WILL time out on AWS Lambda (15m hard cap). Move long jobs to <b>AWS Step Functions + ECS Fargate / AWS Batch</b>.<br>
        <b>2. SQS Batch Partial Failure:</b> Unlike GCP Pub/Sub push (1 message per invocation), AWS SQS delivers batches up to 10–10,000 messages. Throwing an exception retries the <i>entire batch</i> unless you return <code>SQSBatchResponse</code>!<br>
        <b>3. Spring Boot / DI Cold Starts:</b> Strip heavy classpath scanning (<code>Spring Cloud Function</code> or switch to plain Micronaut/Quarkus/lightweight SDKs) + enable <b>Lambda SnapStart</b> + use <code>UrlConnectionHttpClient</code> instead of Netty.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Isolate business logic in a pure Hexagonal core:</b> Only the thin adapter (Handler + Event DTO + Storage/Secret clients) changes during cloud migration.</li>
        <li><b>IAM &amp; VPC changes:</b> GCP Service Accounts become AWS IAM Execution Roles (least-privilege JSON policies); accessing private RDS requires Lambda VPC ENI placement + Secrets Manager caching.</li>
        <li><b>Observability swap:</b> Cloud Logging / Cloud Trace -&gt; CloudWatch Logs (structured JSON) + AWS X-Ray / OpenTelemetry Lambda Layer.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "You migrate a 25-minute GCP Cloud Function (2nd Gen) Java batch job to AWS Lambda. What critical constraint breaks this design?",
        opts: [
          "AWS Lambda does not support Java 21",
          "AWS Lambda has a hard 15-minute maximum execution timeout per invocation",
          "AWS Lambda cannot connect to VPC subnets",
          "AWS Lambda forbids environment variables"
        ],
        correct: 1,
        explain: "GCP Cloud Functions (2nd Gen HTTP) support up to 60 minutes, whereas AWS Lambda has a strict 15-minute (900-second) hard timeout limit."
      }
    ]
  },
  {
    id: "bigquery-quota-mitigation",
    num: "31",
    title: "How Would You Mitigate a BigQuery Quota-Limit Issue?",
    category: "CLOUD_DEVOPS",
    icon: "📊",
    tag: "DML & Streaming Quotas · Storage Write API · Partition/Cluster · Slot Reservations",
    content: `
      <p>BigQuery enforces strict quotas across <b>Query Concurrency, Slots (CPU), DML Mutations, Legacy Streaming Inserts, and API Rate Limits</b>. At 7–8 YOE, first identify <i>which</i> quota is failing (check <code>INFORMATION_SCHEMA.JOBS_BY_PROJECT</code> / Cloud Logging error reason), then apply targeted architectural fixes.</p>

      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>BigQuery Quota Bottleneck</th><th>Symptom / Error</th><th>Senior Mitigation Strategy</th></tr></thead>
          <tbody>
            <tr><td><b>Legacy Streaming Insert Quota</b> (<code>tabledata.insertAll</code>)</td><td><code>rateLimitExceeded</code> / high $ per GB</td><td>Migrate to <b>BigQuery Storage Write API</b> (gRPC multiplexed streams, higher throughput, EOS, 50% cheaper/free committed tier) OR micro-batch via <b>GCS + Load Jobs</b> (free!)</td></tr>
            <tr><td><b>Concurrent Queries / Slot Contention</b></td><td><code>quotaExceeded</code> (100 concurrent interactive queries) or slow queues</td><td>Switch non-urgent jobs to <b>BATCH priority</b>, deduplicate duplicate dashboard queries, enable <b>BI Engine</b> / Materialized Views, or purchase <b>Capacity/Autoscaling Slot Reservations</b></td></tr>
            <tr><td><b>DML / Partition Modification Quotas</b></td><td>Exceeded concurrent/daily table DML updates or 4,000 partition ops/day</td><td><b>NEVER run row-by-row <code>UPDATE</code>/<code>DELETE</code> in loops!</b> Stage changes in a temp/staging table and run a single batched <b><code>MERGE</code></b> statement every 5–15 mins</td></tr>
            <tr><td><b>Daily Bytes Scanned / Custom Cost Quota</b></td><td><code>billingTierLimitExceeded</code> or budget cap hit</td><td><b>Partition</b> by date/ingestion time + <b>Cluster</b> by high-cardinality filter keys + ban <code>SELECT *</code> (columnar pruning) + set <code>maximumBytesBilled</code></td></tr>
          </tbody>
        </table>
      </div>

<pre class="code-block">-- 1. ANTI-PATTERN: 5,000 individual DML calls -&gt; instant quota &amp; performance meltdown!
-- UPDATE analytics.orders SET status = 'SHIPPED' WHERE order_id = '...';

-- 2. PRODUCTION FIX: Micro-batch staged updates via a single MERGE + Partition Pruning
MERGE analytics.orders AS target
USING analytics.orders_staging AS src
ON target.order_id = src.order_id
   AND target.order_date &gt;= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY) -- Partition pruning!
WHEN MATCHED THEN
  UPDATE SET target.status = src.status, target.updated_at = src.updated_at
WHEN NOT MATCHED THEN
  INSERT (order_id, order_date, status, updated_at)
  VALUES (src.order_id, src.order_date, src.status, src.updated_at);</pre>

      <h3>Application-Level Client Guardrails</h3>
      <ul>
        <li><b>Truncated Exponential Backoff + Jitter:</b> Retry transient <code>403 rateLimitExceeded</code> / <code>429</code> / <code>503</code> errors cleanly without storming BigQuery APIs.</li>
        <li><b>Query Caching &amp; Dry Runs:</b> Use <code>dryRun=true</code> in dev/self-serve tools to estimate bytes scanned before execution; avoid non-deterministic functions like <code>NOW()</code>/<code>CURRENT_TIMESTAMP()</code> in dashboards so BigQuery's 24-hour query cache actually hits!</li>
        <li><b>Load Jobs vs Streaming:</b> If sub-minute freshness isn't mandatory, buffer events to GCS Parquet/Avro files every 2–5 minutes and trigger <code>bq load</code> (free ingestion, zero streaming quota pressure).</li>
      </ul>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Always diagnose the exact quota first:</b> Streaming API, DML concurrency, API calls/sec, or Slot/Bytes quota each require a completely different fix.</li>
        <li><b>Replace <code>tabledata.insertAll</code></b> with <b>Storage Write API</b> (or GCS batch load jobs) for high-volume pipelines.</li>
        <li><b>Never execute row-by-row DML in BigQuery:</b> BigQuery is a columnar OLAP warehouse, not Postgres—batch mutations via staged <code>MERGE</code>.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Your microservice updates individual user rows in BigQuery via SQL UPDATE whenever a Kafka event arrives, causing constant quota failures. What is the correct architectural fix?",
        opts: [
          "Increase HikariCP connection pool size",
          "Buffer/stream events into a staging table (via Storage Write API or GCS) and run periodic partition-pruned MERGE batches",
          "Switch all columns to STRING type",
          "Disable partitioning on the target table"
        ],
        correct: 1,
        explain: "BigQuery is an OLAP columnar store with strict DML/partition modification limits. Micro-batching via Storage Write API/GCS and merging with partition pruning eliminates DML quota exhaustion."
      }
    ]
  }
);
