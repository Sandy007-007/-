# Sandy's Notepad - Supabase 后端配置

这个目录包含了 Sandy's Notepad 项目的 Supabase 后端配置文件。

## 文件结构

```
supabase/
├── config.toml          # Supabase 本地开发配置
├── migrations/          # 数据库迁移文件
│   └── 001_initial_schema.sql
├── functions/           # Edge Functions
│   └── ai-handler/
│       └── index.ts
├── seed.sql            # 种子数据
└── README.md           # 本文档
```

## 快速开始

### 1. 安装 Supabase CLI

```bash
# 使用 npm 安装
npm install -g supabase

# 或使用 yarn
yarn global add supabase
```

### 2. 初始化本地 Supabase 项目

```bash
# 在项目根目录运行
supabase init

# 启动本地 Supabase 服务
supabase start
```

### 3. 运行数据库迁移

```bash
# 应用数据库迁移
supabase db reset
```

### 4. 部署 Edge Functions

```bash
# 部署 AI 处理函数
supabase functions deploy ai-handler
```

### 5. 加载种子数据（可选）

```bash
# 加载示例数据
supabase db seed
```

## 环境配置

### 本地开发

1. 复制 `.env.example` 到 `.env`
2. 填入本地 Supabase 配置：
   ```
   VITE_SUPABASE_URL=http://localhost:54321
   VITE_SUPABASE_ANON_KEY=your_local_anon_key
   ```

### 生产环境

1. 在 [Supabase Dashboard](https://app.supabase.com) 创建新项目
2. 获取项目 URL 和 API 密钥
3. 更新 `.env` 文件：
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key
   OPENAI_API_KEY=your_openai_api_key
   ```

## 数据库表结构

### tasks 表
- `id`: UUID 主键
- `user_id`: 用户 ID（关联 auth.users）
- `title`: 任务标题
- `description`: 任务描述（富文本 HTML）
- `status`: 任务状态（todo, in_progress, done）
- `priority`: 优先级（low, medium, high）
- `due_date`: 截止日期
- `is_archived`: 是否归档
- `created_at`: 创建时间
- `updated_at`: 更新时间

### attachments 表
- `id`: UUID 主键
- `task_id`: 关联任务 ID
- `user_id`: 用户 ID
- `file_name`: 文件名
- `file_url`: 文件 URL
- `file_type`: 文件类型
- `file_size`: 文件大小
- `uploaded_at`: 上传时间

### notifications 表
- `id`: UUID 主键
- `task_id`: 关联任务 ID
- `user_id`: 用户 ID
- `type`: 通知类型
- `title`: 通知标题
- `message`: 通知内容
- `scheduled_for`: 计划发送时间
- `is_sent`: 是否已发送
- `created_at`: 创建时间

## Edge Functions

### ai-handler

AI 助手处理函数，支持以下功能：
- `greeting`: 智能问候
- `create_task`: 自然语言创建任务
- `polish_text`: 文本润色
- `generate_report`: 生成工作报告
- `chat`: 通用对话

使用示例：
```javascript
const { data, error } = await supabase.functions.invoke('ai-handler', {
  body: {
    type: 'greeting',
    data: { userName: 'Sandy' }
  }
});
```

## 安全配置

### Row Level Security (RLS)

所有表都启用了 RLS，确保用户只能访问自己的数据：
- 用户只能查看、创建、更新、删除自己的任务
- 用户只能访问自己上传的附件
- 用户只能接收自己的通知

### 存储桶策略

`attachments` 存储桶配置了适当的策略：
- 用户只能上传到自己的文件夹
- 用户只能删除自己的文件
- 支持公开读取（用于显示图片等）

## 常用命令

```bash
# 查看本地服务状态
supabase status

# 停止本地服务
supabase stop

# 重置数据库
supabase db reset

# 生成类型定义
supabase gen types typescript --local > src/types/supabase.ts

# 查看日志
supabase logs
```

## 故障排除

### 常见问题

1. **端口冲突**：如果默认端口被占用，可以在 `config.toml` 中修改端口配置

2. **权限错误**：确保 RLS 策略正确配置，用户已正确认证

3. **函数部署失败**：检查 OpenAI API 密钥是否正确设置

4. **数据库连接失败**：确保 Docker 正在运行，Supabase 服务已启动

### 获取帮助

- [Supabase 官方文档](https://supabase.com/docs)
- [Supabase CLI 参考](https://supabase.com/docs/reference/cli)
- [Edge Functions 指南](https://supabase.com/docs/guides/functions)