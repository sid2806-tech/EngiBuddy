import type { TopicKnowledge } from "@/lib/ai-knowledge/types";

export const MECHANICAL_TOPICS: TopicKnowledge[] = [
  {
    id: "mech-thermodynamics-cycles",
    title: "Thermodynamics & Power Cycles (Carnot, Otto, Diesel, Rankine, VCRS)",
    subject: "Thermodynamics / Applied Thermodynamics",
    unitHint: "Unit 1–5 (Laws, Entropy & Air/Vapor Cycles)",
    branches: ["Mechanical", "FE"],
    years: ["SE", "TE", "BE"],
    subjectAliases: ["thermodynamics", "applied thermodynamics", "refrigeration and airconditioning", "202043", "202048", "otto", "diesel", "rankine"],
    keywords: ["first law", "second law", "entropy", "clausius", "carnot", "otto cycle", "diesel cycle", "rankine cycle", "vcrs", "cop", "enthalpy", "compression ratio", "psychrometry"],
    definition: "Thermodynamics relates heat, work, internal energy, and entropy across thermodynamic cycles — Carnot (ideal efficiency limit), Otto (petrol SI engines), Diesel (CI engines), Rankine (steam power plants), and Vapor Compression Refrigeration (VCRS).",
    intuition: "Heat engines cannot turn 100% of heat into work (2nd Law / Kelvin-Planck); maximum efficiency depends solely on source & sink temperatures T_H and T_L.",
    corePoints: [
      "First Law (Closed System): δQ = dU + δW; Steady Flow Energy Eq (SFEE): h₁ + V₁²/2 + gz₁ + q = h₂ + V₂²/2 + gz₂ + w.",
      "Clausius Inequality: ∮(δQ/T) ≤ 0 (reversible = 0, irreversible < 0); Entropy of universe always increases (ΔS_univ ≥ 0).",
      "Otto Cycle (Constant-Volume heat addition): η_otto = 1 - 1 / r^(γ-1) depends strictly on compression ratio r.",
      "Diesel Cycle (Constant-Pressure heat addition): Lower efficiency than Otto at identical r, but operates reliably at higher r (16–22).",
      "Rankine Cycle uses Pump → Boiler → Turbine → Condenser; Superheating & Regeneration boost mean temperature of heat addition."
    ],
    formulasOrSpecs: [
      "Carnot Efficiency: η_max = 1 - (T_L / T_H) (T in Kelvin)",
      "Otto Efficiency: η = 1 - r^(1-γ) | Diesel: η = 1 - (1 / r^(γ-1)) · [(ρ^γ - 1)/(γ(ρ - 1))]",
      "Refrigerator COP_R = Q_L / W_in | Heat Pump COP_HP = COP_R + 1"
    ],
    diagram: `Rankine Steam Power Cycle:
        Q_in
  [ Boiler ] ────► Steam ────► [ Turbine ] ───► W_out
      ▲                             │
      │                             ▼
  [ Pump ] ◄──── Water ◄───── [ Condenser ] ──► Q_out`,
    comparison: {
      headers: ["Cycle", "Heat Addition", "Typical Fuel / App", "Compression Ratio r"],
      rows: [
        ["Otto", "Constant Volume", "Petrol SI Engines", "7 – 11"],
        ["Diesel", "Constant Pressure", "Diesel CI Engines", "15 – 22"],
        ["Rankine", "Isobaric Vaporization", "Thermal Power Plants", "Pump pressure ratio"]
      ]
    },
    applications: [
      "Automotive IC engines & gas turbine jet propulsion (Brayton)",
      "Coal/Nuclear steam power generation (Rankine)",
      "HVAC chillers & cold-chain refrigeration (VCRS)"
    ],
    examTip: "Always convert temperatures to Kelvin (T_K = °C + 273.15) and draw T-s + P-v diagrams side-by-side in every cycle derivation.",
    mcqs: [
      {
        question: "For the SAME compression ratio and heat input, the thermal efficiencies satisfy:",
        options: [
          "η_Diesel > η_Otto > η_Dual",
          "η_Otto > η_Dual > η_Diesel",
          "η_Diesel = η_Otto",
          "η_Dual > η_Otto > η_Diesel"
        ],
        correctIndex: 1,
        explanation: "At identical compression ratio r, Otto adds all heat at minimum volume (highest peak T), giving highest efficiency."
      }
    ]
  },
  {
    id: "mech-fluid-turbo",
    title: "Fluid Mechanics & Turbo Machines (Bernoulli, Boundary Layer, Turbines & Pumps)",
    subject: "Fluid Mechanics / Turbo Machines / Hydraulics",
    unitHint: "Unit 1–5 (Kinematics, Pipe Flow, Turbines & Pumps)",
    branches: ["Mechanical", "Civil"],
    years: ["SE", "TE"],
    subjectAliases: ["fluid mechanics", "fluid mechanics - i", "fluid mechanics - ii", "turbo machines", "hydraulics and pneumatics", "202045", "202049", "201003", "302044", "bernoulli"],
    keywords: ["bernoulli", "reynolds number", "laminar", "turbulent", "darcy weisbach", "hagen poiseuille", "boundary layer", "cavitation", "npsh", "pelton", "francis", "kaplan", "centrifugal pump"],
    definition: "Fluid Mechanics models inviscid energy conservation via Bernoulli's equation and viscous pipe losses via Darcy-Weisbach, while Turbo Machines convert fluid head into shaft power (Pelton, Francis, Kaplan turbines) or impart head via centrifugal pumps.",
    intuition: "When fluid speeds up through a constriction, static pressure drops cleanly to conserve energy (Bernoulli) — if pressure drops below vapor pressure, vapor bubbles form and implode causing Cavitation.",
    corePoints: [
      "Reynolds Number Re = ρVD/μ: Pipe flow Laminar (Re < 2000), Transition (2000–4000), Turbulent (Re > 4000).",
      "Bernoulli's Equation assumes steady, incompressible, frictionless flow along a streamline: P/(ρg) + V²/(2g) + z = Constant.",
      "Darcy-Weisbach Head Loss: h_f = f L V² / (2 g D); for laminar flow friction factor f = 64 / Re.",
      "Hydraulic Turbines: Pelton Wheel (Impulse, High Head > 250m), Francis (Reaction, Medium Head), Kaplan (Axial Reaction, Low Head & High Discharge).",
      "NPSH (Net Positive Suction Head) must exceed NPSH_req to prevent Centrifugal Pump cavitation."
    ],
    formulasOrSpecs: [
      "Bernoulli: P₁/γ + V₁²/2g + z₁ = P₂/γ + V₂²/2g + z₂",
      "Darcy-Weisbach: h_f = (4 f' L V²)/(2 g D) or (f L V²)/(2 g D) (check Moody vs Fanning f)",
      "Specific Speed of Turbine: N_s = N √P / H^(5/4) | Pelton max hydraulic η when u = V₁/2"
    ],
    diagram: `Impulse vs Reaction Turbine Selection:
High Head (>250m), Low Q  ──► Pelton Wheel (Impulse, atmospheric casing)
Med Head (30-250m)        ──► Francis Turbine (Inward Mixed Reaction)
Low Head (<30m), High Q   ──► Kaplan Turbine (Axial Propeller Reaction)`,
    applications: [
      "Hydroelectric dam turbine selection & penstock pipe sizing",
      "Venturimeter/Orifice industrial flow metering",
      "HVAC & municipal centrifugal pumping stations"
    ],
    examTip: "Check carefully whether a textbook uses Darcy friction factor `f = 64/Re` (in `fLV²/2gD`) or Fanning friction factor `f' = 16/Re` (in `4f'LV²/2gD`) so your head loss answer never differs by a factor of 4!",
    mcqs: [
      {
        question: "Which turbine is best suited for HIGH head (> 300 m) and LOW discharge?",
        options: ["Kaplan Turbine", "Francis Turbine", "Pelton Wheel", "Propeller Turbine"],
        correctIndex: 2,
        explanation: "Pelton is an impulse turbine built for high heads and small volumetric flow rates."
      }
    ]
  },
  {
    id: "mech-som-dme-fatigue",
    title: "Strength of Materials & Machine Design (Mohr's Circle, Bending, Torsion, Fatigue)",
    subject: "Strength of Materials / Design of Machine Elements",
    unitHint: "Core Design (Stresses, Failure Theories & Fatigue)",
    branches: ["Mechanical", "Civil"],
    years: ["SE", "TE", "BE"],
    subjectAliases: ["strength of materials", "design of machine elements - i", "design of machine elements - ii", "mechanical system design", "202051", "211082", "302041", "302048", "402048", "som", "dme"],
    keywords: ["mohr circle", "bending equation", "torsion equation", "sfd", "bmd", "euler buckling", "theories of failure", "von mises", "tresca", "soderberg", "goodman", "endurance limit", "gear", "bearing"],
    definition: "Strength of Materials & Machine Design determine internal stress distributions (bending, torsion, principal stresses via Mohr's Circle, column buckling) and size mechanical shafts, springs, gears, and bearings using static & fatigue failure criteria.",
    intuition: "Ductile metals yield by shear (Tresca/Von Mises), brittle materials snap by maximum tensile stress (Rankine), and fluctuating loads crack far below yield strength unless kept inside Goodman/Soderberg fatigue lines.",
    corePoints: [
      "Flexure (Bending) Equation: M / I = σ / y = E / R; Torsion Equation: T / J = τ / r = G θ / L.",
      "Mohr's Circle center C = ((σ_x + σ_y)/2, 0), radius R = √[((σ_x - σ_y)/2)² + τ_xy²]; Principal stresses σ₁,₂ = C ± R; τ_max = R.",
      "Theories of Failure: Ductile materials use Max Distortion Energy (Von Mises: best accuracy) or Max Shear Stress (Tresca); Brittle materials use Rankine (Max Principal Stress).",
      "Euler Buckling Critical Load: P_cr = π² E I / L_e² (effective length L_e = L pinned, L/2 fixed-fixed, 2L fixed-free).",
      "Fluctuating Stress Design: Soderberg (uses S_yt, safest/conservative) vs Goodman (uses S_ut); ASME shaft code applies K_b and K_t shock factors."
    ],
    formulasOrSpecs: [
      "Bending: σ_b = M·y / I | Polar Moment (solid shaft): J = π d⁴ / 32 | Section Modulus Z = I / y",
      "Von Mises Criterion: σ_1² - σ_1σ_2 + σ_2² ≤ (S_yt / FOS)²",
      "Soderberg Line: (σ_m / S_yt) + (σ_a / S_e) = 1 / FOS"
    ],
    diagram: `Goodman vs Soderberg Fatigue Envelope:
   σ_a ▲
   S_e │\\  \\
       │ \\  \\── Gerber (Parabolic)
       │  \\───── Goodman (connects S_e to S_ut)
       │   \\──── Soderberg (connects S_e to S_yt, safest)
       └───────┴────────┴────────► σ_m
              S_yt     S_ut`,
    applications: [
      "Automotive transmission shaft & helical gear Lewis tooth design",
      "Pressure vessel wall sizing & structural I-beam selection",
      "Compressor helical spring & rolling bearing L₁₀ life calculations"
    ],
    examTip: "In ASME shaft design numericals, check BOTH Bending+Torsion combined moment (`M_e = √((K_b M)² + (K_t T)²)`) AND maximum shear (`T_e = √((K_b M)² + (K_t T)²)`), picking the larger diameter d.",
    mcqs: [
      {
        question: "Which failure theory gives the MOST accurate prediction for ductile materials under static biaxial loading?",
        options: [
          "Rankine Maximum Principal Stress Theory",
          "Distortion Energy Theory (Von Mises)",
          "St. Venant Maximum Strain Theory",
          "Coulomb-Mohr Theory"
        ],
        correctIndex: 1,
        explanation: "Von Mises (Distortion Energy) theory closely matches experimental yield behavior of ductile metals."
      }
    ]
  },
  {
    id: "mech-heat-transfer-tom-or",
    title: "Heat Transfer, Theory of Machines, Vibrations & Operations Research",
    subject: "Heat Transfer / TOM / DOM / Operations Research",
    unitHint: "TE & BE Core (Conduction/LMTD, Vibrations & Simplex)",
    branches: ["Mechanical"],
    years: ["TE", "BE"],
    subjectAliases: ["heat transfer", "theory of machine - ii", "dynamics of machinery", "operation research", "finite element analysis", "mechatronics", "302042", "302043", "402043", "402045b", "tom", "dom", "ht"],
    keywords: ["fourier law", "critical radius", "lmtd", "ntu", "stefan boltzmann", "klein construction", "involute gear", "interference", "flywheel", "governor", "natural frequency", "transmissibility", "simplex", "pert", "cpm", "fem"],
    definition: "Advanced Mechanical courses unify thermal transport (Fourier conduction, Fins, LMTD/NTU heat exchangers, Radiation), machine kinematics/vibrations (gear interference, governors, resonance ω/ωₙ), and optimization (Simplex LP, PERT/CPM, FEM).",
    intuition: "Adding thin insulation onto a small pipe can actually INCREASE heat loss until reaching critical radius r_c = k/h; similarly in vibrations, resonance spikes when forcing frequency ω matches natural frequency ωₙ = √(k/m).",
    corePoints: [
      "Heat Transfer Conduction: q = -k A (dT/dx); Cylinder Critical Radius of Insulation r_c = k / h.",
      "Heat Exchanger Effectiveness: Counter-flow LMTD always beats Parallel-flow LMTD for identical terminal temperatures.",
      "Gear Interference avoided when minimum teeth on pinion ≥ 2A_w / [G (√(1 + (1/G)(1/G + 2)sin²φ) - 1)] or using 20° stub teeth / larger pressure angle.",
      "Vibrations: Damping factor ζ = c / c_c where c_c = 2√(km) = 2mωₙ; Vibration Isolation effective only when ω/ωₙ > √2.",
      "Operations Research: Simplex pivots LP vertices; Critical Path Method (CPM) path has Zero Float (Total Float = LST - EST = 0)."
    ],
    formulasOrSpecs: [
      "Natural Frequency: fₙ = (1/2π)√(k/m) = (1/2π)√(g/δ_st)",
      "Critical Radius: Cylinder r_c = k/h | Sphere r_c = 2k/h",
      "Radiation Heat Exchange (Stefan-Boltzmann): q = ε σ A T⁴ (σ = 5.67 × 10⁻⁸ W/m²K⁴)"
    ],
    diagram: `Heat Exchanger Counter-Flow Temperature Profile:
T_h,in ────────────────────► T_h,out  (Hot stream)
T_c,out ◄─────────────────── T_c,in   (Cold stream - higher LMTD)`,
    applications: [
      "Shell-and-tube power plant condenser & radiator sizing",
      "Machinery foundation rubber mount vibration isolation (ω/ωₙ > √2)",
      "Supply chain transportation & factory resource scheduling via Simplex/PERT"
    ],
    examTip: "Remember: Counter-flow heat exchanger can raise cold outlet temperature ABOVE hot outlet temperature — impossible in parallel flow!",
    mcqs: [
      {
        question: "For a cylindrical pipe with insulation thermal conductivity k and outer convective coefficient h, the critical radius of insulation is:",
        options: ["k · h", "h / k", "k / h", "2k / h"],
        correctIndex: 2,
        explanation: "For a cylinder r_c = k/h (for a sphere it is 2k/h)."
      }
    ]
  }
];
