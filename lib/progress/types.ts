// G0 — learner progress that follows the user. Shared shapes for the
// client hook, the API routes and the pure helpers (validate/merge/stats).
// Nothing here touches the network, the DOM or the database.

export const RESULT_KINDS = ["emr", "daily", "interview", "practice-set", "question-bank"] as const;
export type ResultKind = (typeof RESULT_KINDS)[number];

/** Activity types a client may send with `type: "activity"`. Server-side
 * writes (lesson_completed, practice_completed) are recorded by the route
 * itself and are not accepted from the body. */
export const CLIENT_ACTIVITY_TYPES = ["lesson_viewed"] as const;
export type ClientActivityType = (typeof CLIENT_ACTIVITY_TYPES)[number];

export type SectionRef = { academy: string; technology: string; section: string };

export type SectionBody = SectionRef & { type: "section"; completed: boolean };

/** `detail` holds sub-scores only: short camelCase keys, finite numbers or
 * booleans. Never free text from the user. */
export type ResultDetail = Record<string, number | boolean>;

export type ResultBody = {
  type: "result";
  kind: ResultKind;
  itemId: string;
  score: number;
  total: number;
  detail?: ResultDetail;
  /** Optional idempotency key: a second row with the same ref is ignored. */
  clientRef?: string;
};

export type ActivityBody = SectionRef & { type: "activity"; activityType: ClientActivityType };

export type ProgressBody = SectionBody | ResultBody | ActivityBody;

export type SyncResult = Omit<ResultBody, "type" | "clientRef"> & { clientRef: string };
export type SyncBody = { sections: SectionRef[]; results: SyncResult[] };

export const MAX_BODY_BYTES = 4 * 1024;
export const MAX_SYNC_BODY_BYTES = 512 * 1024;
export const SYNC_ROW_CAP = 2000;
