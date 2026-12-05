#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { exportMonthClose, prepareMonthClose } from "./kr-month-close.mjs";

try {
  const [command, file, format, ...extra] = process.argv.slice(2);
  if (!["review", "export"].includes(command) || !file || extra.length
    || (format !== undefined && (format !== "--csv" || command !== "export"))) {
    throw new Error("사용법: node scripts/month-close.mjs review|export <packet.json|-> [--csv]");
  }
  const packet = JSON.parse(readFileSync(file === "-" ? 0 : file, "utf8"));
  const input = packet.input;
  // The approval is tied to the exact source files and control totals reviewed.
  const reviewId = createHash("sha256").update(JSON.stringify(input)).digest("hex");
  if (command === "export" && packet.reviewId !== reviewId) {
    throw new Error("원본이 검토본과 달라졌습니다. review 명령을 다시 실행하세요.");
  }
  if (command === "review") {
    console.log(JSON.stringify({ reviewId, ...prepareMonthClose(input) }, null, 2));
  } else {
    const result = exportMonthClose(input, packet.decisions, packet.header);
    console.log(format === "--csv" ? result.csv : JSON.stringify({ reviewId, ...result }, null, 2));
  }
} catch (error) {
  console.error(error instanceof SyntaxError ? "올바른 JSON 입력이 필요합니다." : error.message);
  process.exitCode = 1;
}
