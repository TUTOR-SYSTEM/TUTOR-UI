import path from "node:path";
import { styleText } from "node:util";
import { DefaultReporter } from "vitest/node";
import type { TestModule } from "vitest/node";

/** Ngưỡng hiện thời gian chạy của một file, giống Jest. */
const SLOW_FILE_MS = 5_000;

/**
 * In mỗi file test đã chạy một dòng kiểu Jest (`PASS test/…/x.test.ts`). Phần tổng kết và chi tiết
 * lỗi vẫn do `DefaultReporter` in.
 */
export default class JestStyleReporter extends DefaultReporter {
  protected override printTestModule(testModule: TestModule): void {
    const state = testModule.state();
    if (state === "queued" || state === "pending") return;

    // File lỗi: giữ danh sách test lỗi của Vitest, thêm nhãn FAIL bên dưới.
    if (state === "failed") super.printTestModule(testModule);

    const badge =
      state === "failed"
        ? styleText(["bgRed", "white", "bold"], " FAIL ")
        : state === "skipped"
          ? styleText(["bgYellow", "black", "bold"], " SKIP ")
          : styleText(["bgGreen", "black", "bold"], " PASS ");
    const file = testModule.relativeModuleId;
    const name = styleText("dim", `${path.dirname(file)}/`) + styleText("bold", path.basename(file));
    const { duration } = testModule.diagnostic();
    const slow =
      duration >= SLOW_FILE_MS
        ? ` (${styleText(["bgRed", "white", "bold"], `${(duration / 1000).toFixed(3)} s`)})`
        : "";
    this.log(`${badge} ${name}${slow}`);
  }
}
