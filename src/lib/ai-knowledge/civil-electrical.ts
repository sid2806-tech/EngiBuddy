import type { TopicKnowledge } from "@/lib/ai-knowledge/types";

export const CIVIL_ELECTRICAL_TOPICS: TopicKnowledge[] = [
  {
    id: "civil-rcc-structural",
    title: "Structural Analysis & RCC/Steel Design (IS 456 Limit State, Moment Distribution)",
    subject: "Structural Analysis / Structural Design / Design of RC Structures",
    unitHint: "SE–BE Structural Core (IS 456 & IS 800)",
    branches: ["Civil"],
    years: ["SE", "TE", "BE"],
    subjectAliases: ["structural design - i", "structural design - ii", "structural analysis - i", "structural analysis - ii", "design of rc structures", "301010", "is 456", "limit state"],
    keywords: ["is 456", "limit state", "under reinforced", "over reinforced", "balanced section", "moment distribution", "slope deflection", "influence line", "is 800", "shear reinforcement", "development length", "prestressed concrete"],
    definition: "Structural Engineering analyzes statically indeterminate frames (Slope-Deflection, Moment Distribution) and proportions Reinforced Concrete (IS 456:2000 Limit State) and Steel (IS 800:2007) members safely for collapse and serviceability.",
    intuition: "IS 456 deliberately prefers Under-Reinforced beams (`x_u < x_{u,max}`) so ductile steel yields visibly with warning cracks before brittle concrete crushes suddenly.",
    corePoints: [
      "IS 456 Partial Safety Factors (Collapse): Concrete γ_c = 1.5, Reinforcing Steel γ_s = 1.15; Max concrete compressive strain = 0.0035.",
      "Section Types: Under-reinforced (x_u < x_{u,max}, ductile), Balanced (x_u = x_{u,max}), Over-reinforced (avoided, brittle concrete failure).",
      "Limiting Neutral Axis Depth Ratio x_{u,max}/d: 0.53 (Fe 250), 0.48 (Fe 415), 0.46 (Fe 500).",
      "Moment Distribution Method (Hardy Cross) distributes unbalanced Fixed End Moments iteratively using Distribution Factor DF = k / Σk and Carry-Over Factor CO = 0.5.",
      "Minimum beam shear stirrups & spacing rules prevent diagonal tension failure; Deflection check controls Span/Effective Depth ratio."
    ],
    formulasOrSpecs: [
      "IS 456 Compressive Stress Block area = 0.36 f_ck · b · x_u | Lever Arm z = d - 0.42 x_u",
      "M_{u,lim}: 0.148 f_ck b d² (Fe 250) | 0.138 f_ck b d² (Fe 415) | 0.133 f_ck b d² (Fe 500)",
      "IS 456 Characteristic Load Factor (DL + LL): 1.5 (DL + LL)"
    ],
    diagram: `IS 456 Strain & Stress Block (Singly Reinforced Beam):
Top Concrete ε_c = 0.0035 ──► [ 0.446 f_ck ] (Width)
      │                              │ Force C = 0.36 f_ck b x_u
     N.A. (x_u)                      ▼
                                 z = d - 0.42 x_u
Bottom Steel ε_s ≥ 0.002+0.87f_y/E_s ──► T = 0.87 f_y A_st`,
    applications: [
      "Multi-storey RCC frame slab-beam-column building design",
      "Bridge girder moving-load Influence Line Diagram (ILD) sizing",
      "Industrial steel roof truss gusset & bolted/welded plate design"
    ],
    examTip: "Always state IS 456:2000 clause references cleanly (`Cl. 38.1`, `Table 19 τ_c`, `Cl. 23.2 Span/d`) and check `A_st,min` and `A_st,max` (4% of bD) in every RCC beam problem.",
    mcqs: [
      {
        question: "According to IS 456:2000, what is x_{u,max} / d for Fe 415 HYSD steel?",
        options: ["0.53", "0.48", "0.46", "0.36"],
        correctIndex: 1,
        explanation: "x_{u,max}/d values are 0.53 (Fe 250), 0.48 (Fe 415), and 0.46 (Fe 500)."
      }
    ]
  },
  {
    id: "civil-geotech-concrete-highway",
    title: "Geotechnical & Foundation Engg, Concrete Technology & Transportation",
    subject: "Geotechnical Engg / Foundation Engg / Concrete Tech / Transportation",
    unitHint: "SE–BE Civil Core (Soil, Foundations, Mix Design & Highways)",
    branches: ["Civil"],
    years: ["SE", "TE", "BE"],
    subjectAliases: ["geotechnical engineering", "foundation engineering", "concrete technology", "transportation engineering", "environmental engineering - i", "201008", "401001", "201010", "401002", "301011"],
    keywords: ["void ratio", "porosity", "atterberg", "plasticity index", "consolidation", "terzaghi", "bearing capacity", "mohr coulomb", "rankine earth pressure", "pile foundation", "slump", "water cement ratio", "sight distance", "superelevation", "bod", "cod"],
    definition: "Core Civil Engineering characterizes soil shear/bearing capacity (Mohr-Coulomb, Terzaghi, Consolidation), ensures durable workable concrete (Abram's w/c law, IS 10262), and designs geometric highways (SSD/OSD, superelevation) and water/wastewater treatment.",
    intuition: "Soil strength isn't fixed like steel — water trapped in voids carries pore pressure `u`, reducing effective stress `σ' = σ - u` that actually holds grains together against sliding.",
    corePoints: [
      "Fundamental Soil Identity: S · e = w · G (Saturation × Void Ratio = Water Content × Specific Gravity).",
      "Terzaghi Ultimate Bearing Capacity (Strip Footing): q_u = c N_c + γ D_f N_q + 0.5 γ B N_γ (Safe bearing q_s = q_ns / FOS + γ D_f).",
      "Abram's Law: Concrete compressive strength increases inversely with water-cement ratio (w/c) provided full compaction is achieved; Workability measured by Slump, Compaction Factor, Vee-Bee.",
      "Highway Geometric Design: Stopping Sight Distance SSD = v·t_r + v²/(2gf); Superelevation e + f = V²/(127R) with max e = 0.07 (plain terrain).",
      "Environmental Engg: BOD₅ (biological biodegradable organics) vs COD (total chemically oxidizable); Activated Sludge Process treats municipal sewage biologically."
    ],
    formulasOrSpecs: [
      "Soil Relationships: S·e = w·G | γ_d = γ / (1 + w) | Porosity n = e / (1 + e)",
      "Active Earth Pressure K_a = (1 - sin φ)/(1 + sin φ) | Passive K_p = 1 / K_a",
      "IRC Superelevation: e + f = V² / (127 R) (V in kmph, R in m) | Reaction time SSD t = 2.5 s"
    ],
    diagram: `3-Phase Soil Volume-Weight Diagram:
┌──────────┐  Air   (V_a)   W_a = 0
├──────────┤  Water (V_w)   W_w
├──────────┤  Solid (V_s)   W_s
└──────────┘  e = (V_a + V_w)/V_s`,
    applications: [
      "Shallow isolated/raft vs deep pile foundation selection",
      "M25/M40 ready-mix concrete proportioning per IS 10262",
      "Expressway curve widening & flexible pavement CBR thickness design"
    ],
    examTip: "Always remember to check groundwater table correction factors (`R_w` and `R'_w`) in Terzaghi bearing capacity numericals when water level rises near footing depth!",
    mcqs: [
      {
        question: "In the fundamental 3-phase soil relationship, S·e equals:",
        options: ["w / G", "w · G", "n · G", "G / w"],
        correctIndex: 1,
        explanation: "Degree of saturation × void ratio = water content × specific gravity of solids (S·e = w·G)."
      }
    ]
  },
  {
    id: "elec-machines-transformers",
    title: "Electrical Machines: Transformers, 3-Phase Induction & Synchronous Motors",
    subject: "Electrical Machines / Network Analysis",
    unitHint: "SE & TE Electrical Core",
    branches: ["Electrical", "FE"],
    years: ["FE", "SE", "TE"],
    subjectAliases: ["electrical machines - i", "electrical machine - ii", "network analysis", "design of electrical machines", "203147", "303149", "transformer", "induction motor"],
    keywords: ["thevenin", "norton", "transformer", "efficiency", "voltage regulation", "oc sc test", "induction motor", "slip", "torque slip", "synchronous motor", "v curve", "dc motor", "armature reaction", "two port"],
    definition: "Electrical Machines convert electromechanical energy using magnetic flux linkage across DC machines, single/three-phase Transformers (max efficiency when Core Loss = Copper Loss), 3-Phase Induction Motors (operating at slip s), and Synchronous Alternators.",
    intuition: "An Induction Motor cannot turn at synchronous speed N_s — if rotor matched the rotating stator magnetic field (s = 0), zero relative flux would cut the bars and induced torque would vanish!",
    corePoints: [
      "Transformer EMF Equation: E = 4.44 f N Φ_max; Condition for Maximum Efficiency: Iron/Core Loss P_i = Full-load Copper Loss x² P_cu.",
      "Transformer Tests: Open-Circuit (OC) Test measures Core Loss P_i & magnetizing branch (R₀, X₀); Short-Circuit (SC) Test measures Full-Load Copper Loss & equivalent impedance (R₀₁, X₀₁).",
      "3-Phase Induction Motor Slip: s = (N_s - N_r) / N_s where N_s = 120f / P; Rotor copper loss = s · P_g (Air-gap power); Gross mechanical power = (1 - s) · P_g.",
      "Max Torque in Induction Motor occurs when rotor resistance R₂ = s · X₂₀ (slip s_m = R₂/X₂₀); adding external rotor resistance improves starting torque without reducing max torque.",
      "Synchronous Motor V-Curves plot Armature Current I_a vs Field Current I_f; over-excited synchronous motors act as Synchronous Condensers improving Power Factor."
    ],
    formulasOrSpecs: [
      "Transformer EMF: E = 4.44 f N Φₘ | % Regulation = ((I₂ R₀₂ cosφ₂ ± I₂ X₀₂ sinφ₂) / E₂) × 100",
      "Synchronous Speed: N_s = 120 f / P rpm | Slip s = (N_s - N) / N_s",
      "Ratio in 3-φ IM: Rotor Cu Loss : Mech Power : Air-Gap Power = s : (1 - s) : 1"
    ],
    diagram: `3-Phase Induction Motor Torque-Slip Curve:
Torque ▲       Peak T_max (s = R₂/X₂₀)
       │        /\\
       │       /  \\___ Operating Region (0 < s < 5%)
       │  T_st/       \\
       └─────┴─────────┴──────► Rotor Speed N (0 to N_s)`,
    applications: [
      "Substation step-up/step-down distribution transformers",
      "Industrial VFD-driven 3-phase squirrel-cage conveyor & pump drives",
      "Grid synchronous alternators & power-factor synchronous condensers"
    ],
    examTip: "Always memorize the ratio `P_g : P_m : P_cu = 1 : (1 - s) : s` — it lets you solve almost any Induction Motor efficiency/power numerical in 3 lines!",
    mcqs: [
      {
        question: "A 4-pole, 50 Hz 3-phase induction motor runs at 1440 rpm. What is its percentage slip?",
        options: ["2%", "4%", "5%", "6%"],
        correctIndex: 1,
        explanation: "N_s = 120×50 / 4 = 1500 rpm. Slip s = (1500 - 1440)/1500 = 60/1500 = 0.04 = 4%."
      },
      {
        question: "A transformer achieves maximum efficiency at the load where:",
        options: [
          "Power factor is zero",
          "Variable Copper Loss equals Constant Core (Iron) Loss",
          "Secondary voltage drops to half",
          "Slip equals unity"
        ],
        correctIndex: 1,
        explanation: "Setting dη/dx = 0 gives x² P_cu = P_i (Copper loss = Iron loss)."
      }
    ]
  },
  {
    id: "elec-power-systems-pe",
    title: "Power Systems, Switchgear Protection & Power Electronics",
    subject: "Power System / Switchgear & Protection / Power Electronics",
    unitHint: "TE & BE Electrical Core",
    branches: ["Electrical", "ENTC"],
    years: ["TE", "BE"],
    subjectAliases: ["power system - ii", "power system operation & control", "switchgear & protection", "power electronics", "smart grid", "plc & scada - ele iii", "303148", "403141", "403147", "304186", "303142", "scr"],
    keywords: ["load flow", "gauss seidel", "newton raphson", "symmetrical components", "fault analysis", "circuit breaker", "sf6", "relay", "merry price", "distance relay", "scr", "thyristor", "chopper", "buck", "boost", "inverter", "pwm", "smart grid", "scada"],
    definition: "Power Engineering governs AC grid load-flow balancing (Gauss-Seidel, Newton-Raphson), fault protection (Symmetrical Components, Distance/Differential Relays, SF6 Circuit Breakers), Smart Grid SCADA, and high-efficiency Power Electronics converters (SCR Rectifiers, Buck/Boost Choppers, PWM Inverters).",
    intuition: "Switchgear isolates short-circuit megawatts within milliseconds by extinguishing the switching arc using high-dielectric SF6 or Vacuum, while Power Electronics chop DC/AC at kilohertz speeds using switches (MOSFET/IGBT/SCR) for low loss.",
    corePoints: [
      "Load Flow Buses: Slack/Swing Bus (|V|, δ specified), PV Generator Bus (P, |V| specified), PQ Load Bus (P, Q specified); Newton-Raphson converges quadratically in fewer iterations than Gauss-Seidel.",
      "Symmetrical Components resolve unbalanced faults into Positive, Negative & Zero-Sequence networks; Single Line-to-Ground (L-G) fault is most common (70%+), Three-Phase bolted fault usually most severe.",
      "Circuit Breakers & Relays: Merz-Price Differential Protection shields transformers/alternators; Mho Distance Relays guard transmission lines; SF6 & Vacuum breakers excel at arc quenching.",
      "DC-DC Choppers: Buck Step-Down V_out = D · V_in; Boost Step-Up V_out = V_in / (1 - D) (Duty cycle 0 < D < 1).",
      "Single/Three-Phase Controlled Rectifiers vary firing angle α (`V_avg = (V_m/π)(1 + cosα)` half-controlled or `(2V_m/π)cosα` full bridge); SPWM Inverters suppress lower-order harmonics."
    ],
    formulasOrSpecs: [
      "Buck Converter: V_o = D · V_s | Boost Converter: V_o = V_s / (1 - D)",
      "Single-Phase Full-Bridge Controlled Rectifier (continuous current): V_o = (2 V_m / π) cos α",
      "Line-to-Ground (L-G) Fault Current: I_f = 3 E_a / (Z₁ + Z₂ + Z₀ + 3 Z_f)"
    ],
    diagram: `DC-DC Buck Converter (Step-Down):
V_in ──► [ Switch S (Duty D) ] ─┬─► [ Inductor L ] ─┬─► V_out = D · V_in
                                │                   │
                              [Diode]             [Cap C]
                                │                   │
GND ────────────────────────────┴───────────────────┴──► GND`,
    applications: [
      "EV battery BMS DC-DC Buck/Boost converters & BLDC motor PWM inverters",
      "220kV/400kV substation SCADA protection & Smart Grid AMI metering",
      "HVDC transmission & solar MPPT grid-tied inverters"
    ],
    examTip: "In Power Electronics waveform questions, ALWAYS sketch Gate Trigger pulses `i_g`, Output Voltage `v_o`, and SCR Voltage `v_T` vertically aligned with firing angle `α`!",
    mcqs: [
      {
        question: "For an ideal Boost converter with input 24 V and duty ratio D = 0.5, the steady-state output voltage is:",
        options: ["12 V", "24 V", "48 V", "72 V"],
        correctIndex: 2,
        explanation: "V_out = V_in / (1 - D) = 24 / (1 - 0.5) = 48 V."
      },
      {
        question: "Which load-flow bus fixes both real power P and voltage magnitude |V|?",
        options: ["Slack Bus", "PQ Load Bus", "PV Generator Bus", "Reference Ground Bus"],
        correctIndex: 2,
        explanation: "A Generator (Voltage-Controlled / PV) bus specifies active power P and terminal voltage magnitude |V|."
      }
    ]
  }
];
