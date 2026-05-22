const storeKey = "life-sim-validation-v1";

const presets = [
  {
    name: "林舟",
    family: "和父母、外婆一起生活。父亲是修理工，母亲是图书管理员，家里安静但不压抑。",
    goal: "音乐与声音",
    temperament: "敏感、认真、慢热，害怕让别人失望",
    interests: "小提琴、观察天气、跑步",
    voice: "说话轻，常常先想一会儿，再用很具体的感受回答",
  },
  {
    name: "小栖",
    family: "住在靠近共生区边缘的家庭，姐姐活泼，祖父擅长照顾植物精灵。",
    goal: "精灵照护",
    temperament: "好奇、行动快、情绪来得快也走得快",
    interests: "植物、画画、收集石头",
    voice: "句子短，喜欢直接说自己的发现，也会突然冒出问题",
  },
  {
    name: "南星",
    family: "父母长期在学者议会工作，家里有很多地图和旧笔记，陪伴时间不多但支持学习。",
    goal: "探索与地图",
    temperament: "独立、警觉、要强，不太愿意承认自己害怕",
    interests: "地图、体能训练、机械零件",
    voice: "表达克制，喜欢先给结论，再补一句真实感受",
  },
];

const lifeStages = [
  {
    minAge: 0,
    maxAge: 0,
    name: "出生与依恋期",
    rule: "这一年只生成照顾、安抚、感官反应、安全感和亲密关系事件。",
  },
  {
    minAge: 1,
    maxAge: 2,
    name: "幼儿探索期",
    rule: "这一阶段关注走路、语言、模仿、玩具偏好、分离焦虑和身体协调。",
  },
  {
    minAge: 3,
    maxAge: 5,
    name: "学前期",
    rule: "这一阶段关注幼儿园、同伴游戏、规则意识、兴趣萌芽和第一次表达偏好。",
  },
  {
    minAge: 6,
    maxAge: 12,
    name: "小学期",
    rule: "这一阶段可以出现课程、测验、兴趣班、朋友、比赛、失败和成就。",
  },
  {
    minAge: 13,
    maxAge: 18,
    name: "青春期",
    rule: "这一阶段关注身份认同、长期训练、目标冲突、同伴影响和自主选择。",
  },
  {
    minAge: 19,
    maxAge: 120,
    name: "成人期",
    rule: "这一阶段关注职业路径、独立生活、长期关系和价值选择。",
  },
];

const stageEventPools = {
  出生与依恋期: [
    {
      type: "照顾",
      title: "被熟悉的节奏安抚下来",
      location: "夜里的卧室",
      people: ["主要照顾者"],
      trigger: "照顾者用固定节奏轻拍被角，重复同一段哄睡声音。",
      process: "他原本哭得断断续续，听到重复节奏后慢慢停住，只剩下很轻的抽气声。",
      roleReaction: "他还不会说话，只会把手指攥紧又松开，身体先比表情安静下来。",
      effects: { stability: 5, sensitivity: 2, pressure: -3, primaryGoal: 1 },
      memory: "最早的安全感和固定节奏连在了一起",
    },
    {
      type: "感官",
      title: "第一次追着声音转头",
      location: "客厅窗边",
      people: ["母亲", "外婆"],
      trigger: "窗外传来清亮的铃声，房间里的人都短暂停下动作。",
      process: "他没有哭，也没有笑，只是很慢地把头偏向声音来的方向，等铃声停了还看着那里。",
      roleReaction: "他用很长的注视回应世界，好像在确认那个声音会不会回来。",
      effects: { curiosity: 5, sensitivity: 3, primaryGoal: 2 },
      memory: "一次被声音吸引后久久看向窗边的早期感官记忆",
    },
    {
      type: "依恋",
      title: "短暂离开带来的哭闹",
      location: "家门口的换鞋凳旁",
      people: ["父亲", "主要照顾者"],
      trigger: "照顾者只是去门外取东西，门轻轻合上了一小会儿。",
      process: "他立刻哭起来，等门重新打开后也没有马上停止，而是把脸埋进熟悉的衣料里。",
      roleReaction: "他还不能理解离开只是暂时的，只能用哭声把人叫回来。",
      effects: { sensitivity: 4, pressure: 3, stability: -2 },
      memory: "第一次把熟悉的人离开和不安联系起来",
    },
  ],
  幼儿探索期: [
    {
      type: "模仿",
      title: "跟着大人拍出不完整的节奏",
      location: "家里的客厅地毯旁",
      people: ["外婆", "母亲"],
      trigger: "外婆用三下轻拍哄他收玩具。",
      process: "他没有立刻收拾，而是把小手放在地毯边沿，跟着拍了两下，第三下拍空后又等外婆重来。",
      roleReaction: "他只会反复说“再来”，但已经能用动作表达自己想继续。",
      effects: { curiosity: 5, confidence: 2, primaryGoal: 4, persistence: 2 },
      memory: "第一次主动模仿节奏并要求再来",
    },
    {
      type: "身体",
      title: "追着球跑到摔倒",
      location: "小区空地",
      people: ["父亲", "邻居小孩"],
      trigger: "一个彩色软球滚过他面前，他突然松开大人的手追过去。",
      process: "他跑了几步就摔坐在地上，愣了一下才哭。父亲没有马上抱起他，而是蹲下来等他自己伸手。",
      roleReaction: "他哭完后又看向球，手指还指着球滚走的方向。",
      effects: { confidence: 1, persistence: 4, secondaryInterest: 5, independence: 2 },
      memory: "摔倒后仍然想继续追那个球",
    },
    {
      type: "语言",
      title: "第一次清楚说出不要",
      location: "餐桌旁",
      people: ["母亲"],
      trigger: "母亲把一件他平时不喜欢的衣服放到椅背上，准备出门前给他穿。",
      process: "他把衣服推开，皱着眉说了很清楚的一句“不要”，然后把喜欢的那件拉到自己身边。",
      roleReaction: "他说完后有点紧张，抬头看大人的反应。",
      effects: { independence: 4, confidence: 2, sensitivity: 1 },
      memory: "第一次用明确语言保护自己的偏好",
    },
  ],
  学前期: [
    {
      type: "同伴",
      title: "在游戏里第一次被拒绝",
      location: "幼儿园积木区",
      people: ["同班孩子", "老师"],
      trigger: "他想把积木搭到别人已经搭好的小桥上，对方把他的手推开。",
      process: "他没有立刻抢回去，而是抱着积木站在旁边。老师让两个人轮流说想法，他才小声说自己只是想让桥更高。",
      roleReaction: "他开始理解喜欢一件事和别人是否愿意一起做，不总是一回事。",
      effects: { social: 4, sensitivity: 3, openness: 2, pressure: 1 },
      memory: "第一次在同伴游戏里发现自己的想法会被拒绝",
    },
    {
      type: "兴趣",
      title: "反复选择同一种角落活动",
      location: "幼儿园活动室",
      people: ["老师"],
      trigger: "自由活动时，老师连续几天发现他都走向同一个活动角。",
      process: "其他孩子换来换去，他却把同一件事重复做了很多遍，还会自己修正上一次没做好的地方。",
      roleReaction: "他说不清为什么喜欢，只会说“这个还没弄完”。",
      effects: { persistence: 5, primaryGoal: 4, stability: 3, curiosity: 2 },
      memory: "一个被自己反复选择的早期兴趣角落",
    },
    {
      type: "规则",
      title: "因为等不到轮次而着急",
      location: "幼儿园操场",
      people: ["老师", "同伴"],
      trigger: "大家排队轮流玩一个器材，他前面还有三个孩子。",
      process: "他一开始踮脚看，后来忍不住往前挪。老师没有批评，只是把他的手放回队伍线后面。",
      roleReaction: "他憋着不高兴，但最后还是等到了自己的那一次。",
      effects: { persistence: 3, stability: 2, pressure: 2, independence: -1 },
      memory: "第一次把等待和得到机会联系起来",
    },
  ],
  小学期: [
    {
      type: "学习",
      title: "兴趣课上的第一次卡住",
      location: "课后兴趣教室",
      people: ["兴趣课老师", "同学"],
      trigger: "老师让每个孩子完成一小段练习，他在中间连续错了三次。",
      process: "他越想快点做好，越容易错。下课后老师把练习拆成更短的两段，让他先完成第一段。",
      roleReaction: "他有点沮丧，但发现变短以后自己不是完全做不到。",
      effects: { confidence: -3, persistence: 5, primaryGoal: 3, pressure: 2 },
      memory: "第一次知道练习可以拆小而不是硬撑",
    },
    {
      type: "朋友",
      title: "被朋友带去新的活动",
      location: "学校操场",
      people: ["新朋友"],
      trigger: "朋友说只是跑一圈，不用比赛，也不用记成绩。",
      process: "他原本只是陪着去，跑到半圈时突然笑了出来，因为风从耳边过去得很快。",
      roleReaction: "他第一次觉得另一个活动不是分心，而是让身体变轻。",
      effects: { openness: 4, social: 4, secondaryInterest: 8, confidence: 3 },
      memory: "陪朋友跑一圈时第一次感到轻松",
    },
    {
      type: "测验",
      title: "一次小测验没有达成预期",
      location: "教室",
      people: ["老师", "同学"],
      trigger: "老师公布小测验结果，他的分数比自己预想低。",
      process: "他把卷子折起来放进书包，没有马上告诉家人。晚上整理书包时才又拿出来看错题。",
      roleReaction: "他不只是难过，也开始怀疑自己是不是适合原来的方向。",
      effects: { confidence: -7, sensitivity: 4, persistence: 2, primaryGoal: -5 },
      memory: "一次小测验让他开始怀疑自己是否适合原来的方向",
    },
  ],
  青春期: [
    {
      type: "目标",
      title: "认真比较两条长期路线",
      location: "放学后的走廊",
      people: ["朋友", "老师"],
      trigger: "老师问他明年要不要报名更系统的训练，他没有立刻回答。",
      process: "他把原本目标和新兴趣都写在纸上，第一次不再把其中一个当作临时爱好。",
      roleReaction: "他意识到选择不是背叛过去，而是承认现在的自己也在变化。",
      effects: { independence: 6, primaryGoal: -4, secondaryInterest: 6, curiosity: 3 },
      memory: "第一次认真比较两条长期路线",
    },
    {
      type: "关系",
      title: "和家人谈到自己的犹豫",
      location: "晚饭后的餐桌",
      people: ["家人"],
      trigger: "家人提到他小时候一直喜欢的方向，他沉默了很久。",
      process: "他没有争辩，只是说自己最近在另一个方向里也感到真实的快乐。",
      roleReaction: "说出口后他很紧张，但也比一直藏着轻松。",
      effects: { confidence: 3, pressure: -4, independence: 5, sensitivity: 2 },
      memory: "第一次把人生方向的犹豫说给家人听",
    },
    {
      type: "坚持",
      title: "长期训练后的第一次主动复盘",
      location: "训练结束后的空教室",
      people: ["自己", "指导老师"],
      trigger: "连续几周训练后，他发现自己不再只靠情绪判断喜欢与否。",
      process: "他把每次练习后的感受和结果写下来，开始区分辛苦、讨厌和不适合。",
      roleReaction: "他变得更能承受慢变化，也更愿意承认自己真正想要什么。",
      effects: { persistence: 6, stability: 4, confidence: 3, independence: 3 },
      memory: "第一次用长期记录判断自己真正想走的路",
    },
  ],
  成人期: [
    {
      type: "职业",
      title: "把兴趣变成稳定日程",
      location: "自己的工作空间",
      people: ["同伴", "合作对象"],
      trigger: "他需要决定是否把长期兴趣变成固定投入的事业方向。",
      process: "他不再只看短期热情，而是评估时间、能力、关系和生活节奏能不能支撑下去。",
      roleReaction: "他更清楚自己愿意为哪件事承担重复和压力。",
      effects: { independence: 5, stability: 4, pressure: 3, primaryGoal: 2 },
      memory: "第一次把喜欢的事放进真实生活成本里衡量",
    },
    {
      type: "关系",
      title: "一次重要关系中的边界练习",
      location: "约定见面的安静角落",
      people: ["重要的人"],
      trigger: "对方希望他做出更多承诺，但他的时间和精力已经接近上限。",
      process: "他没有立刻答应，而是说明自己能做到的部分和不能做到的部分。",
      roleReaction: "他发现成熟不是答应所有期待，而是让别人知道真实边界。",
      effects: { independence: 5, confidence: 3, pressure: -3, stability: 2 },
      memory: "一次认真说出边界后关系没有因此断掉",
    },
    {
      type: "价值",
      title: "重新定义成功",
      location: "一次阶段总结之后",
      people: ["自己"],
      trigger: "他发现外部评价和自己的满足感并不总是同方向。",
      process: "他把过去几年的选择重新整理，标出哪些决定是因为害怕，哪些是真正想靠近。",
      roleReaction: "他开始用更稳定的方式判断自己是不是走在想走的路上。",
      effects: { confidence: 4, stability: 5, pressure: -4, independence: 4 },
      memory: "第一次把成功从外部评价里拿回来重新定义",
    },
  ],
};

const defaultForm = {
  name: "",
  family: "",
  goal: "",
  temperament: "",
  interests: "",
  voice: "",
  modelProvider: "gpt",
};

const state = {
  form: { ...defaultForm },
  characters: [],
  activeCharacterId: null,
  roleCreatorOpen: true,
  character: null,
  years: [],
  selectedYearId: null,
  running: false,
  yearLengthMs: 5 * 60 * 1000,
  nextTickAt: null,
  remainingMs: 5 * 60 * 1000,
  timerId: null,
  lastSavedAt: null,
  modelStatus: null,
  generatingProfile: false,
  generatingYear: false,
};

function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(options)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key === "html") node.innerHTML = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2).toLowerCase(), value);
    else node.setAttribute(key, value);
  }
  for (const child of children) node.append(child);
  return node;
}

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function ensureCharacterShape(character, years = [], selectedYearId = null) {
  if (!character) return null;
  const shaped = {
    ...character,
    modelProvider: character.modelProvider || character.provider || defaultForm.modelProvider,
    modelName: character.modelName || providerModelName(character.modelProvider || character.provider || defaultForm.modelProvider),
    years: Array.isArray(character.years) ? character.years : Array.isArray(years) ? years : [],
    selectedYearId: character.selectedYearId || selectedYearId || null,
    memories: Array.isArray(character.memories) ? character.memories : [],
  };
  return shaped;
}

function activeCharacter() {
  if (state.activeCharacterId) {
    const found = state.characters.find((character) => character.id === state.activeCharacterId);
    if (found) return found;
  }
  return state.characters[0] || state.character || null;
}

function syncActiveCharacter() {
  const character = activeCharacter();
  state.character = character;
  state.activeCharacterId = character?.id || null;
  state.years = character?.years || [];
  state.selectedYearId = character?.selectedYearId || null;
  return character;
}

function setActiveCharacter(id) {
  state.activeCharacterId = id;
  syncActiveCharacter();
  saveStore();
  render();
}

function openRoleCreator() {
  state.form = { ...defaultForm, modelProvider: firstAvailableProvider() };
  state.roleCreatorOpen = true;
  pauseGrowth(false);
  saveStore();
  render();
}

function closeRoleCreator() {
  if (!state.characters.length) return;
  state.roleCreatorOpen = false;
  saveStore();
  render();
}

function readStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey) || "{}");
    if (saved.form) state.form = { ...defaultForm, ...saved.form };
    if (Array.isArray(saved.characters)) {
      state.characters = saved.characters.map((character) => ensureCharacterShape(character)).filter(Boolean);
    } else if (saved.character) {
      const migrated = ensureCharacterShape(saved.character, saved.years, saved.selectedYearId);
      state.characters = migrated ? [migrated] : [];
    }
    if (saved.activeCharacterId) state.activeCharacterId = saved.activeCharacterId;
    if (typeof saved.roleCreatorOpen === "boolean") state.roleCreatorOpen = saved.roleCreatorOpen;
    if (saved.yearLengthMs) state.yearLengthMs = saved.yearLengthMs;
    state.remainingMs = saved.remainingMs || state.yearLengthMs;
    syncActiveCharacter();
    if (!state.characters.length) state.roleCreatorOpen = true;
  } catch {
    state.form = { ...defaultForm };
  }
}

function saveStore() {
  state.lastSavedAt = new Date().toISOString();
  localStorage.setItem(
    storeKey,
    JSON.stringify({
      form: state.form,
      characters: state.characters,
      activeCharacterId: state.activeCharacterId,
      roleCreatorOpen: state.roleCreatorOpen,
      character: activeCharacter(),
      years: activeCharacter()?.years || [],
      selectedYearId: activeCharacter()?.selectedYearId || null,
      yearLengthMs: state.yearLengthMs,
      remainingMs: state.running ? Math.max(0, state.nextTickAt - Date.now()) : state.remainingMs,
      lastSavedAt: state.lastSavedAt,
    })
  );
}

function pick(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function getLifeStage(age) {
  return lifeStages.find((stage) => age >= stage.minAge && age <= stage.maxAge) || lifeStages[lifeStages.length - 1];
}

function cloneEvent(event) {
  return {
    ...event,
    people: [...(event.people || [])],
    effects: { ...(event.effects || {}) },
  };
}

const modelProviders = [
  { value: "gpt", label: "GPT", note: "适合稳定语气与长线对话" },
  { value: "volcengine", label: "火山 Coding Plan", note: "适合验证火山模型写角色" },
  { value: "deepseek", label: "DeepSeek", note: "适合补充另一种角色风格" },
];

function providerRouteLabel(provider) {
  const item = state.modelStatus?.[provider];
  if (!item?.configured) return "";
  if (provider === "gpt") return `GPT: ${item.model}`;
  if (provider === "volcengine") return `火山 Coding Plan: ${item.model}`;
  if (provider === "deepseek") return `DeepSeek: ${item.model}`;
  return `${provider}: ${item.model}`;
}

function lifeModelLabel(fallback) {
  const order = state.modelStatus?.providerOrder || ["gpt", "volcengine", "deepseek"];
  for (const provider of order) {
    const label = providerRouteLabel(provider);
    if (label) return label;
  }
  return fallback;
}

function providerLabel(provider) {
  if (provider === "gpt") return "GPT";
  if (provider === "volcengine") return "火山";
  if (provider === "deepseek") return "DeepSeek";
  return "模型";
}

function providerFullName(provider) {
  return modelProviders.find((item) => item.value === provider)?.label || providerLabel(provider);
}

function providerModelName(provider) {
  return state.modelStatus?.[provider]?.model || "";
}

function firstAvailableProvider() {
  const order = state.modelStatus?.providerOrder || ["gpt", "volcengine", "deepseek"];
  return order.find((provider) => state.modelStatus?.[provider]?.configured) || state.form.modelProvider || "gpt";
}

function roleModelLabel(roleOrProvider) {
  const provider = typeof roleOrProvider === "string" ? roleOrProvider : roleOrProvider?.modelProvider || state.form.modelProvider || firstAvailableProvider();
  const route = providerRouteLabel(provider);
  if (route) return route;
  const model = providerModelName(provider);
  return `${providerFullName(provider)}${model ? `: ${model}` : ""}（未配置，回退本地）`;
}

function currentModelRouting(role = activeCharacter()) {
  const roleModel = roleModelLabel(role || state.form.modelProvider);
  return {
    角色写作模型: roleModel,
    基础卡生成: role ? roleModel : lifeModelLabel("未配置模型，使用本地示例"),
    语气输出: roleModel,
    动态事件: roleModel,
    性格养成: "本地数值规则（待接模型）",
    记忆沉淀: "本地提炼（待接模型）",
    Agent运行: "OpenClaw / Hermes（待接）",
  };
}

async function fetchModelStatus() {
  try {
    const response = await fetch("/api/life/model-status");
    const data = await response.json();
    state.modelStatus = data;
    for (const character of state.characters) {
      character.modelName = providerModelName(character.modelProvider);
    }
    const available = firstAvailableProvider();
    if (!state.form.modelProvider || (!state.modelStatus?.[state.form.modelProvider]?.configured && state.modelStatus?.[available]?.configured)) {
      state.form.modelProvider = available;
    }
  } catch {
    state.modelStatus = null;
  }
}

async function fillPreset() {
  collectForm();
  state.generatingProfile = true;
  render();
  try {
    const response = await fetch("/api/life/profile/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ form: state.form, modelProvider: state.form.modelProvider }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "模型生成失败");
    state.form = { ...defaultForm, ...data.profile };
    showToast(`${providerLabel(data.provider)} 已生成基础卡：${data.model || "model"}`);
  } catch (error) {
    const preset = pick(presets);
    state.form = { ...preset };
    showToast(`未使用模型，已回退本地示例：${error.message}`);
  } finally {
    state.generatingProfile = false;
    updateFormFields();
    saveStore();
    render();
  }
}

function fillLocalPreset() {
  const preset = pick(presets);
  state.form = { ...preset };
  updateFormFields();
  saveStore();
  render();
}

function showToast(message) {
  state.toast = message;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    state.toast = "";
    render();
  }, 3600);
}

function collectForm() {
  const form = document.querySelector(".profile-form");
  if (!form) return;
  state.form = {
    name: form.elements.name.value.trim(),
    family: form.elements.family.value.trim(),
    goal: form.elements.goal.value.trim(),
    temperament: form.elements.temperament.value.trim(),
    interests: form.elements.interests.value.trim(),
    voice: form.elements.voice.value.trim(),
    modelProvider: form.elements.modelProvider.value,
  };
  saveStore();
}

function updateFormFields() {
  const form = document.querySelector(".profile-form");
  if (!form) return;
  for (const key of Object.keys(defaultForm)) {
    if (form.elements[key]) form.elements[key].value = state.form[key] ?? "";
  }
}

function createCharacter() {
  collectForm();
  const data = state.form;
  if (!data.name || !data.goal || !data.temperament) {
    alert("至少填写角色姓名、初始目标和基础性格，才能开始模拟。");
    return;
  }

  const interests = data.interests
    .split(/[、,，\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  const secondary = interests.find((item) => !data.goal.includes(item)) || interests[1] || "新兴趣";

  const character = {
    id: `role-${Date.now()}`,
    name: data.name,
    age: 0,
    originAge: 0,
    family: data.family || "家庭信息待补充",
    initialGoal: data.goal,
    currentGoal: data.goal,
    secondaryInterestName: secondary,
    temperament: data.temperament,
    interests,
    voice: data.voice || "自然、具体、符合角色年龄",
    modelProvider: data.modelProvider || firstAvailableProvider(),
    modelName: providerModelName(data.modelProvider || firstAvailableProvider()),
    goals: [
      { name: data.goal, value: 72 },
      { name: secondary, value: 28 },
    ],
    traits: {
      confidence: 46,
      persistence: 58,
      openness: 52,
      sensitivity: data.temperament.includes("敏感") ? 70 : 48,
      independence: data.temperament.includes("独立") ? 66 : 42,
      pressure: 30,
      stability: 50,
      curiosity: data.temperament.includes("好奇") ? 72 : 50,
    },
    skills: {
      主线能力: 35,
      新兴趣: 18,
      社交表达: 24,
      自我理解: 20,
    },
    memories: [],
    years: [],
    selectedYearId: null,
  };
  character.modelRouting = currentModelRouting(character);
  state.characters.unshift(character);
  state.activeCharacterId = character.id;
  state.roleCreatorOpen = false;
  syncActiveCharacter();
  state.remainingMs = state.yearLengthMs;
  pauseGrowth(false);
  showToast(`${character.name} 已绑定 ${roleModelLabel(character)}`);
  saveStore();
  render();
}

function resetSimulation() {
  if (!confirm("清空当前验证台数据并重新开始？")) return;
  pauseGrowth(false);
  state.character = null;
  state.characters = [];
  state.activeCharacterId = null;
  state.roleCreatorOpen = true;
  state.years = [];
  state.selectedYearId = null;
  state.form = { ...defaultForm };
  state.remainingMs = state.yearLengthMs;
  saveStore();
  render();
}

function formatDuration(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function setYearLength(ms) {
  state.yearLengthMs = Number(ms);
  state.remainingMs = state.yearLengthMs;
  if (state.running) {
    state.nextTickAt = Date.now() + state.yearLengthMs;
  }
  saveStore();
  render();
}

function startGrowth() {
  if (!activeCharacter()) {
    alert("请先创建角色。");
    return;
  }
  state.running = true;
  state.nextTickAt = Date.now() + (state.remainingMs || state.yearLengthMs);
  state.timerId = state.timerId || setInterval(onTimer, 250);
  saveStore();
  render();
}

function pauseGrowth(shouldRender = true) {
  if (state.running) {
    state.remainingMs = Math.max(0, state.nextTickAt - Date.now());
  }
  state.running = false;
  state.nextTickAt = null;
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
  saveStore();
  if (shouldRender) render();
}

function onTimer() {
  if (!state.running) return;
  const remaining = Math.max(0, state.nextTickAt - Date.now());
  state.remainingMs = remaining;
  const timerNode = document.querySelector("[data-countdown]");
  document.querySelectorAll("[data-countdown]").forEach((node) => {
    node.textContent = formatDuration(remaining);
  });
  if (remaining <= 0) {
    simulateYear().finally(() => {
      state.nextTickAt = Date.now() + state.yearLengthMs;
      state.remainingMs = state.yearLengthMs;
      saveStore();
      render();
    });
  }
}

function getAnnualInput() {
  return document.getElementById("annualInput")?.value.trim() || "";
}

function clearAnnualInput() {
  const input = document.getElementById("annualInput");
  if (input) input.value = "";
}

function applyEffects(character, effects) {
  const traitMap = character.traits;
  const skillMap = character.skills;
  for (const [key, value] of Object.entries(effects || {})) {
    if (key === "primaryGoal") character.goals[0].value = clamp(character.goals[0].value + value);
    else if (key === "secondaryInterest") character.goals[1].value = clamp(character.goals[1].value + value);
    else if (key === "social") skillMap["社交表达"] = clamp(skillMap["社交表达"] + value);
    else if (traitMap[key] !== undefined) traitMap[key] = clamp(traitMap[key] + value);
  }
}

function rebalanceGoals(character) {
  const primary = character.goals[0];
  const secondary = character.goals[1];
  if (secondary.value > primary.value + 8) character.currentGoal = secondary.name;
  else character.currentGoal = primary.name;
}

function eventScore(event, annualInput, index) {
  let score = Math.random();
  if (/朋友|同学|聊天|认识|同伴/.test(annualInput) && ["朋友", "同伴", "关系"].includes(event.type)) score += 0.8;
  if (/失败|挫折|没做好|输|难|卡住|摔/.test(annualInput) && ["挫折", "测验", "学习", "身体"].includes(event.type)) score += 0.8;
  if (/家人|父母|妈妈|爸爸|外婆|老师|照顾/.test(annualInput) && ["家庭", "照顾", "依恋", "关系"].includes(event.type)) score += 0.7;
  if (/练|学|课程|训练|作业|兴趣/.test(annualInput) && ["学习", "兴趣", "坚持", "职业"].includes(event.type)) score += 0.6;
  if (/比赛|鼓励|成功|被夸|成就|跑步|运动/.test(annualInput) && ["朋友", "身体", "目标"].includes(event.type)) score += 0.6;
  if (index % 4 === 3 && ["目标", "价值"].includes(event.type)) score += 0.5;
  return score;
}

async function buildEvents(annualInput) {
  const character = activeCharacter();
  const stage = getLifeStage(character.age);
  const yearIndex = (character.years || []).length + 1;
  const modelEvents = await tryGenerateModelEvents(stage, annualInput);
  if (modelEvents.length) return modelEvents;

  const pool = stageEventPools[stage.name] || stageEventPools["成人期"];
  const chosen = pool
    .map(cloneEvent)
    .sort((a, b) => eventScore(b, annualInput, yearIndex) - eventScore(a, annualInput, yearIndex))
    .slice(0, 3)
    .map((event) => ({
      ...event,
      stage: stage.name,
      stageRule: stage.rule,
    }));
  if (annualInput) {
    chosen.unshift({
      type: "外部输入",
      title: "外部条件进入这一年",
      location: stage.maxAge <= 2 ? "家庭日常环境里" : stage.maxAge <= 5 ? "家和幼儿园之间" : "这一年的主要生活场景里",
      people: ["用户设定影响", "照顾者或身边人"],
      trigger: "用户为这一年加入了新的环境条件。",
      process: adaptAnnualInputToStage(annualInput, stage),
      roleReaction: stage.maxAge <= 2 ? "他还不能完整理解这件事，只会通过身体、哭笑、模仿或靠近来回应。" : "他会用当前年龄能理解的方式，把这件事放进自己的日常里。",
      effects: { openness: 2, curiosity: 2 },
      memory: `这一年外部世界给他的变化：${annualInput.slice(0, 42)}`,
      stage: stage.name,
      stageRule: stage.rule,
    });
  }
  return chosen;
}

async function tryGenerateModelEvents(stage, annualInput) {
  const character = activeCharacter();
  if (!character) return [];
  if (!state.modelStatus?.[character.modelProvider]?.configured) return [];
  try {
    const response = await fetch("/api/life/events/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        character,
        annualInput,
        modelProvider: character.modelProvider,
        stage: { name: stage.name, rule: stage.rule },
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "模型年度事件生成失败");
    showToast(`${providerLabel(data.provider)} 已生成年度事件：${data.model || "model"}`);
    const events = Array.isArray(data.events) ? data.events : [];
    console.log(`[life-sim] model events generated: ${events.length}`);
    return events;
  } catch (error) {
    console.warn("[life-sim] model events fallback:", error.message);
    showToast(`年度事件回退本地规则：${error.message}`);
    return [];
  }
}

function adaptAnnualInputToStage(input, stage) {
  if (stage.name === "出生与依恋期") {
    return `这件事不会被他理解成目标或任务，而是通过照顾者的语气、家里的声音、抱起和放下的节奏进入他的感受：${input}`;
  }
  if (stage.name === "幼儿探索期") {
    return `这件事被压缩成幼儿能接触到的动作、玩具、声音、短暂分离或模仿机会：${input}`;
  }
  if (stage.name === "学前期") {
    return `这件事主要表现为游戏、同伴互动、老师引导或反复选择某个活动：${input}`;
  }
  return input;
}

function buildRoleReaction(character, events) {
  const primary = character.goals[0];
  const secondary = character.goals[1];
  const last = events[events.length - 1];
  const stageName = last.stage || getLifeStage(Math.max(0, character.age - 1)).name;
  const tone = character.voice;
  if (stageName === "出生与依恋期") {
    return `他还不会把这一年说成“我想要什么”。\n他的反应更像身体先记住了世界：熟悉的声音会让他安静，短暂离开会让他不安，重复出现的节奏开始变成安全感。`;
  }
  if (stageName === "幼儿探索期") {
    return `他还不能解释自己的兴趣，只会用动作重复选择。\n喜欢的事，他会说“再来”；不舒服的事，他会推开或说“不要”。这一年，他开始用很小的方式告诉别人：我和外面的世界不是一回事。`;
  }
  if (stageName === "学前期") {
    return `他开始能说出一点点“我喜欢”和“我不要”。\n这些话还不稳定，常常夹在游戏、等待、被拒绝和重新尝试里，但已经能看见性格的边缘。`;
  }
  if (secondary.value > primary.value + 8) {
    return `我好像不能只说自己还在走原来的路。\n${secondary.name}这件事变得越来越重了。${tone.includes("轻") ? "我说得很小声，但我知道这不是一时兴起。" : "这不是突然改变，是这一年一点点推到我面前的。"}`;
  }
  if (primary.value < 58) {
    return `我还没有放下“${primary.name}”。\n只是今年发生的事让我开始犹豫。${last.title}之后，我发现自己需要重新确认一次：这是我真的想要的，还是我只是习惯了这样说。`;
  }
  return `我还是想继续靠近“${primary.name}”。\n今年有些地方不容易，但我没有完全退开。${last.title}让我记住，成长不是只看一次结果。`;
}

function buildMemory(character, events) {
  const important = events.find((event) => ["挫折", "成就", "选择", "外部输入"].includes(event.type)) || events[0];
  const triggerWords = [important.title.split("").slice(0, 2).join(""), character.goals[1].name, "今年", "选择"].filter(Boolean);
  return {
    id: `memory-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    title: important.memory,
    source: important.title,
    triggerWords,
    createdAtAge: character.age,
  };
}

async function simulateYear() {
  if (!activeCharacter()) {
    alert("请先创建角色。");
    return;
  }
  if (state.generatingYear) return;
  state.generatingYear = true;
  render();
  try {
    const character = activeCharacter();
    character.years = character.years || [];
    const annualInput = getAnnualInput();
    const events = await buildEvents(annualInput);
    const before = {
      age: character.age,
      goals: character.goals.map((goal) => ({ ...goal })),
      traits: { ...character.traits },
      skills: { ...character.skills },
      currentGoal: character.currentGoal,
    };

    for (const event of events) applyEffects(character, event.effects);
    character.skills["主线能力"] = clamp(character.skills["主线能力"] + 5 + Math.floor(character.goals[0].value / 26));
    character.skills["新兴趣"] = clamp(character.skills["新兴趣"] + 2 + Math.floor(character.goals[1].value / 24));
    character.skills["自我理解"] = clamp(character.skills["自我理解"] + 4 + Math.floor(character.traits.independence / 35));
    character.age += 1;
    rebalanceGoals(character);

    const memory = buildMemory(character, events);
    character.memories.unshift(memory);
    character.memories = character.memories.slice(0, 8);

    const reaction = buildRoleReaction(character, events);
    const year = {
      id: `year-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      yearNo: character.years.length + 1,
      age: character.age,
      input: annualInput,
      events,
      reaction,
      memory,
      before,
      after: {
        age: character.age,
        goals: character.goals.map((goal) => ({ ...goal })),
        traits: { ...character.traits },
        skills: { ...character.skills },
        currentGoal: character.currentGoal,
      },
      report: buildYearReport(character, before, events, memory),
      createdAt: new Date().toISOString(),
    };

    character.years.unshift(year);
    character.selectedYearId = year.id;
    syncActiveCharacter();
    clearAnnualInput();
    state.remainingMs = state.yearLengthMs;
  } finally {
    state.generatingYear = false;
    saveStore();
    render();
  }
}

function buildYearReport(character, before, events, memory) {
  const primary = character.goals[0];
  const secondary = character.goals[1];
  const changed = before.currentGoal !== character.currentGoal;
  const topEvent = events.find((event) => event.type !== "学习") || events[0];
  return [
    `这一年，${character.name}经历了“${topEvent.title}”。`,
    `${primary.name}的承诺度现在是 ${primary.value}%，${secondary.name}的吸引力是 ${secondary.value}%。`,
    changed ? `他的主目标已经从“${before.currentGoal}”转向“${character.currentGoal}”。` : `他的主目标仍是“${character.currentGoal}”，但人生路线已经留下了新的分岔。`,
    `长期记忆沉淀为：${memory.title}。`,
  ].join("\n");
}

function selectedYear() {
  const character = activeCharacter();
  const years = character?.years || [];
  return years.find((year) => year.id === character?.selectedYearId) || years[0] || null;
}

function diffValue(before, after) {
  const diff = Math.round(after - before);
  if (!diff) return "0";
  return diff > 0 ? `+${diff}` : String(diff);
}

function render() {
  const app = document.getElementById("app");
  app.replaceChildren(renderShell());
}

function renderShell() {
  const workspace = [renderConversationPanel()];
  if (state.roleCreatorOpen) workspace.push(renderRoleCreatorPanel());
  workspace.push(renderRoleBoardPanel(), renderTimelinePanel());
  return el("main", { class: "sim-shell" }, [
    renderHeader(),
    el("section", { class: "sim-grid" }, [
      renderDirectorPanel(),
      el("section", { class: "workspace-column" }, workspace),
    ]),
    state.toast ? el("div", { class: "toast", text: state.toast }) : document.createDocumentFragment(),
  ]);
}

function renderHeader() {
  const char = activeCharacter();
  return el("header", { class: "sim-header" }, [
    el("div", { class: "brand" }, [
      el("div", { class: "brand-mark", text: "AI" }),
      el("div", {}, [
        el("h1", { text: "多模型角色人生模拟台" }),
        el("p", { text: "每个角色绑定一个模型，先验证创建、切换、对话入口和人生推进的工作台布局。" }),
      ]),
    ]),
    el("div", { class: "header-status" }, [
      el("span", { class: `status-dot ${state.running ? "running" : ""}` }),
      el("span", { text: state.running ? "成长中" : "已暂停" }),
      el("strong", { "data-countdown": "true", text: formatDuration(state.running ? state.nextTickAt - Date.now() : state.remainingMs) }),
      el("span", { text: char ? `${char.name} · ${char.age} 岁 · ${providerLabel(char.modelProvider)}` : "未创建角色" }),
    ]),
  ]);
}

function renderDirectorPanel() {
  return el("section", { class: "panel director-panel" }, [
    renderPanelTitle("剧情", "剧情 / 对话", "选择当前场景，或新建一个绑定模型的角色。"),
    el("button", { class: "new-role-button", onclick: openRoleCreator, text: "新建角色" }),
    renderConversationList(),
  ]);
}

function renderRoleCreatorPanel() {
  return el("section", { class: "panel role-creator-panel" }, [
    el("div", { class: "section-toolbar" }, [
      renderPanelTitle("新建", "新建角色", "填写基础卡，并选择这个角色由哪个模型来写。"),
      state.characters.length ? el("button", { class: "ghost-button", onclick: closeRoleCreator, text: "收起" }) : document.createDocumentFragment(),
    ]),
    el("form", { class: "profile-form", oninput: collectForm }, [
      renderField("姓名", "name", "input", "例如：林舟"),
      renderField("家庭信息", "family", "textarea", "家庭成员、成长环境、主要照顾者"),
      renderField("成长方向 / 兴趣种子", "goal", "input", "例如：音乐、运动、精灵照护"),
      renderField("基础性格", "temperament", "textarea", "例如：敏感、认真、慢热"),
      renderField("兴趣关键词", "interests", "input", "例如：小提琴、跑步、天气"),
      renderField("语气输出规则", "voice", "textarea", "角色对外说话的气质和句式"),
      renderModelSelect("角色写作模型", "modelProvider"),
    ]),
    el("div", { class: "button-row" }, [
      el("button", { class: "secondary-button", onclick: fillPreset, disabled: state.generatingProfile ? "disabled" : null, text: state.generatingProfile ? "模型生成中..." : "自动生成基础卡" }),
      el("button", { class: "ghost-button", onclick: fillLocalPreset, text: "本地示例" }),
      el("button", { class: "primary-button", onclick: createCharacter, text: "保存角色" }),
    ]),
  ]);
}

function renderConversationList() {
  const char = activeCharacter();
  return el("div", { class: "conversation-list-box" }, [
    el("div", { class: "sidebar-title" }, [
      el("strong", { text: "剧情 / 对话" }),
      el("span", { text: `${state.characters.length} 个角色` }),
    ]),
    el("button", { class: `conversation-item ${char ? "active" : ""}`, onclick: () => char && setActiveCharacter(char.id) }, [
      el("span", { text: char ? `我和 ${char.name}` : "我和角色" }),
      el("small", { text: char ? "当前选中角色" : "创建角色后可用" }),
    ]),
    el("button", { class: "conversation-item", disabled: "disabled" }, [
      el("span", { text: "角色之间对话" }),
      el("small", { text: "下一步接入轮流调用模型" }),
    ]),
    el("button", { class: "conversation-item", disabled: "disabled" }, [
      el("span", { text: "多人场景" }),
      el("small", { text: "后续放 OpenClaw / Hermes" }),
    ]),
  ]);
}

function renderModelSelect(label, name, value = state.form[name]) {
  return el("label", { class: "field" }, [
    el("span", { text: label }),
    el(
      "select",
      { name, value },
      modelProviders.map((provider) =>
        el("option", {
          value: provider.value,
          text: `${provider.label}${state.modelStatus?.[provider.value]?.configured ? ` · ${state.modelStatus[provider.value].model}` : " · 未配置"}`,
          selected: value === provider.value ? "selected" : null,
        })
      )
    ),
    el("small", { class: "field-help", text: modelProviders.find((item) => item.value === value)?.note || "绑定后，该角色的对话和年度事件优先使用这个模型。" }),
  ]);
}

function renderConversationPanel() {
  const char = activeCharacter();
  return el("section", { class: "panel conversation-panel" }, [
    renderPanelTitle("对话", "当前场景", "先搭好用户与角色、角色与角色对话的操作区。"),
    char
      ? el("div", { class: "scene-card" }, [
          el("div", { class: "scene-head" }, [
            el("div", {}, [
              el("strong", { text: `我和 ${char.name}` }),
              el("span", { text: `${char.age} 岁 · 当前方向：${char.currentGoal}` }),
            ]),
            el("b", { class: "model-pill", text: roleModelLabel(char) }),
          ]),
          el("div", { class: "message-list" }, [
            el("div", { class: "message-bubble system" }, [
              el("span", { text: "系统" }),
              el("p", { text: `${char.name} 的回复、互聊发言和年度事件将优先由 ${roleModelLabel(char)} 生成。` }),
            ]),
            el("div", { class: "message-bubble user" }, [
              el("span", { text: "用户" }),
              el("p", { text: "这里会承接你对角色说的话，并沉淀成后续人生记忆。" }),
            ]),
          ]),
          el("textarea", {
            class: "chat-input",
            rows: 3,
            placeholder: "下一步接入：在这里输入你想对当前角色说的话。",
          }),
          el("div", { class: "button-row compact" }, [
            el("button", { class: "primary-button", disabled: "disabled", text: "发送给当前角色" }),
            el("button", { class: "secondary-button", disabled: "disabled", text: "角色互聊一轮" }),
            el("button", { class: "ghost-button", disabled: "disabled", text: "沉淀对话记忆" }),
          ]),
        ])
      : el("div", { class: "empty-state compact", text: "先在左侧创建一个角色，这里会出现当前对话场景。" }),
  ]);
}

function renderField(label, name, type, placeholder) {
  const value = state.form[name] ?? "";
  const control =
    type === "textarea"
      ? el("textarea", { name, placeholder, rows: name === "family" ? 4 : 3, text: value })
      : el("input", { name, type, placeholder, value });
  return el("label", { class: "field" }, [el("span", { text: label }), control]);
}

function renderTimelinePanel() {
  const char = activeCharacter();
  const year = selectedYear();
  return el("section", { class: "panel timeline-panel" }, [
    renderPanelTitle("人生", "成长推进与日志", char ? `${char.name} 的年度事件会使用 ${providerLabel(char.modelProvider)} 优先生成。` : "选择角色后，可以推进这个角色的一年。"),
    renderControls(),
    el("label", { class: "annual-input" }, [
      el("span", { text: "今年外部输入" }),
      el("textarea", {
        id: "annualInput",
        rows: 3,
        placeholder: "例如：今年家里经常播放音乐；或今年他认识了一个喜欢跑步的朋友。",
      }),
    ]),
    el("div", { class: "button-row" }, [
      el("button", { class: "primary-button", onclick: simulateYear, disabled: state.generatingYear ? "disabled" : null, text: state.generatingYear ? "模型生成中..." : "立即推进一年" }),
      el("button", { class: "ghost-button", onclick: resetSimulation, text: "重置验证台" }),
    ]),
    year ? renderYearDetail(year) : renderEmptyTimeline(),
  ]);
}

function renderControls() {
  return el("div", { class: "control-card" }, [
    el("div", { class: "segmented" }, [
      renderTimeOption("5 分钟/年", 5 * 60 * 1000),
      renderTimeOption("10 分钟/年", 10 * 60 * 1000),
      renderTimeOption("30 秒演示", 30 * 1000),
    ]),
    el("div", { class: "timer-actions" }, [
      el("button", {
        class: state.running ? "secondary-button" : "primary-button",
        onclick: state.running ? () => pauseGrowth(true) : startGrowth,
        text: state.running ? "暂停成长" : "开始自动成长",
      }),
      el("div", { class: "timer-readout" }, [
        el("span", { text: "下一年倒计时" }),
        el("strong", { "data-countdown": "true", text: formatDuration(state.running ? state.nextTickAt - Date.now() : state.remainingMs) }),
      ]),
    ]),
  ]);
}

function renderTimeOption(label, value) {
  return el("button", {
    class: state.yearLengthMs === value ? "selected" : "",
    onclick: () => setYearLength(value),
    text: label,
  });
}

function renderEmptyTimeline() {
  return el("div", { class: "empty-state" }, [
    el("strong", { text: "还没有年度记录" }),
    el("p", { text: "选择角色后，输入今年外部条件并点击“推进一年”，这里会展示事件、角色反应、记忆沉淀和年终报告。" }),
  ]);
}

function renderYearDetail(year) {
  return el("div", { class: "year-detail" }, [
    el("div", { class: "year-title" }, [
      el("div", {}, [
        el("span", { class: "eyebrow", text: `第 ${year.yearNo} 年` }),
        el("h2", { text: `${activeCharacter()?.name || "角色"} · ${year.age} 岁` }),
      ]),
      el("span", { class: "goal-chip", text: `当前方向：${year.after.currentGoal}` }),
    ]),
    year.input ? el("div", { class: "input-note", text: `外部输入：${year.input}` }) : document.createDocumentFragment(),
    el("div", { class: "event-list" }, year.events.map((event) => renderEvent(event))),
    el("div", { class: "reaction-card" }, [
      el("span", { class: "eyebrow", text: "角色反应" }),
      el("p", { text: year.reaction }),
    ]),
    el("div", { class: "memory-card" }, [
      el("span", { class: "eyebrow", text: "记忆沉淀" }),
      el("strong", { text: year.memory.title }),
      el("small", { text: `触发词：${year.memory.triggerWords.join("、")}` }),
    ]),
    el("div", { class: "report-card" }, [
      el("span", { class: "eyebrow", text: "年终报告" }),
      el("p", { text: year.report }),
    ]),
  ]);
}

function renderEvent(event) {
  return el("article", { class: "event-card" }, [
    el("div", { class: "event-head" }, [
      el("span", { class: "event-type", text: event.type }),
      el("strong", { text: event.title }),
      el("span", { class: `source-chip ${event.modelGenerated ? "model" : ""}`, text: event.modelGenerated ? providerLabel(event.modelProvider) : "本地规则" }),
    ]),
    event.stage ? el("div", { class: "stage-note", text: `${event.stage}：${event.stageRule}` }) : document.createDocumentFragment(),
    el("dl", { class: "event-detail" }, [
      renderDetail("地点", event.location),
      renderDetail("在场人物", (event.people || []).join("、")),
      renderDetail("触发", event.trigger),
      renderDetail("经过", event.process),
      renderDetail("年龄合理反应", event.roleReaction),
    ]),
    el("div", { class: "effects" }, Object.entries(event.effects || {}).map(([key, value]) => el("span", { text: `${effectName(key)} ${value > 0 ? "+" : ""}${value}` }))),
  ]);
}

function renderDetail(label, value) {
  if (!value) return document.createDocumentFragment();
  return el("div", {}, [el("dt", { text: label }), el("dd", { text: value })]);
}

function effectName(key) {
  const names = {
    confidence: "自信",
    persistence: "坚持",
    openness: "开放",
    sensitivity: "敏感",
    independence: "独立",
    pressure: "压力",
    stability: "稳定",
    curiosity: "好奇",
    primaryGoal: "主目标",
    secondaryInterest: "新兴趣",
    social: "社交",
  };
  return names[key] || key;
}

function renderRoleBoardPanel() {
  const char = activeCharacter();
  return el("section", { class: "panel role-board-panel" }, [
    renderPanelTitle("角色", "角色卡片与模型绑定", "每个角色都可以单独选择写作模型。"),
    state.characters.length
      ? el("div", { class: "role-card-list" }, state.characters.map((character) => renderRoleCard(character)))
      : renderNoCharacterState(),
    char
      ? el("div", { class: "model-box active-route-box" }, [
          el("strong", { text: "当前角色路由" }),
          ...Object.entries(currentModelRouting(char)).map(([key, value]) =>
            el("div", { class: "route-row" }, [el("span", { text: key }), el("b", { text: value })])
          ),
        ])
      : document.createDocumentFragment(),
    char ? renderCharacterState(char) : document.createDocumentFragment(),
  ]);
}

function renderRoleCard(character) {
  const active = activeCharacter()?.id === character.id;
  const lastMemory = character.memories?.[0]?.title || "还没有人生记忆";
  const recentYear = character.years?.[0];
  return el("article", { class: `role-card ${active ? "active" : ""}` }, [
    el("div", { class: "role-card-head" }, [
      el("button", { class: "role-avatar", onclick: () => setActiveCharacter(character.id), text: character.name[0] || "角" }),
      el("div", {}, [
        el("strong", { text: character.name }),
        el("span", { text: `${character.age} 岁 · ${character.currentGoal}` }),
      ]),
      el("span", { class: "source-chip model", text: providerLabel(character.modelProvider) }),
    ]),
    el("label", { class: "mini-select" }, [
      el("span", { text: "写作模型" }),
      el(
        "select",
        { onchange: (event) => updateCharacterModel(character.id, event.target.value) },
        modelProviders.map((provider) =>
          el("option", {
            value: provider.value,
            text: `${provider.label}${state.modelStatus?.[provider.value]?.configured ? "" : "（未配置）"}`,
            selected: character.modelProvider === provider.value ? "selected" : null,
          })
        )
      ),
    ]),
    el("div", { class: "role-log" }, [
      el("span", { text: "最近日志" }),
      el("p", { text: recentYear ? recentYear.report : lastMemory }),
    ]),
    el("div", { class: "button-row compact" }, [
      el("button", { class: active ? "secondary-button" : "ghost-button", onclick: () => setActiveCharacter(character.id), text: active ? "当前角色" : "选中" }),
    ]),
  ]);
}

function updateCharacterModel(id, provider) {
  const character = state.characters.find((item) => item.id === id);
  if (!character) return;
  character.modelProvider = provider;
  character.modelName = providerModelName(provider);
  character.modelRouting = currentModelRouting(character);
  syncActiveCharacter();
  showToast(`${character.name} 已切换到 ${roleModelLabel(character)}`);
  saveStore();
  render();
}

function renderNoCharacterState() {
  return el("div", { class: "empty-state compact" }, [
    el("strong", { text: "等待角色创建" }),
    el("p", { text: "创建后这里会出现角色卡、绑定模型、人生目标权重和最近日志。" }),
  ]);
}

function renderCharacterState(char) {
  return el("div", { class: "state-stack" }, [
    el("div", { class: "identity-card" }, [
      el("div", { class: "identity-avatar", text: char.name[0] || "角" }),
      el("div", {}, [
        el("h2", { text: char.name }),
        el("p", { text: `${char.age} 岁 · 当前方向：${char.currentGoal}` }),
      ]),
    ]),
    renderGoalBars(char),
    renderMetricGroup("性格变化", char.traits, selectedYear()?.before?.traits),
    renderMetricGroup("能力成长", char.skills, selectedYear()?.before?.skills),
    renderMemoryList(char),
    renderYearList(),
  ]);
}

function renderGoalBars(char) {
  const beforeGoals = selectedYear()?.before?.goals || [];
  return el("div", { class: "metric-box" }, [
    el("h3", { text: "成长方向权重" }),
    ...char.goals.map((goal, index) => renderBar(goal.name, goal.value, beforeGoals[index]?.value)),
  ]);
}

function renderMetricGroup(title, values, beforeValues = {}) {
  return el("div", { class: "metric-box" }, [
    el("h3", { text: title }),
    ...Object.entries(values).map(([key, value]) => renderBar(effectName(key), value, beforeValues?.[key])),
  ]);
}

function renderBar(label, value, before) {
  return el("div", { class: "bar-row" }, [
    el("div", { class: "bar-label" }, [
      el("span", { text: label }),
      el("b", { text: before === undefined ? `${value}` : `${value} (${diffValue(before, value)})` }),
    ]),
    el("div", { class: "bar-track" }, [el("div", { class: "bar-fill", style: `width:${clamp(value)}%` })]),
  ]);
}

function renderMemoryList(char) {
  return el("div", { class: "metric-box" }, [
    el("h3", { text: "长期记忆" }),
    char.memories.length
      ? el(
          "div",
          { class: "memory-list" },
          char.memories.map((memory) =>
            el("div", { class: "memory-item" }, [
              el("strong", { text: memory.title }),
              el("span", { text: `${memory.createdAtAge} 岁 · ${memory.triggerWords.join("、")}` }),
            ])
          )
        )
      : el("p", { class: "muted", text: "还没有沉淀长期记忆。" }),
  ]);
}

function renderYearList() {
  const character = activeCharacter();
  const years = character?.years || [];
  return el("div", { class: "metric-box" }, [
    el("h3", { text: "年度记录" }),
    years.length
      ? el(
          "div",
          { class: "year-list" },
          years.map((year) =>
            el("button", { class: year.id === character.selectedYearId ? "active" : "", onclick: () => selectYear(year.id) }, [
              el("span", { text: `第 ${year.yearNo} 年 · ${year.age} 岁` }),
              el("small", { text: year.after.currentGoal }),
            ])
          )
        )
      : el("p", { class: "muted", text: "推进一年后会生成记录。" }),
  ]);
}

function selectYear(id) {
  const character = activeCharacter();
  if (character) character.selectedYearId = id;
  syncActiveCharacter();
  saveStore();
  render();
}

function renderPanelTitle(step, title, subtitle) {
  return el("div", { class: "panel-title" }, [
    el("span", { text: step }),
    el("div", {}, [el("h2", { text: title }), el("p", { text: subtitle })]),
  ]);
}

async function init() {
  readStore();
  await fetchModelStatus();
  render();
}

init();
