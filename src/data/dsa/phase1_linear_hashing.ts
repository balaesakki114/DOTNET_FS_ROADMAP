import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP } from "./dsaHelpers";

export const DSA_PHASE_1: Phase = {
  label: "Phase 1 — Linear Structures, Hashing, Dictionaries & Sets",
  subs: [
    {
      title: "1. Arrays, Strings, Dynamic Resizing & Prefix Sums",
      detail: "Master fundamental linear data structures: Fixed arrays vs dynamic contiguous buffers (C# 'List<T>'), CPU cache lines & spatial locality, amortized O(1) geometric growth doubling, string immutability & 'StringBuilder', Prefix Sum arrays for O(1) range queries, and Kadane's Maximum Subarray Algorithm.",
      tags: ["Array", "List<T>", "Contiguous Memory", "Cache Locality", "Prefix Sums", "Kadane's Algorithm", "Amortized Analysis"],
      key: ["Contiguous Memory & Cache Lines", "Amortized O(1) Doubling", "Prefix Sum Range Queries", "Kadane's Algorithm"],
      diff: "easy",
      level: "Basic",
      res: [
        AI("Real-World: High-Frequency Telemetry Analytics & Range Aggregators",
          "Building a financial market ticker aggregator: Millions of trade price updates per second are streamed into contiguous memory buffers. Using contiguous arrays maximizes CPU L1/L2 cache hit rates compared to pointer-heavy structures. By precomputing a Prefix Sum array over time-series ticks, calculating the total volume traded in any historical time window [L, R] takes O(1) constant time ('prefix[R] - prefix[L-1]') instead of iterating over millions of samples.",
          "Analogy: A contiguous array is like numbered row seating in a movie theater (Seats 101 to 120 are right next to each other, allowing an usher to walk across them in one straight motion). A linked list is like a scavenger hunt across the entire city (each clue gives you an address where the next clue is hidden, requiring a long walk across town for every single item).",
          "// 1. Prefix Sum for O(1) Range Queries\npublic class RangeSumQuery\n{\n    private readonly long[] _prefix;\n\n    public RangeSumQuery(int[] nums)\n    {\n        _prefix = new long[nums.Length + 1];\n        for (int i = 0; i < nums.Length; i++)\n            _prefix[i + 1] = _prefix[i] + nums[i];\n    }\n\n    // Calculates sum in range [left, right] in O(1) time!\n    public long Query(int left, int right) => _prefix[right + 1] - _prefix[left];\n}\n\n// 2. Kadane's Algorithm for Maximum Subarray Sum in O(n) Time & O(1) Space\npublic static int MaxSubArray(int[] nums)\n{\n    int maxSoFar = nums[0];\n    int currentMax = nums[0];\n\n    for (int i = 1; i < nums.Length; i++)\n    {\n        // Either extend the previous subarray or start fresh from nums[i]\n        currentMax = Math.Max(nums[i], currentMax + nums[i]);\n        maxSoFar = Math.Max(maxSoFar, currentMax);\n    }\n    return maxSoFar;\n}",
          "Pro tip: In C#, always prefer initializing 'List<T>' with an explicit initial capacity if the approximate size is known ('new List<int>(10000)'). This prevents multiple expensive internal array allocations and memory copy passes during geometric resizing."),
        DC("C# Array and List<T> Internals — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.list-1", "Microsoft"),
        YT("Arrays & Dynamic Arrays Deep Dive — NeetCode", "https://www.youtube.com/watch?v=sYVgB_RbEFc", "NeetCode"),
        RD("Prefix Sum & Kadane's Algorithm — GeeksforGeeks", "https://www.geeksforgeeks.org/prefix-sum-array-implementation-applications-competitive-programming/", "GeeksforGeeks")
      ],
      prac: [
        EX("Range Sum Query - Immutable (LeetCode 303)", "https://leetcode.com/problems/range-sum-query-immutable/", "LeetCode", "Prefix Sum"),
        CH("Maximum Subarray - Kadane's (LeetCode 53)", "https://leetcode.com/problems/maximum-subarray/", "LeetCode", "Kadane Algorithm")
      ],
      cert: [
        CP("NeetCode 150 — Arrays & Hashing Track", "https://neetcode.io/roadmap", "NeetCode.io", "Core Curriculum"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Memory Layout, Contiguity & Cache Lines",
          subtitle: "Why Hardware Architecture Makes Arrays the Fastest Data Structure in Computing",
          content: "In modern computing architectures, the CPU does not fetch a single byte from RAM at a time; it fetches 64-byte blocks known as Cache Lines into high-speed CPU L1/L2/L3 caches.\n\nWhy Contiguity Dominates Performance:\n- Arrays allocate memory in one contiguous, uninterrupted block of physical RAM.\n- When you access 'arr[0]', the CPU hardware prefetcher automatically loads 'arr[1]', 'arr[2]', ..., 'arr[15]' into L1 cache immediately.\n- Sequential array iteration achieves near-instantaneous L1 cache hits (taking ~1 nanosecond per access).\n- In contrast, pointer-based structures (like Linked Lists or Object Trees) scatter nodes across arbitrary heap addresses, causing frequent CPU Cache Misses (taking ~50-100 nanoseconds per RAM stall).",
          codeSnippet: `// Benchmark: Sequential Contiguous Access vs Random Heap Pointer Dereferencing
// Fixed C# Array layout: [ Item0 | Item1 | Item2 | Item3 | Item4 ] in consecutive memory addresses!
int[] numbers = [10, 20, 30, 40, 50];

// Address of numbers[i] = BaseAddress + (i * sizeof(int)) -> Instantaneous O(1) arithmetic calculation!
int element = numbers[3]; // Direct memory offset calculation: Base + (3 * 4 bytes)`,
          keyTakeaways: [
            "Contiguous memory layout enables CPU L1/L2 cache prefetching and eliminates cache misses.",
            "Indexing into an array takes O(1) time via base address + index * element_size offset arithmetic.",
            "Always prefer arrays or List<T> over linked lists for sequential data processing."
          ],
          proTip: "When working with 2D matrices in C#, always iterate row-by-row ('matrix[row][col]') rather than column-by-column to preserve cache locality."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Dynamic Arrays & Amortized Doubling Analysis",
          subtitle: "How C# List<T> Simulates Infinite Resizable Arrays with Amortized O(1) Ingestion",
          content: "A native array has a fixed capacity declared at creation time. A Dynamic Array ('List<T>' in C# or 'std::vector' in C++) encapsulates an internal fixed array and resizes dynamically.\n\nHow Geometric Doubling Works:\n1. Initial Allocation: Starts with default internal capacity (e.g. 0 or 4 elements).\n2. Capacity Exhaustion: When 'Count == Capacity' and a new item is added, a new array with 2x capacity is allocated.\n3. Memory Copy: All existing elements are copied to the new buffer using fast memory block copy ('Array.Copy').\n4. Garbage Collection: The old array is discarded for garbage collection.\n\nAmortized Cost Proof:\n- Inserting N elements requires doubling at 1, 2, 4, 8, 16... N.\n- Total copy operations = 1 + 2 + 4 + 8 + ... + N = 2N - 1 = O(N).\n- Amortized cost per insertion = Total Work / N = O(N) / N = O(1) amortized constant time!",
          codeSnippet: `// C# List<T> Resizing Mechanics Simulation
public class CustomArrayList<T>
{
    private T[] _buffer = new T[4];
    public int Count { get; private set; } = 0;

    public void Add(T item)
    {
        if (Count == _buffer.Length)
        {
            // Geometric Doubling (2x)
            var newBuffer = new T[_buffer.Length * 2];
            Array.Copy(_buffer, newBuffer, Count);
            _buffer = newBuffer;
        }
        _buffer[Count++] = item; // O(1) average insertion!
    }
}`,
          keyTakeaways: [
            "Dynamic arrays achieve amortized O(1) append time via 2x geometric capacity doubling.",
            "Resizing incurs a temporary O(n) memory allocation and copy cost.",
            "Pre-allocating capacity with 'new List<T>(expectedSize)' avoids all resizing overhead."
          ],
          proTip: "If you grow an array linearly (+10 elements each time instead of 2x doubling), insertion degrades to an abysmal O(n^2) overall time complexity!"
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: String Immutability & StringBuilder Mechanics",
          subtitle: "Avoiding O(n^2) Memory Allocations in String Manipulation",
          content: "In C# and .NET, 'System.String' is an immutable reference type. Once a string is created, its sequence of characters cannot be modified.\n\nThe Concatenation Trap:\n- Writing 'str += ch' in a loop of N iterations creates N brand new string objects in heap memory.\n- Total memory allocated = 1 + 2 + 3 + ... + N = O(N^2) bytes!\n- For N = 100,000, string concatenation allocates gigabytes of garbage and halts the CPU with GC pauses.\n\nSolution: 'StringBuilder':\n- 'StringBuilder' maintains an internal expandable character buffer (similar to a dynamic array).\n- Appending characters runs in O(1) amortized time, allocating memory only when buffer doubling occurs.",
          codeSnippet: `// BAD: O(n^2) String Concatenation Antipattern
string bad = "";
for (int i = 0; i < 50000; i++)
    bad += i; // Allocates 50,000 intermediate string objects on heap!

// GOOD: O(n) StringBuilder Pattern
var sb = new StringBuilder(50000);
for (int i = 0; i < 50000; i++)
    sb.Append(i); // Amortized O(1) buffer append!
string result = sb.ToString();`,
          keyTakeaways: [
            "C# Strings are immutable; modifying strings creates new heap objects.",
            "Repeated string concatenation inside loops causes O(n^2) time and memory overhead.",
            "Always use 'StringBuilder' or 'string.Create()' for dynamic string construction."
          ],
          proTip: "For zero-allocation slicing without copying strings, use C# 'ReadOnlySpan<char>' ('ReadOnlySpan<char> slice = str.AsSpan(5, 10);')."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The Prefix Sum Pattern & 2D Extensions",
          subtitle: "Transforming O(N) Subarray Aggregations into O(1) Instant Arithmetic",
          content: "Prefix Sum is one of the most widely applicable competitive programming and interview techniques.\n\nMathematical Definition:\n- Given an array 'nums' of size N, the prefix sum array 'P' is defined as:\n  P[0] = 0\n  P[i] = P[i-1] + nums[i-1] for i >= 1.\n- The sum of elements in any range [L, R] (inclusive) is simply: 'P[R + 1] - P[L]'.\n\nApplications:\n1. Instant O(1) subarray sum queries.\n2. Subarray Sum Equals K: Combining Prefix Sums with a Hash Map allows finding subarrays with a specific target sum in O(N) total time!\n3. 2D Matrix Region Sums (Integral Image / 2D Prefix Sums).",
          codeSnippet: `// Subarray Sum Equals K (LeetCode 560) using Prefix Sum + Dictionary
public static int SubarraySum(int[] nums, int k)
{
    var prefixCount = new Dictionary<int, int> { [0] = 1 };
    int currentSum = 0;
    int totalCount = 0;

    foreach (int x in nums)
    {
        currentSum += x;
        // If (currentSum - k) exists in history, we found subarrays summing to k!
        if (prefixCount.TryGetValue(currentSum - k, out int count))
            totalCount += count;

        prefixCount[currentSum] = prefixCount.GetValueOrDefault(currentSum) + 1;
    }
    return totalCount;
}`,
          keyTakeaways: [
            "Prefix sum precalculates cumulative sums in O(N) time and O(N) space.",
            "Enables any range sum query [L, R] to be answered in O(1) constant time.",
            "Pairing prefix sums with a Dictionary enables solving subarray count problems in linear O(N) time."
          ],
          proTip: "Always size your prefix sum array with 'nums.Length + 1' and set 'prefix[0] = 0' to eliminate special boundary checks for index 0."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Kadane's Algorithm & Difference Arrays",
          subtitle: "Finding the Maximum Contiguous Subarray & Range Update Tricks",
          content: "1. Kadane's Maximum Subarray Algorithm:\n- Solves the problem of finding the contiguous subarray with the largest sum in O(N) time and O(1) space.\n- Core Invariant: At each index 'i', the maximum subarray ending at 'i' is either: 'nums[i]' alone, or 'nums[i] + maxSubarray(i-1)'.\n\n2. Difference Array Technique:\n- Used for applying multiple range updates (e.g. add +X to all elements from index L to R) in O(1) time.\n- After recording all updates at boundaries ('diff[L] += X; diff[R+1] -= X;'), a single prefix sum sweep reconstructs the finalized array in O(N) time!",
          codeSnippet: `// Difference Array for Efficient Range Updates: Add val to range [L, R]
public class RangeUpdater(int n)
{
    private readonly int[] _diff = new int[n + 1];

    public void AddRange(int left, int right, int val)
    {
        _diff[left] += val;      // Add at start of range
        _diff[right + 1] -= val; // Cancel effect after end of range
    }

    public int[] BuildFinalArray(int n)
    {
        int[] result = new int[n];
        int running = 0;
        for (int i = 0; i < n; i++)
        {
            running += _diff[i];
            result[i] = running; // Reconstructed via prefix sum!
        }
        return result;
    }
}`,
          keyTakeaways: [
            "Kadane's algorithm finds the maximum contiguous subarray in O(N) time and O(1) space.",
            "Difference arrays allow Q range update operations in O(Q + N) time instead of O(Q * N).",
            "Linear array techniques form the bedrock of dynamic programming and matrix processing."
          ],
          proTip: "If all numbers in the array are negative, Kadane's algorithm correctly selects the single least negative element."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Why is iterating sequentially through an array significantly faster than traversing a linked list?", options: ["Arrays use less CPU voltage", "Arrays are stored in contiguous memory, maximizing CPU L1/L2 cache line hits and hardware prefetching", "Linked lists only work in C++", "Arrays do not use RAM"], correctAnswer: 1 },
          { id: "q2", question: "What is the amortized time complexity of appending an element to a dynamic array ('List<T>')?", options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"], correctAnswer: 0 },
          { id: "q3", question: "Why does dynamic array capacity double by 2x geometrically instead of increasing by +10 linearly?", options: ["To prevent memory fragmentation", "Geometric doubling guarantees an amortized O(1) append cost, whereas linear growth results in O(n^2) cumulative overhead", "C# compiler enforces 2x", "It uses less disk space"], correctAnswer: 1 },
          { id: "q4", question: "What is the time complexity of answering a range sum query [L, R] on an array after precomputing a Prefix Sum array?", options: ["O(1)", "O(log n)", "O(R - L)", "O(n)"], correctAnswer: 0 },
          { id: "q5", question: "What problem is Kadane's Algorithm designed to solve in O(N) time and O(1) space?", options: ["Sorting an array", "Finding the maximum contiguous subarray sum", "Finding the median of two arrays", "Inverting a binary tree"], correctAnswer: 1 },
          { id: "q6", question: "Why is repeated string concatenation ('str += ch') inside a loop of N iterations considered an antipattern in C#?", options: ["Strings are immutable, causing O(N^2) memory allocations and intense Garbage Collection pressure", "It throws a compiler error", "It reverses the string", "It causes stack overflow"], correctAnswer: 0 },
          { id: "q7", question: "How does the Difference Array technique optimize multiple range addition operations?", options: ["It sorts the range values", "It applies updates to the boundaries [L] and [R+1] in O(1) time and reconstructs the array via prefix sum in O(N)", "It uses multi-threading", "It compresses memory"], correctAnswer: 1 },
          { id: "q8", question: "What is the formula to calculate the sum of elements from index 'L' to 'R' using a 1-indexed prefix sum array 'P'?", options: ["P[R] - P[L]", "P[R + 1] - P[L]", "P[R] + P[L]", "P[R - L]"], correctAnswer: 1 },
          { id: "q9", question: "What C# type allows zero-allocation slicing and windowing over strings and arrays?", options: ["ReadOnlySpan<T>", "ArrayList", "Hashtable", "Tuple<T>"], correctAnswer: 0 },
          { id: "q10", question: "What is the worst-case space complexity of Kadane's Algorithm?", options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "2. Hash Tables, Dictionaries & HashSets (Deep Dive)",
      detail: "Master the most critical data structures in technical interviews: Hash functions, 'GetHashCode()' & 'Equals()' contract, Collision resolution strategies (Separate Chaining vs Open Addressing / Linear Probing), Load Factor & Re-hashing, C# 'Dictionary<TKey, TValue>' and 'HashSet<T>' memory layouts, 'IEqualityComparer<T>', Frequency maps, and O(1) Lookups.",
      tags: ["Dictionary", "HashSet", "Hash Table", "Collision Resolution", "GetHashCode", "Load Factor", "Frequency Map"],
      key: ["GetHashCode & Equals Contract", "Separate Chaining vs Open Addressing", "Load Factor & Re-hashing", "IEqualityComparer<T>"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Distributed Session Stores, Token Deduplication & In-Memory Caches",
          "Architecting an API Gateway authentication layer: The gateway validates incoming JWT bearer tokens against a revocation blacklist at 100,000 requests/second. Storing revoked tokens in a 'HashSet<string>' provides average O(1) constant-time membership checks. Simultaneously, a rate-limiting frequency map ('Dictionary<string, ClientMetrics>') counts API hits per client IP. Overriding 'IEqualityComparer<string>' with 'StringComparer.OrdinalIgnoreCase' ensures case-insensitive lookup without allocating extra string copies.",
          "Analogy: A Dictionary is like an organized postal sorting facility with 1,000 mailbox bins. When a letter arrives with a zip code (Key), a formula immediately calculates the exact bin number (0-999). The postal worker walks directly to that bin and deposits/retrieves the package (Value) in O(1) seconds, without having to search through every letter in the entire warehouse.",
          "// 1. Two Sum (LeetCode 1) using C# Dictionary for O(n) Time\npublic static int[] TwoSum(int[] nums, int target)\n{\n    var lookup = new Dictionary<int, int>(nums.Length);\n    for (int i = 0; i < nums.Length; i++)\n    {\n        int complement = target - nums[i];\n        if (lookup.TryGetValue(complement, out int complementIndex))\n            return [complementIndex, i];\n\n        lookup[nums[i]] = i; // Store value -> index mapping\n    }\n    return [];\n}\n\n// 2. Frequency Map and Custom Equality Comparer\npublic static Dictionary<string, int> BuildWordFrequency(string[] words)\n{\n    // Using OrdinalIgnoreCase avoids allocating lowercased strings!\n    var freq = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);\n    foreach (var w in words)\n    {\n        // Modern C# CollectionsMarshal or GetValueOrDefault\n        freq[w] = freq.GetValueOrDefault(w, 0) + 1;\n    }\n    return freq;\n}",
          "Pro tip: In C#, always override BOTH 'GetHashCode()' and 'Equals()' when using custom classes/structs as Dictionary keys. If two objects are equal according to 'Equals()', their 'GetHashCode()' MUST return the exact same integer!"),
        DC("Dictionary<TKey, TValue> Class Internals — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.dictionary-2", "Microsoft"),
        YT("Hash Tables & Dictionaries in Depth — NeetCode", "https://www.youtube.com/watch?v=sYVgB_RbEFc", "NeetCode"),
        RD("How C# Dictionary is Implemented Internally", "https://learn.microsoft.com/en-us/archive/blogs/grantri/c-hashtable-and-dictionary-internals", "Microsoft Dev Blogs")
      ],
      prac: [
        EX("Two Sum (LeetCode 1)", "https://leetcode.com/problems/two-sum/", "LeetCode", "Hash Map"),
        CH("Contains Duplicate & Group Anagrams (LeetCode 217 & 49)", "https://leetcode.com/problems/group-anagrams/", "LeetCode", "Hash Table + Set")
      ],
      cert: [
        CP("NeetCode 150 — Arrays & Hashing Master Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Mathematics of Hash Tables",
          subtitle: "Mapping Infinite Key Spaces into Finite Buckets via Hashing",
          content: "A Hash Table is a data structure that implements an associative array abstract data type, mapping keys to values using a mathematical Hash Function.\n\nCore Operational Mechanics:\n1. Hash Calculation: The key's 'GetHashCode()' generates a 32-bit signed integer (spanning -2.14B to +2.14B).\n2. Bucket Indexing: The hash code is compressed to a valid array index using the modulo operator: 'bucketIndex = (hashCode & 0x7FFFFFFF) % bucketCount'.\n3. Direct Array Access: The table jumps directly to 'buckets[bucketIndex]' in O(1) time to store or retrieve the associated value.\n\nTime Complexity Summary:\n- Average Case: Search O(1), Insert O(1), Delete O(1).\n- Worst Case (All keys hash to the same bucket): Search O(N), Insert O(N), Delete O(N).",
          codeSnippet: `// Conceptual Hash Table Index Calculation in C#
int hashCode = key.GetHashCode();
// Masking sign bit ensures non-negative integer before modulo:
int bucketIndex = (hashCode & 0x7FFFFFFF) % buckets.Length;

// Direct O(1) pointer jump to target bucket!
var entry = buckets[bucketIndex];`,
          keyTakeaways: [
            "Hash functions map arbitrary key objects to integer hash codes.",
            "Modulo compression indexes into a finite array of buckets in O(1) time.",
            "Average operations are O(1); worst-case degraded operations are O(N) due to collisions."
          ],
          proTip: "A good hash function distributes keys uniformly across all buckets to minimize clustering and collisions."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Collision Resolution Strategies",
          subtitle: "Separate Chaining vs Open Addressing (Linear & Quadratic Probing)",
          content: "Because the number of possible keys is infinitely larger than the number of buckets, two distinct keys will inevitably produce the same bucket index (The Pigeonhole Principle). This is called a Hash Collision.\n\n1. Separate Chaining (Used by C# Dictionary & Java HashMap):\n- Each bucket points to a linked list (or array slice) of entries that share the same bucket index.\n- When a collision occurs, the new entry is appended to the bucket's chain.\n- During lookup, the chain is traversed sequentially and 'Equals()' is called to find the matching key.\n\n2. Open Addressing (Linear Probing / Robin Hood Hashing):\n- All elements are stored directly inside the bucket array itself (no external linked lists).\n- If bucket 'i' is occupied, the algorithm probes 'i + 1', 'i + 2', etc., until an empty slot is found.",
          codeSnippet: `// C# Dictionary<TKey, TValue> Internal Memory Representation (Separate Chaining via Struct Array)
private struct Entry
{
    public int hashCode;    // 32-bit hash code of the key
    public int next;        // Index of next entry in collision chain (-1 if last)
    public TKey key;        // The stored key
    public TValue value;    // The stored value
}

private int[] _buckets;     // Points to index in _entries array
private Entry[] _entries;   // Contiguous flat array of all entries (cache friendly!)`,
          keyTakeaways: [
            "Separate Chaining handles collisions by linking colliding items in the same bucket.",
            "Open Addressing finds alternate vacant slots directly within the main array.",
            "C# Dictionary uses an optimized contiguous 'Entry[]' array to preserve CPU cache locality during chaining."
          ],
          proTip: "C# Dictionary does not allocate linked list node objects on the heap; it uses an internal flat struct array with index pointers ('int next') for ultra-low memory overhead."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Load Factor, Prime Capacities & Re-hashing",
          subtitle: "Dynamic Table Resizing to Maintain O(1) Operations",
          content: "As elements are added to a hash table, the collision chains grow longer. If a table with 10 buckets holds 1,000 items, each bucket will have an average chain length of 100, degrading lookups to slow O(100) linear searches!\n\n1. Load Factor:\n- 'Load Factor (α) = Count / BucketCount'.\n- When α exceeds a threshold (typically 0.75 or 1.0 in C#), the table automatically triggers a Resize / Re-hash.\n\n2. Prime Number Capacity:\n- C# Dictionary sizes its bucket array to Prime Numbers (e.g. 3, 7, 11, 17, 23, 37, 71...).\n- Why Primes? Prime numbers significantly reduce collisions when key hash codes have common factors.",
          codeSnippet: `// Re-hashing Workflow during Dictionary Resize
void Resize(int newSize) // newSize is the next prime number >= Count * 2
{
    int[] newBuckets = new int[newSize];
    Array.Fill(newBuckets, -1);
    Entry[] newEntries = new Entry[newSize];
    Array.Copy(_entries, newEntries, Count);

    // Recompute bucket index for EVERY existing entry!
    for (int i = 0; i < Count; i++)
    {
        int bucket = (newEntries[i].hashCode & 0x7FFFFFFF) % newSize;
        newEntries[i].next = newBuckets[bucket];
        newBuckets[bucket] = i;
    }
    _buckets = newBuckets;
    _entries = newEntries;
}`,
          keyTakeaways: [
            "Load Factor measures the ratio of stored items to available buckets.",
            "Exceeding the load factor triggers an O(N) re-hashing operation into a larger prime-sized array.",
            "Initializing Dictionaries with expected capacity prevents re-hashing stalls."
          ],
          proTip: "Always pass the expected element count into 'new Dictionary<K, V>(count)' and 'new HashSet<T>(count)' to prevent expensive runtime re-hashing."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The GetHashCode() & Equals() Contract",
          subtitle: "Avoiding Catastrophic Bug Pitfalls in Custom Keys",
          content: "Whenever custom classes or structs are used as keys in a 'Dictionary' or 'HashSet', you MUST honor the fundamental equality contract:\n\nStrict Equality Contract Rules:\n1. If 'a.Equals(b) == true', then 'a.GetHashCode()' MUST EQUAL 'b.GetHashCode()'.\n2. If two objects have the same hash code, they are NOT necessarily equal (Collision).\n3. Hash codes must remain IMMUTABLE. If a key's fields mutate while stored in a dictionary, its hash code changes, making the item permanently lost and unretrievable in the table!",
          codeSnippet: `// CORRECT: Immutable Custom Key with Overridden Equals & GetHashCode
public sealed class CustomerKey : IEquatable<CustomerKey>
{
    public string TenantId { get; }
    public long UserId { get; }

    public CustomerKey(string tenantId, long userId)
    {
        TenantId = tenantId;
        UserId = userId;
    }

    public override bool Equals(object? obj) => Equals(obj as CustomerKey);

    public bool Equals(CustomerKey? other) =>
        other is not null && TenantId == other.TenantId && UserId == other.UserId;

    public override int GetHashCode() => HashCode.Combine(TenantId, UserId);
}

// MODERN C# SHORTCUT: Use 'record' which generates structural Equals/GetHashCode automatically!
public record AccountKey(string TenantId, long UserId);`,
          keyTakeaways: [
            "Equal objects must always return identical hash codes.",
            "Dictionary keys must be strictly immutable to avoid changing hash codes.",
            "Prefer C# 'record' or 'readonly struct' with 'HashCode.Combine()' for composite keys."
          ],
          proTip: "Never include mutable properties in 'GetHashCode()'. If a key property must be mutable, do not use that object as a Dictionary key."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Frequency Maps, Anagrams & Set Deduplication",
          subtitle: "Mastering the Most Common Interview Patterns with Hash Structures",
          content: "1. Frequency Map Pattern:\n- Counting occurrences of elements in a single O(N) pass.\n- Indispensable for anagram detection, majority elements, and frequency-based sorting.\n\n2. HashSet Deduplication & Fast Lookups:\n- 'HashSet<T>' is essentially a 'Dictionary<T, object>' without values.\n- Provides O(1) membership testing ('set.Contains(item)') and set operations: 'UnionWith', 'IntersectWith', 'ExceptWith'.\n\n3. Group Anagrams Pattern:\n- Categorizing strings by their character frequency signature or sorted character array.",
          codeSnippet: `// Group Anagrams (LeetCode 49) in O(N * K) Time
public static IList<IList<string>> GroupAnagrams(string[] strs)
{
    var groups = new Dictionary<string, List<string>>();

    foreach (string s in strs)
    {
        // Generate character count signature: "#1#0#0#2..."
        char[] count = new char[26];
        foreach (char c in s) count[c - 'a']++;
        string key = new string(count);

        if (!groups.TryGetValue(key, out var list))
        {
            list = [];
            groups[key] = list;
        }
        list.Add(s);
    }
    return [..groups.Values];
}`,
          keyTakeaways: [
            "Frequency Maps transform nested O(N^2) comparison loops into linear O(N) operations.",
            "HashSet provides high-speed O(1) deduplication and mathematical set operations.",
            "Use normalized string signatures or sorted keys to group equivalence classes."
          ],
          proTip: "For character counts of lowercase English letters ('a'-'z'), an 'int[26]' array is faster and uses less memory than a 'Dictionary<char, int>'."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the average time complexity for searching, inserting, and deleting items in a Hash Table?", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], correctAnswer: 0 },
          { id: "q2", question: "What is the worst-case time complexity of a Hash Table when all keys collide into the same bucket?", options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"], correctAnswer: 2 },
          { id: "q3", question: "What is the fundamental contract between 'Equals()' and 'GetHashCode()' in .NET?", options: ["Objects that are equal must return identical hash codes", "Objects that have the same hash code must be equal", "Hash codes must always be positive", "GetHashCode() must return a string"], correctAnswer: 0 },
          { id: "q4", question: "What collision resolution strategy is employed internally by C# Dictionary<TKey, TValue>?", options: ["Separate Chaining (using a contiguous struct array)", "Linear Probing", "Quadratic Probing", "Cuckoo Hashing"], correctAnswer: 0 },
          { id: "q5", question: "What happens when a Dictionary's Load Factor exceeds its threshold?", options: ["It throws an OutOfMemoryException", "It allocates a larger array (usually next prime size) and re-hashes all existing entries", "It deletes old items", "It converts into a binary tree"], correctAnswer: 1 },
          { id: "q6", question: "Why is mutating a key's property while it is stored in a Dictionary dangerous?", options: ["It crashes the garbage collector", "It alters the key's hash code, making the key permanently unfindable in its original bucket", "It converts the dictionary to read-only", "It slows down CPU clock speed"], correctAnswer: 1 },
          { id: "q7", question: "Why does C# Dictionary resize to Prime Number capacities?", options: ["Prime numbers reduce modulo clustering and collisions across hash code distributions", "CPUs only allocate prime memory blocks", "Prime numbers are required by .NET Core runtime", "It saves 50% RAM"], correctAnswer: 0 },
          { id: "q8", question: "Which method safely checks for a key and returns its value in a single dictionary lookup without throwing exceptions?", options: ["Contains()", "TryGetValue()", "Find()", "Get()"], correctAnswer: 1 },
          { id: "q9", question: "What is the primary operational difference between 'HashSet<T>' and 'Dictionary<TKey, TValue>'?", options: ["HashSet stores only unique keys with no associated values", "HashSet is ordered while Dictionary is not", "HashSet uses trees while Dictionary uses arrays", "HashSet does not support GetHashCode"], correctAnswer: 0 },
          { id: "q10", question: "What modern C# helper utility generates hash codes for multiple composite properties cleanly?", options: ["HashCode.Combine()", "Math.Hash()", "Convert.ToHash()", "BitConverter.Hash()"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. Linked Lists: Singly, Doubly, Sentinel Nodes & LRU Cache",
      detail: "Master pointer-based sequential data structures: Singly vs Doubly linked lists, Sentinel / Dummy head & tail nodes, Pointer manipulation without memory leaks, Fast & Slow Pointers (Floyd's Cycle Detection / Tortoise and Hare), Reversing linked lists in-place, and Designing a high-performance Least Recently Used (LRU) Cache combining 'Dictionary' and Doubly Linked List.",
      tags: ["Linked List", "Doubly Linked List", "Floyd's Cycle", "Sentinel Node", "Fast and Slow Pointers", "LRU Cache", "In-Place Reversal"],
      key: ["Sentinel Dummy Nodes", "Floyd's Tortoise and Hare", "In-Place List Reversal", "LRU Cache O(1) Design"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Browser History Navigation & In-Memory LRU Buffer Pools",
          "Building an in-memory database buffer pool: When RAM capacity is reached, the Least Recently Used (LRU) database page must be evicted in O(1) time. Combining a 'Dictionary<int, ListNode>' for instant O(1) key lookups with a Doubly Linked List for instant O(1) node detachment and head-splicing creates an optimal O(1) LRU eviction engine.",
          "Analogy: A Doubly Linked List is like a line of dancers holding hands. Each dancer holds the hand of the person in front ('Next') and behind ('Prev'). Inserting a new dancer into the middle requires only letting go of two hands and grabbing the newcomer's hands (O(1) localized operation), without moving anyone else in the entire room.",
          "// 1. In-Place Singly Linked List Reversal (LeetCode 206) in O(n) Time & O(1) Space\npublic static ListNode? ReverseList(ListNode? head)\n{\n    ListNode? prev = null;\n    ListNode? curr = head;\n    while (curr is not null)\n    {\n        ListNode? nextTemp = curr.next;\n        curr.next = prev;  // Reverse pointer\n        prev = curr;       // Advance prev\n        curr = nextTemp;   // Advance curr\n    }\n    return prev; // New head of reversed list\n}\n\n// 2. Floyd's Cycle Detection (Tortoise and Hare - LeetCode 141)\npublic static bool HasCycle(ListNode? head)\n{\n    ListNode? slow = head, fast = head;\n    while (fast?.next is not null)\n    {\n        slow = slow!.next;\n        fast = fast.next.next; // Moves at 2x speed\n        if (slow == fast) return true; // Cycle detected!\n    }\n    return false;\n}",
          "Pro tip: Always introduce a 'Dummy / Sentinel' head node ('var dummy = new ListNode(0); dummy.next = head;') when performing insertions or deletions in linked lists. This eliminates messy edge-case checks for empty lists or modifying the first element."),
        DC("C# LinkedList<T> Class — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.linkedlist-1", "Microsoft"),
        YT("Linked List In-Depth Guide — NeetCode", "https://www.youtube.com/watch?v=G0_I-ZF0S38", "NeetCode"),
        RD("LRU Cache Design & Implementation — GeeksforGeeks", "https://www.geeksforgeeks.org/lru-cache-implementation/", "GeeksforGeeks")
      ],
      prac: [
        EX("Reverse Linked List (LeetCode 206)", "https://leetcode.com/problems/reverse-linked-list/", "LeetCode", "In-Place Pointer Manipulation"),
        CH("LRU Cache (LeetCode 146)", "https://leetcode.com/problems/lru-cache/", "LeetCode", "Doubly Linked List + Hash Map")
      ],
      cert: [
        CP("NeetCode 150 — Linked List Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Linked List Anatomy & Pointer Mechanics",
          subtitle: "Dynamic Memory Allocation vs Static Contiguity",
          content: "A Linked List is a linear collection of data elements whose order is not given by their physical placement in memory. Instead, each element (Node) contains a reference (Pointer) to the next node.\n\nSingly vs Doubly Linked Lists:\n1. Singly Linked List: Each node contains 'Value' and 'Next'. Traversal is strictly forward. Deleting a node requires knowledge of its predecessor.\n2. Doubly Linked List: Each node contains 'Value', 'Next', and 'Prev'. Traversal can move bidirectionally. Nodes can detach themselves in O(1) time without traversing from the head.",
          codeSnippet: `// Node Definitions in C#
public class ListNode(int val = 0, ListNode? next = null)
{
    public int val = val;
    public ListNode? next = next;
}

public class DoublyNode(int key = 0, int val = 0)
{
    public int key = key;
    public int val = val;
    public DoublyNode? prev;
    public DoublyNode? next;
}`,
          keyTakeaways: [
            "Linked lists allow O(1) insertions and deletions at known pointer locations.",
            "Random access takes O(N) linear time because you must traverse nodes from head.",
            "Node allocations incur object header and pointer memory overhead on the heap."
          ],
          proTip: "Never lose your reference to 'curr.next' before rewiring pointers. Always store 'var temp = curr.next;' in a temporary variable first."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Sentinel (Dummy Node) Technique",
          subtitle: "Eliminating Null Reference Exceptions and Boundary Edge Cases",
          content: "The most common source of bugs in linked list algorithms is handling operations at the head of the list (e.g. deleting the first node, prepending a node, or merging two lists).\n\nWhy Sentinel Nodes are Essential:\n- A Sentinel (Dummy) node is an artificial node created at the beginning (or end) of the list with dummy data.\n- By pointing 'dummy.next = head', every actual data node—including the original head—has a guaranteed non-null predecessor.\n- This completely eliminates 'if (head == null)' and 'if (prev == null)' conditional boilerplate!",
          codeSnippet: `// Merging Two Sorted Linked Lists with Dummy Head (LeetCode 21)
public static ListNode? MergeTwoLists(ListNode? list1, ListNode? list2)
{
    var dummy = new ListNode(-1); // Sentinel node!
    var tail = dummy;

    while (list1 is not null && list2 is not null)
    {
        if (list1.val <= list2.val)
        {
            tail.next = list1;
            list1 = list1.next;
        }
        else
        {
            tail.next = list2;
            list2 = list2.next;
        }
        tail = tail.next;
    }
    tail.next = list1 ?? list2; // Attach remaining nodes
    return dummy.next; // Return actual head!
}`,
          keyTakeaways: [
            "Sentinel nodes guarantee that every valid node has an existing predecessor.",
            "Eliminates special-case branching for empty lists and head modifications.",
            "Return 'dummy.next' at the conclusion of the algorithm."
          ],
          proTip: "Use both a 'dummyHead' and 'dummyTail' when implementing Doubly Linked Lists to avoid null checks on both ends."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Fast & Slow Pointers (Floyd's Tortoise and Hare)",
          subtitle: "Cycle Detection, Middle Finding, and Cycle Entry Math",
          content: "The Fast and Slow pointer technique uses two pointers moving through a linked list at different speeds (Slow moves 1 step; Fast moves 2 steps per iteration).\n\nKey Applications:\n1. Middle of Linked List: When Fast reaches the end of the list, Slow is guaranteed to be at the exact midpoint.\n2. Cycle Detection (LeetCode 141): If a cycle exists, Fast will inevitably lap Slow and collide with it in O(N) time.\n3. Cycle Entry Point (Floyd's Algorithm - LeetCode 142):\n   • Mathematical Proof: When Fast and Slow meet inside the cycle, resetting Slow to 'head' and advancing both pointers by 1 step causes them to intersect exactly at the cycle entrance!",
          codeSnippet: `// Finding Cycle Start Node using Floyd's Algorithm (LeetCode 142)
public static ListNode? DetectCycle(ListNode? head)
{
    ListNode? slow = head, fast = head;
    while (fast?.next is not null)
    {
        slow = slow!.next;
        fast = fast.next.next;
        if (slow == fast) // Meeting point found!
        {
            ListNode? entry = head;
            while (entry != slow)
            {
                entry = entry!.next;
                slow = slow!.next;
            }
            return entry; // Cycle entry point!
        }
    }
    return null; // No cycle
}`,
          keyTakeaways: [
            "Fast/Slow pointers detect cycles in O(N) time and O(1) auxiliary space.",
            "Finds the midpoint of a linked list in a single pass.",
            "Floyd's cycle algorithm mathematically determines the exact node where a loop begins."
          ],
          proTip: "Fast and slow pointers can also be applied to arrays to solve problems like 'Find the Duplicate Number' (LeetCode 287) in O(1) space."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: In-Place Reversal & Palindrome Lists",
          subtitle: "Iterative vs Recursive Reversals of Singly Linked Lists",
          content: "Reversing a linked list in-place is a foundational building block for complex list manipulation (e.g. Reverse Nodes in k-Group, Palindrome Linked List, Add Two Numbers II).\n\nIterative 3-Pointer Technique:\n- Maintains three pointers: 'prev' (initially null), 'curr' (head), and 'nextTemp'.\n- In each step: 'nextTemp = curr.next; curr.next = prev; prev = curr; curr = nextTemp;'.\n- Operates in strict O(N) time and O(1) extra memory.",
          codeSnippet: `// Checking if Linked List is Palindrome in O(n) Time and O(1) Space (LeetCode 234)
public static bool IsPalindrome(ListNode? head)
{
    if (head?.next is null) return true;

    // 1. Find Middle using Fast/Slow Pointers
    ListNode? slow = head, fast = head;
    while (fast?.next?.next is not null)
    {
        slow = slow!.next;
        fast = fast.next.next;
    }

    // 2. Reverse Second Half of the List
    ListNode? secondHalf = ReverseList(slow!.next);

    // 3. Compare First Half and Reversed Second Half
    ListNode? p1 = head, p2 = secondHalf;
    bool isPalin = true;
    while (p2 is not null)
    {
        if (p1!.val != p2.val) { isPalin = false; break; }
        p1 = p1.next;
        p2 = p2.next;
    }
    return isPalin;
}`,
          keyTakeaways: [
            "In-place reversal rewires pointer directions with O(1) space overhead.",
            "Combining middle-finding and reversal solves palindrome validation without extra arrays.",
            "Always be mindful of reconnecting reversed subsegments back to the parent list."
          ],
          proTip: "Recursive reversal is elegant but uses O(N) stack memory; in production and interviews, prefer the iterative O(1) space approach."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Designing an O(1) LRU Cache",
          subtitle: "Combining Hash Tables with Doubly Linked Lists for Constant-Time Eviction",
          content: "The Least Recently Used (LRU) Cache is one of the most frequently asked system design and DSA coding questions in Big Tech interviews.\n\nArchitectural Design Requirements:\n1. 'Get(key)': Must return value in O(1) time and move the accessed node to the Head (most recently used).\n2. 'Put(key, value)': Must insert or update value in O(1) time. If capacity is exceeded, evict the node at the Tail (least recently used) in O(1) time.\n\nData Structure Composition:\n- 'Dictionary<int, DoublyNode>': Gives O(1) node lookup.\n- 'Doubly Linked List' (with Dummy Head & Tail): Gives O(1) node removal and O(1) node insertion at head.",
          codeSnippet: `public class LRUCache
{
    private readonly int _capacity;
    private readonly Dictionary<int, DoublyNode> _map = [];
    private readonly DoublyNode _head = new(-1, -1);
    private readonly DoublyNode _tail = new(-1, -1);

    public LRUCache(int capacity)
    {
        _capacity = capacity;
        _head.next = _tail;
        _tail.prev = _head;
    }

    public int Get(int key)
    {
        if (!_map.TryGetValue(key, out var node)) return -1;
        MoveToHead(node); // Marked as recently used!
        return node.val;
    }

    public void Put(int key, int value)
    {
        if (_map.TryGetValue(key, out var node))
        {
            node.val = value;
            MoveToHead(node);
        }
        else
        {
            if (_map.Count >= _capacity)
            {
                var lru = _tail.prev!;
                RemoveNode(lru);
                _map.Remove(lru.key); // Evict from dictionary!
            }
            var newNode = new DoublyNode(key, value);
            _map[key] = newNode;
            AddToHead(newNode);
        }
    }

    private void RemoveNode(DoublyNode node) { node.prev!.next = node.next; node.next!.prev = node.prev; }
    private void AddToHead(DoublyNode node) { node.next = _head.next; node.prev = _head; _head.next!.prev = node; _head.next = node; }
    private void MoveToHead(DoublyNode node) { RemoveNode(node); AddToHead(node); }
}`,
          keyTakeaways: [
            "LRU Cache combines a Hash Map with a Doubly Linked List for pure O(1) operations.",
            "Hash Map provides O(1) key indexing; Doubly Linked List provides O(1) node relocation.",
            "Dummy head and tail nodes eliminate null pointer checks during node detachment."
          ],
          proTip: "Ensure your Doubly Linked List node stores BOTH the 'key' and 'value' so you can remove the key from the dictionary when evicting the tail node."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the time complexity of deleting a node from a Doubly Linked List if you already hold a direct reference to that node?", options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"], correctAnswer: 0 },
          { id: "q2", question: "What is the primary benefit of using a Sentinel (Dummy) head node in linked list algorithms?", options: ["It speeds up CPU execution by 50%", "It simplifies code by eliminating edge cases for empty lists and head modifications", "It allocates less RAM", "It reverses the list automatically"], correctAnswer: 1 },
          { id: "q3", question: "In Floyd's Cycle Detection algorithm, at what speeds do the Slow and Fast pointers advance?", options: ["Slow = 1 step, Fast = 2 steps per iteration", "Slow = 1 step, Fast = 3 steps", "Both move at 1 step", "Slow = 2 steps, Fast = 1 step"], correctAnswer: 0 },
          { id: "q4", question: "What is the auxiliary space complexity of iteratively reversing a singly linked list in-place?", options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"], correctAnswer: 0 },
          { id: "q5", question: "Which two data structures are combined to achieve O(1) Get and Put operations in an LRU Cache?", options: ["Hash Map + Doubly Linked List", "Stack + Queue", "Binary Search Tree + Array", "HashSet + Singly Linked List"], correctAnswer: 0 },
          { id: "q6", question: "In an LRU Cache, why must the doubly linked list nodes store both the 'Key' and 'Value'?", options: ["So when the least recently used tail node is evicted, its corresponding key can be removed from the Hash Map in O(1) time", "Because C# requires keys on all objects", "To save memory", "To support sorting"], correctAnswer: 0 },
          { id: "q7", question: "What happens when Fast and Slow pointers are used to find the middle of a linked list with an even number of nodes (e.g. 6 nodes)?", options: ["Fast goes out of bounds", "Slow stops at the second middle node (node 4)", "Slow stops at the first node", "An infinite loop occurs"], correctAnswer: 1 },
          { id: "q8", question: "What is the time complexity to access the k-th element in a standard Singly Linked List?", options: ["O(1)", "O(k) / O(N)", "O(log k)", "O(k^2)"], correctAnswer: 1 },
          { id: "q9", question: "Why do linked lists generally exhibit worse performance than arrays during sequential iteration?", options: ["Linked list nodes are scattered across arbitrary heap locations, causing frequent CPU Cache Misses", "Linked lists cannot store integers", "Pointers run at half clock speed", "Garbage collection blocks iteration"], correctAnswer: 0 },
          { id: "q10", question: "What does Floyd's Tortoise and Hare algorithm guarantee when resetting one pointer to head after a cycle collision?", options: ["Both pointers will meet exactly at the cycle entrance when advanced at 1 step each", "The cycle will be deleted", "The list length will be doubled", "Fast pointer will crash"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "4. Stacks, Monotonic Stacks, Queues, Deque & Sliding Window Maximum",
      detail: "Master LIFO and FIFO execution mechanisms: Stack ('Stack<T>') and Queue ('Queue<T>') internals, Parentheses validation, Expression evaluation (Infix to Postfix / RPN), Monotonic Stacks (Next Greater Element & Largest Rectangle in Histogram), Circular Ring Buffer queues, Double-Ended Queues (Deque), and Sliding Window Maximum in O(n) time.",
      tags: ["Stack", "Queue", "Deque", "Monotonic Stack", "Next Greater Element", "Sliding Window Maximum", "LIFO", "FIFO"],
      key: ["LIFO vs FIFO Mechanics", "Monotonic Stack O(N) Pattern", "Circular Queue Ring Buffer", "Sliding Window Maximum Deque"],
      diff: "med",
      level: "Basic",
      res: [
        AI("Real-World: Undo/Redo Engines, Print Schedulers & Stock Span Analyzers",
          "Building a financial charting platform: Stock traders analyze price breakouts over historical market ticks. Using a Monotonic Decreasing Stack, the system computes the 'Next Greater Price' for every stock across 100,000 candle bars in a single O(N) pass. Meanwhile, incoming order executions are buffered in a high-throughput circular FIFO Queue for deterministic processing.",
          "Analogy: Stack = A spring-loaded cafeteria plate dispenser (The last clean plate placed on top is the first one taken off; LIFO). Queue = A line of passengers boarding an airplane (The first passenger in line boards first; FIFO). Deque = A train car with doors on both ends (Passengers can enter or exit from both the front and back).",
          "// 1. Valid Parentheses (LeetCode 20) using Stack<char>\npublic static bool IsValid(string s)\n{\n    var stack = new Stack<char>();\n    var match = new Dictionary<char, char> { [')'] = '(', [']'] = '[', ['}'] = '{' };\n\n    foreach (char c in s)\n    {\n        if (match.TryGetValue(c, out char openChar))\n        {\n            if (stack.Count == 0 || stack.Pop() != openChar) return false;\n        }\n        else stack.Push(c);\n    }\n    return stack.Count == 0;\n}\n\n// 2. Next Greater Element in O(n) using Monotonic Decreasing Stack\npublic static int[] NextGreaterElement(int[] nums)\n{\n    int n = nums.Length;\n    int[] result = new int[n];\n    var stack = new Stack<int>(); // Stores indices\n\n    for (int i = n - 1; i >= 0; i--)\n    {\n        while (stack.Count > 0 && stack.Peek() <= nums[i])\n            stack.Pop(); // Discard smaller elements!\n\n        result[i] = stack.Count == 0 ? -1 : stack.Peek();\n        stack.Push(nums[i]);\n    }\n    return result;\n}",
          "Pro tip: Whenever a problem asks for 'Next Greater Element', 'Previous Smaller Element', or 'Largest Rectangle / Stock Span', immediately reach for a Monotonic Stack to achieve O(N) linear time."),
        DC("C# Stack and Queue Classes — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.stack-1", "Microsoft"),
        YT("Monotonic Stack Explained — NeetCode", "https://www.youtube.com/watch?v=Dq_ObZw5_GE", "NeetCode"),
        RD("Sliding Window Maximum with Deque — GeeksforGeeks", "https://www.geeksforgeeks.org/sliding-window-maximum-maximum-of-all-subarrays-of-size-k/", "GeeksforGeeks")
      ],
      prac: [
        EX("Valid Parentheses (LeetCode 20)", "https://leetcode.com/problems/valid-parentheses/", "LeetCode", "Stack Matching"),
        CH("Sliding Window Maximum (LeetCode 239)", "https://leetcode.com/problems/sliding-window-maximum/", "LeetCode", "Monotonic Deque")
      ],
      cert: [
        CP("NeetCode 150 — Stacks & Queues Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Stacks (LIFO) & Call Stack Mechanics",
          subtitle: "Last-In, First-Out Memory Structures and Expression Parsing",
          content: "A Stack is a linear data structure that adheres to the Last-In, First-Out (LIFO) principle. Elements can only be added ('Push') or removed ('Pop') from the top of the stack.\n\nCore Operational Mechanics:\n- 'Push(item)': Adds an element to the top in O(1) amortized time.\n- 'Pop()': Removes and returns the top element in O(1) time.\n- 'Peek()': Inspects the top element without removing it in O(1) time.\n\nArchitectural Roles in Computing:\n1. Program Call Stack: Tracks function return addresses and local stack frames during execution and recursion.\n2. Undo/Redo Buffers in text editors and graphics software.\n3. Compiler Parsing: Syntax tree validation and Reverse Polish Notation (RPN) evaluation.",
          codeSnippet: `// Evaluate Reverse Polish Notation (LeetCode 150) in O(n) Time\npublic static int EvalRPN(string[] tokens)\n{\n    var stack = new Stack<int>();\n    foreach (string token in tokens)\n    {\n        if (int.TryParse(token, out int num)) stack.Push(num);\n        else\n        {\n            int b = stack.Pop();\n            int a = stack.Pop();\n            int res = token switch\n            {\n                \"+\" => a + b,\n                \"-\" => a - b,\n                \"*\" => a * b,\n                \"/\" => a / b,\n                _ => 0\n            };\n            stack.Push(res);\n        }\n    }\n    return stack.Pop();\n}`,
          keyTakeaways: [
            "Stacks enforce Last-In, First-Out (LIFO) access.",
            "All push, pop, and peek operations execute in pure O(1) constant time.",
            "Underpins syntax parsing, parentheses balancing, and call stack recursion."
          ],
          proTip: "In C#, 'Stack<T>' is backed by an internal array that grows geometrically, avoiding node heap allocations."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The Monotonic Stack Pattern",
          subtitle: "Eliminating Nested O(n^2) Loops for Next Greater / Smaller Queries",
          content: "A Monotonic Stack is a stack whose elements are strictly maintained in sorted order (either monotonically increasing or monotonically decreasing).\n\nWhy Monotonic Stacks are a Superpower:\n- Finding the 'Next Greater Element' naively takes O(N^2) by scanning forward for every element.\n- A Monotonic Decreasing Stack keeps elements in descending order. When an incoming element is greater than the stack's top, it pops smaller elements and records the answer for them in O(1).\n- Total Time Complexity: Each element is pushed onto the stack exactly once and popped at most once -> O(N) total linear time!",
          codeSnippet: `// Daily Temperatures (LeetCode 739): Days until a warmer temperature in O(n)\npublic static int[] DailyTemperatures(int[] temperatures)\n{\n    int n = temperatures.Length;\n    int[] result = new int[n];\n    var stack = new Stack<int>(); // Stores INDICES of temperatures\n\n    for (int i = 0; i < n; i++)\n    {\n        // While current temp is warmer than temp at stack's top index:\n        while (stack.Count > 0 && temperatures[i] > temperatures[stack.Peek()])\n        {\n            int prevIndex = stack.Pop();\n            result[prevIndex] = i - prevIndex; // Days waited!\n        }\n        stack.Push(i);\n    }\n    return result;\n}`,
          keyTakeaways: [
            "Monotonic Stacks maintain elements in sorted ascending or descending order.",
            "Reduces O(N^2) nearest greater/smaller element queries to optimal O(N) linear time.",
            "Storing array indices on the stack allows calculating distances and spans directly."
          ],
          proTip: "If you need the NEXT greater element, iterate either backwards or store unresolved indices while iterating forwards."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Queues (FIFO) & Circular Ring Buffers",
          subtitle: "First-In, First-Out Scheduling and Lock-Free Ring Buffers",
          content: "A Queue is a linear data structure that adheres to the First-In, First-Out (FIFO) principle. Elements are inserted at the back ('Enqueue') and removed from the front ('Dequeue').\n\nCircular Ring Buffer Mechanics:\n- A standard array-based queue that simply increments 'front' and 'back' pointers will quickly run out of space at the end of the array.\n- A Circular Queue wraps around using modulo arithmetic: 'back = (back + 1) % capacity'.\n- This allows continuous reuse of vacated front slots with zero memory reallocation!",
          codeSnippet: `// High-Performance Array-Backed Circular Queue\npublic class CircularQueue<T>(int capacity)\n{\n    private readonly T[] _data = new T[capacity];\n    private int _front = 0;\n    private int _rear = 0;\n    public int Count { get; private set; } = 0;\n\n    public bool Enqueue(T item)\n    {\n        if (Count == capacity) return false; // Full!\n        _data[_rear] = item;\n        _rear = (_rear + 1) % capacity; // Wrap around\n        Count++;\n        return true;\n    }\n\n    public T Dequeue()\n    {\n        if (Count == 0) throw new InvalidOperationException(\"Queue is empty.\");\n        T item = _data[_front];\n        _front = (_front + 1) % capacity;\n        Count--;\n        return item;\n    }\n}`,
          keyTakeaways: [
            "Queues enforce First-In, First-Out (FIFO) ordering.",
            "Circular Ring Buffers enable continuous reuse of fixed memory buffers via modulo arithmetic.",
            "Essential for task schedulers, Breadth-First Search (BFS), and message queues."
          ],
          proTip: "Circular ring buffers are the primary foundation for ultra-low latency, lock-free queues in trading and game engines (like the LMAX Disruptor)."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Double-Ended Queues (Deque) & Sliding Window Maximum",
          subtitle: "Finding the Maximum in Every Sliding Window of Size K in O(n) Time",
          content: "A Double-Ended Queue (Deque) supports O(1) insertion and removal at both ends ('AddFirst', 'AddLast', 'RemoveFirst', 'RemoveLast').\n\nSliding Window Maximum Problem (LeetCode 239):\n- Given an array and a sliding window of size K, find the maximum element in every window.\n- Naive approach takes O(N * K) time.\n- Monotonic Deque Approach:\n  1. Store indices in a Deque in decreasing order of their array values.\n  2. Discard indices that have fallen out of the left boundary of the sliding window from the front ('RemoveFirst').\n  3. Discard all indices whose values are smaller than the incoming element from the back ('RemoveLast').\n  4. The front of the Deque ('First') is guaranteed to be the maximum of the current window in O(1) time!",
          codeSnippet: `// Sliding Window Maximum (LeetCode 239) using Monotonic Deque in O(n) Time
public static int[] MaxSlidingWindow(int[] nums, int k)
{
    int n = nums.Length;
    int[] result = new int[n - k + 1];
    var deque = new LinkedList<int>(); // Stores indices in decreasing value order

    for (int i = 0; i < n; i++)
    {
        // 1. Remove indices outside current window [i - k + 1, i]
        if (deque.Count > 0 && deque.First!.Value < i - k + 1)
            deque.RemoveFirst();

        // 2. Remove indices with values smaller than incoming nums[i]
        while (deque.Count > 0 && nums[deque.Last!.Value] < nums[i])
            deque.RemoveLast();

        deque.AddLast(i);

        // 3. Record maximum for valid window
        if (i >= k - 1)
            result[i - k + 1] = nums[deque.First!.Value];
    }
    return result;\n}`,
          keyTakeaways: [
            "Deque supports O(1) push and pop from both ends.",
            "Monotonic Deque tracks sliding window extrema in strict O(N) linear time.",
            "The front of the monotonic deque always holds the current window maximum."
          ],
          proTip: "In C#, 'LinkedList<T>' can act as a Deque with 'AddFirst', 'AddLast', 'RemoveFirst', and 'RemoveLast'."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Classic Interview Stack & Queue Blueprint",
          subtitle: "Decision Framework for Stacks vs Queues vs Deques",
          content: "Selection Cheat Sheet for Technical Interviews:\n\n1. Need to match matching pairs, brackets, tags, or evaluate expressions? -> Stack.\n2. Need the 'Next Greater / Smaller' or 'Histogram Area'? -> Monotonic Stack.\n3. Need to explore levels in a tree or graph (BFS)? -> Queue (FIFO).\n4. Need to maintain the maximum/minimum inside a moving sliding window? -> Monotonic Deque.\n5. Need to implement a Queue using two Stacks? -> Enqueue to StackIn, Dequeue from StackOut.",
          codeSnippet: `// Implement Queue using Two Stacks (LeetCode 232)
public class MyQueue
{
    private readonly Stack<int> _in = new();
    private readonly Stack<int> _out = new();

    public void Push(int x) => _in.Push(x);

    public int Pop()
    {
        Peek(); // Ensure _out has elements
        return _out.Pop();
    }

    public int Peek()
    {
        if (_out.Count == 0)
        {
            while (_in.Count > 0) _out.Push(_in.Pop()); // Reverse order!
        }
        return _out.Peek();
    }

    public bool Empty() => _in.Count == 0 && _out.Count == 0;
}`,
          keyTakeaways: [
            "Transferring items between two stacks reverses their order, converting LIFO to FIFO.",
            "Amortized cost per operation remains O(1) because each element is moved at most twice.",
            "Mastering monotonic collections is essential for passing senior Big Tech DSA interviews."
          ],
          proTip: "Whenever an interviewer asks you to optimize an O(N^2) subarray extrema problem, test if a monotonic stack or deque applies."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary access principle of a Stack?", options: ["LIFO (Last-In, First-Out)", "FIFO (First-In, First-Out)", "Random Access", "Sorted Access"], correctAnswer: 0 },
          { id: "q2", question: "What is the primary access principle of a Queue?", options: ["FIFO (First-In, First-Out)", "LIFO (Last-In, First-Out)", "Tree Traversal", "Priority Access"], correctAnswer: 0 },
          { id: "q3", question: "What is the overall time complexity of the Monotonic Stack algorithm for 'Next Greater Element' on an array of N numbers?", options: ["O(N)", "O(N log N)", "O(N^2)", "O(log N)"], correctAnswer: 0 },
          { id: "q4", question: "Why does the Monotonic Stack algorithm achieve O(N) time even though it has a while loop inside a for loop?", options: ["Each element is pushed onto the stack exactly once and popped at most once across the entire algorithm", "The compiler optimizes it with SIMD", "The while loop only runs on weekends", "It uses multi-threading"], correctAnswer: 0 },
          { id: "q5", question: "What is a Deque (Double-Ended Queue)?", options: ["A queue where elements can be inserted and deleted from both the front and the back in O(1) time", "A queue that holds two items only", "A queue with two threads", "A queue implemented on disk"], correctAnswer: 0 },
          { id: "q6", question: "How does a Circular Queue prevent running out of array bounds when elements are continually enqueued and dequeued?", options: ["By using modulo arithmetic to wrap front and rear pointers around to index 0", "By deleting half the array", "By allocating 10GB of memory", "By sorting the array on every insertion"], correctAnswer: 0 },
          { id: "q7", question: "In the Sliding Window Maximum problem of window size K, what does the Monotonic Deque store?", options: ["Array indices maintained in decreasing order of their element values", "Random numbers", "All numbers in the entire array", "The sum of the window"], correctAnswer: 0 },
          { id: "q8", question: "What is the amortized time complexity of 'Dequeue' in a Queue implemented using Two Stacks?", options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"], correctAnswer: 0 },
          { id: "q9", question: "Which algorithm traversal uses a Queue to process nodes level by level?", options: ["Breadth-First Search (BFS)", "Depth-First Search (DFS)", "Binary Search", "Quicksort"], correctAnswer: 0 },
          { id: "q10", question: "What is the time complexity of evaluating a valid Reverse Polish Notation (RPN) expression with N tokens using a Stack?", options: ["O(N)", "O(N log N)", "O(N^2)", "O(1)"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
