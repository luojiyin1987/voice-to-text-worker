import { HttpError } from "./errors";
import type { ResponseFormat, SuccessPayload } from "./types";

export function formatResponse(payload: SuccessPayload, responseFormat: ResponseFormat): Response {
  if (responseFormat === "text") {
    return new Response(payload.result.text, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
      },
    });
  }

  if (responseFormat === "vtt") {
    if (payload.mode === "translate") {
      throw new HttpError(400, "response_format=vtt is only supported when task=transcribe");
    }

    return new Response(payload.result.vtt ?? "", {
      headers: {
        "content-type": "text/vtt; charset=utf-8",
      },
    });
  }

  return Response.json(payload);
}

export function handleError(error: unknown): Response {
  if (error instanceof HttpError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  const message = error instanceof Error ? error.message : "Unexpected error";
  console.error("[voice-to-text-worker] transcribe error:", error);
  return Response.json({ error: message }, { status: 500 });
}

export function withCors(response: Response): Response {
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
