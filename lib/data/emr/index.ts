import type { EmrCase } from "./types";
import case01 from "./cases/case-01";
import case02 from "./cases/case-02";
import case03 from "./cases/case-03";
import case04 from "./cases/case-04";
import case05 from "./cases/case-05";
import case06 from "./cases/case-06";
import case07 from "./cases/case-07";
import case08 from "./cases/case-08";
import case09 from "./cases/case-09";
import case10 from "./cases/case-10";

export const emrCases: EmrCase[] = [
  case01, case02, case03, case04, case05, case06, case07, case08, case09, case10,
];

export function getEmrCase(id: string): EmrCase | undefined {
  return emrCases.find((c) => c.id === id);
}

export { ABBREVIATION_GLOSSARY } from "./types";
export type { EmrCase, AnswerCode, SecondaryAnswerCode, CommonMistake } from "./types";
