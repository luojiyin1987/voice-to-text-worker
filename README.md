# voice-to-text-worker

一个基于 Cloudflare Workers AI 的声音转文字服务，模型固定为 `@cf/openai/whisper-large-v3-turbo`，并通过 `Wrangler` 直接开发和部署。

## 功能

- `GET /` 提供浏览器上传页面
- `GET /api` 返回服务元信息
- `POST /transcribe` 调用 Workers AI Whisper 做语音识别
- `task=transcribe` 返回原文转写
- `task=translate` 先转写原文，再调用 `@cf/meta/m2m100-1.2b` 翻译成目标文本语言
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
  -F "audio_language=zh" \
  -F "vad_filter=true"
```

### 2. 直接上传原始音频

```bash
curl -X POST "http://127.0.0.1:8787/transcribe?audio_language=en&task=transcribe&format=json" \
  -H "Content-Type: audio/mpeg" \
  --data-binary @./demo.mp3
```

### 3. JSON + 远程音频 URL

```bash
curl -X POST "http://127.0.0.1:8787/transcribe" \
  -H "Content-Type: application/json" \
  -d '{
    "audioUrl": "https://example.com/demo.mp3",
    "audio_language": "zh",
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
    \"audio_language\": \"zh\",
    \"response_format\": \"text\"
  }"
```

### 5. 先转写，再翻译成英文

```bash
curl -X POST "http://127.0.0.1:8787/transcribe" \
  -F "file=@./demo-zh.mp3" \
  -F "task=translate" \
  -F "audio_language=zh" \
  -F "target_text_language=en" \
  -F "response_format=json"
```

## 可选参数

以下参数会透传给 Whisper：

- `task`: `transcribe` 或 `translate`
- `audio_language`: 音频语言码，例如 `zh`、`en`
- `target_text_language`: 仅 `translate` 模式下使用，例如 `en`、`zh`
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

## Workers AI 额度

Cloudflare Workers AI **Free 计划**每天提供 **10,000 Neurons**。

| 模型 | 估算消耗 | 每日可处理量（Free） |
|------|----------|----------------------|
| `@cf/openai/whisper-large-v3-turbo` | ~1,000 Neurons / 分钟音频 | 约 **5–10 分钟** |
| `@cf/meta/m2m100-1.2b` | ~1–5 Neurons / 100 字符 | 可忽略 |

> 💡 短语音（几十秒）Free 额度完全够用。如需处理长音频，可升级到 **Workers Paid**（$0.011 / 1,000 Neurons）或订阅 **Workers Pro**。
>
> 用量查询：Cloudflare Dashboard → Workers & Pages → AI

## 说明

Cloudflare 官方文档说明了两点和本项目直接相关：

- Workers AI 通过 `wrangler.toml` 的 `[ai] binding = "AI"` 暴露到 `env.AI`
- `@cf/openai/whisper-large-v3-turbo` 支持 `transcribe` / `translate`，并返回文本、分段和 `vtt`
- `@cf/meta/m2m100-1.2b` 可对文本执行多语言翻译，输入 `text`、`source_lang`、`target_lang`

如果后面要处理更大的音频文件，可以再加一层分片转写流程。Cloudflare 官方也有针对大文件 chunking 的 Whisper 教程。
