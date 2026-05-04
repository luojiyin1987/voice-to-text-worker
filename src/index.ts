import type { Env } from "./types";
import { parseRequest } from "./parse-request";
import { buildSuccessPayload, getServiceDescription } from "./transcribe";
import { formatResponse, handleError, withCors } from "./response";
import { renderHomePage } from "./page";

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
        const transcript = await env.AI.run("@cf/openai/whisper-large-v3-turbo", parsed.input);
        const payload = await buildSuccessPayload(env, parsed, transcript);
        return withCors(formatResponse(payload, parsed.responseFormat));
      } catch (error) {
        return withCors(handleError(error));
      }
    }

    return withCors(Response.json({ error: "Not found" }, { status: 404 }));
  },
};

export default worker;
