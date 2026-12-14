import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ScanStepError,
  type RepoCloner,
  type ScanRunner,
  type ScanWorkspace,
} from "../../src/securityAgent/ports.js";
import { ScanService, type ScanServiceOptions } from "../../src/securityAgent/scanService.js";

const fixture = (name: string) =>
  readFileSync(new URL(`../fixtures/security-agent/${name}`, import.meta.url), "utf8");

const URL_OK = "https://github.com/opendiamonds/juice-shop";

class FakeWorkspace implements ScanWorkspace {
  created: string[] = [];
  removed: string[] = [];
  async create(scanId: string) {
    const dir = `/fake/scans/${scanId}`;
    this.created.push(dir);
    return dir;
  }
  async remove(dir: string) {
    this.removed.push(dir);
  }
}

const okCloner: RepoCloner = { clone: async () => ({ commit: "abc1234" }) };
const runnerReturning = (text: string): ScanRunner => ({ run: async () => text });

function service(overrides: Partial<ScanServiceOptions> = {}) {
  const workspace = new FakeWorkspace();
  let n = 0;
  const svc = new ScanService({
    enabled: true,
    allowedOwners: ["opendiamonds"],
    cloner: okCloner,
    runner: runnerReturning(fixture("list-findings-three.json")),
    workspace,
    now: () => new Date(2026, 11, 14, 14, 5, 0),
    newId: () => `scan-${++n}`,
    ...overrides,
  });
  return { svc, workspace };
}

describe("ScanService.start（US1.6）", () => {
  it("未啟用時不接受（AC1.6.1）", () => {
    const { svc } = service({ enabled: false });
    expect(svc.start(URL_OK)).toEqual({ accepted: false, reason: "disabled" });
  });

  it("URL 不在白名單時不 clone、不掃描（AC1.6.2）", () => {
    let cloned = false;
    const { svc, workspace } = service({
      cloner: {
        clone: async () => {
          cloned = true;
          return { commit: "x" };
        },
      },
    });
    expect(svc.start("https://github.com/someone/else")).toEqual({
      accepted: false,
      reason: "owner_not_allowed",
    });
    expect(cloned).toBe(false);
    expect(workspace.created).toHaveLength(0);
  });

  it("掃描完成：回傳 commit 與 3 筆候選，並刪除工作目錄（AC1.6.3）", async () => {
    const { svc, workspace } = service();
    const started = svc.start(URL_OK);
    expect(started.accepted).toBe(true);
    if (!started.accepted) return;
    const result = await started.done;
    expect(result.status).toBe("completed");
    if (result.status !== "completed") return;
    expect(result.commit).toBe("abc1234");
    expect(result.method).toBe("auto");
    expect(result.candidates).toHaveLength(3);
    expect(workspace.removed).toEqual(workspace.created);
    expect(svc.isRunning).toBe(false);
  });

  it("掃描進行中時不啟動第二個（AC1.6.4）", async () => {
    let release: (v: string) => void = () => undefined;
    let markRunning: () => void = () => undefined;
    const runnerStarted = new Promise<void>((r) => (markRunning = r));
    const { svc } = service({
      runner: {
        run: () =>
          new Promise<string>((r) => {
            release = r;
            markRunning();
          }),
      },
    });
    const first = svc.start(URL_OK);
    expect(first.accepted).toBe(true);
    expect(svc.start(URL_OK)).toEqual({ accepted: false, reason: "busy" });
    await runnerStarted;
    release(fixture("list-findings-juice-shop.json"));
    if (first.accepted) await first.done;
    expect(svc.start(URL_OK).accepted).toBe(true);
  });

  it.each([
    [
      "clone_failed",
      { cloner: { clone: async () => Promise.reject(new ScanStepError("clone_failed", "x")) } },
    ],
    [
      "runner_missing",
      { runner: { run: async () => Promise.reject(new ScanStepError("runner_missing", "x")) } },
    ],
    [
      "runner_failed",
      { runner: { run: async () => Promise.reject(new ScanStepError("runner_failed", "x")) } },
    ],
    ["invalid_output", { runner: runnerReturning("審查完成，但這不是 JSON") }],
    ["other", { runner: { run: async () => Promise.reject(new Error("boom")) } }],
  ] as const)("失敗類別 %s：不產生候選，工作目錄被刪除（AC1.6.5）", async (kind, overrides) => {
    const { svc, workspace } = service(overrides as Partial<ScanServiceOptions>);
    const started = svc.start(URL_OK);
    if (!started.accepted) throw new Error("should be accepted");
    const result = await started.done;
    expect(result).toMatchObject({ status: "failed", failure: kind });
    expect(workspace.removed).toEqual(workspace.created);
    expect(svc.isRunning).toBe(false);
  });

  it("超過時限時中止並回報 timeout（AC1.6.5）", async () => {
    const { svc } = service({
      timeoutMs: 20,
      runner: { run: () => new Promise<string>(() => undefined) },
    });
    const started = svc.start(URL_OK);
    if (!started.accepted) throw new Error("should be accepted");
    await expect(started.done).resolves.toMatchObject({ status: "failed", failure: "timeout" });
  });
});

describe("ScanService.upload（US1.7）", () => {
  it("有效報告建立 1 筆上傳紀錄與 3 筆候選（AC1.7.1）", () => {
    const { svc } = service({ enabled: false });
    const r = svc.upload(URL_OK, fixture("list-findings-three.json"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.method).toBe("upload");
    expect(r.result.commit).toBeNull();
    expect(r.result.candidates).toHaveLength(3);
  });

  it("自動掃描未啟用時，上傳仍可使用（AC1.6.1）", () => {
    const { svc } = service({ enabled: false });
    expect(svc.upload(URL_OK, fixture("list-findings-juice-shop.json")).ok).toBe(true);
  });

  it("URL 不合格或報告不合格時拒絕（AC1.7.3）", () => {
    const { svc } = service();
    expect(svc.upload("https://github.com/x/y", fixture("list-findings-three.json"))).toEqual({
      ok: false,
      reason: "owner_not_allowed",
    });
    expect(svc.upload(URL_OK, "not json")).toEqual({ ok: false, reason: "not_json" });
  });
});
