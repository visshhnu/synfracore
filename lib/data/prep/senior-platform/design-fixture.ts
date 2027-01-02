// PREP19 design fixture: the only source of numbers in the design section.
// Every number in design.ts prose is either here (input or derived below) or
// one of the rubric's small counting numbers (steps 1-6, scores 0-2).
// test:prep-senior-platform fails on any other number in that section.
// All scenarios are fictional: "a bank", "a telecom operator", "a retailer".

const idp = { teams: 40, namespacesPerTeam: 3, clusters: 2 };
const ci = { services: 200, buildsPerDay: 900, p95BuildMin: 12, targetMin: 8 };
const gitops = { clusters: 12, envs: 3, apps: 150 };
const tf = { accounts: 30, stateFilesBefore: 1, resources: 4000 };
const obs = { services: 500, seriesPerPod: 800, podsPerService: 6, retentionDays: 15, logGbPerDay: 300 };
const upgrade = { clusters: 8, nodesPerCluster: 20, surge: 1 };
const migrate = { vms: 60, releasesPerYear: 4 };
const dr = { rtoMin: 30, rpoMin: 5, regions: 2, peakRps: 1200 };
const supply = { images: 350, criticalCves: 0 };
const preview = { prsOpen: 80, hoursAlive: 48, capPerEnvCpu: 2 };
const cost = { nodes: 120, avgCpuUsedPct: 22, avgCpuRequestedPct: 70 };
const clusterDr = { rtoHours: 4, etcdBackupHours: 6 };
const network = { zones: 3 };
const batch = { filesPerHour: 2000, maxLagMin: 15, workersMax: 50 };
const secrets = { clusters: 10, rotationDays: 90 };

export const F = {
  idp: { ...idp, namespaces: idp.teams * idp.namespacesPerTeam },
  ci: { ...ci, buildsPerHourPeak: Math.round((ci.buildsPerDay / 10) * 2) },
  gitops: { ...gitops, appInstances: gitops.apps * gitops.envs },
  tf,
  obs: {
    ...obs,
    pods: obs.services * obs.podsPerService,
    activeSeries: obs.services * obs.podsPerService * obs.seriesPerPod,
    logTbRetained: (obs.logGbPerDay * obs.retentionDays) / 1000,
  },
  upgrade: { ...upgrade, nodes: upgrade.clusters * upgrade.nodesPerCluster },
  migrate,
  dr: { ...dr, peakRpm: dr.peakRps * 60 },
  supply,
  preview: { ...preview, cpuCapTotal: preview.prsOpen * preview.capPerEnvCpu },
  cost: { ...cost, idleRequestedPct: cost.avgCpuRequestedPct - cost.avgCpuUsedPct },
  clusterDr,
  network,
  batch: { ...batch, filesPerMin: Math.round(batch.filesPerHour / 60) },
  secrets,
  // Numbers the scenarios name that are not inputs: percentiles and the
  // "rule of" counts used in answers.
  words: { p95: 95, p99: 99, nines: 99.9, ocp: 4.18 },
};

/** Every number in the fixture, as the strings the page may print. */
export function fixtureNumbers(): Set<string> {
  const out = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === "number") { out.add(String(v)); out.add(v.toLocaleString("en-US")); }
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(F);
  return out;
}
