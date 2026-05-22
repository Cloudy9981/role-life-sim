# 角色聊天系统服务器部署说明

## 运行要求

- Node.js 18 或更高版本
- 可访问模型接口的服务器网络
- 一个 OpenAI 兼容接口的 API Key，例如 DeepSeek

## 目录结构

建议服务器上保持以下结构：

```text
role-chat-demo/
  server.js
  public/
  README.md
  DEPLOY.md

characters/
  *.md
```

## 必需环境变量

```bash
PORT=4173
CHARACTER_DIR=/path/to/characters
OPENAI_API_KEY=你的模型 API Key
OPENAI_BASE_URL=https://api.deepseek.com
OPENAI_MODEL=deepseek-v4-flash
```

如果换成其他模型服务，只要它兼容 OpenAI Chat Completions 接口，替换 `OPENAI_BASE_URL`、`OPENAI_MODEL` 和 `OPENAI_API_KEY` 即可。

## 临时启动

```bash
cd /path/to/role-chat-demo
PORT=4173 \
CHARACTER_DIR=/path/to/characters \
OPENAI_API_KEY="你的模型 API Key" \
OPENAI_BASE_URL="https://api.deepseek.com" \
OPENAI_MODEL="deepseek-v4-flash" \
node server.js
```

启动后访问：

```text
http://服务器IP:4173
```

## 长期运行建议

可以使用 `pm2`：

```bash
npm install -g pm2
cd /path/to/role-chat-demo
pm2 start server.js --name role-chat-demo --update-env
pm2 save
```

查看日志：

```bash
pm2 logs role-chat-demo
```

重启：

```bash
pm2 restart role-chat-demo --update-env
```

## 注意事项

- 不要把 API Key 写进前端文件。
- 不要把 `start.local.ps1` 这类本地私密配置上传到公共仓库。
- 当前版本的 AI 自主对话和角色互动记忆仍主要保存在后端内存中，服务重启后会丢失；正式长期使用建议接入 SQLite 或其他数据库。
