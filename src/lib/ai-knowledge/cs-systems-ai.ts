import type { TopicKnowledge } from "@/lib/ai-knowledge/types";

export const CS_SYSTEMS_AI_TOPICS: TopicKnowledge[] = [
  {
    id: "dbms-normalization-bcnf",
    title: "DBMS: Functional Dependencies, Normalization (1NF to BCNF) & ACID",
    subject: "Database Management Systems",
    unitHint: "Unit 2–4 (Relational Design & Transactions)",
    branches: ["Computer", "IT", "AIDS", "ENTC"],
    years: ["SE", "TE"],
    subjectAliases: ["database management systems", "database management system", "dbms", "310241", "210655", "pcc-202-csd"],
    keywords: ["normalization", "bcnf", "3nf", "2nf", "1nf", "functional dependency", "candidate key", "acid", "2pl", "concurrency", "serializability", "b+ tree", "er diagram", "sql join"],
    definition: "Normalization systematically decomposes relational tables using Functional Dependencies (FDs) to eliminate insertion, deletion, and update anomalies while preserving lossless-join and dependency-preserving properties.",
    intuition: "Storing a student's branch name next to 500 library rows wastes space and breaks consistency when renamed — normalization separates entities so every fact lives in ONE authoritative place.",
    corePoints: [
      "1NF: Atomic attribute values (no repeating groups / multi-valued cells).",
      "2NF: In 1NF AND zero Partial Dependency (no non-prime attribute depends on part of a composite candidate key).",
      "3NF: In 2NF AND zero Transitive Dependency (for X → A, either X is superkey OR A is prime attribute).",
      "BCNF: Strictly stronger than 3NF — for EVERY non-trivial FD X → Y, X MUST be a superkey.",
      "ACID Transactions: Atomicity (all-or-none), Consistency (valid invariants), Isolation (concurrent execution matches serial order via 2PL), Durability (survives crash via WAL)."
    ],
    formulasOrSpecs: [
      "Lossless Join Condition for R₁, R₂: (R₁ ∩ R₂) → R₁ OR (R₁ ∩ R₂) → R₂",
      "Strict 2PL: Holds all exclusive (X) locks until COMMIT/ABORT (prevents cascading aborts)"
    ],
    diagram: `Normalization Ladder:
Unnormalized ──► 1NF (Atomic values)
                  │
                  ▼ Remove Partial Dependency
                 2NF
                  │
                  ▼ Remove Transitive Dependency
                 3NF (Always lossless + dependency preserving)
                  │
                  ▼ Every determinant is a Superkey
                 BCNF`,
    comparison: {
      headers: ["Normal Form", "Rule", "Lossless?", "Dependency Preserving?"],
      rows: [
        ["2NF", "No partial FD", "Yes", "Yes"],
        ["3NF", "X is superkey OR Y is prime", "Yes", "Always guaranteed"],
        ["BCNF", "X is ALWAYS a superkey", "Yes", "Not always guaranteed"]
      ]
    },
    applications: [
      "OLTP Banking / E-Commerce PostgreSQL & MySQL schema design",
      "Multi-user concurrency control in cloud distributed databases",
      "B+ Tree range indexing for fast query execution plans"
    ],
    examTip: "To find Candidate Keys in SPPU DBMS questions, split attributes into L (LHS only), R (RHS only), M (both), and N (neither): attributes in N & L-only MUST appear in every candidate key!",
    mcqs: [
      {
        question: "A relation R is in BCNF if for every non-trivial functional dependency X → Y:",
        options: [
          "Y is a prime attribute",
          "X is a superkey",
          "X is a proper subset of candidate key",
          "R has no multivalued dependencies"
        ],
        correctIndex: 1,
        explanation: "BCNF requires the left-hand side determinant X of every non-trivial FD to be a superkey."
      },
      {
        question: "Which property of ACID ensures committed changes survive power failure?",
        options: ["Atomicity", "Consistency", "Isolation", "Durability"],
        correctIndex: 3,
        explanation: "Durability guarantees committed data is persisted in non-volatile storage via logs."
      }
    ]
  },
  {
    id: "os-scheduling-deadlock-paging",
    title: "Operating Systems: CPU Scheduling, Semaphores, Deadlock & Paging",
    subject: "Operating Systems",
    unitHint: "Unit 2–5 (Process Management & Memory)",
    branches: ["Computer", "IT", "AIDS"],
    years: ["SE", "TE"],
    subjectAliases: ["operating systems", "operating system", "operating system designs", "os", "217521", "pcc-203-com", "314451"],
    keywords: ["cpu scheduling", "fcfs", "sjf", "round robin", "deadlock", "bankers algorithm", "semaphore", "producer consumer", "paging", "page replacement", "lru", "thrashing", "disk scheduling", "tlb"],
    definition: "An Operating System virtualizes hardware by scheduling CPU bursts across processes (FCFS, SJF, RR), preventing synchronization deadlocks (Semaphores, Banker's Algorithm), and mapping virtual pages to physical frames via Paging & TLB.",
    intuition: "Virtual memory lets every program think it owns contiguous RAM using a Page Table map, while CPU scheduling shares core time fairly without starving short jobs.",
    corePoints: [
      "CPU Scheduling: SJF gives minimum average waiting time; Round Robin guarantees bounded response time via time quantum q.",
      "4 Coffman Deadlock Conditions (ALL 4 required): Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.",
      "Banker's Algorithm checks Safety Sequence (Need[i] = Max[i] - Allocation[i] ≤ Work) before granting resources.",
      "Paging avoids external fragmentation; Page Fault loads missing page from disk using FIFO, Optimal (Belady's), or LRU replacement.",
      "Belady's Anomaly: FIFO can suffer MORE page faults when given MORE frames; Optimal & LRU never do."
    ],
    formulasOrSpecs: [
      "Turnaround Time TAT = Completion - Arrival; Waiting Time WT = TAT - Burst",
      "Effective Access Time EAT = h(TLB + Mem) + (1 - h)(TLB + 2·Mem)",
      "Semaphore operations: wait(S) decrements/blocks if S ≤ 0; signal(S) increments/wakes"
    ],
    diagram: `CPU Logical Address: [ Page Number (p) | Offset (d) ]
                           │
                     Check TLB / Page Table
                           ▼
Physical Address:    [ Frame Number (f) | Offset (d) ]`,
    applications: [
      "Linux CFS scheduler and Windows thread preemption",
      "OS virtual memory & copy-on-write fork()",
      "Mutex locks in concurrent servers and producer-consumer queues"
    ],
    examTip: "In CPU Scheduling numericals, always draw the Gantt Chart accurately with timestamps before filling the Arrival/Completion/TAT/WT table.",
    mcqs: [
      {
        question: "Which page replacement algorithm can exhibit Belady's Anomaly?",
        options: ["Optimal", "LRU", "FIFO", "LFU"],
        correctIndex: 2,
        explanation: "FIFO is not a stack algorithm, so allocating more frames can occasionally increase page faults."
      },
      {
        question: "Breaking which condition prevents deadlock by imposing a global numeric lock ordering?",
        options: ["Mutual Exclusion", "Hold & Wait", "No Preemption", "Circular Wait"],
        correctIndex: 3,
        explanation: "Acquiring resources strictly in increasing numeric order eliminates circular wait chains."
      }
    ]
  },
  {
    id: "cn-osi-tcp-subnetting",
    title: "Computer Networks: OSI/TCP-IP, IPv4 Subnetting & TCP 3-Way Handshake",
    subject: "Computer Networks",
    unitHint: "Unit 1–5 (Layers, Subnetting, Routing & Transport)",
    branches: ["Computer", "IT", "AIDS", "ENTC"],
    years: ["TE", "SE", "BE"],
    subjectAliases: ["computer networks", "computer network", "computer network technology", "cn", "310251", "317521", "314441", "404182", "tcp"],
    keywords: ["osi", "tcp/ip", "3-way handshake", "tcp vs udp", "subnetting", "cidr", "sliding window", "go back n", "crc", "dijkstra", "congestion control", "dns", "http", "arp"],
    definition: "Computer Networks govern reliable end-to-end packet delivery across the 7-layer OSI / 4-layer TCP-IP stack using MAC/LLC framing, IPv4/CIDR routing, and TCP's 3-way handshake with flow & congestion control.",
    intuition: "IP finds WHICH machine across the planet (best-effort routing), while TCP ensures every byte arrives in order without overflowing the receiver or choking the network.",
    corePoints: [
      "OSI 7 Layers: Physical → Data Link (Frames/MAC) → Network (Packets/IP) → Transport (Segments/TCP-UDP) → Session → Presentation → Application.",
      "TCP 3-Way Handshake: Client sends SYN(seq=x) → Server replies SYN-ACK(seq=y, ack=x+1) → Client sends ACK(ack=y+1).",
      "Error & Flow Control: CRC detects burst errors; Sliding Window (Go-Back-N & Selective Repeat) pipelines frames across BDP.",
      "TCP Congestion Control phases: Slow Start (exponential cwnd growth) → Congestion Avoidance (AIMD linear growth) → Fast Retransmit / Recovery (3 duplicate ACKs).",
      "CIDR /26 subnet leaves 6 host bits → 2⁶ - 2 = 62 usable hosts per subnet."
    ],
    formulasOrSpecs: [
      "Usable hosts in /n subnet = 2^(32 - n) - 2",
      "Link Utilization (Stop & Wait) U = T_t / (T_t + 2·T_p) = 1 / (1 + 2a)",
      "Optimal Window Size W = 1 + 2a (Bandwidth-Delay Product)"
    ],
    diagram: `TCP 3-Way Handshake Connection Setup:
  Client                               Server
    │ ─────── SYN (seq = x) ───────────► │  SYN-RCVD
    │ ◄─── SYN-ACK (seq = y, ack = x+1) ─│
    │ ─────── ACK (ack = y+1) ─────────► │  ESTABLISHED`,
    comparison: {
      headers: ["Feature", "TCP (RFC 793)", "UDP (RFC 768)"],
      rows: [
        ["Connection", "Connection-oriented (3-way handshake)", "Connectionless"],
        ["Reliability", "Guaranteed, ordered, ACK + retransmit", "Best-effort, no ordering"],
        ["Header Overhead", "20–60 bytes", "8 bytes (lightweight)"],
        ["Use Cases", "HTTP/HTTPS, SSH, FTP, SMTP", "DNS, VoIP, Gaming, Video streaming"]
      ]
    },
    applications: [
      "Enterprise VPC / CIDR IP subnet allocation",
      "HTTPS TLS + TCP web communication",
      "OSPF Link-State and BGP Autonomous System Internet routing"
    ],
    examTip: "In IPv4 Subnetting numericals, always list: Network ID, First Usable IP, Last Usable IP, Broadcast ID, and Subnet Mask clearly.",
    mcqs: [
      {
        question: "How many usable host addresses are available in a /26 IPv4 subnet?",
        options: ["30", "62", "64", "126"],
        correctIndex: 1,
        explanation: "32 - 26 = 6 host bits -> 2⁶ - 2 (network & broadcast) = 62 usable hosts."
      },
      {
        question: "Which layer is responsible for end-to-end port-to-port delivery and flow control?",
        options: ["Data Link Layer", "Network Layer", "Transport Layer", "Session Layer"],
        correctIndex: 2,
        explanation: "Transport Layer (TCP/UDP) manages port addressing, segmentation, and flow control."
      }
    ]
  },
  {
    id: "se-stqa-agile-testing",
    title: "Software Engineering & STQA: Agile/Scrum, COCOMO & White/Black-Box Testing",
    subject: "Software Engineering / STQA",
    unitHint: "Unit 1–5 (Process Models, Design & Testing)",
    branches: ["Computer", "IT", "AIDS"],
    years: ["SE", "TE", "BE"],
    subjectAliases: ["software engineering", "software testing & quality assurance", "stqa", "210253", "214454", "410245b", "410245d"],
    keywords: ["sdlc", "waterfall", "agile", "scrum", "cocomo", "srs", "uml", "black box", "white box", "cyclomatic complexity", "equivalence partitioning", "boundary value", "regression testing"],
    definition: "Software Engineering applies disciplined process models (Agile, Scrum, Spiral) and estimation (COCOMO), while STQA validates software correctness using Black-Box (BVA, Equivalence) and White-Box (Basis Path, Cyclomatic Complexity) testing.",
    intuition: "Black-Box tests check WHAT the app outputs without reading source code; White-Box tests check every IF/ELSE branch inside the code using McCabe's Cyclomatic Complexity.",
    corePoints: [
      "Agile Manifesto values Working Software & Responding to Change across short 1–4 week Scrum Sprints.",
      "COCOMO Effort E = a · (KLOC)^b person-months (Organic, Semi-Detached, Embedded).",
      "Black-Box Techniques: Equivalence Class Partitioning, Boundary Value Analysis (min, min+, nom, max-, max), Decision Tables.",
      "White-Box Testing: Statement Coverage, Branch Coverage, and Basis Path Testing using Control Flow Graph (CFG).",
      "V-Model pairs every dev stage directly with its test level (Unit → Integration → System → UAT)."
    ],
    formulasOrSpecs: [
      "McCabe Cyclomatic Complexity: V(G) = E - N + 2 = P + 1 = Number of Regions",
      "Boundary Value Analysis test cases for n inputs = 4n + 1"
    ],
    diagram: `Agile Scrum Loop:
Product Backlog ──► Sprint Planning ──► 2-Wk Sprint (Daily Standup) ──► Review & Retro`,
    applications: [
      "CI/CD automated unit & integration test pipelines",
      "Enterprise Sprint velocity tracking & effort sizing",
      "Selenium / Playwright end-to-end quality assurance"
    ],
    examTip: "In STQA exams, memorize all three Cyclomatic Complexity formulas (`E - N + 2`, `P + 1`, `Regions`) so you can verify your CFG count twice.",
    mcqs: [
      {
        question: "If a Control Flow Graph has 12 edges (E) and 9 nodes (N), what is its Cyclomatic Complexity V(G)?",
        options: ["3", "4", "5", "6"],
        correctIndex: 2,
        explanation: "V(G) = E - N + 2 = 12 - 9 + 2 = 5 independent paths."
      }
    ]
  },
  {
    id: "ai-ml-dl-models",
    title: "AI, Machine Learning & Deep Learning: Search, Supervised/Unsupervised & CNN/Transformers",
    subject: "Artificial Intelligence / Machine Learning / Deep Learning",
    unitHint: "Unit 1–5 (Heuristic Search, ML Algorithms & Neural Nets)",
    branches: ["AIDS", "Computer", "IT", "ENTC"],
    years: ["SE", "TE", "BE"],
    subjectAliases: ["artificial intelligence", "machine learning", "deep learning", "natural language processing", "nlp", "data science & big data analytics", "417521", "410250", "310253", "pcc-202-aid", "417532d", "ai", "ml", "dl"],
    keywords: ["a star", "minimax", "alpha beta", "gradient descent", "linear regression", "logistic regression", "svm", "decision tree", "entropy", "random forest", "k-means", "pca", "bias variance", "backpropagation", "cnn", "rnn", "lstm", "transformer", "tfidf", "mapreduce"],
    definition: "Artificial Intelligence uses informed search (A*, Minimax/Alpha-Beta) and logic; Machine Learning learns predictive models from data (Regression, SVM, Decision Trees, K-Means); Deep Learning trains multi-layer Neural Networks (CNN, RNN/LSTM, Transformers) via backpropagation.",
    intuition: "ML trades off Bias (underfitting simplicity) and Variance (overfitting memorization) by optimizing loss over training features, while Deep Learning learns hierarchical features automatically.",
    corePoints: [
      "A* Search: f(n) = g(n) + h(n); optimal and complete when heuristic h(n) is admissible (never overestimates true cost).",
      "Linear vs Logistic Regression: Linear predicts continuous values via MSE; Logistic applies Sigmoid σ(z) = 1/(1 + e^(-z)) for classification via Binary Cross-Entropy.",
      "Decision Trees split nodes maximizing Information Gain = Entropy(Parent) - Σ weighted Entropy(Children); Random Forest ensembles many trees via Bagging.",
      "Support Vector Machine (SVM) maximizes the margin 2/‖w‖ between classes using Kernel Trick (RBF, Polynomial) for non-linear separation.",
      "CNN uses Convolution + ReLU + Pooling for spatial vision; Transformers use Self-Attention (softmax(QKᵀ/√d)V) for sequence/LLM modeling."
    ],
    formulasOrSpecs: [
      "Entropy H(S) = -Σ pᵢ log₂(pᵢ) | Gini = 1 - Σ pᵢ²",
      "Precision = TP/(TP+FP) | Recall = TP/(TP+FN) | F1 = 2·P·R/(P+R)",
      "Gradient Descent Update: θ ← θ - α ∇J(θ)"
    ],
    diagram: `Bias-Variance Trade-off:
High Bias (Underfitting) ◄─── Sweet Spot ───► High Variance (Overfitting)
  (Too simple model)      (Generalizes well)    (Memorizes noise)`,
    applications: [
      "Medical image segmentation & object detection (CNNs)",
      "Large Language Models, machine translation & RAG search (Transformers)",
      "Fraud detection, churn prediction & recommender systems"
    ],
    examTip: "In SPPU ML answers, always include the Loss Function equation, Optimization rule, and Precision/Recall/Confusion Matrix definitions.",
    mcqs: [
      {
        question: "In A* search f(n) = g(n) + h(n), A* is guaranteed optimal if heuristic h(n) is:",
        options: ["Zero everywhere", "Admissible (h(n) ≤ h*(n))", "Greater than g(n)", "Exponential"],
        correctIndex: 1,
        explanation: "An admissible heuristic never overestimates actual remaining cost to the goal."
      },
      {
        question: "Which activation function solves the vanishing gradient problem in hidden layers best?",
        options: ["Sigmoid", "Step function", "ReLU (max(0, x))", "Linear identity"],
        correctIndex: 2,
        explanation: "ReLU keeps gradient = 1 for positive activations instead of squashing derivatives toward 0."
      }
    ]
  },
  {
    id: "ics-cloud-blockchain",
    title: "Cybersecurity, Cloud Computing & Blockchain Architecture",
    subject: "Information & Cyber Security / Cloud Computing / Blockchain",
    unitHint: "BE Core & Electives (Crypto, Cloud & DLT)",
    branches: ["Computer", "IT", "AIDS", "ENTC"],
    years: ["TE", "BE"],
    subjectAliases: ["information & cyber security", "cyber security", "cloud computing", "blockchain technology", "ics", "410251", "310254c", "410253c", "410243", "rsa", "aes"],
    keywords: ["aes", "des", "rsa", "diffie hellman", "digital signature", "sha", "sql injection", "xss", "iaas", "paas", "saas", "docker", "kubernetes", "virtualization", "blockchain", "merkle tree", "smart contract", "proof of work"],
    definition: "Information Security protects CIA (Confidentiality, Integrity, Availability) via symmetric/asymmetric cryptography (AES, RSA, Diffie-Hellman); Cloud delivers elastic IaaS/PaaS/SaaS compute; Blockchain provides tamper-evident distributed ledgers using hash chains and consensus.",
    intuition: "Symmetric AES is a super-fast shared safe lock; Asymmetric RSA solves how to share that key safely over an untrusted wire; Blockchain chains blocks via SHA-256 hashes so changing old history breaks every block after it.",
    corePoints: [
      "CIA Triad: Confidentiality (Encryption), Integrity (SHA-256 / HMAC), Availability (Redundancy / Anti-DDoS).",
      "RSA Asymmetric Crypto: Choose primes p,q; n = p·q; φ(n) = (p-1)(q-1); e·d ≡ 1 mod φ(n); Cipher C = Mᵉ mod n; Plaintext M = Cᵈ mod n.",
      "Diffie-Hellman Key Exchange computes shared secret K = g^(ab) mod p without transmitting a or b.",
      "Cloud Service Models: IaaS (EC2/VMs), PaaS (App Engine/Vercel), SaaS (Gmail/Docs); Containers (Docker) share host OS kernel unlike heavy Hypervisor VMs.",
      "Blockchain blocks hold PrevHash, Timestamp, Merkle Root of transactions, and Nonce validated via PoW/PoS consensus."
    ],
    formulasOrSpecs: [
      "RSA Encryption: C = Mᵉ mod n | Decryption: M = Cᵈ mod n",
      "AES Block Size = 128 bits | Key Sizes = 128 / 192 / 256 bits"
    ],
    diagram: `Blockchain Hash Chain:
[ Block #N-1 ]                 [ Block #N ]                   [ Block #N+1 ]
  Hash: 00a4...  ◄── PrevHash ── Hash: 00f9...  ◄── PrevHash ── Hash: 007c...
  Merkle Root                    Merkle Root                    Merkle Root`,
    applications: [
      "HTTPS/TLS certificates and Zero-Trust API authentication",
      "Auto-scaling microservices with Docker & Kubernetes on AWS/GCP",
      "Tamper-proof supply chain logs and Ethereum Solidity Smart Contracts"
    ],
    examTip: "Practice one end-to-end small-prime RSA numerical (e.g., p=3, q=11) — it frequently appears for 6–8 marks in SPPU ICS papers.",
    mcqs: [
      {
        question: "In RSA, if p = 5 and q = 11, what is Euler's totient φ(n)?",
        options: ["55", "40", "44", "50"],
        correctIndex: 1,
        explanation: "φ(n) = (p - 1)(q - 1) = 4 × 10 = 40."
      },
      {
        question: "Which cloud service model manages OS, runtime, and servers automatically so developers deploy only application code?",
        options: ["IaaS", "PaaS", "SaaS", "Bare Metal"],
        correctIndex: 1,
        explanation: "Platform-as-a-Service (PaaS) abstracts OS/runtime management while letting devs deploy code."
      }
    ]
  }
];
