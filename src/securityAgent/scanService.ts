/**
 * 依目標 GitHub URL 掃描（FR4.9、US1.6）與上傳報告（FR4.11、US1.7）的流程。
 * 只產生掃描結果與待匯入的漏洞；寫入資料庫與畫面在骨架完成後接上。
 */
import { randomUUID } from "node:crypto";
import { toCandidates, type VulnImportCandidate } from "./mapping.js";
import { ScanStepError, type RepoCloner, type ScanRunner, type ScanWorkspace } from "./ports.js";
import { parseReport, type ReportError } from "./report.js";
import { parseTargetUrl, type TargetRepo, type TargetUrlError } from "./targetUrl.js";

export const SCAN_TIMEOUT_MS = 60 * 60 * 1000;

export type ScanFailureKind =
  "clone_failed" | "runner_missing" | "runner_failed" | "timeout" | "invalid_output" | "other";

export interface ScanSuccess {
  status: "completed";
  scanId: string;
  method: "auto" | "upload";
  target: TargetRepo;
  commit: string | null;
  startedAt: Date;
  finishedAt: Date;
  candidates: VulnImportCandidate[];
}

export interface ScanFailure {
  status: "failed";
  scanId: string;
  method: "auto";
  target: TargetRepo;
  startedAt: Date;
  finishedAt: Date;
  failure: ScanFailureKind;
}

export type StartScanResult =
  | { accepted: false; reason: "disabled" | "busy" | TargetUrlError }
  | {
      accepted: true;
      scanId: string;
      target: TargetRepo;
      done: Promise<ScanSuccess | ScanFailure>;
    };

export type UploadResult =
  { ok: false; reason: TargetUrlError | ReportError } | { ok: true; result: ScanSuccess };

export interface ScanServiceOptions {
  enabled: boolean;
  allowedOwners: readonly string[];
  cloner: RepoCloner;
  runner: ScanRunner;
  workspace: ScanWorkspace;
  now?: () => Date;
  timeoutMs?: number;
  newId?: () => string;
}

export function failureMessage(kind: ScanFailureKind): string {
  switch (kind) {
    case "clone_failed":
      return "clone 失敗：請確認 repo 存在且為公開";
    case "runner_missing":
      return "找不到 Claude Code，請確認已安裝並設定 AWS Security Agent plugin";
    case "runner_failed":
      return "AWS Security Agent 審查執行失敗";
    case "timeout":
      return "掃描超過 60 分鐘，已中止";
    case "invalid_output":
      return "審查結果的格式不符，無法匯入";
    case "other":
      return "發生未預期的錯誤";
  }
}

export class ScanService {
  private running = false;
  private readonly now: () => Date;
  private readonly timeoutMs: number;
  private readonly newId: () => string;

  constructor(private readonly opts: ScanServiceOptions) {
    this.now = opts.now ?? (() => new Date());
    this.timeoutMs = opts.timeoutMs ?? SCAN_TIMEOUT_MS;
    this.newId = opts.newId ?? (() => randomUUID());
  }

  get isRunning(): boolean {
    return this.running;
  }

  /** 開始自動掃描；驗證通過就在背景執行，立即回傳。同一時間只跑一個。 */
  start(targetUrl: string): StartScanResult {
    if (!this.opts.enabled) return { accepted: false, reason: "disabled" };
    const parsed = parseTargetUrl(targetUrl, this.opts.allowedOwners);
    if (!parsed.ok) return { accepted: false, reason: parsed.error };
    if (this.running) return { accepted: false, reason: "busy" };

    this.running = true;
    const scanId = this.newId();
    const done = this.execute(scanId, parsed.target).finally(() => {
      this.running = false;
    });
    return { accepted: true, scanId, target: parsed.target, done };
  }

  /** 上傳報告：同步完成，不需要 Claude Code。 */
  upload(targetUrl: string, reportText: string): UploadResult {
    const parsed = parseTargetUrl(targetUrl, this.opts.allowedOwners);
    if (!parsed.ok) return { ok: false, reason: parsed.error };
    const report = parseReport(reportText);
    if (!report.ok) return { ok: false, reason: report.error };
    const at = this.now();
    return {
      ok: true,
      result: {
        status: "completed",
        scanId: this.newId(),
        method: "upload",
        target: parsed.target,
        commit: null,
        startedAt: at,
        finishedAt: at,
        candidates: toCandidates(report.findings, parsed.target, at),
      },
    };
  }

  private async execute(scanId: string, target: TargetRepo): Promise<ScanSuccess | ScanFailure> {
    const startedAt = this.now();
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, this.timeoutMs);
    let dir: string | null = null;

    const fail = (failure: ScanFailureKind): ScanFailure => ({
      status: "failed",
      scanId,
      method: "auto",
      target,
      startedAt,
      finishedAt: this.now(),
      failure,
    });

    try {
      dir = await this.opts.workspace.create(scanId);
      const { commit } = await withAbort(
        this.opts.cloner.clone(target, dir, controller.signal),
        controller.signal,
      );
      const output = await withAbort(
        this.opts.runner.run(dir, controller.signal),
        controller.signal,
      );
      const report = parseReport(output);
      if (!report.ok) return fail("invalid_output");
      return {
        status: "completed",
        scanId,
        method: "auto",
        target,
        commit,
        startedAt,
        finishedAt: this.now(),
        candidates: toCandidates(report.findings, target, startedAt),
      };
    } catch (err) {
      if (timedOut) return fail("timeout");
      if (err instanceof ScanStepError) return fail(err.kind);
      return fail("other");
    } finally {
      clearTimeout(timer);
      if (dir !== null) {
        await this.opts.workspace.remove(dir).catch(() => undefined);
      }
    }
  }
}

/** 依賴沒有自行處理 abort 時，逾時也要能結束等待。 */
function withAbort<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) return Promise.reject(new Error("aborted"));
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new Error("aborted"));
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (v) => {
        signal.removeEventListener("abort", onAbort);
        resolve(v);
      },
      (e: unknown) => {
        signal.removeEventListener("abort", onAbort);
        reject(e);
      },
    );
  });
}
