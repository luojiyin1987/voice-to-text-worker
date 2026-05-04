import { HttpError } from "./errors";
import type { AppTask, GetterBag, ParsedRequest, ResponseFormat, WhisperRequest } from "./types";
import {
  arrayBufferToBase64,
  fileToBase64,
  getAudioFromJson,
  getBooleanValue,
  getFileFromForm,
  getJsonBoolean,
  getJsonNumber,
  getJsonString,
  getNumberValue,
  getTextEntry,
  normalizeLanguageCode,
} from "./utils";

export async function parseRequest(request: Request, url: URL): Promise<ParsedRequest> {
  const contentType = request.headers.get("content-type") ?? "";
  const queryParams = url.searchParams;

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const file = getFileFromForm(form);
    const mode = parseMode({
      get: (key) => getTextEntry(form, key) ?? queryParams.get(key),
    });
    const input = buildWhisperInput(
      await fileToBase64(file),
      getWhisperOptions({
        get: (key) => getTextEntry(form, key) ?? queryParams.get(key),
      }),
    );

    return {
      mode,
      input,
      responseFormat: getResponseFormat(
        getTextEntry(form, "response_format") ?? queryParams.get("response_format") ?? queryParams.get("format"),
      ),
      targetTextLanguage: getTargetTextLanguage({
        get: (key) => getTextEntry(form, key) ?? queryParams.get(key),
      }, mode),
    };
  }

  if (contentType.includes("application/json")) {
    const body = (await request.json()) as Record<string, unknown> & {
      audio?: unknown;
      audioUrl?: unknown;
      audio_url?: unknown;
      audio_language?: unknown;
      target_text_language?: unknown;
      target_language?: unknown;
      task?: unknown;
      response_format?: unknown;
      format?: unknown;
    };
    const audio = await getAudioFromJson(body);
    const mode = parseMode({
      get: (key) => getJsonString(body[key]) ?? queryParams.get(key),
    });
    const input = buildWhisperInput(
      audio,
      getWhisperOptions({
        get: (key) => getJsonString(body[key]) ?? queryParams.get(key),
        getBoolean: (key) => getJsonBoolean(body[key]),
        getNumber: (key) => getJsonNumber(body[key]),
      }),
    );

    return {
      mode,
      input,
      responseFormat: getResponseFormat(
        getJsonString(body.response_format) ??
          getJsonString(body.format) ??
          queryParams.get("response_format") ??
          queryParams.get("format"),
      ),
      targetTextLanguage: getTargetTextLanguage({
        get: (key) => getJsonString(body[key]) ?? queryParams.get(key),
      }, mode),
    };
  }

  if (contentType.startsWith("audio/") || contentType.includes("application/octet-stream")) {
    const bytes = await request.arrayBuffer();

    if (bytes.byteLength === 0) {
      throw new HttpError(400, "Request body is empty");
    }

    const mode = parseMode({
      get: (key) => queryParams.get(key),
    });
    const input = buildWhisperInput(
      arrayBufferToBase64(bytes),
      getWhisperOptions({
        get: (key) => queryParams.get(key),
      }),
    );

    return {
      mode,
      input,
      responseFormat: getResponseFormat(queryParams.get("response_format") ?? queryParams.get("format")),
      targetTextLanguage: getTargetTextLanguage({
        get: (key) => queryParams.get(key),
      }, mode),
    };
  }

  throw new HttpError(
    415,
    "Unsupported content type. Use multipart/form-data, application/json, audio/*, or application/octet-stream.",
  );
}

function parseMode(getters: GetterBag): AppTask {
  const raw = getters.get("task");
  if (!raw || raw === "transcribe") {
    return "transcribe";
  }
  if (raw === "translate") {
    return "translate";
  }
  throw new HttpError(400, "task must be either 'transcribe' or 'translate'");
}

function getTargetTextLanguage(getters: GetterBag, mode: AppTask): string | undefined {
  if (mode !== "translate") {
    return undefined;
  }

  const raw =
    getters.get("target_text_language") ??
    getters.get("target_language") ??
    getters.get("translate_to");

  return normalizeLanguageCode(raw || "en");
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

function buildWhisperInput(
  audio: string,
  options: ReturnType<typeof getWhisperOptions>,
): WhisperRequest {
  return {
    audio,
    task: "transcribe",
    ...options,
  };
}

function getWhisperOptions(getters: GetterBag) {
  const language = getters.get("audio_language") ?? getters.get("language");
  const initialPrompt = getters.get("initial_prompt");
  const prefix = getters.get("prefix");
  const vadFilter = getBooleanValue("vad_filter", getters);
  const conditionOnPreviousText = getBooleanValue("condition_on_previous_text", getters);
  const beamSize = getNumberValue("beam_size", getters);
  const noSpeechThreshold = getNumberValue("no_speech_threshold", getters);
  const compressionRatioThreshold = getNumberValue("compression_ratio_threshold", getters);
  const logProbThreshold = getNumberValue("log_prob_threshold", getters);
  const hallucinationSilenceThreshold = getNumberValue("hallucination_silence_threshold", getters);

  const options: Omit<WhisperRequest, "audio"> = {};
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
