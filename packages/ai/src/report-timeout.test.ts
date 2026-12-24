import { simulateReadableStream, streamText, type UIMessageChunk } from "ai";
import { MockLanguageModelV3 } from "ai/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { reportTimeout } from "./report-timeout";

const TIMEOUT_MS = 20;

/** An AI service that accepts the request but never answers. */
const silentModel = new MockLanguageModelV3({
  doStream: ({ abortSignal }) =>
    new Promise((_resolve, reject) => {
      abortSignal?.addEventListener("abort", () => reject(abortSignal.reason));
    }),
});

async function chunkTypes(stream: ReadableStream<UIMessageChunk>) {
  const types: string[] = [];
  const reader = stream.getReader();
  for (
    let chunk = await reader.read();
    !chunk.done;
    chunk = await reader.read()
  ) {
    types.push(chunk.value.type);
  }
  return types;
}

afterEach(() => vi.restoreAllMocks());

describe("reportTimeout", () => {
  it("shows an error when the AI service never answers", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const reply = streamText({
      model: silentModel,
      prompt: "Reset the board",
      timeout: TIMEOUT_MS,
    });
    const stream = reply
      .toUIMessageStream()
      .pipeThrough(reportTimeout(new AbortController().signal));
    expect(await chunkTypes(stream)).toContain("error");
  });

  it("shows no error when the person pressed Stop", async () => {
    const stream = simulateReadableStream<UIMessageChunk>({
      chunks: [{ type: "abort" }],
    }).pipeThrough(reportTimeout(AbortSignal.abort()));
    expect(await chunkTypes(stream)).toEqual(["abort"]);
  });
});
