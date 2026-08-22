import { Phase } from "../../types/roadmap";
import { AI, YT, DC, RD, EX, CH, CF, CP } from "./dsaHelpers";

export const DSA_PHASE_3: Phase = {
  label: "Phase 3 — Hierarchical Structures, Heaps & Graphs",
  subs: [
    {
      title: "1. Binary Trees, BSTs & Tree Traversals",
      detail: "Master recursive and iterative hierarchical structures: Binary tree height vs depth, Depth-First Search (Pre-order, In-order, Post-order), Breadth-First Search (Level-order traversal with Queues), Binary Search Tree (BST) invariant validation & range queries, Lowest Common Ancestor (LCA), Diameter of Binary Tree, and Tree Serialization/Deserialization.",
      tags: ["Binary Tree", "BST", "DFS", "BFS", "Level Order", "Lowest Common Ancestor", "Tree Serialization"],
      key: ["DFS vs BFS Traversals", "BST In-Order Sorted Property", "Lowest Common Ancestor (LCA)", "Tree Height & Diameter"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: DOM Render Trees, AST Compilers & Database B-Tree Indexing",
          "Building a web browser rendering engine: The HTML document is parsed into a Document Object Model (DOM) Tree. The layout engine traverses this tree using Depth-First Search (DFS) to compute computed styles and box dimensions, followed by a Breadth-First Search (BFS) composite pass to paint pixels layer-by-layer onto the GPU canvas.",
          "Analogy: A Binary Tree is like an organizational corporate hierarchy. The CEO is the Root. Each manager has at most two team leads (Left and Right children). In-order traversal visits the left team, then the manager, then the right team. In a Binary Search Tree (BST), everyone on the left earns less money than the manager, and everyone on the right earns more.",
          "// 1. Validate Binary Search Tree (LeetCode 98) with Strict Long Bounds\npublic static bool IsValidBST(TreeNode? root, long min = long.MinValue, long max = long.MaxValue)\n{\n    if (root is null) return true;\n    if (root.val <= min || root.val >= max) return false; // Violated BST rule!\n    return IsValidBST(root.left, min, root.val) && IsValidBST(root.right, root.val, max);\n}\n\n// 2. Lowest Common Ancestor in Binary Tree (LeetCode 236)\npublic static TreeNode? LowestCommonAncestor(TreeNode? root, TreeNode p, TreeNode q)\n{\n    if (root is null || root == p || root == q) return root;\n    var left = LowestCommonAncestor(root.left, p, q);\n    var right = LowestCommonAncestor(root.right, p, q);\n\n    if (left is not null && right is not null) return root; // p and q in separate subtrees!\n    return left ?? right;\n}",
          "Pro tip: In-order traversal ('Left -> Root -> Right') of a valid Binary Search Tree ALWAYS yields elements in strictly ascending sorted order. If you need to find the k-th smallest element in a BST, simply run an in-order traversal and stop at the k-th node!"),
        DC("Binary Tree Visualizer & Guide — LeetCode Explore", "https://leetcode.com/explore/learn/card/data-structure-tree/", "LeetCode"),
        YT("Binary Trees & BST Masterclass — NeetCode", "https://www.youtube.com/watch?v=OnSn2XEQ4MY", "NeetCode"),
        RD("Tree Traversals (Inorder, Preorder, Postorder) — GeeksforGeeks", "https://www.geeksforgeeks.org/tree-traversals-inorder-preorder-and-postorder/", "GeeksforGeeks")
      ],
      prac: [
        EX("Binary Tree Level Order Traversal (LeetCode 102)", "https://leetcode.com/problems/binary-tree-level-order-traversal/", "LeetCode", "BFS Level Order"),
        CH("Lowest Common Ancestor of a Binary Tree (LeetCode 236)", "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/", "LeetCode", "Tree Recursion")
      ],
      cert: [
        CP("NeetCode 150 — Trees Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Tree Anatomy & Traversal Paradigms",
          subtitle: "Pre-order, In-order, Post-order, and BFS Level-Order Explained",
          content: "A Binary Tree is a hierarchical non-linear data structure where each node has at most two children ('left' and 'right').\n\nDepth-First Search (DFS) Traversal Orders:\n1. Pre-Order (Root -> Left -> Right): Used for cloning trees, expression prefix notation, and serialization.\n2. In-Order (Left -> Root -> Right): Produces sorted ascending output in a Binary Search Tree.\n3. Post-Order (Left -> Right -> Root): Used for calculating subtree sizes, heights, and bottom-up tree deletion.\n\nBreadth-First Search (BFS) / Level-Order:\n- Visits all nodes level by level from top to bottom using a FIFO Queue.",
          codeSnippet: `// BFS Level Order Traversal (LeetCode 102) in O(N) Time
public static IList<IList<int>> LevelOrder(TreeNode? root)
{
    var result = new List<IList<int>>();
    if (root is null) return result;

    var queue = new Queue<TreeNode>();
    queue.Enqueue(root);

    while (queue.Count > 0)
    {
        int levelSize = queue.Count; // Snapshot nodes at current level
        var currentLevel = new List<int>(levelSize);

        for (int i = 0; i < levelSize; i++)
        {
            var node = queue.Dequeue();
            currentLevel.Add(node.val);
            if (node.left is not null) queue.Enqueue(node.left);
            if (node.right is not null) queue.Enqueue(node.right);
        }
        result.Add(currentLevel);
    }
    return result;
}`,
          keyTakeaways: [
            "DFS visits deeper nodes first using the recursive call stack or explicit Stack.",
            "BFS visits nodes level-by-level using a FIFO Queue.",
            "Snapshotting 'queue.Count' captures the exact number of nodes on the current level."
          ],
          proTip: "In iterative BFS, always capture 'int levelSize = queue.Count;' BEFORE the for-loop, because enqueueing child nodes changes queue.Count dynamically."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Binary Search Tree (BST) Properties & Validation",
          subtitle: "Enforcing the Strict Subtree Invariant (Left < Root < Right)",
          content: "A Binary Search Tree (BST) is a binary tree with the strict ordering invariant: For every node X, all values in its Left Subtree are strictly smaller than X.val, and all values in its Right Subtree are strictly greater than X.val.\n\nThe Subtree Range Trap:\n- Validating only 'node.left.val < node.val' and 'node.right.val > node.val' is a fatal bug! (A node in the right subtree might have a child smaller than the root).\n- Correct Validation: Pass valid numeric range bounds '[min, max]' down the recursion.",
          codeSnippet: `// Correct BST Invariant Checking
public bool IsValidBST(TreeNode? root, long min = long.MinValue, long max = long.MaxValue)
{
    if (root is null) return true;
    // Current node must be strictly within (min, max) bounds:
    if (root.val <= min || root.val >= max) return false;

    // Left child upper bound is root.val; Right child lower bound is root.val
    return IsValidBST(root.left, min, root.val) && IsValidBST(root.right, root.val, max);
}`,
          keyTakeaways: [
            "A BST guarantees that all nodes in the left subtree are smaller than the parent, and all nodes in right subtree are larger.",
            "In-order traversal of a BST generates a monotonically increasing sorted sequence.",
            "Pass long integer boundaries to prevent overflow when tree contains 'int.MinValue' or 'int.MaxValue'."
          ],
          proTip: "Search, insertion, and deletion in a balanced BST run in O(log N) time, but degrade to O(N) in skewed/degenerate trees."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Lowest Common Ancestor (LCA) in BST & General Trees",
          subtitle: "Finding the Deepest Common Ancestral Split Node",
          content: "The Lowest Common Ancestor (LCA) of two nodes 'p' and 'q' is the deepest node in the tree that has both 'p' and 'q' as descendants.\n\n1. LCA in a BST (LeetCode 235) in O(H) Time:\n- If both 'p.val' and 'q.val' are smaller than 'root.val', search left.\n- If both are greater than 'root.val', search right.\n- Otherwise, the split occurs at 'root', making 'root' the LCA!\n\n2. LCA in a General Binary Tree (LeetCode 236) in O(N) Time:\n- Post-order bottom-up search returning non-null nodes.",
          codeSnippet: `// LCA in a Binary Search Tree (O(Height) Time, O(1) Space)
public static TreeNode? LowestCommonAncestorBST(TreeNode? root, TreeNode p, TreeNode q)
{
    while (root is not null)
    {
        if (p.val < root.val && q.val < root.val) root = root.left;
        else if (p.val > root.val && q.val > root.val) root = root.right;
        else return root; // Split point found!
    }
    return null;
}`,
          keyTakeaways: [
            "LCA in BST is solved iteratively in O(H) time and O(1) space by following the value split point.",
            "LCA in general trees uses bottom-up post-order recursion in O(N) time.",
            "LCA is fundamental for finding shortest paths between nodes in tree networks."
          ],
          proTip: "In general binary tree LCA, if one target node is an ancestor of the other, the algorithm returns that ancestor immediately without scanning the rest of the tree."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Tree Height, Depth & Maximum Path Sum",
          subtitle: "Bottom-Up Post-Order State Propagation",
          content: "Calculating global tree properties (like Diameter or Maximum Path Sum) requires computing local subtree values and updating a global state.\n\nDiameter of Binary Tree (LeetCode 543):\n- The diameter is the length of the longest path between any two nodes.\n- At each node, the longest path passing through it is: 'LeftHeight + RightHeight'.\n- Return '1 + Math.Max(LeftHeight, RightHeight)' to the parent caller.",
          codeSnippet: `// Diameter of Binary Tree in O(N) Time
public class Solution
{
    private int _maxDiameter = 0;

    public int DiameterOfBinaryTree(TreeNode? root)
    {
        CalculateHeight(root);
        return _maxDiameter;
    }

    private int CalculateHeight(TreeNode? node)
    {
        if (node is null) return 0;
        int left = CalculateHeight(node.left);
        int right = CalculateHeight(node.right);

        _maxDiameter = Math.Max(_maxDiameter, left + right); // Path passing through node
        return 1 + Math.Max(left, right); // Height returned to parent
    }
}`,
          keyTakeaways: [
            "Use post-order bottom-up recursion to compute subtree heights.",
            "Update global answers (Diameter, Max Path Sum) at each node using combined child results.",
            "Returns single-branch values up to parent callers."
          ],
          proTip: "In Binary Tree Maximum Path Sum (LeetCode 124), ignore negative subtree returns by wrapping with 'Math.Max(0, childSum)'."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Tree Serialization & Deserialization",
          subtitle: "Encoding and Reconstructing Arbitrary Hierarchical Graphs",
          content: "Serialization converts a binary tree into a string format for storage/transmission; Deserialization reconstructs the exact tree structure.\n\nPre-Order with Null Sentinel Markers:\n- Traverse tree in Pre-order. Write node value, or write '#' when node is null, separated by commas.\n- Deserialization: Split string by delimiter, store in a Queue, and recursively build nodes.",
          codeSnippet: `// Pre-Order Tree Codec (LeetCode 297)
public class TreeCodec
{
    public string serialize(TreeNode? root)
    {
        var sb = new StringBuilder();
        SerializeHelper(root, sb);
        return sb.ToString();
    }

    private void SerializeHelper(TreeNode? node, StringBuilder sb)
    {
        if (node is null) { sb.Append("#,"); return; }
        sb.Append(node.val).Append(',');
        SerializeHelper(node.left, sb);
        SerializeHelper(node.right, sb);
    }

    public TreeNode? deserialize(string data)
    {
        var queue = new Queue<string>(data.Split(',', StringSplitOptions.RemoveEmptyEntries));
        return DeserializeHelper(queue);
    }

    private TreeNode? DeserializeHelper(Queue<string> queue)
    {
        if (queue.Count == 0) return null;
        string val = queue.Dequeue();
        if (val == \"#\") return null;

        var node = new TreeNode(int.Parse(val));
        node.left = DeserializeHelper(queue);
        node.right = DeserializeHelper(queue);
        return node;
    }
}`,
          keyTakeaways: [
            "Pre-order traversal with explicit null markers ('#') uniquely defines a binary tree.",
            "Queue-based recursive deserialization reconstructs the tree in O(N) time.",
            "Essential for RPC protocols, game state saving, and persistent document storage."
          ],
          proTip: "Without null markers, a single traversal order cannot uniquely reconstruct a tree; you would need both In-order and Pre-order traversals."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What order of traversal produces nodes in strictly sorted ascending order for a valid Binary Search Tree (BST)?", options: ["In-Order Traversal (Left -> Root -> Right)", "Pre-Order Traversal", "Post-Order Traversal", "Level-Order Traversal"], correctAnswer: 0 },
          { id: "q2", question: "What data structure is standard for implementing Breadth-First Search (BFS) Level-Order traversal of a tree?", options: ["FIFO Queue", "LIFO Stack", "Priority Queue", "HashSet"], correctAnswer: 0 },
          { id: "q3", question: "Why is checking only 'node.left.val < node.val' and 'node.right.val > node.val' insufficient to validate a BST?", options: ["A node in the right subtree might have a child whose value is smaller than an ancestral root node", "It throws a null reference exception", "It fails for negative numbers", "It runs in O(N^2)"], correctAnswer: 0 },
          { id: "q4", question: "What is the time complexity of searching for a value in a balanced Binary Search Tree with N nodes?", options: ["O(log N)", "O(1)", "O(N)", "O(N log N)"], correctAnswer: 0 },
          { id: "q5", question: "What is the time complexity of finding the Lowest Common Ancestor in a Binary Search Tree?", options: ["O(Height) / O(log N) for balanced trees", "O(N^2)", "O(1)", "O(N log N)"], correctAnswer: 0 },
          { id: "q6", question: "In Level-Order traversal, why must 'queue.Count' be stored in a variable before the inner loop?", options: ["To iterate over exactly the nodes present on the current level, since child nodes are enqueued dynamically", "To avoid compiler errors", "To free memory", "To reverse the level"], correctAnswer: 0 },
          { id: "q7", question: "What is the Diameter of a Binary Tree?", options: ["The length of the longest path between any two nodes in the tree", "The number of leaf nodes", "The sum of all node values", "The depth of the root"], correctAnswer: 0 },
          { id: "q8", question: "Which traversal order processes child subtrees before processing the parent root node?", options: ["Post-Order Traversal (Left -> Right -> Root)", "Pre-Order Traversal", "In-Order Traversal", "Breadth-First Search"], correctAnswer: 0 },
          { id: "q9", question: "What happens to the search time complexity in a degenerate (completely skewed) Binary Search Tree?", options: ["It degrades to O(N) linear time", "It stays O(log N)", "It becomes O(1)", "It throws an exception"], correctAnswer: 0 },
          { id: "q10", question: "Why are null markers ('#') necessary when serializing a binary tree using pre-order traversal?", options: ["To disambiguate whether a node is a left or right child during reconstruction", "To save disk space", "To speed up string parsing", "To encrypt the tree"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "2. Tries (Prefix Trees) & Pattern Matching",
      detail: "Master retrieval tree data structures: TrieNode architecture with 'Dictionary<char, TrieNode>' and fixed 'TrieNode[26]' arrays, Prefix search ('StartsWith') in O(length) time, Autocomplete search engines, Wildcard pattern search with backtracking (Word Search II / Boggle Solver), and Bitwise Tries for Maximum XOR pair computations.",
      tags: ["Trie", "Prefix Tree", "Autocomplete", "Pattern Matching", "Word Search II", "Bitwise Trie", "Maximum XOR"],
      key: ["TrieNode Architecture", "O(Length) Prefix Search", "Word Search II Backtracking", "Bitwise Trie Max XOR"],
      diff: "med",
      level: "Advanced",
      res: [
        AI("Real-World: Search Engine Autocomplete & Network IP Routing (LPM)",
          "Building an enterprise search bar: As a user types characters into an e-commerce search bar ('ipho...'), the backend must return the top 5 suggested search terms within 5 milliseconds. A Prefix Tree (Trie) loaded with 1,000,000 dictionary words evaluates prefixes in $O(L)$ time (where $L$ is the word length), completely independent of the 1,000,000 word collection size.",
          "Analogy: A Trie is like a phone book organized by spelling paths. To find 'CAR' and 'CAT', you start at the root, follow the branch 'C', then 'A'. From 'A', the tree branches into 'R' (forming 'CAR') and 'T' (forming 'CAT'). The common prefix 'CA' is stored only once, saving massive memory and enabling instant prefix lookups.",
          "// 1. Prefix Tree (Trie) Implementation (LeetCode 208)\npublic class Trie\n{\n    private class TrieNode\n    {\n        public readonly TrieNode[] Children = new TrieNode[26];\n        public bool IsWord = false;\n    }\n\n    private readonly TrieNode _root = new();\n\n    public void Insert(string word)\n    {\n        var curr = _root;\n        foreach (char c in word)\n        {\n            int idx = c - 'a';\n            curr.Children[idx] ??= new TrieNode();\n            curr = curr.Children[idx];\n        }\n        curr.IsWord = true;\n    }\n\n    public bool Search(string word) => FindNode(word)?.IsWord == true;\n    public bool StartsWith(string prefix) => FindNode(prefix) is not null;\n\n    private TrieNode? FindNode(string prefix)\n    {\n        var curr = _root;\n        foreach (char c in prefix)\n        {\n            int idx = c - 'a';\n            if (curr.Children[idx] is null) return null;\n            curr = curr.Children[idx];\n        }\n        return curr;\n    }\n}",
          "Pro tip: In Word Search II (Boggle), optimize your Trie by storing the actual 'string word' directly on leaf nodes ('node.Word = word;') and setting 'node.Word = null;' once found to avoid maintaining duplicate result sets!"),
        DC("Trie Data Structure — GeeksforGeeks", "https://www.geeksforgeeks.org/trie-insert-and-search/", "GeeksforGeeks"),
        YT("Trie Data Structure Explained — NeetCode", "https://www.youtube.com/watch?v=o6563IlSiAo", "NeetCode"),
        RD("Bitwise Trie for Maximum XOR — Codeforces Tutorial", "https://codeforces.com/blog/entry/74888", "Codeforces")
      ],
      prac: [
        EX("Implement Trie - Prefix Tree (LeetCode 208)", "https://leetcode.com/problems/implement-trie-prefix-tree/", "LeetCode", "Data Structure Design"),
        CH("Word Search II (LeetCode 212)", "https://leetcode.com/problems/word-search-ii/", "LeetCode", "Trie + 2D Backtracking")
      ],
      cert: [
        CP("NeetCode 150 — Tries Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Trie Node Architecture & Prefix Sharing",
          subtitle: "Compacting Common String Prefixes into Reusable Graph Branches",
          content: "A Trie (Prefix Tree) is a specialized tree used to store associative arrays where keys are strings.\n\nStructural Properties:\n1. Root Node: Represents an empty string.\n2. Edges / Child Pointers: Represent individual characters.\n3. Shared Prefixes: Words with identical starting substrings (e.g. 'apple', 'app', 'apply') share the exact same node path for 'a' -> 'p' -> 'p'.\n4. 'IsWord' / 'IsEndOfWord' Flag: Distinguishes complete dictionary words from intermediate prefixes.",
          codeSnippet: `// TrieNode with Fixed Array vs Dictionary
public class ArrayTrieNode
{
    public ArrayTrieNode[] Children = new ArrayTrieNode[26]; // Fast O(1) for lowercase 'a'-'z'
    public bool IsWord;
}

public class GenericTrieNode
{
    public Dictionary<char, GenericTrieNode> Children = []; // Flexible for UTF-8 / symbols
    public bool IsWord;
}`,
          keyTakeaways: [
            "Trie search and insert run in O(L) time, where L is the length of the string.",
            "Completely independent of the total number of words stored in the dictionary.",
            "Array-based children provide faster index arithmetic for fixed alphabets."
          ],
          proTip: "If your alphabet is strictly lowercase English letters ('a'-'z'), always use 'TrieNode[26]' over 'Dictionary<char, TrieNode>' for higher performance and less pointer overhead."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Autocomplete & Prefix Query Engines",
          subtitle: "Traversing to Subtree Roots and Collecting Top Matches via DFS",
          content: "Building Autocomplete with a Trie:\n1. Prefix Walk: Traverse down the Trie using the user's typed prefix (e.g. 'cat').\n2. Subtree DFS: If the prefix node exists, initiate a DFS traversal starting from that node to gather all descendants where 'IsWord == true'.\n3. Ranking / Sorting: Store frequency scores on Trie nodes to retrieve the top-K highest ranked completions in O(K) time.",
          codeSnippet: `// Autocomplete Search Helper
public List<string> GetWordsWithPrefix(string prefix)
{
    var results = new List<string>();
    var node = FindNode(prefix);
    if (node is null) return results;

    var sb = new StringBuilder(prefix);
    DfsCollect(node, sb, results);
    return results;
}

private void DfsCollect(TrieNode node, StringBuilder sb, List<string> results)
{
    if (node.IsWord) results.Add(sb.ToString());

    for (int i = 0; i < 26; i++)
    {
        if (node.Children[i] is not null)
        {
            sb.Append((char)('a' + i));
            DfsCollect(node.Children[i], sb, results);
            sb.Length--; // Backtrack character!
        }
    }
}`,
          keyTakeaways: [
            "Prefix search locates the root of all candidate completions in O(L) time.",
            "Subtree DFS extracts matching words efficiently.",
            "StringBuilders with 'sb.Length--' enable zero-allocation backtracking."
          ],
          proTip: "You can cache the Top 3 most frequent words directly on every 'TrieNode' during insertion to make autocomplete queries instantaneous O(L) without running subtree DFS."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Wildcard & Fuzzy Searching with Backtracking",
          subtitle: "Matching Regular Expression '.' Characters in O(26^D) Branching",
          content: "Design Add and Search Words Data Structure (LeetCode 211):\n- Search words where '.' matches any character.\n- When encountering '.', the search branches into all 26 non-null children recursively.\n- If any branch returns true, the wildcard match succeeds.",
          codeSnippet: `// Search with Wildcard '.' Support
public bool SearchWildcard(string word, int index, TrieNode node)
{
    if (index == word.Length) return node.IsWord;
    char c = word[index];

    if (c == '.')
    {
        for (int i = 0; i < 26; i++)
        {
            if (node.Children[i] is not null && SearchWildcard(word, index + 1, node.Children[i]))
                return true;
        }
        return false;
    }
    else
    {
        int idx = c - 'a';
        return node.Children[idx] is not null && SearchWildcard(word, index + 1, node.Children[idx]);
    }
}`,
          keyTakeaways: [
            "Wildcard matching branches across all existing children for '.' tokens.",
            "Backtracking gracefully handles multi-branch character matches.",
            "Enforces base case validation against 'node.IsWord' at the string terminus."
          ],
          proTip: "Always check 'index == word.Length' first before attempting character lookups."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Word Search II (2D Matrix + Trie Backtracking)",
          subtitle: "Optimizing Boggle Board Traversals with Prefix Pruning",
          content: "Word Search II (LeetCode 212):\n- Given an M x N board and a list of words, find all words present on the board.\n- Naive DFS for every word takes O(Words * M * N * 4^L).\n- Trie Optimization: Insert ALL words into a Trie. Run 2D DFS on the board once, advancing through the Trie simultaneously. If current path is not in the Trie, prune the entire search branch immediately!",
          codeSnippet: `// Word Search II Pruning Strategy
private void DfsBoard(char[][] board, int r, int c, TrieNode node, List<string> result)
{
    char ch = board[r][c];
    if (ch == '#' || node.Children[ch - 'a'] is null) return; // Prune!

    node = node.Children[ch - 'a'];
    if (node.Word is not null)
    {
        result.Add(node.Word);
        node.Word = null; // Deduplicate without HashSet!
    }

    board[r][c] = '#'; // Mark visited
    int[] dr = [-1, 1, 0, 0], dc = [0, 0, -1, 1];
    for (int i = 0; i < 4; i++)
    {
        int nr = r + dr[i], nc = c + dc[i];
        if (nr >= 0 && nr < board.Length && nc >= 0 && nc < board[0].Length)
            DfsBoard(board, nr, nc, node, result);
    }
    board[r][c] = ch; // Backtrack!
}`,
          keyTakeaways: [
            "Tries eliminate redundant search branches on 2D grids via prefix pruning.",
            "Storing 'node.Word' directly eliminates string reconstruction overhead.",
            "In-place board mutation with '#' avoids visited boolean 2D array allocations."
          ],
          proTip: "Prune leaf nodes from the Trie after finding a word to accelerate subsequent board searches."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Bitwise Trie & Maximum XOR of Two Numbers",
          subtitle: "Greedy Bit-Level Branching for Maximum XOR Calculations",
          content: "Maximum XOR of Two Numbers in an Array (LeetCode 421):\n- Find the maximum result of 'nums[i] ^ nums[j]' in O(N * 31) time.\n- Build a Bitwise Trie storing the 32-bit binary representations (0 and 1 branches) of all numbers.\n- For each number X, greedily traverse the OPPOSITE bit ('1 - bit') at each position to maximize the XOR sum (since $1 \\oplus 0 = 1$).",
          codeSnippet: `// Bitwise Trie Node for 32-bit Integers
public class BitTrie
{
    private class Node { public Node[] Next = new Node[2]; }
    private readonly Node _root = new();

    public void Insert(int num)
    {
        var curr = _root;
        for (int i = 31; i >= 0; i--)
        {
            int bit = (num >> i) & 1;
            curr.Next[bit] ??= new Node();
            curr = curr.Next[bit];
        }
    }

    public int GetMaxXor(int num)
    {
        var curr = _root;
        int maxXor = 0;
        for (int i = 31; i >= 0; i--)
        {
            int bit = (num >> i) & 1;
            int oppBit = 1 - bit;
            if (curr.Next[oppBit] is not null)
            {
                maxXor |= (1 << i); // Opposite bit exists, set 1 in result!
                curr = curr.Next[oppBit];
            }
            else curr = curr.Next[bit];
        }
        return maxXor;
    }
}`,
          keyTakeaways: [
            "Bitwise Tries store binary bit streams with branching factor of 2 (0 and 1).",
            "Finds maximum XOR pairs in O(N * 32) time instead of O(N^2).",
            "Greedy bit decisions from Most Significant Bit (MSB) to LSB maximize integer magnitude."
          ],
          proTip: "Bitwise Tries are extensively used in IP routing tables (Longest Prefix Match) and cryptographic network routers."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the time complexity of searching for a word of length L in a Trie containing N words?", options: ["O(L)", "O(N)", "O(N * L)", "O(log N)"], correctAnswer: 0 },
          { id: "q2", question: "What does the root node of a standard Trie represent?", options: ["An empty prefix string", "The first word added", "The letter 'a'", "The length of the dictionary"], correctAnswer: 0 },
          { id: "q3", question: "Why is a fixed 'TrieNode[26]' array faster than a 'Dictionary<char, TrieNode>' for lowercase English letters?", options: ["Array indexing 'c - 'a'' executes in a single CPU instruction without hash calculations or bucket lookups", "Arrays use less memory", "Dictionaries do not support characters", "The compiler converts arrays into binary trees"], correctAnswer: 0 },
          { id: "q4", question: "In a Trie, how do words like 'cat', 'car', and 'card' share memory?", options: ["They share the identical node path for characters 'c' and 'a'", "They are stored in a linked list", "They are compressed using zip", "They are hashed together"], correctAnswer: 0 },
          { id: "q5", question: "In Word Search II, how does using a Trie improve performance over searching each word individually on a 2D board?", options: ["It allows simultaneous multi-word search with instant prefix pruning for dead-end board paths", "It eliminates recursion", "It flattens the 2D board to 1D", "It uses multithreading"], correctAnswer: 0 },
          { id: "q6", question: "What is the branching factor of a Bitwise Trie used for integer XOR operations?", options: ["2 (bit 0 and bit 1)", "26", "10", "32"], correctAnswer: 0 },
          { id: "q7", question: "How does a Bitwise Trie achieve maximum XOR for a given number?", options: ["By greedily choosing the opposite bit (1 - bit) at each level starting from the Most Significant Bit (MSB)", "By sorting the bits", "By adding numbers together", "By shifting bits left"], correctAnswer: 0 },
          { id: "q8", question: "What is the primary function of the 'IsWord' boolean flag on a TrieNode?", options: ["To distinguish a completed valid dictionary word from an intermediate prefix", "To lock the node for thread safety", "To count word length", "To delete the node"], correctAnswer: 0 },
          { id: "q9", question: "What technique allows zero-allocation string backtracking when traversing a Trie for autocomplete?", options: ["StringBuilder with 'sb.Length--' on return", "Creating 'new string()' on each step", "Converting to char[] arrays", "Using string concatenation"], correctAnswer: 0 },
          { id: "q10", question: "What is the time complexity to insert N words of average length L into a Trie?", options: ["O(N * L)", "O(N log N)", "O(L^2)", "O(N^2)"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "3. Heaps, Priority Queues & Top-K Patterns",
      detail: "Master binary heaps and priority queues: Array-based complete binary heap math (Parent: '(i-1)/2', Left: '2*i+1', Right: '2*i+2'), Sift-Up and Sift-Down operations in O(log n), Build-Heap in O(n) linear time, .NET 6+ 'PriorityQueue<TElement, TPriority>' API, Top-K Frequent Elements, Merge K Sorted Lists, Task Scheduling with Cool-down, and Continuous Median Tracking with dual Min/Max Heaps.",
      tags: ["Heap", "PriorityQueue", "Min-Heap", "Max-Heap", "Top-K", "Merge K Sorted", "Find Median from Stream"],
      key: ["Array-Based Binary Heap Math", "Build-Heap O(N) Proof", "PriorityQueue<TElement, TPriority>", "Dual-Heap Continuous Median"],
      diff: "med",
      level: "Intermediate",
      res: [
        AI("Real-World: Real-Time Event Scheduling & Emergency Room Triage Engines",
          "Building an emergency medical triage dispatch system: Patients arriving at a hospital are assigned severity triage scores (1 = Cardiac Arrest, 5 = Minor Scratch). An array-based Min-Heap Priority Queue ensures the most critical patient is dequeued in $O(1)$ time, with patient updates and admissions re-balancing the tree in $O(\\log N)$ time across thousands of simultaneous cases.",
          "Analogy: A Priority Queue is like an emergency room triage waiting area. Even if someone with a sprained ankle arrived at 8:00 AM (FIFO queue would serve them first), a patient arriving with a heart attack at 8:30 AM jumps immediately to the front of the line because of higher priority score.",
          "// 1. Top K Frequent Elements (LeetCode 347) using C# PriorityQueue\npublic static int[] TopKFrequent(int[] nums, int k)\n{\n    var freq = new Dictionary<int, int>();\n    foreach (int x in nums) freq[x] = freq.GetValueOrDefault(x, 0) + 1;\n\n    // Min-Heap ordered by frequency\n    var minHeap = new PriorityQueue<int, int>();\n\n    foreach (var (val, count) in freq)\n    {\n        minHeap.Enqueue(val, count);\n        if (minHeap.Count > k)\n            minHeap.Dequeue(); // Evict lowest frequency element in O(log k)!\n    }\n\n    int[] result = new int[k];\n    for (int i = 0; i < k; i++) result[i] = minHeap.Dequeue();\n    return result;\n}\n\n// 2. Find Median from Data Stream (LeetCode 295) with Dual Heaps\npublic class MedianFinder\n{\n    private readonly PriorityQueue<int, int> _small = new(); // Max-heap (invert priority)\n    private readonly PriorityQueue<int, int> _large = new(); // Min-heap\n\n    public void AddNum(int num)\n    {\n        _small.Enqueue(num, -num); // Max-heap behavior\n        int maxOfSmall = _small.Dequeue();\n        _large.Enqueue(maxOfSmall, maxOfSmall);\n\n        if (_large.Count > _small.Count)\n        {\n            int minOfLarge = _large.Dequeue();\n            _small.Enqueue(minOfLarge, -minOfLarge);\n        }\n    }\n\n    public double FindMedian() =>\n        _small.Count > _large.Count ? _small.Peek() : (_small.Peek() + _large.Peek()) / 2.0;\n}",
          "Pro tip: In C# .NET 6+, 'PriorityQueue<TElement, TPriority>' is a MIN-HEAP by default. To create a MAX-HEAP, either pass a custom comparer 'Comparer<int>.Create((a, b) => b.CompareTo(a))' or negate the numeric priority on enqueue ('queue.Enqueue(val, -priority)')."),
        DC("C# PriorityQueue<TElement, TPriority> Class — Microsoft Learn", "https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.priorityqueue-2", "Microsoft"),
        YT("Heaps & Priority Queues Visualized — NeetCode", "https://www.youtube.com/watch?v=t0Cq6tVNRBA", "NeetCode"),
        RD("Binary Heap Operations & Time Complexity — GeeksforGeeks", "https://www.geeksforgeeks.org/binary-heap/", "GeeksforGeeks")
      ],
      prac: [
        EX("Kth Largest Element in a Stream (LeetCode 703)", "https://leetcode.com/problems/kth-largest-element-in-a-stream/", "LeetCode", "Min-Heap"),
        CH("Merge k Sorted Lists (LeetCode 23)", "https://leetcode.com/problems/merge-k-sorted-lists/", "LeetCode", "Heap + Linked List")
      ],
      cert: [
        CP("NeetCode 150 — Heap / Priority Queue Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Binary Heap Math & Array Representations",
          subtitle: "Mapping Complete Binary Trees into Flat Memory Arrays without Pointers",
          content: "A Binary Heap is a complete binary tree stored inside a flat array that satisfies the Heap Property.\n\nArray Index Arithmetic (0-indexed):\n- Parent of node at index 'i': '(i - 1) / 2'.\n- Left Child of node at index 'i': '2 * i + 1'.\n- Right Child of node at index 'i': '2 * i + 2'.\n\nMin-Heap vs Max-Heap Property:\n- Min-Heap: 'arr[parent] <= arr[child]' for all nodes. The smallest element is always at 'arr[0]'.\n- Max-Heap: 'arr[parent] >= arr[child]' for all nodes. The largest element is always at 'arr[0]'.",
          codeSnippet: `// Array-Based Min-Heap Sift-Up (Bubble Up) & Sift-Down (Sink Down)
private void SiftUp(int i)
{
    while (i > 0)
    {
        int parent = (i - 1) / 2;
        if (_heap[i] < _heap[parent])
        {
            (_heap[i], _heap[parent]) = (_heap[parent], _heap[i]);
            i = parent;
        }
        else break;
    }
}

private void SiftDown(int i)
{
    while (2 * i + 1 < _count)
    {
        int left = 2 * i + 1, right = 2 * i + 2;
        int smallest = (right < _count && _heap[right] < _heap[left]) ? right : left;

        if (_heap[smallest] < _heap[i])
        {
            (_heap[i], _heap[smallest]) = (_heap[smallest], _heap[i]);
            i = smallest;
        }
        else break;
    }
}`,
          keyTakeaways: [
            "Complete binary trees map directly to arrays with zero pointer overhead.",
            "Index formulas enable O(1) arithmetic navigation between parents and children.",
            "Sift-up and Sift-down operations take O(log N) worst-case time."
          ],
          proTip: "Storing a heap in a contiguous array provides exceptional CPU L1 cache locality compared to pointer-linked binary trees."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: The O(N) Build-Heap (Heapify) Proof",
          subtitle: "Why Building a Heap Bottom-Up Runs in Linear Time, Not O(N log N)",
          content: "Given an unsorted array of N elements, we can transform it into a valid heap in $O(N)$ linear time using bottom-up Heapify.\n\nWhy It Is O(N) (Mathematical Proof):\n- Half the nodes are leaves (height 0) and require 0 sift-downs.\n- A quarter of nodes are at height 1 (at most 1 sift-down).\n- An eighth of nodes are at height 2 (at most 2 sift-downs).\n- Total Work: $\\sum_{h=0}^{\\log N} \\frac{N}{2^{h+1}} \\times h = N \\sum_{h=0}^{\\infty} \\frac{h}{2^{h+1}} = N \\times 1 = O(N)$ linear time!",
          codeSnippet: `// Linear O(N) Build-Heap Algorithm
public static void BuildHeap(int[] arr)
{
    int n = arr.Length;
    // Start from the last non-leaf node: (n / 2) - 1 down to 0
    for (int i = (n / 2) - 1; i >= 0; i--)
    {
        HeapifyDown(arr, n, i);
    }
}`,
          keyTakeaways: [
            "Bottom-up heap construction runs in strict O(N) linear time.",
            "Most nodes reside near the bottom of the tree with negligible sift-down distance.",
            "Starting from '(N / 2) - 1' skips all leaf nodes."
          ],
          proTip: "Building a heap by calling 'Enqueue' N times takes O(N log N), whereas batch 'BuildHeap' takes O(N)."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: .NET 6+ PriorityQueue<TElement, TPriority>",
          subtitle: "Modern High-Performance Generic Priority Queues in C#",
          content: "Prior to .NET 6, C# lacked a native PriorityQueue. .NET 6 introduced 'System.Collections.Generic.PriorityQueue<TElement, TPriority>'.\n\nCore Methods:\n- 'Enqueue(element, priority)': Inserts element in O(log N) time.\n- 'Dequeue()': Removes and returns the element with minimal priority in O(log N) time.\n- 'Peek()': Inspects the highest priority element in O(1) time.\n- 'EnqueueDequeue(element, priority)': Optimized single-pass replacement in O(log N) time.",
          codeSnippet: `// C# PriorityQueue Usage with Custom Comparer
// Max-Heap: Custom reverse comparer for integers
var maxHeap = new PriorityQueue<string, int>(Comparer<int>.Create((a, b) => b.CompareTo(a)));

maxHeap.Enqueue(\"LowPriorityTask\", 10);
maxHeap.Enqueue(\"CriticalTask\", 100);
maxHeap.Enqueue(\"MediumTask\", 50);

string top = maxHeap.Dequeue(); // Returns \"CriticalTask\" (Priority 100)!`,
          keyTakeaways: [
            "C# 'PriorityQueue<TElement, TPriority>' separates the payload item from its numeric priority.",
            "Default behavior is a Min-Heap (smallest priority number is dequeued first).",
            "Use custom 'IComparer<TPriority>' for complex or descending orderings."
          ],
          proTip: "Use 'EnqueueDequeue' instead of calling 'Dequeue()' followed by 'Enqueue()' to perform a single $O(\\log N)$ sift-down pass."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: The Top-K Elements Pattern (O(N log K))",
          subtitle: "Min-Heap Sizing Trick to Maintain the K Largest Elements",
          content: "Finding the Top K largest elements in an unsorted stream of N elements.\n\nMin-Heap Optimization:\n- Maintain a Min-Heap of size at most K.\n- For every incoming number X:\n  • Enqueue X into the min-heap.\n  • If heap count exceeds K, dequeue the smallest element ('minHeap.Dequeue()').\n- After scanning all N elements, the min-heap holds the K largest elements!\n- Time Complexity: $O(N \\log K)$ time and $O(K)$ space.",
          codeSnippet: `// Kth Largest Element in a Stream (LeetCode 703)
public class KthLargest
{
    private readonly int _k;
    private readonly PriorityQueue<int, int> _minHeap = new();

    public KthLargest(int k, int[] nums)
    {
        _k = k;
        foreach (int num in nums) Add(num);
    }

    public int Add(int val)
    {
        _minHeap.Enqueue(val, val);
        if (_minHeap.Count > _k) _minHeap.Dequeue();
        return _minHeap.Peek(); // K-th largest is always the root of the min-heap!
    }
}`,
          keyTakeaways: [
            "A Min-Heap of size K evicts smaller numbers, retaining the K largest items.",
            "Reduces space complexity from O(N) to O(K) and time to O(N log K).",
            "Ideal for streaming architectures with unbounded data volume."
          ],
          proTip: "To find the K SMALLEST elements, use a MAX-HEAP of size K!"
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Continuous Median & Merge K Sorted Streams",
          subtitle: "Dual Balanced Heaps and Multi-Stream K-Way Merging",
          content: "1. Merge K Sorted Lists (LeetCode 23):\n- Insert the head node of all K lists into a Min-Heap ($O(K)$ space).\n- Dequeue the minimum node, attach to result list, and enqueue its 'next' node into the heap.\n- Total time: $O(N \\log K)$, where N is the total number of nodes across all lists.\n\n2. Dual-Heap Continuous Median (LeetCode 295):\n- Split numbers into two halves: Max-Heap holds the smaller half; Min-Heap holds the larger half.\n- Keep heaps balanced in size ($|Size_1 - Size_2| \\le 1$).\n- Finding median takes pure $O(1)$ time by peeking the heap tops!",
          codeSnippet: `// Merge K Sorted Linked Lists in O(N log K) Time
public static ListNode? MergeKLists(ListNode[] lists)
{
    var minHeap = new PriorityQueue<ListNode, int>();
    foreach (var node in lists)
        if (node is not null) minHeap.Enqueue(node, node.val);

    var dummy = new ListNode(0);
    var tail = dummy;

    while (minHeap.Count > 0)
    {
        var smallest = minHeap.Dequeue();
        tail.next = smallest;
        tail = tail.next;

        if (smallest.next is not null)
            minHeap.Enqueue(smallest.next, smallest.next.val);
    }
    return dummy.next;
}`,
          keyTakeaways: [
            "K-Way merging scales to N items across K streams in O(N log K) time.",
            "Dual Heaps (Max-Heap + Min-Heap) track running medians in O(1) time and O(log N) insertion.",
            "Priority queues form the computational backbone for external merge-sorts."
          ],
          proTip: "Dual heap median tracking is used in financial algorithmic trading to calculate moving volatility medians in real time."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "In a 0-indexed array-based binary heap, what is the formula to find the Left Child of a node at index 'i'?", options: ["2 * i + 1", "2 * i", "2 * i + 2", "(i - 1) / 2"], correctAnswer: 0 },
          { id: "q2", question: "What is the time complexity of building a binary heap from an unsorted array of N elements using bottom-up Heapify?", options: ["O(N)", "O(N log N)", "O(N^2)", "O(log N)"], correctAnswer: 0 },
          { id: "q3", question: "By default, what type of heap does C# .NET 'PriorityQueue<TElement, TPriority>' implement?", options: ["Min-Heap (smallest priority dequeued first)", "Max-Heap", "Fibonacci Heap", "Binomial Heap"], correctAnswer: 0 },
          { id: "q4", question: "What is the time complexity of finding the Top K largest elements in a stream of N numbers using a Min-Heap of size K?", options: ["O(N log K)", "O(N log N)", "O(N * K)", "O(K)"], correctAnswer: 0 },
          { id: "q5", question: "What is the time complexity to Peek the minimum element in a Min-Heap?", options: ["O(1)", "O(log N)", "O(N)", "O(N log N)"], correctAnswer: 0 },
          { id: "q6", question: "In the Dual-Heap Continuous Median algorithm, which two heaps are maintained in balance?", options: ["A Max-Heap for the smaller half of numbers, and a Min-Heap for the larger half", "Two Min-Heaps", "Two Max-Heaps", "A Stack and a Queue"], correctAnswer: 0 },
          { id: "q7", question: "What is the worst-case time complexity of inserting an element into a Binary Heap of size N?", options: ["O(log N)", "O(1)", "O(N)", "O(N log N)"], correctAnswer: 0 },
          { id: "q8", question: "What is the time complexity of merging K sorted linked lists containing a total of N nodes using a Min-Heap?", options: ["O(N log K)", "O(N * K)", "O(N^2)", "O(K log N)"], correctAnswer: 0 },
          { id: "q9", question: "In an array representation of a binary heap with N elements, at what index does the last non-leaf node reside?", options: ["(N / 2) - 1", "N - 1", "0", "N / 2"], correctAnswer: 0 },
          { id: "q10", question: "How can you configure a C# PriorityQueue to act as a Max-Heap without changing data signs?", options: ["Pass 'Comparer<TPriority>.Create((a, b) => b.CompareTo(a))' into the constructor", "Set MaxCapacity = true", "Use Stack instead", "Reverse the array"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "4. Graph Foundations, BFS, DFS & Topological Sort",
      detail: "Master fundamental graph representations and graph algorithms: Adjacency List vs Adjacency Matrix memory trade-offs, Graph modeling (Directed, Undirected, Weighted, DAGs), Breadth-First Search (Shortest path in unweighted graphs), Depth-First Search (Connected components & Number of Islands), Cycle detection (3-color DFS & Union-Find), and Topological Sort (Kahn's In-Degree Algorithm & DFS Post-Order for Course Schedule).",
      tags: ["Graph", "BFS", "DFS", "Adjacency List", "Topological Sort", "Kahn's Algorithm", "Connected Components", "Cycle Detection"],
      key: ["Adjacency List vs Matrix", "BFS Shortest Path", "DFS Connected Components", "Kahn's In-Degree Algorithm"],
      diff: "med",
      level: "Advanced",
      res: [
        AI("Real-World: Package Dependency Resolution & Social Network Degrees of Separation",
          "Building NuGet / npm package dependency managers: When installing a library with 50 transitive dependencies ('Newtonsoft.Json', 'Serilog', etc.), circular dependencies ('A -> B -> A') will freeze the build. Modeling packages as a Directed Acyclic Graph (DAG) and running 'Kahn's Topological Sort' determines the exact compilation order in $O(V + E)$ time and detects dependency deadlocks instantly.",
          "Analogy: A Graph is like a subway transit map. Stations are Vertices (Nodes), and subway tracks between stations are Edges. BFS is like water flooding through the subway tunnels—it reaches all stations 1 stop away first, then 2 stops away, guaranteeing the shortest route in unweighted networks.",
          "// 1. Number of Islands (LeetCode 200) in O(M * N) Time\npublic static int NumIslands(char[][] grid)\n{\n    int count = 0;\n    for (int r = 0; r < grid.Length; r++)\n    {\n        for (int c = 0; c < grid[0].Length; c++)\n        {\n            if (grid[r][c] == '1')\n            {\n                count++;\n                DfsSinkIsland(grid, r, c);\n            }\n        }\n    }\n    return count;\n}\n\nprivate static void DfsSinkIsland(char[][] grid, int r, int c)\n{\n    if (r < 0 || r >= grid.Length || c < 0 || c >= grid[0].Length || grid[r][c] != '1') return;\n    grid[r][c] = '0'; // Sink visited land to water!\n    DfsSinkIsland(grid, r + 1, c);\n    DfsSinkIsland(grid, r - 1, c);\n    DfsSinkIsland(grid, r, c + 1);\n    DfsSinkIsland(grid, r, c - 1);\n}\n\n// 2. Course Schedule - Topological Sort / Cycle Detection (LeetCode 207)\npublic static bool CanFinish(int numCourses, int[][] prerequisites)\n{\n    var adj = new List<int>[numCourses];\n    for (int i = 0; i < numCourses; i++) adj[i] = [];\n    int[] inDegree = new int[numCourses];\n\n    foreach (var edge in prerequisites)\n    {\n        adj[edge[1]].Add(edge[0]); // edge[1] -> edge[0]\n        inDegree[edge[0]]++;\n    }\n\n    var queue = new Queue<int>();\n    for (int i = 0; i < numCourses; i++)\n        if (inDegree[i] == 0) queue.Enqueue(i);\n\n    int resolvedCourses = 0;\n    while (queue.Count > 0)\n    {\n        int curr = queue.Dequeue();\n        resolvedCourses++;\n        foreach (int neighbor in adj[curr])\n        {\n            if (--inDegree[neighbor] == 0)\n                queue.Enqueue(neighbor);\n        }\n    }\n    return resolvedCourses == numCourses; // If equal, no cycle exists!\n}",
          "Pro tip: For grid-based graph problems (like Number of Islands), modify the grid in-place (e.g. set 'grid[r][c] = '0'') to mark visited cells rather than allocating a separate 'bool[M, N]' matrix, saving 50% RAM and improving cache performance."),
        DC("Graph Data Structure and Algorithms — GeeksforGeeks", "https://www.geeksforgeeks.org/graph-data-structure-and-algorithms/", "GeeksforGeeks"),
        YT("Graph Algorithms In Depth — NeetCode", "https://www.youtube.com/watch?v=tWVWeAqZ0WU", "NeetCode"),
        RD("Topological Sorting & Kahn's Algorithm — Wikipedia", "https://en.wikipedia.org/wiki/Topological_sorting", "Wikipedia")
      ],
      prac: [
        EX("Number of Islands (LeetCode 200)", "https://leetcode.com/problems/number-of-islands/", "LeetCode", "DFS Grid Traversal"),
        CH("Course Schedule (LeetCode 207)", "https://leetcode.com/problems/course-schedule/", "LeetCode", "Topological Sort / Kahn's")
      ],
      cert: [
        CP("NeetCode 150 — Graphs Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Graph Anatomy & Representations",
          subtitle: "Adjacency Lists vs Adjacency Matrices and Space Complexity",
          content: "A Graph $G = (V, E)$ consists of a set of Vertices $V$ and a set of Edges $E$.\n\nRepresentation Comparison:\n1. Adjacency List ('Dictionary<int, List<int>>' or 'List<int>[]'):\n   - Space Complexity: $O(V + E)$.\n   - Best for Sparse Graphs (where $E \\ll V^2$). Iterating neighbors takes $O(deg(V))$ time.\n2. Adjacency Matrix ('bool[V, V]'):\n   - Space Complexity: $O(V^2)$.\n   - Best for Dense Graphs. Checking if edge $(u, v)$ exists takes $O(1)$ constant time.",
          codeSnippet: `// Constructing an Adjacency List in C#
public static List<int>[] BuildGraph(int numVertices, int[][] edges)
{
    var graph = new List<int>[numVertices];
    for (int i = 0; i < numVertices; i++) graph[i] = [];

    foreach (var edge in edges)
    {
        int u = edge[0], v = edge[1];
        graph[u].Add(v); // Directed edge u -> v
        // graph[v].Add(u); // Uncomment for undirected graph
    }
    return graph;
}`,
          keyTakeaways: [
            "Adjacency Lists use O(V + E) memory and are optimal for sparse graphs.",
            "Adjacency Matrices use O(V^2) memory and allow O(1) edge lookups.",
            "Always choose Adjacency Lists in technical interviews unless graph density is guaranteed near 100%."
          ],
          proTip: "Use 'List<int>[]' indexed by vertex ID instead of 'Dictionary<int, List<int>>' whenever vertex IDs are consecutive integers 0 to V-1."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Breadth-First Search (BFS) & Shortest Path",
          subtitle: "Level-by-Level Graph Exploration in O(V + E) Time",
          content: "Breadth-First Search (BFS) traverses a graph layer by layer using a FIFO Queue.\n\nGuaranteed Shortest Path in Unweighted Graphs:\n- Because BFS visits all vertices at distance 1 before distance 2, the first time a target vertex is reached, the path length is guaranteed to be the absolute shortest possible!\n\nVisited State Tracking:\n- Unlike trees, graphs contain cycles. You MUST mark vertices as 'visited' the moment they are ENQUEUED (not dequeued) to prevent duplicate processing.",
          codeSnippet: `// Shortest Path in Unweighted Graph via BFS
public static int ShortestPath(List<int>[] graph, int start, int target)
{
    var queue = new Queue<int>();
    var visited = new HashSet<int>();

    queue.Enqueue(start);
    visited.Add(start);
    int distance = 0;

    while (queue.Count > 0)
    {
        int levelSize = queue.Count;
        for (int i = 0; i < levelSize; i++)
        {
            int curr = queue.Dequeue();
            if (curr == target) return distance;

            foreach (int neighbor in graph[curr])
            {
                if (visited.Add(neighbor)) // Returns true if newly added!
                    queue.Enqueue(neighbor);
            }
        }
        distance++;
    }
    return -1; // Unreachable
}`,
          keyTakeaways: [
            "BFS finds the shortest path in unweighted graphs in O(V + E) time.",
            "Always mark nodes as visited immediately upon enqueuing.",
            "Uses a FIFO queue to guarantee radial wave-front exploration."
          ],
          proTip: "In C#, 'visited.Add(node)' returns a boolean indicating whether the element was successfully added, allowing you to combine check and insert into one line."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Depth-First Search (DFS) & Connected Components",
          subtitle: "Recursive Island Sinking and Component Exploration",
          content: "Depth-First Search (DFS) explores as deep as possible along each branch before backtracking.\n\nConnected Components Algorithm:\n1. Maintain a global 'visited' array.\n2. Iterate through all vertices 0 to $V-1$. If vertex 'i' is unvisited, increment 'componentCount++' and trigger a full DFS to explore and mark all reachable vertices in that component.",
          codeSnippet: `// Max Area of Island (LeetCode 695) via DFS
public static int MaxAreaOfIsland(int[][] grid)
{
    int maxArea = 0;
    for (int r = 0; r < grid.Length; r++)
        for (int c = 0; c < grid[0].Length; c++)
            if (grid[r][c] == 1)
                maxArea = Math.Max(maxArea, DfsArea(grid, r, c));
    return maxArea;
}

private static int DfsArea(int[][] grid, int r, int c)
{
    if (r < 0 || r >= grid.Length || c < 0 || c >= grid[0].Length || grid[r][c] == 0) return 0;
    grid[r][c] = 0; // Mark visited

    return 1 + DfsArea(grid, r + 1, c) + DfsArea(grid, r - 1, c)
             + DfsArea(grid, r, c + 1) + DfsArea(grid, r, c - 1);
}`,
          keyTakeaways: [
            "DFS explores entire connected components via recursive stack frames.",
            "Connected components on grids can be counted by triggering DFS on unvisited land cells.",
            "Space complexity is bounded by the recursion stack depth (O(V))."
          ],
          proTip: "For massive grids (e.g. 1,000 x 1,000), deep recursion may trigger a StackOverflowException; use an explicit iterative 'Stack<ValueTuple<int, int>>' if stack depth is a risk."
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Cycle Detection in Directed & Undirected Graphs",
          subtitle: "3-Color DFS States (White, Gray, Black) vs Parent Tracking",
          content: "Detecting cycles prevents deadlocks and invalid dependencies.\n\n1. Undirected Graphs:\n- Cycle exists if DFS encounters an already-visited neighbor that is NOT the immediate parent node.\n\n2. Directed Graphs (3-Color DFS / Back-Edge Detection):\n- Color 0 (White / Unvisited): Node not yet seen.\n- Color 1 (Gray / Visiting): Node is currently in the active recursive call stack.\n- Color 2 (Black / Visited): Node and all its descendants have been fully processed.\n- A cycle exists if and only if DFS encounters a GRAY node (a Back-Edge to an active ancestor)!",
          codeSnippet: `// 3-Color Cycle Detection in Directed Graphs
public static bool HasCycleDirected(List<int>[] graph, int numVertices)
{
    int[] state = new int[numVertices]; // 0 = Unvisited, 1 = Visiting (Gray), 2 = Visited (Black)

    for (int i = 0; i < numVertices; i++)
        if (state[i] == 0 && DfsCheckCycle(graph, i, state)) return true;

    return false;
}

private static bool DfsCheckCycle(List<int>[] graph, int node, int[] state)
{
    state[node] = 1; // Mark Gray (currently in recursion stack)
    foreach (int neighbor in graph[node])
    {
        if (state[neighbor] == 1) return true; // Back-edge cycle detected!
        if (state[neighbor] == 0 && DfsCheckCycle(graph, neighbor, state)) return true;
    }
    state[node] = 2; // Mark Black (fully processed)
    return false;
}`,
          keyTakeaways: [
            "Undirected cycle detection checks if a visited neighbor is not the parent.",
            "Directed cycle detection requires 3-color states to identify back-edges in the active call stack.",
            "Runs in O(V + E) time."
          ],
          proTip: "A directed graph has a valid topological ordering IF AND ONLY IF it contains no cycles (is a DAG)."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Topological Sort (Kahn's Algorithm & DFS Post-Order)",
          subtitle: "Linearizing Dependency Graphs for Execution Schedulers",
          content: "Topological Sort linearly orders vertices of a Directed Acyclic Graph (DAG) such that for every directed edge $u \\to v$, $u$ comes before $v$.\n\nKahn's Algorithm (BFS In-Degree):\n1. Compute the In-Degree (number of incoming edges) for all vertices.\n2. Enqueue all vertices with In-Degree = 0 (tasks with no prerequisites).\n3. While queue is not empty: Dequeue vertex $u$, add to topological order, and decrement the in-degree of all its outgoing neighbors. If a neighbor reaches in-degree = 0, enqueue it.\n4. If the resolved list size equals $V$, a valid order exists; otherwise, a cycle is present!",
          codeSnippet: `// Course Schedule II (LeetCode 210) - Return Full Order via Kahn's Algorithm
public static int[] FindOrder(int numCourses, int[][] prerequisites)
{
    var adj = new List<int>[numCourses];
    for (int i = 0; i < numCourses; i++) adj[i] = [];
    int[] inDegree = new int[numCourses];

    foreach (var edge in prerequisites)
    {
        adj[edge[1]].Add(edge[0]);
        inDegree[edge[0]]++;
    }

    var queue = new Queue<int>();
    for (int i = 0; i < numCourses; i++)
        if (inDegree[i] == 0) queue.Enqueue(i);

    int[] order = new int[numCourses];
    int index = 0;

    while (queue.Count > 0)
    {
        int curr = queue.Dequeue();
        order[index++] = curr;

        foreach (int neighbor in adj[curr])
            if (--inDegree[neighbor] == 0) queue.Enqueue(neighbor);
    }
    return index == numCourses ? order : [];
}`,
          keyTakeaways: [
            "Topological sorting only exists for Directed Acyclic Graphs (DAGs).",
            "Kahn's algorithm resolves dependencies iteratively using in-degree counters in O(V + E) time.",
            "Detects dependency cycles automatically if resolved count < V."
          ],
          proTip: "Kahn's algorithm is preferred over DFS topological sort because it avoids recursion and naturally outputs elements in forward execution order."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "What is the space complexity of representing a graph with V vertices and E edges using an Adjacency List?", options: ["O(V + E)", "O(V^2)", "O(E^2)", "O(1)"], correctAnswer: 0 },
          { id: "q2", question: "Why does Breadth-First Search (BFS) guarantee finding the shortest path in an unweighted graph?", options: ["It explores vertices in order of increasing distance from the source layer by layer", "It sorts the edges", "It uses recursion", "It tries all permutations"], correctAnswer: 0 },
          { id: "q3", question: "In Kahn's Algorithm for Topological Sort, which vertices are added to the initial BFS queue?", options: ["Vertices with an in-degree of 0 (no incoming prerequisite edges)", "Vertices with the highest out-degree", "Random vertices", "Vertices with cycles"], correctAnswer: 0 },
          { id: "q4", question: "What condition indicates that a directed graph CANNOT be topologically sorted?", options: ["The graph contains at least one directed cycle", "The graph has more than 10 vertices", "The graph is disconnected", "The graph has weighted edges"], correctAnswer: 0 },
          { id: "q5", question: "In 3-color DFS cycle detection for directed graphs, what does encountering a 'Gray' (state 1) vertex signify?", options: ["A back-edge has been detected pointing to an active ancestor in the current recursion stack, confirming a cycle", "The vertex has no neighbors", "The vertex is disconnected", "The algorithm finished successfully"], correctAnswer: 0 },
          { id: "q6", question: "What is the time complexity of BFS and DFS traversals on a graph with V vertices and E edges?", options: ["O(V + E)", "O(V * E)", "O(V^2)", "O(E log V)"], correctAnswer: 0 },
          { id: "q7", question: "When should an Adjacency Matrix be preferred over an Adjacency List?", options: ["When the graph is very dense (E is close to V^2) and instant O(1) edge existence queries are required", "When RAM is extremely limited", "When the graph is a tree", "Always"], correctAnswer: 0 },
          { id: "q8", question: "In grid-based graph algorithms (like Number of Islands), how can memory allocations be avoided?", options: ["By modifying the grid in-place (e.g. setting 'grid[r][c] = '0'') to mark visited cells", "By converting the grid to a string", "By using multi-threading", "By sorting the matrix"], correctAnswer: 0 },
          { id: "q9", question: "What does the term 'DAG' stand for in computer science?", options: ["Directed Acyclic Graph", "Dynamic Array Group", "Data Allocation Grid", "Direct Access Graph"], correctAnswer: 0 },
          { id: "q10", question: "How does Kahn's algorithm detect if a cycle exists in the graph?", options: ["If the total count of dequeued vertices is strictly less than the total number of vertices V", "If the queue becomes empty at the start", "If all in-degrees are positive", "If the array overflows"], correctAnswer: 0 }
        ]
      }
    },
    {
      title: "5. Advanced Graph Algorithms: Dijkstra, Bellman-Ford & Union-Find (DSU)",
      detail: "Master advanced shortest-path and dynamic connectivity algorithms: Dijkstra's Algorithm with PriorityQueues for non-negative weighted graphs in $O((V + E) \\log V)$ time, Bellman-Ford for negative weights and negative cycle detection in $O(V \\times E)$ time, Disjoint Set Union (DSU / Union-Find) with Path Compression & Rank Optimization in near-O(1) inverse Ackermann $\\alpha(N)$ time, Kruskal's Minimum Spanning Tree (MST), and Network Delay Time.",
      tags: ["Dijkstra", "Bellman-Ford", "Union-Find", "DSU", "Path Compression", "Kruskal MST", "Shortest Path", "Inverse Ackermann"],
      key: ["Dijkstra with PriorityQueue", "Bellman-Ford Negative Cycles", "DSU Path Compression & Rank", "Kruskal Minimum Spanning Tree"],
      diff: "hard",
      level: "Advanced",
      res: [
        AI("Real-World: GPS Navigation Routing Engines & Microservice Fault Tolerance Mesh",
          "Building a worldwide road navigation routing service (Google Maps / Waze): Calculating the fastest driving route across 50,000,000 road segments with traffic congestion weights. Dijkstra's Algorithm with an indexed Min-Heap Priority Queue evaluates shortest travel times in $O(E \\log V)$ time. Meanwhile, a Disjoint Set Union (DSU) structure dynamically monitors network bridge connectivity across cloud microservice clusters.",
          "Analogy: Dijkstra's Algorithm is like lighting a spark at a source node in a network of fuses whose lengths correspond to edge weights. The fire travels along the shortest fuses first, igniting each milestone junction at its absolute earliest possible time.",
          "// 1. Dijkstra's Shortest Path Algorithm (LeetCode 743 - Network Delay Time)\npublic static int NetworkDelayTime(int[][] times, int n, int k)\n{\n    var graph = new List<(int neighbor, int weight)>[n + 1];\n    for (int i = 1; i <= n; i++) graph[i] = [];\n    foreach (var t in times) graph[t[0]].Add((t[1], t[2]));\n\n    var dist = new int[n + 1];\n    Array.Fill(dist, int.MaxValue);\n    dist[k] = 0;\n\n    var pq = new PriorityQueue<int, int>();\n    pq.Enqueue(k, 0);\n\n    while (pq.Count > 0)\n    {\n        pq.TryDequeue(out int u, out int currentDist);\n        if (currentDist > dist[u]) continue; // Stale heap entry, skip!\n\n        foreach (var (v, weight) in graph[u])\n        {\n            if (dist[u] + weight < dist[v])\n            {\n                dist[v] = dist[u] + weight; // Relaxation step\n                pq.Enqueue(v, dist[v]);\n            }\n        }\n    }\n\n    int maxDelay = dist.Skip(1).Max();\n    return maxDelay == int.MaxValue ? -1 : maxDelay;\n}\n\n// 2. Disjoint Set Union (DSU) with Path Compression and Union by Rank\npublic class UnionFind(int n)\n{\n    private readonly int[] _parent = Enumerable.Range(0, n).ToArray();\n    private readonly int[] _rank = new int[n];\n    public int Components { get; private set; } = n;\n\n    public int Find(int x)\n    {\n        // Path compression: Flattens tree to direct root!\n        if (_parent[x] != x) _parent[x] = Find(_parent[x]);\n        return _parent[x];\n    }\n\n    public bool Union(int x, int y)\n    {\n        int rootX = Find(x), rootY = Find(y);\n        if (rootX == rootY) return false; // Already connected (Cycle detected!)\n\n        // Union by rank: Attach shorter tree under taller tree\n        if (_rank[rootX] < _rank[rootY]) _parent[rootX] = rootY;\n        else if (_rank[rootX] > _rank[rootY]) _parent[rootY] = rootX;\n        else { _parent[rootY] = rootX; _rank[rootX]++; }\n        Components--;\n        return true;\n    }\n}",
          "Pro tip: In Dijkstra's Algorithm, always check 'if (currentDist > dist[u]) continue;' after dequeuing. Because C# 'PriorityQueue' does not support in-place 'DecreaseKey', multiple distances for the same node will exist in the queue. This check prunes obsolete entries in O(1) time!"),
        DC("Dijkstra's Algorithm — GeeksforGeeks", "https://www.geeksforgeeks.org/dijkstras-shortest-path-algorithm-greedy-algo-7/", "GeeksforGeeks"),
        YT("Dijkstra & Union-Find Visualized — NeetCode", "https://www.youtube.com/watch?v=XEb7_z5dG3c", "NeetCode"),
        RD("Disjoint Set Union Complexity Analysis — CP-Algorithms", "https://cp-algorithms.com/data_structures/disjoint_set_union.html", "CP-Algorithms")
      ],
      prac: [
        EX("Network Delay Time - Dijkstra (LeetCode 743)", "https://leetcode.com/problems/network-delay-time/", "LeetCode", "Dijkstra PriorityQueue"),
        CH("Redundant Connection & Min Cost to Connect Points (LeetCode 684 & 1584)", "https://leetcode.com/problems/min-cost-to-connect-all-points/", "LeetCode", "DSU + Kruskal MST")
      ],
      cert: [
        CP("NeetCode 150 — Advanced Graphs Track", "https://neetcode.io/roadmap", "NeetCode.io", "Certification"),
        CF("Foundational C# Cert FREE", "https://www.freecodecamp.org/learn/foundational-c-sharp-with-microsoft/", "freeCodeCamp", "Certification")
      ],
      bookPages: [
        {
          pageNumber: 1,
          chapterTitle: "Chapter 1: Dijkstra's Algorithm & Edge Relaxation",
          subtitle: "Greedy Shortest Paths in Non-Negative Weighted Graphs",
          content: "Dijkstra's Algorithm finds the shortest path from a single source vertex to all other vertices in a weighted graph with non-negative edge weights.\n\nEdge Relaxation Invariant:\n- For an edge $u \\to v$ with weight $w$: If 'dist[u] + w < dist[v]', we update 'dist[v] = dist[u] + w' and push $(v, dist[v])$ into the Min-Heap.\n\nTime Complexity:\n- Using a Binary Min-Heap / PriorityQueue: $O((V + E) \\log V)$.\n- Why Non-Negative Weights Only: Dijkstra greedily marks nodes as finalized upon dequeue. Negative edge weights invalidate previous minimum distances, causing wrong results.",
          codeSnippet: `// Dijkstra's Core Relaxation Loop
pq.Enqueue(source, 0);
dist[source] = 0;

while (pq.Count > 0)
{
    pq.TryDequeue(out int u, out int d);
    if (d > dist[u]) continue; // Ignore outdated distance

    foreach (var (v, weight) in graph[u])
    {
        if (dist[u] + weight < dist[v])
        {
            dist[v] = dist[u] + weight; // Relax edge
            pq.Enqueue(v, dist[v]);
        }
    }
}`,
          keyTakeaways: [
            "Dijkstra solves single-source shortest path for non-negative weighted graphs in O((V + E) log V) time.",
            "Greedily expands the closest unfinalized vertex.",
            "Prune outdated duplicate queue entries using 'if (d > dist[u]) continue;'."
          ],
          proTip: "If all edge weights are equal to 1, use standard BFS ($O(V + E)$) instead of Dijkstra ($O((V + E) \\log V)$) to save heap sorting overhead."
        },
        {
          pageNumber: 2,
          chapterTitle: "Chapter 2: Bellman-Ford & Negative Weight Cycles",
          subtitle: "Dynamic Programming Relaxation Across All Edges for V-1 Iterations",
          content: "The Bellman-Ford Algorithm solves the single-source shortest path problem in graphs that may contain NEGATIVE edge weights, and detects Negative Cycles.\n\nAlgorithm Mechanics:\n1. Initialize 'dist[source] = 0' and all other distances to $\\infty$.\n2. Relax ALL edges in the graph $V - 1$ times.\n   - Why $V-1$? A simple shortest path without cycles contains at most $V - 1$ edges.\n3. Negative Cycle Check: Run a $V$-th relaxation pass over all edges. If ANY distance can still be relaxed, a Negative Weight Cycle exists!",
          codeSnippet: `// Bellman-Ford in O(V * E) Time
public static bool BellmanFord(int numVertices, int[][] edges, int source, out int[] dist)
{
    dist = new int[numVertices];
    Array.Fill(dist, int.MaxValue);
    dist[source] = 0;

    // 1. Relax all edges V - 1 times
    for (int i = 1; i <= numVertices - 1; i++)
    {
        foreach (var edge in edges)
        {
            int u = edge[0], v = edge[1], w = edge[2];
            if (dist[u] != int.MaxValue && dist[u] + w < dist[v])
                dist[v] = dist[u] + w;
        }
    }

    // 2. Check for negative weight cycles on V-th pass
    foreach (var edge in edges)
    {
        int u = edge[0], v = edge[1], w = edge[2];
        if (dist[u] != int.MaxValue && dist[u] + w < dist[v])
            return false; // Negative cycle detected!
    }
    return true;
}`,
          keyTakeaways: [
            "Bellman-Ford handles graphs with negative edge weights in O(V * E) time.",
            "Guarantees convergence in V - 1 iterations for cycle-free paths.",
            "A successful relaxation on the V-th pass proves the existence of a negative cycle."
          ],
          proTip: "For all-pairs shortest paths in dense graphs, consider Floyd-Warshall's DP algorithm ($O(V^3)$)."
        },
        {
          pageNumber: 3,
          chapterTitle: "Chapter 3: Disjoint Set Union (DSU) & Inverse Ackermann",
          subtitle: "Path Compression and Union by Rank for Dynamic Disjoint Sets",
          content: "Disjoint Set Union (DSU / Union-Find) maintains a collection of disjoint sets and supports two near-instantaneous operations:\n1. 'Find(x)': Identifies the representative root of the set containing element 'x'.\n2. 'Union(x, y)': Merges the sets containing 'x' and 'y'.\n\nTwo Vital Optimizations:\n1. Path Compression: During 'Find(x)', rewrite the parent of every node along the traversal path directly to the root ('_parent[x] = Find(_parent[x])').\n2. Union by Rank / Size: Always attach the shallower tree beneath the root of the deeper tree.\n\nTime Complexity:\n- With both optimizations, each operation runs in $O(\\alpha(N))$ amortized time, where $\\alpha$ is the Inverse Ackermann function (for all practical inputs $N < 10^{80}$, $\\alpha(N) \\le 4$, effectively $O(1)$ constant time!).",
          codeSnippet: `// DSU Optimized Template
public class DSU(int n)
{
    private readonly int[] _parent = Enumerable.Range(0, n).ToArray();
    private readonly int[] _rank = new int[n];

    public int Find(int i)
    {
        if (_parent[i] != i)
            _parent[i] = Find(_parent[i]); // Path compression!
        return _parent[i];
    }

    public bool Union(int i, int j)
    {
        int rootI = Find(i), rootJ = Find(j);
        if (rootI == rootJ) return false;

        if (_rank[rootI] < _rank[rootJ]) _parent[rootI] = rootJ;
        else if (_rank[rootI] > _rank[rootJ]) _parent[rootJ] = rootI;
        else { _parent[rootJ] = rootI; _rank[rootI]++; }
        return true;
    }
}`,
          keyTakeaways: [
            "DSU manages dynamic connectivity and cycle detection in undirected graphs.",
            "Path Compression flattens trees during find queries.",
            "Runs in amortized O(α(N)) near-constant time per operation."
          ],
          proTip: "To detect cycles in undirected graphs, iterate over edges: if 'Union(u, v)' returns false, an edge connects two already connected nodes, confirming a cycle!"
        },
        {
          pageNumber: 4,
          chapterTitle: "Chapter 4: Kruskal's Minimum Spanning Tree (MST)",
          subtitle: "Greedy Edge Selection with DSU in O(E log E) Time",
          content: "A Minimum Spanning Tree (MST) is a subset of edges in a connected, weighted, undirected graph that connects all $V$ vertices together with minimum possible total edge weight and zero cycles (containing exactly $V - 1$ edges).\n\nKruskal's Algorithm Workflow:\n1. Sort all edges in ascending order by weight ($O(E \\log E)$).\n2. Iterate through sorted edges. For edge $(u, v)$ with weight $w$:\n   - Use DSU to test if 'u' and 'v' belong to the same component.\n   - If 'Union(u, v)' succeeds, add weight 'w' to the MST total and record edge.\n   - Stop when $V - 1$ edges are added.",
          codeSnippet: `// Min Cost to Connect All Points (LeetCode 1584) via Kruskal's MST
public static int MinCostConnectPoints(int[][] points)
{
    int n = points.Length;
    var edges = new List<(int u, int v, int cost)>();

    // Generate all pairwise Manhattan distances
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            edges.Add((i, j, Math.Abs(points[i][0] - points[j][0]) + Math.Abs(points[i][1] - points[j][1])));

    edges.Sort((a, b) => a.cost.CompareTo(b.cost)); // Sort by edge weight

    var dsu = new DSU(n);
    int totalCost = 0, edgesCount = 0;

    foreach (var (u, v, cost) in edges)
    {
        if (dsu.Union(u, v))
        {
            totalCost += cost;
            if (++edgesCount == n - 1) break; // MST complete!
        }
    }
    return totalCost;
}`,
          keyTakeaways: [
            "Kruskal's MST sorts edges and greedily adds valid non-cycling edges via DSU.",
            "Generates a spanning tree with exactly V - 1 edges and minimum total cost.",
            "Time complexity is O(E log E) dominated by edge sorting."
          ],
          proTip: "For dense graphs where $E \\approx V^2$, Prim's algorithm with an Adjacency Matrix runs in $O(V^2)$ and is faster than Kruskal's."
        },
        {
          pageNumber: 5,
          chapterTitle: "Chapter 5: Prim's Algorithm vs Kruskal's Algorithm",
          subtitle: "Vertex-Growing vs Edge-Growing Minimum Spanning Trees",
          content: "1. Prim's Algorithm (Vertex-Growing):\n- Starts at an arbitrary source vertex.\n- Maintains a Min-Heap of edges connecting the current visited component to unvisited vertices.\n- Greedily dequeues the cheapest edge, adds the new vertex, and enqueues its adjacent edges.\n- Time Complexity: $O(E \\log V)$ using a PriorityQueue.\n\nSelection Decision Matrix:\n- Sparse Graph ($E \\ll V^2$): Prefer Kruskal's algorithm (simpler to write with DSU) or Prim's with binary heap.\n- Dense Graph ($E \\approx V^2$): Prefer Prim's algorithm with adjacency matrix ($O(V^2)$).",
          codeSnippet: `// Prim's Algorithm in O(E log V) Time
public static int PrimsMST(int n, List<(int v, int w)>[] graph)
{
    var pq = new PriorityQueue<(int node, int weight), int>();
    var visited = new bool[n];
    pq.Enqueue((0, 0), 0);

    int totalWeight = 0, visitedCount = 0;

    while (pq.Count > 0 && visitedCount < n)
    {
        var (u, w) = pq.Dequeue();
        if (visited[u]) continue;

        visited[u] = true;
        totalWeight += w;
        visitedCount++;

        foreach (var (v, weight) in graph[u])
        {
            if (!visited[v])
                pq.Enqueue((v, weight), weight);
        }
    }
    return totalWeight;
}`,
          keyTakeaways: [
            "Prim's algorithm builds MST by expanding the closest vertex to the current tree.",
            "Kruskal's algorithm builds MST by globally sorting and adding the cheapest edges.",
            "Both algorithms produce an optimal minimum spanning tree."
          ],
          proTip: "Both Dijkstra and Prim use priority queues, but Dijkstra accumulates path sums ('dist[u] + weight') while Prim evaluates only the immediate edge weight ('weight')."
        }
      ],
      quiz: {
        questions: [
          { id: "q1", question: "Why does Dijkstra's Algorithm fail or produce incorrect results on graphs with negative edge weights?", options: ["It greedily assumes that once a vertex is dequeued from the priority queue, its shortest distance is finalized and cannot be further decreased", "Negative numbers crash the priority queue", "Because C# integers are unsigned", "It triggers infinite recursion"], correctAnswer: 0 },
          { id: "q2", question: "What is the time complexity of Dijkstra's Algorithm implemented with a binary Priority Queue for a graph with V vertices and E edges?", options: ["O((V + E) log V)", "O(V^2)", "O(V * E)", "O(E^2)"], correctAnswer: 0 },
          { id: "q3", question: "How many times does the Bellman-Ford algorithm relax all edges in a graph with V vertices?", options: ["V - 1 times", "V times", "E times", "1 time"], correctAnswer: 0 },
          { id: "q4", question: "How does the Bellman-Ford algorithm detect the presence of a Negative Weight Cycle?", options: ["If any edge can still be successfully relaxed on a V-th iteration pass", "If distance array contains zeros", "If edges are undirected", "If vertex count is odd"], correctAnswer: 0 },
          { id: "q5", question: "What optimization in Disjoint Set Union (DSU) updates the parent pointers of all visited nodes directly to the root during Find queries?", options: ["Path Compression", "Union by Rank", "Binary Lifting", "Splay Rotation"], correctAnswer: 0 },
          { id: "q6", question: "What is the amortized time complexity per operation in a DSU with Path Compression and Union by Rank?", options: ["O(α(N)) — near O(1) inverse Ackermann time", "O(log N)", "O(N)", "O(N^2)"], correctAnswer: 0 },
          { id: "q7", question: "What data structure is used by Kruskal's Algorithm to prevent forming cycles when adding candidate edges to the Minimum Spanning Tree?", options: ["Disjoint Set Union (Union-Find)", "Stack", "Queue", "Binary Search Tree"], correctAnswer: 0 },
          { id: "q8", question: "How many edges are present in a valid Minimum Spanning Tree for a connected graph with V vertices?", options: ["V - 1 edges", "V edges", "V + 1 edges", "E edges"], correctAnswer: 0 },
          { id: "q9", question: "What is the primary difference between Dijkstra's algorithm and Prim's MST algorithm when updating the priority queue?", options: ["Dijkstra compares cumulative distance from source ('dist[u] + weight'), whereas Prim compares only the individual edge weight ('weight')", "Dijkstra is for trees only", "Prim does not use a priority queue", "Dijkstra handles negative numbers"], correctAnswer: 0 },
          { id: "q10", question: "Why do we add 'if (currentDist > dist[u]) continue;' after dequeuing in C# Dijkstra implementation?", options: ["To ignore stale duplicate entries in the PriorityQueue and prevent redundant neighbor scans in O(1) time", "To avoid compiler warnings", "To sort the array", "To reverse the graph"], correctAnswer: 0 }
        ]
      }
    }
  ]
};
