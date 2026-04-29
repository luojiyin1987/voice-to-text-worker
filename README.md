# voice-to-text-worker

一个基于 Cloudflare Workers AI 的声音转文字服务，模型固定为 `@cf/openai/whisper-large-v3-turbo`，并通过 `Wrangler` 直接开发和部署。

## 功能

- `GET /` 提供浏览器上传页面
- `GET /api` 返回服务元信息
- `POST /transcribe` 调用 Workers AI Whisper 做语音识别
- 支持 `multipart/form-data` 文件上传
- 支持 `application/json` 传 base64 音频或远程 `audioUrl`
- 支持直接 `POST` 原始音频流
- 支持输出 `json`、`text`、`vtt`

## 本地开发

```bash
npm install
npm run dev
```

`Wrangler` 启动后会把 Worker 跑在本地开发环境里。打开 `http://127.0.0.1:8787/` 就能看到上传页面。这个项目已经在 `wrangler.toml` 里配置了 Workers AI 绑定：

```toml
[ai]
binding = "AI"
```

## 部署

先登录 Cloudflare：

```bash
npx wrangler login
```

然后部署：

```bash
npm run deploy
```

## 调用示例

### 1. 表单上传文件

```bash
curl -X POST "http://127.0.0.1:8787/transcribe?format=text" \
  -F "file=@./demo.mp3" \
  -F "language=zh" \
  -F "vad_filter=true"
```

### 2. 直接上传原始音频

```bash
curl -X POST "http://127.0.0.1:8787/transcribe?language=en&task=transcribe&format=json" \
  -H "Content-Type: audio/mpeg" \
  --data-binary @./demo.mp3
```

### 3. JSON + 远程音频 URL

```bash
curl -X POST "http://127.0.0.1:8787/transcribe" \
  -H "Content-Type: application/json" \
  -d '{
    "audioUrl": "https://example.com/demo.mp3",
    "language": "zh",
    "response_format": "json"
  }'
```

### 4. JSON + base64 音频

```bash
AUDIO_BASE64=$(base64 < ./demo.mp3 | tr -d '\n')

curl -X POST "http://127.0.0.1:8787/transcribe" \
  -H "Content-Type: application/json" \
  -d "{
    \"audio\": \"${AUDIO_BASE64}\",
    \"language\": \"zh\",
    \"response_format\": \"text\"
  }"
```

## 可选参数

以下参数会透传给 Whisper：

- `task`: `transcribe` 或 `translate`
- `language`: ISO 639-1 语言码，例如 `zh`、`en`
- `vad_filter`: 是否启用 VAD
- `initial_prompt`
- `prefix`
- `beam_size`
- `condition_on_previous_text`
- `no_speech_threshold`
- `compression_ratio_threshold`
- `log_prob_threshold`
- `hallucination_silence_threshold`

额外响应参数：

- `response_format` / `format`: `json`、`text`、`vtt`

## 校验

```bash
npm run check
npx wrangler deploy --dry-run
```

## 说明

Cloudflare 官方文档说明了两点和本项目直接相关：

- Workers AI 通过 `wrangler.toml` 的 `[ai] binding = "AI"` 暴露到 `env.AI`
- `@cf/openai/whisper-large-v3-turbo` 支持 `transcribe` / `translate`，并返回文本、分段和 `vtt`

如果后面要处理更大的音频文件，可以再加一层分片转写流程。Cloudflare 官方也有针对大文件 chunking 的 Whisper 教程。
