# 申诉案例海报生成器

一个基于网页的申诉案例海报生成工具，支持 AI 文案改写和合规检查。

## 📁 项目结构

```
poster-generator/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式表
├── js/
│   ├── ai-writer.js    # AI 文案改写引擎
│   └── app.js          # 主应用逻辑
└── README.md           # 本文件
```

## 🚀 快速开始

### 方法一：直接打开（推荐）

1. 在 Visual Studio Code 中打开项目文件夹
2. 右键点击 `index.html` → "Open with Live Server"（需安装 Live Server 插件）
3. 或直接双击 `index.html` 用浏览器打开

### 方法二：使用本地服务器

```bash
cd /Users/guoguokouji/.qclaw/workspace/poster-generator
python3 -m http.server 8080
# 访问 http://localhost:8080
```

## ✨ 功能特性

### 1️⃣ 输入表单
- 学校名称（必填）
- 国家选择（英国/澳洲/美国等）
- 危机情况描述
- 处理过程描述
- 申诉结果
- 证明材料截图（支持多张）

### 2️⃣ AI 文案改写
点击 **✨ AI改写** 按钮，自动优化文案：
- 保留关键时间节点
- 语言专业克制
- 适合海报展示
- 控制在 1-2 句话

### 3️⃣ 合规检查
自动检测并提示以下违规内容：
- ❌ "包过/保过/100%成功"
- ❌ "内部关系"
- ❌ "保证撤销处罚"
- 自动替换为合规表达

### 4️⃣ 动态布局
根据截图数量自动调整布局：
- 1 张 → 居中大图
- 2 张 → 左右分栏
- 3 张 → 上1下2
- ≥4 张 → 网格布局

## 📝 使用示例

### 输入数据（JSON 格式）
```json
{
  "school": "南安普顿大学",
  "country": "英国",
  "crisis": "ddl为1月8日的作业，学生1月26日才发现未成功提交，希望申请免除迟交处罚",
  "solution": "申诉团队第一时间了解情况，制定方案并协助准备材料，最终成功免除迟交处罚",
  "screenshots": [
    "https://example.com/email.png",
    "https://example.com/chat.png"
  ]
}
```

### AI 改写效果

**危机情况（改写前）：**
> ddl为1月8日的作业，学生1月26日才发现未成功提交

**危机情况（改写后）：**
> 1月8日截止作业，学生1月26日发现提交失败，申请免除迟交处罚

---

**处理过程（改写前）：**
> 申诉团队第一时间了解情况，制定方案并协助准备材料

**处理过程（改写后）：**
> 申诉团队第一时间响应，分析情况并制定方案，协助准备完整申诉材料

## 🛡️ 合规过滤规则

### 禁止词汇（自动拦截）
| 违规词 | 处理方式 |
|--------|----------|
| 包过 | 自动替换为"专业支持" |
| 保过 | 自动替换为"成功案例" |
| 100%成功 | 拦截并提示 |
| 内部关系 | 拦截并提示 |

### 合规表达建议
- ✅ "提供专业支持"
- ✅ "成功案例分析"
- ✅ "提升成功概率"
- ✅ "丰富申诉经验"

## 🎨 海报模板结构

```
┌─────────────────────────────┐
│   Latest Case Sharing        │ ← 标题区（紫色渐变）
│   最新appeal案例分享          │
├─────────────────────────────┤
│      🇬🇧 英国                 │
│      南安普顿大学             │ ← 学校信息
├─────────────────────────────┤
│ 🚨 危机情况                  │ ← 红色背景块
│ [改写后的危机描述]            │
├─────────────────────────────┤
│ 💡 危机处理                  │ ← 蓝色背景块
│ [改写后的处理过程]            │
├─────────────────────────────┤
│      [申诉成功]              │ ← 绿色结果标签
├─────────────────────────────┤
│ 📎 证明材料                  │
│ [截图网格布局]               │
├─────────────────────────────┤
│ 信赖源于专业·万能班长申诉     │ ← Footer
└─────────────────────────────┘
```

## 🔧 技术栈

- **前端**：原生 HTML5 + CSS3 + JavaScript
- **样式**：CSS Grid + Flexbox 布局
- **AI 引擎**：本地规则引擎（可扩展为 API 调用）
- **无依赖**：纯原生实现，无需 npm/yarn

## 🌟 扩展建议

### 接入真实 AI API
在 `ai-writer.js` 中，将模拟函数替换为 API 调用：

```javascript
async function rewriteCrisis(originalCrisis) {
    const response = await fetch('/api/rewrite', {
        method: 'POST',
        body: JSON.stringify({ text: originalCrisis, type: 'crisis' })
    });
    return await response.json();
}
```

### 添加截图上传功能
使用 `FileReader` API 实现本地图片预览：

```javascript
function handleFileUpload(event) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
        addScreenshotPreview(e.target.result);
    };
    reader.readAsDataURL(file);
}
```

## 📄 许可证

MIT License - 自由使用和修改

---

**制作时间**: 2026-04-21  
**作者**: OpenClaw Agent
