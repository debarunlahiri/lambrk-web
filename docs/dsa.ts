import type { Guide } from "./types";

export const guide: Guide = {
  slug: "dsa",
  title: "Coding & DSA",
  category: "Problem solving",
  description:
    "Learn algorithms from your Java code: problem contracts, invariants, line explanations, dry runs, complexity, and edge cases.",
  prerequisites:
    "Basic Java syntax, arrays, loops, and methods. Start with Two Sum and windows, then progress to graphs and dynamic programming.",
  imageAlt: "Understand a problem, trace an algorithm, inspect its code, and check edge cases.",
  caption: "Reason about the algorithm first, then connect each operation to the implementation.",
  relatedGuides: [
    "coding-assessments-medium",
    "coding-assessments",
    "dsa-patterns",
    "dsa-playground",
    "java-dsa-streams",
    "modern-java"
  ],
  sections: [
    {
      id: "problem-solving",
      title: "A repeatable problem-solving method",
      paragraphs: [
        "Start by restating the input, the required output, and the constraints. Decide whether empty input, negative values, duplicate values, mutation, and a missing result are allowed. Work through a tiny example before choosing a data structure.",
        "Explain a simple correct approach first, then identify its repeated work. A lookup table, sorted order, a rolling window, or a cached subproblem can eliminate that work. Keep a sentence describing the invariant that stays true after every step.",
        "The six codebooks preserve all six supplied Java files. Author notes explain each problem, and the line walkthroughs explain language operations. The worked examples below add algorithm-specific reasoning, manual traces, costs, and known limitations."
      ],
      bullets: [
        "The traces below are derived by reading the source; they are not recorded execution results.",
        "Use the source download for complete imports, helper types, and the original main runner.",
        "The source snapshots are educational examples, not a claim that every unrestricted input is handled."
      ]
    },
    {
      id: "complexity",
      title: "Understand time and auxiliary space",
      paragraphs: [
        "Define your variables: n may be array length, V the number of vertices, E the edges, K a heap limit, and B a numeric capacity. A bound is useful only when those quantities are clear.",
        "A loop inside another loop is not automatically quadratic. A sliding-window left pointer that only advances visits at most n positions in total. Conversely, a short stream expression can include sorting, allocation, or a quadratic operation hidden inside its callback.",
        "Separate auxiliary memory from output memory and include recursion depth. Distinguish expected hash-table bounds from worst-case bounds, amortized cost from the cost of one operation, and pseudopolynomial dependence on a numeric budget."
      ]
    },
    {
      id: "two-sum",
      title: "Two Sum: remember the complement",
      paragraphs: [
        "Given prices [15, 40, 25, 10, 60] and a target of 65, return two different indices whose values add to the target. The implementation in Main.java returns [1, 2]; if no pair exists it returns an empty array.",
        "Before iteration i, seen contains only earlier values and their indices. Looking up target - nums[i] therefore finds a valid distinct partner. Insert the current value only after the lookup."
      ],
      bullets: [
        "At i = 0, the needed value is 50; store 15 at index 0.",
        "At i = 1, the needed value is 25; store 40 at index 1.",
        "At i = 2, the needed value is 40; return the saved index 1 and current index 2."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 4
    /** O(n): remember what we've seen, look for the complement. */
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = seen.get(target - nums[i]);
            if (j != null) return new int[]{j, i};
            seen.put(nums[i], i);
        }
        return new int[0];
    }
`,
        startLine: 212
      },
      dryRun: {
        columns: [
          "Index",
          "Value",
          "Needed",
          "Action"
        ],
        rows: [
          [
            "0",
            "15",
            "50",
            "Store 15 → 0"
          ],
          [
            "1",
            "40",
            "25",
            "Store 40 → 1"
          ],
          [
            "2",
            "25",
            "40",
            "Return [1, 2]"
          ]
        ]
      },
      complexity: {
        time: "Expected O(n)",
        space: "O(n)",
        note:
          "Hash table lookup is expected constant time; avoid assuming a deterministic worst-case bound for every implementation."
      },
      pitfalls: [
        "[3, 3] with target 6 needs two indices, not one reused index.",
        "target - value can overflow int at extreme values; use a wider domain when required.",
        "Do not treat an empty result as a valid pair."
      ]
    },
    {
      id: "windows",
      title: "Sliding window: longest unique substring",
      paragraphs: [
        "For abcabcbb, the longest unique substring has length 3. last records the most recent index of each character. left is the start of the current valid window and right is the character being considered.",
        "When the previous occurrence is inside the current window, advance left past it. Never move left backwards when an older occurrence is already outside the window. The update to best happens after uniqueness is restored."
      ],
      bullets: [
        "Read a, b, c: the window expands to abc and best becomes 3.",
        "Read the next a at index 3: its previous position is 0, so left becomes 1.",
        "At the last b, left reaches 7; best remains 3. Each endpoint only moves forward."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 5
    /** Longest substring without repeating characters. O(n). */
    public static int longestUniqueWindow(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int best = 0, left = 0;
        for (int right = 0; right < s.length(); right++) {
            Integer prev = last.put(s.charAt(right), right);
            if (prev != null && prev >= left) left = prev + 1;
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
`,
        startLine: 224
      },
      dryRun: {
        columns: [
          "right",
          "Character",
          "left after update",
          "Current window",
          "best"
        ],
        rows: [
          [
            "0",
            "a",
            "0",
            "a",
            "1"
          ],
          [
            "1",
            "b",
            "0",
            "ab",
            "2"
          ],
          [
            "2",
            "c",
            "0",
            "abc",
            "3"
          ],
          [
            "3",
            "a",
            "1",
            "bca",
            "3"
          ],
          [
            "6",
            "b",
            "5",
            "cb",
            "3"
          ],
          [
            "7",
            "b",
            "7",
            "b",
            "3"
          ]
        ]
      },
      complexity: {
        time: "Expected O(n)",
        space: "O(min(n, alphabet size))",
        note:
          "This implementation processes UTF-16 char values, not full Unicode grapheme clusters."
      },
      pitfalls: [
        "Use prev >= left before changing left.",
        "An empty string returns zero; null is not accepted here.",
        "A nested loop can still be linear if its pointers never move backwards."
      ]
    },
    {
      id: "binary-search",
      title: "Binary search: locate the first bad build",
      paragraphs: [
        "The input must be monotonic: good builds followed by bad builds. The sample [false, false, false, false, true, true, true, true] returns index 4.",
        "lo and hi describe the unresolved inclusive range. A bad midpoint is a candidate answer, so save it and search earlier builds. A good midpoint rules out itself and all earlier builds."
      ],
      bullets: [
        "Start lo = 0, hi = 7, ans = -1. Midpoint 3 is good, so lo becomes 4.",
        "Midpoint 5 is bad: save 5 and move hi to 4.",
        "Midpoint 4 is bad: save 4 and move hi to 3. The range is empty; return 4."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 6
    /** Builds are good...good,bad...bad. Find the first bad one in O(log n). */
    public static int firstBadBuild(boolean[] bad) {
        int lo = 0, hi = bad.length - 1, ans = -1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (bad[mid]) { ans = mid; hi = mid - 1; }
            else lo = mid + 1;
        }
        return ans;
    }
`,
        startLine: 237
      },
      dryRun: {
        columns: [
          "lo",
          "hi",
          "mid",
          "bad[mid]",
          "Next step"
        ],
        rows: [
          [
            "0",
            "7",
            "3",
            "false",
            "lo = 4"
          ],
          [
            "4",
            "7",
            "5",
            "true",
            "ans = 5; hi = 4"
          ],
          [
            "4",
            "4",
            "4",
            "true",
            "ans = 4; hi = 3"
          ]
        ]
      },
      complexity: {
        time: "O(log n)",
        space: "O(1)",
        note: "The result is an index, not a build count or one-based position."
      },
      pitfalls: [
        "All-good and empty arrays return -1.",
        "All-bad arrays return 0.",
        "Mixed good/bad values without monotonic order invalidate the reasoning."
      ]
    },
    {
      id: "consecutive",
      title: "HashSet: longest consecutive sequence",
      paragraphs: [
        "Convert login-day numbers into a set so membership checks are fast and duplicates do not extend a streak. Start counting only at a number whose predecessor is absent.",
        "For [100, 4, 200, 1, 3, 2], only 1 starts the run 1, 2, 3, 4. Counting again from 2 or 3 would repeat work; the predecessor check prevents that."
      ],
      bullets: [
        "Build the unique set.",
        "Ignore a candidate if its predecessor exists.",
        "Walk successors from each valid run start and retain the longest length."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 1
    /** O(n): only start counting from numbers that begin a run. */
    public static int longestConsecutive(int[] nums) {
        if (nums == null || nums.length == 0) return 0;
        Set<Integer> set = new HashSet<>();
        for (int n : nums) set.add(n);

        int best = 0;
        for (int n : set) {
            if (!set.contains(n - 1)) {
                int cur = n, len = 1;
                while (set.contains(cur + 1)) { cur++; len++; }
                best = Math.max(best, len);
            }
        }
        return best;
    }
`,
        startLine: 113
      },
      dryRun: {
        columns: [
          "Candidate",
          "Has predecessor?",
          "Run length"
        ],
        rows: [
          [
            "1",
            "No",
            "4"
          ],
          [
            "2",
            "Yes",
            "Skip"
          ],
          [
            "100",
            "No",
            "1"
          ],
          [
            "200",
            "No",
            "1"
          ]
        ]
      },
      complexity: {
        time: "Expected O(n)",
        space: "O(n)",
        note:
          "Each unique value participates in one counted run, assuming expected constant-time set lookup."
      },
      pitfalls: [
        "Integer.MIN_VALUE - 1 and Integer.MAX_VALUE + 1 overflow in the original example; guard these boundaries for unrestricted int input.",
        "Set iteration order is unspecified; the maximum length is order-independent.",
        "The Main.java implementation returns 0 for null and empty input."
      ]
    },
    {
      id: "intervals",
      title: "Intervals: merge calendar blocks",
      paragraphs: [
        "The sample meetings [9,11], [10,12], [14,15], [15,17], [20,21] become [9,12], [14,17], [20,21]. Sorting by start makes each next interval the only possible extension of the active block.",
        "The implementation clones the outer array before sorting and clones an interval before extending it. The caller’s original interval endpoints are therefore preserved."
      ],
      bullets: [
        "Start the active block at [9,11].",
        "Since 10 <= 11, extend the active end to max(11,12).",
        "A start after the active end finishes that block. Touching endpoints merge because the comparison is <=."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 7
    public static int[][] mergeIntervals(int[][] intervals) {
        if (intervals.length == 0) return new int[0][];
        int[][] sorted = intervals.clone();
        Arrays.sort(sorted, Comparator.comparingInt(a -> a[0]));

        List<int[]> merged = new ArrayList<>();
        int[] cur = sorted[0].clone();
        for (int i = 1; i < sorted.length; i++) {
            if (sorted[i][0] <= cur[1]) cur[1] = Math.max(cur[1], sorted[i][1]);
            else { merged.add(cur); cur = sorted[i].clone(); }
        }
        merged.add(cur);
        return merged.toArray(new int[0][]);
    }
`,
        startLine: 249
      },
      dryRun: {
        columns: [
          "Next interval",
          "Active interval",
          "Action"
        ],
        rows: [
          [
            "[10,12]",
            "[9,11]",
            "Extend to [9,12]"
          ],
          [
            "[14,15]",
            "[9,12]",
            "Save; start [14,15]"
          ],
          [
            "[15,17]",
            "[14,15]",
            "Extend to [14,17]"
          ],
          [
            "[20,21]",
            "[14,17]",
            "Save; start [20,21]"
          ]
        ]
      },
      complexity: {
        time: "O(n log n)",
        space: "O(n) including copied intervals and output",
        note: "The sorting step dominates the scan."
      },
      pitfalls: [
        "Confirm whether appointments use closed or half-open endpoints.",
        "Each entry must have a valid start and end.",
        "Do not forget to append the final active interval after the loop."
      ]
    },
    {
      id: "topological",
      title: "Graphs: dependency order with Kahn’s algorithm",
      paragraphs: [
        "The map stores module → prerequisites. The code builds the reverse direction, prerequisite → dependents, so finishing a prerequisite can release its dependents.",
        "Indegree is the number of unfinished prerequisites. Begin with core, then ui and network become ready, and app becomes ready after both are processed. Multiple valid orders can exist."
      ],
      bullets: [
        "Build indegree and reverse adjacency for every referenced module.",
        "Queue every module with zero prerequisites.",
        "Emit a ready module, decrease the indegree of its dependents, and queue new zero-indegree modules.",
        "Compare output size with the number of modules; a mismatch means a cycle."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 8
    /** Kahn's algorithm. Throws if there is a circular dependency. */
    public static List<String> buildOrder(Map<String, List<String>> deps) {
        Map<String, Integer> indegree = new LinkedHashMap<>();
        Map<String, List<String>> dependents = new HashMap<>();
        for (var e : deps.entrySet()) {
            indegree.putIfAbsent(e.getKey(), 0);
            for (String d : e.getValue()) {
                indegree.putIfAbsent(d, 0);
                indegree.merge(e.getKey(), 1, Integer::sum);
                dependents.computeIfAbsent(d, k -> new ArrayList<>()).add(e.getKey());
            }
        }
        Deque<String> ready = new ArrayDeque<>();
        indegree.forEach((k, v) -> { if (v == 0) ready.add(k); });

        List<String> order = new ArrayList<>();
        while (!ready.isEmpty()) {
            String m = ready.poll();
            order.add(m);
            for (String next : dependents.getOrDefault(m, List.of())) {
                if (indegree.merge(next, -1, Integer::sum) == 0) ready.add(next);
            }
        }
        if (order.size() != indegree.size()) throw new IllegalStateException("Circular dependency!");
        return order;
    }
`,
        startLine: 265
      },
      dryRun: {
        columns: [
          "Emitted",
          "Newly ready",
          "Reason"
        ],
        rows: [
          [
            "core",
            "ui, network",
            "Their only prerequisite is complete"
          ],
          [
            "ui",
            "None",
            "app still needs network"
          ],
          [
            "network",
            "app",
            "app now has indegree 0"
          ],
          [
            "app",
            "None",
            "All modules emitted"
          ]
        ]
      },
      complexity: {
        time: "O(V + E)",
        space: "O(V + E)",
        note: "V is the number of modules; E is the number of prerequisite references."
      },
      pitfalls: [
        "A cycle must be reported rather than returning a partial order as complete.",
        "A dependency-only vertex still needs an indegree entry.",
        "Do not reverse prerequisite edges when computing indegree."
      ]
    },
    {
      id: "union-find",
      title: "Disjoint sets: count connected groups",
      paragraphs: [
        "UnionFind begins with one group per user. find follows parent links to a representative, shortening the path as it goes. union joins representatives using rank, so trees remain shallow.",
        "For six users, union(0,1), union(1,2), and union(3,4) leave three groups: {0,1,2}, {3,4}, and {5}. Joining users already in the same group must not reduce the count."
      ],
      bullets: [
        "Initialize parent[i] = i, rank zero, and components = n.",
        "Find both roots before deciding whether a merge is necessary.",
        "Attach the smaller-rank root below the larger-rank root; equal ranks increase the winner’s rank.",
        "Decrease components only after joining two distinct roots."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 9
    static class UnionFind {
        private final int[] parent, rank;
        private int components;

        UnionFind(int n) {
            parent = new int[n];
            rank = new int[n];
            components = n;
            for (int i = 0; i < n; i++) parent[i] = i;
        }

        int find(int x) {
            while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
            return x;
        }

        void union(int a, int b) {
            int ra = find(a), rb = find(b);
            if (ra == rb) return;
            if (rank[ra] < rank[rb]) { int t = ra; ra = rb; rb = t; }
            parent[rb] = ra;
            if (rank[ra] == rank[rb]) rank[ra]++;
            components--;
        }

        boolean connected(int a, int b) { return find(a) == find(b); }
        int components() { return components; }
    }
`,
        startLine: 293
      },
      dryRun: {
        columns: [
          "Operation",
          "Components",
          "Connectivity"
        ],
        rows: [
          [
            "Initial",
            "6",
            "All separate"
          ],
          [
            "union(0,1)",
            "5",
            "0 connected to 1"
          ],
          [
            "union(1,2)",
            "4",
            "0 connected to 2"
          ],
          [
            "union(3,4)",
            "3",
            "2 not connected to 3"
          ]
        ]
      },
      complexity: {
        time: "Amortized O(α(n)) per operation",
        space: "O(n)",
        note:
          "Initialization is O(n); inverse Ackermann growth is extremely slow but is not literally constant."
      },
      pitfalls: [
        "User indices must be within [0, n).",
        "Rank is a balancing estimate; it is not the component size.",
        "This data structure does not directly support deleting an edge."
      ]
    },
    {
      id: "dijkstra",
      title: "Weighted graphs: shortest routes with Dijkstra",
      paragraphs: [
        "The priority queue removes the smallest candidate distance first. dist stores finalized vertices; repeated queue entries are skipped after their vertex has been finalized.",
        "In the sample road network, Home → Office costs 2, Office → Mall costs 1, and Mall → Airport costs 5. The resulting cheapest Home → Airport distance is 8."
      ],
      bullets: [
        "Queue Home with distance 0.",
        "Finalize Home and queue its unsettled neighbors.",
        "Finalize Office at 2, then Mall at 3 through Office.",
        "Finalize Airport at 8 through Mall; larger duplicate candidates are skipped."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 3
    static void addRoad(Map<String, Map<String, Integer>> g, String a, String b, int w) {
        g.computeIfAbsent(a, k -> new HashMap<>()).put(b, w);
        g.computeIfAbsent(b, k -> new HashMap<>()).put(a, w);
    }

    /** Shortest distance from source to every reachable node. O((V+E) log V). */
    public static Map<String, Integer> dijkstra(Map<String, Map<String, Integer>> graph, String source) {
        Map<String, Integer> dist = new HashMap<>();
        PriorityQueue<Map.Entry<String, Integer>> pq =
                new PriorityQueue<>(Map.Entry.comparingByValue());
        pq.add(Map.entry(source, 0));

        while (!pq.isEmpty()) {
            var top = pq.poll();
            String u = top.getKey();
            if (dist.containsKey(u)) continue;
            dist.put(u, top.getValue());
            for (var edge : graph.getOrDefault(u, Map.of()).entrySet()) {
                if (!dist.containsKey(edge.getKey())) {
                    pq.add(Map.entry(edge.getKey(), top.getValue() + edge.getValue()));
                }
            }
        }
        return dist;
    }
`,
        startLine: 185
      },
      dryRun: {
        columns: [
          "Finalized vertex",
          "Distance",
          "Predecessor in chosen route"
        ],
        rows: [
          [
            "Home",
            "0",
            "Start"
          ],
          [
            "Office",
            "2",
            "Home"
          ],
          [
            "Mall",
            "3",
            "Office"
          ],
          [
            "Airport",
            "8",
            "Mall"
          ]
        ]
      },
      complexity: {
        time: "O((V + E) log(V + E)) for the lazy queue implementation",
        space: "O(V + E)",
        note:
          "The original comment uses a conventional graph bound; this implementation can retain multiple candidates per vertex. No decrease-key operation is used."
      },
      pitfalls: [
        "Negative edges invalidate the settlement argument.",
        "Distance addition can overflow int for large weights.",
        "The method returns distances, not the actual path; unreachable vertices are absent."
      ]
    },
    {
      id: "astar",
      title: "A*: use a heuristic to guide pathfinding",
      paragraphs: [
        "A* prioritizes f = g + h: g is the path cost already paid and h estimates the remaining cost. Here each four-direction grid move costs one and h is Manhattan distance to the goal.",
        "bestG remembers the best cost discovered for each cell. Parent links reconstruct the chosen route after reaching the goal. The heuristic is consistent for the movement model shown, so the first popped goal has an optimal cost for valid input."
      ],
      bullets: [
        "Seed the start with g = 0 and its Manhattan estimate.",
        "Pop the lowest f candidate and discard stale candidates whose g is worse than bestG.",
        "For each free neighboring cell, record only a strictly better g and attach the parent.",
        "At the goal, follow parent links backwards, then reverse the route."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 2
    static class Node {
        final int x, y, g, f;
        Node parent;

        Node(int x, int y, int g, int h) {
            this.x = x; this.y = y; this.g = g; this.f = g + h;
        }
    }

    /** Returns the path as "row,col" strings, or an empty list if unreachable. */
    public static List<String> aStar(int[][] grid, int[] start, int[] goal) {
        PriorityQueue<Node> open = new PriorityQueue<>(Comparator.comparingInt((Node n) -> n.f));
        Map<String, Integer> bestG = new HashMap<>();
        open.add(new Node(start[0], start[1], 0, manhattan(start[0], start[1], goal)));
        bestG.put(start[0] + "," + start[1], 0);

        int[][] dirs = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};
        while (!open.isEmpty()) {
            Node cur = open.poll();
            if (cur.x == goal[0] && cur.y == goal[1]) return reconstructPath(cur);
            if (cur.g > bestG.getOrDefault(cur.x + "," + cur.y, Integer.MAX_VALUE)) continue; // stale entry

            for (int[] d : dirs) {
                int nx = cur.x + d[0], ny = cur.y + d[1];
                if (!isFree(grid, nx, ny)) continue;
                int g = cur.g + 1;
                String key = nx + "," + ny;
                if (g < bestG.getOrDefault(key, Integer.MAX_VALUE)) {
                    bestG.put(key, g);
                    Node next = new Node(nx, ny, g, manhattan(nx, ny, goal));
                    next.parent = cur;
                    open.add(next);
                }
            }
        }
        return Collections.emptyList();
    }

    private static int manhattan(int x, int y, int[] goal) {
        return Math.abs(x - goal[0]) + Math.abs(y - goal[1]);
    }

    private static boolean isFree(int[][] grid, int x, int y) {
        return x >= 0 && x < grid.length && y >= 0 && y < grid[0].length && grid[x][y] == 0;
    }

    private static List<String> reconstructPath(Node node) {
        List<String> path = new ArrayList<>();
        for (; node != null; node = node.parent) path.add(node.x + "," + node.y);
        Collections.reverse(path);
        return path;
    }
`,
        startLine: 131
      },
      dryRun: {
        columns: [
          "Cell on one valid route",
          "g",
          "h",
          "f"
        ],
        rows: [
          [
            "0,0",
            "0",
            "6",
            "6"
          ],
          [
            "0,1",
            "1",
            "5",
            "6"
          ],
          [
            "0,2",
            "2",
            "4",
            "6"
          ],
          [
            "1,2",
            "3",
            "3",
            "6"
          ],
          [
            "2,2",
            "4",
            "2",
            "6"
          ],
          [
            "2,3",
            "5",
            "1",
            "6"
          ],
          [
            "3,3",
            "6",
            "0",
            "6"
          ]
        ]
      },
      complexity: {
        time: "O((V + E) log(V + E)) for this finite grid and consistent heuristic",
        space: "O(V + E)",
        note:
          "Ties can produce a different route of the same optimal length. V is reachable cells and E is legal neighbor transitions."
      },
      pitfalls: [
        "The original method assumes a nonempty rectangular grid and valid start/goal coordinates.",
        "It does not validate that the starting cell is free; add that check before using unrestricted input.",
        "Diagonal or weighted moves require reconsidering the heuristic."
      ]
    },
    {
      id: "lru",
      title: "Caching: least recently used eviction",
      paragraphs: [
        "A LinkedHashMap constructed with accessOrder = true moves a successfully accessed entry to the most recent end. removeEldestEntry removes the oldest entry after an insertion exceeds capacity.",
        "With capacity two, insert a.com and b.com, read a.com, then insert c.com. Reading a.com refreshed it, so b.com is evicted. keys() shows oldest to newest."
      ],
      bullets: [
        "Store the capacity and create an access-ordered map.",
        "Delegate get and put to the map so successful accesses update recency.",
        "After insertion, compare size with capacity and evict the eldest if needed."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 10
    static class LRUCache<K, V> {
        private final int capacity;
        private final LinkedHashMap<K, V> map;

        LRUCache(int capacity) {
            this.capacity = capacity;
            this.map = new LinkedHashMap<>(16, 0.75f, true) { // access-order
                @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
                    return size() > LRUCache.this.capacity;
                }
            };
        }

        V get(K key) { return map.get(key); }
        void put(K key, V value) { map.put(key, value); }
        List<K> keys() { return new ArrayList<>(map.keySet()); }
    }
`,
        startLine: 323
      },
      dryRun: {
        columns: [
          "Operation",
          "Oldest → newest",
          "Evicted"
        ],
        rows: [
          [
            "put a",
            "a",
            "None"
          ],
          [
            "put b",
            "a, b",
            "None"
          ],
          [
            "get a",
            "b, a",
            "None"
          ],
          [
            "put c",
            "a, c",
            "b"
          ]
        ]
      },
      complexity: {
        time: "Expected O(1) get/put; O(c) keys()",
        space: "O(c)",
        note: "c is cache capacity; keys() allocates a list."
      },
      pitfalls: [
        "This example is not thread-safe.",
        "A null result cannot distinguish a missing entry from a cached null value.",
        "Define and validate the policy for nonpositive capacity."
      ]
    },
    {
      id: "top-k",
      title: "Frequency counts: keep the most common K values",
      paragraphs: [
        "Count each tag in a map, then use a min-heap of size at most K to retain high-frequency tags. If the heap grows too large, remove its smallest count.",
        "For the sample tags, #java appears three times, while #dsa and #ai each appear twice. The second retained tag is unspecified because the comparator does not break frequency ties."
      ],
      bullets: [
        "counts.merge increments the occurrence count for every tag.",
        "Push one distinct tag at a time and discard the least frequent if necessary.",
        "Polling yields ascending frequencies, so addFirst reverses them into descending frequency order."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 11
    /** Count with a map, keep the K largest with a min-heap. O(n log k). */
    public static List<String> topKFrequent(String[] items, int k) {
        Map<String, Integer> counts = new HashMap<>();
        for (String s : items) counts.merge(s, 1, Integer::sum);

        PriorityQueue<Map.Entry<String, Integer>> heap =
                new PriorityQueue<>(Map.Entry.comparingByValue());
        for (var e : counts.entrySet()) {
            heap.add(e);
            if (heap.size() > k) heap.poll();
        }
        LinkedList<String> result = new LinkedList<>();
        while (!heap.isEmpty()) result.addFirst(heap.poll().getKey());
        return result;
    }
`,
        startLine: 342
      },
      dryRun: {
        columns: [
          "Tag",
          "Count",
          "Interpretation"
        ],
        rows: [
          [
            "#java",
            "3",
            "Highest frequency"
          ],
          [
            "#dsa",
            "2",
            "Tied for second"
          ],
          [
            "#ai",
            "2",
            "Tied for second"
          ],
          [
            "#news",
            "1",
            "Lower frequency"
          ]
        ]
      },
      complexity: {
        time: "Expected O(n + u log(min(k, u) + 1))",
        space: "O(u + min(k, u))",
        note:
          "n is input length; u is distinct tags. The map dominates memory even though the heap is bounded."
      },
      pitfalls: [
        "Add a secondary comparator if deterministic tie ordering is required.",
        "Decide whether k <= 0 should return empty or be rejected.",
        "The heap stores distinct values, not every occurrence."
      ]
    },
    {
      id: "knapsack",
      title: "Dynamic programming: choose each item at most once",
      paragraphs: [
        "dp[b] represents the best value achievable with capacity b using the items processed so far. For one item, either keep the existing value or take that item and add the best earlier value at the remaining capacity.",
        "Capacity is scanned downwards. This ensures dp[b - cost[i]] still describes choices before the current item; scanning upwards could reuse that item and solve a different problem."
      ],
      bullets: [
        "Initialize all capacities to zero: choosing no items gives value zero.",
        "For each item, scan from budget down to its cost.",
        "Assign max(skip, take). The sample with costs [20,30,50], values [60,90,120], and budget 80 returns 210."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 12
    /** Classic 0/1 knapsack using a 1D DP array. O(n * budget). */
    public static int knapsack(int[] cost, int[] value, int budget) {
        int[] dp = new int[budget + 1];
        for (int i = 0; i < cost.length; i++) {
            for (int b = budget; b >= cost[i]; b--) {
                dp[b] = Math.max(dp[b], dp[b - cost[i]] + value[i]);
            }
        }
        return dp[budget];
    }
`,
        startLine: 359
      },
      dryRun: {
        columns: [
          "Processed items",
          "Best at capacity 50",
          "Best at capacity 80"
        ],
        rows: [
          [
            "None",
            "0",
            "0"
          ],
          [
            "Cost 20, value 60",
            "60",
            "60"
          ],
          [
            "Then cost 30, value 90",
            "150",
            "150"
          ],
          [
            "Then cost 50, value 120",
            "150",
            "210"
          ]
        ]
      },
      complexity: {
        time: "O(n × budget)",
        space: "O(budget)",
        note:
          "This is pseudopolynomial in the numeric budget; it is not polynomial in the number of bits used to encode that budget."
      },
      pitfalls: [
        "cost and value arrays must align and budget must be nonnegative.",
        "The return value does not identify the selected items.",
        "Large value totals can overflow int."
      ]
    },
    {
      id: "trie",
      title: "Tries: autocomplete through shared prefixes",
      paragraphs: [
        "Insert a word by following one character edge at a time and creating missing nodes. Mark the final node as a complete word. Shared prefixes reuse nodes.",
        "withPrefix first reaches the node for the prefix, then recursively collects terminal descendants. The StringBuilder is extended before descending and shortened afterwards so a sibling branch starts with the correct prefix."
      ],
      bullets: [
        "Insert apple, app, application, apt, and banana.",
        "Follow a → p → p to reach the prefix node.",
        "Emit app because that node is terminal; continue into its descendants.",
        "TreeMap orders outgoing characters, so this example enumerates suggestions lexicographically by Java char order."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 13
    static class Trie {
        private static class TrieNode {
            final Map<Character, TrieNode> next = new TreeMap<>();
            boolean word;
        }

        private final TrieNode root = new TrieNode();

        void insert(String w) {
            TrieNode n = root;
            for (char c : w.toCharArray()) n = n.next.computeIfAbsent(c, k -> new TrieNode());
            n.word = true;
        }

        List<String> withPrefix(String prefix) {
            TrieNode n = root;
            for (char c : prefix.toCharArray()) {
                n = n.next.get(c);
                if (n == null) return List.of();
            }
            List<String> out = new ArrayList<>();
            collect(n, new StringBuilder(prefix), out);
            return out;
        }

        private void collect(TrieNode n, StringBuilder sb, List<String> out) {
            if (n.word) out.add(sb.toString());
            for (var e : n.next.entrySet()) {
                sb.append(e.getKey());
                collect(e.getValue(), sb, out);
                sb.deleteCharAt(sb.length() - 1);
            }
        }
    }
`,
        startLine: 371
      },
      dryRun: {
        columns: [
          "Prefix",
          "Terminal?",
          "Result"
        ],
        rows: [
          [
            "a",
            "No",
            "Continue"
          ],
          [
            "ap",
            "No",
            "Continue"
          ],
          [
            "app",
            "Yes",
            "Include app"
          ],
          [
            "apple / application",
            "Yes",
            "Include descendants"
          ]
        ]
      },
      complexity: {
        time: "Lookup O(p log σ) plus descendant traversal and output copying",
        space: "O(total stored prefix nodes), plus result strings and recursion",
        note:
          "p is prefix length; σ is branching factor. TreeMap operations cost O(log σ), rather than expected O(1) hash lookup."
      },
      pitfalls: [
        "A prefix can exist without being a complete stored word.",
        "Very deep words can exhaust recursive call stack space during collection.",
        "This example is case-sensitive and works with UTF-16 char values."
      ]
    },
    {
      id: "merge-k",
      title: "Merge K sorted lists with a heap",
      paragraphs: [
        "The heap stores one current candidate from each nonempty list as {value, listIndex, indexInList}. Since each list is sorted, its head is its smallest unconsumed value.",
        "After emitting the heap minimum, advance only that entry’s list and push its next value. The original lists remain unchanged."
      ],
      bullets: [
        "Seed heads 1, 2, and 5 from the three sample lists.",
        "Poll 1 and replace it with 4 from the first list.",
        "Poll 2 and replace it with 3 from the second list.",
        "Repeat until all nine values have been emitted in sorted order."
      ],
      code: {
        language: "java",
        filename: "Main.java",
        value: `    // ---------------------------------------------------------------- 14
    /** Min-heap holds the current head of each list. O(N log k). */
    public static List<Integer> mergeKSorted(List<List<Integer>> lists) {
        // heap entry: {value, listIndex, indexInList}
        PriorityQueue<int[]> heap = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        for (int i = 0; i < lists.size(); i++) {
            if (!lists.get(i).isEmpty()) heap.add(new int[]{lists.get(i).get(0), i, 0});
        }
        List<Integer> out = new ArrayList<>();
        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            out.add(top[0]);
            int nextIdx = top[2] + 1;
            if (nextIdx < lists.get(top[1]).size()) {
                heap.add(new int[]{lists.get(top[1]).get(nextIdx), top[1], nextIdx});
            }
        }
        return out;
    }
}`,
        startLine: 407
      },
      dryRun: {
        columns: [
          "Popped",
          "Replacement",
          "Output so far"
        ],
        rows: [
          [
            "1",
            "4",
            "1"
          ],
          [
            "2",
            "3",
            "1, 2"
          ],
          [
            "3",
            "10",
            "1, 2, 3"
          ],
          [
            "4",
            "9",
            "1, 2, 3, 4"
          ],
          [
            "5",
            "6",
            "1, 2, 3, 4, 5"
          ]
        ]
      },
      complexity: {
        time: "O(k + N log(k + 1))",
        space: "O(k) auxiliary; O(N) output",
        note:
          "Assumes constant-time get(index), as with the sample lists. Linked-list indexed access can make this implementation slower."
      },
      pitfalls: [
        "Every input list must already be sorted.",
        "Empty inner lists are supported; null lists are not.",
        "Track the list index separately from the position within that list."
      ]
    },
    {
      id: "source-caveats",
      title: "Read the source critically",
      paragraphs: [
        "The snapshots preserve the original source, including its comments. Some comments simplify complexity or compatibility. Main.java uses APIs beyond Java 8; WitchJava21Prep.java requires Java 21. Use a JDK compatible with each file rather than assuming the whole collection shares one minimum version.",
        "The source’s input assumptions matter. For example, the medium merge-interval problem accesses the first interval without checking n = 0; some minimum-window implementations require a nonempty target; integer arithmetic in consecutive runs can wrap around. Treat these as review exercises before adapting the programs to general inputs.",
        "The assessment files first read a problem selector. That selector belongs to their practice runner and must not be added to an online judge’s actual input unless its statement explicitly asks for it. Preserve required helper methods and imports when extracting a solution."
      ],
      bullets: [
        "HashMap iteration and heap ties can make equally valid output orders differ.",
        "Records and unmodifiable collections do not make referenced objects deeply immutable.",
        "Virtual threads help scale blocking tasks; they do not make CPU-intensive algorithms inherently faster.",
        "Expected outputs in source comments and dry runs are explanatory; the Java examples have not been executed for this documentation update."
      ]
    }
  ],
  resources: [
    {
      title: "Java collections reference",
      href:
        "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/package-summary.html"
    }
  ]
};
