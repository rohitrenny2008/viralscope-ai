const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

const analysisSchema = {
  type: "object",
  properties: {
    titles: { type: "array", items: { type: "string" } },
    hooks: { type: "array", items: { type: "string" } },
    caption: { type: "string" },
    hashtags: { type: "array", items: { type: "string" } },
    thumbnail: { type: "string" },
    structure: { type: "string" },
    posting: { type: "string" }
  },
  required: ["titles", "hooks", "caption", "hashtags", "thumbnail", "structure", "posting"],
  additionalProperties: false
};

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/analyze") {
      if (request.method !== "POST") {
        return json({ error: "Use POST to analyze content." }, 405);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Request body must be valid JSON." }, 400);
      }

      const content = typeof body.content === "string" ? body.content.trim() : "";
      const platform = typeof body.platform === "string" ? body.platform.slice(0, 80) : "Unknown";

      if (!content) return json({ error: "Enter content to analyze." }, 400);
      if (content.length > 6000) {
        return json({ error: "Keep the draft under 6,000 characters." }, 413);
      }

      try {
        const result = await env.AI.run(MODEL, {
          messages: [
            {
              role: "system",
              content:
                "You help creators improve a draft. Base every suggestion on the draft text and " +
                "infer the topic directly from it. Ignore the selected dashboard niche. Keep " +
                "factual claims grounded in the draft. Do " +
                "not default to technology or AI. Never invent products, claims, people, or " +
                "specific facts. Keep suggestions general when the draft is vague. Give " +
                "specific, constructive improvements when it provides enough detail. " +
                "Return exactly three titles, three hooks, a concise caption, five relevant " +
                "hashtags, thumbnail advice, a short content structure, and practical posting " +
                "advice. Do not promise views, virality, or growth."
            },
            {
              role: "user",
              content: `Platform: ${platform}\n\nCreator draft (source for its facts):\n${content}`
            }
          ],
          response_format: {
            type: "json_schema",
            json_schema: analysisSchema
          }
        });

        const generated = result?.response ?? result?.choices?.[0]?.message?.content ?? result;
        const analysis = typeof generated === "string" ? JSON.parse(generated) : generated;

        if (!analysis || typeof analysis !== "object" || !Array.isArray(analysis.titles)) {
          throw new Error("The model returned an unexpected response shape.");
        }

        return json(analysis);
      } catch (error) {
        console.error("Workers AI content analysis failed:", error?.message || error);
        return json({ error: "Analysis failed. Please try again in a moment." }, 502);
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ error: "API route not found." }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
