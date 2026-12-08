window.javaWarmUpData = window.javaWarmUpData || [];

window.javaWarmUpData.push(
  {
    id: "arraylist-internals",
    num: "09",
    title: "Internal Working of ArrayList & Dynamic Resizing",
    category: "CORE_JAVA",
    icon: "📦",
    tag: "elementData · 1.5x Grow · modCount · RandomAccess",
    content: `
      <p><code>ArrayList</code> is backed by a contiguous <code>transient Object[] elementData</code> array and implements <code>RandomAccess</code> (O(1) positional access). Unlike <code>Vector</code>, it is unsynchronized and grows by <b>50% (1.5x)</b> on overflow.</p>

      <h3>Step-by-Step Lifecycle &amp; Resizing Mechanics (JDK 17 / 21)</h3>
      <ol>
        <li><b>Lazy Initialization:</b> <code>new ArrayList&lt;&gt;()</code> does NOT allocate 10 slots immediately! It sets <code>elementData = DEFAULTCAPACITY_EMPTY_ELEMENTDATA</code> (an empty shared array). The array of size <code>10</code> is only allocated on the <b>first <code>add()</code></b>.</li>
        <li><b>Capacity Check:</b> On <code>add(e)</code>, if <code>size == elementData.length</code>, <code>grow(size + 1)</code> is invoked.</li>
        <li><b>1.5x Growth Formula:</b> <code>newCapacity = oldCapacity + (oldCapacity &gt;&gt; 1)</code> (bitwise right-shift divides by 2), computed safely via <code>ArraysSupport.newLength(...)</code> up to <code>SOFT_MAX_ARRAY_LENGTH</code> (<code>Integer.MAX_VALUE - 8</code>).</li>
        <li><b>Array Copy:</b> <code>elementData = Arrays.copyOf(elementData, newCapacity)</code> allocates the new array and copies references using native <code>System.arraycopy</code>.</li>
        <li><b>Fail-Fast Guard:</b> Structural modifications increment <code>protected transient int modCount</code>. Iterators snapshot <code>expectedModCount = modCount</code> and throw <code>ConcurrentModificationException</code> on mismatch.</li>
      </ol>

<pre class="code-block">import java.util.*;

public class ArrayListInternalsDemo {
    public static void main(String[] args) {
        // 1. Pre-sizing avoids multiple Arrays.copyOf allocations &amp; Young GC churn!
        // Adding 100,000 items to default ArrayList triggers ~24 resize copies (10 -&gt; 15 -&gt; 22 -&gt; ... -&gt; 126,645)
        List&lt;String&gt; optimized = new ArrayList&lt;&gt;(100_000);

        // 2. Shrinking after bulk deletions (ArrayList NEVER auto-shrinks!)
        ArrayList&lt;Integer&gt; list = new ArrayList&lt;&gt;(10_000);
        for (int i = 0; i &lt; 10_000; i++) list.add(i);
        list.subList(10, 10_000).clear(); // size is 10, backing array STILL holds 10,000 slots!
        list.trimToSize();                // Explicitly reallocates elementData to length 10

        // 3. Safe removal during iteration (avoids ConcurrentModificationException)
        list.removeIf(n -&gt; n % 2 == 0); // O(N) single shift pass in JDK 8+, vs O(N^2) with iterator.remove()!
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">7–8 YOE Performance Insight: <code>removeIf()</code> vs <code>Iterator.remove()</code></strong>
        Calling <code>it.remove()</code> in a loop shifts remaining elements on <i>every</i> removal (<code>O(N²)</code>). <code>ArrayList.removeIf(Predicate)</code> uses a two-pass BitSet filter and compacts surviving elements in a <b>single <code>O(N)</code> pass</b> while only incrementing <code>modCount</code> once.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Growth factor is 1.5x</b> (<code>old + (old &gt;&gt; 1)</code>), balancing wasted slack memory (~33% max) against resize frequency (whereas <code>Vector</code> doubles by 2x).</li>
        <li><b>ArrayList never shrinks automatically:</b> Removing 99% of elements keeps the huge <code>Object[]</code> pinned in heap until <code>trimToSize()</code> is called.</li>
        <li><b><code>Arrays.asList()</code> &amp; <code>List.of()</code> traps:</b> <code>Arrays.asList</code> returns a fixed-size mutable wrapper (<code>set</code> works, <code>add</code> throws <code>UnsupportedOperationException</code>); <code>List.of()</code> forbids <code>null</code> and is deeply unmodifiable.</li>
        <li><b><code>transient Object[] elementData</code>:</b> Marked <code>transient</code> so custom <code>writeObject</code> only serializes the <code>size</code> active elements instead of trailing <code>null</code> capacity slots.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "How much memory does new ArrayList<String>() allocate for elements immediately upon construction in JDK 17+?",
        opts: [
          "An Object[10] array immediately",
          "Zero element slots — it points to a shared empty array until the first add()",
          "An Object[16] array immediately",
          "It pre-allocates 10 null String objects"
        ],
        correct: 1,
        explain: "JDK 8+ lazily initializes ArrayList capacity to 10 on the first add() call using DEFAULTCAPACITY_EMPTY_ELEMENTDATA."
      }
    ]
  },
  {
    id: "hashmap-internals",
    num: "10",
    title: "HashMap — Internal Working and Production Usage",
    category: "CORE_JAVA",
    icon: "🗂️",
    tag: "hash() Bit-Spread · Power-of-2 Index · Red-Black Tree · Load Factor 0.75",
    content: `
      <p><code>HashMap</code> stores key-value pairs in a <code>Node&lt;K,V&gt;[] table</code> whose length is always a <b>power of two</b> (default initial capacity <code>16</code>, load factor <code>0.75f</code>, resize threshold <code>12</code>).</p>

      <h3>Put / Get / Resize / Treeification Flow (Java 8+)</h3>
      <ol>
        <li><b>Hash Perturbation:</b> <code>hash(key) = (key == null) ? 0 : (h = key.hashCode()) ^ (h &gt;&gt;&gt; 16)</code>. XORing the upper 16 bits into the lower 16 bits prevents collisions when table size <code>n</code> is small and only low bits are masked.</li>
        <li><b>Bucket Index:</b> <code>index = (n - 1) &amp; hash</code>. Because <code>n</code> is a power of 2, <code>n - 1</code> is an all-ones bitmask (e.g., <code>15 = 0b1111</code>), replacing expensive modulo <code>%</code> with a single bitwise AND.</li>
        <li><b>Collision Resolution:</b> Appends <code>Node</code> to linked list in the bucket. In Java 8+, if a bucket reaches <b><code>TREEIFY_THRESHOLD = 8</code></b> AND total table capacity is at least <b><code>MIN_TREEIFY_CAPACITY = 64</code></b>, the bin converts to a <b>Red-Black Tree (<code>TreeNode</code>)</b>, improving worst-case lookup from <code>O(N)</code> to <code>O(log N)</code> (defeating HashDoS attacks). If capacity &lt; 64, it resizes instead of treeifying.</li>
        <li><b>2x Resize Split Without Rehashing:</b> When doubling from <code>oldCap</code> to <code>2 * oldCap</code>, each node either stays at <code>idx</code> (if <code>(e.hash &amp; oldCap) == 0</code>) or moves to <code>idx + oldCap</code>. No <code>hashCode()</code> recalculation needed!</li>
        <li><b>Untreeification:</b> When splitting a tree bin during resize, if a resulting sub-tree has <code>≤ UNTREEIFY_THRESHOLD (6)</code> nodes, it converts back to a linked list.</li>
      </ol>

<pre class="code-block">import java.util.*;

public class HashMapGotchas {
    // Immutable key record (Java 16+) guarantees hashCode never mutates after insertion!
    record AccountKey(String tenantId, long accountId) {}

    public static void main(String[] args) {
        // Pre-size HashMap cleanly in Java 19+ using HashMap.newHashMap(expectedElements)
        // Old formula: (int) Math.ceil(expected / 0.75) + 1
        Map&lt;AccountKey, String&gt; cache = HashMap.newHashMap(1_000);

        AccountKey key = new AccountKey("acme", 42L);
        cache.put(key, "ACTIVE");

        // Null key always hashes to 0 -&gt; bucket 0
        Map&lt;String, String&gt; nullable = new HashMap&lt;&gt;();
        nullable.put(null, "default-fallback");
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">Classic Senior Bug: Mutable Keys &amp; Pre-Sizing Math</strong>
        <b>1. Mutable keys:</b> If you insert a mutable object as a key and later mutate a field used in <code>hashCode()</code>, <code>get(key)</code> looks in the wrong bucket and returns <code>null</code> while the entry leaks in memory forever.<br>
        <b>2. Pre-sizing trap:</b> <code>new HashMap&lt;&gt;(100)</code> sets capacity to the next power of 2 (<code>128</code>), so threshold is <code>128 * 0.75 = 96</code> — inserting 100 items STILL triggers a 256 resize! Use <code>HashMap.newHashMap(100)</code> (Java 19+) or <code>(int)(100 / 0.75f + 1)</code>.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Java 7 vs Java 8 fix:</b> Java 7 inserted new nodes at the <i>head</i> of the bucket, causing circular linked lists and 100% CPU infinite loops under concurrent resizes. Java 8 appends at the <i>tail</i> (preserving order during resize, eliminating the infinite loop—though HashMap is still NOT thread-safe!).</li>
        <li><b>Why <code>8</code> and <code>6</code>?</b> Under a good hash, Poisson distribution says 8 nodes in a bucket happens with probability <code>&lt; 0.00000006</code>. Hysteresis between <code>8</code> (treeify) and <code>6</code> (untreeify) prevents thrashing.</li>
        <li><b><code>equals()</code> &amp; <code>hashCode()</code> contract:</b> Equal objects MUST have equal hashCodes; unequal objects MAY share hashCodes (collisions).</li>
      </ol>
    `,
    quizzes: [
      {
        q: "A HashMap has capacity 32 and a single bucket reaches 8 colliding nodes. What does HashMap do on that put()?",
        opts: [
          "Immediately converts that bucket to a Red-Black Tree",
          "Resizes the table to 64 instead of treeifying, because MIN_TREEIFY_CAPACITY is 64",
          "Throws IllegalStateException",
          "Drops the oldest node"
        ],
        correct: 1,
        explain: "treeifyBin() checks if tab.length < MIN_TREEIFY_CAPACITY (64). When capacity is 32, HashMap calls resize() to double to 64 first before ever treeifying."
      }
    ]
  },
  {
    id: "hashmap-vs-concurrenthashmap",
    num: "11",
    title: "HashMap vs ConcurrentHashMap vs Synchronized HashMap",
    category: "CORE_JAVA",
    icon: "⚖️",
    tag: "Global Mutex · CAS + Bin Locking · Weakly Consistent · Null Rules",
    content: `
      <p>Choosing the wrong map under concurrency causes either catastrophic thread contention (<code>synchronizedMap</code>) or silent data corruption / infinite loops / <code>ConcurrentModificationException</code> (<code>HashMap</code>).</p>

      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Dimension</th><th><code>HashMap</code></th><th><code>Collections.synchronizedMap</code></th><th><code>ConcurrentHashMap</code> (Java 8+)</th></tr></thead>
          <tbody>
            <tr><td><b>Thread Safety</b></td><td>None</td><td>Global mutex lock on <code>this</code></td><td>Lock-free reads; CAS on empty bin + per-bin <code>synchronized(head)</code></td></tr>
            <tr><td><b>Read Contention</b></td><td>N/A</td><td><b>Blocks all readers</b> behind any writer or other reader</td><td><b>Lock-free volatile reads</b> (zero blocking!)</td></tr>
            <tr><td><b>Null Keys / Values</b></td><td>1 null key, many null values</td><td>Allows null if backing map allows</td><td><b>FORBIDDEN</b> (<code>NullPointerException</code>!)</td></tr>
            <tr><td><b>Iterators</b></td><td>Fail-fast (<code>ConcurrentModificationException</code>)</td><td>Fail-fast AND <b>requires manual <code>synchronized(map)</code></b></td><td><b>Weakly consistent</b> (never throws CME)</td></tr>
            <tr><td><b><code>size()</code> Mechanism</b></td><td>Exact field</td><td>Locked field</td><td><code>baseCount + CounterCell[]</code> striped (like <code>LongAdder</code>)</td></tr>
          </tbody>
        </table>
      </div>

<pre class="code-block">import java.util.*;
import java.util.concurrent.*;

public class MapConcurrencyComparison {
    public static void main(String[] args) {
        // 1. SynchronizedMap Iteration Trap
        Map&lt;String, Integer&gt; syncMap = Collections.synchronizedMap(new HashMap&lt;&gt;());
        syncMap.put("a", 1);
        // MUST synchronize externally during iteration, or another thread's put() throws CME!
        synchronized (syncMap) {
            for (var entry : syncMap.entrySet()) {
                System.out.println(entry.getKey() + "=" + entry.getValue());
            }
        }

        // 2. ConcurrentHashMap Atomic Compound Ops
        ConcurrentHashMap&lt;String, LongAdder&gt; metrics = new ConcurrentHashMap&lt;&gt;();
        // NEVER do if (!map.containsKey(k)) map.put(k, v) -&gt; race condition!
        metrics.computeIfAbsent("orders.created", k -&gt; new LongAdder()).increment();
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">7–8 YOE Trap: Why ConcurrentHashMap Forbids <code>null</code> &amp; Recursive <code>computeIfAbsent</code></strong>
        <b>1. Why no <code>null</code>:</b> In a concurrent map, if <code>map.get(k)</code> returned <code>null</code>, you couldn't tell if the key was absent or mapped to <code>null</code> without an atomic <code>containsKey</code> check (which wouldn't be atomic across two calls).<br>
        <b>2. Recursive <code>computeIfAbsent</code> deadlock/IllegalStateException:</b> Inside <code>chm.computeIfAbsent(k1, ...)</code>, the bucket for <code>k1</code> is locked via <code>synchronized</code>. Calling <code>chm.computeIfAbsent(k2, ...)</code> from inside that lambda can deadlock if <code>k2</code> hashes to the same bin (or in JDK 9+ throws <code>IllegalStateException: Recursive update</code>)!
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Java 7 vs Java 8 ConcurrentHashMap:</b> Java 7 used fixed <code>Segment[]</code> (16 <code>ReentrantLock</code>s by default). Java 8 removed Segments for CAS + per-bucket <code>synchronized</code> + cooperative multi-threaded resizing via <code>ForwardingNode</code>.</li>
        <li><b><code>synchronizedMap</code> still fails on compound actions:</b> Even though <code>get()</code> and <code>put()</code> are synchronized individually, <code>if (!m.containsKey(k)) m.put(k, v)</code> is NOT atomic!</li>
        <li><b>When to still use <code>HashMap</code>:</b> Local method variables, thread-confined objects, or read-only maps initialized at startup (wrapped in <code>Map.copyOf()</code>).</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Which scenario will throw an exception or hang in Java 17 ConcurrentHashMap?",
        opts: [
          "Multiple threads calling get() concurrently without locking",
          "Iterating entrySet() while another thread inserts new keys",
          "Calling map.computeIfAbsent(k2, ...) inside the mapping function of map.computeIfAbsent(k1, ...)",
          "Calling mappingCount() under high write contention"
        ],
        correct: 2,
        explain: "ConcurrentHashMap forbids recursive updates inside computeIfAbsent (throwing IllegalStateException or causing bin-lock deadlock if keys collide)."
      }
    ]
  },
  {
    id: "map-vs-list",
    num: "12",
    title: "Map vs List — Differences and When to Use Each",
    category: "CORE_JAVA",
    icon: "🧭",
    tag: "Indexed Sequence vs Key-Value · Memory Footprint · LRU & Indexing",
    content: `
      <p>Both are foundational Collection framework hierarchies, yet <code>List</code> (<code>Collection</code>) models an <b>ordered, index-addressed sequence permitting duplicates</b>, whereas <code>Map</code> (not a <code>Collection</code>!) models an <b>associative key-to-value dictionary with unique keys</b>.</p>

      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Feature</th><th><code>List</code> (<code>ArrayList</code> / <code>LinkedList</code>)</th><th><code>Map</code> (<code>HashMap</code> / <code>LinkedHashMap</code> / <code>TreeMap</code>)</th></tr></thead>
          <tbody>
            <tr><td><b>Access Pattern</b></td><td>By integer index <code>get(i)</code> — <code>O(1)</code> (ArrayList)</td><td>By domain key <code>get(k)</code> — <code>O(1)</code> avg (HashMap), <code>O(log N)</code> (TreeMap)</td></tr>
            <tr><td><b>Search by Value/Key</b></td><td><code>contains()</code> / <code>indexOf()</code> is <b>O(N)</b></td><td><code>containsKey()</code> is <b>O(1)</b>; <code>containsValue()</code> is <code>O(N)</code></td></tr>
            <tr><td><b>Duplicates</b></td><td>Allowed</td><td>Unique keys (new put overwrites old value); duplicate values allowed</td></tr>
            <tr><td><b>Memory per Element</b></td><td>~4 bytes (compressed OOP ref in <code>ArrayList</code>)</td><td>~32 bytes per <code>HashMap.Node</code> object + table slack (~8x heavier!)</td></tr>
            <tr><td><b>Ordering</b></td><td>Preserves insertion index</td><td><code>HashMap</code>: unordered; <code>LinkedHashMap</code>: insertion/access order; <code>TreeMap</code>: sorted keys</td></tr>
          </tbody>
        </table>
      </div>

<pre class="code-block">import java.util.*;

public class MapVsListPatterns {
    record User(long id, String email) {}

    // Pattern 1: Convert List to Map for O(1) joins in memory (prevents O(N*M) nested loops!)
    public static Map&lt;Long, User&gt; indexById(List&lt;User&gt; users) {
        Map&lt;Long, User&gt; byId = HashMap.newHashMap(users.size());
        for (User u : users) {
            // Merge function prevents IllegalStateException on duplicate keys
            byId.putIfAbsent(u.id(), u);
        }
        return byId;
    }

    // Pattern 2: Bounded LRU Cache using LinkedHashMap (accessOrder = true)
    public static &lt;K, V&gt; Map&lt;K, V&gt; createLruCache(int maxEntries) {
        return new LinkedHashMap&lt;&gt;(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry&lt;K, V&gt; eldest) {
                return size() &gt; maxEntries;
            }
        };
    }
}</pre>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Avoid O(N²) List-in-List lookups:</b> Whenever you see a loop over <code>orders</code> doing <code>users.stream().filter(u -&gt; u.id() == o.userId())</code>, index <code>users</code> into a <code>Map&lt;Long, User&gt;</code> first to drop complexity from <code>O(N*M)</code> to <code>O(N+M)</code>.</li>
        <li><b><code>Map</code> does NOT extend <code>Collection</code></b> because a map holds two-element associations rather than single elements; instead it exposes three collection views: <code>keySet()</code>, <code>values()</code>, and <code>entrySet()</code>.</li>
        <li><b>Memory efficiency:</b> For tiny collections (≤ 5–10 items) scanned rarely, a small <code>ArrayList</code>/array is faster and uses 8x less memory than allocating a <code>HashMap</code>.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "You receive 50,000 orders and 10,000 customers from two service calls and must enrich each order with customer tier. What is the optimal structure?",
        opts: [
          "Keep customers in a LinkedList and call stream().filter() per order",
          "Index customers into a HashMap<CustomerId, Customer> in O(M) and enrich orders in O(N)",
          "Sort both lists and binary search without allocating anything",
          "Use CopyOnWriteArrayList for customers"
        ],
        correct: 1,
        explain: "Indexing customers into a HashMap takes O(M) and each lookup is O(1), yielding O(N + M) total instead of O(N * M)."
      }
    ]
  },
  {
    id: "interface-concept",
    num: "13",
    title: "Interface — Concept, Evolution (Java 8–21) & Usage",
    category: "CORE_JAVA",
    icon: "🔌",
    tag: "Contract · Default/Private Methods · Sealed Interfaces · Hexagonal Ports",
    content: `
      <p>An <code>interface</code> defines a <b>behavioral contract</b> decoupled from implementation inheritance. Since Java 8, 9, and 17, interfaces have evolved far beyond pure abstract method lists.</p>

      <h3>Evolution &amp; Rules You Must Know at 7–8 YOE</h3>
      <ul>
        <li><b>Implicit modifiers:</b> Methods are <code>public abstract</code> (unless <code>default</code>/<code>static</code>/<code>private</code>); fields are always <code>public static final</code> constants.</li>
        <li><b>Java 8 <code>default</code> &amp; <code>static</code> methods:</b> Allowed backward-compatible API evolution (e.g., <code>Collection.stream()</code>) without breaking existing implementations.</li>
        <li><b>Java 9 <code>private</code> methods:</b> Share helper logic between multiple <code>default</code> methods without exposing it in the public contract.</li>
        <li><b>Diamond Problem Resolution Rules:</b> (1) Class wins over interface; (2) More specific sub-interface wins over super-interface; (3) If two unrelated interfaces define the same <code>default</code> method, the implementing class <b>must override it</b> and explicitly resolve via <code>InterfaceA.super.method()</code>.</li>
        <li><b>Java 17 <code>sealed interface</code>:</b> Restricts which implementations are allowed (<code>permits</code>), enabling exhaustive <code>switch</code> pattern matching in Java 21!</li>
      </ul>

<pre class="code-block">// Hexagonal Port + Strategy + Java 17 Sealed Result
public sealed interface PaymentResult permits PaymentResult.Success, PaymentResult.Declined {
    record Success(String txId) implements PaymentResult {}
    record Declined(String reason, boolean retryable) implements PaymentResult {}
}

public interface PaymentGateway {
    PaymentResult charge(String orderId, long amountCents);

    // Java 8 default + Java 9 private helper
    default PaymentResult chargeWithLogging(String orderId, long amountCents) {
        logAttempt(orderId, amountCents);
        return charge(orderId, amountCents);
    }

    private void logAttempt(String orderId, long amountCents) {
        System.out.println("Charging " + orderId + " for " + amountCents);
    }
}</pre>

      <h3>Interface vs Abstract Class (Senior Decision Matrix)</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Use an <code>Interface</code> when...</th><th>Use an <code>Abstract Class</code> when...</th></tr></thead>
          <tbody>
            <tr><td>Defining a capability/role across unrelated classes (<code>Comparable</code>, <code>PaymentGateway</code>)</td><td>Sharing mutable state (non-final fields), constructors, or template-method invariants across tightly coupled subclasses</td></tr>
            <tr><td>Multiple inheritance of behavior is needed</td><td>You need <code>protected</code>/package-private methods or constructor initialization</td></tr>
            <tr><td>Designing Dependency Inversion ports / Spring mocks</td><td>Enforcing a common lifecycle skeleton (e.g., <code>AbstractQueuedSynchronizer</code>)</td></tr>
          </tbody>
        </table>
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b><code>@FunctionalInterface</code>:</b> Has exactly one abstract method (SAM); may have any number of <code>default</code>, <code>static</code>, or <code>Object</code> methods (like <code>equals</code>).</li>
        <li><b>Spring AOP Proxy Rule:</b> JDK Dynamic Proxies only proxy <b>interfaces</b>; if a bean implements no interface (or <code>proxyTargetClass=true</code>, default in Spring Boot), Spring uses CGLIB subclass proxies.</li>
        <li><b>Program to interfaces at module/service boundaries,</b> not blindly for every internal POJO or 1-to-1 service class with zero alternative implementations.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Class C extends Class A and implements Interface B. Both A and B define a concrete method void run() (public in both). Which one executes on new C().run()?",
        opts: [
          "Compile-time ambiguity error",
          "Class A's method wins ('Class wins' rule in Java)",
          "Interface B's default method wins",
          "Runtime AbstractMethodError"
        ],
        correct: 1,
        explain: "Java's three resolution rules state: (1) Classes always win over interface default methods, ensuring binary compatibility."
      }
    ]
  },
  {
    id: "dependency-injection",
    num: "14",
    title: "Dependency Injection (DI) — Concept, Types & Spring Internals",
    category: "CORE_JAVA",
    icon: "💉",
    tag: "IoC · Constructor vs Field Injection · AOP Proxy · Circular Dependencies",
    content: `
      <p><b>Dependency Injection</b> is a design pattern implementing <b>Inversion of Control (IoC)</b> and the <b>Dependency Inversion Principle (DIP)</b>: instead of a class instantiating its collaborators with <code>new</code> or looking them up via static singletons, an external assembler (e.g., Spring's <code>ApplicationContext</code>) supplies those dependencies.</p>

      <h3>Three Injection Styles — Why Constructor Injection Wins</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Style</th><th>Immutability (<code>final</code>)</th><th>Unit Testability</th><th>Circular Dep Detection</th><th>Verdict</th></tr></thead>
          <tbody>
            <tr><td><b>Constructor Injection</b></td><td>Yes (<code>private final</code>)</td><td>Pure POJO <code>new Service(mockRepo)</code> without Spring</td><td>Fails fast at startup</td><td><b>Recommended Always</b></td></tr>
            <tr><td><b>Setter Injection</b></td><td>No</td><td>Easy, but allows partially initialized object</td><td>Masks cycles via 2-step wiring</td><td>Optional/mutable deps only</td></tr>
            <tr><td><b>Field Injection (<code>@Autowired</code>)</b></td><td>No</td><td>Requires reflection or full Spring context</td><td>Hides bloated class coupling (SRP smell)</td><td><b>Avoid in production code</b></td></tr>
          </tbody>
        </table>
      </div>

<pre class="code-block">@Service
public class CheckoutService {
    private final PaymentGateway paymentGateway;
    private final OrderRepository orderRepository;

    // Single constructor: @Autowired is optional since Spring 4.3
    public CheckoutService(@Qualifier("stripeGateway") PaymentGateway paymentGateway,
                           OrderRepository orderRepository) {
        this.paymentGateway = Objects.requireNonNull(paymentGateway);
        this.orderRepository = Objects.requireNonNull(orderRepository);
    }

    @Transactional
    public Receipt placeOrder(OrderRequest req) {
        var order = orderRepository.save(Order.pending(req));
        paymentGateway.charge(order.getId(), req.amountCents());
        return Receipt.from(order);
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">7–8 YOE Spring Internals Traps</strong>
        <b>1. Circular Dependencies:</b> Spring Boot 2.6+ disables circular references by default (<code>allow-circular-references=false</code>). Fix cycles by introducing an interface/event or extracting a 3rd mediator service—never slap <code>@Lazy</code> as a band-aid.<br>
        <b>2. Singleton injecting Prototype bean:</b> Injecting a <code>@Scope("prototype")</code> bean into a singleton directly gives you the <i>same</i> instance forever! Use <code>ObjectProvider&lt;T&gt;</code> or <code>ScopedProxyMode.TARGET_CLASS</code>.<br>
        <b>3. Self-Invocation Bypasses Proxies:</b> Calling <code>this.internalTransactionalMethod()</code> inside the same bean bypasses the Spring AOP proxy, silently skipping <code>@Transactional</code>, <code>@Async</code>, or <code>@Retryable</code>!
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Why DI exists:</b> Decouples business logic from wiring, enables polymorphic swapping (e.g., Stripe vs Mock gateway), centralizes lifecycle/scopes, and enables fast unit testing with mocks/fakes.</li>
        <li><b>Always use constructor injection with <code>final</code> fields</b> so objects are never observed in a half-constructed state and multi-dependency bloat becomes immediately obvious.</li>
        <li><b>Ambiguity resolution:</b> When multiple beans implement an interface, resolve cleanly with <code>@Primary</code> or <code>@Qualifier("beanName")</code>, or inject <code>Map&lt;String, Strategy&gt;</code> for dynamic Strategy pattern dispatch!</li>
      </ol>
    `,
    quizzes: [
      {
        q: "In Spring Boot, ServiceA injects a Prototype-scoped BeanB via constructor injection. How many instances of BeanB are created across 1,000 requests to ServiceA?",
        opts: [
          "1,000 instances (one per request)",
          "1 instance total, because ServiceA is a singleton and its constructor only runs once",
          "Throws BeanCreationException",
          "10 instances in a thread-local pool"
        ],
        correct: 1,
        explain: "Because ServiceA is a singleton constructed once at startup, BeanB is injected once unless you use ObjectProvider<BeanB> or a scoped proxy."
      }
    ]
  }
);
