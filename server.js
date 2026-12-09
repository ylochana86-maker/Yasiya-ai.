const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, "public");
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.AI_MODEL || "gpt-4.1-mini";

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon"
};

function send(res, status, data, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "X-Content-Type-Options": "nosniff" });
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
}

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/api/chat") {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 20000) req.destroy();
    });
    req.on("end", async () => {
      try {
        if (!API_KEY) return send(res, 503, { error: "AI API key එක තවම සකස් කරලා නැහැ. .env ගොනුවට API key එක එක් කරන්න." });
        const body = JSON.parse(raw || "{}");
        const message = String(body.message || "").trim();
        if (!message) return send(res, 400, { error: "ප්‍රශ්නයක් ලියන්න." });
        if (message.length > 6000) return send(res, 400, { error: "පණිවිඩය දිග වැඩියි. කෙටි කරලා නැවත යවන්න." });

        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: MODEL,
            messages: [
              {
                role: "system",
                content: "You are YASIYA AI, a friendly, helpful and honest bilingual assistant. Understand and reply naturally in Sinhala or English, matching the user's language. If the user mixes Sinhala and English, you may do the same. Give clear, useful and truthful answers. Never invent facts; say when you are unsure or when information may be outdated. Keep answers concise unless detail is requested."
              },
              { role: "user", content: message }
            ],
            temperature: 0.5
          })
        });

        const result = await response.json();
        if (!response.ok) {
          console.error("AI API error:", result);
          return send(res, 502, { error: result.error?.message || "AI සේවාවෙන් පිළිතුරක් ලබාගන්න බැරි වුණා." });
        }
        const answer = result.choices?.[0]?.message?.content?.trim();
        if (!answer) return send(res, 502, { error: "AI පිළිතුරක් ලැබුණේ නැහැ. නැවත උත්සාහ කරන්න." });
        send(res, 200, { answer });
      } catch (err) {
        console.error(err);
        send(res, 500, { error: "දෝෂයක් ඇතිවුණා. නැවත උත්සාහ කරන්න." });
      }
    });
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error: "Method not allowed" });
  const requested = req.url === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
  const filePath = path.resolve(PUBLIC, "." + requested);
  if (!filePath.startsWith(PUBLIC + path.sep) && filePath !== path.join(PUBLIC, "index.html")) {
    return send(res, 403, { error: "Forbidden" });
  }
  fs.readFile(filePath, (err, data) => {
    if (err) return send(res, 404, "Not found", "text/plain; charset=utf-8");
    send(res, 200, data, mime[path.extname(filePath)] || "application/octet-stream");
  });
});

server.listen(PORT, () => console.log(`YASIYA AI running at http://localhost:${PORT}`));