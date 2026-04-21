const http = require("http");
const fs = require("fs/promises");
const path = require("path");

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const PORT = Number(process.env.PORT) || 3000;

const STATIC_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

const RUNTIME_FILES = {
  inquiries: "inquiries.json",
  subscribers: "subscribers.json",
};

const estimateBase = {
  "album-art": { min: 600, max: 1200, timeline: "6-10 days" },
  "campaign-system": { min: 1800, max: 3800, timeline: "2-4 weeks" },
  "concept-world": { min: 1400, max: 3200, timeline: "2-3 weeks" },
  "collector-drop": { min: 2200, max: 5200, timeline: "3-5 weeks" },
};

const complexityMap = {
  focused: 1,
  elevated: 1.25,
  cinematic: 1.55,
};

const timelineMap = {
  standard: 1,
  priority: 1.2,
  express: 1.45,
};

async function ensureRuntimeFiles() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  for (const fileName of Object.values(RUNTIME_FILES)) {
    const target = path.join(DATA_DIR, fileName);

    try {
      await fs.access(target);
    } catch {
      await fs.writeFile(target, "[]\n", "utf8");
    }
  }
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload));
}

function sendText(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
  });
  response.end(payload);
}

async function readJson(fileName) {
  const raw = await fs.readFile(path.join(DATA_DIR, fileName), "utf8");
  return JSON.parse(raw);
}

async function writeJson(fileName, payload) {
  const target = path.join(DATA_DIR, fileName);
  const nextValue = `${JSON.stringify(payload, null, 2)}\n`;
  await fs.writeFile(target, nextValue, "utf8");
}

function sanitizeText(value, maxLength = 2000) {
  return String(value || "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, maxLength);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function parseJsonBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);

    const totalSize = chunks.reduce((sum, part) => sum + part.length, 0);
    if (totalSize > 1_000_000) {
      throw new Error("Request body too large.");
    }
  }

  if (chunks.length === 0) {
    return {};
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  return JSON.parse(raw);
}

function buildVisionBrief(payload) {
  const subject = sanitizeText(payload.subject, 120) || "an AI artist portrait";
  const style = sanitizeText(payload.style, 120) || "cinematic editorial";
  const mood = sanitizeText(payload.mood, 120) || "luminous and precise";
  const deliverable =
    sanitizeText(payload.deliverable, 120) || "for a premium homepage hero";

  return {
    headline: "Neural brief generated",
    prompt: [
      `Create ${subject} in a ${style} visual language,`,
      `${mood} atmosphere, high-detail material rendering, intentional negative space,`,
      `gallery-grade lighting, premium contrast, future-facing art direction,`,
      `${deliverable}.`,
    ].join(" "),
    direction: [
      "Start with a strong silhouette before texture.",
      "Use one dominant light color and one supporting accent.",
      "Keep the composition clean enough for public-facing branding.",
    ],
    checklist: [
      "Hero focal point",
      "Readable composition",
      "Luxury color grading",
      "Portfolio-ready finish",
    ],
  };
}

function buildEstimate(payload) {
  const projectType = sanitizeText(payload.projectType, 80) || "album-art";
  const complexity = sanitizeText(payload.complexity, 40) || "focused";
  const turnaround = sanitizeText(payload.turnaround, 40) || "standard";

  const base = estimateBase[projectType] || estimateBase["album-art"];
  const complexityMultiplier = complexityMap[complexity] || 1;
  const timelineMultiplier = timelineMap[turnaround] || 1;

  const min = Math.round(base.min * complexityMultiplier * timelineMultiplier);
  const max = Math.round(base.max * complexityMultiplier * timelineMultiplier);

  return {
    range: `$${min.toLocaleString()} - $${max.toLocaleString()}`,
    timeline: base.timeline,
    note:
      "Estimate is a starting range for public-facing planning. Final pricing depends on licensing, revision count, and delivery format.",
  };
}

async function serveStatic(requestPath, response) {
  const safePath = requestPath === "/" ? "/index.html" : requestPath;

  if (safePath.startsWith("/api/") || safePath.startsWith("/data/")) {
    sendText(response, 404, "Not found");
    return;
  }

  const normalized = path.normalize(decodeURIComponent(safePath)).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(ROOT, normalized);

  if (!filePath.startsWith(ROOT)) {
    sendText(response, 403, "Forbidden");
    return;
  }

  const extension = path.extname(filePath);
  const contentType = STATIC_TYPES[extension];

  if (!contentType) {
    sendText(response, 404, "Not found");
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    response.writeHead(200, { "Content-Type": contentType });
    response.end(file);
  } catch {
    sendText(response, 404, "Not found");
  }
}

async function handleApi(request, response, requestUrl) {
  if (request.method === "GET" && requestUrl.pathname === "/api/health") {
    sendJson(response, 200, { status: "ok", timestamp: new Date().toISOString() });
    return;
  }

  if (request.method === "GET" && requestUrl.pathname === "/api/site") {
    sendJson(response, 200, await readJson("site.json"));
    return;
  }

  if (request.method === "GET" && requestUrl.pathname === "/api/portfolio") {
    sendJson(response, 200, await readJson("portfolio.json"));
    return;
  }

  if (request.method === "GET" && requestUrl.pathname === "/api/videos") {
    sendJson(response, 200, await readJson("videos.json"));
    return;
  }

  if (request.method === "GET" && requestUrl.pathname === "/api/testimonials") {
    sendJson(response, 200, await readJson("testimonials.json"));
    return;
  }

  if (request.method === "POST" && requestUrl.pathname === "/api/vision-brief") {
    const payload = await parseJsonBody(request);
    sendJson(response, 200, buildVisionBrief(payload));
    return;
  }

  if (request.method === "POST" && requestUrl.pathname === "/api/estimate") {
    const payload = await parseJsonBody(request);
    sendJson(response, 200, buildEstimate(payload));
    return;
  }

  if (request.method === "POST" && requestUrl.pathname === "/api/contact") {
    const payload = await parseJsonBody(request);
    const name = sanitizeText(payload.name, 120);
    const email = sanitizeText(payload.email, 120);
    const company = sanitizeText(payload.company, 120);
    const projectType = sanitizeText(payload.projectType, 80);
    const budget = sanitizeText(payload.budget, 80);
    const message = sanitizeText(payload.message, 4000);
    const consent = Boolean(payload.consent);

    if (!name || !message || !consent || !isValidEmail(email)) {
      sendJson(response, 400, {
        error: "Please provide a valid name, email, message, and consent.",
      });
      return;
    }

    const inquiries = await readJson(RUNTIME_FILES.inquiries);
    const entry = {
      id: `inq_${Date.now()}`,
      name,
      email,
      company,
      projectType,
      budget,
      message,
      consent,
      createdAt: new Date().toISOString(),
      retention: "30 days recommended before review",
    };

    inquiries.unshift(entry);
    await writeJson(RUNTIME_FILES.inquiries, inquiries);

    sendJson(response, 201, {
      message: "Inquiry stored successfully.",
      ticketId: entry.id,
    });
    return;
  }

  if (request.method === "POST" && requestUrl.pathname === "/api/subscribe") {
    const payload = await parseJsonBody(request);
    const email = sanitizeText(payload.email, 120).toLowerCase();
    const consent = Boolean(payload.consent);

    if (!isValidEmail(email) || !consent) {
      sendJson(response, 400, {
        error: "Please provide a valid email address and consent.",
      });
      return;
    }

    const subscribers = await readJson(RUNTIME_FILES.subscribers);
    const existing = subscribers.find((entry) => entry.email === email);

    if (!existing) {
      subscribers.unshift({
        id: `sub_${Date.now()}`,
        email,
        consent,
        createdAt: new Date().toISOString(),
      });
      await writeJson(RUNTIME_FILES.subscribers, subscribers);
    }

    sendJson(response, 200, {
      message: existing ? "You are already on the signal list." : "Subscribed successfully.",
      totalSubscribers: existing ? subscribers.length : subscribers.length,
    });
    return;
  }

  sendText(response, 404, "Not found");
}

async function requestListener(request, response) {
  try {
    const requestUrl = new URL(request.url, `http://${request.headers.host || "localhost"}`);

    if (requestUrl.pathname.startsWith("/api/")) {
      await handleApi(request, response, requestUrl);
      return;
    }

    await serveStatic(requestUrl.pathname, response);
  } catch (error) {
    sendJson(response, 500, {
      error: "Server error",
      detail: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

async function start() {
  await ensureRuntimeFiles();

  const server = http.createServer(requestListener);

  server.listen(PORT, () => {
    console.log(`Astra Atelier server running on http://localhost:${PORT}`);
  });
}

start();
