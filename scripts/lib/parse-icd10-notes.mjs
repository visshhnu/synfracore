// Parses CMS's FY2027 ICD-10-CM tabular XML (icd10cm-tabular_-2027.xml, from
// the "Code Tables, Tabular and Index" ZIP) into a map of
// dotted-code -> { useAdditionalCode: Group[], codeFirst: Group[] }, where
// each Group is the list of <note> texts under ONE <useAdditionalCode>/
// <codeFirst> tag instance (own code's tag, or an ancestor category's).
// Used by scripts/validate-interview-bank.mjs's instructional-notes guard
// (IP-6 review round 3).
//
// The per-instance grouping matters: a group with exactly one note is
// almost always a specific, unconditional companion requirement (e.g.
// Z47.1's own "code to identify the joint (Z96.6-)"). A group with
// several notes is a disjunctive list of alternatives — e.g. E11's
// inherited "insulin (Z79.4) / oral antidiabetic drugs (Z79.84) /
// injectable non-insulin antidiabetic drugs (Z79.85)" — only one of which
// would ever apply to a real patient, so the validator treats a multi-
// note group as informational rather than something a specific chart must
// satisfy. Flattening every group into one array (an earlier version of
// this parser did this) loses that distinction and produces false
// positives on every conditional/alternative-list note.
//
// Hand-rolled rather than pulling in an XML library: the schema is a
// simple nesting of <diag> elements (name, desc, note blocks, then
// nested child <diag> elements), which a single-pass tag tokenizer
// walking an explicit stack handles correctly for the two note types
// this guard cares about, without needing a general-purpose DOM.

import { readFileSync } from "node:fs";

const NOTE_TAGS = new Set(["useAdditionalCode", "codeFirst"]);

export function parseIcd10Notes(xmlPath) {
  const xml = readFileSync(xmlPath, "utf8");
  const tagRe = /<(\/?)([a-zA-Z0-9_.]+)(?:\s[^>]*)?>|([^<]+)/g;

  const result = new Map(); // code -> { useAdditionalCode: Group[], codeFirst: Group[] }
  const diagStack = []; // [{ code, own: { useAdditionalCode: Group[], codeFirst: Group[] } }]
  let insideName = false;
  let insideNoteTag = null; // the note-type tag we're currently inside, or null
  let insideNoteElement = false;
  let currentGroup = null; // the Group (string[]) being filled for the current note tag instance
  let textBuf = "";

  let m;
  while ((m = tagRe.exec(xml)) !== null) {
    const [, closing, tag, textChunk] = m;

    if (textChunk !== undefined) {
      if (insideName || (insideNoteTag && insideNoteElement)) textBuf += textChunk;
      continue;
    }

    if (tag === "diag") {
      if (!closing) {
        diagStack.push({ code: null, own: { useAdditionalCode: [], codeFirst: [] } });
      } else {
        const node = diagStack.pop();
        if (node && node.code) {
          const combined = { useAdditionalCode: [], codeFirst: [] };
          for (const anc of diagStack) {
            combined.useAdditionalCode.push(...anc.own.useAdditionalCode);
            combined.codeFirst.push(...anc.own.codeFirst);
          }
          combined.useAdditionalCode.push(...node.own.useAdditionalCode);
          combined.codeFirst.push(...node.own.codeFirst);
          result.set(node.code, combined);
        }
      }
      continue;
    }

    if (tag === "name") {
      if (!closing) {
        insideName = true;
        textBuf = "";
      } else {
        insideName = false;
        const text = textBuf.trim();
        textBuf = "";
        if (text && diagStack.length > 0) diagStack[diagStack.length - 1].code = text;
      }
      continue;
    }

    if (NOTE_TAGS.has(tag)) {
      if (!closing) {
        insideNoteTag = tag;
        currentGroup = [];
      } else {
        if (currentGroup && currentGroup.length > 0 && diagStack.length > 0) {
          diagStack[diagStack.length - 1].own[insideNoteTag].push(currentGroup);
        }
        insideNoteTag = null;
        currentGroup = null;
      }
      continue;
    }

    if (tag === "note" && insideNoteTag) {
      if (!closing) {
        insideNoteElement = true;
        textBuf = "";
      } else {
        insideNoteElement = false;
        const text = textBuf.trim();
        textBuf = "";
        if (text && currentGroup) currentGroup.push(text);
      }
      continue;
    }
  }

  return result;
}
