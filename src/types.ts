export const MODEL = "@cf/openai/whisper-large-v3-turbo";
export const TRANSLATION_MODEL = "@cf/meta/m2m100-1.2b";

export type AppTask = "transcribe" | "translate";
export type ResponseFormat = "json" | "text" | "vtt";

export interface WhisperRequest {
  audio: string;
  task?: "transcribe";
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

export interface WhisperWord {
  word: string;
  start: number;
  end: number;
}

export interface WhisperSegment {
  start: number;
  end: number;
  text: string;
  temperature?: number;
  avg_logprob?: number;
  compression_ratio?: number;
  no_speech_prob?: number;
  words?: WhisperWord[];
}

export interface WhisperResponse {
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

export interface TranslationRequest {
  text: string;
  source_lang?: string;
  target_lang: string;
}

export interface TranslationResponse {
  translated_text: string;
}

export interface Env {
  AI: {
    run(model: string, input: WhisperRequest): Promise<WhisperResponse>;
    run(model: typeof TRANSLATION_MODEL, input: TranslationRequest): Promise<TranslationResponse>;
  };
}

export interface ParsedRequest {
  mode: AppTask;
  input: WhisperRequest;
  responseFormat: ResponseFormat;
  targetTextLanguage?: string;
}

export interface ResultPayload {
  text: string;
  source_text?: string;
  transcription_info?: WhisperResponse["transcription_info"];
  word_count?: number;
  segments?: WhisperSegment[];
  vtt?: string;
  translation?: {
    source_language?: string;
    target_language?: string;
  };
}

export interface SuccessPayload {
  ok: true;
  mode: AppTask;
  models: {
    transcription: string;
    translation?: string;
  };
  result: ResultPayload;
}

export type GetterBag = {
  get(key: string): string | null | undefined;
  getBoolean?: (key: string) => boolean | undefined;
  getNumber?: (key: string) => number | undefined;
};

export type TranscribeJsonBody = Record<string, unknown> & {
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
