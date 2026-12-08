import type { GuideSection } from "./types";

export const problemSolvingApproach: NonNullable<GuideSection["approach"]> = {
  description: "Start with the problem, choose an approach, then check your reasoning.",
  steps: [
    {
      title: "Clarify the problem",
      description: "Restate the goal. Check input size, ordering, duplicates, negative values, and empty input.",
    },
    {
      title: "Work through an example",
      description: "Choose a small input and solve it by hand before writing code.",
    },
    {
      title: "Establish a baseline",
      description: "Describe a straightforward solution and calculate its time and space costs.",
    },
    {
      title: "Check the constraints",
      description: "Use the input bounds to decide whether the baseline needs a faster alternative.",
    },
    {
      title: "Choose a pattern",
      description: "Use the clues below as starting points. Confirm that the pattern fits the actual constraints.",
    },
    {
      title: "Write the solution",
      description: "Use clear names and keep the main invariant easy to follow.",
    },
    {
      title: "Verify the result",
      description: "Trace your example and edge cases. Explain the final time and space complexity.",
    },
  ],
  tables: [
    {
      title: "Size up the input",
      description: "Rough complexity targets. Actual limits depend on the time budget, operations, and language.",
      columns: ["Input size", "Complexity target", "Approaches to consider"],
      rows: [
        ["n ≤ 10", "O(n!)", "Backtracking, permutations"],
        ["n ≤ 20", "O(2ⁿ)", "Backtracking, bitmasks"],
        ["n ≤ 500", "O(n³)", "Triple loops, interval DP"],
        ["n ≤ 5,000", "O(n²)", "Two loops, 2D DP"],
        ["n ≤ 100,000", "O(n log n)", "Sorting, heaps, binary search"],
        ["n ≤ 1,000,000", "O(n)", "One pass, hash maps, two pointers"],
        ["Search range up to 10⁹", "O(log n)", "Binary search, mathematical reasoning"],
      ],
    },
    {
      title: "Recognize the pattern",
      description: "A clue suggests a candidate approach; it does not guarantee the solution.",
      columns: ["Clues in the problem", "Pattern to consider"],
      rows: [
        ["Pair of numbers with a target sum", "Hash map or two pointers"],
        ["Sorted array, palindrome, reverse", "Two pointers"],
        ["Longest or shortest subarray / substring", "Sliding window"],
        ["Range sums, subarray sum equals a target", "Prefix sums"],
        ["Sorted search, minimum feasible value", "Binary search"],
        ["Linked list cycle or middle", "Fast and slow pointers"],
        ["Brackets, next greater element, histogram", "Stack"],
        ["Top K, kth largest, median, merge K", "Heap"],
        ["Intervals, meetings, overlaps", "Sort and sweep"],
        ["Combinations, permutations, subsets", "Backtracking"],
        ["Tree depth, paths, binary search trees", "Tree DFS / BFS"],
        ["Islands, shortest steps, connectivity", "Graph BFS / DFS"],
        ["Connected groups, undirected cycles", "Union-find"],
        ["Prerequisites, task ordering", "Topological sort"],
        ["Shortest weighted path", "Dijkstra or Bellman–Ford"],
        ["Number of ways, optimal cost or profit with choices", "Dynamic programming"],
        ["A provably safe best local choice", "Greedy"],
        ["Single number, powers of two, XOR", "Bit manipulation"],
        ["Prefixes, word dictionaries, autocomplete", "Trie"],
        ["Primes, GCD, modular arithmetic, nCr", "Mathematics"],
      ],
    },
  ],
};
