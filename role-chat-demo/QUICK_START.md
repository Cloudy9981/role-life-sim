# 角色聊天系统快速启动

## Windows 本地启动

1. 解压压缩包，保持目录结构如下：

```text
role-chat-system/
  role-chat-demo/
  characters/
```

2. 进入 `role-chat-demo` 文件夹。

3. 双击 `start.bat`。

4. 第一次启动时输入你的 DeepSeek API Key。

5. 浏览器打开：

```text
http://localhost:4173
```

## 手动启动

```powershell
cd role-chat-demo
.\start.ps1
```

## 角色卡

角色卡放在：

```text
characters/*.md
```

新增或修改角色卡后，重启服务即可重新读取。

## 注意

- 需要提前安装 Node.js 18 或更高版本。
- API Key 只在本机后端使用，不会写入前端页面。
- 不要把自己的 `start.local.ps1` 或 API Key 发给别人。
