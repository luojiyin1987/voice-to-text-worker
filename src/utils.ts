import { HttpError } from "./errors";
import type { GetterBag, TranscribeJsonBody } from "./types";

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";

  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
}

export function normalizeLanguageCode(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  const normalized = value.trim().toLowerCase().replace("_", "-");
  if (!normalized) {
    return "";
  }

  if (normalized === "english" || normalized === "en-us" || normalized === "en-gb") {
    return "en";
  }

  if (normalized === "chinese" || normalized === "zh-cn" || normalized === "zh-hans" || normalized === "zh-hant") {
    return "zh";
  }

  return normalized.split("-")[0];
}

export function getJsonString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value : undefined;
}

export function getJsonBoolean(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

export function getJsonNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function getBooleanValue(key: string, getters: GetterBag): boolean | undefined {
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

export function getNumberValue(key: string, getters: GetterBag): number | undefined {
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

export function parseBoolean(value: string, key: string): boolean {
  const normalized = value.trim().toLowerCase();

  if (normalized === "true" || normalized === "1") {
    return true;
  }

  if (normalized === "false" || normalized === "0") {
    return false;
  }

  throw new HttpError(400, `${key} must be a boolean`);
}

export function parseNumber(value: string, key: string): number {
  const parsed = Number(value);

  if (Number.isFinite(parsed)) {
    return parsed;
  }

  throw new HttpError(400, `${key} must be a number`);
}

export function getTextEntry(form: FormData, key: string): string | null {
  const entry = form.get(key);
  return typeof entry === "string" ? entry : null;
}

export function getFileFromForm(form: FormData): File {
  const entry = form.get("file") ?? form.get("audio");

  if (!(entry instanceof File)) {
    throw new HttpError(400, "multipart/form-data requires a 'file' field");
  }

  return entry;
}

export async function fileToBase64(file: File): Promise<string> {
  return arrayBufferToBase64(await file.arrayBuffer());
}

export async function getAudioFromJson(body: TranscribeJsonBody): Promise<string> {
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

  return arrayBufferToBase64(await response.arrayBuffer());
}
