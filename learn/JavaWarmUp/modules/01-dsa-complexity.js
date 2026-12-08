window.javaWarmUpData = window.javaWarmUpData || [];

window.javaWarmUpData.push(
  {
    id: "ll-size",
    num: "01",
    title: "How Do You Find the Size of a LinkedList?",
    category: "DSA",
    icon: "🔗",
    tag: "LinkedList · Traversal · Floyd Cycle Guard · O(N) vs O(1)",
    content: `
      <p>At a 7–8 YOE interview, this warm-up tests two distinct layers: <b>(1) Standard JDK internals</b> (<code>java.util.LinkedList</code> stores a cached <code>transient int size</code> field, making <code>list.size()</code> <b>O(1)</b>), and <b>(2) Custom node-based LinkedList traversal</b> where you must guard against null heads, recursion stack overflow on large lists, and <b>hidden cycles</b> that cause infinite loops in production.</p>

      <h3>Iterative, Recursive &amp; Cycle-Safe Implementations</h3>
<pre class="code-block">public class LinkedListSize {
    static class Node&lt;T&gt; {
        T val;
        Node&lt;T&gt; next;
        Node(T val) { this.val = val; }
    }

    // 1. Standard Iterative Traversal — O(N) time, O(1) space (Preferred)
    public static &lt;T&gt; int sizeIterative(Node&lt;T&gt; head) {
        int count = 0;
        Node&lt;T&gt; curr = head;
        while (curr != null) {
            count++;
            curr = curr.next;
        }
        return count;
    }

    // 2. Recursive — O(N) time, O(N) call-stack space (StackOverflowError for N &gt; ~10k)
    public static &lt;T&gt; int sizeRecursive(Node&lt;T&gt; head) {
        if (head == null) return 0;
        return 1 + sizeRecursive(head.next);
    }

    // 3. Cycle-Safe Size (7-8 YOE Production Defense) — O(N) time, O(1) space
    // Prevents infinite loop if corrupted pointers introduce a cycle
    public static &lt;T&gt; int sizeCycleSafe(Node&lt;T&gt; head) {
        if (head == null) return 0;
        Node&lt;T&gt; slow = head, fast = head;
        boolean hasCycle = false;

        while (fast != null &amp;&amp; fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                hasCycle = true;
                break;
            }
        }

        if (!hasCycle) return sizeIterative(head);

        // Locate cycle start
        slow = head;
        while (slow != fast) {
            slow = slow.next;
            fast = fast.next;
        }
        Node&lt;T&gt; cycleStart = slow;

        // Count tail nodes before cycle + nodes inside cycle
        int count = 0;
        Node&lt;T&gt; curr = head;
        while (curr != cycleStart) {
            count++;
            curr = curr.next;
        }
        do {
            count++;
            curr = curr.next;
        } while (curr != cycleStart);

        return count; // Exact count of unique nodes
    }
}</pre>

      <h3>JDK <code>java.util.LinkedList</code> vs Custom Node List</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Aspect</th><th><code>java.util.LinkedList</code></th><th>Custom Singly LinkedList</th></tr></thead>
          <tbody>
            <tr><td><b><code>size()</code> Time</b></td><td><b>O(1)</b> — reads cached <code>size</code> field</td><td><b>O(N)</b> unless you maintain a counter field</td></tr>
            <tr><td><b>Memory Overhead</b></td><td>~40 bytes/node (24B Node obj + <code>prev</code>, <code>next</code>, <code>item</code> refs)</td><td>~24 bytes/node (Header + <code>val</code> + <code>next</code>)</td></tr>
            <tr><td><b>CPU Cache Locality</b></td><td>Poor (heap-scattered nodes cause L1/L2 cache misses)</td><td>Poor unless arena/array-backed</td></tr>
          </tbody>
        </table>
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b><code>java.util.LinkedList.size()</code> is O(1)</b> because JDK maintains an internal <code>size</code> integer updated on every <code>link*</code> / <code>unlink*</code> operation.</li>
        <li><b>Avoid recursion for LinkedList traversal in Java:</b> Java does not perform Tail-Call Optimization (TCO). A list of 20,000+ nodes will throw <code>StackOverflowError</code>.</li>
        <li><b>ConcurrentLinkedQueue caveat:</b> In lock-free concurrent linked structures like <code>ConcurrentLinkedQueue</code>, <code>size()</code> is <b>NOT O(1)</b> — it traverses the queue in <b>O(N)</b> and is only an estimate under concurrent modification!</li>
        <li><b>Cycle protection:</b> If asked about corrupted/untrusted node graphs, mention Floyd's tortoise-and-hare check before counting.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Which statement is true about size() across Java's standard linked collections?",
        opts: [
          "Both java.util.LinkedList.size() and ConcurrentLinkedQueue.size() are O(1)",
          "java.util.LinkedList.size() is O(1), whereas ConcurrentLinkedQueue.size() is O(N)",
          "java.util.LinkedList.size() traverses from head to tail in O(N)",
          "Java performs tail-call optimization on recursive LinkedList traversal"
        ],
        correct: 1,
        explain: "java.util.LinkedList caches size in a field (O(1)), while ConcurrentLinkedQueue avoids a shared atomic size counter to prevent CAS contention, making its size() an O(N) traversal."
      }
    ]
  },
  {
    id: "ll-middle",
    num: "02",
    title: "How Do You Find the Middle Value of a LinkedList?",
    category: "DSA",
    icon: "🎯",
    tag: "Two Pointers · Fast & Slow · Single Pass O(N) / O(1)",
    content: `
      <p>The optimal approach uses <b>Floyd's Two-Pointer (Fast &amp; Slow)</b> technique to find the middle node in a <b>single pass</b> (<code>O(N)</code> time, <code>O(1)</code> auxiliary space) without computing the list length first.</p>

      <h3>Left-Middle vs Right-Middle Convention (Even Length)</h3>
      <p>For odd lengths (e.g., <code>1 -&gt; 2 -&gt; 3 -&gt; 4 -&gt; 5</code>), there is one middle: <code>3</code>. For even lengths (e.g., <code>1 -&gt; 2 -&gt; 3 -&gt; 4</code>), interviewers frequently clarify whether you want the <b>second middle (<code>3</code>, LeetCode 876)</b> or the <b>first middle (<code>2</code>, useful for Merge Sort splitting)</b>.</p>

<pre class="code-block">public class LinkedListMiddle {
    static class Node {
        int val;
        Node next;
        Node(int val) { this.val = val; }
    }

    // Returns RIGHT middle on even length: [1,2,3,4] -&gt; 3
    public static Node findRightMiddle(Node head) {
        if (head == null) return null;
        Node slow = head, fast = head;
        while (fast != null &amp;&amp; fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }

    // Returns LEFT middle on even length: [1,2,3,4] -&gt; 2 (Ideal for Merge Sort split)
    public static Node findLeftMiddle(Node head) {
        if (head == null) return null;
        Node slow = head, fast = head.next;
        while (fast != null &amp;&amp; fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">7–8 YOE Follow-Up: Two-Pass vs Single-Pass Cache Locality</strong>
        Even though fast/slow makes 1 logical pass, <code>fast</code> and <code>slow</code> touch 1.5x total pointers (<code>fast</code> jumps <code>N</code> nodes, <code>slow</code> reads <code>N/2</code> nodes). Because <code>fast</code> warms the CPU cache lines (or prefetches) if the list fits in L2/L3 cache, single-pass is still fast, avoids holding an integer length counter, and works cleanly on streaming/immutable node chains.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Condition order matters:</b> Always write <code>while (fast != null &amp;&amp; fast.next != null)</code> — reversing them throws <code>NullPointerException</code> on even-length lists.</li>
        <li><b>Starting <code>fast = head</code> vs <code>fast = head.next</code>:</b> <code>fast = head</code> gives the <b>second (right)</b> middle; <code>fast = head.next</code> gives the <b>first (left)</b> middle (crucial when splitting a list for Merge Sort so a 2-node list splits into <code>1 + 1</code> instead of infinite recursion <code>2 + 0</code>).</li>
        <li><b>Edge cases to state upfront:</b> <code>head == null</code> (return null), 1-node list (returns <code>head</code>), 2-node list, and cyclic lists (guard with step limit or cycle check).</li>
      </ol>
    `,
    quizzes: [
      {
        q: "When splitting a 2-node LinkedList [1 -> 2] for Merge Sort, why must we find the LEFT middle instead of the RIGHT middle?",
        opts: [
          "Left middle uses O(1) space while right middle uses O(N)",
          "Right middle returns node 2, leaving [1, 2] intact if you cut after slow, causing infinite recursion",
          "Left middle avoids NullPointerException on 1-node lists",
          "Right middle fails on odd-length lists"
        ],
        correct: 1,
        explain: "On [1, 2], right middle is node 2 (slow.next == null), so cutting slow.next doesn't shrink the left half [1, 2], causing infinite recursion / StackOverflowError."
      }
    ]
  },
  {
    id: "anagrams",
    num: "03",
    title: "Checking If Two Strings or Words Are Anagrams",
    category: "DSA",
    icon: "🔤",
    tag: "Strings · Words · Unicode CodePoints · Grouping Anagrams",
    content: `
      <p>This covers both <b>"check if two strings are anagrams"</b> and <b>"check if two words are anagrams"</b>. Two words/strings are anagrams if they contain the exact same characters (or Unicode code points) with identical frequencies, regardless of order.</p>

      <h3>Approach Comparison</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Approach</th><th>Time</th><th>Space</th><th>When to Use</th></tr></thead>
          <tbody>
            <tr><td><b>Fixed Frequency Array <code>int[26]</code></b></td><td>O(N)</td><td>O(1) (104 bytes)</td><td>Lowercase English words (<code>'a'..'z'</code>)</td></tr>
            <tr><td><b>Sorting <code>char[]</code> + <code>Arrays.equals</code></b></td><td>O(N log N)</td><td>O(N)</td><td>Simple code; canonical key for grouping</td></tr>
            <tr><td><b><code>HashMap&lt;Integer, Integer&gt;</code> on <code>codePoints()</code></b></td><td>O(N)</td><td>O(K) unique chars</td><td>Production i18n: Unicode, emojis, accented characters</td></tr>
          </tbody>
        </table>
      </div>

<pre class="code-block">import java.text.Normalizer;
import java.util.*;

public class AnagramChecker {

    // 1. Optimal for two lowercase English words — O(N) time, O(1) space
    public static boolean areWordsAnagramAscii(String w1, String w2) {
        if (w1 == null || w2 == null || w1.length() != w2.length()) return false;
        int[] freq = new int[26];
        for (int i = 0; i &lt; w1.length(); i++) {
            freq[w1.charAt(i) - 'a']++;
            freq[w2.charAt(i) - 'a']--;
        }
        for (int count : freq) {
            if (count != 0) return false;
        }
        return true;
    }

    // 2. Production String Anagram (ignores spaces/punctuation, case-insensitive, Unicode-safe)
    public static boolean areStringsAnagramUnicode(String s1, String s2) {
        if (s1 == null || s2 == null) return false;
        // Canonical Unicode composition (e.g., e + combining accent == é)
        String n1 = Normalizer.normalize(s1, Normalizer.Form.NFC);
        String n2 = Normalizer.normalize(s2, Normalizer.Form.NFC);

        Map&lt;Integer, Integer&gt; counts = new HashMap&lt;&gt;();
        n1.codePoints()
          .filter(Character::isLetterOrDigit)
          .map(Character::toLowerCase)
          .forEach(cp -&gt; counts.merge(cp, 1, Integer::sum));

        int[] remaining = { counts.size() };
        for (int cp : n2.codePoints()
                        .filter(Character::isLetterOrDigit)
                        .map(Character::toLowerCase)
                        .toArray()) {
            Integer c = counts.get(cp);
            if (c == null || c == 0) return false;
            if (c == 1) {
                counts.remove(cp);
            } else {
                counts.put(cp, c - 1);
            }
        }
        return counts.isEmpty();
    }

    // 3. Follow-up: Group Anagrams from a word list — O(N * L)
    public static List&lt;List&lt;String&gt;&gt; groupAnagrams(String[] words) {
        Map&lt;String, List&lt;String&gt;&gt; map = new HashMap&lt;&gt;();
        for (String word : words) {
            int[] freq = new int[26];
            for (char c : word.toCharArray()) freq[c - 'a']++;
            // Build unambiguous signature like "#1#0#2..."
            StringBuilder key = new StringBuilder(52);
            for (int f : freq) key.append('#').append(f);
            map.computeIfAbsent(key.toString(), k -&gt; new ArrayList&lt;&gt;()).add(word);
        }
        return new ArrayList&lt;&gt;(map.values());
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">Senior Trap: Why Prime Multiplication Fails</strong>
        Mapping <code>'a'..'z'</code> to the first 26 primes and multiplying them seems clever in <code>O(N)</code>, but even a 15-character word with <code>'z'</code> (prime 101) overflows 64-bit <code>long</code> (<code>101^10 &gt; 2^63 - 1</code>). Never ship prime-product hashing for arbitrary strings.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Length short-circuit:</b> For pure word anagrams (no whitespace stripping), <code>w1.length() != w2.length()</code> returns <code>false</code> in <code>O(1)</code>.</li>
        <li><b>Unicode awareness:</b> Java <code>char</code> is UTF-16 (16-bit). Emojis and supplementary characters use 2 <code>char</code>s (surrogate pairs). Using <code>String.codePoints()</code> + <code>Normalizer.NFC</code> impresses senior interviewers.</li>
        <li><b>Signature delimiter in Group Anagrams:</b> Use <code>#1#10</code> instead of <code>110</code> so frequency <code>11</code> + <code>0</code> doesn't collide with <code>1</code> + <code>10</code>.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Why is prime-number multiplication for anagram checking unsafe in production Java?",
        opts: [
          "Prime multiplication takes O(N^2) time",
          "It quickly overflows 64-bit long for strings with repeated letters near 'z'",
          "HashMap does not support Long keys",
          "It cannot handle uppercase characters"
        ],
        correct: 1,
        explain: "The 26th prime is 101. Multiplying 101 even 10 times exceeds Long.MAX_VALUE (~9.22e18), causing silent overflow collisions."
      }
    ]
  },
  {
    id: "palindrome",
    num: "04",
    title: "Checking If a String or Number Is a Palindrome",
    category: "DSA",
    icon: "🔁",
    tag: "Two Pointers · Integer Half-Reversal · No String Conversion",
    content: `
      <p>Interviewers test two variants here: <b>(1) Alphanumeric String Palindrome</b> (in-place two pointers, <code>O(1)</code> space) and <b>(2) Integer Palindrome without converting to a String</b> (avoiding heap allocation and integer overflow).</p>

<pre class="code-block">public class PalindromeChecker {

    // 1. String Palindrome (ignores non-alphanumeric, case-insensitive) — O(N) time, O(1) space
    public static boolean isStringPalindrome(String s) {
        if (s == null) return false;
        int left = 0, right = s.length() - 1;
        while (left &lt; right) {
            while (left &lt; right &amp;&amp; !Character.isLetterOrDigit(s.charAt(left))) {
                left++;
            }
            while (left &lt; right &amp;&amp; !Character.isLetterOrDigit(s.charAt(right))) {
                right--;
            }
            if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right))) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }

    // 2. Number Palindrome WITHOUT String conversion — O(log10 N) time, O(1) space
    // Reverses ONLY the second half to avoid Integer.MAX_VALUE overflow!
    public static boolean isNumberPalindrome(int x) {
        // Negative numbers (-121 -&gt; 121-) and non-zero numbers ending in 0 (10, 100) are NOT palindromes
        if (x &lt; 0 || (x % 10 == 0 &amp;&amp; x != 0)) {
            return false;
        }
        int reversedHalf = 0;
        while (x &gt; reversedHalf) {
            reversedHalf = reversedHalf * 10 + (x % 10);
            x /= 10;
        }
        // Even digits: x == reversedHalf (e.g., 1221 -&gt; x=12, rev=12)
        // Odd digits:  x == reversedHalf / 10 (e.g., 12321 -&gt; x=12, rev=123)
        return x == reversedHalf || x == reversedHalf / 10;
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">Why Half-Reversal Beats Full-Reversal</strong>
        If <code>x = 2_147_483_647</code> (<code>Integer.MAX_VALUE</code>), reversing the entire number produces <code>7_463_847_412</code>, overflowing a 32-bit <code>int</code>. Stopping at <code>while (x &gt; reversedHalf)</code> guarantees <code>reversedHalf</code> never exceeds ~100,000 for 32-bit ints, completely eliminating overflow.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Trailing zero guard:</b> <code>x % 10 == 0 &amp;&amp; x != 0</code> is mandatory because <code>10</code> would otherwise shrink to <code>x=1, reversedHalf=0</code>, wait: <code>1 == 0</code> is false, EXCEPT for <code>10</code> on loop exit: <code>x=0, reversedHalf=1</code> -&gt; <code>reversedHalf / 10 == 0 == x</code>! Without the guard, <code>10</code> would falsely return <code>true</code>!</li>
        <li><b>Zero allocation:</b> Two-pointer string checking avoids creating temporary cleaned strings or <code>StringBuilder</code> buffers.</li>
        <li><b>Unicode supplementary chars:</b> If strings can contain emojis, replace <code>charAt</code> with <code>codePointAt</code> / <code>codePointBefore</code> + <code>Character.charCount(cp)</code>.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "In the half-reversal algorithm for integer palindromes, what happens for x = 10 if you forget the guard (x % 10 == 0 && x != 0)?",
        opts: [
          "It throws ArithmeticException",
          "It returns true because x becomes 0 and reversedHalf/10 becomes 0",
          "It enters an infinite loop",
          "It overflows Integer.MAX_VALUE"
        ],
        correct: 1,
        explain: "For x=10: iteration 1 gives reversedHalf = 0*10 + 0 = 0, x = 1. Iteration 2 gives reversedHalf = 1, x = 0. Then x == reversedHalf / 10 (0 == 0) evaluates to true!"
      }
    ]
  },
  {
    id: "complexity",
    num: "05",
    title: "Time & Space Complexity and How to Calculate Them",
    category: "DSA",
    icon: "⏱️",
    tag: "Big-O · Amortized · Auxiliary vs Total · JVM Reality",
    content: `
      <p><b>Time complexity</b> measures how the number of elementary operations scales with input size <code>N</code>; <b>Space complexity</b> measures extra memory allocated (<b>auxiliary space</b>) plus input space (<b>total space</b>), including recursion call-stack frames.</p>

      <h3>Asymptotic Notations</h3>
      <ul>
        <li><b>O (Big-O):</b> Upper bound (worst-case growth rate).</li>
        <li><b>Ω (Omega):</b> Lower bound (best-case growth rate).</li>
        <li><b>Θ (Theta):</b> Tight bound (both upper &amp; lower bound match).</li>
        <li><b>Amortized O(1):</b> Average cost per operation over a worst-case sequence (e.g., <code>ArrayList.add</code> resizing occasionally in <code>O(N)</code> averages out to <code>O(1)</code> per insert).</li>
      </ul>

      <h3>How to Calculate Complexity from Code Patterns</h3>
      <div class="table-wrapper">
        <table class="data-table">
          <thead><tr><th>Code Pattern</th><th>Time</th><th>Why</th></tr></thead>
          <tbody>
            <tr><td><code>for (i=0; i&lt;N; i++)</code></td><td>O(N)</td><td>Linear single pass</td></tr>
            <tr><td><code>for (i=1; i&lt;N; i *= 2)</code></td><td>O(log N)</td><td>Search space doubles/halves each step: <code>2^k = N =&gt; k = log2 N</code></td></tr>
            <tr><td><code>for (i=0; i&lt;N; i++) for (j=0; j&lt;i; j++)</code></td><td>O(N²)</td><td>Arithmetic series: <code>N(N-1)/2</code></td></tr>
            <tr><td><code>for (i=1; i&lt;=N; i++) for (j=i; j&lt;=N; j += i)</code></td><td>O(N log N)</td><td>Harmonic series: <code>N(1 + 1/2 + 1/3 + ... + 1/N) = O(N ln N)</code> (Sieve!)</td></tr>
            <tr><td>Recursive <code>T(N) = 2T(N/2) + O(N)</code></td><td>O(N log N)</td><td>Master Theorem Case 2 (Merge Sort / QuickSort avg)</td></tr>
            <tr><td>Naive Fibonacci <code>T(N) = T(N-1) + T(N-2)</code></td><td>O(2ⁿ) (tightly O(1.618ⁿ))</td><td>Exponential branching tree of depth N</td></tr>
          </tbody>
        </table>
      </div>

<pre class="code-block">// Space Complexity Example: Auxiliary vs Stack Space
int sumIterative(int[] arr) {          // Auxiliary Space: O(1)
    int sum = 0;
    for (int x : arr) sum += x;
    return sum;
}

int sumRecursive(int[] arr, int idx) { // Auxiliary Space: O(N) due to N stack frames!
    if (idx == arr.length) return 0;
    return arr[idx] + sumRecursive(arr, idx + 1);
}</pre>

      <div class="callout-box">
        <strong class="callout-title">7–8 YOE JVM Reality Check</strong>
        Big-O drops constants, <b>but production JVM systems do not</b>. Two <code>O(N)</code> algorithms can differ 10x in latency if one uses a contiguous <code>int[]</code> (hardware prefetcher + L1 cache hits + zero GC) while the other allocates <code>N</code> boxed <code>Integer</code>/<code>Node</code> objects (cache misses + TLAB exhaustion + Young GC pauses). Always mention <b>cache locality and GC allocation rate</b> alongside Big-O.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Drop lower-order terms and constants:</b> <code>3N² + 50N + 1000</code> simplifies to <code>O(N²)</code>.</li>
        <li><b>Distinguish multi-variable inputs:</b> Merging two arrays of sizes <code>M</code> and <code>N</code> is <code>O(M + N)</code>, NOT <code>O(N)</code>; iterating a <code>V</code>-vertex, <code>E</code>-edge graph is <code>O(V + E)</code>.</li>
        <li><b>Never forget recursion stack depth:</b> Balanced tree DFS uses <code>O(log N)</code> space; skewed tree DFS uses <code>O(N)</code> space.</li>
        <li><b>String concatenation in a loop:</b> <code>s += char</code> inside an <code>N</code>-iteration loop in Java without <code>StringBuilder</code> is <code>O(N²)</code> time and <code>O(N²)</code> garbage!</li>
      </ol>
    `,
    quizzes: [
      {
        q: "What is the time complexity of: for (int i = 1; i <= n; i++) for (int j = i; j <= n; j += i) count++; ?",
        opts: [
          "O(N^2)",
          "O(N log N)",
          "O(N sqrt(N))",
          "O(N)"
        ],
        correct: 1,
        explain: "The inner loop runs n/1 + n/2 + n/3 + ... + n/n = n * H_n times. The harmonic series H_n is Theta(log N), so total time is O(N log N)."
      }
    ]
  },
  {
    id: "infinite-binary-search",
    num: "06",
    title: "Search in an Infinitely Long Sorted List of Numbers",
    category: "DSA",
    icon: "♾️",
    tag: "Exponential Search · Galloping Search · O(log i)",
    content: `
      <p>Since the list is conceptually infinite (you cannot call <code>arr.length</code>), standard Binary Search cannot pick an initial <code>high = length - 1</code>. You solve this in two phases using <b>Exponential (Galloping) Search</b> in <code>O(log i)</code> time, where <code>i</code> is the target's index.</p>

      <h3>Two-Phase Algorithm</h3>
      <ol>
        <li><b>Phase 1 — Bracket the range:</b> Start with <code>low = 0, high = 1</code>. While <code>get(high) &lt; target</code>, advance <code>low = high</code> and double <code>high *= 2</code> (or <code>high &lt;&lt;= 1</code>).</li>
        <li><b>Phase 2 — Standard Binary Search:</b> Once <code>target &lt;= get(high)</code>, run binary search within <code>[low, high]</code>.</li>
      </ol>

<pre class="code-block">public class InfiniteSortedSearch {
    // Simulated infinite / unknown-size sorted reader (like LeetCode 702)
    interface ArrayReader {
        int get(int index); // Returns Integer.MAX_VALUE if out of bounds
    }

    public static int search(ArrayReader reader, int target) {
        if (reader.get(0) == target) return 0;

        // Phase 1: Exponentially expand bounds
        int low = 0;
        int high = 1;
        while (reader.get(high) &lt; target) {
            low = high;
            // Guard against int overflow if index grows massive
            if (high &gt; Integer.MAX_VALUE / 2) {
                high = Integer.MAX_VALUE;
                break;
            }
            high &lt;&lt;= 1;
        }

        // Phase 2: Bounded Binary Search in [low, high]
        while (low &lt;= high) {
            int mid = low + ((high - low) &gt;&gt;&gt; 1);
            int val = reader.get(mid);
            if (val == target) return mid;
            if (val &gt; target) {
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return -1;
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">Cross-Question: What If There Is No Sentinel &amp; Out-of-Bounds Throws Exception?</strong>
        If backing storage throws <code>ArrayIndexOutOfBoundsException</code> when <code>high</code> overshoots the finite backing array, catch the exception during Phase 1 or Phase 2 and treat an out-of-bounds read identically to <code>+infinity</code> (<code>val &gt; target</code>), shrinking <code>high = mid - 1</code>. Even better: design the API with a sentinel or <code>OptionalInt</code> instead of exception-driven control flow!
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Why doubling beats +1000 jumps:</b> Fixed step increments degrade to <code>O(N)</code>; exponential doubling guarantees Phase 1 finishes in <code>⌈log₂(i)⌉</code> steps and the resulting window size is <code>i/2</code> to <code>i</code>, so Phase 2 is also <code>O(log i)</code>.</li>
        <li><b>Overflow-safe midpoint:</b> Always use <code>low + ((high - low) &gt;&gt;&gt; 1)</code> instead of <code>(low + high) / 2</code>.</li>
        <li><b>Real-world use case:</b> Exponential search is used in <b>Timsort</b> (Java's <code>Arrays.sort(Object[])</code>) during galloping merge mode and in searching infinite log/time-series streams.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "If the target sits at index i = 1,024 in an infinitely long sorted stream, roughly how many probes does Exponential + Binary Search perform?",
        opts: [
          "~1,024 probes",
          "~20 probes (10 doubling steps + 10 binary search steps)",
          "~512 probes",
          "~100 probes"
        ],
        correct: 1,
        explain: "2^10 = 1024, so Phase 1 takes ~10 doublings and Phase 2 searches a window of size ~512 in ~9-10 steps. Total is O(log i) ≈ 20 probes."
      }
    ]
  },
  {
    id: "sqrt-binary-search",
    num: "07",
    title: "Square Root (Nearest Int & Decimal Precision) via Binary Search",
    category: "DSA",
    icon: "√",
    tag: "Binary Search · Overflow Prevention · Epsilon Precision",
    content: `
      <p>Computing <code>sqrt(x)</code> without <code>Math.sqrt</code> tests binary search boundary control, <b>integer overflow prevention</b>, and handling numbers in <code>(0, 1)</code> where <code>sqrt(x) &gt; x</code> (e.g., <code>sqrt(0.25) = 0.5</code>).</p>

<pre class="code-block">public class SquareRootBinarySearch {

    // 1. Floor Square Root (e.g., sqrt(8) = 2) — Overflow-safe!
    public static int sqrtFloor(int x) {
        if (x &lt; 0) throw new IllegalArgumentException("Negative input: " + x);
        if (x &lt; 2) return x;

        int low = 1, high = x / 2, ans = 1;
        while (low &lt;= high) {
            int mid = low + (high - low) / 2;
            // CRITICAL: Use mid &lt;= x / mid instead of mid * mid &lt;= x to avoid int overflow!
            if (mid &lt;= x / mid) {
                ans = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return ans;
    }

    // 2. Nearest Integer Square Root (e.g., sqrt(8)=2.828 -&gt; 3, sqrt(10)=3.162 -&gt; 3)
    public static int sqrtNearest(int x) {
        int floor = sqrtFloor(x);
        if ((long) floor * floor == x) return floor;
        long ceil = floor + 1L;
        // Compare distance to x: (x - floor^2) vs (ceil^2 - x), or compare (floor + 0.5)^2 vs x
        // (floor + 0.5)^2 = floor^2 + floor + 0.25. Since x is integer, x &gt; floor^2 + floor =&gt; round up!
        return (x - (long) floor * floor &gt; floor) ? (int) ceil : floor;
    }

    // 3. Decimal Precision Square Root (e.g., precision = 1e-6)
    public static double sqrtDecimal(double x, double epsilon) {
        if (x &lt; 0) throw new IllegalArgumentException("Negative input");
        if (x == 0 || x == 1) return x;

        // CRITICAL: For 0 &lt; x &lt; 1 (e.g. 0.25), sqrt(x) is BETWEEN x and 1.0!
        double low = Math.min(1.0, x);
        double high = Math.max(1.0, x);

        while (high - low &gt; epsilon) {
            double mid = low + (high - low) / 2.0;
            if (mid &lt;= x / mid) {
                low = mid;
            } else {
                high = mid;
            }
        }
        return low + (high - low) / 2.0;
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">Cross-Question: Binary Search vs Newton-Raphson Method</strong>
        Binary search converges linearly in <code>O(log(x / ε))</code> iterations (~50 iterations for <code>double</code>). <b>Newton-Raphson</b> (<code>g = 0.5 * (g + x / g)</code>) converges quadratically in ~5–7 iterations for 64-bit numbers and is how <code>BigDecimal.sqrt</code> / numerical libraries operate.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Never write <code>mid * mid &lt;= x</code> with <code>int</code>:</b> For <code>x = 2_147_395_599</code>, <code>mid * mid</code> overflows silently into negative numbers. Always use <code>mid &lt;= x / mid</code> or <code>long</code>.</li>
        <li><b>Sub-1 fraction trap:</b> For <code>x = 0.25</code>, setting <code>high = x</code> fails because <code>0.5 &gt; 0.25</code>. Always set <code>low = Math.min(1.0, x)</code> and <code>high = Math.max(1.0, x)</code>.</li>
        <li><b>Rounding without floats:</b> Comparing <code>x - floor² &gt; floor</code> checks whether <code>x &gt; (floor + 0.5)²</code> using pure exact integer arithmetic.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "When finding sqrt(0.25) using binary search on doubles, what should the initial [low, high] range be?",
        opts: [
          "[0, 0.25]",
          "[0.25, 1.0]",
          "[1.0, 2.0]",
          "[0, 0.5]"
        ],
        correct: 1,
        explain: "For 0 < x < 1, x < sqrt(x) < 1. For example, sqrt(0.25) = 0.5, which lies in [0.25, 1.0]. Setting high = x would miss the answer."
      }
    ]
  },
  {
    id: "vote-count",
    num: "08",
    title: "Vote Count: Find the Winner in a Stream of Characters",
    category: "DSA",
    icon: "🗳️",
    tag: "Boyer-Moore Majority · Streaming Plurality · Heavy Hitters",
    content: `
      <p>Given a stream of character votes (e.g., <code>['A','B','A','C','A']</code>), the interviewer is probing whether you distinguish between <b>Strict Majority (&gt; N/2)</b> vs <b>Plurality (most frequent overall)</b>, and how you optimize time and space.</p>

      <h3>Case A: Strict Majority (&gt; N/2 votes) — Boyer-Moore O(N) Time, O(1) Space</h3>
      <p>If a candidate is guaranteed (or needs to be checked) to have <b>more than half</b> of all votes, Boyer-Moore cancels every non-candidate vote against a candidate vote in <b>O(1) space</b>! (If the stream cannot be replayed, a single pass only finds a <i>candidate</i>; verifying &gt; N/2 requires a 2nd pass or tracking counts.)</p>

      <h3>Case B: General Plurality Winner (Any Candidate Count) — O(N) Time, O(K) Space</h3>
      <p>For ASCII/alphabet characters (<code>K ≤ 128</code> or <code>26</code>), a fixed array <code>int[128]</code> gives <b>O(1) space</b> and zero boxing overhead. Track <code>maxVotes</code> and <code>winner</code> on the fly so you don't even scan the array at the end.</p>

<pre class="code-block">import java.util.*;

public class VoteCounter {

    // Case A: Boyer-Moore Majority Vote (&gt; N/2) — O(N) time, O(1) space
    public static Optional&lt;Character&gt; findStrictMajority(char[] votes) {
        if (votes == null || votes.length == 0) return Optional.empty();
        char candidate = 0;
        int balance = 0;
        for (char v : votes) {
            if (balance == 0) {
                candidate = v;
                balance = 1;
            } else if (v == candidate) {
                balance++;
            } else {
                balance--;
            }
        }
        // Mandatory verification pass when majority is NOT guaranteed
        int actual = 0;
        for (char v : votes) {
            if (v == candidate) actual++;
        }
        return actual &gt; votes.length / 2 ? Optional.of(candidate) : Optional.empty();
    }

    // Case B: Streaming Plurality Winner (ASCII) — O(N) time, O(1) space (512 bytes)
    // Tie-breaker: earliest to reach max count (or lexicographically smaller on tie)
    public static char findPluralityWinner(Iterable&lt;Character&gt; voteStream) {
        int[] counts = new int[128]; // Use Map&lt;Integer, Integer&gt; if arbitrary Unicode
        char winner = '\0';
        int maxVotes = 0;

        for (char vote : voteStream) {
            int updated = ++counts[vote];
            if (updated &gt; maxVotes || (updated == maxVotes &amp;&amp; vote &lt; winner)) {
                maxVotes = updated;
                winner = vote;
            }
        }
        return winner;
    }
}</pre>

      <div class="callout-box">
        <strong class="callout-title">7–8 YOE Scale Extension: Distributed / Infinite Stream</strong>
        If votes arrive at 1M events/sec across Kafka partitions for millions of candidates (user IDs instead of <code>char</code>), you cannot keep an unbounded <code>HashMap</code> on one node. Partition Kafka by <code>candidateId</code> so each consumer tracks local counts in RocksDB/heap, or use <b>Misra-Gries / Space-Saving</b> for exact Top-K heavy hitters with bounded memory.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Clarify "winner":</b> Ask immediately: <i>"Is a strict majority (&gt;50%) required, or plurality (highest count)? And how do we break ties?"</i></li>
        <li><b>Boyer-Moore needs Pass 2</b> whenever strict majority is not guaranteed by the problem statement (e.g., <code>['A','B','C']</code> leaves <code>candidate='C'</code> with <code>balance=1</code>).</li>
        <li><b>Avoid <code>HashMap&lt;Character, Integer&gt;</code> for ASCII:</b> An <code>int[128]</code> avoids <code>Character</code>/<code>Integer</code> autoboxing, hash computations, and GC allocations.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "On the stream ['A', 'B', 'C'], what does Phase 1 of Boyer-Moore output before the verification pass?",
        opts: [
          "Empty / null",
          "'A' with balance 1",
          "'C' with balance 1 (false positive if you skip verification!)",
          "'B' with balance 0"
        ],
        correct: 2,
        explain: "'A' sets balance=1, 'B' decrements balance=0, 'C' resets candidate='C', balance=1. Without a verification pass, Boyer-Moore falsely returns 'C'."
      }
    ]
  }
);
