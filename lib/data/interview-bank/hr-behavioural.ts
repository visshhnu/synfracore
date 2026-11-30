import type { InterviewQuestion } from "./types";

// Sourced and rewritten from our own public/content/education/hr-interview/*
// and public/content/education/placement-prep/* (the HR-round sections).
// No text copied verbatim from any source; every answer is original wording
// built around the same underlying facts. Every answer here is a framework
// plus a short example answer, never presented as "the one right answer" —
// behavioral questions don't have a single correct response, only stronger
// or weaker structures. No salary figures and no real company names appear
// anywhere, by design.

export const questions: InterviewQuestion[] = [
  // ───────────────────────── self-intro (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "hr-behavioural-self-intro-001",
    role: "hr-behavioural",
    topic: "self-intro",
    level: "fresher",
    question: "\"Tell me about yourself.\" How should a fresher structure this without just reciting their résumé?",
    answer:
      "The framework worth using: one sentence of current context (what you're studying or just finished), two or three specific things most relevant to this particular role (a project, an internship, a skill genuinely built through doing something, not just a course), and one sentence connecting that to why you're sitting in this interview. The whole answer should run 60 to 90 seconds spoken aloud, not several minutes of chronological life history. A sample shape: \"I'm finishing my degree in [field], and over the last year I focused on [specific area] — I built [a specific project] which taught me [a specific skill], and I did a short internship where I [specific contribution]. That combination of hands-on building and [relevant skill] is exactly why this role caught my attention.\" The point isn't memorizing this script word for word — it's building the habit of leading with relevance, not completeness, so the interviewer doesn't have to hunt for what matters in a long list of everything you've ever done.",
    lookFor: [
      "proposes a relevance-first structure, not a chronological life story",
      "gives a workable sample shape without presenting it as the only correct wording",
      "keeps the suggested length realistic (60-90 seconds)",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },
  {
    id: "hr-behavioural-self-intro-002",
    role: "hr-behavioural",
    topic: "self-intro",
    level: "fresher",
    question: "A candidate's self-introduction runs almost four minutes and covers their entire academic history from school onward. What's the fix, and why does length alone signal something to an interviewer?",
    answer:
      "A four-minute answer to a question meant to take under two minutes usually signals that the candidate is including things that aren't actually relevant to this specific role, since trimming down to what matters naturally compresses the length — the fix is rarely 'talk faster,' it's cutting content, starting with anything that happened before the most recent one or two years of real, relevant activity. A useful exercise: write the introduction down, then cross out every sentence that would be exactly as true and exactly as relevant for a completely different role at a completely different kind of company — whatever survives that cut is probably the core of what should be said. Length also signals something beyond content choice: an interviewer listening to four unprompted minutes starts wondering whether the candidate can read a room and recognize when enough has been said, which matters for roles involving any communication with others, not just the content of the answer itself.",
    lookFor: [
      "correctly diagnoses excess length as an irrelevant-content problem, not a pacing problem",
      "proposes a concrete editing exercise (the relevance-cut test)",
      "explains the secondary signal length itself sends about self-awareness",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },
  {
    id: "hr-behavioural-self-intro-003",
    role: "hr-behavioural",
    topic: "self-intro",
    level: "mid",
    question: "A candidate with several years of experience across two unrelated-seeming roles is asked to introduce themselves. How would you frame a career path that doesn't look like a straight line?",
    answer:
      "The framework here is finding and naming the actual throughline rather than apologizing for the path looking non-linear — most careers that look scattered from the outside have a real, nameable connective thread (a consistent interest in solving a particular kind of problem, a transferable skill that showed up differently in each role) once the candidate steps back and looks for it deliberately. A sample shape: \"My path looks like two different fields on paper, but the thread connecting them is [specific transferable focus] — in my first role that showed up as [specific example], and in my second it showed up as [a different specific example]. This role is interesting to me because it's the first place I'd get to apply that same focus directly, rather than as a side effect of a different job.\" Framing the shift as a deliberate throughline rather than a disconnected jump turns a potential weakness in the narrative into a genuine, specific point of interest for the interviewer to ask more about.",
    lookFor: [
      "proposes finding a genuine connective thread rather than apologizing for a non-linear path",
      "gives a workable sample framing, not presented as the only correct answer",
      "explains why this reframing is a real strength, not just damage control",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },
  {
    id: "hr-behavioural-self-intro-004",
    role: "hr-behavioural",
    topic: "self-intro",
    level: "senior",
    question: "A senior candidate's self-introduction focuses almost entirely on their own individual achievements, with no mention of the teams they led or built. What's the risk in that framing for a senior-level role?",
    answer:
      "A senior role, especially one involving leading others, is usually being evaluated partly on what the candidate did directly and partly on what they enabled other people to do — an introduction that only covers individual achievement, however impressive, leaves the interviewer without a sense of how this person operates as a multiplier for a team, which is often the more important signal at this level. The fix isn't abandoning individual achievements entirely, it's balancing them with at least one concrete example framed around what a team accomplished under this person's direction or influence — \"I led a team that shipped [specific outcome], and part of what made that work was [a specific thing the candidate did to enable the team, not just direct the work].\" This signals the candidate thinks about their own impact in terms of what they made possible for others, which is exactly the shift in framing a senior role typically needs to see, compared to an individual-contributor introduction.",
    lookFor: [
      "correctly identifies the team-enablement signal a senior introduction should carry",
      "proposes balancing individual and team-outcome framing, not abandoning one for the other",
      "explains why this distinction specifically matters more at senior level",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },

  // ───────────────────────── motivation (4: 2 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "hr-behavioural-motivation-001",
    role: "hr-behavioural",
    topic: "motivation",
    level: "fresher",
    question: "\"Why do you want to work here?\" What makes most answers to this question sound generic, and how would a candidate fix that?",
    answer:
      "Most answers sound generic because they'd work unmodified for almost any company in the same general field — \"great culture, good growth opportunities, exciting industry\" is true of nothing specific and could be said about a hundred other companies without changing a word. The fix is grounding the answer in one real, specific detail about this particular company or role: something the candidate has actually used, read about, or noticed about how this company approaches its work, rather than a generic quality every company claims to have. A sample shape: \"I've followed [specific product or initiative] for a while, and what stood out to me was [a specific detail about how they approach it] — that's the kind of problem-solving I'd want to be part of, and this role looks like exactly where that happens day to day.\" One specific, accurate, researched detail does more to demonstrate genuine interest than several generic compliments ever could.",
    lookFor: [
      "correctly diagnoses genericness as the lack of anything company-specific",
      "proposes grounding the answer in one specific, researched detail",
      "gives a workable sample shape without claiming it's the only correct answer",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },
  {
    id: "hr-behavioural-motivation-002",
    role: "hr-behavioural",
    topic: "motivation",
    level: "fresher",
    question: "\"Where do you see yourself in five years?\" Why is this question really about something other than predicting the future, and how should a candidate approach it?",
    answer:
      "Nobody expects a precise five-year prediction, and an interviewer asking this isn't genuinely testing forecasting ability — they're checking whether the candidate has thought at all about their own direction, and whether that direction is plausibly compatible with staying and growing at this kind of company rather than treating the role as a short-term placeholder. The useful framework is naming a direction, not a job title: \"I want to keep growing in [a skill or domain area], taking on more responsibility as I build real depth there — I don't have the exact title mapped out, but I see this role as a strong place to build that depth.\" This avoids both extremes that read badly: an overly specific, rigid five-year plan that sounds unrealistic and inflexible, and a shrug that suggests no thought has gone into direction at all. Naming a plausible growth trajectory, even a loosely defined one, answers what's really being asked.",
    lookFor: [
      "correctly explains what the question is actually probing for",
      "proposes naming a direction rather than a specific title or rigid plan",
      "avoids both failure extremes (overly rigid plan, or no apparent direction at all)",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },
  {
    id: "hr-behavioural-motivation-003",
    role: "hr-behavioural",
    topic: "motivation",
    level: "mid",
    question: "A candidate is asked why they're leaving their current role. What's a framework for answering honestly without sounding like they're badmouthing their current employer?",
    answer:
      "The framework is talking about what you're moving toward, not what you're escaping from — even a genuinely frustrating current situation can usually be reframed around a real, forward-looking motivation without needing to name or criticize anyone specific. A sample shape: \"I've learned a lot in my current role, especially around [specific skill], and I'm at a point where I'm looking for [specific thing the new role offers that the current one genuinely doesn't] — this role stood out because it offers exactly that.\" This works even when the underlying truth includes real frustration, because the framing stays accurate (there genuinely is something the new role offers that's motivating the move) without requiring any negative claim about the current employer, which interviewers tend to read as a risk signal regardless of how justified the complaint might actually be — they're wondering whether they'd be the subject of the same complaint from this candidate in a few years.",
    lookFor: [
      "proposes a forward-looking framing rather than a complaint-based one",
      "gives a workable sample shape that stays honest without naming grievances",
      "explains why interviewers read negative framing as a risk signal about the candidate, not just the prior employer",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },
  {
    id: "hr-behavioural-motivation-004",
    role: "hr-behavioural",
    topic: "motivation",
    level: "senior",
    question: "A senior candidate is asked what's motivating a move at this stage of their career, when they already hold a comparable title elsewhere. What makes this question harder to answer convincingly at this level?",
    answer:
      "At senior level, a vague answer like \"looking for new challenges\" lands much weaker than it would for an early-career candidate, because the interviewer reasonably expects someone with this much experience to have a specific, well-considered reason — a senior move usually isn't made lightly, and an answer that sounds unexamined raises a real question about whether the candidate has genuinely thought this through or is moving reactively for an unstated reason. A stronger framework names something concrete the current situation structurally can't offer and this one specifically can — a different scope of ownership, a problem space the candidate wants deeper exposure to, an organizational structure better suited to how they want to work — stated plainly rather than vaguely. The honesty bar is simply higher here: a senior candidate is expected to have done real self-reflection before making a move at this stage, and the answer should visibly reflect that reflection having actually happened.",
    lookFor: [
      "correctly explains why vague answers land worse specifically at senior level",
      "proposes naming something concrete and structural, not a generic 'new challenges' answer",
      "frames the higher honesty/specificity bar as appropriate for this level, not an arbitrary standard",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },

  // ───────────────────────── strengths-weaknesses (5: 2 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "hr-behavioural-strengths-weaknesses-001",
    role: "hr-behavioural",
    topic: "strengths-weaknesses",
    level: "fresher",
    question: "\"What's your biggest strength?\" What separates a strength answer that's just a claim from one that genuinely demonstrates something?",
    answer:
      "Naming a strength without evidence — \"I'm a great communicator,\" \"I'm very organized\" — is a claim the interviewer has no way to evaluate, since anyone can say it regardless of whether it's true. The framework that fixes this is pairing the strength with one specific, concrete example of a moment it genuinely mattered: a brief situation, what the candidate did, and the result. A sample shape: \"One of my real strengths is breaking down ambiguous problems — during a group project with an unclear brief, I was the one who proposed splitting it into three concrete sub-questions, which is what actually got the team unstuck and moving.\" This turns an unverifiable claim into something the interviewer can picture and probe further on, which is exactly the difference between a strength answer that sounds rehearsed and one that sounds genuine.",
    lookFor: [
      "correctly identifies an unevidenced claim as the weak-answer pattern",
      "proposes pairing the strength with one specific concrete example",
      "gives a workable sample shape without presenting it as the only correct wording",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-strengths-weaknesses-002",
    role: "hr-behavioural",
    topic: "strengths-weaknesses",
    level: "fresher",
    question: "\"What's your biggest weakness?\" Why does claiming to have none of note tend to hurt a candidate more than naming a real one?",
    answer:
      "Claiming to have nothing worth mentioning isn't read as confidence — it's read as a lack of self-awareness, since everyone genuinely carries real limitations, and an interviewer hearing that claim reasonably concludes the candidate either isn't being honest or hasn't reflected seriously on their own gaps, which lands worse than naming something real and manageable. A strong weakness answer needs to clear two bars at once: it has to be a genuine limitation rather than a strength dressed up as one (\"I work too hard\" reads as dodging the question, not answering it honestly), and it can't touch something central to the role being applied for. One workable shape: state the limitation directly, give a brief moment where it showed up, then name a specific habit adopted because of it, not a one-off fix. \"Small tasks used to slip past me whenever I was deep in a bigger one, so I switched to tracking even minor to-dos in a shared list for every project\" reads as concrete and ongoing in a way a plain \"I'm working on it\" doesn't.",
    lookFor: [
      "correctly explains why claiming no weaknesses reads as a lack of self-awareness",
      "correctly states both requirements: genuine limitation, and not core to the role",
      "gives a concrete example shape (limitation, example, ongoing corrective step)",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-strengths-weaknesses-003",
    role: "hr-behavioural",
    topic: "strengths-weaknesses",
    level: "mid",
    question: "A candidate names a weakness that happens to be central to the job they're applying for — attention to detail, for a role that's largely detail-heavy review work. What's the real problem here, beyond it just being an awkward choice?",
    answer:
      "The problem isn't just awkwardness — naming a weakness that's core to the role genuinely undercuts the application itself, since it directly suggests the candidate may struggle with a central requirement of the job, not a peripheral one that happens to come up less often in daily work. This is different from naming a real weakness that's simply unrelated to the role's core demands, which is exactly the safer and more honest category to draw from. The fix is thinking through the role's real core requirements before the interview and deliberately choosing a genuine weakness from outside that core — something true and specific, but not something that would make the interviewer question whether the candidate can do the central part of the job well. This isn't dishonesty; it's recognizing that 'pick a real weakness' and 'pick any real weakness regardless of relevance to this specific role' are different instructions, and only the first one is actually good advice.",
    lookFor: [
      "correctly explains why a core-to-the-role weakness is a real problem, not just an awkward choice",
      "distinguishes this from simply being dishonest about having weaknesses",
      "proposes deliberately choosing a genuine but non-core weakness as the fix",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-strengths-weaknesses-004",
    role: "hr-behavioural",
    topic: "strengths-weaknesses",
    level: "mid",
    question: "An interviewer follows up a weakness answer with \"give me a specific example of that happening recently.\" What does this follow-up really test, and how should a candidate prepare for it?",
    answer:
      "This follow-up tests whether the weakness named was genuine and reflected on, or picked reflexively as a safe-sounding answer with nothing real behind it — a candidate who named a weakness they haven't actually thought through will struggle to produce a specific, recent, concrete example on the spot, which reveals the original answer as somewhat hollow even if it sounded fine initially. Preparing for this means not treating the weakness question as a single line to memorize — it means genuinely having a real, recent example ready before walking in, the same way a strength claim needs a backing example, since the interviewer is very likely to ask for one either way. The practical preparation step: for whichever weakness is planned to be named, write down one specific recent moment it showed up and what was done about it, so the follow-up doesn't catch the candidate improvising an example under pressure.",
    lookFor: [
      "correctly explains the follow-up is testing whether the weakness was genuine and reflected on",
      "explains why an unprepared candidate struggles with this specific follow-up",
      "proposes concrete preparation: having a real recent example ready in advance",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-strengths-weaknesses-005",
    role: "hr-behavioural",
    topic: "strengths-weaknesses",
    level: "senior",
    question: "At a senior level, how should a candidate's framing of their strengths differ from how a fresher would typically frame theirs?",
    answer:
      "A fresher's strengths are usually framed around individual capability — a skill, a way of thinking, a specific competence demonstrated through one project or internship, since that's genuinely the scope of evidence available early in a career. A senior candidate is expected to frame strengths with a wider lens: not just \"I'm good at X\" but how that strength showed up repeatedly across situations, or how it shaped outcomes for a team or a broader initiative, since seniority implies a longer track record the interviewer expects to be reflected in the answer's scope. A sample shift in framing: rather than \"I'm good at debugging difficult problems,\" a senior answer might be \"across several of the hardest incidents my teams have faced, I've consistently been the person who stays calm and structures the investigation methodically — that's shaped how my teams approach incidents even when I'm not directly involved anymore.\" The difference isn't dishonesty or exaggeration — it's that a senior candidate genuinely has a longer pattern to draw from, and the answer should reflect that scope rather than reaching for a single anecdote the way an early-career answer reasonably would.",
    lookFor: [
      "correctly distinguishes individual-capability framing from pattern-across-time framing",
      "gives a workable sample shift in framing between the two levels",
      "explains this reflects genuine scope of experience, not exaggeration",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },

  {
    id: "hr-behavioural-self-intro-005",
    role: "hr-behavioural",
    topic: "self-intro",
    level: "fresher",
    question: "A candidate is nervous and their self-introduction comes out noticeably rehearsed and stiff, even though the content itself is solid. What's a practical way to fix the delivery, not the content?",
    answer:
      "Memorizing a self-introduction word for word often backfires, because any small deviation — a slightly different opening question, an interruption — can throw off a tightly memorized script and leave the candidate visibly scrambling to get back on track, which reads worse than a more natural, slightly looser delivery would have. A more practical approach is memorizing the structure and the key points as a loose outline rather than exact sentences — knowing what the two or three things are that need to be said, in roughly what order, while leaving the exact phrasing to happen naturally in the moment, the way it would in an ordinary conversation. Practicing this out loud several times, ideally with another person asking the question somewhat differently each time, builds comfort with the structure without locking in a single fixed script, so the delivery sounds like a real answer to whatever was actually asked, not a recitation.",
    lookFor: [
      "correctly diagnoses verbatim memorization as the cause of stiff delivery",
      "proposes memorizing structure and key points rather than exact wording",
      "proposes practicing with varied phrasing to build genuine flexibility",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },
  {
    id: "hr-behavioural-motivation-005",
    role: "hr-behavioural",
    topic: "motivation",
    level: "fresher",
    question: "A candidate applying for several different types of roles at once is asked why they want this specific role, when their application history suggests they'd take almost any similar offer. How should they handle this honestly?",
    answer:
      "Pretending this is the only role being considered, when it visibly isn't, risks sounding dishonest if the interviewer has any reason to suspect otherwise, and most interviewers understand that candidates realistically apply broadly, especially early in a career — the goal isn't concealing that, it's demonstrating genuine, specific interest in this role regardless of how many others are also being pursued in parallel. The honest framework: acknowledge, if asked directly, that multiple paths are being explored, while being specific and genuine about what draws attention to this particular one — a real detail about the role or the work, not a generic compliment that would apply to every option being considered. A sample shape: \"I'm exploring a few different paths right now, but this role stands out because of [specific genuine reason] — that's not something I've seen in the same way at the other places I've looked.\" Honesty about the broader search, paired with real specificity about this one, reads far better than pretending exclusivity that isn't actually there.",
    lookFor: [
      "proposes honesty about exploring multiple options rather than pretending exclusivity",
      "insists on genuine specificity about this particular role regardless",
      "gives a workable sample shape combining both elements",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },
  {
    id: "hr-behavioural-pressure-005",
    role: "hr-behavioural",
    topic: "pressure",
    level: "fresher",
    question: "\"Describe a stressful situation and how you handled it.\" Why might an interviewer be specifically interested in the 'how' rather than how stressful the situation sounds?",
    answer:
      "Candidates sometimes over-invest in making the situation itself sound as dramatic or difficult as possible, assuming a more impressive-sounding crisis makes for a stronger answer, but the interviewer is actually trying to learn about the candidate's coping process, not rank how objectively hard the situation was compared to other candidates' stories. A moderate, genuinely real stressful situation handled with a clear, deliberate process — noticing the stress, taking a specific concrete step in response, reaching a specific outcome — answers the question better than an extreme situation described vaguely with no real insight into what was genuinely done differently because of the stress. The practical lesson: spend less time setting up how bad the situation was and more time on the specific, concrete actions taken in response to it, since that's the part of the story that really answers what was asked.",
    lookFor: [
      "correctly identifies the common mistake of over-dramatizing the situation itself",
      "explains the interviewer is assessing process, not the situation's objective severity",
      "proposes shifting the time balance toward concrete actions taken",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },

  // ───────────────────────── teamwork-conflict (5: 1 fresher, 2 mid, 2 senior) ─────────────────────────
  {
    id: "hr-behavioural-teamwork-conflict-001",
    role: "hr-behavioural",
    topic: "teamwork-conflict",
    level: "fresher",
    question: "\"Walk me through a disagreement you had with someone on a team.\" What's the biggest trap in how candidates typically answer this?",
    answer:
      "The biggest trap is painting the other person as clearly wrong or unreasonable, which quietly shifts the interviewer's attention toward the candidate's own tact and fairness rather than toward the teammate being discussed — nobody wants to hire someone who might paint them in the same unflattering light to a future interviewer one day. A safer, more convincing structure treats the other side's position as reasonable on its own terms even while disagreeing with it, then spends most of the answer on the concrete steps the candidate took to push things toward resolution, using Situation, Task, Action, and Result to keep it grounded rather than abstract. A sample shape: \"A teammate and I disagreed on [a specific, reasonable-sounding position each side held] — I proposed [specific action], which let us [specific result], and we ended up using a similar approach again on a later disagreement.\" Landing on a real, specific result is what separates this from a vague 'we talked it out and agreed.'",
    lookFor: [
      "correctly identifies villainizing the other person as the main trap",
      "proposes the understandable-disagreement framing plus a STAR structure",
      "insists on a specific, concrete result, not a vague resolution",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-teamwork-conflict-002",
    role: "hr-behavioural",
    topic: "teamwork-conflict",
    level: "mid",
    question: "\"Describe a time you had to work with someone whose working style was very different from yours.\" What's the framework for a strong answer here, as distinct from a general conflict story?",
    answer:
      "This question is specifically probing adaptability to differences, not conflict resolution, so the strongest answers center on recognizing and adjusting to a genuine style difference, rather than defaulting into a disagreement-and-resolution narrative that answers a slightly different question. A workable framework: name the specific style difference concretely (one person preferring detailed upfront planning, another preferring to start and iterate quickly, for instance — a real, specific contrast, not a vague 'we were different'), describe what the candidate specifically adjusted about their own approach to work better with the other person, and close with a concrete outcome that adjustment enabled. This differs from a conflict story because there doesn't need to be any disagreement at all — the point being tested is self-awareness about one's own default style and flexibility in genuinely adjusting it, which is a distinct and often more subtle skill than resolving an active disagreement.",
    lookFor: [
      "correctly distinguishes this from a generic conflict-resolution question",
      "proposes naming a specific, concrete style contrast rather than a vague one",
      "explains the distinct skill (self-aware adaptability) this question is actually probing for",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-teamwork-conflict-003",
    role: "hr-behavioural",
    topic: "teamwork-conflict",
    level: "mid",
    question: "A candidate is asked about a time a team they were part of missed a deadline. How should they frame their own role without either taking all the blame or deflecting it entirely onto others?",
    answer:
      "Both extremes read badly for different reasons: taking all the blame for a team failure can sound either falsely self-flagellating or like the candidate didn't understand the real cause well enough to name it accurately, while deflecting blame entirely onto others or onto circumstances reads as an inability to reflect honestly on one's own part in what happened. The framework that avoids both is naming the real, specific factors honestly — including genuine ones outside the candidate's control, if that's accurate — while clearly owning whatever part was genuinely theirs to own, and focusing most of the answer on what was learned or changed afterward rather than relitigating who deserves what share of the blame. A sample shape: \"We missed the deadline mainly because [a genuine structural factor], and looking back, I could have [specific thing the candidate would do differently] which might have surfaced the risk earlier — since then I've made a habit of [a specific resulting change].\" This reads as honest reflection, which is what the question is actually testing for.",
    lookFor: [
      "correctly identifies both failure extremes (all blame, no blame) and why each reads badly",
      "proposes honestly naming real factors while clearly owning the candidate's own part",
      "centers the answer on what was learned or changed, not on assigning blame",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-teamwork-conflict-004",
    role: "hr-behavioural",
    topic: "teamwork-conflict",
    level: "senior",
    question: "A senior candidate is asked how they'd handle two capable team members who are in an ongoing, unresolved personal conflict that's starting to affect team output. What distinguishes a senior-level answer from a generic 'I'd talk to both of them' response?",
    answer:
      "A generic answer treats this as a single conversation to be had, when a genuinely senior answer recognizes this as an ongoing management situation with several distinct layers: understanding the real underlying cause before intervening (a personal conflict and a disagreement over how work should be done look similar on the surface but need different handling), separating the people issue from the work-output issue explicitly (the team's output needs a short-term fix regardless of how long resolving the underlying conflict takes), and having a plan for what happens if the conflict genuinely doesn't resolve through conversation alone — which can mean changing how the two people's work overlaps, not necessarily removing anyone. A strong senior answer walks through this as a structured approach — diagnose the real cause, stabilize the immediate work impact, then work the underlying resolution on its own timeline — rather than collapsing all three into one imagined conversation that's supposed to fix everything at once, which is a meaningfully less mature answer for this level.",
    lookFor: [
      "correctly separates diagnosis, immediate output stabilization, and underlying resolution as distinct layers",
      "recognizes personal conflict and genuine work disagreement need different handling",
      "proposes a concrete fallback if conversation alone doesn't resolve it",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-teamwork-conflict-005",
    role: "hr-behavioural",
    topic: "teamwork-conflict",
    level: "senior",
    question: "A senior candidate describes a conflict with a peer leader from another team over competing priorities, with no shared manager able to easily arbitrate. What makes this harder than a conflict within one's own team, and what framework addresses it?",
    answer:
      "Within one team, a shared manager can often arbitrate a genuine disagreement directly; across two peer leaders with no easy shared arbitrator, resolution has to happen through negotiation and shared understanding of priorities rather than an escalation path that quickly resolves it for them, which is a meaningfully different and often slower skill. The framework for a strong answer here centers on finding the actual shared goal underneath the competing priorities — both leaders usually want the broader organization to succeed, even while disagreeing sharply about sequencing or resource allocation — and negotiating from that shared ground rather than purely from each side's own team's narrower interest. A sample shape: \"We both wanted the same broader outcome but disagreed on sequencing — I proposed we each lay out the real cost of going second for our own team, which turned an abstract disagreement into a concrete trade-off we could genuinely negotiate over, and we landed on a split that let both teams make meaningful progress.\" This demonstrates negotiation and genuine perspective-taking, which is exactly the skill this scenario is testing for at a senior level.",
    lookFor: [
      "correctly explains why cross-team peer conflict differs from within-team conflict",
      "proposes finding shared underlying goals as the negotiation anchor",
      "gives a concrete example of turning an abstract disagreement into a negotiable trade-off",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },

  {
    id: "hr-behavioural-teamwork-conflict-006",
    role: "hr-behavioural",
    topic: "teamwork-conflict",
    level: "fresher",
    question: "\"Tell me about a time you worked as part of a team.\" Why does a strong answer need to name the candidate's own specific contribution, even when the question is framed around the team as a whole?",
    answer:
      "A vague answer describing only what the team accomplished together, without naming what the candidate specifically did within it, leaves the interviewer unable to tell what this particular person genuinely contributed versus what happened around them — the question is framed around teamwork, but it's genuinely trying to learn about this one candidate's role and behavior within a team setting, not just confirm that a team existed and succeeded. A stronger answer names the team's shared goal briefly, then shifts quickly to one specific, concrete thing the candidate personally did that mattered to the outcome — a task they owned, a gap they noticed and filled, a way they supported a teammate — before closing with the shared result. This keeps the story honest about being a team effort while still answering the real, implicit question underneath it: what does this candidate actually do when they're part of a team.",
    lookFor: [
      "correctly explains why team-only framing fails to answer what's really being asked",
      "proposes naming one specific personal contribution within the team context",
      "balances honest team credit with a clear personal contribution",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-teamwork-conflict-007",
    role: "hr-behavioural",
    topic: "teamwork-conflict",
    level: "mid",
    question: "A candidate is asked about a time they had to rely on a teammate they didn't fully trust to deliver their part of a shared task. How should this be framed without sounding like it's really just another complaint about a difficult colleague?",
    answer:
      "The framing trap here is similar to a conflict story: focusing mainly on the teammate's shortcomings reads as a complaint rather than an answer about the candidate's own judgment and behavior, which is what the question is actually trying to assess. A stronger framework centers on what the candidate did to manage the real uncertainty responsibly — building in a check-in point, breaking the shared task into pieces with clearer visibility into progress, or having a direct, respectful conversation about the concern rather than quietly working around it — rather than centering the story on the teammate's reliability itself. A sample shape: \"I had some uncertainty about timing on a shared task, so instead of just hoping it would work out, I set up a short mid-point check-in, which let us catch a delay early enough to adjust — the task shipped on time because of that extra visibility, not despite the teammate.\" This keeps the focus on the candidate's own proactive judgment, not a critique of someone else.",
    lookFor: [
      "correctly identifies the complaint-framing trap, parallel to the general conflict-story trap",
      "proposes concrete proactive actions (check-ins, visibility) rather than centering on the teammate",
      "gives a sample shape keeping focus on the candidate's own judgment",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },

  // ───────────────────────── failure (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "hr-behavioural-failure-001",
    role: "hr-behavioural",
    topic: "failure",
    level: "fresher",
    question: "\"Tell me about a time you failed.\" Why is claiming to have never really failed the worst possible answer, not the safest one?",
    answer:
      "Claiming no real failure signals either dishonesty (everyone genuinely has failed at something, however small) or a lack of ambition (someone who's never attempted anything hard enough to risk failing), and neither reading helps the candidate — it's the opposite of the safe, risk-free answer it might feel like in the moment. A strong answer names something that genuinely went wrong — not a disguised success story, and not something so trivial it doesn't read as a real failure at all — takes honest ownership of the part that was genuinely the candidate's responsibility, and ends with a specific, checkable lesson or change, not a vague \"I learned to be more careful.\" A sample shape: \"I underestimated how long a project would take and missed an internal deadline — looking back, I should have flagged the risk earlier instead of assuming I'd catch up, and since then I build in an early checkpoint specifically to catch that kind of slippage before it becomes unrecoverable.\"",
    lookFor: [
      "correctly explains why claiming no failure reads as dishonest or unambitious",
      "requires a genuine failure, honest ownership, and a specific resulting change",
      "gives a workable sample shape that meets all three requirements",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-failure-002",
    role: "hr-behavioural",
    topic: "failure",
    level: "mid",
    question: "A candidate's failure story ends with \"I learned to be more careful.\" Why is this ending weak even if the rest of the story is genuine and well told?",
    answer:
      "\"I learned to be more careful\" is vague enough to apply to almost any failure story imaginable, which means it doesn't actually demonstrate that real reflection happened — it sounds like the expected, generic closing line rather than something specific this candidate genuinely took away from this particular situation. A stronger ending names a specific, checkable change in behavior or process: not \"I learned to communicate better\" but \"I now send a short written summary after every verbal agreement with a stakeholder, specifically because that's the exact gap that caused this failure.\" The test a candidate can apply to their own ending: would this exact sentence also work as the ending to a completely different failure story? If yes, it's too generic and needs to be made more specific to what was genuinely learned from this particular situation, not failure in general.",
    lookFor: [
      "correctly explains why a generic ending signals shallow reflection",
      "proposes a specific, checkable behavioral change as the fix",
      "gives a concrete self-test for whether an ending is too generic",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-failure-003",
    role: "hr-behavioural",
    topic: "failure",
    level: "mid",
    question: "What's the difference between a failure that was genuinely the candidate's fault and one driven mostly by circumstances outside their control, and does that difference matter for how the story should be told?",
    answer:
      "It genuinely matters, but not in the direction candidates sometimes assume — a failure driven mostly by outside circumstances isn't automatically a safer or better story, because an answer that reads as entirely \"it wasn't my fault\" misses the chance to demonstrate self-reflection at all, which is usually the real point of the question. The stronger framing for a circumstance-driven failure names the real external factor honestly without dwelling on it, then finds the genuine, smaller piece that was within the candidate's control — what they could have done differently in response to the circumstance, even if the circumstance itself wasn't their doing. For a failure that genuinely was the candidate's own doing, the framing is more direct: own it plainly without over-apologizing, and move quickly to what changed as a result. Either way, the answer needs a genuine piece of self-reflection in it somewhere — a story with literally nothing the candidate could have done differently is a weaker answer than one with a real, honest, specific lesson in it, regardless of how the original failure was caused.",
    lookFor: [
      "correctly explains that external-cause failures aren't automatically safer stories",
      "proposes finding the genuine controllable piece even within a circumstance-driven failure",
      "insists some real self-reflection needs to be present regardless of which type of failure it is",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-failure-004",
    role: "hr-behavioural",
    topic: "failure",
    level: "senior",
    question: "A senior candidate is asked about a failure that affected an entire team or project, not just their own individual work. What makes this harder to answer well than an individual failure story?",
    answer:
      "An individual failure story only has to navigate the candidate's own role and reflection; a team- or project-level failure additionally has to navigate talking honestly about other people's contributions to what went wrong without making the story sound like blame-shifting onto a team the candidate was responsible for leading — a genuinely harder balance to strike, since leadership responsibility means the candidate can't fully separate themselves from decisions that weren't literally their own hands-on work. The stronger framework for this situation explicitly takes ownership at the leadership level — \"as the person leading this, the responsibility for how it went was ultimately mine, even though the specific technical decision was made by someone else on the team\" — rather than either falsely claiming sole individual blame for every detail or distancing from a team failure that happened under the candidate's own leadership. This is a distinctly senior-level skill: owning outcomes at the leadership level without either over-claiming or under-claiming responsibility for the specific details underneath them.",
    lookFor: [
      "correctly explains the added difficulty of narrating others' contributions without blame-shifting",
      "proposes leadership-level ownership framing as the fix",
      "frames this as a genuinely distinct, senior-specific skill",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },

  // ───────────────────────── pressure (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "hr-behavioural-pressure-001",
    role: "hr-behavioural",
    topic: "pressure",
    level: "fresher",
    question: "\"How do you handle pressure?\" Why does a general claim like \"I stay calm under pressure\" fail to answer this well?",
    answer:
      "A general claim about staying calm is unverifiable and could be said by anyone regardless of whether it's true — the interviewer has no way to evaluate it without a real example attached, which is exactly the same gap that weakens a strengths answer with no evidence behind it. The fix is the same framework: name one specific, real situation where pressure was genuinely present, describe concretely what the candidate actually did in the moment (not just how they felt), and end with what happened as a result. A sample shape: \"Before a deadline, I realized a key piece wasn't going to be ready in time — instead of panicking, I broke the remaining work into the two or three things that genuinely mattered most and focused only on those, which meant we delivered the core of what was needed even though one minor piece shipped a day late.\" This demonstrates a real coping mechanism (prioritizing under constraint) rather than just asserting a calm disposition with nothing behind it.",
    lookFor: [
      "correctly identifies the unverifiable-claim problem with a generic answer",
      "proposes a specific real example with concrete actions and a result",
      "gives a workable sample shape demonstrating an actual coping mechanism",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-pressure-002",
    role: "hr-behavioural",
    topic: "pressure",
    level: "mid",
    question: "A candidate is asked to describe a time they had to manage several competing deadlines at once. What framework distinguishes a strong answer from one that just lists what was done?",
    answer:
      "Simply listing tasks completed under pressure (\"I had three things due and I finished all of them\") doesn't actually demonstrate a method — it just restates the situation and the outcome without revealing how the candidate thinks about prioritization, which is usually what this question is really trying to assess. A stronger framework makes the decision-making process visible: how the candidate assessed which deadline mattered most and why, what got consciously deprioritized or communicated as delayed (rather than silently dropped), and how that trade-off was genuinely decided, not just what the final outcome happened to be. A sample shape: \"I had three competing deadlines, so I quickly assessed which had the most downstream impact if delayed, communicated to the other two stakeholders that their items would be a day later with a clear reason, and focused fully on the highest-impact one first — all three landed, but in a sequence I chose deliberately rather than by accident.\" The visible reasoning is what separates this from a plain task list.",
    lookFor: [
      "correctly identifies that simply listing completed tasks doesn't demonstrate a real method",
      "proposes making the prioritization reasoning visible, not just the outcome",
      "gives a concrete sample shape that shows deliberate trade-off reasoning",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-pressure-003",
    role: "hr-behavioural",
    topic: "pressure",
    level: "mid",
    question: "What's a meaningful difference between describing how you handle pressure in general and describing a specific time pressure led you to make a mistake? Why might an interviewer ask for the second version specifically?",
    answer:
      "Describing pressure-handling in general tends to produce a flattering, somewhat idealized self-portrait, since there's no specific inconvenient detail forcing honesty — the candidate controls the framing entirely. Being asked for a time pressure led to an actual mistake removes that control and tests something more specific: whether the candidate can be honest about pressure genuinely getting the better of them at some point, and more importantly, what they changed afterward as a direct result of that specific experience. An interviewer asking for this harder version specifically is often trying to get past a rehearsed, idealized answer and toward something more genuine — the right response is to genuinely have a real example ready (the same preparation principle as the weakness question), naming a real mistake made under pressure honestly, and connecting it to a concrete change in how pressure is handled differently now as a result.",
    lookFor: [
      "correctly explains why the general version allows an idealized, less-honest framing",
      "correctly explains what the harder, specific-mistake version is actually testing for",
      "proposes having a real, prepared example ready, same as the weakness-question preparation",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-pressure-004",
    role: "hr-behavioural",
    topic: "pressure",
    level: "senior",
    question: "A senior candidate is asked how they help their team handle sustained pressure over a long, difficult period, not just a single high-pressure moment. How does this differ from answering about personal pressure management?",
    answer:
      "Personal pressure management is about one person's own coping strategy in a bounded moment; helping a team handle sustained pressure over weeks or months is a leadership and pacing problem, concerned with preventing burnout, maintaining morale, and making sustainable trade-offs over an extended period rather than a single intense push — a genuinely different skill than personal resilience in a short crisis. A strong senior answer names concrete mechanisms beyond just personal example-setting: actively managing scope to keep the sustained demand realistic rather than quietly accepting an unsustainable pace indefinitely, checking in with individual team members specifically about how they're holding up rather than assuming silence means everything is fine, and being willing to push back on further unsustainable demands from above when the team has genuinely reached a limit. This shifts the answer from \"here's how I personally stay calm\" to \"here's how I actively manage a team's sustained capacity over time,\" which is the distinctly leadership-level version of the same underlying question.",
    lookFor: [
      "correctly distinguishes personal pressure coping from team-level sustained-pressure leadership",
      "names concrete mechanisms (scope management, individual check-ins, pushing back upward)",
      "frames this as a distinctly leadership-level skill, not a scaled-up personal answer",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },

  // ───────────────────────── leadership (4: senior) ─────────────────────────
  {
    id: "hr-behavioural-leadership-001",
    role: "hr-behavioural",
    topic: "leadership",
    level: "senior",
    question: "\"Tell me about a time you had to lead through a decision that was unpopular with your team.\" What framework makes this answer credible rather than self-serving?",
    answer:
      "A self-serving version of this story paints the candidate as simply right while the team was simply wrong to resist, which reads as a lack of genuine empathy for the team's reasonable concerns at the time, even if the decision itself turned out well. A credible framework acknowledges the team's resistance as genuinely reasonable given what they knew at the time, explains the specific reasoning behind the decision honestly (including what the candidate did or didn't get right about predicting the outcome), and describes concretely how the unpopularity itself was handled — were concerns actually heard, was the reasoning explained transparently, was there a clear point at which the team would have been told if it was wrong. A sample shape: \"The team had real, valid concerns about [specific worry] — I made the decision anyway because [specific reasoning], but I was explicit that we'd revisit it if [specific signal] showed up within [a defined period], which mattered as much as the decision itself for keeping trust intact.\" Showing the decision-making process, not just defending the outcome, is what makes this credible.",
    lookFor: [
      "correctly identifies self-serving framing as the main failure mode",
      "proposes acknowledging the team's resistance as genuinely reasonable",
      "shows the decision-making and trust-maintaining process, not just the outcome",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "interview" },
  },
  {
    id: "hr-behavioural-leadership-002",
    role: "hr-behavioural",
    topic: "leadership",
    level: "senior",
    question: "\"Describe a time you had to give difficult feedback to someone on your team.\" What's a framework for this that avoids both excessive harshness and vague softening?",
    answer:
      "Vague softening (burying real feedback under so much cushioning language that the actual point gets lost) and excessive harshness (delivering feedback in a way that's accurate but damages trust or motivation unnecessarily) are both common failure modes, and a strong answer demonstrates landing between them deliberately, not accidentally. A workable framework: be specific and concrete about the real behavior and its impact rather than vague or personality-based (\"this specific thing happened, and here's the concrete effect it had\" rather than \"you're not a team player\"), deliver it privately and promptly rather than delayed or in front of others, and pair the critical feedback with a genuine, specific path forward rather than leaving the person with only the criticism. A sample shape: \"I told them directly that [specific behavior] was causing [specific impact], gave a concrete example so it wasn't abstract, and we worked out [specific change] together — they followed through, and it became a non-issue within a few weeks.\" Specificity, privacy, and a genuine path forward are the three concrete elements worth naming.",
    lookFor: [
      "correctly identifies both failure modes (vague softening, excessive harshness)",
      "names the three concrete elements of a workable framework",
      "gives a sample shape demonstrating all three elements together",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "interview" },
  },
  {
    id: "hr-behavioural-leadership-003",
    role: "hr-behavioural",
    topic: "leadership",
    level: "senior",
    question: "A candidate is asked about a time they had to make a decision with incomplete information, under real time pressure. What distinguishes a strong answer about judgment under uncertainty from one that just describes luck?",
    answer:
      "A story where things simply worked out, with no visible reasoning behind the decision, reads as luck rather than judgment, regardless of how good the outcome actually was — the interviewer is trying to assess decision-making process, not just outcomes, since a lucky outcome from poor reasoning doesn't predict future good decisions the way sound reasoning under uncertainty does. A strong answer makes the reasoning process explicit: what information was available and what genuinely wasn't, what assumption had to be made to move forward anyway, how that assumption was chosen deliberately rather than arbitrarily (often by identifying the assumption that was cheapest to be wrong about), and what the plan was if that assumption turned out to be incorrect. A sample shape: \"We didn't have [specific missing information] and couldn't wait for it, so I assumed [specific reasonable assumption] because being wrong about it would have been easy to catch and correct quickly — we moved forward, and while the assumption turned out slightly off, the fact that it was cheap to fix meant it barely cost us anything.\" This shows judgment regardless of whether the specific outcome was good or merely acceptable.",
    lookFor: [
      "correctly distinguishes visible reasoning (judgment) from an unexplained good outcome (luck)",
      "proposes making the assumption-choice reasoning explicit, including why that specific assumption",
      "accepts that a genuinely strong answer doesn't require a perfect outcome, just sound reasoning",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "interview" },
  },
  {
    id: "hr-behavioural-leadership-004",
    role: "hr-behavioural",
    topic: "leadership",
    level: "senior",
    question: "\"Tell me about a time you had to influence a decision you didn't have direct authority over.\" Why does this question matter for senior roles specifically, and what framework works for it?",
    answer:
      "Senior roles, especially ones spanning multiple teams or functions, routinely require getting other people to change direction without any formal authority to simply instruct them to — this question is testing whether the candidate's influence relies on genuine persuasion and relationship-building rather than only on positional authority, which won't always be available in every situation a senior role genuinely faces. A strong framework names the specific people whose buy-in was needed, describes the real approach used to build a genuine case (data, a pilot, a smaller proof point, understanding and addressing their specific concerns rather than just restating one's own position louder), and ends with the concrete outcome of that influence effort. A sample shape: \"I didn't have authority over that team, so instead of just asserting my view, I built a small pilot that addressed their specific concern directly, which gave them something concrete to evaluate rather than an abstract argument — that's what actually shifted the decision, not any formal authority on my part.\" This demonstrates a real influence skill distinct from simply having positional authority to fall back on.",
    lookFor: [
      "correctly explains why influence-without-authority matters specifically for senior, cross-functional roles",
      "proposes naming the specific stakeholders and the genuine persuasion approach used",
      "gives a concrete sample shape showing real influence tactics, not just restated position",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "interview" },
  },

  // ───────────────────────── career-gaps (3: 1 mid, 2 senior) ─────────────────────────
  {
    id: "hr-behavioural-career-gaps-001",
    role: "hr-behavioural",
    topic: "career-gaps",
    level: "mid",
    question: "A candidate has a six-month gap in their work history with no formal role during that time. What's the framework for explaining this without it becoming a red flag?",
    answer:
      "A gap turns into a red flag mostly through how it's explained, not because of the gap on its own — spending several minutes defensively justifying it draws far more attention than the gap itself usually warrants, since most interviewers have seen plenty of legitimate gaps and aren't automatically suspicious unless the framing itself suggests something's being hidden. The framework: state the reason plainly in a sentence or two without over-apologizing, then move straight to whatever the time was actually used for, even if that was modest in scale. A sample shape: \"I took that time for [a brief, factual reason], and during it I [specific thing done, even something small, like a self-directed project or relevant reading] — that's given me a clearer sense of [something relevant to the role].\" How the time gets split between explaining the reason and describing what came of it matters almost as much as the content — a brief, steady account followed by real momentum lands better than a long, apologetic one.",
    lookFor: [
      "correctly explains that defensive over-explaining draws more attention than the gap itself",
      "proposes a brief factual statement followed immediately by forward-looking content",
      "names the time-ratio detail (brief reason, more time on what came of it) as a concrete tactic",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-career-gaps-002",
    role: "hr-behavioural",
    topic: "career-gaps",
    level: "senior",
    question: "A senior candidate has a gap following a layoff from their previous role, not a voluntary departure. How should this be framed differently from a voluntary gap?",
    answer:
      "A layoff is a factual, external event, not a personal failing, and the strongest framing treats it exactly that way — stated plainly and briefly, without the defensiveness or implied apology that would suggest the candidate feels it reflects poorly on them, since a broad layoff affecting many people genuinely often has little to do with any individual's performance. The framework: name the layoff factually in one sentence, without over-explaining the company's reasons or getting pulled into criticizing a former employer, then move to what's been done with the subsequent time, the same forward-looking pivot that works for any gap. A sample shape: \"My role was eliminated in a broader restructuring — since then I've [specific thing done with the time], and I'm genuinely excited about [specific thing about this role] as the next step.\" The key difference from a voluntary gap is simply confidence in the framing: a layoff needs no personal justification at all, only a brief factual statement, since there's nothing personal to actually justify.",
    lookFor: [
      "correctly frames a layoff as factual and external, not a personal failing needing justification",
      "proposes brief, confident framing without over-explaining or criticizing the former employer",
      "correctly distinguishes this from how a voluntary gap would be framed",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-career-gaps-003",
    role: "hr-behavioural",
    topic: "career-gaps",
    level: "senior",
    question: "A senior candidate took a multi-year gap for a reason like caregiving, and is asked directly how they stayed current in their field during that time. What's a strong way to answer this without sounding defensive?",
    answer:
      "Defensiveness here usually comes from treating the question as an accusation that skills have atrophied, when it's more productively treated as a genuine, answerable question about how the candidate maintained relevance — answering it factually and confidently, rather than apologetically, changes the entire tone of the response. A strong framework names specific, concrete things done to stay current, even if modest in scale — courses taken, projects built independently, staying connected to developments in the field through reading or a community, any specific and real activity — rather than a vague, unsupported assurance that \"I kept up with things.\" A sample shape: \"During that time I made a point of [specific concrete activity], and while I wasn't in a formal role, I [specific example showing applied, current knowledge] — I'm confident that gap hasn't left me behind, and this interview is a good chance to show that directly.\" Specificity here does the same work it does everywhere else in this round: it's what separates a reassuring answer from an unsupported claim.",
    lookFor: [
      "reframes the question as answerable rather than accusatory, avoiding defensiveness",
      "proposes specific, concrete activities rather than a vague reassurance",
      "connects this to the general specificity-over-claim principle used throughout this round",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },

  // ───────────────────────── questions-for-panel (3: 1 fresher, 1 mid, 1 senior) ─────────────────────────
  {
    id: "hr-behavioural-questions-for-panel-001",
    role: "hr-behavioural",
    topic: "questions-for-panel",
    level: "fresher",
    question: "\"Do you have any questions for us?\" Why is \"no, I think you've covered everything\" a weak way to end an interview?",
    answer:
      "Answering \"no\" suggests either a lack of genuine curiosity about the role, or insufficient preparation to have thought of anything worth asking — neither is the impression a candidate wants to leave as the literal last thing said in the interview, which tends to stick disproportionately in an interviewer's memory simply because of when it happens. Having two or three genuine, specific questions prepared in advance — about the real day-to-day work, how success in the role is measured, or what a new person typically works on first — demonstrates real engagement and gives the candidate useful information for their own decision at the same time, which is the actual point of the question being asked in the first place, not just a formality to get through. A fresher-appropriate question might be \"what does a typical first project look like for someone starting in this role?\" — specific enough to show real interest, not so broad that it signals no preparation went into thinking of it.",
    lookFor: [
      "correctly explains why declining to ask anything reads poorly",
      "proposes having genuine, specific questions prepared in advance",
      "gives a workable example question appropriate to a fresher's actual information needs",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "cheatsheets" },
  },
  {
    id: "hr-behavioural-questions-for-panel-002",
    role: "hr-behavioural",
    topic: "questions-for-panel",
    level: "mid",
    question: "What distinguishes a genuinely useful question to ask an interview panel from one that sounds good but doesn't really help the candidate decide anything?",
    answer:
      "A question that sounds polished but is purely performative — asked mainly to seem engaged rather than because the answer would genuinely change the candidate's own thinking about the role — doesn't genuinely serve the candidate's real interest in making a good decision, even if it lands fine in the moment. A genuinely useful question is one where the candidate would genuinely act differently depending on the answer: asking specifically how success is measured in the first six months, or what the biggest challenge the team is currently facing is, gives information that could meaningfully shape whether this role is a good fit, not just a safe, generic question like \"what do you like about working here\" that rarely produces an answer the candidate can actually use. The practical test: before asking a prepared question, consider whether a surprising answer to it would change anything about how the candidate feels about the role — if not, it's probably more performative than useful.",
    lookFor: [
      "correctly distinguishes performative questions from genuinely decision-relevant ones",
      "gives concrete examples of each category",
      "proposes a practical test for evaluating a prepared question's real usefulness",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "cheatsheets" },
  },
  {
    id: "hr-behavioural-questions-for-panel-003",
    role: "hr-behavioural",
    topic: "questions-for-panel",
    level: "senior",
    question: "What questions should a senior candidate ask that a more junior candidate typically wouldn't think to ask, and why do they matter more at this level?",
    answer:
      "A senior candidate is usually evaluating fit at a structural level, not just role content, which calls for questions a junior candidate often hasn't accumulated enough experience to know to ask yet — questions about how decisions actually get made across the organization when priorities conflict, how much real autonomy comes with the role's stated scope versus how much is formally delegated but informally second-guessed, or what's genuinely changed (not just officially announced) in the organization's priorities over the past year or two. These matter more at senior level because a senior hire's success depends heavily on organizational fit and real decision-making authority in ways a more junior role's success often doesn't — a junior hire mostly needs clear enough tasks and reasonable support, while a senior hire needs the real structural conditions to be right for them to do the job as described. Asking about this directly, rather than assuming the formal role description reflects the real day-to-day reality, is exactly the kind of due diligence a senior candidate is expected to have done before accepting an offer.",
    lookFor: [
      "proposes concrete structural/organizational questions beyond role-content questions",
      "correctly explains why organizational fit matters more at senior level",
      "frames this as genuine due diligence, not just a courtesy question to ask",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "cheatsheets" },
  },

  // ───────────────────────── ai-era (4: 1 fresher, 2 mid, 1 senior) ─────────────────────────
  {
    id: "hr-behavioural-ai-era-001",
    role: "hr-behavioural",
    topic: "ai-era",
    level: "fresher",
    question: "A candidate used an AI tool to help draft and polish their résumé and cover letter. Is that something to mention in an interview, and how should it be framed if asked directly?",
    answer:
      "Using an AI tool to help with wording, formatting, or structuring a résumé is a reasonable, honest use of an available tool, similar to using a spell-checker or getting feedback from a mentor on a draft — it isn't something that needs to be proactively confessed as if it were a secret, but if asked directly, the honest answer is simply confirming it and explaining how it was used. The framing that matters is distinguishing 'used a tool to help express my real experience more clearly' from 'used a tool to fabricate or exaggerate experience I don't actually have' — the first is a reasonable, honest use of available help; the second is a real problem regardless of which tool was used to produce it. If asked, answering plainly — \"I used it to help tighten up the wording, but everything on there reflects real projects and experience I can talk through in detail\" — is both honest and demonstrates the underlying substance is genuinely there to back it up.",
    lookFor: [
      "correctly distinguishes honest tool-assisted polishing from fabrication",
      "frames this as not requiring pre-emptive confession, but honest if asked directly",
      "proposes a concrete honest framing if the question comes up",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "fundamentals" },
  },
  {
    id: "hr-behavioural-ai-era-002",
    role: "hr-behavioural",
    topic: "ai-era",
    level: "mid",
    question: "A candidate practiced extensively with an AI mock-interview tool before a real interview, and a question comes up that's nearly identical to one the AI tool asked. How should the candidate's answer differ from simply reciting the practiced response?",
    answer:
      "Reciting a memorized response verbatim tends to sound memorized — a flatter delivery, less natural pausing, phrasing that doesn't quite fit the specific way the real interviewer asked the question — which interviewers pick up on more often than candidates expect, and it can read as less genuine even when the underlying content is completely true and reasonable. The more effective use of that practice is internalizing the structure and the real content (the genuine STAR example, the real reasoning) deeply enough to deliver it fresh, adapting naturally to the specific phrasing and follow-up direction of the real question, rather than replaying a fixed script word for word. Practicing with an AI tool is genuinely useful for building comfort with structure and for identifying weak spots in a draft answer — the value is in that preparation and refinement process, not in producing a final script meant to be delivered unchanged regardless of how the real question is actually phrased.",
    lookFor: [
      "correctly explains why verbatim recitation tends to sound memorized and read as less genuine",
      "proposes internalizing structure and content rather than memorizing a fixed script",
      "frames AI practice as useful for the preparation process, not for producing a final fixed script",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-ai-era-003",
    role: "hr-behavioural",
    topic: "ai-era",
    level: "mid",
    question: "An interviewer asks a candidate directly how they use AI tools in their real work, expecting an honest answer rather than a defensive one. What makes an honest answer here land well versus poorly?",
    answer:
      "A defensive answer — insisting on barely using AI tools at all, out of a worry that admitting real use somehow signals less genuine capability — tends to land poorly, since most interviewers today reasonably expect some real AI tool use and are more interested in judging it than in hearing it denied outright. A strong, honest answer names specific, real use cases (drafting a first pass of something, getting unstuck on a specific problem, generating test cases) and, just as importantly, describes what's specifically checked or verified before trusting the output, which is exactly the judgment interviewers are actually trying to assess — not whether the tool was used, but whether it was used with real discernment about where it helps and where it needs real scrutiny. A sample shape: \"I use it regularly for [specific real use case], but I always [specific verification habit] before relying on the output — it's a real speed boost, but I treat it the same way I'd treat a first draft from a colleague I haven't worked with before.\" This answers the real question being asked, which is about judgment, not usage frequency.",
    lookFor: [
      "correctly explains why a defensive 'I barely use it' answer tends to land poorly",
      "proposes naming specific real use cases plus concrete verification habits",
      "correctly identifies that the real question being assessed is judgment, not usage frequency",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
  {
    id: "hr-behavioural-ai-era-004",
    role: "hr-behavioural",
    topic: "ai-era",
    level: "senior",
    question: "A senior candidate is asked how they'd think about their team's use of AI tools if they were leading one — not their own personal use, but a team-level policy question. What distinguishes a thoughtful senior answer here?",
    answer:
      "A personal-use answer describes individual habits; a team-leadership answer needs to address genuinely different concerns — consistency of quality and judgment across people with varying levels of AI-tool experience, where sensitive data can and can't safely be shared with external tools, and how the team collectively verifies AI-assisted work rather than relying on each individual's own discipline alone, which inevitably varies across a team of different people with different habits. A thoughtful senior answer names concrete policy-level thinking: establishing clear, specific guidelines about what can and can't be shared with external tools, building verification habits into the team's real process rather than trusting everyone to self-regulate consistently, and treating this as an evolving area that needs periodic revisiting as both the tools and the team's understanding of them mature, rather than a policy set once and never reconsidered. This shows the candidate thinking at the level the question is actually asking about — leading and governing a team's practice, not just describing personal comfort with a tool.",
    lookFor: [
      "correctly distinguishes team-leadership-level concerns from personal-use habits",
      "names concrete policy-level considerations (data sharing, consistent verification)",
      "frames this as an evolving area needing periodic revisiting, not a one-time fixed policy",
    ],
    lesson: { academy: "education", technology: "hr-interview", section: "intermediate" },
  },
];
