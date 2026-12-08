window.javaWarmUpData = window.javaWarmUpData || [];

window.javaWarmUpData.push(
  {
    id: "thread-safe-increment",
    num: "15",
    title: "How Multiple Threads Safely Increment a Shared Value",
    category: "CONCURRENCY",
    icon: "🧵",
    tag: "Read-Modify-Write Race · synchronized · ReentrantLock · AtomicInteger · LongAdder",
    content: `
      <p>A plain <code>count++</code> is <b>NOT atomic</b>. At the JVM bytecode level, it compiles into three separate instructions: <code>getfield</code> (read), <code>iconst_1</code> + <code>iadd</code> (modify), and <code>putfield</code> (write). Two threads reading <code>10</code> concurrently both compute <code>11</code> and overwrite each other—a classic <b>Lost Update</b> race.</p>

      <h3>5 Thread-Safe Mechanisms Compared</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Mechanism</th><th>How It Works</th><th>Best Use Case</th></tr></thead>
          <tbody>
            <tr><td><code>synchronized</code> / <code>ReentrantLock</code></td><td>Mutual exclusion monitor; only 1 thread enters critical section at a time</td><td>Compound invariants across multiple variables (e.g., debit + credit)</td></tr>
            <tr><td><code>AtomicInteger</code> / <code>AtomicLong</code></td><td>Lock-free hardware CAS (<code>LOCK CMPXCHG</code>) spin-retry loop</td><td>Single shared counter under low-to-moderate contention; returning exact updated value</td></tr>
            <tr><td><code>LongAdder</code></td><td>Striped <code>Cell[]</code> array padded to prevent false sharing; sums cells on read</td><td><b>High-contention write-heavy metrics/counters</b> (QPS, error counts)</td></tr>
            <tr><td><code>ThreadLocal</code> / Local Accumulator</td><td>Zero sharing during hot loop; merged once at task completion</td><td>Map-reduce / parallel batch aggregation</td></tr>
          </tbody>
        </table>
      </div>

<pre class="code-block">import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.ReentrantLock;

public class SafeIncrementPatterns {
    private int syncCount = 0;
    private int lockCount = 0;
    private final ReentrantLock lock = new ReentrantLock();
    private final AtomicInteger atomicCount = new AtomicInteger(0);
    private final LongAdder adderCount = new LongAdder();

    // 1. Intrinsic Monitor Lock
    public synchronized int incSync() {
        return ++syncCount;
    }

    // 2. Explicit ReentrantLock (supports tryLock timeout &amp; Virtual Thread friendly!)
    public int incLock() {
        lock.lock();
        try {
            return ++lockCount;
        } finally {
            lock.unlock();
        }
    }

    // 3. Lock-Free CAS (returns exact new value)
    public int incAtomic() {
        return atomicCount.incrementAndGet();
    }

    // 4. Striped High-Contention Counter (best throughput at 16+ threads)
    public void incAdder() {
        adderCount.increment();
    }
    public long getAdderTotal() {
        return adderCount.sum(); // Eventual snapshot under concurrent writes
    }
}</pre>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b><code>volatile int count; count++;</code> is STILL broken!</b> <code>volatile</code> guarantees visibility and ordering, NOT atomicity of read-modify-write.</li>
        <li><b>Java 21 Virtual Threads note:</b> Prefer <code>ReentrantLock</code> or <code>AtomicInteger</code> over <code>synchronized</code> when critical sections contain blocking I/O, to avoid carrier-thread pinning (pre-JDK 24 JEP 491).</li>
        <li><b><code>LongAdder.sum()</code> is not a linearizable atomic snapshot</b> if writes are still active—use <code>AtomicLong</code> if you need exact sequential consistency per increment (like sequence ID generation).</li>
      </ol>
    `,
    quizzes: [
      {
        q: "You have 64 threads constantly incrementing an HTTP request counter, and a Prometheus scraper reads the total once every 15 seconds. Which type yields the highest throughput?",
        opts: [
          "volatile long",
          "synchronized long wrapper",
          "LongAdder",
          "AtomicLong"
        ],
        correct: 2,
        explain: "LongAdder stripes increments across cache-line-padded Cell[] slots, avoiding CAS cache-line bouncing across 64 cores, while Prometheus reads sum() rarely."
      }
    ]
  },
  {
    id: "atomic-integer",
    num: "16",
    title: "What Is AtomicInteger and When Should You Use It?",
    category: "CONCURRENCY",
    icon: "⚛️",
    tag: "CAS · VarHandle · Spin Loop · ABA Problem · AtomicStampedReference",
    content: `
      <p><code>AtomicInteger</code> (in <code>java.util.concurrent.atomic</code>) provides <b>lock-free, thread-safe atomic operations</b> on a single <code>int</code> backed by a <code>volatile int value</code> and CPU-level <b>Compare-And-Swap (CAS)</b> instructions (via <code>jdk.internal.misc.Unsafe</code> / <code>VarHandle</code>).</p>

      <h3>How CAS Works Under the Hood</h3>
      <p>CAS takes 3 operands: <code>(memoryAddress, expectedOldValue, newValue)</code>. On x86, the JVM emits a single atomic hardware instruction: <code>LOCK CMPXCHG</code>. If memory still equals <code>expectedOldValue</code>, it writes <code>newValue</code> and returns <code>true</code>; otherwise another thread mutated it, so it returns <code>false</code> and loops with the fresh read.</p>

<pre class="code-block">import java.util.concurrent.atomic.*;

public class AtomicDeepDive {
    private final AtomicInteger seq = new AtomicInteger(0);
    private final AtomicInteger balance = new AtomicInteger(100);

    // 1. What incrementAndGet() conceptually executes inside the JVM:
    public int customIncrementAndGet() {
        int current, next;
        do {
            current = seq.get();       // volatile read
            next = current + 1;
        } while (!seq.compareAndSet(current, next)); // Retry if another thread won the race
        return next;
    }

    // 2. Domain invariant without locks: withdraw only if balance &gt;= amount!
    public boolean tryWithdraw(int amount) {
        while (true) {
            int curr = balance.get();
            if (curr &lt; amount) return false;
            if (balance.compareAndSet(curr, curr - amount)) {
                return true;
            }
        }
    }

    // 3. Solving the ABA problem with AtomicStampedReference (value + monotonic version stamp)
    private final AtomicStampedReference&lt;String&gt; nodeRef =
        new AtomicStampedReference&lt;&gt;("A", 1);

    public boolean safeUpdate(String expectedVal, String newVal, int expectedStamp) {
        return nodeRef.compareAndSet(expectedVal, newVal, expectedStamp, expectedStamp + 1);
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">When to Use AtomicInteger vs When NOT To</strong>
        <b>Use <code>AtomicInteger</code> when:</b> (1) Updating a single scalar state (counters, sequence IDs, boolean flags via <code>AtomicBoolean</code>, state machines, non-blocking caps via <code>accumulateAndGet</code>), and (2) contention is low-to-moderate.<br>
        <b>Do NOT use <code>AtomicInteger</code> when:</b> (1) You must atomically update <b>two independent variables together</b> (e.g., <code>accountA</code> &amp; <code>accountB</code>—use a lock or bundle into an immutable record inside <code>AtomicReference</code>), or (2) heavy write contention across many cores (use <code>LongAdder</code>), or (3) waiting for a condition (use <code>BlockingQueue</code> / <code>Lock+Condition</code> instead of busy-spinning!).
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>No thread suspension:</b> Unlike <code>synchronized</code>, failing a CAS does not park the OS thread (no kernel context switch), though extreme contention wastes CPU spinning ("CAS storm").</li>
        <li><b><code>lazySet()</code> / <code>setRelease()</code>:</b> Writes with release semantics without an immediate store-load memory barrier—used in high-frequency queues (Disruptor, Netty) when immediate visibility to other threads isn't required on that exact cycle.</li>
        <li><b>ABA Problem:</b> If value changes <code>A -&gt; B -&gt; A</code>, plain CAS succeeds even though state changed in between. Use <code>AtomicStampedReference</code> (integer stamp) or <code>AtomicMarkableReference</code> (boolean mark) for lock-free linked structures.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "How do you atomically update BOTH a minimum and maximum integer statistic together without using synchronized or locks?",
        opts: [
          "Use two separate AtomicInteger fields min and max",
          "Use volatile int min and volatile int max",
          "Wrap immutable record MinMax(int min, int max) inside an AtomicReference and update via CAS",
          "Use LongAdder for both"
        ],
        correct: 2,
        explain: "Two separate AtomicIntegers are NOT atomic together (thread B can observe new min with old max). Grouping them in an immutable record inside AtomicReference makes multi-field CAS atomic."
      }
    ]
  },
  {
    id: "sync-volatile-atomic",
    num: "17",
    title: "Difference Between synchronized, volatile, and Atomic Variables",
    category: "CONCURRENCY",
    icon: "🛡️",
    tag: "JMM · Happens-Before · Visibility vs Atomicity · Double-Checked Locking",
    content: `
      <p>Every Java concurrency interview probes the three pillars of the <b>Java Memory Model (JMM)</b>: <b>Visibility</b> (seeing latest writes across CPU caches), <b>Atomicity</b> (indivisible execution), and <b>Ordering</b> (preventing compiler/CPU instruction reordering).</p>

      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Guarantee / Property</th><th><code>volatile</code></th><th><code>Atomic*</code> (CAS)</th><th><code>synchronized</code></th></tr></thead>
          <tbody>
            <tr><td><b>Visibility (Memory Barrier)</b></td><td>✅ Yes (happens-before write -&gt; read)</td><td>✅ Yes (backed by <code>volatile</code>)</td><td>✅ Yes (unlock -&gt; lock happens-before)</td></tr>
            <tr><td><b>Ordering (No Reordering)</b></td><td>✅ Prevents reordering across barrier</td><td>✅ Memory fence semantics</td><td>✅ Serializes critical section</td></tr>
            <tr><td><b>Atomicity of Compound Ops (<code>++</code>)</b></td><td>❌ <b>NO!</b> (Only single read/write; fixes 64-bit long/double tearing)</td><td>✅ <b>YES</b> for single variable ops</td><td>✅ <b>YES</b> for arbitrary multi-line blocks</td></tr>
            <tr><td><b>Blocking / Lock Contention</b></td><td>Non-blocking</td><td>Lock-free (optimistic CAS spin)</td><td>Blocking (pessimistic mutex; may suspend thread)</td></tr>
            <tr><td><b>Deadlock Risk</b></td><td>None</td><td>None (livelock possible in theory)</td><td>Possible if lock acquisition order differs</td></tr>
          </tbody>
        </table>
      </div>

<pre class="code-block">// Classic Interview Proof: Double-Checked Locking Singleton MUST use volatile!
public class SafeSingleton {
    // Without volatile, Thread B can see a NON-NULL reference to a PARTIALLY CONSTRUCTED object
    // because CPU/JIT can reorder: (1) allocate memory -&gt; (2) assign instance ref -&gt; (3) run constructor!
    private static volatile SafeSingleton instance;

    private SafeSingleton() {}

    public static SafeSingleton getInstance() {
        SafeSingleton local = instance; // Single volatile read optimization
        if (local == null) {
            synchronized (SafeSingleton.class) {
                local = instance;
                if (local == null) {
                    local = new SafeSingleton();
                    instance = local;
                }
            }
        }
        return local;
    }
}</pre>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Use <code>volatile</code> for:</b> Single-writer/multi-reader status flags (<code>volatile boolean running = true;</code>) or safe publication of immutable objects. Never for read-modify-write!</li>
        <li><b>Use <code>Atomic*</code> for:</b> Lock-free single-variable state transitions, counters, and non-blocking CAS loops.</li>
        <li><b>Use <code>synchronized</code> / <code>ReentrantLock</code> for:</b> Multi-variable invariants, blocking/waiting (<code>wait/notify</code> or <code>Condition</code>), or critical sections protecting non-thread-safe collections.</li>
        <li><b>JVM Lock Optimizations:</b> HotSpot optimizes uncontended <code>synchronized</code> via Thin/Lightweight locking, Lock Coarsening, and Lock Elision (Escape Analysis)—and note that Biased Locking was deprecated in JDK 15 and removed in JDK 18+.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Why is 'volatile' mandatory in Double-Checked Locking for a Singleton in Java?",
        opts: [
          "To make getInstance() lock-free for the first caller",
          "To prevent instruction reordering from publishing a reference before the constructor finishes initializing fields",
          "Because synchronized does not flush CPU caches",
          "To prevent OutOfMemoryError"
        ],
        correct: 1,
        explain: "Without volatile, JIT/CPU may reorder object reference assignment before constructor writes complete, allowing another thread checking 'if (instance == null)' outside synchronized to observe a half-constructed object."
      }
    ]
  },
  {
    id: "ordered-increment-failure-handling",
    num: "18",
    title: "Multi-Thread Variable Increment (+1 Consistently) & Mid-Update Failure Handling",
    category: "CONCURRENCY",
    icon: "🔁",
    tag: "Strict +1 Ordering · try-finally · Rollback · Poison-Pill / Dead-Letter",
    content: `
      <p>This question has <b>two critical parts</b>: (1) Guaranteeing that multiple threads increment a shared variable so every observed/printed value increases strictly by <code>+1</code> (<code>1, 2, 3, ...</code> without skips, duplicates, or out-of-order prints), and (2) Handling a thread <b>crashing or throwing an exception mid-update</b> so the system never deadlocks, leaks locks, or corrupts state.</p>

      <h3>Part 1 &amp; 2: Ordered +1 Increment with Atomic Failure Recovery</h3>
      <p>Notice what happens if Thread 2 holds the turn, computes an update, calls an external/step operation that <b>throws an exception mid-update</b>, and exits without releasing the lock or advancing the turn: every other thread freezes forever! Below is a production-grade coordinator that solves both problems cleanly:</p>

<pre class="code-block">import java.util.concurrent.*;
import java.util.concurrent.locks.*;

public class ResilientOrderedCounter {
    private int value = 0;          // Always increases strictly by +1 on commit
    private int turn = 0;           // Which worker owns the next +1 step
    private final int numWorkers;
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition turnChanged = lock.newCondition();

    public ResilientOrderedCounter(int numWorkers) {
        this.numWorkers = numWorkers;
    }

    public boolean incrementInOrder(int workerId, int targetMax, boolean simulateFailure)
            throws InterruptedException {
        lock.lock();
        try {
            while (turn != workerId &amp;&amp; value &lt; targetMax) {
                turnChanged.await(); // Releases lock atomically; re-checks predicate on wakeup
            }
            if (value &gt;= targetMax) {
                return false; // Work completed
            }

            // --- Two-Phase / Staged Update so failure NEVER corrupts committed 'value' ---
            int candidateNext = value + 1;
            try {
                // Simulate risky step (e.g., DB write / validation / I/O) BEFORE committing shared state
                if (simulateFailure) {
                    throw new IllegalStateException("Simulated mid-update crash on worker " + workerId);
                }

                // Commit phase (only after work succeeds)
                value = candidateNext;
                System.out.printf("Worker-%d -&gt; %d%n", workerId, value);
                turn = (turn + 1) % numWorkers; // Hand off turn ONLY on success (or skip failed worker)
                return true;
            } catch (RuntimeException ex) {
                // FAILURE RECOVERY STRATEGY:
                // 1. Shared 'value' was NOT mutated (atomic rollback / zero partial corruption).
                // 2. Hand off turn to next healthy worker so pipeline does NOT deadlock!
                System.err.printf("[RECOVERY] Worker-%d failed at %d: %s. Reassigning turn.%n",
                        workerId, value + 1, ex.getMessage());
                turn = (turn + 1) % numWorkers;
                // Optionally: push failed task to retry queue / DLQ or notify supervisor
                throw ex;
            } finally {
                // CRITICAL: Always wake waiting threads even on exception!
                turnChanged.signalAll();
            }
        } finally {
            // CRITICAL: Always release lock in finally so a crashing thread never deadlocks the pool!
            lock.unlock();
        }
    }
}</pre>

      <h3>What If a Thread Dies Completely (<code>OutOfMemoryError</code> / Uncaught Exception)?</h3>
      <ul>
        <li><b>Lock Safety:</b> <code>ReentrantLock.unlock()</code> in <code>finally</code> (or <code>synchronized</code>) automatically releases the monitor if an exception unwinds the stack. (If a thread dies externally or blocks forever, use <code>lock.tryLock(timeout, unit)</code> so healthy threads don't hang indefinitely!)</li>
        <li><b>Thread Pool / Future Visibility:</b> Exceptions inside <code>ExecutorService.submit()</code> are swallowed inside the <code>Future</code> until <code>future.get()</code> is called; with <code>execute()</code>, attach a <code>Thread.UncaughtExceptionHandler</code> to log, alert, and spawn/compensate.</li>
        <li><b>Compensation / State Snapshot:</b> If an update touches multiple resources (e.g. counter + DB row + audit log), never mutate the shared counter until the external step succeeds, OR wrap with a compensating rollback / Saga / <code>AtomicReference&lt;State&gt;</code> CAS swap.</li>
        <li><b>Watchdog / Heartbeat Timeout:</b> If Thread 2 stalls indefinitely without throwing, <code>await(timeout, TimeUnit.SECONDS)</code> lets a supervisor detect the stalled turn and reassign it.</li>
      </ul>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Always put <code>lock.unlock()</code> and <code>condition.signalAll()</code> in <code>finally</code></b>—a single uncaught exception without <code>finally</code> permanently freezes all waiting threads.</li>
        <li><b>Stage changes locally before committing</b> (copy-on-write / local <code>candidateNext</code>) so a mid-update exception leaves the shared state untouched.</li>
        <li><b>Skip or hand off the turn on failure</b> (or re-queue via retry/DLQ) so one poisoned worker does not stall the entire strict-<code>+1</code> pipeline.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "In a strict round-robin multi-threaded counter where Worker-1 throws a RuntimeException mid-update, what happens if you release the lock in finally but forget to advance 'turn' and call signalAll()?",
        opts: [
          "The JVM automatically advances turn to Worker-2",
          "Worker-0 and Worker-2 wait forever because turn remains 1 and nobody wakes them (liveness deadlock)",
          "AtomicInteger resets to 0",
          "A ConcurrentModificationException is thrown"
        ],
        correct: 1,
        explain: "Even though the lock is released, Worker-0 and Worker-2 are parked in await() waiting for turn != 1. Without advancing turn and signaling, the pipeline hangs permanently."
      }
    ]
  },
  {
    id: "print-numbers-multithread",
    num: "19",
    title: "Coding: Print Numbers Starting from 1 Using Multiple Threads (+ Cross-Questions)",
    category: "CONCURRENCY",
    icon: "🔢",
    tag: "Odd-Even · N-Thread Round-Robin · wait/notifyAll · Semaphore · Virtual Threads",
    content: `
      <p>One of the most frequent live-coding Java concurrency challenges: <b>Print <code>1, 2, 3, ..., N</code> strictly in order across 2 threads (Odd/Even) or <code>K</code> threads (T1, T2, T3...)</b>, followed by rapid-fire cross-questions on JMM and locking primitives.</p>

      <h3>Solution 1: N Threads Printing <code>1..max</code> Using <code>wait() / notifyAll()</code></h3>
<pre class="code-block">public class OrderedNumberPrinter {
    private int current = 1;
    private final int max;
    private final int totalThreads;

    public OrderedNumberPrinter(int max, int totalThreads) {
        this.max = max;
        this.totalThreads = totalThreads;
    }

    public void printNumbers(int threadIndex) { // 0-based: 0, 1, ..., totalThreads - 1
        synchronized (this) {
            while (current &lt;= max) {
                // Thread i prints when (current - 1) % totalThreads == threadIndex
                while (current &lt;= max &amp;&amp; (current - 1) % totalThreads != threadIndex) {
                    try {
                        wait();
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        return;
                    }
                }
                if (current &lt;= max) {
                    System.out.println("Thread-" + (threadIndex + 1) + ": " + current);
                    current++;
                    notifyAll();
                }
            }
        }
    }

    public static void main(String[] args) {
        OrderedNumberPrinter printer = new OrderedNumberPrinter(15, 3);
        for (int i = 0; i &lt; 3; i++) {
            final int idx = i;
            new Thread(() -&gt; printer.printNumbers(idx)).start();
        }
    }
}</pre>

      <h3>Solution 2: Zero-Contention Ring Using <code>Semaphore[]</code> (No Spurious Wakeups!)</h3>
<pre class="code-block">import java.util.concurrent.Semaphore;

public class SemaphoreNumberPrinter {
    public static void main(String[] args) {
        int max = 10, k = 3;
        Semaphore[] sems = new Semaphore[k];
        for (int i = 0; i &lt; k; i++) {
            sems[i] = new Semaphore(i == 0 ? 1 : 0); // Only Thread-0 starts with 1 permit
        }

        for (int i = 0; i &lt; k; i++) {
            final int id = i;
            new Thread(() -&gt; {
                for (int num = id + 1; num &lt;= max; num += k) {
                    try {
                        sems[id].acquire();
                        System.out.println("T" + (id + 1) + ": " + num);
                        sems[(id + 1) % k].release();
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        break;
                    }
                }
                // Release next thread at exit so nobody blocks if max isn't divisible by k
                sems[(id + 1) % k].release();
            }).start();
        }
    }
}</pre>

      <h3>🎯 Interviewer Cross-Questions &amp; Model Answers</h3>
      <div class="callout-box">
        <strong class="callout-title">Cross-Questions You Will Be Asked</strong>
        <b>Q1: Why <code>while</code> instead of <code>if</code> around <code>wait()</code>?</b><br>
        OS threads can suffer <b>spurious wakeups</b>, and with 3+ threads, <code>notifyAll()</code> wakes threads whose turn it isn't yet. <code>while</code> re-checks the condition before proceeding.<br><br>
        <b>Q2: What breaks if you call <code>notify()</code> instead of <code>notifyAll()</code> with 3 threads?</b><br>
        <code>notify()</code> wakes ONE arbitrary waiting thread. If Thread 1 wakes Thread 3 instead of Thread 2, Thread 3 sees it's not its turn and goes back to <code>wait()</code>, and Thread 2 is never woken -&gt; <b>Deadlock</b>! (With 2 threads, <code>notify()</code> works, though <code>notifyAll()</code> or targeted <code>ReentrantLock</code> <code>Condition</code>s per thread is cleaner).<br><br>
        <b>Q3: Why does <code>wait()</code> throw <code>IllegalMonitorStateException</code> outside <code>synchronized</code>?</b><br>
        Checking the predicate and entering wait MUST be atomic under the object monitor lock to avoid the <b>missed-signal race condition</b>.<br><br>
        <b>Q4: How would you optimize this for 100 threads?</b><br>
        <code>notifyAll()</code> wakes all 99 sleeping threads (thundering herd). Use an array of <code>ReentrantLock</code> + per-thread <code>Condition</code> (or <code>Semaphore[100]</code>) so Thread <code>i</code> signals ONLY Thread <code>(i+1)%100</code>.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Always re-check <code>current &lt;= max</code> after exiting the inner <code>while</code> wait loop</b>, otherwise a thread woken at termination prints <code>max + 1</code>!</li>
        <li><b>Preserve interrupt status:</b> Always call <code>Thread.currentThread().interrupt()</code> inside <code>catch (InterruptedException)</code> instead of swallowing it.</li>
        <li><b>Targeted signaling:</b> <code>Semaphore[]</code> or per-thread <code>Condition</code> eliminates thundering-herd wakeups as thread count scales.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "With 3 threads printing 1..100 using a single shared monitor (synchronized + wait), what bug occurs if you replace notifyAll() with notify()?",
        opts: [
          "Numbers print out of order",
          "It can deadlock because notify() may wake a thread whose turn it is NOT, which waits again leaving everyone waiting",
          "It throws IllegalMonitorStateException",
          "Memory leak in heap"
        ],
        correct: 1,
        explain: "With 3+ threads sharing one wait-set, notify() picks one arbitrary waiter. If it picks the wrong thread, that thread returns to wait() without notifying the right thread, deadlocking all threads."
      }
    ]
  }
);
