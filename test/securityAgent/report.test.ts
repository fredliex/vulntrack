import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MAX_REPORT_BYTES, parseReport } from "../../src/securityAgent/report.js";

const fixture = (name: string) =>
  readFileSync(new URL(`../fixtures/security-agent/${name}`, import.meta.url), "utf8");

describe("parseReport（AC1.7.3、AC1.7.4）", () => {
  it("解析 list-findings 格式：Lab 實際找到的 1 筆", () => {
    const r = parseReport(fixture("list-findings-juice-shop.json"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.findings).toHaveLength(1);
    expect(r.findings[0]?.riskLevel).toBe("HIGH");
  });

  it("解析 3 筆虛構 finding", () => {
    const r = parseReport(fixture("list-findings-three.json"));
    expect(r.ok && r.findings.length).toBe(3);
  });

  it("不是 JSON 時回 not_json", () => {
    expect(parseReport("# 報告\n這不是 JSON")).toEqual({ ok: false, error: "not_json" });
  });

  it("JSON 結構不符時回 invalid_format", () => {
    expect(parseReport('{"findings": []}')).toEqual({ ok: false, error: "invalid_format" });
    expect(parseReport('{"findingsSummaries": [{"name": "缺少 findingId"}]}')).toEqual({
      ok: false,
      error: "invalid_format",
    });
  });

  it("超過 1 MB 時回 too_large，且不嘗試解析", () => {
    const big = '{"findingsSummaries": []}' + " ".repeat(MAX_REPORT_BYTES);
    expect(parseReport(big)).toEqual({ ok: false, error: "too_large" });
  });

  it("空清單是有效報告", () => {
    expect(parseReport('{"findingsSummaries": []}')).toEqual({ ok: true, findings: [] });
  });
});
