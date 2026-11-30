import type { InterviewQuestion } from "./types";

// Sourced and rewritten from our own public/content/education/placement-prep/*,
// education/os/*, education/dbms/*, education/cn/*, education/dsa/*, and
// education/hr-interview/* (for the HR-for-freshers topic). No text copied
// verbatim from any source; every answer is original wording built around
// the same underlying facts. Evergreen by design: no hard-coded version
// numbers, dates, or salary figures.
//
// Every candidate sitting a campus placement round is a fresher by
// definition, so the underlying `level` field here represents difficulty
// tier, not seniority — lib/data/interview-bank/index.ts maps this role's
// levelLabels to Easy/Medium/Hard for display. Every aptitude-reasoning
// answer explains the method used to reach the answer; none depend on
// spotting a trick.

export const questions: InterviewQuestion[] = [
  // ───────────────────────── aptitude-reasoning (8: 3 easy, 3 medium, 2 hard) ─────────────────────────
  {
    id: "campus-placement-aptitude-reasoning-001",
    role: "campus-placement",
    topic: "aptitude-reasoning",
    level: "fresher",
    question: "A train 150 meters long crosses a platform 250 meters long in 20 seconds. What's the train's speed, and what method finds this without memorizing a formula?",
    answer:
      "The method: when a train crosses a platform, it has to travel its own length plus the platform's length for the front of the train to clear the far end — the total distance covered is 150 plus 250, which is 400 meters. Speed is distance divided by time, so 400 meters divided by 20 seconds gives 20 meters per second. Converting to kilometers per hour, if that's the expected unit, multiply by 18 and divide by 5 (since 1 m/s equals 3.6 km/h), giving 72 km/h. The reusable insight, not a formula to memorize blindly: whenever a problem involves one object's length relative to crossing something else, work out the actual total distance traveled first, in plain terms, before reaching for any shortcut — that's what prevents a wrong setup when the numbers or scenario change slightly.",
    lookFor: [
      "correctly identifies total distance as train length plus platform length",
      "shows the full distance/time/speed calculation, not just a final number",
      "explains the reusable reasoning (total distance traveled), not a memorized formula",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "fundamentals" },
  },
  {
    id: "campus-placement-aptitude-reasoning-002",
    role: "campus-placement",
    topic: "aptitude-reasoning",
    level: "fresher",
    question: "A sum of money doubles itself in 8 years at a certain rate of simple interest. In how many years will it triple, and what reasoning gets there without a lookup table?",
    answer:
      "Simple interest adds the same fixed amount to the principal every year, so if the sum doubles in 8 years, the interest earned in those 8 years equals exactly one full principal's worth — meaning the interest earned per year is one-eighth of the principal. Tripling means the total interest earned needs to equal two full principals' worth (going from 1x to 3x the original), and at one-eighth of the principal per year, that takes 2 divided by one-eighth, which is 16 years. The method underneath this: break simple interest problems into 'how much interest accumulates per year relative to the principal,' then ask how many years of that rate are needed to reach the target multiple — this works for any multiple, not just doubling or tripling, without needing a memorized table of cases.",
    lookFor: [
      "correctly derives the per-year interest rate from the doubling information",
      "correctly calculates 16 years with the reasoning shown explicitly",
      "explains the generalizable method, not just this one case",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "fundamentals" },
  },
  {
    id: "campus-placement-aptitude-reasoning-003",
    role: "campus-placement",
    topic: "aptitude-reasoning",
    level: "fresher",
    question: "Five people sit in a row. A is to the immediate left of B, C is at one end, and D is between A and E. Given this, can you determine the full seating order, and what's the systematic way to work through it rather than guessing?",
    answer:
      "The systematic method is placing the most constrained piece of information first, then checking what else it forces: \"D is between A and E\" means the order must contain A-D-E or E-D-A as a connected block of three, and \"A is to the immediate left of B\" means wherever A sits, B sits directly after it — combining these, A can't be the rightmost of the three in the A-D-E block without contradicting the A-before-B rule, which narrows the block to A-D-E specifically, with B needing to come right after A, so the block becomes A, then B would need to be right after A, but D is also right after A per the other clue — checking this carefully shows B must actually follow the A-D-E group as a whole, giving C-A-D-E-B or A-D-E-B-C depending on where the end constraint places C. Working through logic puzzles like this systematically means writing down every constraint as a short rule first, then combining the most restrictive ones before guessing at a full arrangement, rather than trying arrangements randomly until one happens to fit.",
    lookFor: [
      "correctly treats the three-person block (A-D-E) as the most constraining clue first",
      "shows the systematic constraint-combination process, not a guessed final answer",
      "explains the general method: write constraints as rules, combine the most restrictive first",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "fundamentals" },
  },
  {
    id: "campus-placement-aptitude-reasoning-004",
    role: "campus-placement",
    topic: "aptitude-reasoning",
    level: "mid",
    question: "Pipe A can fill a tank in 6 hours, and Pipe B can fill the same tank in 9 hours. If both pipes are opened together, how long will they take to fill the tank, and what's the reasoning behind combining their rates rather than their times?",
    answer:
      "The key reasoning: rates (how much of the tank gets filled per hour) add together directly when two things work simultaneously, but times don't — you can't average 6 and 9 hours and call it the combined time, since that ignores how much actual work each pipe does per hour. Pipe A fills 1/6 of the tank per hour, Pipe B fills 1/9 per hour, so together they fill 1/6 + 1/9 per hour, which with a common denominator of 18 is 3/18 + 2/18 = 5/18 of the tank per hour. If they fill 5/18 of the tank every hour, filling the whole tank (1, or 18/18) takes 18/5 hours, which is 3.6 hours. The reusable principle for any 'working together' problem: convert each party's contribution into a rate (work done per unit time), add the rates, then invert the combined rate to get the combined time — never average the individual times directly.",
    lookFor: [
      "correctly explains why rates add but times don't",
      "shows the full rate-addition and inversion calculation",
      "states the reusable principle clearly, not just this specific answer",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "intermediate" },
  },
  {
    id: "campus-placement-aptitude-reasoning-005",
    role: "campus-placement",
    topic: "aptitude-reasoning",
    level: "mid",
    question: "A shopkeeper marks up an item's price by 40% above cost, then offers a 20% discount on the marked price. What's the net percentage gain or loss, and why can't the 40% and 20% simply be subtracted?",
    answer:
      "They can't simply be subtracted because the discount is applied to the marked-up price, not to the original cost — the two percentages are operating on different base amounts, so straightforward subtraction (40 minus 20 equals 20) gives a wrong answer that happens to look plausible. The correct method: assume a cost of 100 for easy arithmetic. Marking up by 40% makes the marked price 140. A 20% discount on 140 is 28, bringing the selling price to 140 minus 28, which is 112. Since the original cost was 100 and the final selling price is 112, the net gain is 12%, not 20%. The reusable lesson: whenever a percentage change is applied on top of another percentage change, track the actual running value through each step with a concrete assumed base (100 is convenient), rather than trying to combine the percentages arithmetically in your head, which reliably produces the wrong answer for anything beyond a single step.",
    lookFor: [
      "correctly explains why the two percentages can't be directly subtracted",
      "shows the full base-100 calculation reaching 12%",
      "states the reusable method (track running value through each step) clearly",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "intermediate" },
  },
  {
    id: "campus-placement-aptitude-reasoning-006",
    role: "campus-placement",
    topic: "aptitude-reasoning",
    level: "mid",
    question: "In a class, the ratio of boys to girls is 3:2. If there are 10 more boys than girls, how many students are in the class total, and what's the systematic approach to ratio problems like this?",
    answer:
      "The systematic approach: represent the ratio using a single unknown multiplier — if boys to girls is 3:2, let boys be 3x and girls be 2x for some number x, rather than trying to reason about the actual counts directly before establishing this relationship. The problem states boys exceed girls by 10, so 3x minus 2x equals 10, which simplifies directly to x equals 10. Substituting back, boys are 3 times 10, which is 30, and girls are 2 times 10, which is 20, for a total of 50 students. This multiplier method generalizes to any ratio problem: convert the ratio into an unknown multiple of each part, translate whatever additional condition is given into an equation using that same multiplier, solve for the multiplier, then substitute back to get real counts — it turns an abstract ratio into concrete numbers systematically rather than guessing values that happen to be in the right proportion.",
    lookFor: [
      "correctly sets up the ratio using a single unknown multiplier",
      "shows the full equation setup and solution reaching 50",
      "explains the generalizable multiplier method for ratio problems",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "intermediate" },
  },
  {
    id: "campus-placement-aptitude-reasoning-007",
    role: "campus-placement",
    topic: "aptitude-reasoning",
    level: "senior",
    question: "A boat travels 30 km downstream in 2 hours and the same 30 km upstream in 5 hours. What's the boat's speed in still water and the speed of the current, and how do you set up two equations to solve for both unknowns?",
    answer:
      "The method: let the boat's speed in still water be b and the current's speed be c. Going downstream, the current helps the boat, so the effective speed is b plus c; going upstream, the current works against it, so the effective speed is b minus c. From the downstream trip, distance over time gives b + c = 30/2 = 15. From the upstream trip, b − c = 30/5 = 6. These are now two linear equations in two unknowns, solvable by adding them directly: (b + c) + (b − c) = 15 + 6, which simplifies to 2b = 21, so b = 10.5 km/h. Substituting back, c = 15 − 10.5 = 4.5 km/h. The reusable insight for any upstream/downstream (or similarly, wind-assisted/against problems): the two directions give two independent equations in the same two unknowns, and adding or subtracting those equations directly eliminates one unknown at a time — a general technique for any pair of linear equations, not specific to boats or currents.",
    lookFor: [
      "correctly sets up both equations with the downstream-adds, upstream-subtracts logic",
      "shows the full elimination method solving for both unknowns",
      "generalizes the technique beyond this specific boat-and-current scenario",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "advanced" },
  },
  {
    id: "campus-placement-aptitude-reasoning-008",
    role: "campus-placement",
    topic: "aptitude-reasoning",
    level: "senior",
    question: "A certain amount of work can be done by 12 men in 15 days. How many days would 20 men take to do three times that amount of work, assuming everyone works at the same consistent rate?",
    answer:
      "The method starts from total work, measured in a consistent unit like man-days: 12 men working for 15 days means the original job takes 12 times 15, which is 180 man-days of total work. Tripling the amount of work means the new job requires 3 times 180, which is 540 man-days of total work. With 20 men working on 540 man-days of work, the number of days needed is 540 divided by 20, which is 27 days. The reusable principle for any work-and-people problem: convert the scenario into total man-days (or man-hours) first, since that quantity stays constant regardless of how many workers or how much time is involved, then divide by whatever new number of workers is specified to find the new time — this handles any combination of changing worker count and changing work amount without needing a separate formula for each variation.",
    lookFor: [
      "correctly converts to total man-days as the consistent unit",
      "correctly scales the work amount and recalculates days",
      "states the man-days principle as reusable across any similar variation",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "advanced" },
  },

  // ───────────────────────── cs-basics (10: 4 easy, 4 medium, 2 hard) ─────────────────────────
  {
    id: "campus-placement-cs-basics-001",
    role: "campus-placement",
    topic: "cs-basics",
    level: "fresher",
    question: "What's the difference between a process and a thread, and why do threads within the same process share memory while separate processes don't?",
    answer:
      "A process is an independent, isolated unit of execution with its own dedicated memory space — the operating system gives each process a separate address space specifically to isolate it from other processes, so one process can't accidentally (or maliciously) read or corrupt another's memory. A thread is a smaller unit of execution that exists within a process, and multiple threads belonging to the same process share that process's memory space by design, since they're meant to cooperate on the same task — this is exactly why threads can communicate by directly reading and writing shared variables, something separate processes can't do without an explicit inter-process communication mechanism. The practical trade-off: threads are lighter-weight to create and communicate between because of this shared memory, but that same sharing means a bug in one thread (corrupting shared data) can affect every other thread in the same process, while a crashing process is isolated and doesn't directly bring down other processes.",
    lookFor: [
      "correctly explains process isolation versus thread memory sharing",
      "explains why isolation exists for processes (safety) and sharing exists for threads (cooperation)",
      "mentions the real trade-off (lightweight communication versus shared-bug risk)",
    ],
    lesson: { academy: "education", technology: "os", section: "fundamentals" },
  },
  {
    id: "campus-placement-cs-basics-002",
    role: "campus-placement",
    topic: "cs-basics",
    level: "fresher",
    question: "What does normalization in a database mean at a basic level, and why would an un-normalized table storing a customer's full address on every one of their orders cause a problem?",
    answer:
      "Normalization is organizing a database's tables to reduce repeated data by splitting information into related tables rather than storing everything flat in one place. Storing a customer's full address on every single order row they place means that same address is duplicated across every order — if the customer moves, every single order row needs updating to reflect the new address, and missing even one leaves two rows disagreeing about where the same customer lives, a real inconsistency with nothing in the un-normalized design preventing it. The normalized fix moves the address into a separate customers table, referenced from the orders table by a customer id — the address then exists in exactly one place, so an update only ever needs to happen once, and that specific class of inconsistency becomes structurally impossible rather than just something to be careful about.",
    lookFor: [
      "correctly explains normalization as reducing repeated data via table splitting",
      "gives the concrete update-inconsistency problem repeated data causes",
      "explains how splitting into a separate table structurally fixes it",
    ],
    lesson: { academy: "education", technology: "dbms", section: "fundamentals" },
  },
  {
    id: "campus-placement-cs-basics-003",
    role: "campus-placement",
    topic: "cs-basics",
    level: "fresher",
    question: "What's the difference between TCP and UDP, and why would an application like a live video call prefer UDP despite it being less reliable than TCP?",
    answer:
      "TCP guarantees reliable, ordered delivery — it retransmits lost packets and ensures data arrives in the order it was sent, at the cost of extra overhead (acknowledgments, retransmission logic) and potential delay while waiting for a lost packet to be resent. UDP sends packets without any of these guarantees — no retransmission, no ordering guarantee — but with much lower overhead and no waiting for confirmation before continuing. A live video call prefers UDP specifically because a dropped or late frame is far less damaging to the experience than a frame that arrives late waiting to be retransmitted and reordered — a brief visual glitch from a dropped packet is barely noticeable and the call moves on, whereas TCP's insistence on perfect, ordered delivery would mean the whole stream pausing to wait for one lost packet, which is a worse experience for something time-sensitive than simply skipping that one frame and continuing.",
    lookFor: [
      "correctly explains TCP's reliability/ordering guarantees versus UDP's lack of them",
      "correctly explains why video calls specifically tolerate loss better than delay",
      "frames this as a real trade-off suited to the use case, not UDP being simply worse",
    ],
    lesson: { academy: "education", technology: "cn", section: "fundamentals" },
  },
  {
    id: "campus-placement-cs-basics-004",
    role: "campus-placement",
    topic: "cs-basics",
    level: "fresher",
    question: "What does encapsulation mean in object-oriented programming, and how does it concretely protect against bugs that a design without it would be vulnerable to?",
    answer:
      "Encapsulation means bundling an object's data together with the methods that operate on it, and restricting direct outside access to that data — typically making fields private and only allowing them to be read or changed through defined methods, rather than letting any other part of the program reach in and modify the data directly. Without encapsulation, any code anywhere in a program could set an object's field to an invalid value with nothing stopping it — a bank account's balance field set directly to a negative number by a typo somewhere unrelated, with no validation ever running, since the direct field access bypasses whatever checks the object's own methods would have enforced. With encapsulation, that same field can only be changed through a method like `withdraw()` or `deposit()` that can validate the change first — rejecting a withdrawal that would make the balance negative, for instance — concentrating the validation logic in one place instead of hoping every piece of code that touches the field remembers to check correctly every time.",
    lookFor: [
      "correctly explains encapsulation as bundling data with controlled access methods",
      "gives a concrete example of a bug direct field access would allow",
      "explains how controlled access via methods concentrates validation in one place",
    ],
    lesson: { academy: "education", technology: "java", section: "fundamentals" },
  },
  {
    id: "campus-placement-cs-basics-005",
    role: "campus-placement",
    topic: "cs-basics",
    level: "mid",
    question: "What's a deadlock in an operating system context, and what four conditions all have to hold simultaneously for one to occur?",
    answer:
      "A deadlock is a state where two or more processes are each waiting for a resource the other holds, and neither can proceed, with no external intervention able to break the cycle on its own. The four necessary conditions, all of which must hold together: mutual exclusion (a resource can only be held by one process at a time), hold and wait (a process holding one resource can request another while still holding the first), no preemption (a resource can't be forcibly taken away from a process holding it), and circular wait (a cycle of processes exists where each is waiting on the next). Breaking any single one of these four conditions prevents deadlock entirely — for instance, allowing preemption (forcibly reclaiming a resource from a process that's been waiting too long) breaks the no-preemption condition, which is why some deadlock-prevention strategies specifically target just one of these four conditions rather than trying to eliminate deadlock through some other, unrelated mechanism.",
    lookFor: [
      "correctly defines deadlock as a mutual, unbreakable wait cycle",
      "correctly names all four necessary conditions",
      "explains that breaking any one condition prevents deadlock",
    ],
    lesson: { academy: "education", technology: "os", section: "intermediate" },
  },
  {
    id: "campus-placement-cs-basics-006",
    role: "campus-placement",
    topic: "cs-basics",
    level: "mid",
    question: "What's the difference between a database's primary key and a candidate key, and can a table have more than one candidate key?",
    answer:
      "A candidate key is any column (or combination of columns) that could uniquely identify a row on its own — a table might have several columns, each individually capable of uniquely identifying a row, and each of those qualifies as a candidate key. A primary key is the one candidate key specifically chosen to be the table's main, official identifier — every candidate key is a potential primary key, but only one is actually designated as such for a given table. A concrete example: an employees table might have both an employee id and a national id number, each independently unique per employee — both qualify as candidate keys, but typically only the employee id gets designated as the primary key, while the national id remains a candidate key (sometimes additionally enforced as a unique key constraint) without being the table's chosen main identifier. So yes, a table can and often does have multiple candidate keys, with exactly one selected as the primary key.",
    lookFor: [
      "correctly distinguishes candidate keys (any uniquely-identifying column) from the primary key (the chosen one)",
      "gives a correct, concrete example with two real candidate keys",
      "correctly confirms multiple candidate keys can coexist on one table",
    ],
    lesson: { academy: "education", technology: "dbms", section: "intermediate" },
  },
  {
    id: "campus-placement-cs-basics-007",
    role: "campus-placement",
    topic: "cs-basics",
    level: "mid",
    question: "What happens, step by step, when you type a URL into a browser and press enter, at least at a level a placement interview would expect?",
    answer:
      "At a reasonable level of detail: the browser first needs to resolve the domain name to an IP address via DNS, checking local cache before querying DNS servers if needed. Once it has an IP address, the browser establishes a TCP connection to the server at that address, typically wrapped in a TLS handshake first if the connection is HTTPS, to negotiate encryption before any real data is exchanged. The browser then sends an HTTP request for the specific resource, the server processes that request (which might involve querying a database, running application logic) and sends back an HTTP response containing the page's HTML. The browser parses that HTML, discovers additional resources it references (CSS, JavaScript, images), fetches those with additional requests, and renders the final page, executing any JavaScript along the way that might further modify what's displayed. A placement interview typically wants to hear this general sequence with the key named steps (DNS, TCP/TLS, HTTP request/response, rendering), not necessarily protocol-level depth on each one.",
    lookFor: [
      "correctly sequences DNS resolution, connection establishment, request/response, and rendering",
      "mentions TLS for HTTPS specifically, not just a generic connection step",
      "covers the expected breadth without needing excessive protocol-level depth",
    ],
    lesson: { academy: "education", technology: "cn", section: "intermediate" },
  },
  {
    id: "campus-placement-cs-basics-008",
    role: "campus-placement",
    topic: "cs-basics",
    level: "mid",
    question: "What's the difference between method overloading and method overriding in object-oriented programming, and at what point — compile time or runtime — does each get resolved?",
    answer:
      "Overloading is defining multiple methods with the same name in the same class, distinguished by different parameter lists (different number or types of parameters) — which specific overloaded version gets called is determined at compile time, based on the arguments provided at the call site, since the compiler can see exactly which signature matches. Overriding is a subclass providing its own implementation of a method already defined in its parent class, with the exact same signature — which version runs (the parent's or the subclass's) is determined at runtime, based on the real object's type, not the type of the reference variable pointing to it, which is what makes polymorphism work: code written against a parent-type reference can still correctly call the subclass's overridden behavior when the object genuinely is a subclass instance. This compile-time versus runtime distinction is the core conceptual difference worth being able to state clearly, beyond just defining each term separately.",
    lookFor: [
      "correctly distinguishes overloading (same name, different parameters) from overriding (same signature, subclass redefinition)",
      "correctly identifies compile-time resolution for overloading and runtime for overriding",
      "connects runtime resolution to how polymorphism actually works",
    ],
    lesson: { academy: "education", technology: "java", section: "intermediate" },
  },
  {
    id: "campus-placement-cs-basics-009",
    role: "campus-placement",
    topic: "cs-basics",
    level: "senior",
    question: "What's the difference between a database's 2-phase locking protocol and timestamp-based concurrency control, and what kind of workload does each tend to suit better?",
    answer:
      "Two-phase locking has transactions acquire locks on data before using it (a growing phase where locks are only acquired, never released) and then release them (a shrinking phase where locks are only released, never acquired), which prevents conflicting concurrent access by making transactions wait for locks rather than proceeding — this suits workloads with a meaningful amount of write contention well, since conflicts are prevented upfront by blocking, at the cost of transactions sometimes waiting and a real risk of deadlock needing separate handling. Timestamp-based concurrency control instead assigns each transaction a timestamp and uses that ordering to detect conflicts after the fact, aborting and restarting a transaction that violates the timestamp ordering rather than making it wait — this suits workloads with comparatively low real contention well, since transactions proceed optimistically without blocking, and the cost of an occasional abort-and-retry is cheaper than overhead on every transaction when conflicts are genuinely rare. The right choice depends on how much real write contention the workload genuinely has, not one approach being universally better than the other.",
    lookFor: [
      "correctly explains 2-phase locking's growing/shrinking phase mechanism and deadlock risk",
      "correctly explains timestamp ordering's optimistic, abort-and-retry mechanism",
      "correctly matches each to the contention level it suits, not declaring one universally better",
    ],
    lesson: { academy: "education", technology: "dbms", section: "advanced" },
  },
  {
    id: "campus-placement-cs-basics-010",
    role: "campus-placement",
    topic: "cs-basics",
    level: "senior",
    question: "What's virtual memory, and how does it let a system run programs whose combined memory needs exceed the amount of physical RAM genuinely installed?",
    answer:
      "Virtual memory gives every process its own apparent, large address space that doesn't need to correspond directly to physical RAM — the operating system maps pieces of this virtual address space (pages) to physical RAM as needed, and pages that aren't currently needed can be moved out to disk (swapped out) to free up physical RAM for pages that are actively being used right now. This is what lets a system run several programs whose combined apparent memory needs exceed physical RAM — not every page of every process needs to be in physical RAM simultaneously, only the pages genuinely being actively used at any given moment, with the operating system transparently swapping pages in and out of physical RAM as different processes need different pages. The real cost is a page fault when a needed page isn't currently in physical RAM, requiring a comparatively slow disk read to bring it back in — which is why excessive swapping (thrashing, when physical RAM is so oversubscribed that the system spends most of its time swapping pages in and out rather than doing real work) is a serious performance problem, not something virtual memory makes entirely free.",
    lookFor: [
      "correctly explains the virtual-to-physical page mapping mechanism",
      "correctly explains why this lets combined memory needs exceed physical RAM",
      "names the real cost (page faults, thrashing) rather than treating virtual memory as free",
    ],
    lesson: { academy: "education", technology: "os", section: "advanced" },
  },

  // ───────────────────────── dsa (8: 3 easy, 3 medium, 2 hard) ─────────────────────────
  {
    id: "campus-placement-dsa-001",
    role: "campus-placement",
    topic: "dsa",
    level: "fresher",
    question: "What's the time complexity difference between searching an unsorted array and a sorted array, and why does sorting first only pay off if the array is searched many times?",
    answer:
      "Searching an unsorted array for a specific value requires checking elements one by one in the worst case, since there's no structure to rule out large portions of the array early — this is O(n), where n is the array's size. A sorted array allows binary search, which repeatedly halves the remaining search space by comparing against the middle element, giving O(log n) — meaningfully faster for a large array, since log n grows far more slowly than n as the array gets bigger. The catch: sorting the array in the first place costs roughly O(n log n) for a comparison-based sort, which is itself more expensive than a single O(n) linear search — so sorting purely to perform one single search is a net loss, not a win. Sorting only pays off once the array will be searched many times, since the one-time sorting cost gets amortized across all those future faster searches, eventually making up for the upfront cost.",
    lookFor: [
      "correctly states O(n) for unsorted linear search and O(log n) for sorted binary search",
      "correctly explains the O(n log n) sorting cost as the real trade-off",
      "explains the amortization reasoning for when sorting first actually pays off",
    ],
    lesson: { academy: "education", technology: "dsa", section: "fundamentals" },
  },
  {
    id: "campus-placement-dsa-002",
    role: "campus-placement",
    topic: "dsa",
    level: "fresher",
    question: "What's the difference between a stack and a queue, and can you name one real use case where using the wrong one would cause a genuine bug, not just a style issue?",
    answer:
      "A stack is last-in, first-out — the most recently added element is the first one removed, like a physical stack of plates where you take from the top. A queue is first-in, first-out — the first element added is the first one removed, like a line of people waiting their turn. A real example where picking the wrong one breaks correctness: a browser's back-button history should be a stack, since pressing back should return to the most recently visited page, not the oldest one in the history — implementing it as a queue would mean pressing back takes you to the very first page you ever visited in that session, which is clearly not the intended behavior and would be a genuine, user-visible bug, not just a stylistic preference between two equally valid choices.",
    lookFor: [
      "correctly explains LIFO (stack) versus FIFO (queue) behavior",
      "gives a correct, concrete real-world use case",
      "correctly explains why using the wrong structure there would be a genuine bug, not a style choice",
    ],
    lesson: { academy: "education", technology: "dsa", section: "fundamentals" },
  },
  {
    id: "campus-placement-dsa-003",
    role: "campus-placement",
    topic: "dsa",
    level: "fresher",
    question: "What does Big-O notation describe, and why do two algorithms with the same Big-O can still have very different real-world running times?",
    answer:
      "Big-O describes how an algorithm's resource use (usually time, sometimes memory) grows as the input size grows toward infinity — it captures the growth trend, specifically ignoring constant factors and lower-order terms, which is exactly why two algorithms can share the same Big-O classification while behaving quite differently in practice. An algorithm that does 5n operations and another that does 500n operations are both O(n), since Big-O deliberately discards the constant multiplier — but for any realistic input size, the second algorithm genuinely runs about 100 times slower in wall-clock time, a difference Big-O notation by design doesn't capture at all. This is why Big-O is the right tool for reasoning about how an algorithm scales as input grows large, but the wrong tool for predicting exact real-world speed at a specific, often modest input size — for that, real benchmarking on representative data matters more than comparing asymptotic notation alone.",
    lookFor: [
      "correctly explains Big-O as describing growth trend, ignoring constants",
      "gives a correct concrete example of same-Big-O algorithms differing in constant factor",
      "correctly explains Big-O's real limitation (doesn't predict exact real-world speed)",
    ],
    lesson: { academy: "education", technology: "dsa", section: "fundamentals" },
  },
  {
    id: "campus-placement-dsa-004",
    role: "campus-placement",
    topic: "dsa",
    level: "mid",
    question: "Given an array, how would you find whether it contains a pair of numbers that sum to a specific target, and why is a hash set a better approach than checking every pair directly?",
    answer:
      "Checking every pair directly means a nested loop comparing each element against every other element, which is O(n²) — for each of the n elements, checking against the remaining elements. A better approach uses a hash set: iterate through the array once, and for each element, check whether (target minus this element) already exists in the hash set built from elements seen so far — if it does, that pair sums to the target; if not, add the current element to the hash set and continue. This works in a single pass because a hash set offers roughly O(1) average-case lookup and insertion, turning the overall approach into O(n) time, a meaningful improvement over the nested-loop approach, at the cost of O(n) extra space for the hash set itself — a classic, worthwhile trade of memory for speed that comes up constantly in problems with this general shape.",
    lookFor: [
      "correctly identifies the naive O(n²) nested-loop approach",
      "correctly explains the hash-set single-pass approach and why it achieves O(n)",
      "names the space-for-speed trade-off explicitly",
    ],
    lesson: { academy: "education", technology: "dsa", section: "intermediate" },
  },
  {
    id: "campus-placement-dsa-005",
    role: "campus-placement",
    topic: "dsa",
    level: "mid",
    question: "What's the difference between depth-first search and breadth-first search on a graph, and which one would you use to find the shortest path in an unweighted graph?",
    answer:
      "Depth-first search commits to one path and keeps going deeper along it until it has to backtrack, using a stack (explicitly or via recursion) to remember where to return to — it's well suited for exploring all reachable nodes or detecting cycles, but it doesn't naturally find the shortest path, since it can wander down a long path before trying a shorter one. Breadth-first search explores level by level, visiting all nodes at the current distance before moving further out, using a queue to track the next nodes to visit — this level-by-level exploration means the first time BFS reaches a target node is guaranteed to be via the shortest path in terms of number of edges, specifically because it never explores a node at distance k+1 before every node at distance k has already been visited. For finding the shortest path in an unweighted graph, BFS is the correct choice precisely because of this level-order guarantee, which DFS has no equivalent property for.",
    lookFor: [
      "correctly explains DFS's stack-based, depth-first exploration",
      "correctly explains BFS's queue-based, level-by-level exploration",
      "correctly explains why BFS's level-order guarantee specifically gives the shortest path",
    ],
    lesson: { academy: "education", technology: "dsa", section: "intermediate" },
  },
  {
    id: "campus-placement-dsa-006",
    role: "campus-placement",
    topic: "dsa",
    level: "mid",
    question: "What makes a problem a good candidate for dynamic programming, and how would you recognize that a brute-force recursive solution is wasting work that DP would avoid?",
    answer:
      "A problem is a good dynamic programming candidate when it has overlapping subproblems (the same smaller subproblem gets solved repeatedly across different branches of the recursion) and optimal substructure (the overall best solution can be built directly from the best solutions to its subproblems). The telltale sign that a brute-force recursive solution is wasting work: drawing out the recursion tree and noticing the exact same function call, with the exact same arguments, appears many times across different branches — a classic example is naive recursive Fibonacci, where computing fib(5) recomputes fib(3) multiple times through different recursive paths, work that's identical and entirely avoidable. Memoization (caching each subproblem's result the first time it's computed, and returning the cached value on every later request for that same subproblem) or a bottom-up tabulated approach both eliminate this repeated work, typically turning an exponential-time brute-force solution into a polynomial-time one by ensuring each distinct subproblem is only genuinely solved once.",
    lookFor: [
      "correctly names both required properties: overlapping subproblems and optimal substructure",
      "correctly explains how to spot repeated identical subproblem calls (e.g. via the recursion tree)",
      "correctly explains memoization/tabulation as the fix and its complexity improvement",
    ],
    lesson: { academy: "education", technology: "dsa", section: "intermediate" },
  },
  {
    id: "campus-placement-dsa-007",
    role: "campus-placement",
    topic: "dsa",
    level: "senior",
    question: "How would you find the kth largest element in an unsorted array without fully sorting it, and why does a well-chosen approach beat full sorting in complexity?",
    answer:
      "Fully sorting the array to then pick the kth largest costs O(n log n), which does more work than necessary when only one specific element's position is actually needed, not a fully ordered array. A min-heap of size k is one efficient approach: iterate through the array, maintaining a min-heap containing only the k largest elements seen so far — for each new element, if it's larger than the heap's minimum (the smallest of the current top-k), replace that minimum with the new element and re-heapify; once the full array has been processed, the heap's minimum is exactly the kth largest element overall. This runs in O(n log k) time, which is meaningfully better than O(n log n) whenever k is small relative to n, since the heap operations only ever involve k elements, not the full array. An alternative, the Quickselect algorithm (a partition-based approach related to quicksort), achieves average-case O(n) by recursively partitioning around a pivot and only continuing into the partition that's known to contain the target rank, discarding the other partition's internal order entirely since it was never needed.",
    lookFor: [
      "correctly explains why full sorting does more work than necessary",
      "correctly explains the min-heap-of-size-k approach and its O(n log k) complexity",
      "mentions Quickselect as a faster average-case alternative, with a correct explanation of why",
    ],
    lesson: { academy: "education", technology: "dsa", section: "advanced" },
  },
  {
    id: "campus-placement-dsa-008",
    role: "campus-placement",
    topic: "dsa",
    level: "senior",
    question: "What's the difference between a balanced binary search tree and an unbalanced one in terms of real worst-case behavior, and what concrete input causes a naive BST to degrade to that worst case?",
    answer:
      "A balanced binary search tree (like an AVL tree or a red-black tree) maintains a height proportional to log n through rotations performed during insertion and deletion, guaranteeing O(log n) search, insert, and delete regardless of the order elements were inserted in. An unbalanced, naive BST has no such guarantee — its real-world shape depends entirely on insertion order, and a genuinely bad case (inserting already-sorted data, for instance — 1, 2, 3, 4, 5 in order) produces a tree that's really just a straight line, each node having only one child, with height equal to n rather than log n. In that degraded shape, every operation becomes O(n), identical to a plain linked list's worst case, completely losing the logarithmic advantage a BST is supposed to provide. This is exactly why self-balancing trees exist and why production systems needing guaranteed BST performance don't rely on a naive, unbalanced implementation whose worst case depends on data arriving in an unlucky order.",
    lookFor: [
      "correctly explains balanced trees' height guarantee via rotations",
      "correctly identifies sorted-order insertion as the concrete input causing worst-case degradation",
      "correctly explains the degraded O(n) behavior as equivalent to a linked list",
    ],
    lesson: { academy: "education", technology: "dsa", section: "advanced" },
  },

  // ───────────────────────── projects-internships (6: 2 easy, 2 medium, 2 hard) ─────────────────────────
  {
    id: "campus-placement-projects-internships-001",
    role: "campus-placement",
    topic: "projects-internships",
    level: "fresher",
    question: "\"Walk me through your resume project.\" Why do interviewers specifically pick a candidate's weakest-sounding project sometimes, and how should a candidate prepare for any project being probed deeply?",
    answer:
      "Interviewers sometimes deliberately probe whichever project sounds the least polished on paper specifically to see whether the candidate genuinely understands what they built, rather than only being able to speak confidently about the most rehearsed, best-prepared project on their resume — a candidate who can only discuss one project in real depth, while every other listed project falls apart under even light questioning, reveals something concerning about how involved they actually were in the others. The real preparation isn't picking one project to rehearse thoroughly; it's genuinely understanding every project listed well enough to explain what it does, why specific technical choices were made, and what the candidate's own specific contribution was, for every single one, not just the headline project. A practical test: for each listed project, can the candidate explain one specific hard decision and why it was made that way rather than some other way — if the answer is no for a project, it probably shouldn't be on the resume as confidently presented as it currently is.",
    lookFor: [
      "correctly explains why interviewers probe the weakest-sounding project specifically",
      "proposes genuinely understanding every listed project, not just the strongest one",
      "gives a concrete self-test (one hard decision per project) for real preparation",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "fundamentals" },
  },
  {
    id: "campus-placement-projects-internships-002",
    role: "campus-placement",
    topic: "projects-internships",
    level: "fresher",
    question: "\"What was the most challenging part of this project?\" What makes a weak answer to this question, and how should a candidate pick a genuinely good example to discuss?",
    answer:
      "A weak answer names something vague (\"it was all pretty challenging\") or something that isn't actually technically interesting (\"I had trouble finding time to work on it\"), neither of which gives the interviewer anything concrete to evaluate or follow up on. A genuinely good example names a specific technical obstacle — a bug that took real investigation to trace, a design decision that had real trade-offs and required weighing them deliberately, a performance problem that needed a non-obvious fix — described specifically enough that the interviewer can ask a real follow-up question about it and get a substantive answer back. The practical preparation: for the main project being discussed, identify in advance the one moment that was genuinely the hardest technical problem to solve, and be ready to explain not just what the problem was, but what approaches were tried and why the final one was chosen over the alternatives — that level of specificity is what separates a memorable answer from a generic one.",
    lookFor: [
      "correctly identifies vague or non-technical answers as the weak pattern",
      "proposes a genuinely specific technical obstacle as the strong alternative",
      "proposes concrete advance preparation, including alternatives considered and why they were rejected",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "fundamentals" },
  },
  {
    id: "campus-placement-projects-internships-003",
    role: "campus-placement",
    topic: "projects-internships",
    level: "mid",
    question: "\"How would you scale this project to handle a much larger number of users?\" Why does this question matter even for a small academic or personal project that never genuinely needed to scale?",
    answer:
      "This question isn't really asking whether the project ever needed to scale — it's testing whether the candidate understands the real bottlenecks in their own design well enough to reason about what would break first under load, which is a genuinely useful signal about technical depth regardless of the project's real-world scale. A strong answer names the project's specific likely bottleneck honestly (a single database instance, a lack of caching, a synchronous process that would need to become asynchronous under real concurrent load) and reasons through a concrete first step to address it, rather than offering vague buzzwords like \"I'd add more servers\" with no explanation of what that would actually fix or why. The honest answer sometimes includes acknowledging a design choice that wouldn't scale well and wasn't meant to for a project at this size — that kind of honest self-assessment, paired with a reasonable idea of what the next step would be, demonstrates real understanding more convincingly than an overconfident claim that the current design would already handle massive scale with no changes needed.",
    lookFor: [
      "correctly explains this question tests bottleneck reasoning, not real scaling history",
      "proposes naming a specific, honest bottleneck rather than vague buzzwords",
      "accepts honest acknowledgment of scale limitations as a legitimate, strong answer component",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "intermediate" },
  },
  {
    id: "campus-placement-projects-internships-004",
    role: "campus-placement",
    topic: "projects-internships",
    level: "mid",
    question: "A candidate's internship involved mostly small, well-defined tasks assigned by a mentor, with little independent decision-making. How should they talk about this internship honestly without making it sound more independent than it was?",
    answer:
      "Exaggerating the internship's scope of independence risks falling apart under a specific follow-up question about a decision that was actually made by someone else, which is a worse outcome than honestly describing a smaller but real scope of contribution. The better framing focuses on what was genuinely learned and executed well within the scope genuinely given, rather than inflating the scope itself — describing specifically how a well-defined task was approached, what was learned about the broader system or process while completing it, and any moments, even small ones, where the candidate did exercise real judgment within the boundaries they were given (noticing an edge case the task description didn't mention, for instance, or suggesting a small improvement). A sample shape: \"My tasks were well-scoped by my mentor, but within that I made sure to understand how my piece fit into the bigger system, and I caught [a specific detail] that wasn't explicitly called out in the task, which I flagged and fixed.\" This stays honest about the real scope while still surfacing genuine initiative within it.",
    lookFor: [
      "correctly explains why exaggerating independence risks falling apart under follow-up",
      "proposes focusing on genuine learning and small real moments of judgment instead",
      "gives a workable honest sample framing",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "intermediate" },
  },
  {
    id: "campus-placement-projects-internships-005",
    role: "campus-placement",
    topic: "projects-internships",
    level: "senior",
    question: "\"What would you do differently if you built this project again?\" Why is a candidate who says \"nothing, it's perfect\" giving a worse answer than one who names a real flaw?",
    answer:
      "Claiming the project is already perfect reads as either a lack of real critical reflection or genuine overconfidence about one's own past work, neither of which is the impression a candidate wants to leave — every real project built under real time and knowledge constraints has something that would be done differently with more time, more experience, or hindsight about a design decision that didn't age well, and claiming otherwise is read as a weakness in self-reflection, not a strength. A strong answer names a specific, genuine thing that would be approached differently — a design decision that created more complexity than it was worth, a testing approach that was skipped and later caused a real problem, a technology choice made for reasons that no longer seem as compelling in hindsight — and explains concretely why, demonstrating real growth in understanding since the project was built. This question is fundamentally about reflective growth, and \"nothing\" is the one answer that structurally can't demonstrate any growth has happened at all.",
    lookFor: [
      "correctly explains why claiming perfection reads poorly (overconfidence or lack of reflection)",
      "proposes naming a specific, genuine design or process flaw with real reasoning",
      "frames this question as fundamentally testing reflective growth",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "advanced" },
  },
  {
    id: "campus-placement-projects-internships-006",
    role: "campus-placement",
    topic: "projects-internships",
    level: "senior",
    question: "A candidate worked on a group project where one teammate did significantly less work than the others. How should they discuss this honestly in an interview without it sounding like complaining about a teammate?",
    answer:
      "The framing trap here mirrors the general conflict-story trap: focusing the story on the underperforming teammate's shortcomings reads as blame-shifting rather than answering what's really being asked, which is almost always about the candidate's own response to the situation, not an evaluation of the absent teammate. A stronger framing centers on what the candidate specifically did in response to the uneven workload — did they step up to cover a gap, have a direct conversation with the teammate about the imbalance, flag it appropriately to whoever was overseeing the project — rather than centering the story on cataloguing what the teammate failed to do. A sample shape: \"Workload ended up uneven partway through, so I had a direct conversation with my teammate about redistributing tasks, and we adjusted so the project still delivered on time.\" This keeps the focus on the candidate's own constructive response, which is the part of the story actually relevant to how they'd behave in a future team setting.",
    lookFor: [
      "correctly identifies the blame-shifting trap, parallel to the general conflict-framing trap",
      "proposes centering the story on the candidate's own constructive response",
      "gives a sample shape that stays focused on the candidate's own behavior",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "advanced" },
  },

  // ───────────────────────── hr-for-freshers (4: 2 easy, 1 medium, 1 hard) ─────────────────────────
  {
    id: "campus-placement-hr-for-freshers-001",
    role: "campus-placement",
    topic: "hr-for-freshers",
    level: "fresher",
    question: "A fresher candidate with no formal work experience is asked \"why should we hire you?\" What's a framework for answering this without having a long career history to draw from?",
    answer:
      "The framework doesn't need years of experience to work — it needs specificity about what this particular candidate genuinely offers, drawn from whatever real evidence actually exists: academic projects, coursework applied to something real, a genuine strength demonstrated through something concrete the candidate has really done. Rather than making a broad, unsupported claim (\"I'm a fast learner and hard worker,\" which every candidate says and which proves nothing on its own), naming one or two specific, demonstrated qualities with a concrete example behind each one is what makes the answer credible. A sample shape: \"I don't have formal work experience yet, but I've shown real initiative in [specific project or activity] — I [specific action demonstrating a real, relevant quality] — and that same drive is what I'd bring here.\" Lack of formal experience doesn't require manufacturing fake accomplishments; it requires finding and presenting the genuine evidence that does exist, specifically rather than generically.",
    lookFor: [
      "correctly explains that specificity, not years of experience, is what makes this answer work",
      "proposes drawing from genuine academic/project evidence rather than unsupported claims",
      "gives a workable sample shape appropriate for a fresher with no formal work history",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },
  {
    id: "campus-placement-hr-for-freshers-002",
    role: "campus-placement",
    topic: "hr-for-freshers",
    level: "fresher",
    question: "A fresher is asked about their weaknesses and, not wanting to sound negative, says \"I don't really have any major weaknesses yet since I'm just starting out.\" Why does this answer fail, and what would work better?",
    answer:
      "Being early in a career doesn't exempt anyone from having real, nameable limitations — everyone has some, and a fresher claiming to have none yet reads the same way an experienced candidate claiming the same thing would: as a lack of self-reflection, not as a reasonable consequence of limited experience. A fresher-appropriate weakness answer can genuinely be something tied to limited experience itself, as long as it's paired with a real, concrete step already being taken about it — \"I haven't yet had the chance to work on a large, long-running codebase, so I've been deliberately seeking out a larger personal project specifically to build that comfort before I'd need it on the job\" names a real, honest limitation while showing active, specific effort addressing it. This is stronger than claiming no weaknesses exist, which simply isn't a credible claim regardless of how early in a career someone is.",
    lookFor: [
      "correctly explains why 'no weaknesses yet' is not a credible exemption for a fresher either",
      "proposes an experience-related weakness paired with a genuine corrective step",
      "gives a workable fresher-appropriate example",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },
  {
    id: "campus-placement-hr-for-freshers-003",
    role: "campus-placement",
    topic: "hr-for-freshers",
    level: "mid",
    question: "A fresher candidate is applying to several companies simultaneously, which is completely normal at this stage, but worries that admitting this will make them look less committed. How should they handle a direct question about other offers or applications?",
    answer:
      "Most interviewers understand that applying broadly is standard and expected for a fresher, and pretending otherwise — claiming this is the only company being considered when it visibly isn't — risks sounding dishonest if there's any reason to doubt it, which is a worse outcome than honestly acknowledging a broader search while still being specific about genuine interest in this particular role. The framework: if asked directly, acknowledge the broader search honestly without over-explaining it, then pivot to something concrete and specific about why this particular role or company stands out among the options being considered. A sample shape: \"I am exploring a few options, which I think is reasonable at this stage, but this role specifically caught my attention because of [a real, specific reason] — that's not something I've seen in quite the same way elsewhere.\" Honesty paired with genuine specificity about this one role reads far better than a claim of exclusivity that isn't actually true.",
    lookFor: [
      "correctly explains why claiming false exclusivity is riskier than honest acknowledgment",
      "proposes honest acknowledgment paired with specific interest in this particular role",
      "gives a workable sample shape combining both elements",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "campus-placement-hr-for-freshers-004",
    role: "campus-placement",
    topic: "hr-for-freshers",
    level: "senior",
    question: "A fresher candidate is asked a pointed question about a noticeably lower grade or a failed course on their academic transcript. What's a framework for handling this honestly without it dominating the rest of the interview?",
    answer:
      "Avoiding the topic or becoming visibly defensive when it comes up tends to make it feel like a bigger deal than it likely is in the interviewer's mind, while over-explaining at length has the same effect from the opposite direction — both responses draw more attention to it than a brief, honest, confident answer would. The framework: acknowledge it factually in one or two sentences without excessive justification, name a genuine, specific reason if one exists (a difficult personal circumstance during that period, a subject that genuinely didn't click until revisited later, a scheduling conflict with another commitment), and then pivot to concrete evidence that it doesn't represent the candidate's real current capability — a later course in the same or a related subject that went well, or a project that demonstrates the skill the poor grade might suggest is missing. A sample shape: \"That course was during a genuinely difficult period for me, and looking back I'd handle the workload differently now — what I'd point to instead is [a later, concrete example] which better reflects where I actually am with that material today.\" Brief, honest, and immediately followed by real counter-evidence is what keeps this from dominating the conversation.",
    lookFor: [
      "correctly explains why both avoidance and over-explaining draw more attention to it",
      "proposes a brief factual acknowledgment followed by concrete counter-evidence",
      "gives a workable sample shape demonstrating this balance",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },

  // ───────────────────────── ai-era (4: 1 easy, 2 medium, 1 hard) ─────────────────────────
  {
    id: "campus-placement-ai-era-001",
    role: "campus-placement",
    topic: "ai-era",
    level: "fresher",
    question: "A candidate used an AI assistant to help them practice answering common interview questions before a real interview. Is this a reasonable thing to mention if asked, and how should it be framed?",
    answer:
      "Practicing with an AI assistant to get comfortable with structure, timing, and common question patterns is a reasonable, honest form of preparation, comparable to practicing with a friend or in front of a mirror — it doesn't need to be hidden, and if asked directly, the honest answer is simply confirming it and explaining how it helped. What matters is that the practice built genuine comfort delivering real, personal answers naturally, rather than producing a fixed script memorized word for word and recited regardless of how the real question is actually phrased — an interviewer can usually tell the difference between a natural, adapted answer and a rigidly memorized one. If asked, a reasonable framing: \"I used it to practice structuring my answers and get comfortable with common question types, but everything I said reflects my own real experience.\" This is honest and reassures the interviewer the substance is genuine, not AI-generated content being recited.",
    lookFor: [
      "frames AI-assisted practice as a reasonable, comparable-to-mirror-practice preparation method",
      "distinguishes building genuine comfort from memorizing a fixed script",
      "proposes a concrete honest framing if asked directly",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "fundamentals" },
  },
  {
    id: "campus-placement-ai-era-002",
    role: "campus-placement",
    topic: "ai-era",
    level: "mid",
    question: "A candidate used an AI tool to generate significant portions of the code for a resume project, with limited understanding of how some of it genuinely works. What's the real risk in listing this project without being honest about that, and how should it be handled?",
    answer:
      "The real risk surfaces the moment an interviewer asks a specific, reasonable follow-up question about a design choice or a piece of logic in that project — if the candidate genuinely doesn't understand a significant portion of what's listed as their own work, that gap becomes visible quickly and damages credibility far more than the original AI assistance would have, since it now looks like either dishonesty about authorship or a lack of genuine engagement with the project's substance. The honest and lower-risk approach is making sure every project listed is genuinely understood well enough to explain any part of it under questioning — which might mean going back and actually studying the AI-generated portions deeply enough to explain them confidently, rather than leaving gaps and hoping they aren't probed. Using AI assistance to help build something faster isn't inherently a problem; presenting work as fully understood when large parts genuinely aren't is what creates the real exposure, and it's a fixable gap with some deliberate study, not something that disqualifies the project from being listed at all.",
    lookFor: [
      "correctly identifies the follow-up-question moment as where the real risk surfaces",
      "distinguishes AI assistance itself from the deeper problem (not understanding what's presented as your own)",
      "proposes genuinely studying and understanding any AI-assisted parts rather than removing the project",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "intermediate" },
  },
  {
    id: "campus-placement-ai-era-003",
    role: "campus-placement",
    topic: "ai-era",
    level: "mid",
    question: "During a take-home coding assignment for a placement process, a candidate uses an AI assistant to help write parts of the solution. If the instructions don't explicitly forbid this, is it reasonable, and what should the candidate keep in mind?",
    answer:
      "Whether this is reasonable depends entirely on what the assignment is actually trying to assess — if the instructions are silent on tool use but the clear intent is evaluating the candidate's own problem-solving and coding ability, leaning heavily on AI assistance to produce the solution undermines the real purpose of the exercise even if it isn't explicitly banned by the letter of the instructions. The safer approach when instructions are ambiguous is asking directly what's permitted before starting, rather than assuming silence means anything goes — and regardless of what's explicitly allowed, the candidate needs to genuinely understand every part of whatever gets submitted well enough to explain and extend it live during a follow-up technical discussion, which take-home assignments are frequently paired with specifically to verify this. Submitting a solution that can't be explained or modified confidently when asked about it live is a much worse outcome than having asked a clarifying question about tool use upfront.",
    lookFor: [
      "correctly reasons about the assignment's underlying intent, not just the literal instructions",
      "proposes asking directly when instructions are ambiguous, rather than assuming",
      "emphasizes genuinely understanding the submission regardless of how it was produced",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "intermediate" },
  },
  {
    id: "campus-placement-ai-era-004",
    role: "campus-placement",
    topic: "ai-era",
    level: "senior",
    question: "A candidate is asked directly, in an interview, how they think AI coding tools will change the kind of entry-level work they're being hired to do. What makes a thoughtful answer here, as opposed to either dismissing the question or sounding alarmed by it?",
    answer:
      "A thoughtful answer avoids both extremes: dismissing AI tools as irrelevant to the role ignores a real, ongoing shift most interviewers are already seeing in their own teams, while sounding alarmed or uncertain about one's own future value raises a different concern about confidence and adaptability. A stronger answer names a specific, realistic view of how the work itself is shifting — more time spent reviewing, verifying, and integrating AI-assisted output critically, less time spent on certain categories of routine, boilerplate work that AI tools handle reasonably well now — and connects that directly to a genuine strength the candidate is bringing, like careful verification habits or a solid foundational understanding that makes reviewing AI-generated code meaningfully possible in the first place. This demonstrates the candidate has thought seriously about the real shift happening, rather than either pretending it isn't happening or being destabilized by the fact that it is.",
    lookFor: [
      "correctly identifies both failure extremes (dismissal, alarm) and avoids each",
      "proposes a concrete, realistic view of the actual shift in day-to-day work",
      "connects that view to a genuine personal strength, not just an abstract observation",
    ],
    lesson: { academy: "education", technology: "placement-prep", section: "advanced" },
  },
];
