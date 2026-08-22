import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP } from "./dsaHelpers";

export const DSA_PHASE_4: Phase = {
  label: "Phase 4 — Advanced Algorithms, Dynamic Programming & System DSA",
  subs: [
    {
      title: "1. Backtracking, Pruning & State Space Search",
      detail: "Master exhaustive combinatorial state-space exploration: The Choose -> Explore -> Unchoose (Backtrack) recursive pattern, Subsets ($2^N$), Permutations ($N!$), Combinations ($nCr$), Combination Sum with duplicate handling, N-Queens constraint satisfaction, Sudoku Solver, and aggressive branch-and-bound pruning.",
      tags: ["Backtracking", "Recursion", "Combinations", "Permutations", "N-Queens", "Sudoku Solver", "Pruning"],
      key: ["Choose-Explore-Unchoose Invariant", "Subsets vs Permutations Decision Tree", "Duplicate Pruning with Sorting", "Constraint Satisfaction (N-Queens)"],
      diff: "med",
      level: "Advanced",
      res: [
        AI("Real-World: Automated Circuit Layout Routing & Flight Crew Scheduling",
          "Building an airline flight crew assignment engine: Assigning 5,000 pilots and attendants to 20,000 flight legs subject to union regulations, rest time mandates, and aircraft certifications. When a partial schedule violates a constraint, a Backtracking solver immediately prunes that entire subtree of thousands of downstream invalid assignments, saving days of computational brute-force.",
          "Analogy: Backtracking is like exploring a complex maze. When you reach a fork in the path, you drop a colored pebble (Choose) and walk down the left tunnel (Explore). If you hit a brick wall, you walk back to the fork, pick up your pebble (Unchoose / Backtrack), and try the right tunnel instead.",
          "// 1. Combination Sum (LeetCode 39) with Unlimited Reuse\npublic static IList<IList<int>> CombinationSum(int[] candidates, int target)\n{\n    var result = new List<IList<int>>();\n    Array.Sort(candidates); // Enables early break pruning\n    Backtrack(candidates, target, 0, [], result);\n    return result;\n}\n\nprivate static void Backtrack(int[] candidates, int remain, int start, List<int> current, IList<IList<int>> result)\n{\n    if (remain == 0) { result.Add(new List<int>(current)); return; }\n\n    for (int i = start; i < candidates.Length; i++)\n    {\n        if (candidates[i] > remain) break; // Prune: Numbers are sorted, so all subsequent are too large!\n\n        current.Add(candidates[i]); // 1. Choose\n        Backtrack(candidates, remain - candidates[i], i, current, result); // 2. Explore (pass 'i' to reuse candidate)\n        current.RemoveAt(current.Count - 1); // 3. Unchoose (Backtrack!)\n    }\n}\n\n// 2. N-Queens (LeetCode 51) using Bitwise Column and Diagonal State Sets\npublic static IList<IList<string>> SolveNQueens(int n)\n{\n    var result = new List<IList<string>>();\n    var cols = new HashSet<int>();\n    var diag1 = new HashSet<int>(); // r - c\n    var diag2 = new HashSet<int>(); // r + c\n    var board = new char[n][];\n    for (int i = 0; i < n; i++) { board[i] = new char[n]; Array.Fill(board[i], '.'); }\n\n    DfsQueens(0, n, board, cols, diag1, diag2, result);\n    return result;\n}\n\nprivate static void DfsQueens(int r, int n, char[][] board, HashSet<int> cols, HashSet<int> d1, HashSet<int> d2, IList<IList<string>> res)\n{\n    if (r == n) { res.Add(board.Select(row => new string(row)).ToList()); return; }\n\n    for (int c = 0; c < n; c++)\n    {\n        if (cols.Contains(c) || d1.Contains(r - c) || d2.Contains(r + c)) continue; // Prune conflict!\n\n        board[r][c] = 'Q'; cols.Add(c); d1.Add(r - c); d2.Add(r + c); // Choose\n        DfsQueens(r + 1, n, board, cols, d1, d2, res); // Explore\n        board[r][c] = '.'; cols.Remove(c); d1.Remove(r - c); d2.Remove(r + c); // Unchoose\n    }\n}",
          "Pro tip: In C#, when adding a successful combination to your results list, ALWAYS create a copy ('result.Add(new List<int>(current))' or 'result.Add([..current])'). If you add 'current' directly, subsequent backtrack mutations will alter your saved results!"),
        DC("Backtracking Algorithms — GeeksforGeeks", "https://www.geeksforgeeks.org/backtracking-algorithms/", "GeeksforGeeks"),
        YT("Backtracking Masterclass & Decision Trees — NeetCode", "https://www.youtube.com/watch?v=REOH22Xwdkk", "NeetCode"),
        RD("N-Queens Constraint Satisfaction — Wikipedia", "https://en.wikipedia.org/wiki/Eight_queens_puzzle", "Wikipedia")
      ],
      prac: [
        EX("Subsets & Permutations (LeetCode 78 & 46)", "https://leetcode.com/problems/subsets/", "LeetCode", "Combinatorial Backtracking"),
        CH("N-Queens & Sudoku Solver (LeetCode 51 & 37)", "https://leetcode.com/problems/n-queens/", "LeetCode", "Hard Constraint Backtracking")
      ],
      cert: [
        CP("NeetCode 150 — Backtracking Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Anatomy of Backtracking",
          subtitle: "The Universal Choose-Explore-Unchoose Pattern",
          content: "Backtracking is an algorithmic technique for solving problems recursively by trying to build a solution incrementally, one piece at a time, removing those solutions that fail to satisfy constraints at any point in time.\n\nThe Canonical 3-Step Lifecycle:\n1. Choose: Make a candidate move (add element to path, place queen, set grid cell).\n2. Explore: Recurse deeper into the decision tree with updated state.\n3. Unchoose (Backtrack): Undo the candidate move (remove from path, remove queen, reset cell) to restore the state for the next sibling branch.",
          codeSnippet: `// Universal Backtracking Skeleton Template in C#
void Backtrack(State currentState, int stepIndex)
{
    if (IsBaseCaseReached(currentState))
    {
        SaveSolution(currentState);
        return;
    }

    foreach (var candidate in GetValidCandidates(currentState, stepIndex))
    {
        ApplyChoice(currentState, candidate);    // 1. CHOOSE
        Backtrack(currentState, stepIndex + 1);  // 2. EXPLORE
        RevertChoice(currentState, candidate);   // 3. UNCHOOSE (BACKTRACK)
    }
}`,
          keyTakeaways: [
            "Backtracking systematically searches state spaces by exploring branches and undoing dead-ends.",
            "Always undo state changes in the reverse order of application.",
            "Ensure base cases create deep copies of candidate collections before saving."
          ],
          proTip: "Use 'List<T>' with 'current.Add(x)' and 'current.RemoveAt(current.Count - 1)' for O(1) state management."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Subsets ($2^N$) vs Permutations ($N!$)",
          subtitle: "Understanding Decision Tree Branching Topologies",
          content: "Understanding the decision tree difference:\n\n1. Subsets (Power Set $2^N$):\n- At each index 'i', you make a binary decision: Include 'nums[i]' or Exclude 'nums[i]'.\n- Order does NOT matter ('{1, 2}' is the same as '{2, 1}'). Advance candidate index forward ('i + 1').\n\n2. Permutations ($N!$):\n- Order DOES matter ('[1, 2]' is distinct from '[2, 1]').\n- At each step, you can pick any unused element from anywhere in the array. Track used elements with a boolean array.",
          codeSnippet: `// Permutations (LeetCode 46) in O(N! * N) Time
public static IList<IList<int>> Permute(int[] nums)
{
    var result = new List<IList<int>>();
    var used = new bool[nums.Length];
    BacktrackPermute(nums, [], used, result);
    return result;
}

private static void BacktrackPermute(int[] nums, List<int> current, bool[] used, IList<IList<int>> result)
{
    if (current.Count == nums.Length) { result.Add(new List<int>(current)); return; }

    for (int i = 0; i < nums.Length; i++)
    {
        if (used[i]) continue; // Skip already picked elements
        used[i] = true;
        current.Add(nums[i]);
        BacktrackPermute(nums, current, used, result);
        current.RemoveAt(current.Count - 1);
        used[i] = false;
    }
}`,
          keyTakeaways: [
            "Subsets have 2^N possible states; Permutations have N! possible states.",
            "Subsets advance candidate indices forward (start = i + 1) to eliminate permutations.",
            "Permutations scan all indices 0 to N-1 using a 'used[]' boolean mask."
          ],
          proTip: "Generate Subsets iteratively in binary order from 0 to $2^N - 1$ using bitmask integer counters."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Duplicate Pruning in Combinations & Subsets",
          subtitle: "Sorting Upfront to Skip Duplicate Sibling Branches in O(1)",
          content: "When the input array contains duplicate elements (e.g. '[1, 2, 2]'), naive backtracking generates duplicate subsets (Subsets II - LeetCode 90) or duplicate permutations (Permutations II - LeetCode 47).\n\nThe Golden Duplicate Pruning Rule:\n1. Sort the input array upfront ('Array.Sort(nums)').\n2. In the loop, if 'i > start && nums[i] == nums[i - 1]', SKIP IT ('continue;')!\n- Why this works: 'nums[i]' represents a sibling choice at the same recursion depth. If an identical sibling was already explored, exploring it again generates identical subtrees!",
          codeSnippet: `// Subsets II (LeetCode 90) with Duplicate Pruning
public static IList<IList<int>> SubsetsWithDup(int[] nums)
{
    Array.Sort(nums); // Mandatory step 1!
    var result = new List<IList<int>>();
    BacktrackSubsets(nums, 0, [], result);
    return result;
}

private static void BacktrackSubsets(int[] nums, int start, List<int> current, IList<IList<int>> result)
{
    result.Add(new List<int>(current));

    for (int i = start; i < nums.Length; i++)
    {
        // Skip duplicate choices at the same recursion depth:
        if (i > start && nums[i] == nums[i - 1]) continue;

        current.Add(nums[i]);
        BacktrackSubsets(nums, i + 1, current, result);
        current.RemoveAt(current.Count - 1);
    }
}`,
          keyTakeaways: [
            "Sorting groups identical values adjacent to each other.",
            "Checking 'i > start && nums[i] == nums[i-1]' prunes identical sibling decision branches.",
            "Eliminates the memory and time overhead of storing solutions in a HashSet."
          ],
          proTip: "Always prefer in-algorithm duplicate pruning over filtering results through a HashSet post-recursion."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: N-Queens & Constraint Invariants",
          subtitle: "Bitwise and Set-Based Geometric Conflict Tracking",
          content: "The N-Queens puzzle places N non-attacking queens on an N x N chessboard.\n\nMathematical Diagonal Invariants:\n1. Vertical Columns: A queen at $(r, c)$ attacks column $c$.\n2. Major Diagonals (Top-Left to Bottom-Right): Every cell on the same diagonal shares identical difference 'r - c'.\n3. Minor Diagonals (Top-Right to Bottom-Left): Every cell on the same diagonal shares identical sum 'r + c'.\n\nBy tracking occupied columns and diagonals in HashSets or Bitmasks, testing queen placement safety takes $O(1)$ constant time!",
          codeSnippet: `// Mathematical Diagonal Invariant Proof:
// (r, c) = (0, 2) -> r - c = -2, r + c = 2
// (r, c) = (1, 3) -> r - c = -2, r + c = 4  (Same Major Diagonal: r - c == -2!)
// (r, c) = (2, 0) -> r - c = 2,  r + c = 2  (Same Minor Diagonal: r + c == 2!)`,
          keyTakeaways: [
            "Queens placed on row 'r' advance to row 'r + 1', eliminating row conflicts by design.",
            "Major diagonals share constant 'r - c'; Minor diagonals share constant 'r + c'.",
            "HashSets or bitmasks validate placement in pure O(1) time."
          ],
          proTip: "Track diagonal states with integers using bitwise masks ('cols |= (1 << c)') for maximum speed and zero memory allocation."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Sudoku Solver & 2D Grid Backtracking",
          subtitle: "Constraint Propagation and Early-Exit Boolean Recursion",
          content: "Sudoku Solver (LeetCode 37):\n- Fill a 9x9 board such that each row, column, and 3x3 sub-grid contains digits 1-9 without repetition.\n\nEarly Exit vs Full Exploration:\n- In Subsets/N-Queens, we find ALL solutions (returns 'void').\n- In Sudoku, we need to find ONE valid solution (returns 'bool'). Once a path returns 'true', immediately propagate 'true' all the way up the call stack to halt further computation!",
          codeSnippet: `// Sudoku Solver in C#
public static bool SolveSudoku(char[][] board)
{
    for (int r = 0; r < 9; r++)
    {
        for (int c = 0; c < 9; c++)
        {
            if (board[r][c] == '.')
            {
                for (char digit = '1'; digit <= '9'; digit++)
                {
                    if (IsValid(board, r, c, digit))
                    {
                        board[r][c] = digit; // Choose
                        if (SolveSudoku(board)) return true; // Explore & Propagate Early Exit!
                        board[r][c] = '.'; // Unchoose
                    }
                }
                return false; // No valid digit found, trigger backtrack!
            }
        }
    }
    return true; // All cells filled successfully!
}

private static bool IsValid(char[][] board, int r, int c, char digit)
{
    for (int i = 0; i < 9; i++)
    {
        if (board[r][i] == digit || board[i][c] == digit) return false;
        // 3x3 Box check:
        int boxR = 3 * (r / 3) + i / 3, boxC = 3 * (c / 3) + i % 3;
        if (board[boxR][boxC] == digit) return false;
    }
    return true;
}`,
          keyTakeaways: [
            "Use boolean return types ('bool Solve()') when only a single valid configuration is required.",
            "Formula '3 * (r / 3) + i / 3' indexes through 3x3 sub-boxes in a single loop.",
            "Returns 'false' immediately when a cell cannot be filled, triggering upstream pruning."
          ],
          proTip: "Selecting cells with the fewest valid candidate numbers first (Minimum Remaining Values heuristic) speeds up Sudoku solving by over 100x."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What are the three canonical phases of a Backtracking algorithm step?", options: ["Choose, Explore, Unchoose (Backtrack)", "Sort, Search, Divide", "Map, Filter, Reduce", "Push, Pop, Peek"], correctAnswer: 0 },
          { id: "q2", question: "Why must you create a deep copy of a candidate list ('new List<int>(current)') before adding it to your final results list in Backtracking?", options: ["Because 'current' is modified in-place during subsequent backtrack steps, corrupting references stored in results", "To sort the list", "To encrypt the elements", "C# does not allow passing references"], correctAnswer: 0 },
          { id: "q3", question: "What is the total number of subsets in the Power Set of an array with N distinct elements?", options: ["2^N", "N!", "N^2", "N * log N"], correctAnswer: 0 },
          { id: "q4", question: "What is the total number of unique permutations of an array with N distinct elements?", options: ["N!", "2^N", "N^2", "2^N - 1"], correctAnswer: 0 },
          { id: "q5", question: "When generating subsets from an array containing duplicates (Subsets II), how do you prune duplicate sibling branches?", options: ["Sort the array upfront and check 'if (i > start && nums[i] == nums[i - 1]) continue;'", "Use recursion twice", "Delete duplicate numbers", "Run quicksort"], correctAnswer: 0 },
          { id: "q6", question: "In the N-Queens problem, what property is shared by all squares on the same Major Diagonal (top-left to bottom-right)?", options: ["The difference 'row - col' is constant", "The sum 'row + col' is constant", "The product 'row * col' is constant", "The quotient is 1"], correctAnswer: 0 },
          { id: "q7", question: "In the N-Queens problem, what property is shared by all squares on the same Minor Diagonal (top-right to bottom-left)?", options: ["The sum 'row + col' is constant", "The difference 'row - col' is constant", "Both row and col are even", "The row equals col"], correctAnswer: 0 },
          { id: "q8", question: "When solving a puzzle requiring only ONE valid solution (like Sudoku), what return type should the recursive function have?", options: ["bool (returning true to halt immediately upon finding a valid solution)", "void", "int", "string"], correctAnswer: 0 },
          { id: "q9", question: "In Sudoku Solver, how do you mathematically index the cells of the 3x3 sub-box containing cell (r, c)?", options: ["row = 3 * (r / 3) + i / 3; col = 3 * (c / 3) + i % 3;", "row = r + i; col = c + i;", "row = r / 3; col = c / 3;", "row = i; col = i;"], correctAnswer: 0 },
          { id: "q10", question: "What is the primary advantage of Backtracking over naive Brute-Force generation?", options: ["Backtracking prunes entire invalid subtrees as soon as constraints are violated, avoiding evaluating billions of impossible states", "It uses no RAM", "It runs in O(1)", "It compiles to machine code"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "2. Dynamic Programming Foundations (1D, Memoization & Tabulation)",
      detail: "Master fundamental Dynamic Programming: Identifying Overlapping Subproblems & Optimal Substructure, Top-Down Memoization (Recursion + Dictionary / Array Cache) vs Bottom-Up Tabulation (Iterative DP Table), Space Optimization from $O(N)$ to $O(1)$ rolling variables, Fibonacci, Climbing Stairs, House Robber I & II, Coin Change I (Min coins) & Coin Change II (Total ways), and Word Break.",
      tags: ["Dynamic Programming", "Memoization", "Tabulation", "Space Optimization", "Coin Change", "House Robber", "Word Break"],
      key: ["Overlapping Subproblems", "Optimal Substructure", "Top-Down Memoization vs Bottom-Up Tabulation", "Rolling Variable Space Optimization"],
      diff: "med",
      level: "Advanced",
      res: [
        AI("Real-World: Cloud Billing Cost Minimization & Currency Exchange Optimization",
          "Designing a global multi-currency payment checkout engine: Finding the exact combination of payment voucher denominations to settle a $543.20 balance using the minimum possible number of vouchers. Simple greedy selection fails when denominations are irregular (e.g. [1, 7, 10] for target 14: Greedy picks 10+1+1+1+1 (5 coins), whereas DP optimal finds 7+7 (2 coins)!). Dynamic Programming evaluates overlapping subproblems in $O(N \\times Amount)$ time.",
          "Analogy: Dynamic Programming is like remembering answers on a test. If someone asks you: 'What is 1+1+1+1+1?', you count and say '5'. If they add another '+ 1' to the end, you don't start counting from 1 again; you remember the previous answer was '5' and simply add 1 to get '6'. That is Memoization!",
          "// 1. Coin Change (LeetCode 322) - Minimum Coins in O(Amount * Coins) Time\npublic static int CoinChange(int[] coins, int amount)\n{\n    int[] dp = new int[amount + 1];\n    Array.Fill(dp, amount + 1); // Sentinel value (unreachable)\n    dp[0] = 0; // Base case: 0 coins needed for 0 amount\n\n    for (int a = 1; a <= amount; a++)\n    {\n        foreach (int c in coins)\n        {\n            if (a - c >= 0)\n                dp[a] = Math.Min(dp[a], 1 + dp[a - c]);\n        }\n    }\n    return dp[amount] > amount ? -1 : dp[amount];\n}\n\n// 2. House Robber (LeetCode 198) with O(1) Space Optimization\npublic static int Rob(int[] nums)\n{\n    int robPrev2 = 0; // Represents dp[i-2]\n    int robPrev1 = 0; // Represents dp[i-1]\n\n    foreach (int x in nums)\n    {\n        // Choice: Rob current house + dp[i-2], or skip current house (dp[i-1])\n        int current = Math.Max(x + robPrev2, robPrev1);\n        robPrev2 = robPrev1;\n        robPrev1 = current;\n    }\n    return robPrev1;\n}",
          "Pro tip: Always check if the current DP state only depends on the previous 1 or 2 states (e.g. Fibonacci, House Robber, Climbing Stairs). If so, replace your full 'int[] dp = new int[N]' array with 2 scalar variables to reduce auxiliary space from O(N) to O(1)!"),
        DC("Dynamic Programming Guide — GeeksforGeeks", "https://www.geeksforgeeks.org/dynamic-programming/", "GeeksforGeeks"),
        YT("Dynamic Programming Masterclass — NeetCode", "https://www.youtube.com/watch?v=73r3K0TV8as", "NeetCode"),
        RD("Top-down vs Bottom-up DP — FreeCodeCamp", "https://www.freecodecamp.org/news/demystifying-dynamic-programming-24fb94a4b935/", "freeCodeCamp")
      ],
      prac: [
        EX("Climbing Stairs & House Robber (LeetCode 70 & 198)", "https://leetcode.com/problems/climbing-stairs/", "LeetCode", "1D DP Basics"),
        CH("Coin Change & Word Break (LeetCode 322 & 139)", "https://leetcode.com/problems/coin-change/", "LeetCode", "Classic DP")
      ],
      cert: [
        CP("NeetCode 150 — 1D Dynamic Programming Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Core Principles of Dynamic Programming",
          subtitle: "Recognizing Overlapping Subproblems and Optimal Substructure",
          content: "Dynamic Programming (DP) is an algorithmic paradigm that solves complex problems by breaking them down into simpler subproblems, solving each subproblem once, and storing their solutions.\n\nTwo Fundamental Hallmarks:\n1. Overlapping Subproblems: The same sub-computations are evaluated repeatedly in a naive recursive call tree (e.g. 'Fib(5)' calculates 'Fib(3)' multiple times).\n2. Optimal Substructure: An optimal solution to the problem can be constructed from optimal solutions to its subproblems (e.g. Shortest path to C from A via B = Shortest(A, B) + Shortest(B, C)).",
          codeSnippet: `// Naive Recursion: O(2^N) Exponential Explosion vs DP Memoization: O(N) Linear
// Fib(5)
//  ├── Fib(4)
//  │    ├── Fib(3) -> Redundant duplicate!
//  │    └── Fib(2)
//  └── Fib(3) -> Redundant duplicate!`,
          keyTakeaways: [
            "DP eliminates exponential redundant subproblem calculations.",
            "Requires both Overlapping Subproblems and Optimal Substructure.",
            "Reduces time complexity from exponential O(2^N) to polynomial O(N) or O(N^2)."
          ],
          proTip: "If subproblems do not overlap (e.g. Merge Sort splits into independent halves), it is Divide and Conquer, NOT Dynamic Programming."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Top-Down Memoization vs Bottom-Up Tabulation",
          subtitle: "Recursive Caching vs Iterative Table Filling",
          content: "1. Top-Down (Memoization):\n- Retains natural recursive thinking from the problem definition.\n- Caches results in an array or 'Dictionary' upon first calculation.\n- Only computes states that are actually visited/needed.\n- Incurs recursion call stack overhead.\n\n2. Bottom-Up (Tabulation):\n- Iterative loop from base cases (0, 1) up to target N.\n- Fills a table systematically.\n- Zero recursion stack overhead; easier to space-optimize.",
          codeSnippet: `// Top-Down Memoization (Climbing Stairs)
public int ClimbMemo(int n, int[] memo)
{
    if (n <= 2) return n;
    if (memo[n] != 0) return memo[n];
    return memo[n] = ClimbMemo(n - 1, memo) + ClimbMemo(n - 2, memo);
}

// Bottom-Up Tabulation (Climbing Stairs)
public int ClimbTabulation(int n)
{
    if (n <= 2) return n;
    int[] dp = new int[n + 1];
    dp[1] = 1; dp[2] = 2;
    for (int i = 3; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}`,
          keyTakeaways: [
            "Top-Down builds from target down to base cases with memoized caching.",
            "Bottom-Up builds iteratively from base cases up to target.",
            "Bottom-Up eliminates stack overflow risks on large inputs."
          ],
          proTip: "In technical interviews, state the Top-Down recursive recurrence first, then convert it to Bottom-Up Tabulation for the final code."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Space Optimization from O(N) to O(1)",
          subtitle: "Discarding Historical States When Transition Depends on Fixed Horizons",
          content: "Many 1D DP problems have state transitions that depend only on the immediate previous $K$ states.\n\nState Horizons:\n- If '$dp[i] = f(dp[i-1], dp[i-2])$', you only need two scalar variables ('prev1', 'prev2') rather than an array of size N.\n- Reduces Space Complexity from $O(N)$ down to strict $O(1)$ constant memory!",
          codeSnippet: `// House Robber (LeetCode 198) Space Optimization
// dp[i] = Math.Max(nums[i] + dp[i-2], dp[i-1]);
public static int RobOptimized(int[] nums)
{
    int prev2 = 0, prev1 = 0;
    foreach (int x in nums)
    {
        int curr = Math.Max(x + prev2, prev1);
        prev2 = prev1;
        prev1 = curr;
    }
    return prev1;
}`,
          keyTakeaways: [
            "Whenever state depends only on fixed preceding offsets, replace arrays with scalar variables.",
            "Drastically reduces garbage collection and memory footprint.",
            "Always attempt space optimization after solving tabulation."
          ],
          proTip: "In House Robber II (circular houses), run the linear House Robber algorithm twice: once for houses '[0 ... N-2]' and once for '[1 ... N-1]', then return the maximum."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Coin Change (Min Coins vs Total Combinations)",
          subtitle: "Unbounded Knapsack Variations and Loop Ordering",
          content: "Understanding the crucial difference in loop ordering:\n\n1. Coin Change I (Min Coins to make amount):\n- '$dp[a] = \\min(dp[a], 1 + dp[a - c])$'.\n\n2. Coin Change II (Total Unique Combinations - LeetCode 518):\n- To avoid counting permutations (e.g. [1, 2] vs [2, 1]): Outer loop MUST iterate over COINS, inner loop over AMOUNTS!\n- To count PERMUTATIONS (Combination Sum IV): Outer loop iterates over AMOUNTS, inner loop over COINS.",
          codeSnippet: `// Coin Change II: Unique COMBINATIONS (Outer loop = Coins)
public static int ChangeCombinations(int amount, int[] coins)
{
    int[] dp = new int[amount + 1];
    dp[0] = 1; // 1 way to make amount 0 (empty set)

    foreach (int coin in coins)
    {
        for (int a = coin; a <= amount; a++)
            dp[a] += dp[a - coin];
    }
    return dp[amount];
}`,
          keyTakeaways: [
            "Loop order determines whether solutions count Combinations vs Permutations.",
            "Outer loop on Coins guarantees unique coin combinations without duplicates.",
            "Outer loop on Amounts counts all distinct sequence orderings."
          ],
          proTip: "Memorize: Outer loop = Coins $\\implies$ Combinations. Outer loop = Target $\\implies$ Permutations."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Word Break & String Partitioning DP",
          subtitle: "Subproblem Formulation over Suffixes and Prefixes",
          content: "Word Break (LeetCode 139):\n- Given a string 's' and a dictionary of words, determine if 's' can be segmented into dictionary words.\n\nDP Formulation:\n- '$dp[i]$' is true if substring 's[0 ... i-1]' can be segmented.\n- Transition: '$dp[i] = \\text{true}$' if there exists some $j < i$ such that '$dp[j] == \\text{true}$' AND '$s[j \\dots i-1]$' exists in the dictionary HashSet.\n- Time Complexity: $O(N^2 \\times L)$, where $L$ is the max word length.",
          codeSnippet: `// Word Break in O(N^2) Time
public static bool WordBreak(string s, IList<string> wordDict)
{
    var dict = new HashSet<string>(wordDict);
    var dp = new bool[s.Length + 1];
    dp[0] = true; // Base case: Empty string is valid

    for (int i = 1; i <= s.Length; i++)
    {
        for (int j = 0; j < i; j++)
        {
            if (dp[j] && dict.Contains(s[j..i])) // s.Substring(j, i - j)
            {
                dp[i] = true;
                break; // Found valid partition for prefix i!
            }
        }
    }
    return dp[s.Length];
}`,
          keyTakeaways: [
            "String DP tracks prefix validity across boolean state tables.",
            "Use HashSets for O(1) dictionary word lookups.",
            "Break inner loops early once a valid partition is confirmed."
          ],
          proTip: "Use C# Range indexing ('s[j..i]') or 'ReadOnlySpan<char>' to test substrings without unnecessary heap allocations."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What two essential properties must a problem have to be solvable using Dynamic Programming?", options: ["Overlapping Subproblems and Optimal Substructure", "Sorted arrays and unique elements", "Recursion and bitmasks", "Large dataset and hash maps"], correctAnswer: 0 },
          { id: "q2", question: "What is the primary difference between Top-Down Memoization and Bottom-Up Tabulation?", options: ["Top-Down uses recursion with a cache; Bottom-Up uses iterative loops to fill a table from base cases up", "Top-Down is always faster", "Bottom-Up uses more memory", "Top-Down cannot be used for numbers"], correctAnswer: 0 },
          { id: "q3", question: "How can the space complexity of Climbing Stairs or Fibonacci be reduced from O(N) to O(1)?", options: ["By storing only the last two calculated states in scalar variables instead of a full array", "By using a HashSet", "By using multi-threading", "By compiling in release mode"], correctAnswer: 0 },
          { id: "q4", question: "In Coin Change II (finding total unique combinations), why must the outer loop iterate over Coins and the inner loop over Amounts?", options: ["To ensure coins are considered in a fixed order, preventing counting duplicate permutations like [1, 2] and [2, 1]", "To prevent integer overflow", "Because C# arrays are 0-indexed", "To speed up CPU cache"], correctAnswer: 0 },
          { id: "q5", question: "What is the time complexity of the DP solution to Coin Change for an amount A and N coins?", options: ["O(A * N)", "O(A + N)", "O(2^N)", "O(N log N)"], correctAnswer: 0 },
          { id: "q6", question: "Why does naive recursive Fibonacci have an exponential time complexity of O(2^N)?", options: ["It redundantly recalculates the exact same subproblems (e.g. Fib(3)) millions of times in its recursion tree", "Because integers are 32-bit", "Because of RAM latency", "Because of garbage collection"], correctAnswer: 0 },
          { id: "q7", question: "In the House Robber problem, what is the state transition formula for dp[i]?", options: ["dp[i] = Math.Max(nums[i] + dp[i - 2], dp[i - 1]);", "dp[i] = nums[i] + dp[i - 1];", "dp[i] = dp[i - 1] * 2;", "dp[i] = nums[i] - dp[i - 2];"], correctAnswer: 0 },
          { id: "q8", question: "In House Robber II where houses are in a circle, how is the circular constraint handled?", options: ["Run the linear House Robber algorithm twice: once excluding the first house, and once excluding the last house, then take the maximum", "Rob every other house", "Use a 2D matrix", "Sort the array"], correctAnswer: 0 },
          { id: "q9", question: "What is the base case value for dp[0] in Word Break?", options: ["true (an empty prefix is trivially valid)", "false", "0", "null"], correctAnswer: 0 },
          { id: "q10", question: "What data structure provides O(1) dictionary word existence lookups in Word Break?", options: ["HashSet<string>", "LinkedList<string>", "Stack<string>", "Queue<string>"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. Advanced 2D Dynamic Programming & Classic Subproblems",
      detail: "Master multidimensional Dynamic Programming: Grid pathfinding with obstacles (Unique Paths II, Minimum Path Sum), 0/1 Knapsack & Unbounded Knapsack, Longest Common Subsequence (LCS), Edit Distance (Levenshtein Distance for string alignment), Longest Increasing Subsequence (LIS in $O(N \\log N)$ with Patience Sorting / Binary Search), and Target Sum partition DP.",
      tags: ["2D DP", "Knapsack", "LCS", "Edit Distance", "LIS", "Patience Sorting", "Unique Paths"],
      key: ["0/1 vs Unbounded Knapsack", "Longest Common Subsequence (LCS)", "Edit Distance (Levenshtein)", "LIS O(N log N) Patience Sorting"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Git Merge Conflict Resolvers, Spell Checkers & Cargo Logistics",
          "Building a Git diff and merge engine: Comparing two 10,000-line source code files to display line-by-line additions, deletions, and modifications. The diff engine computes the 'Longest Common Subsequence' (LCS) and 'Edit Distance' (Levenshtein Matrix) in $O(M \\times N)$ time, identifying the exact minimal sequence of character edits needed to transform File A into File B.",
          "Analogy: 0/1 Knapsack is like packing a backpack for a hiking expedition with a strict 20kg weight limit. You have a list of valuable items (tent, stove, camera, boots). For each item, you face a binary choice: either pack it in the bag (using its weight and gaining its value) or leave it at home (0). You cannot pack half a tent.",
          "// 1. Longest Common Subsequence (LeetCode 1143) in O(M * N) Time\npublic static int LongestCommonSubsequence(string text1, string text2)\n{\n    int m = text1.Length, n = text2.Length;\n    int[,] dp = new int[m + 1, n + 1];\n\n    for (int i = 1; i <= m; i++)\n    {\n        for (int j = 1; j <= n; j++)\n        {\n            if (text1[i - 1] == text2[j - 1])\n                dp[i, j] = 1 + dp[i - 1, j - 1]; // Character match!\n            else\n                dp[i, j] = Math.Max(dp[i - 1, j], dp[i, j - 1]); // Skip char\n        }\n    }\n    return dp[m, n];\n}\n\n// 2. Longest Increasing Subsequence (LeetCode 300) in O(N log N) via Patience Sorting\npublic static int LengthOfLIS(int[] nums)\n{\n    var tails = new List<int>();\n    foreach (int x in nums)\n    {\n        int idx = tails.BinarySearch(x);\n        if (idx < 0) idx = ~idx; // Insertion index\n\n        if (idx == tails.Count) tails.Add(x);\n        else tails[idx] = x; // Replace tail with smaller boundary\n    }\n    return tails.Count;\n}",
          "Pro tip: For 2D grid DP problems (e.g. Unique Paths, LCS, Knapsack), notice that calculating the current row 'i' only requires values from the previous row 'i-1'. You can compress the entire 2D 'int[M, N]' matrix into two 1D arrays 'int[N]' or even a single 1D array to save massive memory!"),
        DC("0/1 Knapsack Problem — GeeksforGeeks", "https://www.geeksforgeeks.org/0-1-knapsack-problem-dp-10/", "GeeksforGeeks"),
        YT("2D Dynamic Programming Explained — NeetCode", "https://www.youtube.com/watch?v=XYi2-LPrwm4", "NeetCode"),
        RD("Edit Distance & Levenshtein Matrix — Wikipedia", "https://en.wikipedia.org/wiki/Levenshtein_distance", "Wikipedia")
      ],
      prac: [
        EX("Unique Paths & Minimum Path Sum (LeetCode 62 & 64)", "https://leetcode.com/problems/unique-paths/", "LeetCode", "Grid 2D DP"),
        CH("Edit Distance & Longest Increasing Subsequence (LeetCode 72 & 300)", "https://leetcode.com/problems/edit-distance/", "LeetCode", "Hard 2D DP")
      ],
      cert: [
        CP("NeetCode 150 — 2D Dynamic Programming Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: 2D Grid Pathfinding & Boundary Propagation",
          subtitle: "Unique Paths, Obstacles, and Space Compression",
          content: "2D Grid DP models movement on a matrix where transitions move only Right and Down.\n\nUnique Paths State Formulation:\n- Base Cases: '$dp[0, c] = 1$' and '$dp[r, 0] = 1$'.\n- State Transition: '$dp[r, c] = dp[r - 1, c] + dp[r, c - 1]$'.\n- Obstacles: If 'grid[r, c] == 1', set '$dp[r, c] = 0$'.\n\nSpace Optimization:\n- Since '$dp[r, c]$' only needs the value above it (previous row) and left of it (current row), we can compress the $M \\times N$ grid into a single 1D array of size $N$: '$dp[c] = dp[c] + dp[c - 1]$'!",
          codeSnippet: `// Unique Paths in O(M * N) Time and O(N) Space
public static int UniquePaths(int m, int n)
{
    int[] dp = new int[n];
    Array.Fill(dp, 1); // Row 0 is all 1s

    for (int r = 1; r < m; r++)
    {
        for (int c = 1; c < n; c++)
        {
            dp[c] += dp[c - 1]; // dp[c] is 'above', dp[c-1] is 'left'
        }
    }
    return dp[n - 1];
}`,
          keyTakeaways: [
            "Grid pathfinding DP aggregates valid incoming directional paths.",
            "Compresses from 2D O(M * N) space to 1D O(N) space.",
            "Obstacles reset the cell's reachable path count to zero."
          ],
          proTip: "Minimum Path Sum follows the same geometry: '$dp[c] = \\text{grid}[r, c] + \\min(dp[c], dp[c - 1])$'."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: 0/1 Knapsack vs Unbounded Knapsack",
          subtitle: "Binary Choice State Transitions and 1D Reverse Iteration",
          content: "The Knapsack Problem is the foundation of resource allocation under capacity constraints.\n\n1. 0/1 Knapsack (Each item can be used at most ONCE):\n- '$dp[i, w] = \\max(dp[i-1, w], \\text{val}[i] + dp[i-1, w - \\text{wt}[i]])$'.\n- Space Optimization to 1D: You MUST iterate capacity 'w' in REVERSE (from $W$ down to $\\text{wt}[i]$) so you do not accidentally reuse the same item multiple times in the same step!\n\n2. Unbounded Knapsack (Each item can be used INFINITELY):\n- Iterate capacity 'w' in FORWARD direction (from $\\text{wt}[i]$ up to $W$).",
          codeSnippet: `// 0/1 Knapsack Space-Optimized to 1D in O(N * W) Time and O(W) Space
public static int Knapsack01(int W, int[] weights, int[] values)
{
    int[] dp = new int[W + 1];

    for (int i = 0; i < weights.Length; i++)
    {
        int wt = weights[i], val = values[i];
        // CRITICAL: Iterate backwards from W down to wt!
        for (int w = W; w >= wt; w--)
        {
            dp[w] = Math.Max(dp[w], val + dp[w - wt]);
        }
    }
    return dp[W];
}`,
          keyTakeaways: [
            "0/1 Knapsack allows each item at most once; Unbounded allows infinite item reuse.",
            "1D array optimization for 0/1 Knapsack requires backward iteration over capacity.",
            "Partition Equal Subset Sum (LeetCode 416) maps directly to 0/1 Knapsack with target = Sum / 2."
          ],
          proTip: "If 'Sum % 2 != 0', Partition Equal Subset Sum is immediately impossible -> return false!"
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Longest Common Subsequence (LCS)",
          subtitle: "Character Alignment and String Subsequence Matching",
          content: "Longest Common Subsequence (LCS) finds the longest subsequence present in both strings in the same relative order (not necessarily contiguous).\n\nState Transition Matrix:\n- If '$s1[i-1] == s2[j-1]$': '$dp[i, j] = 1 + dp[i - 1, j - 1]$' (extend common subsequence).\n- Else: '$dp[i, j] = \\max(dp[i - 1, j], dp[i, j - 1])$' (skip character in either string).\n\nApplications:\n- Git diff engines, DNA bioinformatics sequence alignment, and data compression.",
          codeSnippet: `// LCS State Matrix Visualization:
// s1 = "abcde", s2 = "ace"
//       ""  a  c  e
//   ""   0  0  0  0
//   a    0  1  1  1  -> 'a' matches!
//   b    0  1  1  1
//   c    0  1  2  2  -> 'c' matches!
//   d    0  1  2  2
//   e    0  1  2  3  -> 'e' matches! (LCS = 3)`,
          keyTakeaways: [
            "LCS matches characters across two strings in O(M * N) time.",
            "Matches take diagonal + 1; Mismatches take maximum of top and left neighbors.",
            "Forms the algorithmic foundation for file comparison tools."
          ],
          proTip: "The shortest string that contains both strings as subsequences (Shortest Common Supersequence) has length: '$M + N - \\text{LCS}(s1, s2)$'."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Edit Distance (Levenshtein Distance)",
          subtitle: "Insert, Delete, and Replace Operations in O(M * N) Time",
          content: "Edit Distance (LeetCode 72) calculates the minimum number of operations (Insert, Delete, Replace) required to convert 'word1' to 'word2'.\n\nState Formulation:\n- If '$w1[i-1] == w2[j-1]$': '$dp[i, j] = dp[i - 1, j - 1]$' (zero cost).\n- Else: '$dp[i, j] = 1 + \\min($'\n  • '$dp[i, j - 1]$' (Insert into word1)\n  • '$dp[i - 1, j]$' (Delete from word1)\n  • '$dp[i - 1, j - 1]$' (Replace character in word1)\n  ')'.",
          codeSnippet: `// Edit Distance in O(M * N) Time
public static int MinDistance(string word1, string word2)
{
    int m = word1.Length, n = word2.Length;
    int[,] dp = new int[m + 1, n + 1];

    for (int i = 0; i <= m; i++) dp[i, 0] = i; // Deleting all chars
    for (int j = 0; j <= n; j++) dp[0, j] = j; // Inserting all chars

    for (int i = 1; i <= m; i++)
    {
        for (int j = 1; j <= n; j++)
        {
            if (word1[i - 1] == word2[j - 1])
                dp[i, j] = dp[i - 1, j - 1];
            else
                dp[i, j] = 1 + Math.Min(dp[i - 1, j - 1], Math.Min(dp[i - 1, j], dp[i, j - 1]));
        }
    }
    return dp[m, n];
}`,
          keyTakeaways: [
            "Edit Distance computes minimal transformations between strings.",
            "Combines Delete, Insert, and Replace operations into a single minimum transition.",
            "Underpins spell checkers and fuzzy search engines."
          ],
          proTip: "Initialize the 0-th row with '0, 1, 2, ... N' and 0-th column with '0, 1, 2, ... M' to represent base deletion/insertion costs for empty strings."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Longest Increasing Subsequence (LIS) in O(N log N)",
          subtitle: "Patience Sorting and Binary Search Replacement",
          content: "Longest Increasing Subsequence (LIS - LeetCode 300):\n- Find the length of the longest strictly increasing subsequence in an unsorted array.\n- Classic DP takes $O(N^2)$: '$dp[i] = 1 + \\max(dp[j])$ for $j < i$.\n\nPatience Sorting ($O(N \\log N)$):\n- Maintain an array 'tails' where 'tails[k]' stores the smallest tail of all increasing subsequences of length $k + 1$.\n- For each number X, use Binary Search to find its insertion index in 'tails':\n  • If X is greater than all tails, append X (extends LIS length by 1).\n  • Otherwise, replace the first element in 'tails' that is $\\ge X$ with X (lowers the boundary for future candidates!).",
          codeSnippet: `// Patience Sorting Proof & Mechanics
// Input: [10, 9, 2, 5, 3, 7, 101, 18]
// x = 10 -> tails = [10]
// x = 9  -> tails = [9] (replaced 10)
// x = 2  -> tails = [2] (replaced 9)
// x = 5  -> tails = [2, 5] (appended)
// x = 3  -> tails = [2, 3] (replaced 5)
// x = 7  -> tails = [2, 3, 7] (appended)
// x = 101-> tails = [2, 3, 7, 101] (appended)
// x = 18 -> tails = [2, 3, 7, 18] (replaced 101)
// Result: tails.Count == 4!`,
          keyTakeaways: [
            "Patience Sorting reduces LIS runtime from O(N^2) to optimal O(N log N).",
            "Maintains a monotonic array of minimum subsequence tails.",
            "Replaces larger tails greedily to maximize future extension potential."
          ],
          proTip: "In Russian Doll Envelopes (LeetCode 354), sort envelopes by width ascending, and height DESCENDING for equal widths, then run LIS on heights in $O(N \\log N)$!"
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the time complexity of calculating the Longest Common Subsequence (LCS) of two strings of lengths M and N using Dynamic Programming?", options: ["O(M * N)", "O(M + N)", "O(2^(M+N))", "O(log(M * N))"], correctAnswer: 0 },
          { id: "q2", question: "In the 1D space-optimized 0/1 Knapsack algorithm, why must the inner capacity loop iterate in REVERSE (from W down to wt)?", options: ["To prevent an item from being used multiple times in the same step", "Because C# arrays are read backwards", "To prevent negative weights", "To sort the weights"], correctAnswer: 0 },
          { id: "q3", question: "What is the time complexity of finding the Longest Increasing Subsequence (LIS) using Patience Sorting and Binary Search?", options: ["O(N log N)", "O(N^2)", "O(N)", "O(2^N)"], correctAnswer: 0 },
          { id: "q4", question: "In the Edit Distance problem, what three operations are evaluated to find the minimum edit count?", options: ["Insert, Delete, Replace", "Sort, Reverse, Shuffle", "Push, Pop, Peek", "Left, Right, Center"], correctAnswer: 0 },
          { id: "q5", question: "In 2D grid pathfinding (Unique Paths), how many rows of data are actually needed to compute the current row's values?", options: ["1 row (the previous row) or 1 array in-place", "All M rows", "M / 2 rows", "None"], correctAnswer: 0 },
          { id: "q6", question: "In LCS, what is the state transition when text1[i-1] == text2[j-1]?", options: ["dp[i, j] = 1 + dp[i - 1, j - 1]", "dp[i, j] = dp[i - 1, j] + dp[i, j - 1]", "dp[i, j] = dp[i - 1, j - 1]", "dp[i, j] = 0"], correctAnswer: 0 },
          { id: "q7", question: "How does Unbounded Knapsack differ from 0/1 Knapsack?", options: ["Unbounded Knapsack allows each item type to be selected an unlimited number of times", "Unbounded Knapsack has no weight limit", "Unbounded Knapsack uses no memory", "Unbounded Knapsack only works on strings"], correctAnswer: 0 },
          { id: "q8", question: "In Russian Doll Envelopes (LeetCode 354), why must envelopes with equal widths be sorted in DESCENDING order of height?", options: ["To prevent picking two envelopes with identical widths into the LIS, since envelopes must be strictly larger in both dimensions", "To make binary search faster", "Because widths are negative", "To avoid duplicate sorting"], correctAnswer: 0 },
          { id: "q9", question: "What is the length of the Shortest Common Supersequence of two strings of lengths M and N with LCS length L?", options: ["M + N - L", "M + N + L", "M * N - L", "L"], correctAnswer: 0 },
          { id: "q10", question: "What is the space complexity of the Edit Distance algorithm when compressed to 1D rolling buffers?", options: ["O(min(M, N))", "O(M * N)", "O(1)", "O(M + N)"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "4. Bit Manipulation & Advanced Interview System DSA",
      detail: "Master bit-level computing, bitmask DP, and system-level data structures: Bitwise operators ('&', '|', '^', '~', '<<', '>>'), Bitmask state representations ($2^N$ states in a single integer), Hamming Weight & Brian Kernighan's Algorithm ('n & (n - 1)'), Single Number I, II, III (XOR tricks & three-state bit counters), Counting Bits, Bloom Filters (probabilistic set membership), Consistent Hashing rings with virtual nodes, and Rate Limiting algorithms (Token Bucket & Leaky Bucket).",
      tags: ["Bit Manipulation", "Bitmask DP", "Kernighan Algorithm", "Single Number", "Bloom Filter", "Consistent Hashing", "Rate Limiting", "Token Bucket"],
      key: ["Brian Kernighan's n & (n - 1)", "XOR Cancellation Property", "Bitmask Subset Representation", "Consistent Hashing Virtual Nodes"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: Distributed Cache Sharding & High-Throughput Rate Limiters",
          "Architecting a global distributed caching cluster (Redis / Memcached): When scaling from 10 to 11 cache nodes, naive modulo hashing ('key % N') forces 90% of all cached keys to rehash, triggering a catastrophic cache avalanche. Implementing a 'Consistent Hashing Ring' with 200 Virtual Nodes per server redistributes only $1/N$ of keys during node additions. Concurrently, a Token Bucket Rate Limiter governs 100,000 API requests/sec using simple atomic integer arithmetic in O(1) time.",
          "Analogy: Bit manipulation is like flicking light switches in a house. A 32-bit integer is a board with 32 light switches. Instead of allocating 32 separate boolean variables in RAM, a single integer holds 32 flags. Shifting bits left ('<< 1') moves all switches one position to the left, and XOR ('^') toggles only the switches that differ.",
          "// 1. Brian Kernighan's Algorithm: Count 1-bits (Hamming Weight) in O(SetBits) Time\npublic static int HammingWeight(uint n)\n{\n    int count = 0;\n    while (n != 0)\n    {\n        n &= (n - 1); // Clears the lowest set bit in O(1)!\n        count++;\n    }\n    return count;\n}\n\n// 2. Single Number (LeetCode 136) in O(N) Time and O(1) Space via XOR\npublic static int SingleNumber(int[] nums)\n{\n    int unique = 0;\n    foreach (int x in nums) unique ^= x; // x ^ x = 0, and x ^ 0 = x!\n    return unique;\n}\n\n// 3. High-Performance Token Bucket Rate Limiter\npublic class TokenBucketRateLimiter(double capacity, double refillRatePerSecond)\n{\n    private double _tokens = capacity;\n    private long _lastRefillTimestamp = Stopwatch.GetTimestamp();\n    private readonly Lock _lock = new();\n\n    public bool TryConsume(double tokensRequested = 1.0)\n    {\n        lock (_lock)\n        {\n            long now = Stopwatch.GetTimestamp();\n            double elapsedSeconds = (double)(now - _lastRefillTimestamp) / Stopwatch.Frequency;\n            _tokens = Math.Min(capacity, _tokens + elapsedSeconds * refillRatePerSecond);\n            _lastRefillTimestamp = now;\n\n            if (_tokens >= tokensRequested)\n            {\n                _tokens -= tokensRequested;\n                return true; // Allowed!\n            }\n            return false; // Rate limited!\n        }\n    }\n}",
          "Pro tip: 'n & (n - 1)' clears the lowest set bit (rightmost 1-bit) of 'n'. To check if an integer is a power of two in O(1) time: 'n > 0 && (n & (n - 1)) == 0'!"),
        DC("Bit Manipulation Tricks — GeeksforGeeks", "https://www.geeksforgeeks.org/bitwise-hacks-for-competitive-programming/", "GeeksforGeeks"),
        YT("Bit Manipulation Masterclass — NeetCode", "https://www.youtube.com/watch?v=5AuKDh8bgl8", "NeetCode"),
        RD("Consistent Hashing Architecture — System Design Primer", "https://github.com/donnemartin/system-design-primer#consistent-hashing", "GitHub")
      ],
      prac: [
        EX("Number of 1 Bits & Counting Bits (LeetCode 191 & 338)", "https://leetcode.com/problems/number-of-1-bits/", "LeetCode", "Bit Manipulation"),
        CH("Single Number II & Single Number III (LeetCode 137 & 260)", "https://leetcode.com/problems/single-number-iii/", "LeetCode", "Advanced Bitwise")
      ],
      cert: [
        CP("NeetCode 150 — Bit Manipulation & Advanced Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: The Bitwise Operators & Hardware Mechanics",
          subtitle: "AND, OR, XOR, NOT, and Bit Shifting at the CPU Register Level",
          content: "Bitwise operations manipulate individual binary bits directly inside CPU arithmetic registers in a single clock cycle.\n\nCore Operators:\n1. AND ('&'): 1 if both bits are 1 (Used for masking and clearing).\n2. OR ('|'): 1 if at least one bit is 1 (Used for setting flags).\n3. XOR ('^'): 1 if bits differ (Used for toggling and duplicate cancellation).\n4. NOT ('~'): Inverts all bits (One's complement).\n5. Left Shift ('<<'): 'x << k' multiplies x by $2^k$.\n6. Right Shift ('>>'): 'x >> k' divides x by $2^k$.",
          codeSnippet: `// Common Bitwise Idioms Cheat Sheet:
int SetBit(int n, int i)    => n | (1 << i);       // Set i-th bit to 1
int ClearBit(int n, int i)  => n & ~(1 << i);      // Set i-th bit to 0
int ToggleBit(int n, int i) => n ^ (1 << i);       // Flip i-th bit
bool IsBitSet(int n, int i) => (n & (1 << i)) != 0;// Check if i-th bit is 1
int LowestSetBit(int n)     => n & (-n);           // Isolates rightmost 1-bit`,
          keyTakeaways: [
            "Bitwise operations execute in 1 CPU cycle with zero memory allocations.",
            "'n & (1 << i)' tests if the i-th bit is set.",
            "'n & -n' isolates the lowest set bit using Two's Complement arithmetic."
          ],
          proTip: "In Two's Complement, '-n = ~n + 1'. Therefore, 'n & (-n)' isolates the lowest 1-bit and clears all other bits!"
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Brian Kernighan's Algorithm & XOR Tricks",
          subtitle: "Clearing Lowest Set Bits and Linear Single Number Cancellation",
          content: "1. Brian Kernighan's Algorithm:\n- The operation 'n & (n - 1)' strips away the lowest set 1-bit from 'n'.\n- Counting 1-bits takes $O(\\text{SetBits})$ iterations instead of scanning all 32 bits.\n\n2. Power of Two Check:\n- A positive integer is a power of two if and only if it has exactly one 1-bit: 'n > 0 && (n & (n - 1)) == 0'.\n\n3. XOR Cancellation Properties:\n- $A \\oplus A = 0$\n- $A \\oplus 0 = A$\n- Commutative and Associative: $A \\oplus B \\oplus A = (A \\oplus A) \\oplus B = 0 \\oplus B = B$.",
          codeSnippet: `// Single Number III (LeetCode 260): Find TWO unique numbers where all others appear twice
public static int[] SingleNumber3(int[] nums)
{
    int xorAll = 0;
    foreach (int x in nums) xorAll ^= x; // xorAll = a ^ b

    // Find lowest set bit where a and b differ:
    int diffBit = xorAll & (-xorAll);

    int a = 0, b = 0;
    foreach (int x in nums)
    {
        if ((x & diffBit) != 0) a ^= x; // Group with bit set
        else b ^= x;                    // Group with bit unset
    }
    return [a, b];
}`,
          keyTakeaways: [
            "'n & (n - 1)' clears the lowest set bit in O(1) time.",
            "XOR cancels duplicate pairs, isolating unique elements in O(N) time and O(1) space.",
            "Partitioning by the lowest differing bit separates two unique numbers cleanly."
          ],
          proTip: "C# .NET provides hardware-accelerated intrinsics in 'System.Numerics.BitOperations.PopCount(n)' for counting set bits in a single CPU instruction."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Bitmask Representation & Bitmask DP",
          subtitle: "Encoding Exponential Subsets into 32-bit and 64-bit Integers",
          content: "A Bitmask uses binary digits of an integer to represent a subset of elements.\n\nBitmask Subset Mechanics:\n- For a set of size $N \\le 30$, integer 'mask' (from 0 to $2^N - 1$) represents a unique subset.\n- If the $i$-th bit of 'mask' is 1, the $i$-th element is IN the subset.\n\nTraveling Salesperson Problem (TSP) with Bitmask DP:\n- '$dp[\\text{mask}, u]$': Minimum cost to visit all cities in 'mask' ending at city $u$.\n- Reduces factorial $O(N!)$ brute-force down to polynomial-exponential $O(N^2 \\times 2^N)$ time.",
          codeSnippet: `// Iterate over all Subsets of a Bitmask:
for (int submask = mask; submask > 0; submask = (submask - 1) & mask)
{
    // Evaluates every submask of 'mask' in O(3^N) total time!
}`,
          keyTakeaways: [
            "Bitmasks compress boolean state arrays of size N into a single integer.",
            "Bitmask DP solves NP-hard graph/combinatorial problems up to N = 20.",
            "The trick '(submask - 1) & mask' enumerates all submasks efficiently."
          ],
          proTip: "Bitmask DP is the standard solution whenever a problem asks for optimal assignment/path across $N \\le 20$ elements."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Bloom Filters & Probabilistic Set Membership",
          subtitle: "Near-Zero Memory Membership Testing with Controlled False Positives",
          content: "A Bloom Filter is a space-efficient probabilistic data structure used to test whether an element is a member of a set.\n\nKey Properties:\n- False Positives ARE possible: It may report that an item is present when it is not.\n- False Negatives are IMPOSSIBLE: If it returns 'false', the item is 100% guaranteed absent!\n\nArchitecture:\n- A bit array of size $M$ and $K$ independent hash functions.\n- Insertion: Hash the item with all $K$ functions and set bits $H_1(x), H_2(x), \\dots, H_k(x)$ to 1.\n- Query: If ALL $K$ bits are 1, item is 'Probably Present'; if ANY bit is 0, item is 'Definitely Absent'.",
          codeSnippet: `// Conceptual Bloom Filter Query in C#
public bool MightContain(string item)
{
    foreach (var hashFunc in _hashFunctions)
    {
        int bitIndex = (hashFunc(item) & 0x7FFFFFFF) % _bitArray.Length;
        if (!_bitArray[bitIndex]) return false; // Definitely NOT present!
    }
    return true; // Probably present (within false positive tolerance)
}`,
          keyTakeaways: [
            "Bloom Filters test set membership in O(K) time using minimal RAM.",
            "Guarantees NO false negatives (100% accurate for negative lookups).",
            "Used by Google Chrome (malicious URL check) and Cassandra/Postgres (avoiding disk reads)."
          ],
          proTip: "Bloom Filters prevent expensive database disk reads for non-existent records by checking the in-memory filter first."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Consistent Hashing & Distributed Rate Limiting",
          subtitle: "Virtual Node Distribution Rings and Token Bucket Engines",
          content: "1. Consistent Hashing:\n- Maps both servers and keys onto a circular hash ring ($[0, 2^{32} - 1]$).\n- Keys map to the first server encountered moving clockwise on the ring.\n- Virtual Nodes: Each physical server is mapped to 100-300 virtual points on the ring to ensure uniform load distribution across shards.\n\n2. Token Bucket Rate Limiting:\n- A bucket holds up to $C$ tokens and refills at rate $R$ tokens/second.\n- On each request, calculate elapsed time since last refill, add tokens, and decrement token if available in $O(1)$ time.",
          codeSnippet: `// Consistent Hashing Ring Binary Search Lookup
public class ConsistentHashRing
{
    private readonly SortedDictionary<int, string> _ring = [];
    private readonly int[] _sortedKeys;

    public string GetServer(string key)
    {
        int hash = key.GetHashCode();
        // Find first server clockwise:
        int idx = Array.BinarySearch(_sortedKeys, hash);
        if (idx < 0) idx = ~idx;
        if (idx == _sortedKeys.Length) idx = 0; // Wrap around ring!

        return _ring[_sortedKeys[idx]];
    }
}`,
          keyTakeaways: [
            "Consistent Hashing minimizes key redistribution when servers scale up or down.",
            "Virtual nodes prevent load hotspots across distributed cache servers.",
            "Token Bucket provides smooth burst handling for high-throughput API gateways."
          ],
          proTip: "Consistent Hashing with Virtual Nodes is the foundational partitioning architecture behind Amazon DynamoDB and Apache Cassandra."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What does the expression 'n & (n - 1)' accomplish in binary arithmetic?", options: ["It clears the lowest (rightmost) set 1-bit of n", "It multiplies n by 2", "It inverts all bits", "It checks if n is odd"], correctAnswer: 0 },
          { id: "q2", question: "How can you verify if a positive integer n is a Power of Two in O(1) time?", options: ["n > 0 && (n & (n - 1)) == 0", "n % 2 == 0", "n == 2", "n >> 1 == 0"], correctAnswer: 0 },
          { id: "q3", question: "What is the mathematical result of 'x ^ x' (XORing any number with itself)?", options: ["0", "1", "x", "-1"], correctAnswer: 0 },
          { id: "q4", question: "In a Bloom Filter, which statement is mathematically guaranteed?", options: ["If the filter returns false, the element is definitely NOT in the set (zero false negatives)", "The filter never returns true", "The filter has 100% accuracy", "Items can be deleted anytime"], correctAnswer: 0 },
          { id: "q5", question: "Why does standard modulo hashing ('key % N') fail when scaling distributed cache clusters?", options: ["Adding or removing a single node forces nearly all (N-1)/N keys to rehash to different nodes, causing cache stampedes", "Modulo only works with prime numbers", "Modulo is too slow", "Modulo causes memory leaks"], correctAnswer: 0 },
          { id: "q6", question: "In Consistent Hashing, what is the purpose of allocating multiple 'Virtual Nodes' per physical server?", options: ["To distribute keys uniformly around the ring and prevent unbalanced load hotspots", "To backup data", "To speed up encryption", "To compress network traffic"], correctAnswer: 0 },
          { id: "q7", question: "What bitwise expression isolates the lowest set 1-bit of an integer n using Two's Complement?", options: ["n & (-n)", "n | (-n)", "n ^ (-n)", "~n"], correctAnswer: 0 },
          { id: "q8", question: "In the Token Bucket rate limiting algorithm, how are tokens replenished efficiently without background timers?", options: ["By calculating elapsed time since the previous request on-demand during 'TryConsume()'", "By polling every millisecond", "By allocating a thread per user", "By querying a database"], correctAnswer: 0 },
          { id: "q9", question: "What is the hardware-accelerated C# .NET API for calculating the Hamming Weight (number of set 1-bits)?", options: ["System.Numerics.BitOperations.PopCount(n)", "Math.CountBits(n)", "Convert.ToBits(n)", "BitConverter.Count(n)"], correctAnswer: 0 },
          { id: "q10", question: "In Bitmask Dynamic Programming, how many unique subsets can be represented using an N-bit integer mask?", options: ["2^N subsets", "N! subsets", "N^2 subsets", "N * 32 subsets"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
