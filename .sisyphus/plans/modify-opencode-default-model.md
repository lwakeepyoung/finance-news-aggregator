# 修改 OhMyOpenCode 默认模型配置指南

## 🎯 目标
修改 Prometheus（以及整个 OhMyOpenCode）的默认模型配置

## 📋 当前配置分析

根据你的配置文件 `C:\Users\lwa\.config\opencode\opencode.json`：

```json
{
    "model": "zhipuai-coding-plan/glm-4.6",
    "small_model": "zhipuai-coding-plan/glm-4.5-air",
}
```

## 🛠️ 修改方法

### 方法1：直接编辑配置文件（推荐）

**文件位置**：`C:\Users\lwa\.config\opencode\opencode.json`

**可用模型选项**：

#### Google/Antigravity 模型
- `"google/antigravity-claude-sonnet-4-5"` - Claude Sonnet 4.5
- `"google/antigravity-claude-sonnet-4-5-thinking:low"` - Claude 4.5 思考模式（轻量）
- `"google/antigravity-claude-sonnet-4-5-thinking:max"` - Claude 4.5 思考模式（最强）
- `"google/antigravity-claude-opus-4-5-thinking:low"` - Claude Opus 4.5 思考模式
- `"google/antigravity-claude-opus-4-5-thinking:max"` - Claude Opus 4.5 思考模式（最强）
- `"google/antigravity-gemini-3-pro"` - Gemini 3 Pro
- `"google/antigravity-gemini-3-flash:low"` - Gemini 3 Flash（轻量思考）
- `"google/antigravity-gemini-3-flash:high"` - Gemini 3 Flash（深度思考）

#### 智谱模型
- `"zhipuai-coding-plan/glm-4.6"` - GLM-4.6（当前默认）
- `"zhipuai-coding-plan/glm-4.5-air"` - GLM-4.5 Air（当前小型模型）

#### Gemini CLI 模型
- `"google/gemini-2.5-pro"` - Gemini 2.5 Pro
- `"google/gemini-2.5-flash"` - Gemini 2.5 Flash
- `"google/gemini-3-pro-preview"` - Gemini 3 Pro 预览版
- `"google/gemini-3-flash-preview:medium"` - Gemini 3 Flash 预览版

**修改步骤**：

1. **打开配置文件**：
   ```bash
   # Windows PowerShell
   notepad $env:USERPROFILE\.config\opencode\opencode.json
   
   # 或者用 VS Code
   code $env:USERPROFILE\.config\opencode\opencode.json
   ```

2. **修改 model 字段**：
   ```json
   {
     "model": "google/antigravity-claude-sonnet-4-5-thinking:max",
     "small_model": "google/antigravity-gemini-3-flash:low",
   }
   ```

3. **保存文件并重启 OhMyOpenCode**

### 方法2：使用环境变量（临时）

```bash
# Windows PowerShell
$env:OPENCODE_MODEL = "google/antigravity-claude-sonnet-4-5-thinking:max"
$env:OPENCODE_SMALL_MODEL = "google/antigravity-gemini-3-flash:low"

# 然后启动 OhMyOpenCode
opencode
```

### 方法3：命令行参数（单次）

```bash
opencode --model google/antigravity-claude-sonnet-4-5-thinking:max --small-model google/antigravity-gemini-3-flash:low
```

## 💡 推荐配置

### 配置1：高质量推理（适合复杂任务）
```json
{
    "model": "google/antigravity-claude-sonnet-4-5-thinking:max",
    "small_model": "google/antigravity-gemini-3-flash:low",
}
```

### 配置2：平衡性能（日常使用）
```json
{
    "model": "google/antigravity-claude-sonnet-4-5",
    "small_model": "google/gemini-2.5-flash",
}
```

### 配置3：快速响应（简单任务）
```json
{
    "model": "google/gemini-2.5-pro",
    "small_model": "google/gemini-2.5-flash",
}
```

## 🔍 验证配置

修改后，在 OhMyOpenCode 中运行：
```
/model
```

这会显示当前使用的模型信息，确认修改是否生效。

## 🚨 注意事项

1. **API 密钥**：确保对应的提供商有有效的 API 密钥
2. **模型可用性**：某些模型可能有访问限制
3. **性能影响**：更强的模型通常响应更慢、成本更高
4. **兼容性**：某些特殊功能可能只在特定模型上可用

## 🔄 应用更改

修改配置文件后：
1. 完全退出 OhMyOpenCode
2. 重新启动 OhMyOpenCode
3. 运行 `/model` 命令验证

---

## 执行步骤

要执行这些修改，请运行：
```
/start-work
```

这将启动 Sisyphus 执行代理来实际修改配置文件。