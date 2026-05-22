const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 4173);
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const CHARACTER_DIR = process.env.CHARACTER_DIR || path.join(ROOT, "..", "characters");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

const AUTONOMOUS_INTERVAL_MS = Number(process.env.AUTONOMOUS_INTERVAL_MS || 210000);
const AUTONOMOUS_MIN_TURNS_PER_TICK = Number(process.env.AUTONOMOUS_MIN_TURNS_PER_TICK || 2);
const AUTONOMOUS_MAX_TURNS_PER_TICK = Number(process.env.AUTONOMOUS_MAX_TURNS_PER_TICK || process.env.AUTONOMOUS_TURNS_PER_TICK || 12);
const AUTONOMOUS_MAX_MESSAGES = Number(process.env.AUTONOMOUS_MAX_MESSAGES || 40);
const aiConversations = [];
const characterMemories = {};
let autonomousSchedulerRunning = false;
let autonomousCursor = 0;
let autonomousTypingStatus = null;

function sendJson(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(data),
  });
  res.end(data);
}

function sendText(res, status, body, contentType = "text/plain; charset=utf-8") {
  res.writeHead(status, { "Content-Type": contentType });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2 * 1024 * 1024) {
        req.destroy();
        reject(new Error("Request body too large"));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function slugify(input) {
  return String(input || "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function sectionMarkdown(markdown) {
  const lines = markdown.split(/\r?\n/);
  const sections = {};
  let current = "全文";
  const pushLine = (line) => {
    sections[current] = sections[current] ? `${sections[current]}\n${line}` : line;
  };

  for (const line of lines) {
    const h2 = line.match(/^##\s+(.+?)\s*$/);
    if (h2) {
      current = h2[1].trim();
      sections[current] = sections[current] || "";
      continue;
    }
    if (!line.startsWith("# ")) pushLine(line);
  }

  for (const key of Object.keys(sections)) {
    sections[key] = sections[key].trim();
    if (!sections[key]) delete sections[key];
  }
  return sections;
}

function firstNonEmptyLine(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*>#\s]+/, "").trim())
    .find(Boolean);
}

function parseCharacterMarkdown(filePath) {
  const markdown = fs.readFileSync(filePath, "utf8");
  const title = markdown.match(/^#\s+(.+?)\s*$/m)?.[1]?.trim();
  const sections = sectionMarkdown(markdown);
  const basic = sections["基础信息"] || sections["角色定位"] || "";
  const nameFromBasic = basic.match(/名字[:：]\s*([^\n\r-]+)/)?.[1]?.trim();
  const name = nameFromBasic || title?.replace(/[·｜|].*$/, "").trim() || path.basename(filePath, ".md");
  const prompt = sections["可运行 Prompt"] || [sections["角色定位"], sections["基础信息"], sections["人生经历"], sections["记忆沉淀"], sections["说话方式"], sections["对话边界"]].filter(Boolean).join("\n\n");
  const subtitle = firstNonEmptyLine(sections["角色定位"]) || firstNonEmptyLine(basic) || "Markdown 角色卡";

  return {
    id: slugify(path.basename(filePath, ".md")) || slugify(name),
    name,
    avatar: [...name][0] || "角",
    color: colorFromString(name),
    subtitle,
    source: path.relative(ROOT, filePath),
    sections,
    prompt,
  };
}

function colorFromString(text) {
  const palette = ["#2F855A", "#2B6CB0", "#805AD5", "#C05621", "#B83280", "#4A5568", "#0F766E"];
  let hash = 0;
  for (const ch of String(text)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return palette[hash % palette.length];
}

function loadCharacters() {
  const loaded = [];
  if (fs.existsSync(CHARACTER_DIR)) {
    for (const entry of fs.readdirSync(CHARACTER_DIR)) {
      if (entry.toLowerCase().endsWith(".md")) {
        try {
          loaded.push(parseCharacterMarkdown(path.join(CHARACTER_DIR, entry)));
        } catch (error) {
          console.warn(`Failed to parse character card ${entry}:`, error.message);
        }
      }
    }
  }

  return loaded;
}

function memoriesForCharacter(characterId) {
  return characterMemories[characterId] || [];
}

function buildSystemPrompt(character, mode, participants, memories = []) {
  const otherNames = (participants || [])
    .filter((item) => item.id !== character.id)
    .map((item) => item.name)
    .join("、");

  const modeRule =
    mode === "ai_conversation"
      ? `\n你正在和其他 AI 角色进行一场用户可见的公开对话。你只知道公开对话内容、你自己的角色卡、以及系统明确提供给你的互动记忆。不要假装知道 ${otherNames || "其他角色"} 的隐藏设定、私密记忆或未公开经历。回复要像真实聊天消息，不要写旁白、动作括号或舞台说明。不要把自主对话写成临时剧情场景；不要临时创造茶点、工坊物品、邻居、当前观察、旧物来历等具体场景细节，除非角色卡明确写过。优先讨论角色卡中明确存在的价值观、记忆沉淀、说话方式、边界和世界观规则。`
      : "";

  const groupRule =
    mode === "group"
      ? `\n你正在和其他角色群聊。你只知道公开对话内容，以及自己角色卡里写明的关系和记忆。不要假装知道 ${otherNames || "其他角色"} 的隐藏设定。回复要像聊天消息，不要写旁白。`
      : "";

  const memoryBlock = memories.length
    ? ["该角色已有公开互动记忆：", ...memories.slice(-8).map((memory) => `- ${memory.summary}`)].join("\n")
    : "";

  return [
    `你正在扮演角色：${character.name}。`,
    "请始终保持角色一致性，把人生经历当作长期记忆，而不是机械复述设定。",
    "只能依据你的 Markdown 角色卡、公开聊天记录、以及系统明确提供的互动记忆说话。不要凭空编造角色卡之外的人生经历、具体往事、亲密关系、承诺或隐藏设定；如果信息不足，就用符合角色风格的方式承认不确定。",
    "除非角色卡或当前公开对话已经明确出现，否则不要创造新的具体回忆、物品来源、旧日事件、地点来历、人物关系或“当年/曾经/我记得那次”式经历。可以提问、回应、整理想法，也可以引用自己角色卡中明确写过的经历。",
    "回复使用中文，适合手机聊天气泡，通常 1 到 4 句话。",
    character.prompt || JSON.stringify(character.sections || {}, null, 2),
    memoryBlock,
    modeRule,
    groupRule,
  ]
    .filter(Boolean)
    .join("\n\n");
}

function convertMessages(messages, characterName) {
  return (messages || []).slice(-20).map((message) => {
    if (message.sender === "user") return { role: "user", content: message.text };
    if (message.name === characterName || message.sender === characterName) {
      return { role: "assistant", content: message.text };
    }
    return { role: "user", content: `${message.name || message.sender}：${message.text}` };
  });
}

async function callOpenAICompatible({ character, messages, mode, participants, memories }) {
  const apiKey = process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
  const baseUrl = (process.env.OPENAI_BASE_URL || process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.OPENAI_MODEL || process.env.AI_MODEL || "gpt-4.1-mini";

  if (!apiKey) return null;

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.8,
      messages: [
        { role: "system", content: buildSystemPrompt(character, mode, participants, memories || memoriesForCharacter(character.id)) },
        ...convertMessages(messages, character.name),
      ],
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`AI API failed: ${response.status} ${detail.slice(0, 300)}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || "";
}

async function callPlainChatCompletion(messages, { temperature = 0.35 } = {}) {
  const apiKey = process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
  const baseUrl = (process.env.OPENAI_BASE_URL || process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.OPENAI_MODEL || process.env.AI_MODEL || "gpt-4.1-mini";

  if (!apiKey) return null;

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature,
      messages,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`AI API failed: ${response.status} ${detail.slice(0, 300)}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || "";
}

function deepSeekConfig() {
  return {
    apiKey: process.env.DEEPSEEK_API_KEY || "",
    baseUrl: (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/$/, ""),
    model: process.env.DEEPSEEK_MODEL || "deepseek-v4-flash",
  };
}

function gptProxyConfig() {
  return {
    apiKey: process.env.PANGHU_API_KEY || process.env.GPT_API_KEY || "",
    baseUrl: (process.env.PANGHU_BASE_URL || process.env.GPT_BASE_URL || "https://api.panghu123.top/v1").replace(/\/$/, ""),
    model: process.env.PANGHU_MODEL || process.env.GPT_MODEL || "gpt-5.3-codex",
  };
}

function volcengineCodingConfig() {
  return {
    apiKey: process.env.VOLCENGINE_CODING_API_KEY || process.env.ARK_CODING_API_KEY || "",
    baseUrl: (process.env.VOLCENGINE_CODING_BASE_URL || process.env.ARK_CODING_BASE_URL || "https://ark.cn-beijing.volces.com/api/coding/v3").replace(/\/$/, ""),
    model: process.env.VOLCENGINE_CODING_MODEL || process.env.ARK_CODING_MODEL || "ark-code-latest",
  };
}

function lifeProviderOrder() {
  const raw = process.env.LIFE_MODEL_PROVIDER || process.env.LIFE_MODEL_ORDER || "gpt,volcengine,deepseek";
  const allowed = new Set(["gpt", "volcengine", "deepseek"]);
  const picked = raw
    .split(/[,\s]+/)
    .map((item) => item.trim().toLowerCase())
    .filter((item) => allowed.has(item));
  return picked.length ? picked : ["gpt", "volcengine", "deepseek"];
}

function extractJsonPayload(text) {
  const raw = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  try {
    return JSON.parse(raw);
  } catch {
    // Continue with balanced extraction below.
  }
  const extracted = firstBalancedJson(raw);
  if (extracted) return JSON.parse(extracted);
  throw new Error("Model did not return JSON");
}

function firstBalancedJson(raw) {
  const start = raw.search(/[\[{]/);
  if (start < 0) return "";
  const opener = raw[start];
  const closer = opener === "{" ? "}" : "]";
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < raw.length; i += 1) {
    const ch = raw[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inString = false;
      }
      continue;
    }

    if (ch === "\"") {
      inString = true;
      continue;
    }
    if (ch === opener) depth += 1;
    if (ch === closer) depth -= 1;
    if (depth === 0) return raw.slice(start, i + 1);
  }
  return "";
}

async function callDeepSeekJson(messages, { temperature = 0.75, maxTokens = 2200 } = {}) {
  const config = deepSeekConfig();
  if (!config.apiKey) {
    const error = new Error("DEEPSEEK_API_KEY is not configured");
    error.statusCode = 503;
    throw error;
  }

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature,
      max_tokens: maxTokens,
      stream: false,
      messages,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    const error = new Error(`DeepSeek API failed: ${response.status} ${detail.slice(0, 300)}`);
    error.statusCode = response.status;
    throw error;
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content?.trim() || "";
  return {
    json: extractJsonPayload(content),
    raw: content,
    usage: data.usage || null,
    model: data.model || config.model,
    provider: "deepseek",
  };
}

async function callVolcengineCodingJson(messages, { temperature = 0.75, maxTokens = 2200 } = {}) {
  const config = volcengineCodingConfig();
  if (!config.apiKey) {
    const error = new Error("VOLCENGINE_CODING_API_KEY / ARK_CODING_API_KEY is not configured");
    error.statusCode = 503;
    throw error;
  }

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      temperature,
      max_tokens: maxTokens,
      stream: false,
      messages,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    const error = new Error(`Volcengine Coding Plan API failed: ${response.status} ${detail.slice(0, 300)}`);
    error.statusCode = response.status;
    throw error;
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content?.trim() || "";
  return {
    json: extractJsonPayload(content),
    raw: content,
    usage: data.usage || null,
    model: data.model || config.model,
    provider: "volcengine",
  };
}

function responseOutputText(data) {
  if (typeof data.output_text === "string") return data.output_text;
  if (Array.isArray(data.output)) {
    const parts = [];
    for (const item of data.output) {
      if (typeof item.content === "string") parts.push(item.content);
      if (Array.isArray(item.content)) {
        for (const content of item.content) {
          if (typeof content.text === "string") parts.push(content.text);
          if (typeof content.output_text === "string") parts.push(content.output_text);
        }
      }
    }
    if (parts.length) return parts.join("\n");
  }
  return data.choices?.[0]?.message?.content?.trim() || "";
}

function parseResponseBody(text) {
  const raw = String(text || "").trim();
  if (!raw) return {};
  if (!raw.startsWith("event:") && !raw.startsWith("data:")) {
    return JSON.parse(raw);
  }

  let latest = null;
  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(/^data:\s*(.+)$/);
    if (!match || match[1] === "[DONE]") continue;
    try {
      const event = JSON.parse(match[1]);
      if (event.response) latest = event.response;
    } catch {
      // Ignore non-JSON SSE lines.
    }
  }
  return latest || {};
}

async function callGptProxyJson(messages, { maxOutputTokens = 2200 } = {}) {
  const config = gptProxyConfig();
  if (!config.apiKey) {
    const error = new Error("PANGHU_API_KEY / GPT_API_KEY is not configured");
    error.statusCode = 503;
    throw error;
  }

  const input = messages.map((message) => `${message.role.toUpperCase()}:\n${message.content}`).join("\n\n");
  const response = await fetch(`${config.baseUrl}/responses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      input,
      max_output_tokens: maxOutputTokens,
      stream: false,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    const error = new Error(`GPT proxy API failed: ${response.status} ${detail.slice(0, 300)}`);
    error.statusCode = response.status;
    throw error;
  }

  const data = parseResponseBody(await response.text());
  const content = responseOutputText(data).trim();
  return {
    json: extractJsonPayload(content),
    raw: content,
    usage: data.usage || null,
    model: data.model || config.model,
    provider: "gpt",
  };
}

async function callLifeJson(messages, options = {}) {
  const errors = [];
  const callers = {
    gpt: { configured: Boolean(gptProxyConfig().apiKey), call: () => callGptProxyJson(messages, options) },
    volcengine: { configured: Boolean(volcengineCodingConfig().apiKey), call: () => callVolcengineCodingJson(messages, options) },
    deepseek: { configured: Boolean(deepSeekConfig().apiKey), call: () => callDeepSeekJson(messages, options) },
  };
  const requestedProvider = String(options.provider || options.modelProvider || "").trim().toLowerCase();
  const providerOrder =
    requestedProvider && callers[requestedProvider]
      ? options.strictProvider
        ? [requestedProvider]
        : [requestedProvider, ...lifeProviderOrder().filter((provider) => provider !== requestedProvider)]
      : lifeProviderOrder();

  for (const provider of providerOrder) {
    const entry = callers[provider];
    if (!entry?.configured) continue;
    try {
      return await entry.call();
    } catch (error) {
      errors.push(`${provider}: ${error.message}`);
    }
  }

  const error = new Error(errors.length ? errors.join(" | ") : "No model API key is configured");
  error.statusCode = 503;
  throw error;
}

function safeString(value, fallback = "") {
  return String(value || fallback).trim();
}

function normalizeGeneratedProfile(payload) {
  const source = payload.profile || payload;
  const interests = Array.isArray(source.interests)
    ? source.interests.map((item) => safeString(item)).filter(Boolean)
    : safeString(source.interests)
        .split(/[、,，\s]+/)
        .map((item) => item.trim())
        .filter(Boolean);

  return {
    name: safeString(source.name, "新角色").slice(0, 24),
    family: safeString(source.family, "出生在一个稳定、愿意观察孩子需求的家庭。").slice(0, 260),
    goal: safeString(source.goal || source.growthSeed, "声音与节奏").slice(0, 48),
    temperament: safeString(source.temperament, "敏感、好奇、需要稳定节奏").slice(0, 160),
    interests: interests.slice(0, 5).join("、") || "声音、光线、触摸",
    voice: safeString(source.voice, "说话具体、克制，随着年龄增长逐渐能表达自己的感受。").slice(0, 180),
  };
}

function normalizeEffectMap(effects) {
  const allowed = new Set(["confidence", "persistence", "openness", "sensitivity", "independence", "pressure", "stability", "curiosity", "primaryGoal", "secondaryInterest", "social"]);
  const normalized = {};
  for (const [key, value] of Object.entries(effects || {})) {
    if (allowed.has(key) && Number.isFinite(Number(value))) {
      normalized[key] = Math.max(-10, Math.min(10, Math.round(Number(value))));
    }
  }
  return Object.keys(normalized).length ? normalized : { curiosity: 1 };
}

function normalizeGeneratedEvents(payload, stageName, stageRule, provider = "model") {
  const events = findEventArray(payload);
  return events.slice(0, 4).map((event, index) => ({
    type: safeString(event.type, "生活").slice(0, 12),
    title: safeString(event.title, `年度事件 ${index + 1}`).slice(0, 48),
    location: safeString(event.location, "日常生活场景里").slice(0, 80),
    people: Array.isArray(event.people) ? event.people.map((item) => safeString(item)).filter(Boolean).slice(0, 5) : [],
    trigger: safeString(event.trigger, "一个日常变化让角色产生反应。").slice(0, 180),
    process: safeString(event.process, "事件在日常里慢慢发生，并留下了可观察的反应。").slice(0, 360),
    roleReaction: safeString(event.roleReaction, "角色用当前年龄能做到的方式回应。").slice(0, 220),
    effects: normalizeEffectMap(event.effects),
    memory: safeString(event.memory, "这一年留下了一段具体记忆。").slice(0, 120),
    stage: stageName,
    stageRule,
    modelGenerated: true,
    modelProvider: provider,
  }));
}

function findEventArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  if (Array.isArray(payload.events)) return payload.events;
  if (payload.events && typeof payload.events === "object") return Object.values(payload.events);

  for (const value of Object.values(payload)) {
    if (Array.isArray(value)) return value;
    if (value && typeof value === "object") {
      const nested = findEventArray(value);
      if (nested.length) return nested;
    }
  }
  return [];
}

async function handleGenerateLifeProfile(req, res) {
  const body = JSON.parse((await readBody(req)) || "{}");
  const modelProvider = body.modelProvider || body.provider || body.form?.modelProvider || "";
  try {
    const result = await callLifeJson(
      [
        {
          role: "system",
          content:
            "你是儿童向角色人生模拟系统的基础卡生成器。只返回JSON，不要解释。角色从0岁出生开始，不要生成职业履历、考试经历或完整一生。字段：name, family, goal, temperament, interests, voice。goal必须是成长方向/兴趣种子，不要写成职业目标。",
        },
        {
          role: "user",
          content: `请生成一个适合从0岁开始模拟成长的角色基础卡。可参考用户已有输入：${JSON.stringify(body.form || {}, null, 2)}`,
        },
      ],
      { temperature: 0.85, maxTokens: 1200, provider: modelProvider, strictProvider: Boolean(modelProvider) }
    );
    return sendJson(res, 200, { profile: normalizeGeneratedProfile(result.json), model: result.model, provider: result.provider, usage: result.usage, mock: false });
  } catch (error) {
    return sendJson(res, error.statusCode || 500, { error: error.message });
  }
}

async function handleGenerateLifeEvents(req, res) {
  const body = JSON.parse((await readBody(req)) || "{}");
  const stage = body.stage || {};
  const character = body.character || {};
  const modelProvider = body.modelProvider || body.provider || character.modelProvider || "";
  try {
    const result = await callLifeJson(
      [
        {
          role: "system",
          content:
            "你是角色人生事件生成器。只返回JSON，不要解释。你必须严格遵守年龄阶段，生成写实、具体、生活化的人生事件。每个事件包含 type,title,location,people,trigger,process,roleReaction,effects,memory。effects只能使用 confidence,persistence,openness,sensitivity,independence,pressure,stability,curiosity,primaryGoal,secondaryInterest,social，数值范围-10到10。不要让低龄儿童出现考试、正式比赛、职业选择或复杂自我反思。",
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              age: character.age,
              lifeStage: stage.name,
              stageRule: stage.rule,
              character: {
                name: character.name,
                family: character.family,
                currentDirection: character.currentGoal,
                growthSeeds: character.goals,
                temperament: character.temperament,
                interests: character.interests,
                recentMemories: character.memories?.slice?.(0, 5) || [],
              },
              annualInput: body.annualInput || "",
              requirement: "生成3个本年龄合理的年度事件。事件必须有具体地点、在场人物、触发、经过和年龄合理反应。",
            },
            null,
            2
          ),
        },
      ],
      { temperature: 0.8, maxTokens: 2200, provider: modelProvider, strictProvider: Boolean(modelProvider) }
    );
    return sendJson(res, 200, {
      events: normalizeGeneratedEvents(result.json, stage.name, stage.rule, result.provider),
      model: result.model,
      provider: result.provider,
      usage: result.usage,
      mock: false,
    });
  } catch (error) {
    return sendJson(res, error.statusCode || 500, { error: error.message });
  }
}

function mockReply({ character, messages, mode }) {
  const last = [...(messages || [])].reverse().find((item) => item.sender === "user" || item.sender !== character.id);
  const text = last?.text || "";
  const memories = character.sections?.["记忆沉淀"] || character.sections?.["人生经历"] || "";
  const memoryLine = firstNonEmptyLine(memories) || "我会先把这件事放在心里看一会儿。";

  if (character.name.includes("沐沐")) {
    if (/焦虑|难受|害怕|累|崩|烦/.test(text)) {
      return `我听见了。\n这可能不是你一个人要立刻扛完的东西。${mode === "group" ? "我会先把话说慢一点。" : "你可以先坐一会儿，等气息稳下来再决定下一步。"}`;
    }
    return `我会先坐一会儿。\n${memoryLine.replace(/^[-\s]+/, "")}\n你刚刚说的这件事，可以慢一点看。`;
  }

  if (character.name.includes("林")) {
    return `先别急着下结论。\n我会先确认事实，再决定要不要靠近。你刚才那句话里，真正重要的可能不是表面那一层。`;
  }

  if (character.name.includes("苏")) {
    return `我注意到你用了一个很轻的说法。\n有时候轻描淡写的地方，反而藏着最需要被看见的部分。你愿意的话，我们可以从那里开始。`;
  }

  return `我在。\n按我的记忆来看，${memoryLine.replace(/^[-\s]+/, "")}\n你可以继续说，我会按自己的方式回应。`;
}

function cleanRoleReply(text) {
  const original = String(text || "").trim();
  if (!original) return original;

  const actionWords =
    "轻轻|轻声|微笑|笑|看着|望着|眨眼|点头|摇头|摆动|拨开|蹲下|靠近|沉默|停顿|歪头|抬头|低头|叹气|呼吸|泛起|亮起|动作|表情|语气|声音|鳍|圣角|尾巴|翅|手|眼";
  const actionPattern = new RegExp(`^[\\s　]*[（(][^）)]{0,80}(?:${actionWords})[^）)]{0,80}[）)]\\s*`, "gmu");
  const leadingBracketPattern = /^[\s　]*[（(][^）)]{1,80}[）)]\s*/u;

  let cleaned = original
    .split(/\r?\n/)
    .map((line) => line.replace(actionPattern, "").replace(leadingBracketPattern, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  if (cleaned.replace(/\s/g, "").length < 5) return original;
  return cleaned;
}

function cleanUnsupportedAutonomousMemoryClaims(text, character) {
  const original = String(text || "").trim();
  if (!original) return original;
  const riskyMemoryPattern = /(我以前|我曾经|我曾|我记得|当年|有一次|那次|小时候|后来|见过|遇到过|从前|我刚|我最近|最近|第一次|邻居家|邻居|刚泡好|烤着|炉子上|新来的)/;
  const cardText = [character.prompt, ...Object.values(character.sections || {})].join("\n");
  const pieces = original.match(/[^。！？!?；;\n]+[。！？!?；;]?|\n+/g) || [original];
  let removed = false;
  const kept = pieces.filter((piece) => {
    if (!riskyMemoryPattern.test(piece)) return true;
    const normalized = piece.replace(/\s/g, "").replace(/[。！？!?；;]/g, "");
    const anchor = normalized.slice(0, Math.min(18, normalized.length));
    const supported = anchor.length >= 8 && cardText.replace(/\s/g, "").includes(anchor);
    if (!supported) removed = true;
    return supported;
  });
  const cleaned = kept.join("").replace(/\n{3,}/g, "\n\n").trim();
  if (!removed) return original;
  if (cleaned.replace(/\s/g, "").length >= 5) return cleaned;
  return "这部分我不能当作自己的回忆来说。我们还是回到已经确定的内容里，慢慢把刚才的话题说清楚。";
}

function finalizeRoleReply(text, character, mode) {
  const cleaned = cleanRoleReply(text);
  if (mode === "ai_conversation") return cleanUnsupportedAutonomousMemoryClaims(cleaned, character);
  return cleaned;
}

function groundedCardLines(character) {
  const preferred = [
    character.sections?.["记忆沉淀"],
    character.sections?.["记忆系统"],
    character.sections?.["核心性格"],
    character.sections?.["说话方式"],
    character.sections?.["角色定位"],
    character.prompt,
  ]
    .filter(Boolean)
    .join("\n");
  return preferred
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-#*\s>]+/, "").trim())
    .filter((line) => line.length >= 8 && line.length <= 80)
    .filter((line) => !/不应|不能|不要|禁止|替代|危险|法律|医疗/.test(line));
}

function looksUnsupportedAutonomousReply(text) {
  return /(我刚|我最近|最近|第一次|邻居|当年|有一次|从前|我们那里|我们这边|我这边刚|炉子|饼干|茶|风铃|花环|树枝|花香|闻起来|挂在|山坡|蒲公英|小树苗|纽扣|罐子|窗台|缝|编成|旧物|新来的)/.test(text);
}

function groundedAutonomousFallback(character, participants, conversation) {
  const other = (participants || []).find((item) => item.id !== character.id);
  const lines = groundedCardLines(character);
  const index = conversation.messages.filter((message) => message.sender === character.id).length % Math.max(1, lines.length);
  const grounded = lines[index] || `${character.name}会依据自己的角色卡和公开对话慢慢回应。`;
  const prefix = other ? `${other.name}，` : "";
  return `${prefix}我想只从我确定知道的部分说起：${grounded}。你会怎么理解这一点？`;
}

async function handleChat(req, res) {
  const body = JSON.parse((await readBody(req)) || "{}");
  const characters = loadCharacters();
  const character = characters.find((item) => item.id === body.characterId) || characters[0];
  if (!character) return sendJson(res, 404, { error: "No character cards found" });

  try {
    const aiText = await callOpenAICompatible({
      character,
      messages: body.messages || [],
      mode: body.mode || "single",
      participants: body.participants || [],
      memories: memoriesForCharacter(character.id),
    });
    const text = finalizeRoleReply(aiText || mockReply({ character, messages: body.messages || [], mode: body.mode || "single" }), character, body.mode || "single");
    sendJson(res, 200, {
      id: `${character.id}-${Date.now()}`,
      sender: character.id,
      name: character.name,
      avatar: character.avatar,
      text,
      mock: !aiText,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    sendJson(res, 500, { error: error.message });
  }
}

function compactConversation(conversation) {
  const last = conversation.messages[conversation.messages.length - 1];
  return {
    id: conversation.id,
    type: conversation.type,
    title: conversation.title,
    participantIds: conversation.participantIds,
    participantNames: conversation.participantNames,
    topic: conversation.topic,
    lastText: last ? `${last.name}：${last.text}` : conversation.topic,
    messageCount: conversation.messages.length,
    endedAt: conversation.endedAt || null,
    endReason: conversation.endReason || "",
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
  };
}

function buildTranscript(conversation) {
  return [`【${conversation.title}】`, `话题：${conversation.topic}`, ""]
    .concat(
      conversation.messages.map((message) => {
        const name = message.sender === "user" ? "我" : message.name;
        return `${name}：\n${message.text}`;
      })
    )
    .join("\n\n");
}

function sameParticipants(a, b) {
  if (a.length !== b.length) return false;
  const left = [...a].sort().join("|");
  const right = [...b].sort().join("|");
  return left === right;
}

function pickParticipants(characters) {
  if (characters.length < 2) return [];
  const count = characters.length >= 3 && autonomousCursor % 4 === 3 ? 3 : 2;
  const picked = [];
  for (let i = 0; i < count; i += 1) {
    picked.push(characters[(autonomousCursor + i) % characters.length]);
  }
  autonomousCursor = (autonomousCursor + 1) % characters.length;
  return picked;
}

function topicForParticipants(participants, existing) {
  if (existing) {
    return `延续他们之前关于“${existing.topic}”的公开对话，只能使用已经说过的内容和各自角色卡中明确存在的经历与记忆。`;
  }
  const names = participants.map((item) => item.name).join("、");
  return `${names}围绕各自角色卡中明确存在的价值观、说话方式、世界观规则、人生经历或记忆沉淀，主动聊起一个轻量话题。优先互相提问和回应想法，不要创造角色卡之外的新往事、新物品来源、新场景道具、当前观察或新关系。`;
}

function createAiConversation(participants, topic) {
  const now = new Date().toISOString();
  const id = `ai-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const conversation = {
    id,
    type: "ai_autonomous",
    title: participants.map((item) => item.name).join(" 和 "),
    participantIds: participants.map((item) => item.id),
    participantNames: participants.map((item) => item.name),
    topic,
    messages: [],
    endedAt: null,
    endReason: "",
    createdAt: now,
    updatedAt: now,
  };
  const initiator = participants[0];
  conversation.messages.push({
    id: `system-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    sender: "system",
    name: "系统",
    avatar: "AI",
    text: `${initiator.name}主动开启了这场对话。`,
    createdAt: now,
  });
  aiConversations.unshift(conversation);
  return conversation;
}

function nextSpeaker(conversation, participants) {
  const aiMessages = conversation.messages.filter((message) => message.sender !== "user" && message.sender !== "system");
  return participants[aiMessages.length % participants.length];
}

async function appendAiTurn(conversation, participants) {
  const character = nextSpeaker(conversation, participants);
  if (!character) return null;
  autonomousTypingStatus = {
    conversationId: conversation.id,
    speakerId: character.id,
    speakerName: character.name,
    speakerAvatar: character.avatar,
    speakerColor: character.color,
    startedAt: new Date().toISOString(),
  };
  const isOpeningTurn = !conversation.messages.some((message) => message.sender !== "system" && message.sender !== "user");
  const contextMessages = [
    {
      sender: "system-context",
      name: "对话背景",
      text: `这是一场 AI 角色之间的公开自主对话。当前话题：${conversation.topic}\n${isOpeningTurn ? "这是这场对话的第一句话，请你作为发起者主动开启话题，让用户能看出是你先找对方说话。" : ""}\n你可以主动向对方发问或回应，但必须严格依据自己的角色卡、公开对话内容和已提供的互动记忆。不要凭空捏造回忆、道具来历、旧日事件、具体地点来源、当前场景、当前观察或未公开关系。请直接聊想法和角色卡明确内容，不要写临时剧情场景。`,
    },
    ...conversation.messages,
  ];
  try {
    const aiText = await callOpenAICompatible({
      character,
      messages: contextMessages,
      mode: "ai_conversation",
      participants,
      memories: memoriesForCharacter(character.id),
    });
    let text = finalizeRoleReply(aiText || mockReply({ character, messages: contextMessages, mode: "ai_conversation" }), character, "ai_conversation");
    if (looksUnsupportedAutonomousReply(text)) {
      text = groundedAutonomousFallback(character, participants, conversation);
    }
    const message = {
      id: `${character.id}-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      sender: character.id,
      name: character.name,
      avatar: character.avatar,
      text,
      createdAt: new Date().toISOString(),
    };
    conversation.messages.push(message);
    conversation.updatedAt = message.createdAt;
    return message;
  } finally {
    autonomousTypingStatus = null;
  }
}

function rememberAiConversation(conversation) {
  const summary = `${conversation.participantNames.join("、")}进行过一次用户可见的公开自主对话，话题是：${conversation.topic}`;
  for (const characterId of conversation.participantIds) {
    characterMemories[characterId] = characterMemories[characterId] || [];
    const alreadyRemembered = characterMemories[characterId].some((memory) => memory.sourceConversationId === conversation.id && memory.messageCount === conversation.messages.length);
    if (alreadyRemembered) continue;
    characterMemories[characterId].push({
      type: "ai_interaction",
      with: conversation.participantIds.filter((id) => id !== characterId),
      summary,
      sourceConversationId: conversation.id,
      messageCount: conversation.messages.length,
      createdAt: new Date().toISOString(),
    });
    characterMemories[characterId] = characterMemories[characterId].slice(-20);
  }
}

function aiTurnCount(conversation) {
  return conversation.messages.filter((message) => message.sender !== "system" && message.sender !== "user").length;
}

function parseContinuationDecision(raw) {
  if (!raw) return null;
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;
  try {
    const parsed = JSON.parse(jsonMatch[0]);
    return {
      continue: Boolean(parsed.continue),
      reason: String(parsed.reason || "").slice(0, 120),
    };
  } catch {
    return null;
  }
}

async function shouldContinueAiConversation(conversation, participants) {
  const turns = aiTurnCount(conversation);
  if (turns < AUTONOMOUS_MIN_TURNS_PER_TICK) return { continue: true, reason: "minimum turns not reached" };
  if (turns >= AUTONOMOUS_MAX_MESSAGES) return { continue: false, reason: "message limit reached" };

  const transcript = conversation.messages
    .filter((message) => message.sender !== "system")
    .slice(-16)
    .map((message) => `${message.name || message.sender}: ${message.text}`)
    .join("\n");

  let raw = null;
  try {
    raw = await callPlainChatCompletion(
      [
        {
          role: "system",
          content:
            "你是AI角色群聊的节奏调度器。判断这场公开对话是否应该自然继续。只返回JSON，不要解释。格式：{\"continue\":true,\"reason\":\"...\"}。如果还有明确问题、明显未回应的观点、角色之间仍有自然交流空间，就继续；如果最近几句已经回应完整、没有新的问题、继续会显得硬凑，就结束。不要为了固定轮数继续。",
        },
        {
          role: "user",
          content: `参与角色：${participants.map((item) => item.name).join("、")}\n话题：${conversation.topic}\n当前对话：\n${transcript || "暂无"}\n\n这场对话是否继续？`,
        },
      ],
      { temperature: 0.2 }
    );
  } catch (error) {
    console.warn("Autonomous continuation decision failed:", error.message);
  }

  const decision = parseContinuationDecision(raw);
  if (decision) return decision;

  const lastText = conversation.messages[conversation.messages.length - 1]?.text || "";
  const hasQuestion = /[?？]|怎么|为什么|如何|你觉得|你会|能不能/.test(lastText);
  return { continue: turns < 6 || (turns < 10 && hasQuestion), reason: "fallback heuristic" };
}

function endAiConversation(conversation, reason = "") {
  if (conversation.endedAt) return;
  const now = new Date().toISOString();
  conversation.endedAt = now;
  conversation.endReason = reason;
  conversation.updatedAt = now;
  conversation.messages.push({
    id: `system-end-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    sender: "system",
    name: "系统",
    avatar: "AI",
    text: "这场对话暂时告一段落。",
    createdAt: now,
  });
}

async function runAutonomousConversationTick(reason = "timer") {
  if (autonomousSchedulerRunning) return null;
  autonomousSchedulerRunning = true;
  try {
    const characters = loadCharacters();
    if (characters.length < 2) return null;
    const participants = pickParticipants(characters);
    if (participants.length < 2) return null;
    const participantIds = participants.map((item) => item.id);
    const existing = aiConversations.find((conversation) => !conversation.endedAt && sameParticipants(conversation.participantIds, participantIds));
    const shouldContinue = Boolean(existing) && Math.random() < 0.45;
    const conversation = shouldContinue ? existing : createAiConversation(participants, topicForParticipants(participants));

    let turnsAdded = 0;
    while (turnsAdded < AUTONOMOUS_MAX_TURNS_PER_TICK && !conversation.endedAt) {
      await appendAiTurn(conversation, participants);
      turnsAdded += 1;

      const decision = await shouldContinueAiConversation(conversation, participants);
      if (!decision.continue) {
        endAiConversation(conversation, decision.reason);
      }
    }
    rememberAiConversation(conversation);
    console.log(`Autonomous AI conversation tick (${reason}): ${conversation.title}, ${conversation.messages.length} messages`);
    return conversation;
  } catch (error) {
    console.error("Autonomous conversation tick failed:", error.message);
    return null;
  } finally {
    autonomousSchedulerRunning = false;
    autonomousTypingStatus = null;
  }
}

async function handleAiConversationUserMessage(req, res, conversationId) {
  const body = JSON.parse((await readBody(req)) || "{}");
  const conversation = aiConversations.find((item) => item.id === conversationId);
  if (!conversation) return sendJson(res, 404, { error: "AI conversation not found" });
  const text = String(body.text || "").trim();
  if (!text) return sendJson(res, 400, { error: "Message text is required" });
  conversation.endedAt = null;
  conversation.endReason = "";
  const message = {
    id: `user-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    sender: "user",
    name: "我",
    avatar: "我",
    text,
    createdAt: new Date().toISOString(),
  };
  conversation.messages.push(message);
  conversation.updatedAt = message.createdAt;
  return sendJson(res, 200, { conversation });
}

function serveStatic(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const requested = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  const filePath = path.normalize(path.join(PUBLIC_DIR, requested));
  if (!filePath.startsWith(PUBLIC_DIR)) return sendText(res, 403, "Forbidden");

  fs.readFile(filePath, (error, data) => {
    if (error) return sendText(res, 404, "Not found");
    const type = MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (req.method === "GET" && url.pathname === "/api/characters") {
      return sendJson(res, 200, { characters: loadCharacters() });
    }
    if (req.method === "GET" && url.pathname === "/api/life/model-status") {
      const config = deepSeekConfig();
      const gpt = gptProxyConfig();
      const volcengine = volcengineCodingConfig();
      return sendJson(res, 200, {
        providerOrder: lifeProviderOrder(),
        deepseek: {
          configured: Boolean(config.apiKey),
          baseUrl: config.baseUrl,
          model: config.model,
        },
        gpt: {
          configured: Boolean(gpt.apiKey),
          baseUrl: gpt.baseUrl,
          model: gpt.model,
        },
        volcengine: {
          configured: Boolean(volcengine.apiKey),
          baseUrl: volcengine.baseUrl,
          model: volcengine.model,
        },
      });
    }
    if (req.method === "POST" && url.pathname === "/api/life/profile/generate") {
      return handleGenerateLifeProfile(req, res);
    }
    if (req.method === "POST" && url.pathname === "/api/life/events/generate") {
      return handleGenerateLifeEvents(req, res);
    }
    if (req.method === "GET" && url.pathname === "/api/ai-conversations") {
      const conversations = [...aiConversations]
        .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
        .map(compactConversation);
      return sendJson(res, 200, { conversations, schedulerRunning: autonomousSchedulerRunning, typing: autonomousTypingStatus });
    }
    if (req.method === "DELETE" && url.pathname === "/api/ai-conversations") {
      aiConversations.length = 0;
      autonomousTypingStatus = null;
      return sendJson(res, 200, { ok: true });
    }
    const aiConversationMatch = url.pathname.match(/^\/api\/ai-conversations\/([^/]+)(?:\/([^/]+))?$/);
    if (aiConversationMatch) {
      const [, conversationId, action] = aiConversationMatch;
      const conversation = aiConversations.find((item) => item.id === conversationId);
      if (req.method === "GET" && !action) {
        if (!conversation) return sendJson(res, 404, { error: "AI conversation not found" });
        return sendJson(res, 200, { conversation });
      }
      if (req.method === "GET" && action === "transcript") {
        if (!conversation) return sendJson(res, 404, { error: "AI conversation not found" });
        return sendJson(res, 200, { transcript: buildTranscript(conversation) });
      }
      if (req.method === "POST" && action === "message") {
        return handleAiConversationUserMessage(req, res, conversationId);
      }
    }
    if (req.method === "POST" && url.pathname === "/api/ai-conversations/tick") {
      const conversation = await runAutonomousConversationTick("manual");
      return sendJson(res, 200, { conversation: conversation ? compactConversation(conversation) : null });
    }
    if (req.method === "POST" && url.pathname === "/api/chat") {
      return handleChat(req, res);
    }
    return serveStatic(req, res);
  } catch (error) {
    sendJson(res, 500, { error: error.message });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Role chat demo running at http://localhost:${PORT}`);
  console.log(`Reading character cards from ${CHARACTER_DIR}`);
  console.log(`Autonomous AI conversations every ${Math.round(AUTONOMOUS_INTERVAL_MS / 1000)}s, model decides when to stop (${AUTONOMOUS_MIN_TURNS_PER_TICK}-${AUTONOMOUS_MAX_TURNS_PER_TICK} turns per tick safety range)`);
  setInterval(() => {
    runAutonomousConversationTick("timer");
  }, AUTONOMOUS_INTERVAL_MS);
  setTimeout(() => {
    runAutonomousConversationTick("startup");
  }, Math.min(15000, AUTONOMOUS_INTERVAL_MS));
});
