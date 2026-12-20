// Phase 8: is a path unit done in THIS browser? Reads only keys that already
// exist: lesson and prep ticks (G0, written back from the account by
// ProgressSync for a signed-in learner), Practice EMR case state, and the
// /practice best score. No network.
import { SECTION_PREFIX } from "@/lib/progress/local";
import { readPracticeBest } from "@/lib/progress/practiceLocal";

const EMR_PREFIX = "synfracore-emr-practice:";

export function localIsDone(key: string): boolean {
  try {
    if (key.startsWith("emr:")) {
      const st = JSON.parse(window.localStorage.getItem(EMR_PREFIX + key.slice(4)) ?? "null");
      return Number(st?.attempts) > 0;
    }
    if (key.startsWith("set:")) return readPracticeBest(key.slice(4)) !== null;
    const parts = key.split("|");
    if (parts.length !== 3) return false;
    return window.localStorage.getItem(`${SECTION_PREFIX}${parts[0]}_${parts[1]}_${parts[2]}`) === "1";
  } catch {
    return false;
  }
}
