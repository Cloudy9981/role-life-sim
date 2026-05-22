# 角色人生模拟验证台

这是一个 H5 验证版，用来先验证“动态角色人生轨迹”的基础闭环：

- 手动输入或自动生成角色基础卡
- 按时间推进角色年龄与人生事件
- 每 5 分钟 / 10 分钟作为角色一年，也提供 30 秒演示模式
- 支持暂停 / 继续成长进度
- 按年龄阶段展示年度事件、角色反应、性格变化、技能成长、长期记忆和年终报告
- 展示 GPT / 火山 Coding Plan / DeepSeek / Claude / OpenClaw / Hermes 的模型与 Agent 路由占位

## 启动

```powershell
npm start
```

或者：

```powershell
cd role-chat-demo
node server.js
```

电脑访问：

```text
http://localhost:4173
```

手机访问时，让手机和电脑在同一局域网，然后用电脑局域网 IP 替换 `localhost`。

## 验证流程

1. 在左侧填写角色基础信息，或点击“自动生成基础卡”。
2. 点击“创建角色”。
3. 在中间填写“今年外部输入”，例如：

```text
今年家里经常播放音乐；或今年他认识了一个喜欢跑步的朋友。
```

4. 点击“立即推进一年”，或选择 5 分钟 / 10 分钟 / 30 秒演示后点击“开始自动成长”。
5. 观察右侧的目标权重、性格值、技能值、长期记忆和年度记录。
6. 点击“暂停成长”可以停止自动推进。

事件生成会先判断角色年龄阶段：

```text
0 岁：出生与依恋期，只生成照顾、安抚、感官反应、安全感事件。
1-2 岁：幼儿探索期，生成走路、语言、模仿、玩具偏好、分离焦虑事件。
3-5 岁：学前期，生成幼儿园、同伴游戏、规则意识、兴趣萌芽事件。
6-12 岁：小学期，才允许出现课程、测验、兴趣班、比赛和成就。
13 岁以后：逐步进入目标选择、长期训练和身份认同。
```

## 当前版本说明

当前版本支持可选接入 GPT 代理、火山 Coding Plan 和 DeepSeek。未设置 API Key 时，会自动回退浏览器本地 mock 逻辑。

API Key 只在后端读取环境变量，不会写入前端页面或 localStorage。

```powershell
cd role-chat-demo
$env:PANGHU_API_KEY="你的 GPT 代理 API Key"
$env:PANGHU_BASE_URL="https://api.panghu123.top/v1"
$env:PANGHU_MODEL="gpt-5.3-codex"

$env:VOLCENGINE_CODING_API_KEY="你的火山 Coding Plan API Key"
$env:VOLCENGINE_CODING_BASE_URL="https://ark.cn-beijing.volces.com/api/coding/v3"
$env:VOLCENGINE_CODING_MODEL="ark-code-latest"

$env:DEEPSEEK_API_KEY="你的 DeepSeek API Key"
$env:DEEPSEEK_MODEL="deepseek-v4-flash"
node server.js
```

可选：

```powershell
$env:DEEPSEEK_BASE_URL="https://api.deepseek.com"
$env:LIFE_MODEL_PROVIDER="volcengine,gpt,deepseek"
```

`LIFE_MODEL_PROVIDER` 用来控制生命周期生成的模型优先级。默认顺序是 `gpt,volcengine,deepseek`；如果想优先测试火山 Coding Plan，可以设成 `volcengine,gpt,deepseek`。

配置后，这两个动作会优先调用真实模型：

```text
自动生成基础卡
立即推进一年 / 自动成长时的年度事件生成
```

如果同时配置了多个模型，系统会按 `LIFE_MODEL_PROVIDER` 的顺序尝试；当前 provider 失败时自动尝试下一个；都失败时回退本地规则。

后续接入真实模型时，可以把本地函数替换成类似接口：

```text
GET  /api/life/model-status
POST /api/life/profile/generate
POST /api/life/events/generate
POST /api/memory/extract
POST /api/personality/update
POST /api/review/consistency
```

OpenClaw / Hermes 更适合作为后续的 Agent 运行层，当前页面先把“每个角色拥有独立状态并按年成长”的工作流跑通。
