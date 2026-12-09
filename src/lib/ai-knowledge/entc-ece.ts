import type { TopicKnowledge } from "@/lib/ai-knowledge/types";

export const ENTC_ECE_TOPICS: TopicKnowledge[] = [
  {
    id: "entc-signals-dsp-fft",
    title: "Signals & Systems and Digital Signal Processing (DFT / FFT / Sampling)",
    subject: "Signals and Systems / Digital Signal Processing",
    unitHint: "Unit 1–5 (LTI, Fourier/Z-Transform, DFT & FIR/IIR)",
    branches: ["ENTC", "Computer", "Electrical"],
    years: ["SE", "TE", "BE"],
    subjectAliases: ["signals and systems", "digital signal processing", "dsp", "ss", "204181", "304182", "304185a", "410244e", "fft", "dft"],
    keywords: ["sampling theorem", "nyquist", "aliasing", "convolution", "lti", "z-transform", "roc", "dft", "fft", "butterfly", "fir", "iir", "butterworth", "bilinear transform"],
    definition: "Signals & Systems analyzes Linear Time-Invariant (LTI) systems via Convolution, Fourier, and Z-Transforms, while Digital Signal Processing computes frequency spectra rapidly via N-point DFT/FFT and designs FIR/IIR digital filters.",
    intuition: "Direct N-point DFT takes N² multiplies, whereas Radix-2 FFT splits even/odd samples recursively using butterfly symmetry — cutting work from N² down to N log₂N.",
    corePoints: [
      "Nyquist Sampling Theorem: Sampling rate fₛ ≥ 2·f_max avoids spectral aliasing during ADC conversion.",
      "LTI Causality & Stability: Impulse response h(t) = 0 for t < 0 (causal); Σ|h[n]| < ∞ or all poles inside |z| < 1 (BIBO stable).",
      "Radix-2 DIT/DIF FFT exploits Twiddle Factor symmetry W_N^(k+N/2) = -W_N^k.",
      "FIR Filters are inherently stable and offer exact Linear Phase (symmetric impulse response), whereas IIR filters achieve sharp cutoffs with lower filter order (Butterworth / Bilinear Transform)."
    ],
    formulasOrSpecs: [
      "Nyquist Rate: fₛ ≥ 2 fₘ | Twiddle Factor: W_N = e^(-j 2π / N)",
      "Complexity: Direct DFT = O(N²) complex multiplies | Radix-2 FFT = (N/2) log₂(N)",
      "Bilinear Transform: s = (2/T) · (1 - z⁻¹)/(1 + z⁻¹)"
    ],
    diagram: `Radix-2 DIT FFT 2-Point Butterfly:
x₀ ─────(+)─────► X₀ = x₀ + W_N^k · x₁
         \\ /
          X  (-1)
         / \\
x₁ ─W_N^k(+)─────► X₁ = x₀ - W_N^k · x₁`,
    applications: [
      "4G/5G OFDM modulation/demodulation using IFFT/FFT",
      "Noise cancellation, speech compression & ECG medical filtering",
      "Radar Doppler spectrum estimation & audio equalizers"
    ],
    examTip: "For 8-point Radix-2 DIT-FFT problems in SPPU DSP, remember inputs must be in bit-reversed order (0,4,2,6,1,5,3,7) while outputs emerge in normal sequential order.",
    mcqs: [
      {
        question: "How many complex multiplications are needed in an 8-point Radix-2 FFT?",
        options: ["64", "32", "12", "8"],
        correctIndex: 2,
        explanation: "(N/2) log₂(N) = (8/2) × 3 = 12 complex multiplications (vs N² = 64 for direct DFT)."
      },
      {
        question: "A discrete LTI system is BIBO stable if all poles of H(z) lie:",
        options: ["Outside unit circle", "Strictly inside the unit circle |z| < 1", "On the unit circle", "At infinity"],
        correctIndex: 1,
        explanation: "ROC must include the unit circle; for a causal system this means all poles lie inside |z| < 1."
      }
    ]
  },
  {
    id: "entc-edc-opamp-mosfet",
    title: "Electronic Devices, MOSFET/BJT Amplifiers & Op-Amp Circuits",
    subject: "Electronics Devices & Circuits / Integrated Circuits",
    unitHint: "Unit 1–4 (BJT/FET Biasing, Feedback & Op-Amp Applications)",
    branches: ["ENTC", "Electrical", "Computer"],
    years: ["SE"],
    subjectAliases: ["electronics devices and circuits", "integrated circuits", "analog & digital electronics", "edc", "204182", "203143", "op-amp", "mosfet"],
    keywords: ["bjt", "mosfet", "biasing", "common emitter", "feedback", "oscillator", "barkhausen", "op-amp", "inverting", "non-inverting", "cmrr", "slew rate", "555 timer", "rectifier"],
    definition: "Analog Electronics amplifies and shapes weak signals using BJT/MOSFET biasing stabilized at Q-point, negative feedback topologies, Barkhausen oscillators, and versatile high-gain Operational Amplifiers (IC 741).",
    intuition: "Op-Amp's massive open-loop gain forces both input terminals to virtually equal voltage ('virtual short') under negative feedback, making circuit gain depend purely on external resistor ratios.",
    corePoints: [
      "Voltage-Divider Biasing keeps BJT Q-point stable against β & temperature variations.",
      "MOSFET operates in Cutoff (V_GS < V_T), Triode/Ohmic (V_DS < V_GS - V_T), and Saturation (V_DS ≥ V_GS - V_T, used for amplification).",
      "Negative Feedback increases bandwidth, lowers distortion, and stabilizes gain; Positive Feedback creates oscillators when loop gain |Aβ| = 1 & phase = 0°/360° (Barkhausen Criterion).",
      "Op-Amp Ideal Specs: Infinite open-loop gain A_OL, infinite R_in, zero R_out, infinite CMRR & slew rate.",
      "IC 555 Timer: Astable multivibrator generates continuous square wave; Monostable produces single timed pulse."
    ],
    formulasOrSpecs: [
      "Inverting Op-Amp Gain: A_v = -R_f / R₁ | Non-Inverting Gain: A_v = 1 + (R_f / R₁)",
      "CMRR = 20 log₁₀(A_d / A_c) dB | Gain-Bandwidth Product GBP = A_v · BW",
      "MOSFET Saturation Drain Current: I_D = ½ μₙ C_ox (W/L)(V_GS - V_T)²"
    ],
    diagram: `Inverting Op-Amp (Virtual Ground at '-' terminal):
         R₁          R_f
V_in ──/\\/\\/──┬────/\\/\\/───┐
              │    │\\      │
              └─── │-\\     ├──► V_out = -(R_f / R₁) · V_in
        GND ───────│+/     │
                   │/      │`,
    applications: [
      "Sensor signal conditioning bridges & instrumentation amplifiers",
      "Audio power amplifiers and active low-pass/band-pass filters",
      "Precision clock oscillators & PWM motor speed controllers"
    ],
    examTip: "Always verify Virtual Ground assumptions (`V⁻ ≈ V⁺`, `I⁻ = I⁺ = 0`) cleanly on paper when deriving any Op-Amp Integrator, Differentiator, or Instrumentation Amplifier.",
    mcqs: [
      {
        question: "Barkhausen criterion for sustained sinusoidal oscillations requires loop gain A·β to satisfy:",
        options: ["|Aβ| < 1, phase 180°", "|Aβ| = 1 and total phase shift 0° or 360°", "|Aβ| = 0", "Negative feedback"],
        correctIndex: 1,
        explanation: "Unity loop gain magnitude with 0°/360° total phase shift maintains constant-amplitude oscillations."
      }
    ]
  },
  {
    id: "entc-digital-mobile-comm",
    title: "Digital, Mobile & Fiber Optic Communication (PCM, QPSK, Shannon, Cellular)",
    subject: "Digital Communication / Mobile Communication / Fiber Optic Comm",
    unitHint: "Unit 1–5 (Modulation, Information Theory & Wireless/Optical)",
    branches: ["ENTC"],
    years: ["TE", "BE"],
    subjectAliases: ["digital communication", "mobile communication", "fiber optic communication", "304181", "404189", "404190", "pcm", "qpsk", "shannon"],
    keywords: ["pcm", "quantization", "dm", "ask", "psk", "bpsk", "qpsk", "qam", "matched filter", "shannon hartley", "huffman", "cdma", "ofdm", "frequency reuse", "handoff", "lte", "5g"],
    definition: "Digital & Wireless Communication encodes analog sources into bits (PCM, Source Coding), modulates symbols (BPSK, QPSK, QAM, OFDM) up to Shannon's channel capacity, and scales multi-user coverage via cellular frequency reuse.",
    intuition: "Shannon's theorem sets the hard physical speed limit of any noisy wire or wireless channel: higher bandwidth B and higher SNR give more bits/sec, while QPSK/QAM pack multiple bits per symbol.",
    corePoints: [
      "PCM Chain: Sampling → Quantization (SNR_dB ≈ 1.76 + 6.02n dB) → Encoding; Companding (μ-law / A-law) protects weak speech signals.",
      "Matched Filter maximizes output SNR at sampling instant T by matching impulse response h(t) = s(T - t).",
      "M-ary Modulation Bandwidth Efficiency: QPSK carries 2 bits/symbol (4 phases); 16-QAM carries 4 bits/symbol.",
      "Cellular Concept: Hexagonal cells split spectrum via Frequency Reuse Distance D = R√(3N) where cluster size N = i² + ij + j²; Co-channel interference reduces as N grows.",
      "OFDM splits wideband selective fading channels into orthogonal narrowband subcarriers guarded by Cyclic Prefix."
    ],
    formulasOrSpecs: [
      "Shannon-Hartley Capacity: C = B · log₂(1 + SNR) bits/sec",
      "PCM Signal-to-Quantization Noise: (SQNR)_dB = 1.76 + 6.02 n dB",
      "Cellular Cluster Sizes: N ∈ {1, 3, 4, 7, 9, 12, ...} | Co-channel Reuse Ratio Q = √(3N)"
    ],
    diagram: `PCM Transmitter Block Diagram:
Analog x(t) ─► [ LPF + Sampler ] ─► [ Quantizer ] ─► [ Encoder ] ─► Digital Bitstream`,
    applications: [
      "4G LTE / 5G NR cellular MIMO-OFDM wireless networks",
      "Satellite QPSK/16-QAM telemetry links",
      "DWDM submarine fiber-optic long-haul backbones"
    ],
    examTip: "Compare BPSK, QPSK, QAM, and FSK using a clear table with Constellation Points, Bits/Symbol, Minimum Bandwidth, and Probability of Bit Error (P_e).",
    mcqs: [
      {
        question: "According to Shannon-Hartley theorem, if SNR = 15 (linear) and Bandwidth B = 4 kHz, channel capacity C is:",
        options: ["8 kbps", "16 kbps", "32 kbps", "60 kbps"],
        correctIndex: 1,
        explanation: "C = B log₂(1 + SNR) = 4000 × log₂(1 + 15) = 4000 × 4 = 16 kbps."
      }
    ]
  },
  {
    id: "entc-control-systems",
    title: "Control Systems: Transfer Function, Routh-Hurwitz, Root Locus, Bode & PID",
    subject: "Control System / Control System - I",
    unitHint: "Unit 1–5 (Modeling, Stability & Frequency Response)",
    branches: ["ENTC", "Electrical", "Mechanical"],
    years: ["SE", "TE", "BE"],
    subjectAliases: ["control system", "control system - i", "advanced control system", "204192", "303147", "routh hurwitz", "bode plot", "root locus", "pid"],
    keywords: ["transfer function", "mason gain", "routh hurwitz", "steady state error", "damping ratio", "overshoot", "root locus", "bode plot", "phase margin", "gain margin", "nyquist", "pid controller", "state space"],
    definition: "Control Systems govern dynamic system stability and precision using Laplace transfer functions G(s), time-domain transient tuning (damping ζ, overshoot %M_p), algebraic/graphical stability criteria (Routh-Hurwitz, Root Locus, Bode, Nyquist), and PID feedback.",
    intuition: "P-term pushes output toward target now, I-term kills leftover steady-state error, and D-term anticipates velocity to damp oscillations before overshooting.",
    corePoints: [
      "Mason's Gain Formula computes overall transfer function from Signal Flow Graphs: T = (Σ Pₖ Δₖ) / Δ.",
      "Standard 2nd-Order System: G(s) = ωₙ² / (s² + 2ζωₙs + ωₙ²); Underdamped (0 < ζ < 1), Critically damped (ζ = 1), Overdamped (ζ > 1).",
      "Routh-Hurwitz Stability Criterion: System is stable iff ALL entries in 1st column of Routh array are positive (number of sign changes = RHP unstable poles).",
      "Bode Plot Stability: Positive Gain Margin (GM > 0 dB) AND Positive Phase Margin (PM > 0°) mean closed-loop stability.",
      "Steady-State Error e_ss improves with System Type (number of open-loop poles at s = 0)."
    ],
    formulasOrSpecs: [
      "Peak % Overshoot: %M_p = 100 · exp(-πζ / √(1 - ζ²))",
      "2% Settling Time: t_s ≈ 4 / (ζωₙ) | Peak Time: t_p = π / (ωₙ√(1 - ζ²))",
      "PID Output: u(t) = K_p e(t) + K_i ∫e(t)dt + K_d de/dt"
    ],
    diagram: `Closed-Loop Negative Feedback Control:
R(s) ──► (+) ── E(s) ──► [ Controller + Plant G(s) ] ──┬──► C(s)
         ▲ -                                            │
         └─────────────── Feedback H(s) ◄───────────────┘
Closed-Loop T(s) = G(s) / (1 + G(s)H(s))`,
    applications: [
      "Drone quadcopter attitude & cruise control loops",
      "CNC servo motor positioning & robotics actuators",
      "Process temperature/pressure industrial PID regulation"
    ],
    examTip: "In Root Locus SPPU 8-mark problems, list ALL 6 rules step-by-step: Poles/Zeros, Real-axis segments, Asymptote angles & Centroid σ_a, Breakaway points (dK/ds=0), Imaginary-axis crossing (Routh), and Sketch.",
    mcqs: [
      {
        question: "For a closed-loop control system to be stable on a Bode plot, both Gain Margin and Phase Margin must be:",
        options: ["Negative", "Zero", "Positive", "Equal to 180°"],
        correctIndex: 2,
        explanation: "Positive Gain Margin (in dB) and positive Phase Margin ensure the Nyquist contour stays away from (-1, j0)."
      }
    ]
  },
  {
    id: "entc-embedded-vlsi-antennas",
    title: "Embedded Processors, RTOS, CMOS VLSI & Antennas/Transmission Lines",
    subject: "Embedded Processors / Microcontrollers / VLSI / Electromagnetics",
    unitHint: "TE & BE Core (8051/ARM, RTOS, CMOS & RF)",
    branches: ["ENTC", "Electrical"],
    years: ["SE", "TE", "BE"],
    subjectAliases: ["microcontrollers", "embedded processors", "vlsi design & technology", "antenna & wave propagation", "electromagnetics and transmission lines", "304184", "304191", "404181", "vlsi", "8051", "rtos"],
    keywords: ["8051", "arm cortex", "uart", "spi", "i2c", "rtos", "priority inversion", "cmos", "vtc", "transmission line", "vswr", "smith chart", "impedance matching", "dipole antenna", "radiation pattern"],
    definition: "Hardware Engineering bridges microcontroller peripherals (8051/ARM, I2C/SPI/UART) and deterministic Real-Time Operating Systems (RTOS) with nanoscale CMOS VLSI logic and RF Transmission Lines / Antennas.",
    intuition: "At high frequencies wires act as distributed inductors/capacitors so mismatched impedances reflect waves (VSWR > 1), while inside chips CMOS gates burn almost zero static power because PMOS and NMOS never conduct simultaneously at steady 0/1.",
    corePoints: [
      "Serial Buses: UART (async TX/RX, no clock), SPI (full-duplex 4-wire SCLK/MOSI/MISO/SS, fast), I2C (2-wire SDA/SCL open-drain multi-master).",
      "RTOS Scheduling: Rate Monotonic (static shortest-period highest priority, bound n(2^(1/n)-1)) & Earliest Deadline First (dynamic, 100% bound); Priority Inheritance solves Priority Inversion.",
      "CMOS Inverter pairs pull-up PMOS with pull-down NMOS; Dynamic Power P_dyn = α C_L V_DD² f.",
      "Transmission Line Voltage Standing Wave Ratio: VSWR = (1 + |Γ|) / (1 - |Γ|), where Γ = (Z_L - Z₀)/(Z_L + Z₀); ideal match Γ = 0, VSWR = 1.",
      "Half-Wave Dipole Antenna length = λ/2, radiation resistance R_r ≈ 73 Ω, directivity = 1.64 (2.15 dBi)."
    ],
    formulasOrSpecs: [
      "Reflection Coefficient Γ = (Z_L - Z₀)/(Z_L + Z₀) | VSWR = V_max / V_min = (1 + |Γ|)/(1 - |Γ|)",
      "CMOS Dynamic Switching Power: P = α · C_L · V_DD² · f",
      "Quarter-Wave Transformer Impedance Match: Z_in = Z_q² / Z_L ⟹ Z_q = √(Z₀ · Z_L)"
    ],
    diagram: `CMOS Inverter Logic:
     V_DD
      │
    [PMOS] ◄──┐
      ├───────┼──► V_out = NOT(V_in)
    [NMOS] ◄──┘
      │      ▲
     GND    V_in`,
    applications: [
      "Automotive ECUs running FreeRTOS/AUTOSAR over CAN/SPI/I2C",
      "ASIC / SoC Verilog RTL chip physical design",
      "5G base station microstrip patch antenna & RF feed matching"
    ],
    examTip: "Compare UART, SPI, and I2C cleanly in a 4-column table (Wires, Speed, Duplexity, Addressing) — it is one of the highest-frequency SPPU Embedded questions.",
    mcqs: [
      {
        question: "If a 50 Ω transmission line terminates in a matched 50 Ω load, the VSWR equals:",
        options: ["0", "0.5", "1", "Infinity"],
        correctIndex: 2,
        explanation: "When Z_L = Z₀, reflection Γ = 0 so VSWR = (1+0)/(1-0) = 1."
      }
    ]
  }
];
