import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP } from "./dsaHelpers";

export const DSA_PHASE_2: Phase = {
  label: "Phase 2 — Algorithmic Paradigms & Core Problem Solving",
  subs: [
    {
      title: "1. Two Pointers & Sliding Window Mastery",
      detail: "Master linear pointer optimization techniques: Opposite-directional two pointers (Two Sum II, 3Sum, Container With Most Water, Trapping Rain Water), Same-directional fast/slow pointers, Fixed-size sliding windows, Variable-size sliding windows with dynamic constraint expansion & contraction (Longest Substring Without Repeating Characters, Minimum Window Substring).",
      tags: ["Two Pointers", "Sliding Window", "Opposite Pointers", "Variable Window", "3Sum", "Minimum Window Substring"],
      key: ["Opposite Directional Pointers", "Variable-Size Sliding Window", "Fixed-Size Rolling Hashes", "Linear O(N) Invariants"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Network Congestion Rate Limiting & Video Stream Bitrate Adaptation",
          "Building an adaptive video streaming engine (DASH / HLS): Video quality shifts based on network bandwidth over a rolling 10-second window. A Variable-Size Sliding Window tracks network packet arrival times and latencies in O(N) time. As new packets arrive (expanding the right pointer), old expired packets are pruned (contracting the left pointer), continuously calculating moving averages without reprocessing the entire stream history.",
          "Analogy: Sliding Window is like a magnifying glass moving across a long printed tape of numbers. Instead of recalculating the sum of all numbers inside the lens from scratch every time you slide it 1 centimeter to the right, you simply ADD the new number entering the right side of the lens and SUBTRACT the number exiting the left side.",
          "// 1. Longest Substring Without Repeating Characters (LeetCode 3) in O(n) Time\npublic static int LengthOfLongestSubstring(string s)\n{\n    var lastSeen = new Dictionary<char, int>();\n    int maxLen = 0, left = 0;\n\n    for (int right = 0; right < s.Length; right++)\n    {\n        char c = s[right];\n        if (lastSeen.TryGetValue(c, out int prevIndex) && prevIndex >= left)\n        {\n            left = prevIndex + 1; // Jump left pointer past duplicate!\n        }\n        lastSeen[c] = right;\n        maxLen = Math.Max(maxLen, right - left + 1);\n    }\n    return maxLen;\n}\n\n// 2. Container With Most Water (LeetCode 11) using Opposite Two Pointers\npublic static int MaxArea(int[] height)\n{\n    int left = 0, right = height.Length - 1;\n    int maxWater = 0;\n\n    while (left < right)\n    {\n        int h = Math.Min(height[left], height[right]);\n        maxWater = Math.Max(maxWater, h * (right - left));\n        // Greedily move the shorter boundary inward\n        if (height[left] < height[right]) left++;\n        else right--;\n    }\n    return maxWater;\n}",
          "Pro tip: For Sliding Window problems, maintain the invariant: Expand 'right' to satisfy the condition, then contract 'left' to find the minimal valid window or restore validity. Never move 'left' backward!"),
        DC("Two Pointers & Sliding Window Visualizations — LeetCode Explore", "https://leetcode.com/explore/learn/card/array-and-string/", "LeetCode"),
        YT("Sliding Window Technique Explained — NeetCode", "https://www.youtube.com/watch?v=MK-NZ4hN75g", "NeetCode"),
        RD("Window Sliding Technique — GeeksforGeeks", "https://www.geeksforgeeks.org/window-sliding-technique/", "GeeksforGeeks")
      ],
      prac: [
        EX("Longest Substring Without Repeating Characters (LeetCode 3)", "https://leetcode.com/problems/longest-substring-without-repeating-characters/", "LeetCode", "Variable Window"),
        CH("Minimum Window Substring (LeetCode 76)", "https://leetcode.com/problems/minimum-window-substring/", "LeetCode", "Hard Sliding Window")
      ],
      cert: [
        CP("NeetCode 150 — Two Pointers & Sliding Window", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Two Pointers Paradigm",
          subtitle: "Replacing Nested O(n^2) Loops with Converging Invariants",
          content: "The Two Pointers technique coordinates two indices moving across an iterable data structure.\n\nOpposite-Directional Pointers (Sorted Arrays):\n- Pointer 'L' starts at index 0, pointer 'R' starts at index 'N - 1'.\n- In each step, we evaluate 'nums[L] + nums[R]'. If the sum is too small, increment 'L' (increasing the sum); if too large, decrement 'R' (decreasing the sum).\n- Reduces the search space monotonically in O(N) time without checking all N^2 pairs.",
          codeSnippet: `// 3Sum (LeetCode 15) in O(n^2) Time using Sorting + Two Pointers
public static IList<IList<int>> ThreeSum(int[] nums)
{
    Array.Sort(nums);
    var result = new List<IList<int>>();

    for (int i = 0; i < nums.Length - 2; i++)
    {
        if (i > 0 && nums[i] == nums[i - 1]) continue; // Skip duplicate i
        int left = i + 1, right = nums.Length - 1;

        while (left < right)
        {
            int sum = nums[i] + nums[left] + nums[right];
            if (sum == 0)
            {
                result.Add([nums[i], nums[left], nums[right]]);
                while (left < right && nums[left] == nums[left + 1]) left++; // Skip dupes
                while (left < right && nums[right] == nums[right - 1]) right--;
                left++; right--;
            }
            else if (sum < 0) left++;
            else right--;
        }
    }
    return result;
}`,
          keyTakeaways: [
            "Two Pointers on sorted arrays reduces time complexity by an entire polynomial factor (O(N^2) -> O(N)).",
            "Monotonic invariants guarantee that rejected branches cannot contain a valid solution.",
            "Always skip duplicate elements to ensure unique answer combinations."
          ],
          proTip: "Sorting the array upfront takes O(N log N) time, which is completely dominated by the subsequent O(N^2) Two Pointer search in 3Sum."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Fixed-Size Sliding Windows",
          subtitle: "Rolling Calculations & Maximum Subarray of Length K",
          content: "A Fixed-Size Sliding Window maintains a window of exact size 'K'.\n\nCore Operational Mechanics:\n1. Initialize: Compute the aggregate (sum, hash, count) for the first 'K' elements [0 ... K-1].\n2. Slide: For each step from 'K' to 'N-1':\n   - Add incoming element 'nums[i]'.\n   - Subtract outgoing element 'nums[i - K]'.\n   - Update global maximum/minimum in O(1) time.\n3. Total time: O(N) linear time and O(1) auxiliary space.",
          codeSnippet: `// Maximum Sum Subarray of Size K in O(n) Time
public static int MaxSubarraySumSizeK(int[] nums, int k)
{
    if (nums.Length < k) return 0;
    int windowSum = 0;

    // 1. Initial window
    for (int i = 0; i < k; i++) windowSum += nums[i];
    int maxSum = windowSum;

    // 2. Slide window
    for (int i = k; i < nums.Length; i++)
    {
        windowSum += nums[i] - nums[i - k]; // O(1) rolling update!
        maxSum = Math.Max(maxSum, windowSum);
    }
    return maxSum;
}`,
          keyTakeaways: [
            "Fixed-size sliding windows eliminate re-summing subsegments from scratch.",
            "Window updates execute in strict O(1) time via rolling addition and subtraction.",
            "Formulates the core principle behind rolling string hash algorithms (Rabin-Karp)."
          ],
          proTip: "Never recalculate the window state inside the loop; always use the delta update '+ newElement - oldElement'."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Variable-Size Sliding Windows (Dynamic Expansion/Contraction)",
          subtitle: "Finding Longest or Shortest Substrings Satisfying Specific Constraints",
          content: "Variable-Size Sliding Windows dynamically expand and contract to find optimal subsegments.\n\nThe Standard Template:\n1. 'int left = 0; for (int right = 0; right < N; right++) { ... }'\n2. Expand: Add 'arr[right]' to current state.\n3. Contract: While the window state VIOLATES the problem condition, shrink by removing 'arr[left]' and incrementing 'left++'.\n4. Update: Once the window is valid, update global optimal result ('maxLen = Math.Max(maxLen, right - left + 1)').",
          codeSnippet: `// Max Consecutive Ones III (LeetCode 1004) - At most K zeros can be flipped
public static int LongestOnes(int[] nums, int k)
{
    int left = 0, zeroCount = 0, maxLen = 0;

    for (int right = 0; right < nums.Length; right++)
    {
        if (nums[right] == 0) zeroCount++;

        // Contract left while window violates constraint
        while (zeroCount > k)
        {
            if (nums[left] == 0) zeroCount--;
            left++;
        }
        maxLen = Math.Max(maxLen, right - left + 1);
    }
    return maxLen;
}`,
          keyTakeaways: [
            "Right pointer expands search space; Left pointer contracts to restore validity.",
            "Both pointers move strictly forward; each element is processed at most twice (O(N) total).",
            "Ideal for contiguous subarray/substring optimization problems."
          ],
          proTip: "If you need the MINIMUM valid window (e.g. Minimum Size Subarray Sum), update the global answer INSIDE the contraction while loop!"
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The Minimum Window Substring Masterclass",
          subtitle: "Managing Frequency Map Match Counters in O(N) Time",
          content: "Minimum Window Substring (LeetCode 76) is the quintessential hard sliding window problem.\n\nThe 'Matched Characters' Counter Trick:\n- Instead of checking if every character in the target map matches on every step (which would take O(26) or O(128)), maintain a single integer 'have' and 'need'.\n- When character count in window reaches target count, increment 'have++'.\n- Window is valid when 'have == need'. Contract left pointer while preserving 'have == need' to find the minimal window!",
          codeSnippet: `// Minimum Window Substring (LeetCode 76) in O(s + t) Time
public static string MinWindow(string s, string t)
{
    if (s.Length < t.Length) return "";
    var targetCount = new Dictionary<char, int>();
    foreach (char c in t) targetCount[c] = targetCount.GetValueOrDefault(c) + 1;

    var window = new Dictionary<char, int>();
    int have = 0, need = targetCount.Count;
    int minLen = int.MaxValue, minStart = 0, left = 0;

    for (int right = 0; right < s.Length; right++)
    {
        char c = s[right];
        window[c] = window.GetValueOrDefault(c) + 1;

        if (targetCount.TryGetValue(c, out int targetVal) && window[c] == targetVal)
            have++;

        while (have == need)
        {
            if (right - left + 1 < minLen)
            {
                minLen = right - left + 1;
                minStart = left;
            }

            char leftChar = s[left];
            window[leftChar]--;
            if (targetCount.TryGetValue(leftChar, out int tVal) && window[leftChar] < tVal)
                have--;
            left++;
        }
    }
    return minLen == int.MaxValue ? "" : s.Substring(minStart, minLen);
}`,
          keyTakeaways: [
            "Use an integer match counter ('have == need') to check validity in O(1) without iterating over maps.",
            "Contract the window inside 'while (have == need)' to minimize length.",
            "Track 'minStart' and 'minLen' rather than creating substring allocations inside the loop."
          ],
          proTip: "Using 'int[128]' ASCII arrays instead of Dictionaries yields 5x faster execution and 0 heap allocations."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Trapping Rain Water (Two Pointers vs Monotonic Stack)",
          subtitle: "Deriving the Optimal O(N) Time and O(1) Space Elevation Geometry",
          content: "Trapping Rain Water (LeetCode 42) demonstrates the ultimate power of converging two pointers.\n\nKey Geometric Insight:\n- The water trapped above index 'i' is: 'Math.Min(maxLeft, maxRight) - height[i]'.\n- With Two Pointers at left and right:\n  • If 'maxLeft < maxRight', the limiting barrier for the left pointer is guaranteed to be 'maxLeft' (regardless of what lies in between!). We can safely calculate water at 'left' and increment 'left++'.\n  • Otherwise, calculate water at 'right' and decrement 'right--'.",
          codeSnippet: `// Trapping Rain Water in O(n) Time and O(1) Space
public static int Trap(int[] height)
{
    int left = 0, right = height.Length - 1;
    int maxLeft = 0, maxRight = 0, totalWater = 0;

    while (left < right)
    {
        if (height[left] <= height[right])
        {
            if (height[left] >= maxLeft) maxLeft = height[left];
            else totalWater += maxLeft - height[left];
            left++;
        }
        else
        {
            if (height[right] >= maxRight) maxRight = height[right];
            else totalWater += maxRight - height[right];
            right--;
        }
    }
    return totalWater;
}`,
          keyTakeaways: [
            "Deciding which pointer to move depends on which side forms the current lower boundary.",
            "Eliminates the need for O(N) prefix and suffix maximum arrays.",
            "Achieves optimal O(N) time and O(1) space complexity."
          ],
          proTip: "In two pointer barrier problems, always advance the pointer pointing to the smaller boundary."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the primary condition required to use Opposite-Directional Two Pointers to find a pair with a target sum in O(N) time?", options: ["The array must be sorted", "The array must contain only prime numbers", "The array must have an even length", "The array must be stored on disk"], correctAnswer: 0 },
          { id: "q2", question: "What is the time complexity of the Two Pointer approach to 3Sum after sorting?", options: ["O(N^2)", "O(N^3)", "O(N log N)", "O(N)"], correctAnswer: 0 },
          { id: "q3", question: "In a Variable-Size Sliding Window algorithm, why is the overall time complexity O(N) even with a nested while loop?", options: ["The left and right pointers each advance across the array at most N times in total", "The compiler optimizes it using multithreading", "The inner loop only runs once", "It uses SIMD registers"], correctAnswer: 0 },
          { id: "q4", question: "What is the rolling update formula for calculating the sum of a fixed window of size K when sliding from index 'i-1' to 'i'?", options: ["windowSum += nums[i] - nums[i - k]", "windowSum += nums[i] + nums[i - k]", "windowSum = nums[i] * k", "windowSum = sum(nums[0..i])"], correctAnswer: 0 },
          { id: "q5", question: "In the 'Container With Most Water' problem, why do we greedily advance the pointer with the smaller height?", options: ["Moving the taller pointer cannot possibly increase the area because the height is bounded by the shorter pointer and the width strictly decreases", "Because C# arrays are 0-indexed", "To avoid negative numbers", "It is chosen at random"], correctAnswer: 0 },
          { id: "q6", question: "In 'Minimum Window Substring', when is it safe to update the minimum window length?", options: ["Inside the contraction loop while all required characters are satisfied ('have == need')", "Only at the very end of the array", "Whenever right pointer moves", "When left == right"], correctAnswer: 0 },
          { id: "q7", question: "What is the space complexity of the Two Pointer approach to Trapping Rain Water?", options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"], correctAnswer: 0 },
          { id: "q8", question: "What data structure can replace a 'Dictionary<char, int>' for fast ASCII character frequency lookups with zero heap allocation?", options: ["int[128] or int[256]", "LinkedList<char>", "Queue<char>", "Stack<int>"], correctAnswer: 0 },
          { id: "q9", question: "What is the best way to avoid duplicate triplets in 3Sum?", options: ["Skip identical adjacent elements for both the outer loop and the two pointer movements", "Use a HashSet of lists", "Run the algorithm twice", "Delete duplicates from RAM"], correctAnswer: 0 },
          { id: "q10", question: "What is the formula for calculating the current window length given 'left' and 'right' indices (inclusive)?", options: ["right - left + 1", "right - left", "right + left", "(right + left) / 2"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "2. Binary Search & Modified Bounds",
      detail: "Master logarithmic divide-and-conquer searching: Classical binary search on sorted arrays, Integer overflow prevention ('mid = left + (right - left) / 2'), Lower Bound (Bisect Left) & Upper Bound (Bisect Right), Searching in Rotated Sorted Arrays, Finding Peak Elements, and Binary Search on the Answer Space (Koko Eating Bananas, Capacity To Ship Packages, Split Array Largest Sum).",
      tags: ["Binary Search", "Bisect Left", "Bisect Right", "Rotated Sorted Array", "Search on Answer", "Logarithmic Time"],
      key: ["Mid Overflow Prevention", "Lower & Upper Bound Invariants", "Rotated Sorted Array Halves", "Binary Search on Answer Space"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Distributed Database Log Indexing & Cloud Resource Auto-Scaler Tuning",
          "Designing an autoscaling cluster manager: Kubernetes nodes must be provisioned to process a burst of 1,000,000 asynchronous jobs before a strict 30-minute SLA deadline. Running a simulation for every possible node count (1 to 10,000) takes too long. Using 'Binary Search on the Answer Space', the system tests monotonic feasibility: 'Can N nodes finish the workload in 30 mins?' in only 14 iterations ($O(\\log 10000)$), pinpointing the exact minimal cost node allocation instantly.",
          "Analogy: Binary Search is like guessing a mystery number between 1 and 100 with a friend who tells you 'Higher' or 'Lower'. By guessing 50 first, you immediately eliminate 50% of all possibilities in one guess. Next guess 75, cutting the search space to 12. In at most 7 guesses ($2^7 = 128$), you are mathematically guaranteed to find the exact number.",
          "// 1. Classical Binary Search with Overflow Prevention\npublic static int BinarySearch(int[] nums, int target)\n{\n    int left = 0, right = nums.Length - 1;\n    while (left <= right)\n    {\n        int mid = left + (right - left) / 2; // Prevents 32-bit integer overflow!\n        if (nums[mid] == target) return mid;\n        if (nums[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}\n\n// 2. Binary Search on Answer: Koko Eating Bananas (LeetCode 875)\npublic static int MinEatingSpeed(int[] piles, int h)\n{\n    int left = 1, right = piles.Max();\n    int optimalSpeed = right;\n\n    while (left <= right)\n    {\n        int speed = left + (right - left) / 2;\n        if (CanFinish(piles, h, speed))\n        {\n            optimalSpeed = speed; // Feasible, try to find a slower speed\n            right = speed - 1;\n        }\n        else left = speed + 1; // Too slow, increase speed\n    }\n    return optimalSpeed;\n}\n\nprivate static bool CanFinish(int[] piles, int h, int speed)\n{\n    long totalHours = 0;\n    foreach (int p in piles)\n        totalHours += (p + speed - 1) / speed; // Ceiling division without floats!\n    return totalHours <= h;\n}",
          "Pro tip: Always compute midpoint using 'int mid = left + (right - left) / 2;' instead of '(left + right) / 2'. When left and right are large positive integers (> 1 billion), their sum overflows 32-bit signed integers and causes index out of bounds!"),
        DC("C# Array.BinarySearch Method — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/api/system.array.binarysearch", "Microsoft"),
        YT("Binary Search In-Depth Tutorial — NeetCode", "https://www.youtube.com/watch?v=s4DPM8ct1pI", "NeetCode"),
        RD("Binary Search on Answer Space — TopCoder", "https://www.topcoder.com/thrive/articles/Binary%20Search", "TopCoder")
      ],
      prac: [
        EX("Binary Search (LeetCode 704)", "https://leetcode.com/problems/binary-search/", "LeetCode", "Fundamental"),
        CH("Search in Rotated Sorted Array (LeetCode 33)", "https://leetcode.com/problems/search-in-rotated-sorted-array/", "LeetCode", "Modified Binary Search")
      ],
      cert: [
        CP("NeetCode 150 — Binary Search Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Mathematics of Logarithmic Search",
          subtitle: "Halving the Search Space in O(log N) Time",
          content: "Binary Search is a divide-and-conquer algorithm that locates an element within a monotonically sorted collection in $O(\\log N)$ time.\n\nLogarithmic Scaling in Perspective:\n- For an array of 1,000 items: at most 10 comparisons ($2^{10} = 1,024$).\n- For an array of 1,000,000 items: at most 20 comparisons ($2^{20} \\approx 10^6$).\n- For the entire global population (8 Billion items): at most 33 comparisons ($2^{33} > 8.5 \\times 10^9$)!\n\nLoop Invariants & Termination Conditions:\n- 'while (left <= right)': Used when looking for an exact match; terminates when 'left > right'.\n- 'while (left < right)': Used when narrowing boundaries to a single convergence point.",
          codeSnippet: `// Standard Template for Exact Match
int left = 0, right = nums.Length - 1;
while (left <= right)
{
    int mid = left + (right - left) / 2;
    if (nums[mid] == target) return mid;
    else if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
}
return -1; // Target not found`,
          keyTakeaways: [
            "Binary search reduces search spaces exponentially by 50% per iteration.",
            "Requires the underlying collection to be monotonically ordered or binary partitionable.",
            "Always use 'left + (right - left) / 2' to prevent arithmetic overflow."
          ],
          proTip: "If you need fast integer ceiling division of 'A / B' without casting to 'double', use '(A + B - 1) / B'."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Lower Bound & Upper Bound (Bisect Left / Right)",
          subtitle: "Finding First and Last Occurrences in Arrays with Duplicates",
          content: "When an array contains duplicate elements, standard binary search may return any arbitrary match index. We need Lower Bound and Upper Bound.\n\n1. Lower Bound (First occurrence or insertion point):\n- Finds the first index 'i' where 'nums[i] >= target'.\n- If 'nums[mid] >= target', we shrink 'right = mid' (searching left half).\n\n2. Upper Bound (First element strictly greater):\n- Finds the first index 'i' where 'nums[i] > target'.\n- If 'nums[mid] > target', we shrink 'right = mid'; otherwise 'left = mid + 1'.",
          codeSnippet: `// Find First and Last Position of Element in Sorted Array (LeetCode 34)
public static int FindBound(int[] nums, int target, bool isFirst)
{
    int left = 0, right = nums.Length - 1, bound = -1;
    while (left <= right)
    {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target)
        {
            bound = mid;
            if (isFirst) right = mid - 1; // Keep searching left for first!
            else left = mid + 1;          // Keep searching right for last!
        }
        else if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return bound;
}`,
          keyTakeaways: [
            "Lower bound finds the first valid index; Upper bound finds the first element exceeding target.",
            "Essential for range queries and finding insertion positions in sorted arrays.",
            "In C#, 'Array.BinarySearch' returns the bitwise complement '~index' of the insertion point if the element is absent."
          ],
          proTip: "If 'Array.BinarySearch(arr, key)' returns a negative number 'X', the element should be inserted at index '~X'."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Search in Rotated Sorted Arrays",
          subtitle: "Identifying the Sorted Half in Discontinuous Monotonic Spaces",
          content: "A sorted array rotated at an unknown pivot (e.g. '[4, 5, 6, 7, 0, 1, 2]') is no longer globally sorted, but at least ONE half is always strictly sorted!\n\nCore Invariant Logic:\n1. Compute 'mid'. Check if 'nums[mid] == target'.\n2. Determine which half is normally sorted:\n   - If 'nums[left] <= nums[mid]': The LEFT half is sorted.\n     • If 'target' falls between 'nums[left]' and 'nums[mid]', search left ('right = mid - 1'); otherwise search right ('left = mid + 1').\n   - Else: The RIGHT half is sorted.\n     • If 'target' falls between 'nums[mid]' and 'nums[right]', search right ('left = mid + 1'); otherwise search left ('right = mid - 1').",
          codeSnippet: `// Search in Rotated Sorted Array (LeetCode 33) in O(log n) Time
public static int SearchRotated(int[] nums, int target)
{
    int left = 0, right = nums.Length - 1;
    while (left <= right)
    {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) return mid;

        if (nums[left] <= nums[mid]) // Left half is sorted
        {
            if (target >= nums[left] && target < nums[mid]) right = mid - 1;
            else left = mid + 1;
        }
        else // Right half is sorted
        {
            if (target > nums[mid] && target <= nums[right]) left = mid + 1;
            else right = mid - 1;
        }
    }
    return -1;
}`,
          keyTakeaways: [
            "Even when rotated, at least one half of the array remains monotonically sorted.",
            "Check boundaries against the sorted half to determine which direction to branch.",
            "Preserves O(log N) runtime efficiency."
          ],
          proTip: "If duplicate values are present (LeetCode 81), 'nums[left] == nums[mid] == nums[right]' degrades worst-case time to O(N) due to ambiguous bounds."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Binary Search on the Answer Space",
          subtitle: "Transforming Optimization Problems into Monotonic Feasibility Checks",
          content: "One of the most powerful paradigms in algorithmic interviews is 'Binary Search on the Answer'.\n\nWhen Does It Apply?\n- You are asked to find the 'Minimum Maximum' or 'Maximum Minimum' (e.g. minimum capacity, fastest speed, maximum distance).\n- The problem space has a Monotonic Feasibility Property:\n  • If an answer 'X' is feasible, all values '> X' (or '< X') are also guaranteed to be feasible.\n- Instead of searching an array, we binary search over the range of possible answers '[MinPossible, MaxPossible]'.",
          codeSnippet: `// Capacity To Ship Packages Within D Days (LeetCode 1011)
public static int ShipWithinDays(int[] weights, int days)
{
    int left = weights.Max(); // Minimum capacity must hold the heaviest package
    int right = weights.Sum(); // Maximum capacity ships everything in 1 day
    int ans = right;

    while (left <= right)
    {
        int midCap = left + (right - left) / 2;
        if (CanShip(weights, days, midCap))
        {
            ans = midCap;
            right = midCap - 1; // Try smaller capacity
        }
        else left = midCap + 1; // Must increase capacity
    }
    return ans;
}

private static bool CanShip(int[] weights, int days, int cap)
{
    int daysNeeded = 1, currentLoad = 0;
    foreach (int w in weights)
    {
        if (currentLoad + w > cap) { daysNeeded++; currentLoad = 0; }
        currentLoad += w;
    }
    return daysNeeded <= days;
}`,
          keyTakeaways: [
            "Binary Search on Answer tests values in the output domain rather than input indices.",
            "Relies on a boolean 'Feasible(X)' function that is monotonic (TTTTFFFF or FFFFTTTT).",
            "Transforms complex NP-like combinatorial searches into O(N * log(Range)) linear-logarithmic solutions."
          ],
          proTip: "Whenever you see 'Minimize the maximum' or 'Maximize the minimum' in a problem statement, think Binary Search on Answer immediately."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Finding Peaks & 2D Matrix Binary Search",
          subtitle: "Navigating Gradients and Multi-Dimensional Monotonic Structures",
          content: "1. Find Peak Element (LeetCode 162):\n- An array where adjacent elements are not equal has at least one local peak ('nums[i] > nums[i+1]').\n- If 'nums[mid] < nums[mid + 1]', a peak is guaranteed to exist to the right ('left = mid + 1'); else to the left ('right = mid').\n\n2. Search a 2D Matrix (LeetCode 74 & 240):\n- Flattened Row-Major 2D: Treat the matrix of size M x N as a 1D array of size M*N. Index 'mid' maps to row 'mid / N' and column 'mid % N'.\n- Stepwise Search in Row/Col Sorted Matrix: Start at top-right corner; move Left if value is too large, move Down if value is too small (O(M + N)).",
          codeSnippet: `// Search a 2D Matrix II (LeetCode 240) in O(M + N) Time
public static bool SearchMatrix(int[][] matrix, int target)
{
    int row = 0, col = matrix[0].Length - 1; // Top-Right corner

    while (row < matrix.Length && col >= 0)
    {
        if (matrix[row][col] == target) return true;
        if (matrix[row][col] > target) col--; // Move Left
        else row++; // Move Down
    }
    return false;
}`,
          keyTakeaways: [
            "Local peak finding works in O(log N) time by following the upward slope gradient.",
            "Row-major 2D matrices can be mapped to 1D via 'row = mid / cols' and 'col = mid % cols'.",
            "Top-right corner stepwise search solves 2D search in linear O(M + N) time."
          ],
          proTip: "Starting from top-right or bottom-left gives two opposing directional decisions (one increases, one decreases), enabling stepwise elimination."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Why is 'int mid = left + (right - left) / 2;' preferred over '(left + right) / 2;'?", options: ["It prevents 32-bit signed integer overflow when left and right are large positive integers", "It executes in half the clock cycles", "It works with floating point numbers", "It is required by the C# compiler"], correctAnswer: 0 },
          { id: "q2", question: "What is the time complexity of Binary Search on an array of N sorted elements?", options: ["O(log N)", "O(1)", "O(N)", "O(N log N)"], correctAnswer: 0 },
          { id: "q3", question: "In a Rotated Sorted Array without duplicates, how do you determine which half to discard?", options: ["Check if nums[left] <= nums[mid] to identify the normally sorted half, then check if target lies within that half's bounds", "Discard the right half always", "Generate all permutations", "Use linear search"], correctAnswer: 0 },
          { id: "q4", question: "What fundamental property must the feasibility function satisfy to apply 'Binary Search on the Answer Space'?", options: ["Monotonicity (the feasibility results in a monotonic sequence of True/False values)", "The function must return a prime number", "The array must be 2D", "The values must be negative"], correctAnswer: 0 },
          { id: "q5", question: "In C#, what does 'Array.BinarySearch' return if the target is NOT found in the array?", options: ["A negative number that is the bitwise complement (~index) of the next larger element's index", "Throws an IndexOutOfRangeException", "Returns null", "Returns 0"], correctAnswer: 0 },
          { id: "q6", question: "What is the ceiling division formula of positive integers 'A / B' without using floating point operations?", options: ["(A + B - 1) / B", "(A + B) / B", "A / B + 1", "Math.Floor(A / B)"], correctAnswer: 0 },
          { id: "q7", question: "How many comparisons does Binary Search take in the worst case on a dataset of 1,000,000 sorted records?", options: ["Approximately 20 comparisons", "1,000,000 comparisons", "500,000 comparisons", "100 comparisons"], correctAnswer: 0 },
          { id: "q8", question: "In a 2D matrix where each row is sorted and the first integer of each row is greater than the last of the previous row, how can we index element 'mid' as 2D coordinates?", options: ["row = mid / cols; col = mid % cols;", "row = mid % cols; col = mid / cols;", "row = mid * cols; col = mid + cols;", "row = mid; col = mid;"], correctAnswer: 0 },
          { id: "q9", question: "What is the worst-case time complexity of searching in a rotated sorted array WITH duplicate elements (LeetCode 81)?", options: ["O(N)", "O(log N)", "O(1)", "O(N^2)"], correctAnswer: 0 },
          { id: "q10", question: "What technique allows finding a local peak element in an unsorted array in O(log N) time?", options: ["Binary Search following the direction of the strictly increasing neighbor slope", "Bubble Sort", "Prefix Sums", "Bitwise XOR"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. Sorting Algorithms, QuickSelect & Divide and Conquer",
      detail: "Master fundamental and advanced sorting paradigms: Merge Sort (Stable $O(n \\log n)$ & recursive tree analysis), Quick Sort (Lomuto vs Hoare partitioning & randomized pivot selection), In-place vs Out-of-place memory trade-offs, Stability in sorting, QuickSelect for finding the $k$-th smallest/largest element in average $O(n)$ time, and the Master Theorem for divide-and-conquer recurrences.",
      tags: ["Merge Sort", "Quick Sort", "QuickSelect", "Partitioning", "Divide and Conquer", "Master Theorem", "Stability"],
      key: ["Merge Sort Stability", "QuickSort Partitioning", "QuickSelect O(N) Order Statistics", "Master Theorem Recurrence"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Distributed Log Sorting & Top-K Leaderboards",
          "Building an e-commerce high-frequency bidding engine: Finding the top 10 highest winning bids among 50,000,000 bids submitted per second. Full sorting ($O(N \\log N)$) consumes excessive CPU time and memory. Using 'QuickSelect' partitions the dataset around the $k$-th pivot in average $O(N)$ linear time without paying for sorting the entire collection.",
          "Analogy: Merge Sort is like two librarians who each sort their own small stack of 10 books, and then merge the two sorted stacks together into one big sorted shelf by comparing only the top books of each stack. Quick Sort is like choosing a benchmark student in a classroom (Pivot) and having all shorter students stand to their left and all taller students stand to their right.",
          "// 1. QuickSelect for K-th Largest Element (LeetCode 215) in Average O(n) Time\npublic static int FindKthLargest(int[] nums, int k)\n{\n    int targetIndex = nums.Length - k; // Convert k-th largest to 0-based index\n    int left = 0, right = nums.Length - 1;\n    var rand = new Random();\n\n    while (left <= right)\n    {\n        int pivotIndex = left + rand.Next(right - left + 1);\n        int newPivot = Partition(nums, left, right, pivotIndex);\n\n        if (newPivot == targetIndex) return nums[newPivot];\n        if (newPivot < targetIndex) left = newPivot + 1;\n        else right = newPivot - 1;\n    }\n    return -1;\n}\n\nprivate static int Partition(int[] nums, int left, int right, int pivotIndex)\n{\n    int pivotValue = nums[pivotIndex];\n    // Move pivot to end\n    (nums[pivotIndex], nums[right]) = (nums[right], nums[pivotIndex]);\n    int storeIndex = left;\n\n    for (int i = left; i < right; i++)\n    {\n        if (nums[i] < pivotValue)\n        {\n            (nums[storeIndex], nums[i]) = (nums[i], nums[storeIndex]);\n            storeIndex++;\n        }\n    }\n    (nums[right], nums[storeIndex]) = (nums[storeIndex], nums[right]);\n    return storeIndex;\n}",
          "Pro tip: Always use a Randomized Pivot in QuickSort and QuickSelect. This prevents adversarial sorted inputs from triggering worst-case $O(n^2)$ performance and guarantees average $O(n \\log n)$ and $O(n)$ runtimes."),
        DC("C# Array.Sort Internals (IntroSort: QuickSort, HeapSort, InsertionSort) — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/api/system.array.sort", "Microsoft"),
        YT("Sorting Algorithms Visualized — NeetCode", "https://www.youtube.com/watch?v=sYVgB_RbEFc", "NeetCode"),
        RD("QuickSelect Algorithm Analysis — GeeksforGeeks", "https://www.geeksforgeeks.org/quickselect-algorithm/", "GeeksforGeeks")
      ],
      prac: [
        EX("Sort an Array (LeetCode 912)", "https://leetcode.com/problems/sort-an-array/", "LeetCode", "Merge Sort / Quick Sort"),
        CH("Kth Largest Element in an Array (LeetCode 215)", "https://leetcode.com/problems/kth-largest-element-in-an-array/", "LeetCode", "QuickSelect")
      ],
      cert: [
        CP("NeetCode 150 — Sorting & Selection", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Merge Sort & Divide-and-Conquer Analysis",
          subtitle: "Guaranteed O(N log N) Stability and Memory Trade-Offs",
          content: "Merge Sort is a classic divide-and-conquer algorithm that recursively splits an array into halves, sorts each half, and merges the two sorted sub-arrays.\n\nRecurrence Relation:\n- $T(N) = 2T(N/2) + O(N)$.\n- By the Master Theorem, the solution is strictly $\\Theta(N \\log N)$ across Best, Average, and Worst cases.\n\nStability & Memory:\n- Stable: Equal elements retain their original relative order.\n- Space Complexity: $O(N)$ auxiliary memory required for temporary merge buffers.",
          codeSnippet: `// Merge Sort Implementation in C#
public static void MergeSort(int[] arr, int left, int right, int[] temp)
{
    if (left >= right) return;
    int mid = left + (right - left) / 2;

    MergeSort(arr, left, mid, temp);
    MergeSort(arr, mid + 1, right, temp);
    Merge(arr, left, mid, right, temp);
}

private static void Merge(int[] arr, int left, int mid, int right, int[] temp)
{
    int i = left, j = mid + 1, k = left;
    while (i <= mid && j <= right)
        temp[k++] = (arr[i] <= arr[j]) ? arr[i++] : arr[j++];

    while (i <= mid) temp[k++] = arr[i++];
    while (j <= right) temp[k++] = arr[j++];

    for (int p = left; p <= right; p++) arr[p] = temp[p];
}`,
          keyTakeaways: [
            "Merge sort guarantees O(N log N) time complexity in all scenarios.",
            "Preserves stability (crucial for multi-column sorting in databases).",
            "Requires O(N) extra space for merging."
          ],
          proTip: "Allocate the temporary buffer array ONCE before initiating recursion and pass it down to avoid allocating thousands of temporary arrays."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: QuickSort & In-Place Partitioning",
          subtitle: "Lomuto vs Hoare Partitioning Schemes and Cache Locality",
          content: "QuickSort sorts in-place with $O(\\log N)$ stack space by partitioning around a chosen pivot.\n\nPartitioning Schemes:\n1. Lomuto Partition: Uses one scanner pointer and one store pointer. Simpler to write, does more swaps.\n2. Hoare Partition: Uses two pointers converging from both ends. Does 3x fewer swaps on average.\n\nWorst-Case Mitigation:\n- Picking the first or last element as pivot on already sorted data degrades QuickSort to $O(N^2)$!\n- Solution: Randomized Pivot Selection or Median-of-Three guarantees average $O(N \\log N)$ runtime.",
          codeSnippet: `// Hoare Partition Scheme for QuickSort
public static int HoarePartition(int[] arr, int low, int high)
{
    int pivot = arr[low + (high - low) / 2];
    int i = low - 1, j = high + 1;

    while (true)
    {
        do { i++; } while (arr[i] < pivot);
        do { j--; } while (arr[j] > pivot);

        if (i >= j) return j;
        (arr[i], arr[j]) = (arr[j], arr[i]);
    }
}`,
          keyTakeaways: [
            "QuickSort operates in-place with excellent CPU cache locality.",
            "Average time complexity is O(N log N); Worst case is O(N^2) without randomization.",
            "Hoare's two-pointer partition performs fewer memory swaps than Lomuto's."
          ],
          proTip: ".NET's 'Array.Sort' uses IntroSort: It starts with QuickSort, switches to HeapSort if recursion depth exceeds $2 \\log N$ (preventing $O(N^2)$), and uses InsertionSort for small arrays (< 16 elements)."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: QuickSelect for Order Statistics in O(N)",
          subtitle: "Finding the K-th Smallest or Largest Element in Linear Time",
          content: "QuickSelect (Hoare's Selection Algorithm) finds the $k$-th smallest/largest element without sorting the entire array.\n\nWhy QuickSelect is O(N) Linear Time:\n- In QuickSort, we recursively sort BOTH halves: $N + N/2 + N/4 + ... = O(N \\log N)$.\n- In QuickSelect, after partitioning, the pivot is placed in its final sorted position. We only recurse into the SINGLE half containing our target index!\n- Geometric Series Work: $N + N/2 + N/4 + N/8 + ... = 2N = O(N)$ average time!",
          codeSnippet: `// QuickSelect Average Time Complexity Proof:
// Pass 1: Scan N elements -> Work = N
// Pass 2: Scan N/2 elements -> Work = N/2
// Pass 3: Scan N/4 elements -> Work = N/4
// Total Sum = N * (1 + 1/2 + 1/4 + 1/8 + ...) = N * 2 = O(N) Linear!`,
          keyTakeaways: [
            "QuickSelect finds the k-th order statistic in average O(N) time.",
            "Only recurses into the partition containing the target index.",
            "Consumes O(1) auxiliary space when implemented iteratively."
          ],
          proTip: "QuickSelect is significantly faster than using a Min-Heap ($O(N \\log K)$) when all elements are already loaded in memory."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The Master Theorem for Recurrences",
          subtitle: "Calculating Big-O for Divide-and-Conquer Algorithms Instantly",
          content: "The Master Theorem provides a cookbook solution for divide-and-conquer recurrences of the form:\n$T(N) = a T(N/b) + f(N)$, where $a \\ge 1, b > 1$.\n\nCompare $f(N) = O(N^k)$ against the Critical Exponent $c = \\log_b(a)$:\n1. Case 1: If $c > k$, $T(N) = \\Theta(N^{\\log_b(a)})$ (Dominated by leaves, e.g. Strassen's matrix mult).\n2. Case 2: If $c == k$, $T(N) = \\Theta(N^k \\log N)$ (Work balanced across levels, e.g. Merge Sort: $a=2, b=2, k=0 \\implies O(N \\log N)$).\n3. Case 3: If $c < k$, $T(N) = \\Theta(f(N))$ (Dominated by root work).",
          codeSnippet: `// Master Theorem Cheat Sheet:
// Merge Sort:      T(N) = 2T(N/2) + O(N)     -> O(N log N)
// Binary Search:   T(N) = 1T(N/2) + O(1)     -> O(log N)
// Tree Traversal:  T(N) = 2T(N/2) + O(1)     -> O(N)
// Karatsuba Mult:  T(N) = 3T(N/2) + O(N)     -> O(N^1.585)`,
          keyTakeaways: [
            "Master Theorem solves divide-and-conquer recurrence equations systematically.",
            "Evaluates whether cost is dominated by the recursive subproblems or the division/combination step.",
            "A cornerstone concept for senior software engineering interviews."
          ],
          proTip: "Master Theorem cannot be applied if $a$ is not a constant (e.g. $T(N) = 2^N T(N/2)$) or if $f(N)$ is not polynomial."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Non-Comparison Sorting (Counting, Radix & Bucket Sort)",
          subtitle: "Breaking the O(N log N) Lower Bound for Restricted Domains",
          content: "Comparison-based sorting algorithms have a mathematically proven lower bound of $\\Omega(N \\log N)$. Non-comparison sorts break this limit!\n\n1. Counting Sort ($O(N + K)$):\n- Counts occurrences of each integer key in an array of size K.\n- Fast and stable when range $K \\le O(N)$.\n\n2. Radix Sort ($O(D \\times (N + B))$):\n- Sorts integers digit by digit from least significant digit (LSD) to most significant digit (MSD) using a stable sub-sort (Counting Sort).\n\n3. Bucket Sort ($O(N + K)$ average):\n- Distributes floating-point numbers into uniformly distributed buckets and sorts individual buckets.",
          codeSnippet: `// Counting Sort in O(N + K) Time and Space
public static void CountingSort(int[] arr, int min, int max)
{
    int range = max - min + 1;
    int[] count = new int[range];
    foreach (int x in arr) count[x - min]++;

    int index = 0;
    for (int i = 0; i < range; i++)
    {
        while (count[i]-- > 0)
            arr[index++] = i + min;
    }
}`,
          keyTakeaways: [
            "Comparison sorts cannot run faster than O(N log N) in the worst case.",
            "Counting, Radix, and Bucket sorts achieve O(N) linear time for bounded integer/string domains.",
            "Radix sort is widely used in GPU acceleration and database columnar storage."
          ],
          proTip: "Sort an array of 0s, 1s, and 2s (Dutch National Flag problem - LeetCode 75) in a single pass using 3-way partitioning in O(N) time and O(1) space."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the average time complexity of QuickSelect for finding the k-th smallest element in an unsorted array?", options: ["O(N)", "O(N log N)", "O(N^2)", "O(log N)"], correctAnswer: 0 },
          { id: "q2", question: "What is a 'Stable' sorting algorithm?", options: ["An algorithm that preserves the original relative order of elements with equal keys", "An algorithm that never crashes", "An algorithm that uses no extra memory", "An algorithm that runs on multiple threads"], correctAnswer: 0 },
          { id: "q3", question: "What is the worst-case time complexity of Merge Sort?", options: ["O(N log N)", "O(N^2)", "O(N)", "O(2^N)"], correctAnswer: 0 },
          { id: "q4", question: "Why does QuickSort degrade to O(N^2) on already sorted arrays when using naive first-element pivot selection?", options: ["Each partition produces completely unbalanced subproblems of sizes 0 and N - 1", "The memory runs out", "Array becomes corrupted", "Integer overflow occurs"], correctAnswer: 0 },
          { id: "q5", question: "What hybrid sorting algorithm is implemented by C# .NET 'Array.Sort' under the hood?", options: ["IntroSort (QuickSort + HeapSort + InsertionSort)", "Pure Bubble Sort", "Radix Sort", "Selection Sort"], correctAnswer: 0 },
          { id: "q6", question: "What is the theoretical minimum worst-case time complexity for any comparison-based sorting algorithm?", options: ["Ω(N log N)", "Ω(N)", "Ω(log N)", "Ω(1)"], correctAnswer: 0 },
          { id: "q7", question: "What is the auxiliary space complexity of Merge Sort on an array of size N?", options: ["O(N)", "O(1)", "O(log N)", "O(N^2)"], correctAnswer: 0 },
          { id: "q8", question: "According to the Master Theorem, what is the time complexity of T(N) = 2T(N/2) + O(N)?", options: ["O(N log N)", "O(N)", "O(N^2)", "O(log N)"], correctAnswer: 0 },
          { id: "q9", question: "How does Randomized Pivot selection protect QuickSort and QuickSelect?", options: ["It makes the worst-case O(N^2) input configurations statistically improbable regardless of input ordering", "It encrypts the array", "It reduces memory by 50%", "It removes duplicate elements"], correctAnswer: 0 },
          { id: "q10", question: "Which sorting algorithm is ideal for sorting 10 million integers in the range [0, 100] in linear O(N) time?", options: ["Counting Sort", "QuickSort", "Merge Sort", "HeapSort"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "4. Greedy Algorithms & Interval Scheduling",
      detail: "Master locally optimal decision strategies: The Greedy Choice Property & Optimal Substructure proof, Interval Scheduling & Overlap processing (Merge Intervals, Insert Interval, Non-overlapping Intervals, Meeting Rooms II with min-heaps), Jump Game reachability, Gas Station Circuit, and Huffman Coding principles.",
      tags: ["Greedy", "Intervals", "Merge Intervals", "Meeting Rooms", "Jump Game", "Gas Station", "Optimal Substructure"],
      key: ["Greedy Choice Property", "Interval Sorting by Start/End", "Meeting Rooms Sweep Line", "Jump Game Invariant"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Cloud Compute Task Schedulers & Conference Room Booking Engines",
          "Building an automated conference room booking engine: Hundreds of employee meeting reservations with overlapping start and end times are submitted daily. The scheduler must compute the minimum number of conference rooms required to host all meetings without conflicts. Sorting meeting start and end timestamps and applying a Greedy Sweep Line (or Min-Heap) solves the problem in $O(N \\log N)$ time.",
          "Analogy: A Greedy algorithm is like a hiker choosing the steepest uphill path at every single fork in the trail in order to climb a mountain. For certain terrains (Matroids, Interval Scheduling), this local choice guarantees reaching the absolute highest global peak without ever needing to backtrack.",
          "// 1. Merge Intervals (LeetCode 56) in O(n log n) Time\npublic static int[][] Merge(int[][] intervals)\n{\n    if (intervals.Length <= 1) return intervals;\n    // Sort intervals by start time\n    Array.Sort(intervals, (a, b) => a[0].CompareTo(b[0]));\n\n    var merged = new List<int[]> { intervals[0] };\n\n    for (int i = 1; i < intervals.Length; i++)\n    {\n        var current = intervals[i];\n        var lastMerged = merged[^1];\n\n        if (current[0] <= lastMerged[1])\n        {\n            // Overlapping intervals: Merge by expanding the end boundary\n            lastMerged[1] = Math.Max(lastMerged[1], current[1]);\n        }\n        else\n        {\n            merged.Add(current);\n        }\n    }\n    return [..merged];\n}\n\n// 2. Jump Game (LeetCode 55) in O(n) Time and O(1) Space\npublic static bool CanJump(int[] nums)\n{\n    int maxReach = 0;\n    for (int i = 0; i < nums.Length; i++)\n    {\n        if (i > maxReach) return false; // Cannot reach index i!\n        maxReach = Math.Max(maxReach, i + nums[i]);\n        if (maxReach >= nums.Length - 1) return true;\n    }\n    return true;\n}",
          "Pro tip: For interval problems, sorting is almost always step 1. If you need to detect overlaps or merge, sort by 'start time'. If you need to select the maximum number of non-overlapping intervals, sort by 'end time'."),
        DC("Greedy Algorithms Overview — GeeksforGeeks", "https://www.geeksforgeeks.org/greedy-algorithms/", "GeeksforGeeks"),
        YT("Interval Problems Visualized — NeetCode", "https://www.youtube.com/watch?v=44H3cEC2fFM", "NeetCode"),
        RD("Meeting Rooms II Algorithm — LeetCode Explore", "https://leetcode.com/problems/meeting-rooms-ii/", "LeetCode")
      ],
      prac: [
        EX("Merge Intervals (LeetCode 56)", "https://leetcode.com/problems/merge-intervals/", "LeetCode", "Interval Sorting"),
        CH("Meeting Rooms II & Non-overlapping Intervals (LeetCode 253 & 435)", "https://leetcode.com/problems/non-overlapping-intervals/", "LeetCode", "Greedy Intervals")
      ],
      cert: [
        CP("NeetCode 150 — Greedy & Intervals Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Greedy Philosophy & Proof of Correctness",
          subtitle: "When Making Locally Optimal Choices Yields Globally Optimal Solutions",
          content: "A Greedy Algorithm constructs a solution piece by piece, always choosing the next piece that offers the most immediate benefit (locally optimal choice), without reconsidering previous decisions.\n\nTwo Necessary Conditions for Greedy Optimality:\n1. Greedy Choice Property: A globally optimal solution can be arrived at by making locally optimal (greedy) choices.\n2. Optimal Substructure: An optimal solution to the problem contains optimal solutions to its subproblems.\n\nProof by Induction / Exchange Argument:\n- Assume an optimal solution OPT exists that differs from greedy solution G.\n- Show that swapping an element from OPT with G's choice produces a solution at least as good as OPT without violating constraints.",
          codeSnippet: `// Jump Game II (LeetCode 45) Minimum jumps to reach end in O(N) Time
public static int Jump(int[] nums)
{
    int jumps = 0, currentEnd = 0, farthest = 0;

    for (int i = 0; i < nums.Length - 1; i++)
    {
        farthest = Math.Max(farthest, i + nums[i]);
        if (i == currentEnd) // Must make another jump to advance window
        {
            jumps++;
            currentEnd = farthest;
            if (currentEnd >= nums.Length - 1) break;
        }
    }
    return jumps;
}`,
          keyTakeaways: [
            "Greedy algorithms never backtrack or reconsider previous choices.",
            "Requires proving both Greedy Choice Property and Optimal Substructure.",
            "Significantly faster than Dynamic Programming when greedy optimality holds."
          ],
          proTip: "If making a greedy choice can lead to a dead end or requires exploring multiple future paths, the problem requires Dynamic Programming or Backtracking."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Interval Merging & Insertion",
          subtitle: "Managing Overlapping Intervals on a 1D Number Line",
          content: "Interval problems involve ranges '[start, end]' on a timeline.\n\n1. Merging Intervals:\n- Sort intervals by 'start' time.\n- Iterate through: If 'next.start <= current.end', overlap detected -> 'current.end = Math.Max(current.end, next.end)'. Otherwise, append current interval and advance.\n\n2. Insert Interval (LeetCode 57):\n- Given a list of non-overlapping sorted intervals, insert a 'newInterval':\n  • Add all intervals ending before 'newInterval.start'.\n  • Merge all overlapping intervals with 'newInterval'.\n  • Add all remaining intervals starting after 'newInterval.end'.",
          codeSnippet: `// Insert Interval in O(N) Time
public static int[][] Insert(int[][] intervals, int[] newInterval)
{
    var result = new List<int[]>();
    int i = 0, n = intervals.Length;

    // 1. Add all intervals before newInterval
    while (i < n && intervals[i][1] < newInterval[0])
        result.Add(intervals[i++]);

    // 2. Merge overlapping intervals
    while (i < n && intervals[i][0] <= newInterval[1])
    {
        newInterval[0] = Math.Min(newInterval[0], intervals[i][0]);
        newInterval[1] = Math.Max(newInterval[1], intervals[i][1]);
        i++;
    }
    result.Add(newInterval);

    // 3. Add remaining intervals
    while (i < n) result.Add(intervals[i++]);
    return [..result];
}`,
          keyTakeaways: [
            "Sorting by start time groups overlapping intervals into consecutive positions.",
            "Two intervals overlap if and only if 'A.start <= B.end' and 'B.start <= A.end'.",
            "Insert interval executes in single O(N) pass when inputs are already sorted."
          ],
          proTip: "In C#, using 'List<int[]>' and converting to array at the end with '[..result]' or 'result.ToArray()' is fast and clean."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Meeting Rooms II & The Chronological Sweep Line",
          subtitle: "Calculating Peak Concurrent Overlaps with Priority Queues and Sorting",
          content: "Meeting Rooms II (LeetCode 253) asks for the minimum number of rooms needed to host all meetings.\n\nTwo Standard Approaches:\n1. Min-Heap (Priority Queue):\n   - Sort meetings by start time.\n   - Maintain a Min-Heap of room END times. If the earliest meeting in the heap ends before the current meeting starts, reuse that room ('heap.Dequeue()'). Otherwise, allocate a new room.\n2. Chronological Sweep Line:\n   - Separate start times and end times into two sorted arrays.\n   - Two pointers sweep through time: when a start time occurs, room count++; when an end time occurs, room count--.",
          codeSnippet: `// Meeting Rooms II via Chronological Sweep Line in O(N log N) Time
public static int MinMeetingRooms(int[][] intervals)
{
    int n = intervals.Length;
    int[] starts = new int[n];
    int[] ends = new int[n];
    for (int i = 0; i < n; i++) { starts[i] = intervals[i][0]; ends[i] = intervals[i][1]; }

    Array.Sort(starts);
    Array.Sort(ends);

    int rooms = 0, endPtr = 0;
    for (int i = 0; i < n; i++)
    {
        if (starts[i] < ends[endPtr]) rooms++; // Overlap: new room needed!
        else endPtr++; // Room freed up!
    }
    return rooms;
}`,
          keyTakeaways: [
            "Peak concurrent meeting overlaps equal the minimum room capacity required.",
            "Sweep Line treats starts as '+1' events and ends as '-1' events on a timeline.",
            "Min-Heap tracks room availability dynamically in O(N log N) time."
          ],
          proTip: "The Sweep Line approach avoids allocating a PriorityQueue data structure, reducing memory overhead."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Non-Overlapping Intervals & Interval Scheduling",
          subtitle: "Greedy Maximization by Sorting by Earliest End Time",
          content: "Interval Scheduling Maximization: Find the maximum number of mutually compatible intervals.\n\nWhy Sort by END Time?\n- To leave as much remaining time as possible for subsequent intervals, we must greedily pick the interval that FINISHES EARLIEST.\n- Sorting by start time fails (e.g. an interval starting at 0 and ending at 100 blocks all smaller intervals).\n- Sorting by end time guarantees optimal non-overlapping interval selection.",
          codeSnippet: `// Non-overlapping Intervals (LeetCode 435): Min intervals to remove in O(N log N)
public static int EraseOverlapIntervals(int[][] intervals)
{
    if (intervals.Length == 0) return 0;
    // Greedily sort by END TIME!
    Array.Sort(intervals, (a, b) => a[1].CompareTo(b[1]));

    int removals = 0;
    int prevEnd = intervals[0][1];

    for (int i = 1; i < intervals.Length; i++)
    {
        if (intervals[i][0] < prevEnd)
        {
            removals++; // Overlap detected: remove current interval
        }
        else
        {
            prevEnd = intervals[i][1]; // Accept interval and update end
        }
    }
    return removals;
}`,
          keyTakeaways: [
            "Maximizing compatible intervals requires greedily choosing intervals that end earliest.",
            "Minimizing interval removals is mathematically equivalent to maximizing non-overlapping intervals.",
            "Sorting by end time is the cornerstone of classical Interval Scheduling."
          ],
          proTip: "If you need to keep maximum intervals, sort by END time. If you need to merge overlapping intervals, sort by START time."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Gas Station Circuit & Circular Invariants",
          subtitle: "Proving Circular Feasibility in a Single O(N) Linear Pass",
          content: "Gas Station Problem (LeetCode 134):\n- Given gas amounts and travel costs at N circular stations, find the starting station index to complete a full clockwise circuit.\n\nKey Mathematical Proof:\n1. Global Feasibility: If 'TotalGas < TotalCost', completing a circuit is mathematically impossible -> return -1.\n2. Local Feasibility: If starting at station A cannot reach station B, NO station between A and B can reach B either! We can safely skip the candidate start index directly to 'B + 1'!",
          codeSnippet: `// Gas Station (LeetCode 134) in O(N) Time and O(1) Space
public static int CanCompleteCircuit(int[] gas, int[] cost)
{
    int totalTank = 0, currentTank = 0, startStation = 0;

    for (int i = 0; i < gas.Length; i++)
    {
        int net = gas[i] - cost[i];
        totalTank += net;
        currentTank += net;

        // If running out of fuel, cannot start from anywhere in [startStation, i]
        if (currentTank < 0)
        {
            startStation = i + 1; // Reset candidate start
            currentTank = 0;
        }
    }
    return totalTank >= 0 ? startStation : -1;
}`,
          keyTakeaways: [
            "Total fuel deficit guarantees impossibility if negative.",
            "Greedy resetting of starting candidate skips invalid subsegments in O(N) time.",
            "Requires no circular array repetition or secondary passes."
          ],
          proTip: "Greedy invariants frequently transform circular array problems into simple single-pass linear scans."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What two properties must a problem exhibit for a Greedy Algorithm to guarantee an optimal solution?", options: ["Greedy Choice Property and Optimal Substructure", "Sorting and Recursion", "Binary Tree structure and Hash Maps", "Threads and Locks"], correctAnswer: 0 },
          { id: "q2", question: "When solving the 'Merge Intervals' problem, what is the initial sorting order required?", options: ["Sort intervals in ascending order by their START time", "Sort intervals by length", "Sort intervals in descending order by END time", "No sorting is needed"], correctAnswer: 0 },
          { id: "q3", question: "When maximizing the number of non-overlapping intervals, why do we sort by END time instead of start time?", options: ["Choosing the earliest ending interval leaves the maximum remaining timeline available for subsequent intervals", "Because C# sorts by end time by default", "It uses less memory", "To prevent negative numbers"], correctAnswer: 0 },
          { id: "q4", question: "What is the time complexity of merging N intervals after sorting?", options: ["O(N log N) due to sorting, followed by O(N) linear merging", "O(N^2)", "O(1)", "O(2^N)"], correctAnswer: 0 },
          { id: "q5", question: "In the Meeting Rooms II problem, what does the peak number of overlapping intervals represent?", options: ["The minimum number of conference rooms required", "The longest meeting duration", "The total meeting hours", "The number of attendees"], correctAnswer: 0 },
          { id: "q6", question: "In the Gas Station problem (LeetCode 134), what condition guarantees that NO valid starting station exists?", options: ["Total gas available across all stations is strictly less than total travel cost ('totalGas < totalCost')", "The first station has 0 gas", "There are more than 10 stations", "The array is not sorted"], correctAnswer: 0 },
          { id: "q7", question: "In Jump Game (LeetCode 55), how do we determine if the destination is unreachable?", options: ["If current index 'i' exceeds 'maxReach' at any point during iteration", "If there are zeros in the array", "If array length is odd", "If first element is 1"], correctAnswer: 0 },
          { id: "q8", question: "How can two intervals [A, B] and [C, D] be tested for overlap in O(1) time?", options: ["A <= D && C <= B", "A == C", "B == D", "A + B == C + D"], correctAnswer: 0 },
          { id: "q9", question: "What is the space complexity of the Greedy Jump Game algorithm?", options: ["O(1)", "O(N)", "O(log N)", "O(N^2)"], correctAnswer: 0 },
          { id: "q10", question: "What classic compression algorithm uses a greedy approach with a Min-Heap to build optimal prefix codes?", options: ["Huffman Coding", "LZW Compression", "SHA-256", "Base64"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
