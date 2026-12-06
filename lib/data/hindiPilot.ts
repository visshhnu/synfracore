// Phase D4: the 8 hand-written Hindi pilot pages (CC-TASK-PHASE-D4). Single
// source of truth for which /learn chapters have a `.hi.md` twin — read by
// the /hi route (generateStaticParams + metadata), the English chapter
// page's "हिंदी में पढ़ें" link, the 3 board pages' Hindi-pages note, the
// sitemap, and scripts/check-hindi-pages.mjs. Hand-maintained (not
// generated) — this is a one-off pilot of exactly 8 pages, not a registry
// pattern meant to scale the way lib/content/index.ts does.
//
// hiTitle/hiDescription are explicit (not derived from the English title)
// so their length can be controlled directly — hiTitle must stay <= 47
// grapheme clusters (checked by scripts/check-hindi-pages.mjs via
// Intl.Segmenter, same rule the task sets for English SEO titles).
export type HindiPilotPage = {
  board: string;
  subject: string;
  chapter: string;
  hiTitle: string;
  hiDescription: string;
};

export const hindiPilotPages: HindiPilotPage[] = [
  {
    board: "railway",
    subject: "exam-guide",
    chapter: "rrb-ntpc-pattern",
    hiTitle: "RRB NTPC परीक्षा पैटर्न (CBT 1 और CBT 2)",
    hiDescription: "RRB NTPC CBT 1 और CBT 2 का सेक्शन-वाइज मार्क्स, समय, और नेगेटिव मार्किंग — हिंदी में पूरी जानकारी।",
  },
  {
    board: "railway",
    subject: "exam-guide",
    chapter: "rrb-group-d-pattern",
    hiTitle: "RRB Group D परीक्षा पैटर्न — हिंदी में",
    hiDescription: "RRB Group D के CBT पैटर्न, जनरल साइंस वेटेज, और PET/DV/मेडिकल स्टेज — हिंदी में समझाया गया।",
  },
  {
    board: "railway",
    subject: "exam-guide",
    chapter: "negative-marking-strategy",
    hiTitle: "RRB के लिए नेगेटिव मार्किंग की रणनीति",
    hiDescription: "RRB, SSC GD, तेलंगाना PWT, और CTET में गेस करने का सही गणित — हिंदी में।",
  },
  {
    board: "teaching",
    subject: "exam-guide",
    chapter: "ctet-pattern",
    hiTitle: "CTET परीक्षा पैटर्न (पेपर 1 और पेपर 2)",
    hiDescription: "CTET पेपर 1 और पेपर 2 का सेक्शन-वाइज मार्क्स, और नेगेटिव मार्किंग न होने की वजह — हिंदी में।",
  },
  {
    board: "teaching",
    subject: "child-development-pedagogy",
    chapter: "learning-theories",
    hiTitle: "लर्निंग थियोरीज़: पियाजे, वायगोत्स्की, कोहलबर्ग",
    hiDescription: "पियाजे की स्टेज, वायगोत्स्की का ZPD, कोहलबर्ग के मोरल स्टेज — हिंदी में CTET के लिए।",
  },
  {
    board: "teaching",
    subject: "child-development-pedagogy",
    chapter: "child-development-principles",
    hiTitle: "चाइल्ड डेवलपमेंट: सिद्धांत और स्टेज",
    hiDescription: "ग्रोथ बनाम डेवलपमेंट, हेरेडिटी और एनवायरनमेंट, डेवलपमेंट की स्टेज — हिंदी में।",
  },
  {
    board: "police",
    subject: "exam-guide",
    chapter: "ssc-gd-pattern",
    hiTitle: "SSC GD कॉन्स्टेबल परीक्षा पैटर्न",
    hiDescription: "SSC GD कॉन्स्टेबल CBE का सेक्शन-वाइज मार्क्स, समय, और +2/-0.25 मार्किंग स्कीम — हिंदी में।",
  },
  {
    board: "railway",
    subject: "general-science",
    chapter: "physics-basics",
    hiTitle: "RRB Group D के लिए फिज़िक्स बेसिक्स",
    hiDescription: "मोशन, फोर्स, वर्क-एनर्जी, इलेक्ट्रिसिटी, और लाइट — क्लास 10 लेवल पर, हिंदी में।",
  },
];

export function findHindiPilotPage(board: string, subject: string, chapter: string): HindiPilotPage | undefined {
  return hindiPilotPages.find((p) => p.board === board && p.subject === subject && p.chapter === chapter);
}

export function hasHindiPilotPage(board: string, subject: string, chapter: string): boolean {
  return findHindiPilotPage(board, subject, chapter) !== undefined;
}

// Pages for a given board, grouped the way the 3 board pages (/learn/railway,
// /learn/teaching, /learn/police) need for their "कुछ पेज अब हिंदी में भी" line.
export function hindiPilotPagesForBoard(board: string): HindiPilotPage[] {
  return hindiPilotPages.filter((p) => p.board === board);
}
