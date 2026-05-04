import { HttpError } from "./errors";
import type { AppTask, ResponseFormat, SuccessPayload, WhisperResponse } from "./types";
import { MODEL, TRANSLATION_MODEL } from "./types";
import type { Env } from "./types";
import { normalizeLanguageCode } from "./utils";

export async function buildSuccessPayload(
  env: Env,
  parsed: { mode: AppTask; targetTextLanguage?: string; input: { language?: string } },
  transcript: WhisperResponse,
): Promise<SuccessPayload> {
  if (parsed.mode === "transcribe") {
    return {
      ok: true,
      mode: "transcribe",
      models: {
        transcription: MODEL,
      },
      result: {
        text: transcript.text,
        transcription_info: transcript.transcription_info,
        word_count: transcript.word_count,
        segments: transcript.segments,
        vtt: transcript.vtt,
      },
    };
  }

  const targetLanguage = normalizeLanguageCode(parsed.targetTextLanguage || "en");
  const sourceLanguage = normalizeLanguageCode(
    transcript.transcription_info?.language || parsed.input.language || "auto",
  );

  const translatedText =
    sourceLanguage && sourceLanguage === targetLanguage
      ? transcript.text
      : (
          await env.AI.run(TRANSLATION_MODEL, {
            text: transcript.text,
            source_lang: sourceLanguage || undefined,
            target_lang: targetLanguage,
          })
        ).translated_text;

  return {
    ok: true,
    mode: "translate",
    models: {
      transcription: MODEL,
      translation: TRANSLATION_MODEL,
    },
    result: {
      text: translatedText,
      source_text: transcript.text,
      transcription_info: transcript.transcription_info,
      word_count: transcript.word_count,
      segments: transcript.segments,
      translation: {
        source_language: sourceLanguage || transcript.transcription_info?.language,
        target_language: targetLanguage,
      },
    },
  };
}

export function getServiceDescription() {
  return {
    name: "voice-to-text-worker",
    model: MODEL,
    endpoints: {
      homepage: "GET /",
      metadata: "GET /api",
      transcribe: "POST /transcribe",
    },
    task_behavior: {
      transcribe: "Whisper outputs the original-language transcript",
      translate: "Whisper transcribes first, then m2m100 translates the text to the chosen target language",
    },
    accepted_content_types: [
      "multipart/form-data",
      "application/json",
      "audio/*",
      "application/octet-stream",
    ],
    audio_input_format: "base64",
  };
}
