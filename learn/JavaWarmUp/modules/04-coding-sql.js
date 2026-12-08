window.javaWarmUpData = window.javaWarmUpData || [];

window.javaWarmUpData.push(
  {
    id: "number-to-words",
    num: "20",
    title: "Coding: Print Any Number (1–1000) in English Words (+ Cross-Questions)",
    category: "CODING_SQL",
    icon: "🗣️",
    tag: "String Decomposition · Edge Cases · Billions & Indian Lakh/Crore Extension",
    content: `
      <p>This problem looks deceptively simple, yet interviewers use it to judge <b>clean decomposition, boundary precision (teens <code>11–19</code>, exact hundreds <code>100</code>, middle zeros <code>105</code>, <code>1000</code>, trailing spaces)</b>, and how cleanly your code scales to billions or international numbering systems.</p>

<pre class="code-block">public class NumberToWords {
    private static final String[] BELOW_TWENTY = {
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen",
        "Sixteen", "Seventeen", "Eighteen", "Nineteen"
    };

    private static final String[] TENS = {
        "", "", "Twenty", "Thirty", "Forty", "Fifty",
        "Sixty", "Seventy", "Eighty", "Ninety"
    };

    public static String toWords1To1000(int n) {
        if (n &lt; 1 || n &gt; 1000) {
            throw new IllegalArgumentException("Expected 1..1000, got: " + n);
        }
        if (n == 1000) return "One Thousand";

        StringBuilder sb = new StringBuilder();
        if (n &gt;= 100) {
            sb.append(BELOW_TWENTY[n / 100]).append(" Hundred");
            n %= 100;
            if (n &gt; 0) sb.append(' ');
        }
        if (n &gt;= 20) {
            sb.append(TENS[n / 10]);
            if (n % 10 &gt; 0) {
                sb.append(' ').append(BELOW_TWENTY[n % 10]);
            }
        } else if (n &gt; 0) {
            sb.append(BELOW_TWENTY[n]);
        }
        return sb.toString();
    }

    // Cross-Question Extension: Full 32-bit int (0 to 2,147,483,647) in 3-digit chunks!
    private static final String[] THOUSANDS = {"", "Thousand", "Million", "Billion"};

    public static String toWordsFullInt(int num) {
        if (num == 0) return "Zero";
        if (num &lt; 0) return "Minus " + toWordsFullLong(-(long) num);
        return toWordsFullLong(num);
    }

    private static String toWordsFullLong(long num) {
        StringBuilder res = new StringBuilder();
        int idx = 0;
        while (num &gt; 0) {
            int chunk = (int) (num % 1000);
            if (chunk != 0) {
                String chunkWords = helperBelow1000(chunk);
                if (!THOUSANDS[idx].isEmpty()) {
                    chunkWords += " " + THOUSANDS[idx];
                }
                if (res.length() &gt; 0) res.insert(0, chunkWords + " ");
                else res.append(chunkWords);
            }
            num /= 1000;
            idx++;
        }
        return res.toString();
    }

    private static String helperBelow1000(int n) {
        if (n == 0) return "";
        if (n &lt; 20) return BELOW_TWENTY[n];
        if (n &lt; 100) return TENS[n / 10] + (n % 10 != 0 ? " " + BELOW_TWENTY[n % 10] : "");
        return BELOW_TWENTY[n / 100] + " Hundred" + (n % 100 != 0 ? " " + helperBelow1000(n % 100) : "");
    }
}</pre>

      <h3>🎯 Interviewer Cross-Questions</h3>
      <div class="callout-box">
        <strong class="callout-title">Common Follow-Ups</strong>
        <b>Q1: Why is <code>if (num &lt; 0)</code> cast to <code>-(long) num</code> in <code>toWordsFullInt</code>?</b><br>
        Because <code>-Integer.MIN_VALUE</code> (<code>-(-2147483648)</code>) overflows back to <code>Integer.MIN_VALUE</code> in 32-bit signed arithmetic!<br><br>
        <b>Q2: How would you adapt this for the Indian Numbering System (Lakhs / Crores)?</b><br>
        Instead of uniform 1000-chunks, read the lowest 3 digits first (hundreds), then loop in <b>2-digit chunks (<code>% 100</code>)</b> paired with <code>["Thousand", "Lakh", "Crore", "Arab"]</code>!<br><br>
        <b>Q3: How do you handle British "and" (e.g., "One Hundred and Five") or currency formatting?</b><br>
        Append <code>" and "</code> only when <code>hundreds &gt; 0 &amp;&amp; remainder &gt; 0</code>; for production i18n, avoid custom code and use <b>ICU4J <code>RuleBasedNumberFormat</code></b> (handles French <i>quatre-vingt-dix</i>, gender agreement, etc.).
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Spelling trap:</b> It is <code>"Forty"</code> (NOT <i>Fourty</i>), <code>"Ninety"</code> (NOT <i>Ninty</i>), <code>"Twelve"</code>, <code>"Fifteen"</code>!</li>
        <li><b>Test these 6 inputs mentally every time:</b> <code>1</code>, <code>10</code>, <code>19</code>, <code>100</code>, <code>105</code>, <code>999</code>, <code>1000</code> — check for double spaces or trailing spaces!</li>
        <li><b>Table-driven lookup</b> eliminates 30+ brittle <code>switch/if</code> branches and runs in <code>O(1)</code> time and <code>O(1)</code> space.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "When extending number-to-words to all 32-bit signed ints, why is '-num' buggy for Integer.MIN_VALUE?",
        opts: [
          "StringBuilder throws BufferOverflowException",
          "In two's complement, -Integer.MIN_VALUE overflows back to -2,147,483,648 unless widened to long first",
          "Modulo % 1000 throws ArithmeticException on negative numbers",
          "Arrays cannot be indexed by negative ints"
        ],
        correct: 1,
        explain: "Integer.MIN_VALUE is -2^31 (-2,147,483,648), while Integer.MAX_VALUE is 2^31 - 1. Negating it in int overflows; casting to long before negating fixes it cleanly."
      }
    ]
  },
  {
    id: "sql-previous-row-id-1",
    num: "21",
    title: "SQL: Table of 4 Records (IDs 1, 2, 3...) — If ID Is 1, Return the Previous Row",
    category: "CODING_SQL",
    icon: "🗄️",
    tag: "LAG() Window Function · Circular Wrap-Around · Self-Join · ROW_NUMBER()",
    content: `
      <p>This classic SQL brainteaser appears in two common interview variations when a table has <b>4 records</b> with IDs like <code>1, 2, 3</code> (e.g., either <b>(A) 4 rows with a duplicate/out-of-order ID</b> such as <code>(4, 1, 2, 3)</code> or <code>(2, 1, 3, 1)</code> ordered by a sequence/timestamp column, OR <b>(B) IDs 1, 2, 3, 4 where querying ID = 1 wraps around to return the previous/last row</b> instead of <code>NULL</code>!).</p>

      <p>At a 7–8 YOE level, state both interpretations clearly and write clean <b>SQL Window Function (<code>LAG</code>)</b> queries rather than slow correlated subqueries.</p>

<pre class="code-block">-- Sample Table: events (seq_no INT PRIMARY KEY, id INT, payload VARCHAR)
-- Example A (4 rows, ordered by seq_no):
-- (101, 2, 'B'), (102, 1, 'A'), (103, 3, 'C'), (104, 1, 'D')

-- 1. Return the immediate PREVIOUS row whenever id = 1 (using CTE + LAG window function)
WITH with_prev AS (
    SELECT
        seq_no,
        id,
        payload,
        LAG(seq_no)  OVER (ORDER BY seq_no) AS prev_seq_no,
        LAG(id)      OVER (ORDER BY seq_no) AS prev_id,
        LAG(payload) OVER (ORDER BY seq_no) AS prev_payload
    FROM events
)
SELECT prev_seq_no, prev_id, prev_payload
FROM with_prev
WHERE id = 1;

-- 2. Circular Wrap-Around Variant: Table has IDs (1, 2, 3, 4).
-- If id = 1 (the first row), return the LAST row (id = 4) as its "previous" row!
WITH ordered AS (
    SELECT
        id,
        payload,
        LAG(id)      OVER (ORDER BY id) AS raw_prev_id,
        LAG(payload) OVER (ORDER BY id) AS raw_prev_payload,
        FIRST_VALUE(id)      OVER (ORDER BY id DESC) AS last_id,
        FIRST_VALUE(payload) OVER (ORDER BY id DESC) AS last_payload
    FROM events
)
SELECT
    id AS current_id,
    COALESCE(raw_prev_id, last_id)           AS prev_id,
    COALESCE(raw_prev_payload, last_payload) AS prev_payload
FROM ordered
WHERE id = 1;

-- 3. Classic Self-Join (works in older MySQL 5.7 without window functions)
-- Returns the previous row with strictly smaller ordering key
SELECT p.*
FROM events c
JOIN events p
  ON p.seq_no = (SELECT MAX(e2.seq_no) FROM events e2 WHERE e2.seq_no &lt; c.seq_no)
WHERE c.id = 1;</pre>

      <div class="callout-box">
        <strong class="callout-title">Senior Trap: Why Filtering <code>WHERE id = 1</code> Before <code>LAG()</code> Fails!</strong>
        In SQL execution order, <code>FROM -&gt; WHERE -&gt; GROUP BY -&gt; HAVING -&gt; WINDOW FUNCTIONS -&gt; SELECT -&gt; ORDER BY</code>. If you put <code>WHERE id = 1</code> in the same query block as <code>LAG(...) OVER (...)</code>, the filter removes rows 2, 3, and 4 <i>before</i> <code>LAG</code> runs! Always compute <code>LAG()</code> inside a <b>CTE or subquery</b>, then filter <code>WHERE id = 1</code> in the outer query.
      </div>

      <h3>🔑 Key Points to Remember</h3>
      <ol class="key-points">
        <li><b>Always define deterministic ordering:</b> Relational tables have no inherent physical row order—never call <code>LAG() OVER ()</code> without a deterministic <code>ORDER BY</code> column (e.g., <code>seq_no</code> or <code>created_at, id</code>).</li>
        <li><b>CTE/Subquery Rule:</b> Window functions run <i>after</i> <code>WHERE</code>, so compute <code>LAG()</code> before filtering <code>WHERE id = 1</code>.</li>
        <li><b><code>LAST_VALUE</code> frame gotcha:</b> Default window frame is <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>, so <code>LAST_VALUE(id) OVER (ORDER BY id)</code> returns the <i>current</i> row! Either specify <code>ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING</code> or use <code>FIRST_VALUE(id) OVER (ORDER BY id DESC)</code>.</li>
      </ol>
    `,
    quizzes: [
      {
        q: "Why does: SELECT id, LAG(id) OVER (ORDER BY seq_no) FROM events WHERE id = 1; NOT return the row before id=1 (e.g., id=2)?",
        opts: [
          "LAG() only works on VARCHAR columns",
          "WHERE executes before window functions, so non-matching rows are filtered out before LAG() runs",
          "LAG() requires GROUP BY",
          "Window functions cannot appear in SELECT"
        ],
        correct: 1,
        explain: "Because WHERE filters the input set before window functions evaluate, LAG() only sees rows where id = 1. Wrap LAG() in a CTE/subquery first, then filter in the outer SELECT."
      }
    ]
  }
);
