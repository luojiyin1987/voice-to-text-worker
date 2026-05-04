import { MODEL } from "./types";

export function renderHomePage(): Response {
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

      input[type="text"]:focus,
      select:focus,
      textarea:focus {
        outline: 0;
        border-color: var(--accent);
        box-shadow: 0 0 0 4px rgba(212, 104, 45, 0.12);
      }

      select {
        appearance: none;
        padding-right: 52px;
        background-color: rgba(255, 255, 255, 0.92);
        background-image:
          linear-gradient(45deg, transparent 50%, #435043 50%),
          linear-gradient(135deg, #435043 50%, transparent 50%),
          linear-gradient(180deg, rgba(24, 32, 24, 0.1), rgba(24, 32, 24, 0.1));
        background-position:
          calc(100% - 30px) 50%,
          calc(100% - 22px) 50%,
          calc(100% - 48px) 50%;
        background-size:
          8px 8px,
          8px 8px,
          1px 28px;
        background-repeat: no-repeat;
      }

      .sr-only-file {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      .file-picker {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 58px;
        width: 100%;
        border: 1px solid rgba(24, 32, 24, 0.12);
        border-radius: 18px;
        padding: 10px 12px;
        background: rgba(255, 255, 255, 0.82);
        color: var(--ink);
        cursor: pointer;
        transition: border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
      }

      .file-picker:hover {
        border-color: rgba(212, 104, 45, 0.4);
        box-shadow: 0 10px 28px rgba(75, 56, 29, 0.08);
        transform: translateY(-1px);
      }

      .file-picker:focus-within {
        border-color: var(--accent);
        box-shadow: 0 0 0 4px rgba(212, 104, 45, 0.12);
      }

      .file-picker-button {
        flex: 0 0 auto;
        border-radius: 999px;
        padding: 11px 16px;
        background: linear-gradient(135deg, var(--accent), #e48f43);
        color: #fff9f1;
        font-size: 0.95rem;
      }

      .file-picker-name {
        min-width: 0;
        flex: 1;
        color: var(--muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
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

      .record-tools {
        margin-top: 14px;
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        align-items: center;
      }

      .record-btn-content {
        display: inline-flex;
        align-items: center;
        gap: 8px;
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

      @keyframes pulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: .5; transform: scale(.85); }
      }

      .record-indicator {
        display: none;
        width: 10px;
        height: 10px;
        border-radius: 999px;
        background: #d4682d;
        animation: pulse 1.2s infinite;
      }

      .record-indicator.active {
        display: inline-block;
      }

      #record-preview {
        display: none;
        margin-top: 12px;
        width: 100%;
        border-radius: 16px;
        min-height: 54px;
      }

      #record-preview.show {
        display: block;
      }

      .record-preview-wrap {
        display: none;
        margin-top: 14px;
        padding: 14px;
        border-radius: 18px;
        border: 1px solid rgba(24, 32, 24, 0.1);
        background: rgba(255, 255, 255, 0.7);
      }

      .record-preview-wrap.show {
        display: block;
      }

      .record-preview-head {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        align-items: center;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }

      .record-preview-title {
        font-size: 0.95rem;
        color: var(--ink);
      }

      .record-preview-meta {
        color: var(--muted);
        font-size: 0.88rem;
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
            <div class="small">先选一个文件，再点"开始转写"。</div>
            <div style="margin-top: 14px">
              <label class="file-picker" for="file">
                <input id="file" class="sr-only-file" name="file" type="file" accept="audio/*" />
                <span class="file-picker-button">选择文件</span>
                <span id="file-name" class="file-picker-name">未选择任何文件</span>
              </label>
            </div>
            <div class="record-tools">
              <button type="button" id="record-btn" class="secondary">
                <span class="record-btn-content">
                  <span id="record-indicator" class="record-indicator"></span>
                  <span id="record-timer" style="font-variant-numeric:tabular-nums">00:00</span>
                  <span id="record-label">开始录音</span>
                </span>
              </button>
            </div>
            <div class="record-preview-wrap" id="record-preview-wrap">
              <div class="record-preview-head">
                <span class="record-preview-title">录音预览</span>
                <span id="record-preview-meta" class="record-preview-meta">可直接播放检查内容</span>
              </div>
              <audio id="record-preview" controls></audio>
            </div>
          </div>

          <div class="grid">
            <label>
              音频语言
              <input id="audio-language" type="text" name="audio_language" placeholder="例如 zh、en（留空自动识别）" />
            </label>

            <label>
              任务模式
              <select id="task" name="task">
                <option value="transcribe" selected>转写（识别原文）</option>
                <option value="translate">翻译（先识别再翻译）</option>
              </select>
            </label>

            <label id="target-language-row" style="display:none">
              目标文字语言
              <select id="target-language" name="target_text_language">
                <option value="en" selected>英语 (en)</option>
                <option value="zh">中文 (zh)</option>
                <option value="ja">日语 (ja)</option>
                <option value="ko">韩语 (ko)</option>
                <option value="fr">法语 (fr)</option>
                <option value="de">德语 (de)</option>
                <option value="es">西班牙语 (es)</option>
                <option value="ru">俄语 (ru)</option>
                <option value="it">意大利语 (it)</option>
                <option value="pt">葡萄牙语 (pt)</option>
              </select>
            </label>

            <label>
              输出格式
              <select id="format" name="response_format">
                <option value="json" selected>JSON（完整信息）</option>
                <option value="text">纯文本</option>
                <option value="vtt">WebVTT</option>
              </select>
            </label>

            <label>
              beam_size
              <input id="beam_size" type="text" name="beam_size" placeholder="例如 5（默认不填）" />
            </label>

            <label>
              initial_prompt
              <textarea id="initial_prompt" name="initial_prompt" placeholder="模型开头提示词，可引导风格/术语"></textarea>
            </label>
          </div>

          <div class="row">
            <label class="check">
              <input id="vad_filter" type="checkbox" name="vad_filter" />
              启用 VAD（过滤静音）
            </label>
          </div>

          <div class="row" style="align-items:center;justify-content:space-between">
            <div style="display:flex;gap:12px;align-items:center">
              <button type="submit" id="submit" class="primary">开始转写</button>
            </div>
            <div id="status" class="status"></div>
          </div>
        </form>
      </section>

      <section class="panel result" id="result-panel" style="grid-column:1/-1">
        <div class="result-head">
          <h2 id="result-title">转写结果</h2>
          <button type="button" id="copy" class="secondary" style="padding:10px 16px;font-size:0.92rem">复制文本</button>
        </div>

        <div class="stats">
          <div class="stat">
            <strong id="stat-language">-</strong>
            <span>语言</span>
          </div>
          <div class="stat">
            <strong id="stat-duration">-</strong>
            <span>时长</span>
          </div>
          <div class="stat">
            <strong id="stat-words">-</strong>
            <span>词数</span>
          </div>
        </div>

        <div class="result-card">
          <h3 id="main-text-title" style="margin-bottom: 10px">文本</h3>
          <div id="transcript" class="transcript small">还没有结果。</div>
        </div>

        <div id="source-card" class="result-card" style="display: none">
          <h3 style="margin-bottom: 10px">原文转写</h3>
          <div id="source-transcript" class="transcript small">-</div>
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
      const fileNameEl = document.getElementById("file-name");
      const audioLanguageInput = document.getElementById("audio-language");
      const taskInput = document.getElementById("task");
      const targetLanguageRow = document.getElementById("target-language-row");
      const targetLanguageInput = document.getElementById("target-language");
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
      const resultTitleEl = document.getElementById("result-title");
      const mainTextTitleEl = document.getElementById("main-text-title");
      const sourceCardEl = document.getElementById("source-card");
      const sourceTranscriptEl = document.getElementById("source-transcript");

      let lastText = "";
      let recordedBlob = null;
      let mediaRecorder = null;
      let recordStartTime = 0;
      let recordInterval = 0;
      let recordPreviewUrl = "";

      const recordBtn = document.getElementById("record-btn");
      const recordTimer = document.getElementById("record-timer");
      const recordLabel = document.getElementById("record-label");
      const recordIndicator = document.getElementById("record-indicator");
      const recordPreviewWrap = document.getElementById("record-preview-wrap");
      const recordPreview = document.getElementById("record-preview");
      const recordPreviewMeta = document.getElementById("record-preview-meta");

      function updateRecordTimer() {
        const seconds = Math.floor((Date.now() - recordStartTime) / 1000);
        const m = Math.floor(seconds / 60).toString().padStart(2, "0");
        const s = (seconds % 60).toString().padStart(2, "0");
        recordTimer.textContent = m + ":" + s;
      }

      function stopRecording() {
        if (recordInterval) {
          clearInterval(recordInterval);
          recordInterval = 0;
        }
        recordLabel.textContent = "开始录音";
        recordIndicator.classList.remove("active");

        if (mediaRecorder) {
          if (mediaRecorder.state !== "inactive") {
            mediaRecorder.stop();
          }
          mediaRecorder.stream.getTracks().forEach((t) => t.stop());
          mediaRecorder = null;
        }
      }

      function resetRecordedPreview() {
        if (recordPreviewUrl) {
          URL.revokeObjectURL(recordPreviewUrl);
          recordPreviewUrl = "";
        }
        recordPreview.pause();
        recordPreview.removeAttribute("src");
        recordPreview.load();
        recordPreview.classList.remove("show");
        recordPreviewWrap.classList.remove("show");
        recordPreviewMeta.textContent = "可直接播放检查内容";
      }

      function updateModeUI() {
        const isTranslate = taskInput.value === "translate";
        targetLanguageRow.style.display = isTranslate ? "grid" : "none";

        for (const option of formatInput.options) {
          if (option.value === "vtt") {
            option.disabled = isTranslate;
          }
        }

        if (isTranslate && formatInput.value === "vtt") {
          formatInput.value = "text";
        }
      }

      recordBtn.addEventListener("click", async () => {
        if (mediaRecorder && mediaRecorder.state === "recording") {
          stopRecording();
          return;
        }

        try {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
            throw new Error("当前浏览器不支持网页录音，请改用 Chrome、Edge 或 Safari 新版。");
          }

          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const preferredMimeType = MediaRecorder.isTypeSupported("audio/webm")
            ? "audio/webm"
            : MediaRecorder.isTypeSupported("audio/mp4")
              ? "audio/mp4"
              : "";

          const recorder = new MediaRecorder(stream, preferredMimeType ? { mimeType: preferredMimeType } : undefined);
          mediaRecorder = recorder;
          const chunks = [];

          recorder.ondataavailable = (e) => {
            if (e.data.size > 0) chunks.push(e.data);
          };

          recorder.onstop = () => {
            const actualMimeType = recorder.mimeType || preferredMimeType || "audio/webm";
            const blob = new Blob(chunks, { type: actualMimeType });
            if (blob.size === 0) {
              setStatus("录音文件为空，请重新录制。", true);
              return;
            }
            recordedBlob = blob;

            resetRecordedPreview();
            recordPreviewUrl = URL.createObjectURL(blob);
            recordPreview.src = recordPreviewUrl;
            recordPreview.load();
            recordPreview.classList.add("show");
            recordPreviewWrap.classList.add("show");
            recordPreviewMeta.textContent = "已生成录音，可点击播放器左侧按钮播放";
            fileNameEl.textContent = "已录制音频，提交时将使用这段录音";
            setStatus('录音完成，可以点击"开始转写"。', false);
          };

          mediaRecorder.start();
          recordStartTime = Date.now();
          recordInterval = window.setInterval(updateRecordTimer, 1000);
          updateRecordTimer();
          recordLabel.textContent = "停止录音";
          recordIndicator.classList.add("active");
          setStatus("正在录音…", false);
        } catch (err) {
          const message = err instanceof Error ? err.message : "无法访问麦克风";
          setStatus(message, true);
        }
      });

      fileInput.addEventListener("change", () => {
        if (mediaRecorder && mediaRecorder.state === "recording") {
          stopRecording();
        }
        recordedBlob = null;
        resetRecordedPreview();
        recordTimer.textContent = "00:00";
        recordLabel.textContent = "开始录音";
        const file = fileInput.files && fileInput.files[0];
        fileNameEl.textContent = file ? file.name : "未选择任何文件";
      });

      taskInput.addEventListener("change", updateModeUI);
      updateModeUI();

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        let file = null;

        if (recordedBlob) {
          const ext = recordedBlob.type.includes("mp4") ? "m4a" : "webm";
          file = new File([recordedBlob], "recording." + ext, { type: recordedBlob.type });
        } else {
          file = fileInput.files && fileInput.files[0];
        }

        if (!file) {
          setStatus("请先选择音频文件或录制一段音频。", true);
          return;
        }

        submitButton.disabled = true;
        setStatus("正在上传并转写，长音频会更慢一些。", false);
        transcriptEl.textContent = "处理中...";
        rawOutputEl.textContent = "处理中...";
        statLanguageEl.textContent = "-";
        statDurationEl.textContent = "-";
        statWordsEl.textContent = "-";
        resultTitleEl.textContent = "转写结果";
        mainTextTitleEl.textContent = "文本";
        sourceCardEl.style.display = "none";
        sourceTranscriptEl.textContent = "-";

        try {
          const formData = new FormData();
          formData.set("file", file);

          if (audioLanguageInput.value.trim()) formData.set("audio_language", audioLanguageInput.value.trim());
          if (taskInput.value) formData.set("task", taskInput.value);
          if (taskInput.value === "translate" && targetLanguageInput.value) {
            formData.set("target_text_language", targetLanguageInput.value);
          }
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
            const mode = payload.mode || "transcribe";

            lastText = transcript;
            resultTitleEl.textContent = mode === "translate" ? "翻译结果" : "转写结果";
            mainTextTitleEl.textContent = mode === "translate" ? "翻译文本" : "文本";
            transcriptEl.textContent = transcript || "模型返回了空文本。";
            rawOutputEl.textContent = JSON.stringify(payload, null, 2);
            statLanguageEl.textContent =
              (result.translation && result.translation.source_language) ||
              (result.transcription_info && result.transcription_info.language) ||
              "-";
            statDurationEl.textContent = formatSeconds(result.transcription_info && result.transcription_info.duration);
            statWordsEl.textContent = typeof result.word_count === "number" ? String(result.word_count) : "-";

            if (mode === "translate" && result.source_text) {
              sourceCardEl.style.display = "block";
              sourceTranscriptEl.textContent = result.source_text;
            }

            setStatus(mode === "translate" ? "翻译完成。" : "转写完成。", false);
          } else {
            const text = await response.text();
            lastText = text;
            transcriptEl.textContent = text || "模型返回了空文本。";
            rawOutputEl.textContent = text || "";
            setStatus(taskInput.value === "translate" ? "翻译完成。" : "转写完成。", false);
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
