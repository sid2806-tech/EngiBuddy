import type { TopicKnowledge } from "@/lib/ai-knowledge/types";

export const CS_CORE_TOPICS: TopicKnowledge[] = [
  {
    id: "dsa-bst-avl-trees",
    title: "Binary Search Tree (BST) & AVL Height-Balanced Trees",
    subject: "Data Structures & Algorithms",
    unitHint: "Unit 2 & 3 (Trees)",
    branches: ["Computer", "IT", "AIDS", "ENTC"],
    years: ["SE", "TE"],
    subjectAliases: ["data structures & algorithms", "fundamentals of data structures", "fds", "dsa", "210242", "210252", "pcc-201-aid", "pcc-201-cds", "bst", "avl"],
    keywords: ["binary search tree", "bst", "deletion", "inorder", "preorder", "postorder", "avl", "rotation", "balance factor", "tree traversal", "b-tree", "threaded binary tree"],
    definition: "A Binary Search Tree (BST) is a binary tree where for every node, all keys in its left subtree are strictly smaller and all keys in its right subtree are strictly larger; an AVL tree enforces |height(L) - height(R)| ≤ 1.",
    intuition: "BST turns searching into a sorted left/right binary decision, and AVL rotations stop the tree from turning into a skinny skewed linked list.",
    corePoints: [
      "BST Deletion Case 1 (Leaf Node): Simply unlink and free the node.",
      "BST Deletion Case 2 (One Child): Bypass the deleted node by linking its parent directly to its sole child.",
      "BST Deletion Case 3 (Two Children): Find the Inorder Successor (minimum node in right subtree) or Inorder Predecessor (maximum in left subtree), copy its key, and recursively delete that successor.",
      "Inorder traversal (Left-Root-Right) of any BST always outputs keys in ascending sorted order.",
      "AVL Balance Factor BF = H(Left) - H(Right) ∈ {-1, 0, +1}; imbalanced nodes trigger LL, RR, LR, or RL rotations."
    ],
    formulasOrSpecs: [
      "Average Search / Insert / Delete in BST: O(log n) | Skewed Worst Case: O(n)",
      "AVL Guaranteed Search / Insert / Delete Worst Case: O(log n) | Space: O(n)",
      "AVL minimum nodes N(h) = N(h-1) + N(h-2) + 1 (Fibonacci bound)"
    ],
    diagram: `        [50]                  Delete 50 (2 children)
       /    \\                 Inorder Successor = 60
     [30]   [70]        ==>          [60]
           /    \\                   /    \\
         [60]   [80]              [30]   [70]
                                            \\
                                            [80]`,
    comparison: {
      headers: ["Property", "Unbalanced BST", "AVL Tree", "B-Tree (Order m)"],
      rows: [
        ["Search Worst Case", "O(n)", "O(log n)", "O(logₘ n)"],
        ["Height Bound", "Up to n", "≤ 1.44 log₂(n+2)", "≤ log_{⌈m/2⌉}(n)"],
        ["Primary Use", "Simple in-memory", "Read-heavy memory indexes", "Disk/Database indexes"]
      ]
    },
    applications: [
      "In-memory ordered symbol tables and C++ std::map / std::set",
      "Database B+ Tree multi-level disk indexing",
      "Expression evaluation & syntax parsing in compilers"
    ],
    examTip: "When SPPU asks BST deletion (6 or 8 marks), trace ALL three cases (0, 1, 2 children) with a numeric tree diagram AND write the recursive C++/pseudocode function.",
    mcqs: [
      {
        question: "In BST deletion of a node with TWO children, which node replaces it?",
        options: [
          "Root node",
          "Leftmost leaf of the entire tree",
          "Inorder Successor or Inorder Predecessor",
          "Right child always"
        ],
        correctIndex: 2,
        explanation: "Replacing with Inorder Successor (smallest in right subtree) or Predecessor preserves BST ordering."
      },
      {
        question: "Which AVL rotation fixes insertion into the RIGHT subtree of a node's LEFT child?",
        options: ["LL Rotation", "RR Rotation", "LR Rotation", "RL Rotation"],
        correctIndex: 2,
        explanation: "Left child followed by Right subtree insertion triggers a Left-Right (LR) double rotation."
      }
    ]
  },
  {
    id: "dsa-graphs-dijkstra-mst",
    title: "Graphs: BFS, DFS, Dijkstra Shortest Path & MST (Prim/Kruskal)",
    subject: "Data Structures & Algorithms",
    unitHint: "Unit 4 & 5 (Graphs & Greedy/DP)",
    branches: ["Computer", "IT", "AIDS", "ENTC"],
    years: ["SE", "TE"],
    subjectAliases: ["dsa", "daa", "design & analysis of algorithms", "410241", "310250", "314452", "dijkstra", "kruskal", "prim"],
    keywords: ["graph", "bfs", "dfs", "dijkstra", "kruskal", "prim", "spanning tree", "mst", "topological sort", "floyd warshall", "bellman ford", "adjacency matrix", "dynamic programming", "knapsack"],
    definition: "A graph G = (V, E) models pairwise connections; BFS/DFS traverse vertices, Kruskal & Prim construct Minimum Spanning Trees (total weight minimized across V-1 edges), and Dijkstra computes single-source shortest paths for non-negative edge weights.",
    intuition: "Prim grows one connected tree greedily from a vertex; Kruskal picks globally cheapest non-cycle edges (Union-Find); Dijkstra expands the closest unvisited node.",
    corePoints: [
      "BFS uses a Queue (FIFO) and finds shortest path in unweighted graphs; DFS uses a Stack/Recursion (LIFO) for cycle detection & topological sort.",
      "Prim's Algorithm grows MST from start vertex by adding minimum-weight edge to an unvisited vertex.",
      "Kruskal's Algorithm sorts all edges by ascending weight and adds edges that don't form a cycle using Disjoint-Set (Union-Find).",
      "Dijkstra's Algorithm maintains dist[] array, relaxing neighbors u→v if dist[u] + w(u,v) < dist[v] (fails on negative edges; use Bellman-Ford for negative weights).",
      "Dynamic Programming vs Greedy: 0/1 Knapsack needs DP O(n·W); Fractional Knapsack is solved greedily by value/weight ratio."
    ],
    formulasOrSpecs: [
      "BFS / DFS: O(V + E) using Adjacency List | O(V²) using Adjacency Matrix",
      "Dijkstra (Binary Heap): O((V + E) log V) | Kruskal: O(E log E)",
      "0/1 Knapsack DP Recurrence: dp[i][w] = max(dp[i-1][w], val[i] + dp[i-1][w - wt[i]])"
    ],
    diagram: `Shortest Path Relaxation (Dijkstra):
   (A) ──4──► (B)
    │        / │
    2       1  5
    ▼      ▼   ▼
   (C) ──►(D)──►(E)
dist[A]=0 -> dist[C]=2 -> dist[D]=3 -> dist[B]=4`,
    applications: [
      "OSPF Internet routing protocol (Dijkstra) and GPS road navigation",
      "Telecom / Fiber optic / Electrical cabling layout (Kruskal/Prim MST)",
      "Compiler instruction scheduling & build DAG dependencies (Topological Sort)"
    ],
    examTip: "Always show the step-by-step distance/parent table at each iteration in Dijkstra/Prim questions — SPPU evaluators award half marks strictly for intermediate table rows.",
    mcqs: [
      {
        question: "Which algorithm handles negative edge weights in single-source shortest path?",
        options: ["Dijkstra's Algorithm", "Bellman-Ford Algorithm", "Prim's Algorithm", "BFS"],
        correctIndex: 1,
        explanation: "Bellman-Ford relaxes all edges V-1 times and detects negative weight cycles."
      },
      {
        question: "Kruskal's algorithm detects cycles efficiently using:",
        options: ["Stack", "Priority Queue", "Disjoint Set (Union-Find)", "Hash Table"],
        correctIndex: 2,
        explanation: "Union-Find (with path compression and union by rank) checks connectivity in nearly O(1) amortized time."
      }
    ]
  },
  {
    id: "oop-pillars-polymorphism",
    title: "Object-Oriented Programming: Encapsulation, Inheritance & Polymorphism",
    subject: "Object Oriented Programming",
    unitHint: "Unit 1–4 (C++ / Java OOP)",
    branches: ["Computer", "IT", "AIDS", "ENTC"],
    years: ["SE"],
    subjectAliases: ["object oriented programming", "oop", "210243", "204194", "214444"],
    keywords: ["oop", "encapsulation", "inheritance", "polymorphism", "virtual function", "vtable", "abstract class", "operator overloading", "template", "exception handling", "constructor", "friend function"],
    definition: "Object-Oriented Programming structures software around objects combining state and behavior via four pillars: Abstraction, Encapsulation, Inheritance, and Polymorphism (compile-time overloading and runtime virtual dispatch).",
    intuition: "A virtual function is a contract: a Base pointer calls the Child's specialized behavior at runtime via the vtable instead of freezing the Base method at compile time.",
    corePoints: [
      "Encapsulation binds data + methods inside a class using access specifiers (private, protected, public).",
      "Compile-time (Static) Polymorphism: Function Overloading & Operator Overloading.",
      "Run-time (Dynamic) Polymorphism: Base class `virtual` function overridden in Derived class, resolved via vptr/vtable.",
      "Diamond Problem in Multiple Inheritance resolved using `virtual` base classes (`class B : virtual public A`).",
      "Generic Programming (`template <typename T>`) & Exception Handling (`try { ... } catch (...)`)."
    ],
    formulasOrSpecs: [
      "Pure virtual function (`virtual void draw() = 0;`) makes a class Abstract (cannot be instantiated)",
      "Virtual Destructor in Base class prevents memory leaks when deleting Derived via Base*"
    ],
    diagram: `Base* ptr = new Derived();
ptr ──► [vptr] ──► Derived vtable ──► Derived::show()  (Runtime Binding)`,
    applications: [
      "GUI widget toolkits, game engines (Unreal C++), and enterprise Java/Spring architectures",
      "Plugin interfaces using abstract base classes and dependency inversion",
      "Generic containers & algorithms via C++ STL / Java Generics"
    ],
    examTip: "Include a concise C++ code snippet showing `Base *b; Derived d; b = &d; b->display();` when explaining Runtime Polymorphism vs Function Overloading.",
    mcqs: [
      {
        question: "How does C++ implement runtime polymorphism internally?",
        options: ["Preprocessor macros", "vptr and vtable", "Inline expansion", "Name mangling only"],
        correctIndex: 1,
        explanation: "Every polymorphic class maintains a virtual table (vtable) and objects hold a hidden vptr."
      }
    ]
  },
  {
    id: "deld-kmap-flipflops-fsm",
    title: "Digital Electronics & Logic Design: K-Maps, Flip-Flops & Counters",
    subject: "Digital Electronics & Logic Design",
    unitHint: "Unit 1–4 (Boolean Algebra, Combinational & Sequential Logic)",
    branches: ["Computer", "IT", "ENTC", "Electrical", "AIDS"],
    years: ["SE"],
    subjectAliases: ["digital electronics & logic design", "digital electronics and logic design", "deld", "dld", "digital electronics", "210245", "mdm-221-cds", "mdm-221-itt", "204185"],
    keywords: ["k-map", "karnaugh", "minterm", "mux", "multiplexer", "flip flop", "jk flip flop", "race around", "counter", "shift register", "mealy", "moore", "fsm", "logic gates"],
    definition: "Digital Electronics uses Boolean logic and Karnaugh Maps (K-Maps) to minimize combinational circuits (MUX, Adders) and builds memory/counters from sequential Flip-Flops and Finite State Machines (Mealy/Moore).",
    intuition: "Combinational circuits depend ONLY on current inputs (no memory), while Sequential circuits feed Flip-Flop outputs back so state remembers past history.",
    corePoints: [
      "Universal Gates: NAND and NOR can implement any Boolean gate (NOT, AND, OR, XOR).",
      "K-Map minimization groups adjacent 2ᵏ cells (1, 2, 4, 8) using Gray code ordering; Don't-Care (X) cells enlarge groups.",
      "Master-Slave JK Flip-Flop eliminates the Race-Around condition (occurs when J=K=1 and clock pulse width > propagation delay).",
      "Asynchronous (Ripple) Counter clocks cascade bit-by-bit (slower), whereas Synchronous Counter shares one global clock.",
      "Moore FSM output depends ONLY on current state; Mealy FSM output depends on current state AND current input."
    ],
    formulasOrSpecs: [
      "n-bit MOD counter maximum states = 2ⁿ; To count N states: n = ⌈log₂(N)⌉ flip-flops",
      "Characteristic Equations: D: Q⁺ = D | JK: Q⁺ = JQ' + K'Q | T: Q⁺ = T ⊕ Q",
      "2ⁿ:1 Multiplexer requires n select lines and can implement any (n+1)-variable Boolean function"
    ],
    diagram: `Sequential Block Diagram:
Inputs ──► [ Combinational Logic ] ──► Next State ──► [ Flip-Flops (Clocked) ] ──► Outputs
                    ▲                                          │
                    └───────────── Present State ──────────────┘`,
    applications: [
      "CPU ALU adders, instruction decoders, and register files",
      "Digital frequency dividers, UART serial shift registers, and traffic light FSMs",
      "FPGA / Verilog HDL RTL synthesis"
    ],
    examTip: "Always show the Excitation Table (Qₙ → Qₙ₊₁ needed J,K or T inputs) cleanly before drawing the K-Maps for synchronous counter design.",
    mcqs: [
      {
        question: "Race-around condition in a level-triggered JK Flip-Flop occurs when:",
        options: ["J=0, K=0", "J=1, K=0", "J=1, K=1 and t_clk > t_pd", "J=0, K=1"],
        correctIndex: 2,
        explanation: "With J=K=1, the output toggles repeatedly during a single high clock pulse unless Master-Slave or edge-triggering is used."
      }
    ]
  },
  {
    id: "mp-8086-coa-cache",
    title: "Microprocessor (8086/80386) & Computer Organization (Pipelining, Cache)",
    subject: "Microprocessor / Computer Organization",
    unitHint: "Unit 1–5 (Architecture, Pipelining & Memory Hierarchy)",
    branches: ["Computer", "IT", "ENTC"],
    years: ["SE"],
    subjectAliases: ["microprocessor", "computer organization", "210254", "204203", "8086", "80386", "coa"],
    keywords: ["8086", "80386", "biu", "eu", "segmentation", "paging", "descriptor", "pipelining", "hazard", "cache mapping", "direct mapped", "set associative", "booth algorithm", "interrupt"],
    definition: "Microprocessor architecture splits execution into Bus Interface & Execution Units (8086) or Protected/Paging Mode (80386), while Computer Organization speeds up throughput via instruction pipelining and cache memory mapping.",
    intuition: "Cache keeps hot data close to the CPU using locality of reference, while pipelining works like a factory assembly line — overlapping Fetch, Decode, and Execute of consecutive instructions.",
    corePoints: [
      "8086 has a 20-bit address bus (1 MB memory) formed via 16-bit Segment × 16 + Offset (Physical Address = Seg × 10H + Offset) and a 6-byte instruction queue in BIU.",
      "80386 Protected Mode uses Segment Selectors indexing GDT/LDT Descriptors (Base + Limit + Access Rights) plus optional 4KB Paging.",
      "Cache Mapping: Direct Mapped (1 slot per line, fast, high conflict miss), Fully Associative (any slot, expensive CAM), k-Way Set Associative (best trade-off).",
      "Pipeline Hazards: Structural (hardware resource clash), Data (RAW/WAR/WAW — solved by forwarding/stalls), Control (branches — solved by branch prediction).",
      "Booth's Algorithm multiplies signed 2's-complement numbers efficiently by scanning bit pairs."
    ],
    formulasOrSpecs: [
      "8086 Physical Address = (Segment Register × 10H) + Offset",
      "Average Memory Access Time AMAT = Hit_Time + (Miss_Rate × Miss_Penalty)",
      "Ideal Pipeline Speedup = k (for k stages) when no stalls occur"
    ],
    diagram: `Memory Address Split (Cache Mapping):
┌─────────────────┬─────────────────┬──────────────────┐
│       Tag       │    Set / Line   │   Block Offset   │
└─────────────────┴─────────────────┴──────────────────┘`,
    applications: [
      "x86 OS kernel Protected Mode, GDT/IDT interrupt descriptors & virtual memory",
      "Modern multi-core L1/L2/L3 cache hierarchies",
      "RISC pipelined CPUs (ARM, RISC-V, MIPS)"
    ],
    examTip: "In 8086/80386 answers, always draw the Flag Register bits (CF, ZF, SF, OF, IF, DF) or Physical Address generation diagram for bonus clarity.",
    mcqs: [
      {
        question: "If CS = 2000H and IP = 1234H in 8086 real mode, what is the 20-bit physical address?",
        options: ["03234H", "21234H", "32340H", "20001H"],
        correctIndex: 1,
        explanation: "Physical Address = (2000H × 10H) + 1234H = 20000H + 1234H = 21234H."
      }
    ]
  },
  {
    id: "cg-clipping-transforms",
    title: "Computer Graphics: DDA/Bresenham, 2D/3D Transforms & Clipping",
    subject: "Computer Graphics",
    unitHint: "Unit 1–4 (Rasterization, Transforms & Clipping)",
    branches: ["Computer", "IT", "AIDS"],
    years: ["SE"],
    subjectAliases: ["computer graphics", "cg", "210244", "pcc-202-cds", "214449", "bresenham", "cohen sutherland"],
    keywords: ["dda", "bresenham", "midpoint circle", "polygon fill", "scanline", "cohen sutherland", "sutherland hodgman", "transformation", "homogeneous coordinates", "bezier", "projection"],
    definition: "Computer Graphics converts geometric primitives into pixel rasters (DDA, Bresenham), applies homogeneous 3×3 / 4×4 matrix transformations (Translate, Rotate, Scale), and clips lines/polygons to viewports.",
    intuition: "Homogeneous coordinates add an extra `1` dimension so Translation (addition) and Rotation/Scaling (multiplication) fuse into one clean matrix chain.",
    corePoints: [
      "Bresenham's Line Algorithm avoids floating-point division/rounding of DDA by using an integer decision parameter pₖ.",
      "Midpoint Circle uses 8-way symmetry so computing 1 octant generates the entire circle.",
      "Cohen-Sutherland Line Clipping assigns a 4-bit region outcode (`TBRL`: Top-Bottom-Right-Left); trivially accepts if `(code1 | code2) == 0`, trivially rejects if `(code1 & code2) != 0`.",
      "Sutherland-Hodgman clips polygons sequentially against Left, Right, Bottom, and Top window edges.",
      "Composite Homogeneous Transformation: Translate to origin → Rotate/Scale → Translate back."
    ],
    formulasOrSpecs: [
      "Bresenham (0 < m < 1): p₀ = 2Δy - Δx; if pₖ < 0: pₖ₊₁ = pₖ + 2Δy else pₖ + 2(Δy - Δx)",
      "2D Rotation matrix: [[cosθ, -sinθ, 0], [sinθ, cosθ, 0], [0, 0, 1]]",
      "Cohen-Sutherland Outcode bit 4-1: Top(8), Bottom(4), Right(2), Left(1)"
    ],
    diagram: `Cohen-Sutherland 4-Bit Region Codes (TBRL):
  1001 │ 1000 │ 1010
 ──────┼──────┼──────  Top edge
  0001 │ 0000 │ 0010   (0000 = Inside Viewport)
 ──────┼──────┼──────  Bottom edge
  0101 │ 0100 │ 0110`,
    applications: [
      "OpenGL / WebGL / Vulkan GPU rasterization pipelines",
      "CAD/CAM 3D modeling & Bezier vector fonts",
      "Video game camera frustum clipping & rendering"
    ],
    examTip: "When deriving Cohen-Sutherland, explicitly show `y = y₁ + m(x_edge - x₁)` and the bitwise OR/AND acceptance/rejection checks.",
    mcqs: [
      {
        question: "Why is Bresenham's algorithm preferred over DDA for hardware rasterization?",
        options: [
          "It uses complex logarithms",
          "It uses only integer arithmetic without floating-point rounding",
          "It only works for vertical lines",
          "It requires matrix inversion"
        ],
        correctIndex: 1,
        explanation: "Bresenham relies purely on integer addition, subtraction, and bit-shifting."
      }
    ]
  },
  {
    id: "toc-automata-turing",
    title: "Theory of Computation: DFA/NFA, Pumping Lemma, CFG, PDA & Turing Machine",
    subject: "Theory of Computation",
    unitHint: "Unit 1–5 (Chomsky Hierarchy & Computability)",
    branches: ["Computer", "IT"],
    years: ["TE"],
    subjectAliases: ["theory of computation", "toc", "310241", "310242", "314442", "automata"],
    keywords: ["dfa", "nfa", "regular expression", "pumping lemma", "cfg", "cnf", "gnf", "pda", "pushdown automata", "turing machine", "chomsky hierarchy", "halting problem", "np complete", "myhill nerode"],
    definition: "Theory of Computation classifies formal languages along the Chomsky Hierarchy — Regular (DFA/NFA), Context-Free (CFG/PDA), Context-Sensitive, and Recursively Enumerable (Turing Machine) — defining the theoretical limits of computation.",
    intuition: "DFA has finite memory (cannot count infinitely like aⁿbⁿ); adding ONE Stack gives a PDA (matches brackets/aⁿbⁿ); adding an infinite read/write Tape gives a Turing Machine (as powerful as any modern computer).",
    corePoints: [
      "Every NFA has an equivalent DFA via Subset Construction; Moore and Mealy machines are finite transducers with output.",
      "Pumping Lemma proves a language is NOT regular (e.g., {aⁿbⁿ | n ≥ 0}) or NOT context-free (e.g., {aⁿbⁿcⁿ}).",
      "CFG Simplification pipeline: Remove useless symbols → ε-productions → unit productions → convert to Chomsky Normal Form (A → BC | a) for CYK parsing.",
      "PDA accepts Context-Free Languages via Final State or Empty Stack; DPDA ⊂ NPDA (e.g., wwᴿ needs NPDA).",
      "Halting Problem is Undecidable (no Turing Machine can decide for all programs M,w whether M halts on w)."
    ],
    formulasOrSpecs: [
      "Chomsky Hierarchy: Type 3 (Regular / FA) ⊂ Type 2 (CFL / PDA) ⊂ Type 1 (CSL / LBA) ⊂ Type 0 (RE / TM)",
      "Arden's Theorem for RE conversion: R = Q + RP ⟹ R = QP* (if ε ∉ P)",
      "P ⊆ NP ⊆ PSPACE; NP-Complete = in NP AND every NP problem polynomial-time reduces to it"
    ],
    diagram: `Chomsky Hierarchy & Machines:
┌──────────────────────────────────────────┐
│ Type 0: Recursively Enumerable  (TM)     │
│  ┌────────────────────────────────────┐  │
│  │ Type 1: Context-Sensitive    (LBA) │  │
│  │  ┌──────────────────────────────┐  │  │
│  │  │ Type 2: Context-Free   (PDA) │  │  │
│  │  │  ┌────────────────────────┐  │  │  │
│  │  │  │ Type 3: Regular (DFA)  │  │  │  │
│  │  │  └────────────────────────┘  │  │  │
│  │  └──────────────────────────────┘  │  │
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘`,
    applications: [
      "Compiler lexical analyzers (RegEx/DFA) & syntax parsers (CFG/LL/LR)",
      "Protocol verification & pattern matching engines",
      "NP-Completeness reductions for algorithm feasibility"
    ],
    examTip: "In SPPU TOC exams, always draw transition diagrams with an explicit start arrow (`->`) and double circles for accepting states, and verify NFA→DFA transition tables cleanly.",
    mcqs: [
      {
        question: "Which machine recognizes the Context-Free Language L = { aⁿbⁿcⁿ | n ≥ 1 }?",
        options: ["DFA", "NFA", "Deterministic PDA", "Turing Machine (LBA)"],
        correctIndex: 3,
        explanation: "aⁿbⁿcⁿ is NOT Context-Free; it requires comparing three counts, needing a Linear Bounded Automaton / Turing Machine."
      },
      {
        question: "In Chomsky Normal Form (CNF), every production is of the form:",
        options: ["A → aB or A → a", "A → BC or A → a", "A → aBC", "A → ε always"],
        correctIndex: 1,
        explanation: "CNF allows only two non-terminals (A → BC) or a single terminal (A → a)."
      }
    ]
  }
];
