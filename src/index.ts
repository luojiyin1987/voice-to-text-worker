const MODEL = "@cf/openai/whisper-large-v3-turbo";

type WhisperTask = "transcribe" | "translate";
type ResponseFormat = "json" | "text" | "vtt";

interface WhisperAudioObject {
  body: ArrayBuffer;
  contentType: string;
}

interface WhisperRequest {
  audio: string | WhisperAudioObject;
  task?: WhisperTask;
  language?: string;
  vad_filter?: boolean;
  initial_prompt?: string;
  prefix?: string;
  beam_size?: number;
  condition_on_previous_text?: boolean;
  no_speech_threshold?: number;
  compression_ratio_threshold?: number;
  log_prob_threshold?: number;
  hallucination_silence_threshold?: number;
}

interface WhisperWord {
  word: string;
  start: number;
  end: number;
}

interface WhisperSegment {
  start: number;
  end: number;
  text: string;
  temperature?: number;
  avg_logprob?: number;
  compression_ratio?: number;
  no_speech_prob?: number;
  words?: WhisperWord[];
}

interface WhisperResponse {
  transcription_info?: {
    language?: string;
    language_probability?: number;
    duration?: number;
    duration_after_vad?: number;
  };
  text: string;
  word_count?: number;
  segments?: WhisperSegment[];
  vtt?: string;
}

interface Env {
  AI: {
    run(model: string, input: WhisperRequest): Promise<WhisperResponse>;
  };
}

interface ParsedRequest {
  input: WhisperRequest;
  responseFormat: ResponseFormat;
}

class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") {
      return withCors(new Response(null, { status: 204 }));
    }

    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return withCors(renderHomePage());
    }

    if (request.method === "GET" && url.pathname === "/api") {
      return withCors(Response.json(getServiceDescription()));
    }

    if (request.method === "POST" && url.pathname === "/transcribe") {
      try {
        const parsed = await parseRequest(request, url);
        const result = await env.AI.run(MODEL, parsed.input);
        return withCors(formatResponse(result, parsed.responseFormat));
      } catch (error) {
        return withCors(handleError(error));
      }
    }

    return withCors(Response.json({ error: "Not found" }, { status: 404 }));
  },
};

export default worker;

function getServiceDescription() {
  return {
    name: "voice-to-text-worker",
    model: MODEL,
    endpoints: {
      homepage: "GET /",
      metadata: "GET /api",
      transcribe: "POST /transcribe",
    },
    accepted_content_types: [
      "multipart/form-data",
      "application/json",
      "audio/*",
      "application/octet-stream",
    ],
  };
}

function renderHomePage(): Response {
  const html = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Voice To Text Worker</title>
    <style>
      :root {
        --bg: #f3efe6;
        --panel: rgba(255, 251, 244, 0.88);
        --ink: #182018;
        --muted: #5b6359;
        --line: rgba(24, 32, 24, 0.12);
        --accent: #d4682d;
        --accent-strong: #ba4f1e;
        --accent-soft: #f7cda8;
        --shadow: 0 24px 70px rgba(75, 56, 29, 0.14);
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        min-height: 100vh;
        color: var(--ink);
        font-family: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, serif;
        background:
          radial-gradient(circle at top left, rgba(212, 104, 45, 0.2), transparent 28%),
          radial-gradient(circle at 82% 18%, rgba(98, 143, 104, 0.22), transparent 22%),
          linear-gradient(180deg, #f6f2e8 0%, #eee5d4 52%, #efe8da 100%);
      }

      .shell {
        width: min(1120px, calc(100vw - 32px));
        margin: 32px auto;
        display: grid;
        grid-template-columns: 1.05fr 0.95fr;
        gap: 18px;
      }

      .panel {
        position: relative;
        overflow: hidden;
        border: 1px solid var(--line);
        border-radius: 28px;
        background: var(--panel);
        backdrop-filter: blur(14px);
        box-shadow: var(--shadow);
      }

      .hero {
        padding: 30px;
      }

      .hero::before {
        content: "";
        position: absolute;
        inset: auto -12% -26% auto;
        width: 280px;
        height: 280px;
        border-radius: 999px;
        background: radial-gradient(circle, rgba(212, 104, 45, 0.18), transparent 66%);
      }

      .eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.7);
        border: 1px solid rgba(24, 32, 24, 0.08);
        color: var(--muted);
        font-size: 13px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }

      h1 {
        margin: 18px 0 12px;
        font-size: clamp(2.5rem, 4vw, 4.6rem);
        line-height: 0.96;
        letter-spacing: -0.05em;
      }

      .lede {
        margin: 0;
        max-width: 34rem;
        color: var(--muted);
        font-size: 1.08rem;
        line-height: 1.7;
      }

      .meta {
        margin-top: 26px;
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      .chip {
        padding: 10px 14px;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.72);
        border: 1px solid rgba(24, 32, 24, 0.08);
        font-size: 0.95rem;
      }

      .accent {
        color: var(--accent-strong);
      }

      .workspace {
        padding: 22px;
        display: grid;
        gap: 16px;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }

      label {
        display: grid;
        gap: 8px;
        font-size: 0.92rem;
        color: var(--muted);
      }

      input[type="file"],
      input[type="text"],
      select,
      textarea {
        width: 100%;
        border: 1px solid rgba(24, 32, 24, 0.12);
        border-radius: 16px;
        padding: 13px 14px;
        background: rgba(255, 255, 255, 0.92);
        color: var(--ink);
        font: inherit;
      }

      textarea {
        min-height: 92px;
        resize: vertical;
      }

      .drop {
        padding: 18px;
        border-radius: 22px;
        border: 1.5px dashed rgba(24, 32, 24, 0.18);
        background:
          linear-gradient(180deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0.5)),
          linear-gradient(135deg, rgba(212, 104, 45, 0.08), rgba(98, 143, 104, 0.08));
      }

      .drop strong {
        display: block;
        margin-bottom: 6px;
        font-size: 1.12rem;
        color: var(--ink);
      }

      .row {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        align-items: center;
      }

      .check {
        display: inline-flex;
        gap: 10px;
        align-items: center;
        color: var(--muted);
      }

      .actions {
        display: flex;
        gap: 12px;
        align-items: center;
      }

      button {
        appearance: none;
        border: 0;
        border-radius: 999px;
        padding: 14px 20px;
        font: inherit;
        cursor: pointer;
        transition: transform 160ms ease, opacity 160ms ease, background 160ms ease;
      }

      button:hover {
        transform: translateY(-1px);
      }

      button:disabled {
        opacity: 0.55;
        cursor: wait;
        transform: none;
      }

      .primary {
        background: linear-gradient(135deg, var(--accent), #e48f43);
        color: #fff9f1;
      }

      .secondary {
        background: rgba(255, 255, 255, 0.88);
        color: var(--ink);
        border: 1px solid rgba(24, 32, 24, 0.1);
      }

      .status {
        min-height: 24px;
        color: var(--muted);
        font-size: 0.95rem;
      }

      .status.error {
        color: #a63030;
      }

      .result {
        padding: 22px;
        display: grid;
        gap: 14px;
      }

      .result-head {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        align-items: center;
      }

      h2, h3 {
        margin: 0;
        font-size: 1.1rem;
      }

      .result-card {
        border-radius: 22px;
        border: 1px solid rgba(24, 32, 24, 0.1);
        background: rgba(255, 255, 255, 0.78);
        padding: 18px;
      }

      .result-card pre {
        margin: 0;
        white-space: pre-wrap;
        word-break: break-word;
        font-family: "SFMono-Regular", "Consolas", monospace;
        font-size: 0.92rem;
        line-height: 1.65;
      }

      .transcript {
        font-size: 1.04rem;
        line-height: 1.9;
      }

      .stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
      }

      .stat {
        padding: 14px;
        border-radius: 18px;
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(247, 240, 228, 0.92));
        border: 1px solid rgba(24, 32, 24, 0.08);
      }

      .stat strong {
        display: block;
        margin-bottom: 4px;
        font-size: 1.05rem;
      }

      .stat span {
        color: var(--muted);
        font-size: 0.9rem;
      }

      .small {
        color: var(--muted);
        font-size: 0.9rem;
      }

      .foot {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        align-items: center;
        flex-wrap: wrap;
      }

      code {
        font-family: "SFMono-Regular", "Consolas", monospace;
        font-size: 0.92em;
      }

      @media (max-width: 920px) {
        .shell {
          grid-template-columns: 1fr;
        }

        .grid,
        .stats {
          grid-template-columns: 1fr;
        }
      }
    </style>
  </head>
  <body>
    <main class="shell">
      <section class="panel hero">
        <div class="eyebrow">Workers AI / Whisper</div>
        <h1>上传音频，直接转文字。</h1>
        <p class="lede">
          这个页面直接调用当前 Worker 的 <code>/transcribe</code> 接口，模型是
          <span class="accent">${MODEL}</span>。适合先本地试通，再用 Wrangler 部署。
        </p>
        <div class="meta">
          <div class="chip">支持 mp3 / wav / m4a / webm</div>
          <div class="chip">输出 text / json / vtt</div>
          <div class="chip">可选 zh / en / 自动识别</div>
        </div>
      </section>

      <section class="panel workspace">
        <form id="transcribe-form">
          <div class="drop">
            <strong>选择音频文件</strong>
            <div class="small">先选一个文件，再点“开始转写”。</div>
            <div style="margin-top: 14px">
              <input id="file" name="file" type="file" accept="audio/*" required />
            </div>
          </div>

          <div class="grid" style="margin-top: 16px">
            <label>
              语言
              <input id="language" name="language" type="text" placeholder="例如 zh、en；留空自动识别" />
            </label>
            <label>
              任务
              <select id="task" name="task">
                <option value="transcribe">transcribe-转录·</option>
                <option value="translate">translate-翻译·</option>
              </select>
            </label>
            <label>
              返回格式
              <select id="format" name="response_format">
                <option value="json">json</option>
                <option value="text">text</option>
                <option value="vtt">vtt</option>
              </select>
            </label>
            <label>
              beam size
              <input id="beam_size" name="beam_size" type="text" placeholder="默认 5，可留空" />
            </label>
          </div>

          <label style="margin-top: 14px">
            initial prompt
            <textarea id="initial_prompt" name="initial_prompt" placeholder="可选，用来提示专业术语、人名、上下文"></textarea>
          </label>

          <div class="row" style="margin-top: 14px">
            <label class="check">
              <input id="vad_filter" name="vad_filter" type="checkbox" />
              启用静音过滤（VAD）
            </label>
          </div>

          <div class="actions" style="margin-top: 18px">
            <button id="submit" class="primary" type="submit">开始转写</button>
            <button id="copy" class="secondary" type="button">复制结果</button>
          </div>

          <div id="status" class="status" style="margin-top: 12px"></div>
        </form>
      </section>

      <section class="panel result" style="grid-column: 1 / -1">
        <div class="result-head">
          <h2>转写结果</h2>
          <div class="small">元信息接口：<code>/api</code></div>
        </div>

        <div class="stats">
          <div class="stat">
            <strong id="stat-language">-</strong>
            <span>识别语言</span>
          </div>
          <div class="stat">
            <strong id="stat-duration">-</strong>
            <span>原始时长</span>
          </div>
          <div class="stat">
            <strong id="stat-words">-</strong>
            <span>词数</span>
          </div>
        </div>

        <div class="result-card">
          <h3 style="margin-bottom: 10px">文本</h3>
          <div id="transcript" class="transcript small">还没有结果。</div>
        </div>

        <div class="result-card">
          <h3 style="margin-bottom: 10px">原始返回</h3>
          <pre id="raw-output">等待请求。</pre>
        </div>

        <div class="foot small">
          <span>页面走的是同域请求，不需要额外前端工程。</span>
          <span>部署后直接打开 Worker 域名即可上传。</span>
        </div>
      </section>
    </main>

    <script>
      const form = document.getElementById("transcribe-form");
      const fileInput = document.getElementById("file");
      const languageInput = document.getElementById("language");
      const taskInput = document.getElementById("task");
      const formatInput = document.getElementById("format");
      const beamSizeInput = document.getElementById("beam_size");
      const initialPromptInput = document.getElementById("initial_prompt");
      const vadFilterInput = document.getElementById("vad_filter");
      const submitButton = document.getElementById("submit");
      const copyButton = document.getElementById("copy");
      const statusEl = document.getElementById("status");
      const transcriptEl = document.getElementById("transcript");
      const rawOutputEl = document.getElementById("raw-output");
      const statLanguageEl = document.getElementById("stat-language");
      const statDurationEl = document.getElementById("stat-duration");
      const statWordsEl = document.getElementById("stat-words");

      let lastText = "";

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const file = fileInput.files && fileInput.files[0];

        if (!file) {
          setStatus("请先选择音频文件。", true);
          return;
        }

        submitButton.disabled = true;
        setStatus("正在上传并转写，长音频会更慢一些。", false);
        transcriptEl.textContent = "处理中...";
        rawOutputEl.textContent = "处理中...";
        statLanguageEl.textContent = "-";
        statDurationEl.textContent = "-";
        statWordsEl.textContent = "-";

        try {
          const formData = new FormData();
          formData.set("file", file);

          if (languageInput.value.trim()) formData.set("language", languageInput.value.trim());
          if (taskInput.value) formData.set("task", taskInput.value);
          if (formatInput.value) formData.set("response_format", formatInput.value);
          if (beamSizeInput.value.trim()) formData.set("beam_size", beamSizeInput.value.trim());
          if (initialPromptInput.value.trim()) formData.set("initial_prompt", initialPromptInput.value.trim());
          if (vadFilterInput.checked) formData.set("vad_filter", "true");

          const response = await fetch("/transcribe", {
            method: "POST",
            body: formData
          });

          const contentType = response.headers.get("content-type") || "";

          if (!response.ok) {
            const maybeJson = contentType.includes("application/json") ? await response.json() : null;
            throw new Error(maybeJson && maybeJson.error ? maybeJson.error : "请求失败");
          }

          if (contentType.includes("application/json")) {
            const payload = await response.json();
            const result = payload.result || {};
            const transcript = result.text || "";

            lastText = transcript;
            transcriptEl.textContent = transcript || "模型返回了空文本。";
            rawOutputEl.textContent = JSON.stringify(payload, null, 2);
            statLanguageEl.textContent = result.transcription_info && result.transcription_info.language ? result.transcription_info.language : "-";
            statDurationEl.textContent = formatSeconds(result.transcription_info && result.transcription_info.duration);
            statWordsEl.textContent = typeof result.word_count === "number" ? String(result.word_count) : "-";
            setStatus("转写完成。", false);
          } else {
            const text = await response.text();
            lastText = text;
            transcriptEl.textContent = text || "模型返回了空文本。";
            rawOutputEl.textContent = text || "";
            setStatus("转写完成。", false);
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : "未知错误";
          transcriptEl.textContent = "请求失败。";
          rawOutputEl.textContent = message;
          setStatus(message, true);
        } finally {
          submitButton.disabled = false;
        }
      });

      copyButton.addEventListener("click", async () => {
        if (!lastText) {
          setStatus("还没有可复制的结果。", true);
          return;
        }

        try {
          await navigator.clipboard.writeText(lastText);
          setStatus("结果已复制到剪贴板。", false);
        } catch {
          setStatus("复制失败，可能是浏览器权限限制。", true);
        }
      });

      function setStatus(message, isError) {
        statusEl.textContent = message;
        statusEl.className = isError ? "status error" : "status";
      }

      function formatSeconds(value) {
        if (typeof value !== "number" || !Number.isFinite(value)) {
          return "-";
        }

        if (value < 60) {
          return value.toFixed(1) + "s";
        }

        const minutes = Math.floor(value / 60);
        const seconds = Math.round(value % 60).toString().padStart(2, "0");
        return minutes + ":" + seconds;
      }
    </script>
  </body>
</html>`;

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
    },
  });
}

async function parseRequest(request: Request, url: URL): Promise<ParsedRequest> {
  const contentType = request.headers.get("content-type") ?? "";
  const queryParams = url.searchParams;

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const file = getFileFromForm(form);
    const input = buildWhisperInput(
      await toAudioObject(file),
      getCommonOptions({
        get: (key) => getTextEntry(form, key) ?? queryParams.get(key),
      }),
    );

    return {
      input,
      responseFormat: getResponseFormat(
        getTextEntry(form, "response_format") ?? queryParams.get("response_format") ?? queryParams.get("format"),
      ),
    };
  }

  if (contentType.includes("application/json")) {
    const body = (await request.json()) as TranscribeJsonBody;
    const audio = await getAudioFromJson(body);
    const input = buildWhisperInput(
      audio,
      getCommonOptions({
        get: (key) => getJsonString(body[key]) ?? queryParams.get(key),
        getBoolean: (key) => getJsonBoolean(body[key]),
        getNumber: (key) => getJsonNumber(body[key]),
      }),
    );

    return {
      input,
      responseFormat: getResponseFormat(
        getJsonString(body.response_format) ??
          getJsonString(body.format) ??
          queryParams.get("response_format") ??
          queryParams.get("format"),
      ),
    };
  }

  if (contentType.startsWith("audio/") || contentType.includes("application/octet-stream")) {
    const bytes = await request.arrayBuffer();

    if (bytes.byteLength === 0) {
      throw new HttpError(400, "Request body is empty");
    }

    const input = buildWhisperInput(
      {
        body: bytes,
        contentType: contentType || "application/octet-stream",
      },
      getCommonOptions({
        get: (key) => queryParams.get(key),
      }),
    );

    return {
      input,
      responseFormat: getResponseFormat(queryParams.get("response_format") ?? queryParams.get("format")),
    };
  }

  throw new HttpError(
    415,
    "Unsupported content type. Use multipart/form-data, application/json, audio/*, or application/octet-stream.",
  );
}

type GetterBag = {
  get(key: string): string | null | undefined;
  getBoolean?: (key: string) => boolean | undefined;
  getNumber?: (key: string) => number | undefined;
};

function buildWhisperInput(
  audio: string | WhisperAudioObject,
  options: ReturnType<typeof getCommonOptions>,
): WhisperRequest {
  return {
    audio,
    ...options,
  };
}

function getCommonOptions(getters: GetterBag) {
  const task = getters.get("task");
  const language = getters.get("language");
  const initialPrompt = getters.get("initial_prompt");
  const prefix = getters.get("prefix");
  const vadFilter = getBooleanValue("vad_filter", getters);
  const conditionOnPreviousText = getBooleanValue("condition_on_previous_text", getters);
  const beamSize = getNumberValue("beam_size", getters);
  const noSpeechThreshold = getNumberValue("no_speech_threshold", getters);
  const compressionRatioThreshold = getNumberValue("compression_ratio_threshold", getters);
  const logProbThreshold = getNumberValue("log_prob_threshold", getters);
  const hallucinationSilenceThreshold = getNumberValue("hallucination_silence_threshold", getters);

  if (task && task !== "transcribe" && task !== "translate") {
    throw new HttpError(400, "task must be either 'transcribe' or 'translate'");
  }

  const options: Omit<WhisperRequest, "audio"> = {};
  const normalizedTask = task as WhisperTask | undefined;

  if (normalizedTask) {
    options.task = normalizedTask;
  }
  if (language) {
    options.language = language;
  }
  if (typeof vadFilter === "boolean") {
    options.vad_filter = vadFilter;
  }
  if (initialPrompt) {
    options.initial_prompt = initialPrompt;
  }
  if (prefix) {
    options.prefix = prefix;
  }
  if (typeof beamSize === "number") {
    options.beam_size = beamSize;
  }
  if (typeof conditionOnPreviousText === "boolean") {
    options.condition_on_previous_text = conditionOnPreviousText;
  }
  if (typeof noSpeechThreshold === "number") {
    options.no_speech_threshold = noSpeechThreshold;
  }
  if (typeof compressionRatioThreshold === "number") {
    options.compression_ratio_threshold = compressionRatioThreshold;
  }
  if (typeof logProbThreshold === "number") {
    options.log_prob_threshold = logProbThreshold;
  }
  if (typeof hallucinationSilenceThreshold === "number") {
    options.hallucination_silence_threshold = hallucinationSilenceThreshold;
  }

  return options;
}

function getBooleanValue(key: string, getters: GetterBag): boolean | undefined {
  if (getters.getBoolean) {
    const value = getters.getBoolean(key);
    if (typeof value === "boolean") {
      return value;
    }
  }

  const raw = getters.get(key);
  if (raw == null || raw === "") {
    return undefined;
  }

  return parseBoolean(raw, key);
}

function getNumberValue(key: string, getters: GetterBag): number | undefined {
  if (getters.getNumber) {
    const value = getters.getNumber(key);
    if (typeof value === "number") {
      return value;
    }
  }

  const raw = getters.get(key);
  if (raw == null || raw === "") {
    return undefined;
  }

  return parseNumber(raw, key);
}

function parseBoolean(value: string, key: string): boolean {
  const normalized = value.trim().toLowerCase();

  if (normalized === "true" || normalized === "1") {
    return true;
  }

  if (normalized === "false" || normalized === "0") {
    return false;
  }

  throw new HttpError(400, `${key} must be a boolean`);
}

function parseNumber(value: string, key: string): number {
  const parsed = Number(value);

  if (Number.isFinite(parsed)) {
    return parsed;
  }

  throw new HttpError(400, `${key} must be a number`);
}

function getFileFromForm(form: FormData): File {
  const entry = form.get("file") ?? form.get("audio");

  if (!(entry instanceof File)) {
    throw new HttpError(400, "multipart/form-data requires a 'file' field");
  }

  return entry;
}

function getTextEntry(form: FormData, key: string): string | null {
  const entry = form.get(key);
  return typeof entry === "string" ? entry : null;
}

async function toAudioObject(file: File): Promise<WhisperAudioObject> {
  return {
    body: await file.arrayBuffer(),
    contentType: file.type || "application/octet-stream",
  };
}

type TranscribeJsonBody = Record<string, unknown> & {
  audio?: unknown;
  audioUrl?: unknown;
  audio_url?: unknown;
  response_format?: unknown;
  format?: unknown;
};

async function getAudioFromJson(body: TranscribeJsonBody): Promise<string | WhisperAudioObject> {
  if (typeof body.audio === "string" && body.audio.trim() !== "") {
    return body.audio;
  }

  const audioUrl = getJsonString(body.audioUrl) ?? getJsonString(body.audio_url);
  if (!audioUrl) {
    throw new HttpError(400, "JSON body requires either 'audio' (base64) or 'audioUrl'");
  }

  const response = await fetch(audioUrl);
  if (!response.ok) {
    throw new HttpError(400, `Failed to fetch audioUrl: ${response.status}`);
  }

  return {
    body: await response.arrayBuffer(),
    contentType: response.headers.get("content-type") ?? "application/octet-stream",
  };
}

function getJsonString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value : undefined;
}

function getJsonBoolean(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

function getJsonNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function getResponseFormat(value: string | null | undefined): ResponseFormat {
  switch ((value ?? "json").toLowerCase()) {
    case "json":
      return "json";
    case "text":
      return "text";
    case "vtt":
      return "vtt";
    default:
      throw new HttpError(400, "response_format must be one of: json, text, vtt");
  }
}

function formatResponse(result: WhisperResponse, responseFormat: ResponseFormat): Response {
  if (responseFormat === "text") {
    return new Response(result.text, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
      },
    });
  }

  if (responseFormat === "vtt") {
    return new Response(result.vtt ?? "", {
      headers: {
        "content-type": "text/vtt; charset=utf-8",
      },
    });
  }

  return Response.json({
    ok: true,
    model: MODEL,
    result,
  });
}

function handleError(error: unknown): Response {
  if (error instanceof HttpError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  const message = error instanceof Error ? error.message : "Unexpected error";
  return Response.json({ error: message }, { status: 500 });
}

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("access-control-allow-origin", "*");
  headers.set("access-control-allow-methods", "GET,POST,OPTIONS");
  headers.set("access-control-allow-headers", "content-type");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
