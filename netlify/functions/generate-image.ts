import { generateSceneImage, HttpError } from "../../server/geminiService";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

export default async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: JSON_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: JSON_HEADERS,
    });
  }

  let payload: any;
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON request body." }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  if (!payload?.prompt || typeof payload.prompt !== "string" || !payload.prompt.trim()) {
    return new Response(JSON.stringify({ error: "Prompt is required" }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(encoder.encode(" "));
      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(" "));
        } catch {
          clearInterval(keepAlive);
        }
      }, 2000);

      try {
        const result = await generateSceneImage(payload.prompt);
        clearInterval(keepAlive);
        controller.enqueue(encoder.encode(JSON.stringify(result)));
      } catch (error: any) {
        clearInterval(keepAlive);
        console.error("Netlify /api/generate-image error:", error);
        const message =
          error instanceof HttpError
            ? error.message
            : error?.message || "Image generation failed";
        controller.enqueue(encoder.encode(JSON.stringify({ error: message })));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: JSON_HEADERS,
  });
};
