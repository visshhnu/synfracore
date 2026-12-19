// Home Health — "HR round" (9 generic items). Converted from
// docs/source-material/prep-workbooks/home-health/build/content_hh3.py (HR),
// 2026-12-19; this file is now the source. Generic only: the sample
// candidate and both companies are fictional, and every personal fact is a
// [your …] placeholder (no personal data; check:prep runs the denylist).
import type { PrepSection } from "../types";
import { authorReviewed } from "./sources";

const REVIEWED = authorReviewed("Generic interview advice; no facts that change.");

export const hrRound: PrepSection = {
  slug: "hr-round",
  title: "HR round",
  intro: "Prepare your own facts. The sample candidate is fictional: use it as a model, then replace every detail with your own.",
  items: [
    {
      id: "hr01", type: "qa", level: "Basic", tags: ["hr","sample"],
      title: "Sample candidate (use as a model, then replace every detail with your own)",
      answer: "Sample candidate (fictional): 3 years in US home health coding at two fictional SynfraCore companies: SynfraCore Health Partners Pvt Ltd (home health coder, first 18 months) and SynfraCore Coding Services Pvt Ltd (coder + OASIS/POC review, last 18 months). Fill in your own facts: [your name] · [your total experience] · [your companies, roles and dates] · [your certification and month/year] · [your current CTC] · [your take-home] · [your expected CTC] · [your notice period]. Never copy the sample candidate's details into a real interview.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "hr02", type: "qa", level: "Basic", tags: ["hr"],
      title: "Your quick facts (prepare these before any interview)",
      answer: "Name exactly as on the resume · total experience in years and months · each company, role and dates (must match relieving letters) · notice period or relieving date · the work you did (coding, OASIS review, POC review) · certification and month/year · current CTC (yearly, from payslip/offer letter) and take-home · expected salary and your lowest acceptable number.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "hr03", type: "qa", level: "Basic", tags: ["hr"],
      title: "Tell me about yourself (about 1 minute)",
      answer: "Say 5 points, not memorised words: name + total experience → companies in order → what you did (coding, OASIS, POC, SDOH) → certification → notice period and the role you want next.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "hr04", type: "qa", level: "Basic", tags: ["hr","salary"],
      title: "What is your current and expected salary?",
      answer: "Know both: current CTC [your current CTC] and take-home [your take-home]. Give the expected figure ([your expected CTC]) as a % hike and as a number. If they say it's high, restate your experience, certification and joining date, and say you're open to discussion if the role and growth are good.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "hr05", type: "qa", level: "Basic", tags: ["hr"],
      title: "Why did you leave? Why is there a gap?",
      answer: "One true, positive line each. Never complain about a past company. For a gap, say what you did to stay current (practice, guideline updates, certification).",
      sources: [], verification: REVIEWED,
    },
    {
      id: "hr06", type: "qa", level: "Basic", tags: ["hr"],
      title: "Strengths, weakness, why hire you?",
      answer: "Strength with one real example (e.g. a missing bleeding precaution you flagged). Weakness that you already fixed (e.g. using a checklist). Why hire: the three parts of home health you can do, certification, joining date.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "hr07", type: "qa", level: "Basic", tags: ["hr"],
      title: "Target, accuracy, shift, 2-year plan, your questions",
      answer: "Give real numbers for daily target and accuracy and how they were measured. Decide your shift answer in advance. 2 years: QA or senior coder and one more certification. Ask: which EMR/encoder, coding only or coding + OASIS/POC, daily target and quality benchmark.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "hr08", type: "qa", level: "Basic", tags: ["hr","documents"],
      title: "Documents to keep ready",
      answer: "Resume (2 copies) · relieving and experience letters · last 3 payslips and offer letter · certification certificate · education certificates · ID proof and photos. All dates must match the letters.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "hr09", type: "qa", level: "Basic", tags: ["hr"],
      title: "Before the interview: research the company",
      answer: "Find out what the company's coding team does (home health, radiology, RCM, risk adjustment) and ask HR early which role this is, so you prepare the right topics.",
      sources: [], verification: REVIEWED,
    },
  ],
};
