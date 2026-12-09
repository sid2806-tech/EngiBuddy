import type { TopicKnowledge } from "@/lib/ai-knowledge/types";

export const FE_MATHS_TOPICS: TopicKnowledge[] = [
  {
    id: "m1-matrices-eigen",
    title: "Matrices, Rank & Eigenvalues / Eigenvectors",
    subject: "Engineering Mathematics I",
    unitHint: "Unit 1 & 2 (Linear Algebra)",
    branches: ["FE", "Computer", "IT", "AIDS", "ENTC", "Mechanical", "Civil", "Electrical"],
    years: ["FE", "SE"],
    subjectAliases: ["engineering mathematics i", "m1", "matrices", "eigenvalues", "cayley hamilton"],
    keywords: ["matrix", "rank", "echelon", "eigenvalue", "eigenvector", "characteristic equation", "cayley hamilton", "diagonalization", "system of linear equations"],
    definition: "For an n×n square matrix A, a scalar λ is an eigenvalue and a non-zero vector X is its eigenvector if A·X = λ·X, obtained by solving det(A - λI) = 0.",
    intuition: "An eigenvector points along a direction that only stretches or shrinks (by factor λ) when transformed by matrix A, instead of rotating away.",
    corePoints: [
      "Rank ρ(A): Number of non-zero rows in row-echelon form; used via Rouché-Capelli theorem to test consistency (consistent iff ρ(A) = ρ([A|B])).",
      "Characteristic Equation: |A - λI| = 0 yields eigenvalues λ₁, λ₂, ..., λₙ.",
      "Properties: Sum of eigenvalues = trace(A); Product of eigenvalues = det(A).",
      "Cayley-Hamilton Theorem: Every square matrix satisfies its own characteristic equation — useful for computing A⁻¹ and higher powers Aᵏ.",
      "Diagonalization: A = P D P⁻¹ where columns of P are linearly independent eigenvectors."
    ],
    formulasOrSpecs: [
      "det(A - λI) = 0; Trace(A) = Σλᵢ; det(A) = Πλᵢ",
      "Symmetric matrix eigenvalues are always real; orthogonal eigenvectors for distinct λ",
      "Unique solution: ρ(A) = ρ([A|B]) = n; Infinite solutions: ρ(A) = ρ([A|B]) < n"
    ],
    diagram: `Characteristic Eq: |A - λI| = 0
         │
         ▼
Find Eigenvalues λ₁, λ₂, λ₃
         │
         ▼
Solve (A - λᵢI)X = 0 ──► Eigenvectors X₁, X₂, X₃
         │
         ▼
Verify: Σλᵢ = Trace(A) and Πλᵢ = |A|`,
    applications: [
      "Principal Component Analysis (PCA) in Machine Learning and Data Science",
      "Natural frequency & mode shape vibration analysis in Mechanical/Civil structures",
      "State-space stability analysis in Electrical & ENTC Control Systems"
    ],
    examTip: "In SPPU M1/M3 papers, always double-check trace and determinant of the 3×3 matrix before finding eigenvectors — it catches arithmetic slips immediately.",
    mcqs: [
      {
        question: "If a 3×3 matrix has eigenvalues 2, 3, and 5, what is its determinant?",
        options: ["10", "15", "30", "0"],
        correctIndex: 2,
        explanation: "Product of eigenvalues equals the determinant: 2 × 3 × 5 = 30."
      },
      {
        question: "A non-homogeneous linear system AX = B is consistent if and only if:",
        options: ["det(A) = 0", "ρ(A) = ρ([A|B])", "ρ(A) < n", "B = 0"],
        correctIndex: 1,
        explanation: "By Rouché-Capelli theorem, rank of coefficient matrix must equal rank of augmented matrix."
      }
    ]
  },
  {
    id: "m3-laplace-transform",
    title: "Laplace Transform, Inverse Laplace & Differential Equations",
    subject: "Engineering Mathematics III",
    unitHint: "Unit 1 & 2 (Laplace Transform)",
    branches: ["Computer", "IT", "ENTC", "Mechanical", "Civil", "Electrical", "AIDS"],
    years: ["SE"],
    subjectAliases: ["engineering mathematics iii", "engineering maths iii", "m3", "207001", "207002", "207003", "mdm-221-cvl", "mdm-221-mec"],
    keywords: ["laplace", "inverse laplace", "heaviside", "dirac delta", "convolution theorem", "shifting theorem", "s-domain"],
    definition: "The Laplace transform converts a time-domain function f(t) (t ≥ 0) into a complex frequency-domain function F(s) = ∫₀^∞ e^(-st) f(t) dt, turning linear differential equations into algebraic equations.",
    intuition: "Think of Laplace transform as translating calculus problems (derivatives and integrals) into high-school algebra in variable s, solving easily, and translating back via Inverse Laplace.",
    corePoints: [
      "First Shifting Theorem: L{e^(at) f(t)} = F(s - a).",
      "Multiplication by tⁿ: L{tⁿ f(t)} = (-1)ⁿ dⁿ/dsⁿ [F(s)].",
      "Division by t: L{f(t)/t} = ∫_s^∞ F(u) du.",
      "Derivative rule: L{y''(t)} = s²Y(s) - s·y(0) - y'(0); L{y'(t)} = sY(s) - y(0).",
      "Convolution Theorem: L⁻¹{F(s)·G(s)} = ∫₀^t f(u) g(t - u) du."
    ],
    formulasOrSpecs: [
      "L{1} = 1/s; L{tⁿ} = n!/s^(n+1); L{e^(at)} = 1/(s-a)",
      "L{sin(at)} = a/(s²+a²); L{cos(at)} = s/(s²+a²)",
      "L{sinh(at)} = a/(s²-a²); L{cosh(at)} = s/(s²-a²)",
      "L{u(t-a)} = e^(-as)/s; L{δ(t-a)} = e^(-as)"
    ],
    diagram: `Time Domain ODE: y'' + ay' + by = f(t)
         │  Apply L{·}
         ▼
s-Domain Algebra: (s² + as + b)Y(s) = RHS(s)
         │  Partial Fractions / Convolution
         ▼
Apply L⁻¹{·} ──► Exact Time Solution y(t)`,
    applications: [
      "Transient RL/RC/RLC circuit analysis in Electrical & ENTC",
      "Transfer function & pole-zero stability analysis in Control Systems",
      "Spring-mass-damper vibration solving in Mechanical Engineering"
    ],
    examTip: "Always state initial conditions y(0) and y'(0) cleanly when transforming y''(t) and verify poles before applying partial fractions.",
    mcqs: [
      {
        question: "What is the Laplace transform of e^(3t) sin(2t)?",
        options: ["2 / ((s-3)² + 4)", "2 / ((s+3)² + 4)", "(s-3) / ((s-3)² + 4)", "3 / ((s-2)² + 9)"],
        correctIndex: 0,
        explanation: "Using First Shifting Theorem on L{sin(2t)} = 2/(s²+4), replace s by (s - 3)."
      },
      {
        question: "What is L⁻¹{ 1 / (s(s + a)) }?",
        options: ["e^(-at)", "(1 - e^(-at)) / a", "t·e^(-at)", "cos(at)"],
        correctIndex: 1,
        explanation: "Partial fractions: (1/a)[1/s - 1/(s+a)] whose inverse is (1 - e^(-at))/a."
      }
    ]
  },
  {
    id: "m3-fourier-vector-pde",
    title: "Fourier Transform, Vector Calculus & PDEs",
    subject: "Engineering Mathematics III",
    unitHint: "Unit 3–5 (Fourier, Vector Calculus & Complex Variables)",
    branches: ["Computer", "IT", "ENTC", "Mechanical", "Civil", "Electrical", "AIDS"],
    years: ["SE"],
    subjectAliases: ["engineering mathematics iii", "m3", "fourier transform", "vector calculus", "cauchy residue"],
    keywords: ["fourier", "divergence", "curl", "stokes", "gauss divergence", "green theorem", "cauchy", "residue", "analytic function", "wave equation", "heat equation"],
    definition: "Fourier transform decomposes non-periodic signals into continuous frequency spectra, Vector Calculus links line, surface, and volume integrals via Green's, Stokes', and Gauss's theorems, and Complex Integration evaluates closed contour integrals via residues.",
    intuition: "Gauss and Stokes theorems let engineers convert hard boundary surface or volume flux integrals into whichever side is simpler to compute.",
    corePoints: [
      "Fourier Cosine & Sine Transforms simplify semi-infinite heat/wave boundary value problems.",
      "Solenoidal field: div(F) = ∇·F = 0; Irrotational field: curl(F) = ∇×F = 0 (F = ∇φ).",
      "Gauss Divergence Theorem: ∬_S F·n dS = ∭_V (∇·F) dV; Stokes Theorem: ∮_C F·dr = ∬_S (∇×F)·n dS.",
      "Cauchy-Riemann Equations for analytic f(z) = u + iv: ∂u/∂x = ∂v/∂y and ∂u/∂y = -∂v/∂x.",
      "Cauchy Residue Theorem: ∮_C f(z) dz = 2πi × Σ(Residues at poles inside C)."
    ],
    formulasOrSpecs: [
      "Work Done W = ∫_C F·dr (zero over closed loop if ∇×F = 0)",
      "Simple pole residue at z = a: Res(a) = lim_(z→a) (z - a)f(z)",
      "1D Heat Eq: ∂u/∂t = c² ∂²u/∂x²; 1D Wave Eq: ∂²u/∂t² = c² ∂²u/∂x²"
    ],
    applications: [
      "Signal spectrum analysis and filtering in DSP & Communications",
      "Electromagnetic Maxwell equations & fluid flux balance",
      "Thermal conduction and vibrating string/membrane PDE modeling"
    ],
    examTip: "In Cauchy Residue problems, always check which poles lie strictly INSIDE the given circle |z - z₀| = R before summing residues.",
    mcqs: [
      {
        question: "A vector field F is called irrotational if:",
        options: ["∇·F = 0", "∇×F = 0", "∇²F = 0", "F·r = 0"],
        correctIndex: 1,
        explanation: "Curl (∇×F) measures rotation/vorticity; zero curl means irrotational and conservative."
      },
      {
        question: "For f(z) = u(x,y) + i v(x,y) to be analytic, Cauchy-Riemann equations require:",
        options: ["u_x = v_x and u_y = v_y", "u_x = v_y and u_y = -v_x", "u_x = -v_y and u_y = v_x", "u_xx + u_yy = v"],
        correctIndex: 1,
        explanation: "Standard CR conditions are ∂u/∂x = ∂v/∂y and ∂u/∂y = -∂v/∂x."
      }
    ]
  },
  {
    id: "dm-logic-poset-graphs",
    title: "Discrete Mathematics: Logic, Posets, Hasse Diagrams & Graph Theory",
    subject: "Discrete Mathematics",
    unitHint: "Unit 1–5 (Logic, Relations, Combinatorics & Graphs)",
    branches: ["Computer", "IT", "AIDS"],
    years: ["SE"],
    subjectAliases: ["discrete mathematics", "discrete structures", "210241", "pcc-203-csc", "214441", "dm"],
    keywords: ["propositional logic", "tautology", "pigeonhole", "poset", "hasse diagram", "lattice", "euler", "hamiltonian", "planar graph", "chromatic number", "recurrence", "group"],
    definition: "Discrete Mathematics studies countable structures including propositional/predicate logic, equivalence & partial order relations, recurrence relations, graphs, trees, and algebraic groups.",
    intuition: "It gives Computer Engineers the exact mathematical grammar needed to prove algorithm correctness, schedule tasks with dependencies (Posets), and model networks (Graphs).",
    corePoints: [
      "Equivalence Relation: Reflexive + Symmetric + Transitive (partitions a set into equivalence classes).",
      "Partial Order (POSET): Reflexive + Antisymmetric + Transitive; visualized via Hasse Diagram (drops self-loops and transitive edges).",
      "Euler Graph: Connected graph where EVERY vertex has even degree (allows Euler circuit traversing every edge once).",
      "Planar Graph (Euler's Formula): v - e + r = 2 (K₅ and K₃,₃ are classic non-planar graphs by Kuratowski's theorem).",
      "Pigeonhole Principle: Putting n+1 items into n boxes guarantees at least one box has ≥ 2 items."
    ],
    formulasOrSpecs: [
      "Sum of degrees: Σ deg(v) = 2|E| (Handshaking Lemma)",
      "Complete graph Kₙ edges = n(n-1)/2; Tree with n vertices has n - 1 edges",
      "Linear homogeneous recurrence aₙ + c₁aₙ₋₁ + c₂aₙ₋₂ = 0 solved via characteristic roots"
    ],
    diagram: `Example Hasse Diagram for Divisibility on {1, 2, 3, 6}:
       6          (Greatest / Top element)
      / \\
     2   3
      \\ /
       1          (Least / Bottom element)`,
    applications: [
      "Dependency resolution in OS scheduling and package managers (DAG / Poset)",
      "Network routing & circuit layout planarity checks",
      "Cryptography and error-correcting codes using Finite Groups & Rings"
    ],
    examTip: "To distinguish Euler vs Hamiltonian questions quickly in SPPU exams: Euler checks vertex DEGREES (even/at most 2 odd); Hamiltonian visits every VERTEX once (Dirac's theorem: deg(v) ≥ n/2).",
    mcqs: [
      {
        question: "Which properties define a Partial Ordering Relation (POSET)?",
        options: [
          "Reflexive, Symmetric, Transitive",
          "Reflexive, Antisymmetric, Transitive",
          "Irreflexive, Symmetric, Transitive",
          "Reflexive, Asymmetric, Intransitive"
        ],
        correctIndex: 1,
        explanation: "Equivalence uses symmetric; POSET replaces symmetry with antisymmetry."
      },
      {
        question: "A connected graph has an Euler circuit if and only if:",
        options: [
          "Every vertex has odd degree",
          "Every vertex has even degree",
          "It is complete",
          "v - e + r = 2"
        ],
        correctIndex: 1,
        explanation: "Euler's theorem states every vertex must have even degree to enter and leave along unused edges."
      }
    ]
  },
  {
    id: "fe-physics-lasers-quantum",
    title: "Engineering Physics: Lasers, Optical Fiber & Quantum Mechanics",
    subject: "Engineering Physics",
    unitHint: "FE Unit 2–4 (Optics, Lasers & Quantum)",
    branches: ["FE"],
    years: ["FE"],
    subjectAliases: ["engineering physics", "physics", "fe physics", "laser", "optical fiber", "schrodinger"],
    keywords: ["laser", "population inversion", "stimulated emission", "optical fiber", "numerical aperture", "acceptance angle", "interference", "diffraction", "heisenberg", "schrodinger"],
    definition: "Engineering Physics covers wave optics, coherent light generation in Lasers via stimulated emission and population inversion, Total Internal Reflection in optical fibers, and wave-particle duality via Schrödinger's equation.",
    intuition: "Optical fibers trap light pulses using refractive index contrast, while Lasers amplify synchronized photons in phase between two mirrors.",
    corePoints: [
      "Laser requisites: Metastable state, Pumping mechanism, Optical Resonator, and Population Inversion (N₂ > N₁).",
      "He-Ne Laser (4-level) produces continuous 632.8 nm red beam; Ruby laser (3-level) is pulsed.",
      "Optical Fiber works on Total Internal Reflection (TIR) when core index n₁ > cladding index n₂ and θ > θ_c.",
      "Numerical Aperture (NA) measures light-gathering capacity: NA = sin(θ_a) = √(n₁² - n₂²).",
      "Schrödinger's Time-Independent Eq: ∇²ψ + (8π²m/h²)(E - V)ψ = 0; |ψ|² gives probability density."
    ],
    formulasOrSpecs: [
      "Numerical Aperture: NA = √(n₁² - n₂²) ≈ n₁√(2Δ)",
      "De Broglie wavelength: λ = h / p = h / √(2m·eV)",
      "Heisenberg uncertainty: Δx · Δp ≥ ħ/2"
    ],
    diagram: `Cladding (n₂) ─────────────────────────────
Core     (n₁ > n₂)  ──θ_a──►  /\\    /\\    /\\  (TIR)
Cladding (n₂) ─────────────────────────────`,
    applications: [
      "High-bandwidth FTTH fiber-optic broadband communications",
      "Laser cutting, LIDAR distance measurement, and barcode/medical surgery",
      "Quantum tunneling in Flash memory, Tunnel diodes, and Scanning Tunneling Microscopes"
    ],
    examTip: "Memorize the exact distinction between 3-level (Ruby, pulsed) and 4-level (He-Ne, continuous, lower threshold) lasers — it is a classic SPPU 6-mark question.",
    mcqs: [
      {
        question: "Total Internal Reflection in an optical fiber occurs when:",
        options: [
          "n₁ < n₂",
          "n₁ > n₂ and angle of incidence > critical angle",
          "n₁ = n₂",
          "Cladding is opaque"
        ],
        correctIndex: 1,
        explanation: "Light traveling from denser core (n₁) to rarer cladding (n₂) above critical angle undergoes TIR."
      }
    ]
  },
  {
    id: "fe-chemistry-mechanics",
    title: "Engineering Chemistry & Engineering Mechanics (FE Core)",
    subject: "Engineering Chemistry / Engineering Mechanics",
    unitHint: "FE Common Core",
    branches: ["FE", "Civil", "Mechanical"],
    years: ["FE"],
    subjectAliases: ["engineering chemistry", "engineering mechanics", "mechanics", "chemistry", "hardness", "friction", "truss"],
    keywords: ["hardness", "edta", "zeolite", "ion exchange", "corrosion", "equilibrium", "lami theorem", "truss", "centroid", "moment of inertia", "friction", "varignon"],
    definition: "Engineering Chemistry covers water softening (EDTA, Zeolite, Ion-Exchange), corrosion control, and polymers/fuels; Engineering Mechanics covers static equilibrium (ΣFx=0, ΣFy=0, ΣM=0), trusses, friction, and centroids.",
    intuition: "Mechanics balances every external force and turning moment to keep structures stable, while water chemistry removes Ca²⁺/Mg²⁺ scale-forming ions before industrial boilers fail.",
    corePoints: [
      "Water Hardness (CaCO₃ eq): Temporary (bicarbonates, removed by boiling) vs Permanent (chlorides/sulfates, removed by Zeolite/Ion Exchange).",
      "Corrosion prevention: Galvanic cathodic protection (sacrificial Zn/Mg anode) & impressed current.",
      "Lami's Theorem: Three coplanar concurrent forces in equilibrium obey F₁/sinα = F₂/sinβ = F₃/sinγ.",
      "Varignon's Theorem: Moment of a resultant about any point equals algebraic sum of moments of component forces.",
      "Method of Joints vs Method of Sections for planar trusses; Dry Friction F_max = μ·N."
    ],
    formulasOrSpecs: [
      "Temporary + Permanent Hardness expressed in ppm (mg/L of CaCO₃ equivalent)",
      "Parallel Axis Theorem: I_AB = I_G + A·h²; Angle of friction tan(φ) = μ_s",
      "Centroids: Triangle h/3 from base; Semicircle 4R/(3π) from base"
    ],
    applications: [
      "Boiler feedwater treatment in thermal power plants",
      "Bridge and roof truss force design in Civil & Mechanical structures",
      "Belt drives, wedges, and brake friction analysis"
    ],
    examTip: "In FE Mechanics Free Body Diagrams (FBDs), always draw support reactions first (Roller: 1 normal, Hinge: Rx & Ry, Fixed: Rx, Ry, M) before writing ΣFx=0, ΣFy=0, ΣM=0.",
    mcqs: [
      {
        question: "Permanent hardness of water is caused by:",
        options: [
          "Calcium & Magnesium bicarbonates",
          "Chlorides & Sulfates of Ca and Mg",
          "Dissolved Oxygen",
          "Sodium chloride"
        ],
        correctIndex: 1,
        explanation: "Ca/Mg chlorides and sulfates cannot be removed by simple boiling and cause permanent hardness."
      }
    ]
  }
];
