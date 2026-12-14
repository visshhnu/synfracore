export declare const EXCLUDE: RegExp[];
export declare const BUILD_ID_RE: RegExp;
export declare function computeBuildIdDetails(root?: string): { id: string; files: string[] };
export declare function computeBuildId(root?: string): string;
export declare function resolveBuildId(root?: string): string;
