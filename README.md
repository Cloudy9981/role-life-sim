# 角色人生模拟项目

这个仓库包含“角色人生模拟验证台”的可运行代码和角色卡资料，方便团队远程协作、拉取、修改和推送。

## 目录结构

```text
.
├─ role-chat-demo/      # Node.js 服务和 H5 前端
├─ characters/          # Markdown 角色卡
├─ package.json         # 常用 npm 脚本
└─ README.md            # 仓库说明
```

未纳入仓库的本地文件包括部署压缩包、日志、备份目录、私钥、API Key 配置和大型参考文档。

## 本地启动

需要 Node.js 18 或更高版本。

```powershell
npm start
```

或者：

```powershell
cd role-chat-demo
node server.js
```

启动后访问：

```text
http://localhost:4173
```

## 模型配置

没有配置 API Key 时，前端流程仍会回退到本地 mock 逻辑。

需要接入真实模型时，复制 `role-chat-demo/.env.example` 作为本地参考，并在当前终端或 `role-chat-demo/start.local.ps1` 中设置自己的环境变量。不要提交真实 API Key。

Windows 示例：

```powershell
$env:VOLCENGINE_CODING_API_KEY="你的火山 Coding Plan API Key"
$env:PANGHU_API_KEY="你的 GPT 代理 API Key"
$env:DEEPSEEK_API_KEY="你的 DeepSeek API Key"
$env:LIFE_MODEL_PROVIDER="volcengine,gpt,deepseek"
npm start
```

## 协作流程

```powershell
git pull
git checkout -b feature/your-change
# 修改代码
git status
git add .
git commit -m "Describe your change"
git push -u origin feature/your-change
```

`main` 分支建议保持稳定，功能和修复尽量使用独立分支。
