import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MAX_TITLE_LENGTH,
  mapSeverity,
  splitByExisting,
  toCandidates,
  truncateTitle,
} from "../../src/securityAgent/mapping.js";
import { parseReport, type ReportFinding } from "../../src/securityAgent/report.js";
import type { TargetRepo } from "../../src/securityAgent/targetUrl.js";

const target: TargetRepo = {
  owner: "opendiamonds",
  repo: "juice-shop",
  url: "https://github.com/opendiamonds/juice-shop",
};
const today = new Date(2026, 11, 14, 12, 0, 0);

function findings(name: string): ReportFinding[] {
  const text = readFileSync(new URL(`../fixtures/security-agent/${name}`, import.meta.url), "utf8");
  const r = parseReport(text);
  if (!r.ok) throw new Error("fixture invalid");
  return r.findings;
}

describe("toCandidates（FR4.9、FR4.11）", () => {
  it("每筆 finding 成為待分級、來源 AWS Security Agent 的新發現漏洞", () => {
    const [c] = toCandidates(findings("list-findings-juice-shop.json"), target, today);
    expect(c).toMatchObject({
      title: "New GET /rest/basket/:id/summary lacks basket ownership check (IDOR/BOLA)",
      affectedSystem: "juice-shop",
      severity: "High",
      exposed: "unknown",
      exploitAvailable: "unknown",
      source: "AWS Security Agent",
      status: "新發現",
      dedupKey: "aws-security-agent:opendiamonds/juice-shop:f-00000000-0000-4000-8000-000000000001",
    });
    expect(c?.discoveredOn).toMatch(/^2026-12-1[34]$/);
  });

  it("3 筆 finding 對應 3 個候選，嚴重度一一對應（AC1.7.1）", () => {
    const cs = toCandidates(findings("list-findings-three.json"), target, today);
    expect(cs.map((c) => c.severity)).toEqual(["Critical", "Medium", "Low"]);
  });

  it("標題中的 HTML 原樣保留為文字，跳脫交給畫面（NFR4）", () => {
    const cs = toCandidates(findings("list-findings-three.json"), target, today);
    expect(cs[2]?.title.startsWith("<script>")).toBe(true);
  });

  it("只匯入 ACTIVE，同一報告中重複的 finding 只算一次", () => {
    const base: ReportFinding = {
      findingId: "f-1",
      name: "A",
      status: "ACTIVE",
      riskLevel: "HIGH",
      createdAt: "2026-12-14T00:00:00Z",
    };
    const cs = toCandidates(
      [base, { ...base }, { ...base, findingId: "f-2", status: "RESOLVED" }],
      target,
      today,
    );
    expect(cs).toHaveLength(1);
  });

  it("createdAt 無法解析時用今天", () => {
    const [c] = toCandidates(
      [{ findingId: "f-1", name: "A", status: "ACTIVE", createdAt: "not-a-date" }],
      target,
      today,
    );
    expect(c?.discoveredOn).toBe("2026-12-14");
  });
});

describe("mapSeverity", () => {
  it("不認得或沒有嚴重度時為 null，由人補上", () => {
    expect(mapSeverity("INFORMATIONAL")).toBeNull();
    expect(mapSeverity(undefined)).toBeNull();
    expect(mapSeverity("critical")).toBe("Critical");
  });
});

describe("truncateTitle", () => {
  it("超過 200 字截斷並加「…」，換行壓成空白", () => {
    const long = "漏".repeat(MAX_TITLE_LENGTH + 10);
    const t = truncateTitle(long);
    expect(Array.from(t)).toHaveLength(MAX_TITLE_LENGTH + 1);
    expect(t.endsWith("…")).toBe(true);
    expect(truncateTitle("a\n  b")).toBe("a b");
  });
});

describe("splitByExisting（AC1.6.3、AC1.7.2 去重）", () => {
  it("已存在的去重鍵不再建立", () => {
    const cs = toCandidates(findings("list-findings-three.json"), target, today);
    const { toCreate, existing } = splitByExisting(cs, new Set([cs[0]!.dedupKey]));
    expect(toCreate).toHaveLength(2);
    expect(existing).toHaveLength(1);
  });

  it("同一份報告再上傳一次，新增 0 筆", () => {
    const cs = toCandidates(findings("list-findings-three.json"), target, today);
    const { toCreate } = splitByExisting(cs, new Set(cs.map((c) => c.dedupKey)));
    expect(toCreate).toHaveLength(0);
  });
});
