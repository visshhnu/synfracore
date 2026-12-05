// SynfraCore Education Section — /learn
// Separate from /academies (professional) — this is academic (school to PhD)

export type Chapter = {
  slug: string;
  title: string;
  description: string;
  topics: string[];           // key concepts in this chapter
  pyqYears?: string[];        // which years had PYQs from this chapter
};

export type Subject = {
  slug: string;
  name: string;
  icon: string;
  description: string;
  chapters: Chapter[];
};

export type Board = {
  slug: string;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  description: string;
  subjects: Subject[];
};

// ── SCHOOL: CLASS 9 & 10 ──────────────────────────────────────────────────

export const class10Subjects: Subject[] = [
  {
    slug: "maths",
    name: "Mathematics",
    icon: "📐",
    description: "CBSE Class 10 Mathematics — complete chapter-wise study material, solved examples, PYQs, and MCQ practice",
    chapters: [
      { slug: "real-numbers", title: "Real Numbers", description: "Euclid's division lemma, fundamental theorem of arithmetic, irrational numbers", topics: ["Euclid's Algorithm","HCF and LCM","Irrational Numbers","Decimal Expansions"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "polynomials", title: "Polynomials", description: "Zeroes of polynomials, relationship between zeroes and coefficients", topics: ["Zeroes of Polynomial","Graphical Meaning","Division Algorithm"], pyqYears: ["2023","2022","2021"] },
      { slug: "linear-equations", title: "Pair of Linear Equations in Two Variables", description: "Graphical and algebraic methods, consistency conditions", topics: ["Substitution Method","Elimination Method","Cross Multiplication","Graphical Method"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "quadratic-equations", title: "Quadratic Equations", description: "Standard form, methods of solving, nature of roots", topics: ["Factorisation","Completing the Square","Quadratic Formula","Discriminant"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "arithmetic-progressions", title: "Arithmetic Progressions", description: "nth term, sum of n terms, applications", topics: ["General Term","Sum of AP","Arithmetic Mean","Applications"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "triangles", title: "Triangles", description: "Similarity criteria, Pythagoras theorem, areas of similar triangles", topics: ["Basic Proportionality Theorem","AA/SSS/SAS Similarity","Pythagoras Theorem","Areas of Similar Triangles"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "coordinate-geometry", title: "Coordinate Geometry", description: "Distance formula, section formula, area of triangle", topics: ["Distance Formula","Section Formula","Midpoint Formula","Area of Triangle"], pyqYears: ["2023","2022","2021"] },
      { slug: "trigonometry", title: "Introduction to Trigonometry", description: "Trigonometric ratios, identities, complementary angles", topics: ["Trigonometric Ratios","Reciprocal Relations","Trigonometric Identities","Complementary Angles"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "heights-distances", title: "Some Applications of Trigonometry", description: "Heights and distances problems with angles of elevation/depression", topics: ["Angle of Elevation","Angle of Depression","Heights and Distances","Real Applications"], pyqYears: ["2023","2022","2021"] },
      { slug: "circles", title: "Circles", description: "Tangents to a circle, properties and theorems", topics: ["Tangent from External Point","Length of Tangent","Chord and Tangent","Number of Tangents"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "constructions", title: "Constructions", description: "Division of line segment, construction of tangents", topics: ["Division of Line Segment","Similar Triangles","Tangent to Circle","Geometric Constructions"], pyqYears: ["2023","2022"] },
      { slug: "areas-related-circles", title: "Areas Related to Circles", description: "Area and perimeter of circular figures, sector, segment", topics: ["Area of Circle","Area of Sector","Area of Segment","Combination Figures"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "surface-areas-volumes", title: "Surface Areas and Volumes", description: "Combination of solids, conversion of solids, frustum", topics: ["Combination of Solids","Volume of Combinations","Frustum of Cone","Conversion Problems"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "statistics", title: "Statistics", description: "Mean, median, mode for grouped data, cumulative frequency", topics: ["Mean of Grouped Data","Mode of Grouped Data","Median","Ogive (Cumulative Frequency)"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "probability", title: "Probability", description: "Classical probability, theoretical approach", topics: ["Classical Definition","Complementary Events","Cards Problems","Dice Problems"], pyqYears: ["2023","2022","2021","2020"] },
    ],
  },
  {
    slug: "science",
    name: "Science",
    icon: "🔬",
    description: "CBSE Class 10 Science — Physics, Chemistry, Biology with NCERT solutions, experiments, and board exam prep",
    chapters: [
      { slug: "chemical-reactions", title: "Chemical Reactions and Equations", description: "Types of chemical reactions, balancing equations", topics: ["Combination Reaction","Decomposition","Displacement","Double Displacement","Redox","Balancing Equations"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "acids-bases-salts", title: "Acids, Bases and Salts", description: "Properties, pH scale, important salts", topics: ["Properties of Acids","Properties of Bases","pH Scale","Salts","Baking Soda","Washing Soda"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "metals-nonmetals", title: "Metals and Non-metals", description: "Physical and chemical properties, reactivity series, extraction", topics: ["Physical Properties","Chemical Properties","Reactivity Series","Extraction of Metals","Corrosion"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "carbon-compounds", title: "Carbon and Its Compounds", description: "Covalent bonds, organic compounds, chemical reactions", topics: ["Covalent Bonding","Versatile Nature of Carbon","Homologous Series","Ethanol","Ethanoic Acid","Soaps and Detergents"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "periodic-classification", title: "Periodic Classification of Elements", description: "Mendeleev's table, modern periodic table, trends", topics: ["Mendeleev's Periodic Law","Modern Periodic Table","Periods and Groups","Periodic Trends","Dobereiner's Triads","Newlands Law of Octaves"], pyqYears: ["2023","2022","2021"] },
      { slug: "life-processes", title: "Life Processes", description: "Nutrition, respiration, transportation, excretion", topics: ["Autotrophic Nutrition","Heterotrophic Nutrition","Aerobic Respiration","Anaerobic Respiration","Transportation in Plants","Transportation in Animals","Excretion in Plants","Excretion in Humans"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "control-coordination", title: "Control and Coordination", description: "Nervous system, hormones, tropic movements", topics: ["Nervous System","Brain","Reflex Action","Hormones","Tropic Movements","Chemical Coordination"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "reproduction", title: "How Do Organisms Reproduce?", description: "Asexual and sexual reproduction, reproductive health", topics: ["Asexual Reproduction","Sexual Reproduction in Plants","Sexual Reproduction in Animals","Human Reproductive System","Reproductive Health"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "heredity-evolution", title: "Heredity and Evolution", description: "Mendel's laws, evolution, natural selection", topics: ["Heredity","Mendel's Laws","Sex Determination","Evolution","Natural Selection","Speciation"], pyqYears: ["2023","2022","2021"] },
      { slug: "light", title: "Light - Reflection and Refraction", description: "Laws of reflection, refraction, lenses and mirrors", topics: ["Reflection","Laws of Reflection","Mirrors (Concave/Convex)","Mirror Formula","Refraction","Snell's Law","Total Internal Reflection","Lenses"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "human-eye", title: "Human Eye and The Colourful World", description: "Structure of eye, defects, atmospheric phenomena", topics: ["Human Eye","Power of Accommodation","Defects of Vision","Atmospheric Refraction","Tyndall Effect","Scattering of Light"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "electricity", title: "Electricity", description: "Ohm's law, electric circuits, power, heating effect", topics: ["Electric Current","Ohm's Law","Resistance","Combination of Resistors","Heating Effect","Electric Power"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "magnetic-effects", title: "Magnetic Effects of Electric Current", description: "Magnetic field, electromagnets, motors, generators", topics: ["Magnetic Field","Oersted Experiment","Electromagnet","Electric Motor","Electromagnetic Induction","Electric Generator","Domestic Circuits"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "environment", title: "Our Environment", description: "Ecosystem, food chains, ozone depletion", topics: ["Ecosystem","Food Chain","Food Web","Trophic Levels","Biodegradable Waste","Ozone Layer"], pyqYears: ["2023","2022","2021"] },
    ],
  },
  {
    slug: "english",
    name: "English",
    icon: "📚",
    description: "CBSE Class 10 English — First Flight, Footprints without Feet, grammar, writing skills",
    chapters: [
      { slug: "a-letter-to-god", title: "A Letter to God", description: "Short story about faith and humanity by G.L. Fuentes", topics: ["Summary","Character Sketch","Themes","Important Questions","Vocabulary"] },
      { slug: "nelson-mandela", title: "Nelson Mandela: Long Walk to Freedom", description: "Autobiography extract about freedom and dignity", topics: ["Summary","Character Analysis","Freedom Struggle","Important Questions","Vocabulary"] },
      { slug: "two-stories-flying", title: "Two Stories About Flying", description: "His First Flight and Black Aeroplane", topics: ["His First Flight — Summary","Black Aeroplane — Summary","Themes","Comparison","Important Questions"] },
      { slug: "grammar-writing", title: "Grammar and Writing Skills", description: "Formal letters, articles, speech, grammar rules", topics: ["Formal Letter Writing","Notice Writing","Article Writing","Speech Writing","Gap Filling","Editing"] },
    ],
  },
  {
    slug: "social",
    name: "Social Science",
    icon: "🌍",
    description: "CBSE Class 10 Social Science — History, Geography, Political Science, Economics",
    chapters: [
      { slug: "rise-of-nationalism", title: "The Rise of Nationalism in Europe", description: "French Revolution, rise of nation states, nationalist movements", topics: ["French Revolution","Idea of Nation","Nationalism and Imperialism","Major Events","Important Dates"] },
      { slug: "nationalism-india", title: "Nationalism in India", description: "Non-Cooperation Movement, Civil Disobedience, Quit India", topics: ["Non-Cooperation Movement","Civil Disobedience","Salt March","Quit India Movement","Timeline"] },
      { slug: "resources-development", title: "Resources and Development", description: "Types of resources, land resources, soil types", topics: ["Types of Resources","Land Utilisation","Soil Types","Soil Erosion","Conservation"] },
      { slug: "power-sharing", title: "Power Sharing", description: "Belgium and Sri Lanka case studies, forms of power sharing", topics: ["Belgium Model","Sri Lanka Case","Horizontal Power Sharing","Vertical Power Sharing","Importance"] },
      { slug: "development", title: "Development", description: "Economic development, per capita income, HDI", topics: ["Development Goals","Per Capita Income","HDI","Sectoral Development","Sustainability"] },
      { slug: "money-credit", title: "Money and Credit", description: "Formal and informal credit, RBI, banks", topics: ["Barter System","Money","Credit","Banks","RBI","Self Help Groups","Formal vs Informal Credit"] },
    ],
  },
];

// ── JEE ──────────────────────────────────────────────────────────────────────

export const jeeSubjects: Subject[] = [
  {
    slug: "maths",
    name: "Mathematics",
    icon: "📐",
    description: "JEE Maths — complete chapter-wise coverage with PYQs, tricks, and problem-solving techniques",
    chapters: [
      { slug: "sets-relations", title: "Sets, Relations and Functions", description: "Foundation of JEE Maths", topics: ["Sets","Types of Relations","Functions","Composition of Functions","Inverse Functions"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "complex-numbers", title: "Complex Numbers and Quadratic Equations", description: "Argand plane, modulus, argument, roots", topics: ["Algebraic Operations","Modulus and Argument","Polar Form","De Moivre's Theorem","Roots of Unity","Quadratic Equations"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "matrices-determinants", title: "Matrices and Determinants", description: "Types of matrices, operations, properties of determinants", topics: ["Types of Matrices","Matrix Operations","Determinant","Properties","Inverse","System of Equations","Cramer's Rule"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "permutation-combination", title: "Permutations and Combinations", description: "Fundamental counting, arrangements, selections", topics: ["Fundamental Principle","Permutations","Combinations","Circular Permutations","Applications"], pyqYears: ["2024","2023","2022","2021"] },
      { slug: "binomial-theorem", title: "Binomial Theorem", description: "Expansion, general term, middle term, properties", topics: ["Binomial Expansion","General Term","Middle Term","Properties","Applications"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "sequences-series", title: "Sequences and Series", description: "AP, GP, HP, special series, sum formulas", topics: ["AP and GP","Arithmetic Mean","Geometric Mean","Harmonic Progression","Sum of Special Series"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "limits-derivatives", title: "Limits and Derivatives", description: "Limits, continuity, differentiation techniques", topics: ["Algebra of Limits","Standard Limits","L'Hopital Rule","Derivatives","Chain Rule","Product Rule","Quotient Rule"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "applications-derivatives", title: "Applications of Derivatives", description: "Rate of change, tangents, maxima, minima", topics: ["Rate of Change","Tangent and Normal","Increasing/Decreasing Functions","Maxima and Minima","Rolle's Theorem","LMVT"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "integrals", title: "Integrals", description: "Integration techniques, definite integrals, properties", topics: ["Standard Integrals","Integration by Parts","Substitution","Partial Fractions","Definite Integrals","Properties of Definite Integrals"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "coordinate-geometry", title: "Coordinate Geometry", description: "Straight lines, circles, parabola, ellipse, hyperbola", topics: ["Straight Lines","Circles","Parabola","Ellipse","Hyperbola","Family of Circles"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "vectors-3d", title: "Vectors and 3D Geometry", description: "Vector algebra, lines and planes in 3D", topics: ["Vectors","Dot Product","Cross Product","Triple Product","3D Lines","Planes","Distance Formulas"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "probability", title: "Probability", description: "Classical, conditional, Bayes theorem, distributions", topics: ["Classical Probability","Conditional Probability","Bayes Theorem","Binomial Distribution","Random Variables"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "statistics", title: "Statistics", description: "Measures of central tendency, variance, standard deviation", topics: ["Mean Median Mode","Variance","Standard Deviation","Skewness","Covariance","Correlation Coefficient"], pyqYears: ["2024","2023","2022"] },
    ],
  },
  {
    slug: "physics",
    name: "Physics",
    icon: "⚡",
    description: "JEE Physics — mechanics to modern physics with conceptual clarity and numerical practice",
    chapters: [
      { slug: "units-dimensions", title: "Units and Dimensions", description: "SI units, dimensional analysis, significant figures", topics: ["Fundamental Units","Dimensional Analysis","Significant Figures","Error Analysis"], pyqYears: ["2024","2023","2022"] },
      { slug: "kinematics", title: "Kinematics", description: "Motion in 1D, 2D, projectile, relative motion", topics: ["Equations of Motion","Projectile Motion","Circular Motion","Relative Motion","Graphs"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "laws-of-motion", title: "Laws of Motion", description: "Newton's laws, friction, circular motion dynamics", topics: ["Newton's Laws","Friction","Circular Motion","Pseudoforce","Applications"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "work-energy", title: "Work, Energy and Power", description: "Work-energy theorem, conservation, collisions", topics: ["Work-Energy Theorem","Conservation of Energy","Potential Energy","Power","Collisions"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "rotation", title: "Rotational Motion", description: "Torque, angular momentum, moment of inertia", topics: ["Torque","Moment of Inertia","Angular Momentum","Rolling Motion","Parallel Axis Theorem"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "gravitation", title: "Gravitation", description: "Universal law, Kepler's laws, satellites", topics: ["Universal Law","Gravitational Field","Kepler's Laws","Orbital Velocity","Escape Velocity","Satellites"], pyqYears: ["2024","2023","2022","2021"] },
      { slug: "thermodynamics", title: "Thermodynamics", description: "Laws of thermodynamics, processes, heat engines", topics: ["First Law","Second Law","Carnot Engine","Heat Capacity","Processes (Isothermal/Adiabatic)"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "electrostatics", title: "Electrostatics", description: "Coulomb's law, electric field, potential, capacitors", topics: ["Coulomb's Law","Electric Field","Gauss Law","Electric Potential","Capacitors","Dielectrics"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "current-electricity", title: "Current Electricity", description: "Ohm's law, Kirchhoff's laws, circuits", topics: ["Ohm's Law","Kirchhoff's Laws","Wheatstone Bridge","Potentiometer","Cells"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "magnetic-effects", title: "Magnetic Effects of Current", description: "Biot-Savart law, Ampere's law, force on current", topics: ["Biot-Savart Law","Ampere's Law","Solenoid","Moving Coil Galvanometer","Force on Current"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "modern-physics", title: "Modern Physics", description: "Photoelectric effect, atomic structure, nuclear physics", topics: ["Photoelectric Effect","Bohr Model","X-Rays","Radioactivity","Nuclear Reactions","Semiconductors"], pyqYears: ["2024","2023","2022","2021","2020"] },
    ],
  },
  {
    slug: "chemistry",
    name: "Chemistry",
    icon: "🧪",
    description: "JEE Chemistry — physical, organic, inorganic with all important reactions and mechanisms",
    chapters: [
      { slug: "atomic-structure", title: "Atomic Structure", description: "Quantum numbers, electronic configuration, orbitals", topics: ["Bohr Model","Quantum Numbers","Aufbau Principle","Electronic Configuration","Orbitals"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "chemical-bonding", title: "Chemical Bonding", description: "Ionic, covalent, coordinate bonds, VSEPR, hybridisation", topics: ["Ionic Bond","Covalent Bond","VSEPR Theory","Hybridisation","Molecular Orbital Theory","Hydrogen Bond"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "equilibrium", title: "Chemical Equilibrium", description: "Equilibrium constant, Le Chatelier's principle, ionic equilibrium", topics: ["Kc and Kp","Le Chatelier's Principle","Ionic Product of Water","pH","Buffer Solutions","Solubility Product"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "thermodynamics-chem", title: "Thermodynamics (Chemistry)", description: "Enthalpy, entropy, Gibbs free energy", topics: ["Enthalpy","Hess's Law","Entropy","Gibbs Free Energy","Spontaneity"], pyqYears: ["2024","2023","2022","2021"] },
      { slug: "organic-basic", title: "Organic Chemistry — Basics", description: "Nomenclature, isomerism, reaction mechanisms", topics: ["IUPAC Nomenclature","Isomerism","Inductive Effect","Resonance","Hyperconjugation","Reaction Mechanisms"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "hydrocarbons", title: "Hydrocarbons", description: "Alkanes, alkenes, alkynes, aromatic compounds", topics: ["Alkanes — IUPAC and Reactions","Alkenes — Electrophilic Addition","Alkynes","Benzene — Electrophilic Substitution","Aromaticity"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "carbonyl-compounds", title: "Carbonyl Compounds", description: "Aldehydes, ketones, carboxylic acids, derivatives", topics: ["Aldehydes and Ketones","Nucleophilic Addition","Carboxylic Acids","Acid Derivatives","Named Reactions"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "periodic-table", title: "Periodic Table and Periodicity", description: "Trends in periodic table, s, p, d, f block elements", topics: ["Periodicity","s-Block Elements","p-Block Elements","d-Block Elements","f-Block Elements","Trends"], pyqYears: ["2024","2023","2022","2021","2020"] },
    ],
  },
];

// ── GATE CSE ─────────────────────────────────────────────────────────────────

export const gateCseSubjects: Subject[] = [
  {
    slug: "dsa",
    name: "Data Structures & Algorithms",
    icon: "🌲",
    description: "GATE CSE DSA — arrays, linked lists, trees, graphs, sorting with GATE PYQs",
    chapters: [
      { slug: "arrays-strings", title: "Arrays and Strings", description: "Operations, searching, sorting, 2D arrays", topics: ["Array Operations","Searching","Sorting Algorithms","2D Arrays","String Operations","Pattern Matching"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "linked-lists", title: "Linked Lists", description: "Singly, doubly, circular linked lists and operations", topics: ["Singly Linked List","Doubly Linked List","Circular Linked List","Reversal","Cycle Detection"], pyqYears: ["2024","2023","2022","2021"] },
      { slug: "stacks-queues", title: "Stacks and Queues", description: "LIFO, FIFO, applications, priority queues", topics: ["Stack Operations","Queue Operations","Circular Queue","Priority Queue","Infix to Postfix","Applications"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "trees", title: "Trees", description: "Binary trees, BST, AVL, heaps, B-trees", topics: ["Binary Tree","BST Operations","AVL Tree","Heap","B-Tree","Trie","Tree Traversals"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "graphs", title: "Graphs", description: "Representations, BFS, DFS, shortest paths, spanning trees", topics: ["Graph Representations","BFS","DFS","Dijkstra's Algorithm","Floyd-Warshall","Prim's","Kruskal's","Topological Sort"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "sorting", title: "Sorting and Searching", description: "All sorting algorithms, analysis, searching techniques", topics: ["Bubble Sort","Insertion Sort","Selection Sort","Merge Sort","Quick Sort","Heap Sort","Radix Sort","Binary Search"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "dynamic-programming", title: "Dynamic Programming", description: "Memoisation, tabulation, classical DP problems", topics: ["Overlapping Subproblems","Optimal Substructure","LCS","LIS","0/1 Knapsack","Matrix Chain","Edit Distance"], pyqYears: ["2024","2023","2022","2021","2020"] },
    ],
  },
  {
    slug: "os",
    name: "Operating Systems",
    icon: "⚙️",
    description: "GATE CSE OS — processes, memory, file systems, synchronisation",
    chapters: [
      { slug: "process-management", title: "Process Management", description: "Process states, PCB, scheduling algorithms", topics: ["Process States","PCB","Context Switch","Scheduling Algorithms","FCFS","SJF","Round Robin","Priority"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "synchronisation", title: "Process Synchronisation", description: "Critical section, mutex, semaphores, deadlock", topics: ["Critical Section","Peterson's Solution","Mutex","Semaphores","Monitors","Deadlock","Banker's Algorithm"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "memory-management", title: "Memory Management", description: "Paging, segmentation, virtual memory, page replacement", topics: ["Contiguous Allocation","Paging","Segmentation","Virtual Memory","Page Replacement Algorithms","Thrashing"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "file-systems", title: "File Systems", description: "File organisation, directory structures, disk scheduling", topics: ["File Organisation","Directory Structure","Disk Scheduling","FCFS/SSTF/SCAN/C-SCAN","File Allocation"], pyqYears: ["2024","2023","2022","2021"] },
    ],
  },
  {
    slug: "dbms",
    name: "DBMS",
    icon: "🗄️",
    description: "GATE CSE DBMS — ER model, relational algebra, SQL, normalisation, transactions",
    chapters: [
      { slug: "er-model", title: "ER Model", description: "Entities, relationships, attributes, mapping to tables", topics: ["Entities and Attributes","Relationships","Cardinality","ER to Relational Mapping","Weak Entities"], pyqYears: ["2024","2023","2022","2021"] },
      { slug: "relational-algebra", title: "Relational Algebra", description: "Operations on relations — select, project, join", topics: ["Selection","Projection","Cartesian Product","Join Types","Division","Set Operations"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "sql", title: "SQL", description: "DDL, DML, queries, joins, subqueries, views", topics: ["DDL Commands","DML Commands","SELECT Query","Joins","Subqueries","Views","Aggregate Functions","Group By"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "normalisation", title: "Normalisation", description: "Functional dependencies, 1NF to BCNF, lossless decomposition", topics: ["Functional Dependencies","1NF","2NF","3NF","BCNF","Lossless Decomposition","Dependency Preservation"], pyqYears: ["2024","2023","2022","2021","2020"] },
      { slug: "transactions", title: "Transactions and Concurrency", description: "ACID, schedules, serializability, locking", topics: ["ACID Properties","Schedules","Conflict Serializability","Two-Phase Locking","Timestamp Protocol","Deadlock Handling"], pyqYears: ["2024","2023","2022","2021","2020"] },
    ],
  },
];

// ── BANKING ───────────────────────────────────────────────────────────────────

export const bankingSubjects: Subject[] = [
  {
    slug: "quant",
    name: "Quantitative Aptitude",
    icon: "🔢",
    description: "Banking Quant — Number System to Data Interpretation with 500+ practice questions",
    chapters: [
      { slug: "number-system", title: "Number System", description: "Types of numbers, divisibility, LCM, HCF", topics: ["Types of Numbers","Divisibility Rules","LCM and HCF","Fractions","Decimals","Surds and Indices"], pyqYears: ["2024","2023","2022","2021"] },
      { slug: "percentage", title: "Percentage", description: "Percentage calculations, increase/decrease, applications", topics: ["Percentage Basics","Percentage Change","Successive Change","Applications in Profit/Loss","Applications in Interest"] },
      { slug: "profit-loss", title: "Profit and Loss", description: "Cost price, selling price, profit percentage, discount", topics: ["Basic Concepts","Profit Percentage","Loss Percentage","Discount","Marked Price","False Weight"] },
      { slug: "simple-compound-interest", title: "Simple and Compound Interest", description: "Interest calculations, EMI concept", topics: ["Simple Interest","Compound Interest","Effective Rate","EMI Concept","Installments"] },
      { slug: "time-work", title: "Time and Work", description: "Work done, efficiency, pipes and cisterns", topics: ["Work and Time","Efficiency","Pipes and Cisterns","Work Equivalence","LCM Method"] },
      { slug: "time-speed-distance", title: "Time, Speed and Distance", description: "Relative speed, trains, boats and streams", topics: ["Speed and Time","Relative Speed","Trains","Boats and Streams","Circular Motion"] },
      { slug: "data-interpretation", title: "Data Interpretation", description: "Bar graphs, pie charts, line graphs, tables", topics: ["Bar Graph","Pie Chart","Line Graph","Table DI","Mixed Graph","Radar Chart"] },
      { slug: "series-sequence", title: "Number Series", description: "Missing terms, wrong terms, pattern recognition", topics: ["Arithmetic Series","Geometric Series","Difference Series","Mixed Series","Wrong Number Series"] },
    ],
  },
  {
    slug: "reasoning",
    name: "Reasoning Ability",
    icon: "🧠",
    description: "Banking Reasoning — Puzzles to syllogisms with exam-pattern practice",
    chapters: [
      { slug: "puzzles-seating", title: "Puzzles and Seating Arrangement", description: "Linear, circular, complex arrangements — highest weightage topic", topics: ["Linear Arrangement","Circular Arrangement","Floor Puzzle","Box Puzzle","Month/Day Puzzle","Complex Puzzles"] },
      { slug: "syllogism", title: "Syllogism", description: "Possibility cases, direct conclusions, all/some/no statements", topics: ["Basic Syllogism","Possibility Cases","Coded Syllogism","Old Pattern","New Pattern"] },
      { slug: "blood-relations", title: "Blood Relations", description: "Family tree, coded blood relations", topics: ["Direct Questions","Coded Relations","Family Tree","Mixed Questions","Gender-Based Problems"] },
      { slug: "direction-distance", title: "Direction and Distance", description: "Compass directions, shortest distance, displacement", topics: ["Basic Directions","Displacement","Shadow Problems","Coded Directions","Complex Paths"] },
      { slug: "inequality", title: "Inequalities", description: "Symbol-based, coded inequalities, conclusions", topics: ["Direct Inequality","Coded Inequality","Either/Or Cases","Conclusions"] },
      { slug: "coding-decoding", title: "Coding and Decoding", description: "Letter coding, number coding, new pattern", topics: ["Letter Coding","Number Coding","Mixed Coding","New Pattern (Row/Column/Grid)"] },
    ],
  },
  {
    slug: "english",
    name: "English Language",
    icon: "📝",
    description: "Banking English — Reading comprehension, grammar, vocabulary",
    chapters: [
      { slug: "reading-comprehension", title: "Reading Comprehension", description: "Main idea, inference, vocabulary from context", topics: ["Main Idea","Tone and Attitude","Inference","Vocabulary in Context","Title","Factual Questions"] },
      { slug: "cloze-test", title: "Cloze Test", description: "Fill in the blanks — single and double filler", topics: ["Single Filler","Double Filler","New Pattern Cloze","Vocabulary-Based"] },
      { slug: "error-detection", title: "Error Detection", description: "Spotting grammatical errors in sentences", topics: ["Subject-Verb Agreement","Tense Errors","Preposition Errors","Article Errors","Conjunction Errors"] },
      { slug: "sentence-improvement", title: "Sentence Improvement and Rearrangement", description: "Phrase replacement, para jumbles", topics: ["Phrase Replacement","Sentence Correction","Para Jumbles","Odd Sentence Out","New Pattern"] },
    ],
  },
  {
    slug: "awareness",
    name: "Banking Awareness and GA",
    icon: "🏦",
    description: "Banking and Financial Awareness — RBI, types of banks, current affairs",
    chapters: [
      { slug: "banking-basics", title: "Banking Basics", description: "Types of banks, RBI functions, monetary policy", topics: ["Types of Banks","RBI Functions","Monetary Policy Tools (Repo/CRR/SLR)","SEBI","NABARD","NHB"] },
      { slug: "financial-awareness", title: "Financial Awareness", description: "Budget, GDP, economic indicators, government schemes", topics: ["Union Budget","GDP Concepts","Inflation","Government Schemes","Financial Institutions"] },
      { slug: "current-affairs", title: "Current Affairs for Banking", description: "Monthly current affairs — appointments, summits, awards, reports", topics: ["Monthly Appointments","National News","International News","Summits","Awards","Reports and Indices"] },
    ],
  },
];


// ── NEET ─────────────────────────────────────────────────────────────────────

export const neetSubjects = [
  {
    slug: "biology",
    name: "Biology",
    icon: "🧬",
    description: "NEET Biology — Botany and Zoology with NCERT-based chapter-wise content, PYQs, and MCQs",
    chapters: [
      { slug: "cell-biology", title: "Cell — The Unit of Life", description: "Cell theory, prokaryotic vs eukaryotic, organelles, plasma membrane", topics: ["Cell Theory","Prokaryotic Cell","Eukaryotic Cell","Plasma Membrane","Nucleus","Mitochondria","Chloroplast","ER","Golgi","Lysosome"], pyqYears: ["2023","2022","2021","2020","2019"] },
      { slug: "biomolecules", title: "Biomolecules", description: "Carbohydrates, proteins, lipids, nucleic acids, and enzymes", topics: ["Carbohydrates","Proteins","Lipids","Nucleic Acids","Enzymes","Cofactors","Enzyme Inhibition","Km and Vmax"], pyqYears: ["2023","2022","2021","2020","2019"] },
      { slug: "genetics-principles", title: "Principles of Inheritance and Variation", description: "Mendel's laws, dihybrid cross, codominance, sex-linked traits, chromosomal disorders", topics: ["Mendel Laws","Monohybrid Cross","Dihybrid Cross","Incomplete Dominance","Codominance","Sex Determination","Sex-linked Traits","Chromosomal Disorders"], pyqYears: ["2023","2022","2021","2020","2019"] },
      { slug: "plant-physiology", title: "Transport in Plants and Mineral Nutrition", description: "Water relations, osmosis, mineral nutrition, nitrogen fixation, transpiration", topics: ["Water Potential","Osmosis","Plasmolysis","Mineral Nutrition","Nitrogen Fixation","Transpiration","Guard Cells","Cohesion-Tension Theory"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "human-physiology", title: "Human Physiology", description: "Digestion, breathing, circulation, excretion, and neural coordination", topics: ["Digestion Enzymes","Lung Volumes","Gas Transport","Cardiac Cycle","Nephron","ADH","Neural Coordination"], pyqYears: ["2023","2022","2021","2020","2019"] },
      { slug: "plant-kingdom", title: "Plant Kingdom", description: "Algae, bryophytes, pteridophytes, gymnosperms, angiosperms — classification and life cycles", topics: ["Algae","Bryophytes","Pteridophytes","Gymnosperms","Angiosperms","Alternation of Generations","Monocot vs Dicot"], pyqYears: ["2023","2022","2021","2020","2019"] },
      { slug: "ecology", title: "Ecology and Environment", description: "Ecosystem, food chains, biodiversity, biogeochemical cycles, and environmental issues", topics: ["Population Interactions","Food Chain","Energy Flow","Biodiversity","Hotspots","Biogeochemical Cycles","Environmental Issues"], pyqYears: ["2023","2022","2021","2020","2019"] },
    ],
  },
  {
    slug: "physics",
    name: "Physics",
    icon: "⚡",
    description: "NEET Physics — all chapters from Class 11 and 12 with NEET-pattern MCQs and PYQs",
    chapters: [
      { slug: "laws-of-motion", title: "Laws of Motion", description: "Newton's laws, friction, circular motion, Lami's theorem", topics: ["Newton's Laws","Friction","Circular Motion","Lami's Theorem","Impulse","Momentum"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "gravitation", title: "Gravitation", description: "Kepler's laws, orbital velocity, escape velocity, satellite energy", topics: ["Gravitation Law","Kepler's Laws","Orbital Velocity","Escape Velocity","Satellite Motion","Geostationary Orbit"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "thermodynamics", title: "Thermodynamics", description: "Laws of thermodynamics, gas processes, Carnot engine", topics: ["Laws of Thermodynamics","Gas Processes","Specific Heats","Carnot Engine","Entropy","Heat Engines"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "optics", title: "Optics", description: "Ray optics, wave optics, optical instruments, YDSE, diffraction", topics: ["Mirrors","Lenses","Refraction","TIR","Young Double Slit","Diffraction","Optical Instruments"], pyqYears: ["2023","2022","2021","2020","2019"] },
      { slug: "electrostatics-magnetism", title: "Electrostatics and Magnetism", description: "Coulomb law, capacitors, magnetic force, EMI, transformers", topics: ["Coulomb Law","Electric Field","Capacitors","Magnetic Force","Faraday Law","Lenz Law","Transformer"], pyqYears: ["2023","2022","2021","2020","2019"] },
    ],
  },
  {
    slug: "chemistry",
    name: "Chemistry",
    icon: "🧪",
    description: "NEET Chemistry — Physical, Organic, and Inorganic with NEET PYQs",
    chapters: [
      { slug: "chemical-bonding", title: "Chemical Bonding and Molecular Structure", description: "VSEPR theory, hybridisation, molecular orbital theory, bond parameters", topics: ["Ionic Bond","Covalent Bond","VSEPR Theory","Hybridisation","MO Theory","Hydrogen Bond","Bond Parameters"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "equilibrium", title: "Equilibrium", description: "Chemical and ionic equilibrium, pH, buffer, Ksp", topics: ["Equilibrium Constant","Le Chatelier","pH Scale","Weak Acid/Base","Buffer Solutions","Ksp","Common Ion Effect"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "organic-reaction-mechanisms", title: "Organic Reaction Mechanisms", description: "Named reactions, SN1/SN2, EAS, polymers — all major organic reactions", topics: ["Aldol Condensation","Cannizzaro","Sandmeyer","Hoffmann","Lucas Test","SN1 vs SN2","EAS","Polymers"], pyqYears: ["2023","2022","2021","2020","2019"] },
      { slug: "solutions-electrochemistry", title: "Solutions and Electrochemistry", description: "Colligative properties, Raoult's law, Faraday's laws, cell EMF", topics: ["Raoult Law","Colligative Properties","Van't Hoff Factor","Cell EMF","Nernst Equation","Faraday Laws","Molar Conductance"], pyqYears: ["2023","2022","2021","2020","2019"] },
    ],
  },
];



// ── SSC ──────────────────────────────────────────────────────────────────────

export const sscSubjects = [
  {
    slug: "quant",
    name: "Quantitative Aptitude",
    icon: "🔢",
    description: "Number system, percentage, profit-loss, time-work, speed-distance, and DI for SSC",
    chapters: [
      { slug: "number-system-hcf-lcm", title: "Number System, HCF and LCM", description: "Types of numbers, divisibility rules, HCF, LCM, and word problems", topics: ["Number Types","Divisibility Rules","HCF","LCM","Word Problems"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "percentage-profit-loss", title: "Percentage, Profit and Loss", description: "Percentage calculations, successive change, profit-loss, marked price, discount", topics: ["Percentage","Profit%","Loss%","Marked Price","Discount","Successive Change"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "time-work-pipes", title: "Time, Work and Pipes & Cisterns", description: "Work efficiency method, LCM approach, pipes filling/emptying, men-days formula", topics: ["Work Efficiency","LCM Method","Pipes","Cisterns","Men-Days Formula"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "speed-distance-time", title: "Speed, Distance and Time", description: "Trains, boats, relative speed, average speed, circular track problems", topics: ["Basic Formulas","Average Speed","Relative Speed","Trains","Boats & Streams"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "data-interpretation", title: "Data Interpretation", description: "Tables, bar graphs, pie charts, line graphs — reading and calculation techniques", topics: ["Tables","Bar Graphs","Pie Charts","Line Graphs","Approximation Techniques"], pyqYears: ["2023","2022","2021"] },
      { slug: "simple-compound-interest", title: "Simple and Compound Interest", description: "SI and CI formulas, shortcuts, rule of 72, CI-SI difference", topics: ["Simple Interest","Compound Interest","CI-SI Difference","Rule of 72","Compounding Frequency"], pyqYears: ["2023","2022","2021","2020"] },
    ],
  },
  {
    slug: "reasoning",
    name: "Reasoning Ability",
    icon: "🧩",
    description: "Series, analogy, classification, matrix, and logical reasoning for SSC",
    chapters: [
      { slug: "series-analogy", title: "Series and Analogy", description: "Number series, letter series, word/number/letter analogy patterns", topics: ["Number Series","Letter Series","Word Analogy","Number Analogy","Letter Analogy"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "classification-matrix", title: "Classification and Matrix", description: "Odd one out from word/number/letter groups, matrix pattern finding", topics: ["Word Classification","Number Classification","Letter Classification","Matrix Patterns","Magic Square"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "logical-venn-diagram", title: "Venn Diagrams and Statement-Conclusion", description: "Venn diagram relationships, statement-conclusion logical reasoning", topics: ["Venn Diagrams","All/No/Some Relations","Statement-Conclusion","3-Circle Problems","Either-Or Cases"], pyqYears: ["2023","2022","2021","2020"] },
    ],
  },
  {
    slug: "english",
    name: "English",
    icon: "📝",
    description: "Vocabulary, grammar, reading comprehension, and cloze test for SSC",
    chapters: [
      { slug: "vocabulary-grammar", title: "Vocabulary and Grammar", description: "Synonyms, antonyms, idioms, one-word substitution, error detection, sentence improvement", topics: ["Synonyms","Antonyms","Idioms","One-word Substitution","Error Detection","Sentence Improvement"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "reading-comprehension-cloze", title: "Reading Comprehension and Cloze Test", description: "RC strategy for SSC, cloze test approach, common traps and shortcuts", topics: ["RC Strategy","Factual Questions","Inference","Cloze Test","Connectors","Grammar in Context"], pyqYears: ["2023","2022","2021","2020"] },
    ],
  },
  {
    slug: "gk",
    name: "General Awareness",
    icon: "🌐",
    description: "Static GK and current affairs — History, Polity, Geography, Science, Economy",
    chapters: [
      { slug: "general-awareness", title: "General Awareness", description: "Indian History, Polity, Geography, Science, Economy, and Current Affairs for SSC", topics: ["Indian History","Polity","Geography","Physics","Chemistry","Biology","Economy","Awards"], pyqYears: ["2023","2022","2021","2020"] },
    ],
  },
];

// ── CAREER ACADEMY ─────────────────────────────────────────────────────────────

export const careerSubjects = [
  {
    slug: "resume",
    name: "Resume Building",
    icon: "📄",
    description: "ATS-optimised resume writing, format, action verbs, and common mistakes",
    chapters: [
      { slug: "resume-building", title: "Resume Building", description: "ATS-optimised resume format, structure for fresher and experienced, quantification tips", topics: ["ATS Optimisation","Resume Format","Action Verbs","Quantification","Common Mistakes"], pyqYears: [] },
      { slug: "resume-home-health-coder", title: "Resume Guide: Home Health Medical Coder", description: "Role-specific ATS keywords, 8 strong bullet examples, and 10 common mistakes for a home health medical coder resume", topics: ["ATS Keywords","Coding Resume Bullets","Common Mistakes"], pyqYears: [] },
      { slug: "resume-mis-executive", title: "Resume Guide: Senior MIS Executive", description: "Role-specific ATS keywords, 8 strong bullet examples, and 10 common mistakes for a Senior MIS Executive resume", topics: ["ATS Keywords","MIS Resume Bullets","Common Mistakes"], pyqYears: [] },
    ],
  },
  {
    slug: "interview",
    name: "Interview Preparation",
    icon: "🤝",
    description: "STAR method, common HR questions, technical interview tips, salary negotiation",
    chapters: [
      { slug: "interview-preparation", title: "Interview Preparation", description: "STAR method, HR questions, technical interview strategy, salary negotiation framework", topics: ["STAR Method","HR Questions","Technical Interview","Salary Negotiation","Interview Day Checklist"], pyqYears: [] },
    ],
  },
  {
    slug: "aptitude",
    name: "Aptitude",
    icon: "🧮",
    description: "Quantitative aptitude fundamentals for campus placement — TCS, Infosys, Wipro pattern",
    chapters: [
      { slug: "aptitude-fundamentals", title: "Aptitude Fundamentals", description: "Number system, percentage, ratios, probability, permutation, geometry for placement tests", topics: ["Number System","Percentage","Ratio","Probability","Permutation","Company Patterns"], pyqYears: [] },
    ],
  },
  {
    slug: "placement",
    name: "Placement Training",
    icon: "🎓",
    description: "Complete campus placement guide — aptitude, GD, technical, HR, and salary negotiation",
    chapters: [
      { slug: "placement-training", title: "Placement Training — Complete Guide", description: "Campus recruitment process, GD tips, technical interview by role, HR framework", topics: ["Aptitude Strategy","Group Discussion","Technical Interview","HR Interview","Salary Negotiation","Resources"], pyqYears: [] },
    ],
  },
];

// ── FINANCE ACADEMY ────────────────────────────────────────────────────────────

export const financeSubjects = [
  {
    slug: "accounting",
    name: "Accounting",
    icon: "📊",
    description: "Accounting fundamentals — double entry, journal, ledger, financial statements",
    chapters: [
      { slug: "accounting-basics", title: "Accounting Fundamentals", description: "Accounting equation, double entry system, journal, ledger, trial balance, financial statements", topics: ["Accounting Equation","Double Entry","Journal","Ledger","Trial Balance","Financial Statements","Accounting Concepts"], pyqYears: [] },
    ],
  },
  {
    slug: "stock-market",
    name: "Stock Market",
    icon: "📈",
    description: "Stock market basics — BSE, NSE, SENSEX, NIFTY, fundamental and technical analysis",
    chapters: [
      { slug: "stock-market-basics", title: "Stock Market Fundamentals", description: "Primary and secondary markets, SENSEX, NIFTY, fundamental analysis, technical analysis, SEBI", topics: ["Markets","Indices","Fundamental Analysis","Technical Analysis","SEBI Regulations","How to Invest"], pyqYears: [] },
    ],
  },
  {
    slug: "banking-finance",
    name: "Banking & Finance",
    icon: "💳",
    description: "Banking products, investment instruments, mutual funds, insurance, retirement planning",
    chapters: [
      { slug: "investment-basics", title: "Investment and Banking Products", description: "Banking deposits, loans, equity, mutual funds, fixed income, insurance, retirement products", topics: ["Banking Deposits","Loans","CIBIL Score","Equity","Mutual Funds","Fixed Income","Insurance","NPS","EPF"], pyqYears: [] },
    ],
  },
  {
    slug: "economics",
    name: "Economics",
    icon: "🏦",
    description: "Macroeconomics — GDP, inflation, monetary policy, fiscal policy, balance of payments",
    chapters: [
      { slug: "macro-economics", title: "Macroeconomics and Indian Economy", description: "National income, inflation, monetary policy, fiscal policy, balance of payments for finance roles", topics: ["GDP","National Income","Inflation","Monetary Policy","Fiscal Policy","Balance of Payments","Key Concepts"], pyqYears: [] },
    ],
  },
];

// ── DEFENCE & UPSC ────────────────────────────────────────────────────────────

export const defenceSubjects = [
  {
    slug: "nda",
    name: "NDA",
    icon: "⚔️",
    description: "NDA exam preparation — Mathematics (300 marks) and General Ability Test (600 marks)",
    chapters: [
      { slug: "mathematics", title: "NDA Mathematics", description: "Algebra, calculus, matrices, trigonometry, statistics, analytical geometry for NDA Paper I", topics: ["Algebra","Matrices","Trigonometry","Calculus","Statistics","Probability","Analytical Geometry","Vectors"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "general-ability", title: "NDA General Ability Test", description: "English and GK — Physics, Chemistry, Biology, History, Geography, Current Events", topics: ["English Grammar","Vocabulary","Physics","Chemistry","Biology","History","Geography","Defence GK"], pyqYears: ["2023","2022","2021","2020"] },
    ],
  },
  {
    slug: "cds",
    name: "CDS",
    icon: "🎖️",
    description: "Combined Defence Services exam — English, General Knowledge, Elementary Mathematics",
    chapters: [
      { slug: "cds-exam", title: "CDS Complete Guide", description: "English, GK (Polity, History, Geography, Science), and Elementary Mathematics for CDS", topics: ["English","Indian Polity","History","Geography","Science & Tech","Elementary Maths","Defence Awareness"], pyqYears: ["2023","2022","2021","2020"] },
    ],
  },
];

export const upscSubjects = [
  {
    slug: "prelims",
    name: "Prelims GS",
    icon: "📜",
    description: "UPSC Prelims General Studies Paper 1 — History, Polity, Economy, Geography, Environment, Science",
    chapters: [
      { slug: "history-polity", title: "Indian History and Indian Polity", description: "Ancient, Medieval, Modern India history + Constitutional framework, Fundamental Rights, DPSP for UPSC Prelims", topics: ["Ancient India","Medieval India","Mughal Empire","Freedom Struggle","Constitution","Fundamental Rights","DPSP","Parliament"], pyqYears: ["2023","2022","2021","2020","2019"] },
      { slug: "economy-science", title: "Economy and Science & Technology", description: "GDP, inflation, monetary policy, fiscal deficit, ISRO missions, defence tech, Digital India for UPSC", topics: ["National Income","Inflation","Monetary Policy","Budget","Banking","International Trade","ISRO","Defence Tech","Digital India"], pyqYears: ["2023","2022","2021","2020","2019"] },
      { slug: "geography-environment", title: "Indian Geography and Environment", description: "Physical features, rivers, climate, soils, biodiversity, protected areas, environmental laws for UPSC", topics: ["Himalayas","Northern Plains","Peninsular Plateau","Rivers","Monsoon","Soils","Biodiversity","Environmental Laws"], pyqYears: ["2023","2022","2021","2020","2019"] },
      { slug: "gs-paper1", title: "GS Paper 1 — Complete Coverage", description: "Indian History, Polity, Economy, Geography, Environment, Science and Technology for UPSC Prelims", topics: ["Ancient History","Medieval History","Modern History","Indian Polity","Economy","Geography","Environment","Science & Tech"], pyqYears: ["2023","2022","2021","2020","2019"] },
    ],
  },
];

// ── MAIN EDUCATION STRUCTURE ──────────────────────────────────────────────────

export type EducationBoard = {
  slug: string;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  tagline: string;
  description: string;
  phases: string[];
  subjects: Subject[];
};

// ── CLASS 12 ──────────────────────────────────────────────────────────────────

export const class12Subjects = [
  {
    slug: "maths",
    name: "Mathematics",
    icon: "📐",
    description: "Class 12 Maths — Relations, Matrices, Calculus, Probability for CBSE boards and JEE foundation",
    chapters: [
      { slug: "relations-functions", title: "Relations and Functions", description: "Types of relations, types of functions, composition, inverse functions, binary operations", topics: ["Types of Relations","Equivalence Relation","One-one Functions","Onto Functions","Composition","Inverse Functions"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "matrices-determinants", title: "Matrices and Determinants", description: "Matrix operations, determinant properties, inverse, solving systems of equations", topics: ["Matrix Operations","Determinants","Properties","Cofactors","Inverse","Cramer's Rule"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "calculus-derivatives", title: "Continuity, Differentiability and Applications", description: "Continuity, differentiation rules, chain rule, tangent-normal, maxima-minima", topics: ["Continuity","Differentiability","Standard Derivatives","Chain Rule","Tangent-Normal","Maxima-Minima"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "integration", title: "Integration and Its Applications", description: "Indefinite integrals, substitution, parts, partial fractions, definite integrals, area", topics: ["Standard Integrals","Substitution","Integration by Parts","Partial Fractions","Definite Integrals","Area Under Curves"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "vectors-3d-geometry", title: "Vectors and 3D Geometry", description: "Dot product, cross product, scalar triple product, lines and planes in 3D", topics: ["Dot Product","Cross Product","Scalar Triple Product","Lines in 3D","Planes","Distance Formula"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "linear-programming", title: "Linear Programming", description: "Formulation, graphical method, corner points, feasible region, optimal solution", topics: ["LPP Formulation","Graphical Method","Feasible Region","Corner Points","Maximisation","Minimisation"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "differential-equations", title: "Differential Equations", description: "Order, degree, variable separable, homogeneous, linear DE with integrating factor", topics: ["Order and Degree","Variable Separable","Homogeneous DE","Linear DE","Integrating Factor","Applications"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "probability", title: "Probability (Class 12)", description: "Conditional probability, Bayes theorem, random variables, binomial distribution", topics: ["Conditional Probability","Multiplication Theorem","Total Probability","Bayes Theorem","Random Variables","Binomial Distribution"], pyqYears: ["2023","2022","2021","2020"] },
    ],
  },
  {
    slug: "physics",
    name: "Physics",
    icon: "⚡",
    description: "Class 12 Physics — Electrostatics, Current Electricity, Optics for CBSE boards and JEE",
    chapters: [
      { slug: "electric-charges-fields", title: "Electric Charges and Fields", description: "Coulomb's law, electric field, Gauss's law, electric potential", topics: ["Electric Charge","Coulomb's Law","Electric Field","Gauss's Law","Electric Potential","Equipotential Surfaces"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "current-electricity-board", title: "Current Electricity", description: "Ohm's law, Kirchhoff's laws, Wheatstone bridge, potentiometer, meter bridge", topics: ["Ohm's Law","Combinations","Kirchhoff's Laws","Wheatstone Bridge","Meter Bridge","Potentiometer"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "magnetic-effects-board", title: "Magnetic Effects of Current and Magnetism", description: "Biot-Savart law, Ampere's law, galvanometer, bar magnet, Earth's magnetism", topics: ["Biot-Savart Law","Ampere's Law","Force on Conductor","Galvanometer","Ammeter","Voltmeter","Bar Magnet","Earth Magnetism"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "semiconductor-devices", title: "Semiconductor Electronics", description: "p-n junction, rectifiers, transistor, logic gates", topics: ["Energy Bands","p-n Junction","Rectifiers","Transistor","Logic Gates","Universal Gates"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "wave-optics", title: "Ray Optics and Wave Optics", description: "Mirrors, lenses, TIR, Young's double slit experiment, diffraction", topics: ["Mirrors","Refraction","TIR","Lenses","Prism","YDSE","Diffraction"], pyqYears: ["2023","2022","2021","2020"] },
    ],
  },
  {
    slug: "chemistry",
    name: "Chemistry",
    icon: "🧪",
    description: "Class 12 Chemistry — Electrochemistry, Organic Nitrogen Compounds for CBSE boards",
    chapters: [
      { slug: "electrochemistry-board", title: "Electrochemistry", description: "EMF of cells, Nernst equation, conductance, Faraday's laws of electrolysis", topics: ["Electrochemical Cells","Standard EMF","Nernst Equation","Conductance","Faraday's Laws","Electrolysis"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "coordination-compounds", title: "Coordination Compounds", description: "Nomenclature, Werner's theory, isomerism, Crystal Field Theory", topics: ["Ligands","Nomenclature","Werner's Theory","Isomerism","CFT","Stability","Colour"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "polymers-biomolecules", title: "Polymers and Biomolecules", description: "Classification of polymers, important synthetic polymers, carbohydrates, proteins, vitamins", topics: ["Polymer Classification","Nylon","Dacron","Rubber","Carbohydrates","Proteins","Vitamins"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "organic-nitrogen-compounds", title: "Amines and Diazonium Salts", description: "Classification, preparation, reactions of amines, diazonium salt reactions", topics: ["Classification","Basicity","Preparation","Carbylamine Test","Hinsberg Test","Diazonium Reactions","Sandmeyer Reaction"], pyqYears: ["2023","2022","2021","2020"] },
    ],
  },
  {
    slug: "biology",
    name: "Biology",
    icon: "🧬",
    description: "Class 12 Biology — Reproduction, Genetics and Evolution for CBSE boards and NEET",
    chapters: [
      { slug: "reproduction", title: "Reproduction in Organisms and Flowering Plants", description: "Asexual and sexual reproduction, flower structure, pollination, double fertilisation, human reproduction", topics: ["Asexual Reproduction","Flower Structure","Pollination","Double Fertilisation","Embryo Sac","Human Reproduction","Menstrual Cycle"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "biotechnology", title: "Biotechnology — Principles and Applications", description: "Restriction enzymes, PCR, gel electrophoresis, rDNA technology, insulin, Bt cotton", topics: ["Restriction Enzymes","Vectors","rDNA Technology","PCR","Gel Electrophoresis","Insulin","Bt Cotton","Gene Therapy"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "human-health-disease", title: "Human Health and Disease", description: "Innate and acquired immunity, vaccines, common diseases, cancer, drugs abuse", topics: ["Innate Immunity","Acquired Immunity","Vaccines","Bacterial Diseases","Viral Diseases","Cancer","Drug Abuse"], pyqYears: ["2023","2022","2021","2020"] },
      { slug: "genetics-evolution", title: "Genetics and Evolution", description: "DNA structure, replication, transcription, translation, genetic code, evolution theories", topics: ["DNA Structure","Replication","Transcription","Translation","Genetic Code","Darwin's Theory","Hardy-Weinberg"], pyqYears: ["2023","2022","2021","2020"] },
    ],
  },
];

// ── RAILWAY (RRB), TEACHING (CTET) AND POLICE EXAMS — Phase-C5 ──────────────
// Maths and Reasoning are deliberately NOT repeated here — RRB and Police
// candidates share the exact same syllabus as SSC for those two subjects.
// Each board's exam-guide chapters link to education/ssc/quant/* and
// education/ssc/reasoning/* instead of rewriting them (see CC-TASK-PHASE-C5
// Part 1's "don't duplicate the SSC chapters" rule).

export const railwaySubjects: Subject[] = [
  {
    slug: "exam-guide",
    name: "Exam Guide",
    icon: "🚆",
    description: "RRB NTPC and Group D exam pattern, stages, and the negative-marking strategy every RRB candidate needs",
    chapters: [
      { slug: "rrb-ntpc-pattern", title: "RRB NTPC Exam Pattern (CBT 1 & CBT 2)", description: "Section-wise marks, duration, and negative marking for RRB NTPC CBT 1 and CBT 2", topics: ["CBT 1 Pattern","CBT 2 Pattern","Negative Marking","Section Weightage"] },
      { slug: "rrb-group-d-pattern", title: "RRB Group D Exam Pattern", description: "CBT pattern, General Science weightage, and the PET/DV/medical stages after the written exam", topics: ["CBT Pattern","General Science Weightage","PET Stage","Document Verification"] },
      { slug: "negative-marking-strategy", title: "Negative Marking Strategy for RRB", description: "The expected-value maths behind guessing on RRB, SSC GD, Telangana PWT, and CTET — when to guess and when not to", topics: ["Expected Value","Blind Guessing","Elimination Strategy","No Negative Marking (CTET)"] },
    ],
  },
  {
    slug: "general-science",
    name: "General Science (Group D)",
    icon: "🔬",
    description: "Class 10-level Physics, Chemistry and Biology for RRB Group D's unique General Science section",
    chapters: [
      { slug: "physics-basics", title: "Physics Basics for RRB Group D", description: "Motion, force, work-energy, electricity, and light at Class 10 level", topics: ["Motion","Force","Work and Energy","Electricity","Light"] },
      { slug: "chemistry-basics", title: "Chemistry Basics for RRB Group D", description: "Acids, bases and salts, metals and non-metals, carbon compounds, and periodic table basics", topics: ["Acids and Bases","Salts","Metals and Non-metals","Carbon Compounds","Periodic Table"] },
      { slug: "biology-basics", title: "Biology Basics for RRB Group D", description: "The cell, human body systems, nutrition, and diseases and their causes", topics: ["Cell Structure","Human Body Systems","Nutrition","Diseases"] },
    ],
  },
];

export const teachingSubjects: Subject[] = [
  {
    slug: "exam-guide",
    name: "Exam Guide",
    icon: "🏫",
    description: "CTET Paper 1 and Paper 2 exam pattern — sections, marks, and no negative marking",
    chapters: [
      { slug: "ctet-pattern", title: "CTET Exam Pattern (Paper 1 & Paper 2)", description: "Section-wise marks for CTET Paper 1 (Classes 1-5) and Paper 2 (Classes 6-8), and why there's no negative marking", topics: ["Paper 1 Pattern","Paper 2 Pattern","No Negative Marking","Which Paper to Take"] },
    ],
  },
  {
    slug: "child-development-pedagogy",
    name: "Child Development & Pedagogy",
    icon: "🧠",
    description: "The one section every CTET candidate takes, whichever paper — child development, learning theories, inclusion, and assessment",
    chapters: [
      { slug: "child-development-principles", title: "Child Development: Principles and Stages", description: "Growth vs. development, heredity and environment, and the stages of child development", topics: ["Growth vs Development","Heredity","Environment","Stages of Development"] },
      { slug: "learning-theories", title: "Learning Theories: Piaget, Vygotsky, Kohlberg", description: "Piaget's 4 stages, Vygotsky's ZPD and scaffolding, Kohlberg's moral stages, and behaviourism vs. constructivism", topics: ["Piaget's Stages","Vygotsky's ZPD","Scaffolding","Kohlberg's Moral Stages","Behaviourism vs Constructivism"] },
      { slug: "inclusive-education", title: "Inclusive Education and the RTE Act", description: "Children with special needs, learning difficulties, gifted learners, and the RTE Act 2009 basics", topics: ["Special Needs","Learning Difficulties","Gifted Learners","RTE Act 2009"] },
      { slug: "assessment-and-pedagogy", title: "Assessment and Pedagogy", description: "Formative vs. summative assessment, the CCE idea, questioning technique, and motivation", topics: ["Formative Assessment","Summative Assessment","CCE","Questioning","Motivation"] },
    ],
  },
  {
    slug: "subject-pedagogy",
    name: "Subject Pedagogy",
    icon: "📖",
    description: "How children learn Maths, EVS and Language — common errors and remedial teaching",
    chapters: [
      { slug: "maths-pedagogy", title: "Maths Pedagogy for CTET", description: "How children learn mathematics, common errors, and remedial teaching approaches", topics: ["How Children Learn Maths","Common Errors","Remedial Teaching","Teaching Aids"] },
      { slug: "evs-pedagogy", title: "EVS Pedagogy for CTET", description: "The nature and scope of EVS, integrating science and social studies, and activity-based teaching", topics: ["Nature of EVS","Integrated Learning","Activity-Based Teaching","Common Errors"] },
      { slug: "language-pedagogy", title: "Language Pedagogy for CTET", description: "How children acquire language, Language I vs. Language II, and remedial teaching for reading and writing", topics: ["Language Acquisition","Language I vs Language II","Reading Difficulties","Remedial Teaching"] },
    ],
  },
];

export const policeSubjects: Subject[] = [
  {
    slug: "exam-guide",
    name: "Exam Guide",
    icon: "👮",
    description: "SSC GD Constable and Telangana Police Constable exam pattern, plus a general physical-test preparation plan",
    chapters: [
      { slug: "ssc-gd-pattern", title: "SSC GD Constable Exam Pattern", description: "Section-wise marks, duration, and the +2/-0.25 marking scheme for SSC GD Constable CBE", topics: ["CBE Pattern","Marking Scheme","Section Weightage","Class 10 Level"] },
      { slug: "telangana-constable-pattern", title: "Telangana Police Constable Exam Pattern", description: "The Preliminary Written Test pattern, 2022-cycle negative marking and qualifying marks, and the stages after it", topics: ["Preliminary Written Test","2022 Negative Marking","Qualifying Marks","PMT and PET"] },
      { slug: "physical-test-preparation", title: "Physical Test Preparation: A General Training Plan", description: "A general running, warm-up, rest, and hydration plan — not post-specific standards, which differ by post, gender, and category", topics: ["Running Training","Warm-up","Rest and Recovery","Hydration"] },
    ],
  },
  {
    slug: "general-studies",
    name: "General Studies",
    icon: "⚖️",
    description: "Indian polity basics and the three new criminal laws that replaced the IPC, CrPC, and Evidence Act",
    chapters: [
      { slug: "indian-polity-basics", title: "Indian Polity Basics for Police Exams", description: "The Constitution, Fundamental Rights and Duties, Parliament, the President, and the Judiciary", topics: ["Constitution","Fundamental Rights","Fundamental Duties","Parliament","President","Judiciary"] },
      { slug: "law-basics-for-police-exams", title: "Law Basics: The New Criminal Laws", description: "The Bharatiya Nyaya Sanhita, Bharatiya Nagarik Suraksha Sanhita, and Bharatiya Sakshya Adhiniyam, which replaced the IPC, CrPC, and Evidence Act from 1 July 2024", topics: ["Bharatiya Nyaya Sanhita","Bharatiya Nagarik Suraksha Sanhita","Bharatiya Sakshya Adhiniyam","What They Replaced"] },
    ],
  },
];

export const educationBoards: EducationBoard[] = [
  {
    slug: "class-10",
    name: "Class 10 (CBSE/ICSE)",
    shortName: "Class 10",
    icon: "📘",
    color: "#10B981",
    tagline: "Board Exam Preparation",
    description: "Complete CBSE Class 10 preparation — all subjects chapter-wise with NCERT solutions, PYQs 2020-2024, MCQ practice, and revision notes",
    phases: ["Learn Concept","Solve Examples","Practice PYQs","Take MCQ Test","Revise Notes"],
    subjects: class10Subjects,
  },
  {
    slug: "jee",
    name: "JEE Main & Advanced",
    shortName: "JEE",
    icon: "⚗️",
    color: "#F59E0B",
    tagline: "IIT Entrance Preparation",
    description: "Comprehensive JEE preparation — Physics, Chemistry, Maths with chapter-wise PYQs from 2015-2024, concept clarity, and problem-solving techniques",
    phases: ["NCERT First","Concept Building","PYQ Practice","Mock Tests","Revision"],
    subjects: jeeSubjects,
  },
  {
    slug: "gate-cse",
    name: "GATE CSE",
    shortName: "GATE CSE",
    icon: "💻",
    color: "#8B5CF6",
    tagline: "IIT M.Tech & PSU Jobs",
    description: "GATE Computer Science preparation — DSA, OS, DBMS, CN, Algorithms, TOC, COA with PYQs 2014-2024 and subject-wise mock tests",
    phases: ["Standard Books","Topic Practice","PYQ Analysis","Mock Tests","Revision"],
    subjects: gateCseSubjects,
  },
  {
    slug: "banking",
    name: "Banking Exams (SBI/IBPS)",
    shortName: "Banking",
    icon: "🏦",
    color: "#3B82F6",
    tagline: "SBI PO, IBPS PO/Clerk, RRB",
    description: "Complete Banking exam preparation — Quantitative Aptitude, Reasoning, English, and Banking Awareness with sectional mock tests",
    phases: ["Learn Basics","Topic-wise Practice","Mock Tests","Error Analysis","Revision"],
    subjects: bankingSubjects,
  },
  {
    slug: "upsc",
    name: "UPSC Civil Services",
    shortName: "UPSC",
    icon: "🏛️",
    color: "#EF4444",
    tagline: "IAS, IPS, IFS Preparation",
    description: "UPSC Prelims and Mains preparation — GS Paper 1 & 2 (CSAT), essay writing, current affairs with structured chapter-wise content",
    subjects: upscSubjects,
    phases: ["NCERT Foundation","Standard References","Current Affairs","PYQ Practice","Answer Writing"]
  },
  {
    slug: "neet",
    name: "NEET",
    shortName: "NEET",
    icon: "🧬",
    color: "#EC4899",
    tagline: "MBBS/BDS Medical Entrance",
    description: "NEET preparation — Biology (Botany + Zoology), Physics, Chemistry with NCERT-focused chapter-wise content and PYQs 2015-2024",
    phases: ["NCERT Mastery","Topic Practice","PYQ Analysis","Mock Tests","Final Revision"],
    subjects: neetSubjects, // content added progressively
  },
  {
    slug: "ssc",
    name: "SSC CGL/CHSL",
    shortName: "SSC",
    icon: "📋",
    color: "#14B8A6",
    tagline: "Government Job Preparation",
    description: "SSC CGL and CHSL preparation — Quant, English, Reasoning, GK for Tier I and Tier II",
    phases: ["Basics","Topic Practice","Previous Papers","Mock Tests","Revision"],
    subjects: sscSubjects,
  },
  {
    slug: "defence",
    name: "Defence Exams",
    shortName: "Defence",
    icon: "⚔️",
    color: "#F59E0B",
    tagline: "NDA · CDS · AFCAT",
    description: "Complete preparation for NDA, CDS, and AFCAT defence exams — Mathematics, General Ability Test, English, and GK with previous year questions",
    phases: ["Foundation","Subject Mastery","PYQ Practice","Mock Tests","Final Revision"],
    subjects: defenceSubjects,
  },
  {
    slug: "career",
    name: "Career Academy",
    shortName: "Career",
    icon: "🎯",
    color: "#8B5CF6",
    tagline: "Resume · Interview · Aptitude · Placement",
    description: "Complete career preparation — resume building, interview techniques, aptitude for placements, and campus recruitment training",
    phases: ["Resume","Aptitude Prep","GD Practice","Technical Prep","HR Prep","Placement"],
    subjects: careerSubjects,
  },
  {
    slug: "finance",
    name: "Finance & Commerce",
    shortName: "Finance",
    icon: "🏦",
    color: "#F59E0B",
    tagline: "Accounting · Stock Market · Economics",
    description: "Finance fundamentals — accounting, stock markets, macroeconomics, and investment basics for finance careers and personal finance",
    phases: ["Accounting Basics","Financial Markets","Economics","Advanced Finance","Real Applications"],
    subjects: financeSubjects,
  },
  {
    slug: "railway",
    name: "Railway Exams (RRB)",
    shortName: "Railway",
    icon: "🚆",
    color: "#0EA5E9",
    tagline: "RRB NTPC · Group D",
    description: "RRB NTPC and Group D preparation — exam pattern, negative-marking strategy, and Group D's unique Class 10-level General Science section. Maths and Reasoning link to the existing SSC chapters.",
    phases: ["Learn the Pattern","General Science Basics","SSC Maths & Reasoning","Mock Tests","Revision"],
    subjects: railwaySubjects,
  },
  {
    slug: "teaching",
    name: "Teaching Exams (CTET/TET)",
    shortName: "Teaching",
    icon: "🏫",
    color: "#F97316",
    tagline: "CTET Paper 1 · Paper 2",
    description: "CTET preparation — Child Development & Pedagogy (every candidate's common section), subject pedagogy, and the exam pattern for Paper 1 and Paper 2.",
    phases: ["Exam Pattern","Child Development & Pedagogy","Subject Pedagogy","Mock Tests","Revision"],
    subjects: teachingSubjects,
  },
  {
    slug: "police",
    name: "Police Exams",
    shortName: "Police",
    icon: "👮",
    color: "#475569",
    tagline: "SSC GD · Telangana Police",
    description: "SSC GD Constable and Telangana Police Constable preparation — exam pattern, general physical-test training, Indian polity, and the new criminal laws. Maths and Reasoning link to the existing SSC chapters.",
    phases: ["Exam Pattern","General Studies","Physical Test Prep","SSC Maths & Reasoning","Revision"],
    subjects: policeSubjects,
  },
  {
    slug: "class-12",
    name: "Class 12 (CBSE/ICSE)",
    shortName: "Class 12",
    icon: "📗",
    color: "#6366F1",
    tagline: "Board + JEE/NEET Foundation",
    description: "Class 12 board preparation aligned with JEE/NEET — Maths, Physics, Chemistry, Biology, CS",
    phases: ["NCERT","Solved Examples","Board PYQs","MCQ Practice","Revision"],
    subjects: class12Subjects,
  },
];


// ── FINANCE TAXATION ──────────────────────────────────────────────────────────

export const financeExtraSubjects = [
  {
    slug: "taxation",
    name: "Taxation",
    icon: "📋",
    description: "Income Tax and GST fundamentals — slabs, deductions, GST rates, ITC",
    chapters: [
      { slug: "taxation-gst", title: "Taxation — Income Tax and GST", description: "Income tax heads, deductions (80C, 80D), GST structure, rates, ITC, returns", topics: ["Income Tax Heads","80C Deductions","Tax Slabs","GST Structure","GST Rates","Input Tax Credit","GST Returns"], pyqYears: [] },
    ],
  },
];

export function getBoard(slug: string): EducationBoard | undefined {
  return educationBoards.find(b => b.slug === slug);
}

export function getSubject(boardSlug: string, subjectSlug: string): Subject | undefined {
  const board = getBoard(boardSlug);
  return board?.subjects.find(s => s.slug === subjectSlug);
}

export function getChapter(boardSlug: string, subjectSlug: string, chapterSlug: string): Chapter | undefined {
  return getSubject(boardSlug, subjectSlug)?.chapters.find(c => c.slug === chapterSlug);
}
