/**
 * finding → 待匯入漏洞的對應與去重（FR4.9、FR4.11）。
 * 匯入的漏洞一律：來源「AWS Security Agent」、狀態「新發現」、待分級
 * （曝露與攻擊程式為「未判斷」）。寫入資料庫在骨架完成後接上。
 */
import type { ReportFinding } from "./report.js";
import type { TargetRepo } from "./targetUrl.js";

export type Severity = "Critical" | "High" | "Medium" | "Low";

export const SECURITY_AGENT_SOURCE = "AWS Security Agent";
export const MAX_TITLE_LENGTH = 200;

export interface VulnImportCandidate {
  title: string;
  affectedSystem: string;
  /** 報告沒有可用的嚴重度時為 null，由人補上 */
  severity: Severity | null;
  exposed: "unknown";
  exploitAvailable: "unknown";
  /** YYYY-MM-DD，本機日曆日 */
  discoveredOn: string;
  source: typeof SECURITY_AGENT_SOURCE;
  status: "新發現";
  /** 去重鍵：目標 repo + finding 識別碼 */
  dedupKey: string;
}

const SEVERITY_MAP: Readonly<Record<string, Severity>> = {
  CRITICAL: "Critical",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};

export function mapSeverity(riskLevel: string | undefined): Severity | null {
  if (!riskLevel) return null;
  return SEVERITY_MAP[riskLevel.toUpperCase()] ?? null;
}

export function truncateTitle(name: string): string {
  const oneLine = name.replace(/\s+/g, " ").trim();
  const chars = Array.from(oneLine);
  if (chars.length <= MAX_TITLE_LENGTH) return oneLine;
  return chars.slice(0, MAX_TITLE_LENGTH).join("") + "…";
}

/** ISO 時間轉成本機日曆日；無法解析時用 today。 */
export function toLocalDate(iso: string, today: Date): string {
  const parsed = new Date(iso);
  const d = Number.isNaN(parsed.getTime()) ? today : parsed;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function dedupKeyFor(target: TargetRepo, findingId: string): string {
  return `aws-security-agent:${target.owner.toLowerCase()}/${target.repo.toLowerCase()}:${findingId}`;
}

/** 只匯入 status 為 ACTIVE 的 finding。 */
export function toCandidates(
  findings: readonly ReportFinding[],
  target: TargetRepo,
  today: Date,
): VulnImportCandidate[] {
  const seen = new Set<string>();
  const out: VulnImportCandidate[] = [];
  for (const f of findings) {
    if (f.status.toUpperCase() !== "ACTIVE") continue;
    const dedupKey = dedupKeyFor(target, f.findingId);
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    out.push({
      title: truncateTitle(f.name),
      affectedSystem: target.repo,
      severity: mapSeverity(f.riskLevel),
      exposed: "unknown",
      exploitAvailable: "unknown",
      discoveredOn: toLocalDate(f.createdAt, today),
      source: SECURITY_AGENT_SOURCE,
      status: "新發現",
      dedupKey,
    });
  }
  return out;
}

/** 依既有的去重鍵分成「新增」與「已存在」。 */
export function splitByExisting(
  candidates: readonly VulnImportCandidate[],
  existingKeys: ReadonlySet<string>,
): { toCreate: VulnImportCandidate[]; existing: VulnImportCandidate[] } {
  const toCreate: VulnImportCandidate[] = [];
  const existing: VulnImportCandidate[] = [];
  for (const c of candidates) (existingKeys.has(c.dedupKey) ? existing : toCreate).push(c);
  return { toCreate, existing };
}
