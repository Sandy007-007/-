-- Sandy's Notepad 数据库初始化脚本
-- 创建任务表和附件表

-- 启用UUID扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 创建任务表
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    due_date TIMESTAMP WITH TIME ZONE,
    is_archived BOOLEAN DEFAULT FALSE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE
);

-- 创建附件表
CREATE TABLE IF NOT EXISTS attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建更新时间触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为tasks表添加更新时间触发器
CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_is_archived ON tasks(is_archived);
CREATE INDEX IF NOT EXISTS idx_attachments_task_id ON attachments(task_id);

-- 启用行级安全策略 (RLS)
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;

-- 创建任务表的安全策略
-- 用户只能查看自己的任务
CREATE POLICY "Users can view own tasks" ON tasks
    FOR SELECT USING (auth.uid() = user_id);

-- 用户只能插入自己的任务
CREATE POLICY "Users can insert own tasks" ON tasks
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 用户只能更新自己的任务
CREATE POLICY "Users can update own tasks" ON tasks
    FOR UPDATE USING (auth.uid() = user_id);

-- 用户只能删除自己的任务
CREATE POLICY "Users can delete own tasks" ON tasks
    FOR DELETE USING (auth.uid() = user_id);

-- 创建附件表的安全策略
-- 用户只能查看自己任务的附件
CREATE POLICY "Users can view own task attachments" ON attachments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM tasks 
            WHERE tasks.id = attachments.task_id 
            AND tasks.user_id = auth.uid()
        )
    );

-- 用户只能为自己的任务添加附件
CREATE POLICY "Users can insert attachments for own tasks" ON attachments
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM tasks 
            WHERE tasks.id = attachments.task_id 
            AND tasks.user_id = auth.uid()
        )
    );

-- 用户只能更新自己任务的附件
CREATE POLICY "Users can update own task attachments" ON attachments
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM tasks 
            WHERE tasks.id = attachments.task_id 
            AND tasks.user_id = auth.uid()
        )
    );

-- 用户只能删除自己任务的附件
CREATE POLICY "Users can delete own task attachments" ON attachments
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM tasks 
            WHERE tasks.id = attachments.task_id 
            AND tasks.user_id = auth.uid()
        )
    );

-- 创建存储桶策略（用于文件上传）
-- 注意：这部分需要在Supabase控制台中手动配置Storage策略

-- 插入一些示例数据（可选，用于测试）
-- 注意：这些数据只有在有认证用户时才会插入
/*
INSERT INTO tasks (title, description, status, priority, due_date, user_id) VALUES 
('设计新海报', '为即将到来的活动设计一张吸引人的海报', 'todo', 'high', NOW() + INTERVAL '3 days', auth.uid()),
('整理项目文档', '整理和更新项目相关的所有文档', 'in_progress', 'medium', NOW() + INTERVAL '1 week', auth.uid()),
('学习Vue 3新特性', '深入学习Vue 3的组合式API和新特性', 'todo', 'low', NOW() + INTERVAL '2 weeks', auth.uid());
*/

-- 创建一些有用的视图
-- 活跃任务视图（未归档的任务）
CREATE VIEW active_tasks AS
SELECT 
    id,
    created_at,
    updated_at,
    title,
    description,
    status,
    priority,
    due_date,
    user_id,
    CASE 
        WHEN due_date IS NULL THEN 'no_due_date'
        WHEN due_date < NOW() THEN 'overdue'
        WHEN due_date < NOW() + INTERVAL '1 day' THEN 'due_soon'
        ELSE 'on_time'
    END as due_status
FROM tasks 
WHERE is_archived = FALSE;

-- 任务统计视图
CREATE VIEW task_stats AS
SELECT 
    user_id,
    COUNT(*) as total_tasks,
    COUNT(CASE WHEN status = 'todo' THEN 1 END) as todo_count,
    COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress_count,
    COUNT(CASE WHEN status = 'done' THEN 1 END) as done_count,
    COUNT(CASE WHEN is_archived = TRUE THEN 1 END) as archived_count,
    COUNT(CASE WHEN due_date < NOW() AND status != 'done' THEN 1 END) as overdue_count
FROM tasks 
GROUP BY user_id;

-- 创建一些有用的函数
-- 获取用户的任务统计
CREATE OR REPLACE FUNCTION get_user_task_stats(user_uuid UUID)
RETURNS TABLE(
    total_tasks BIGINT,
    todo_count BIGINT,
    in_progress_count BIGINT,
    done_count BIGINT,
    archived_count BIGINT,
    overdue_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ts.total_tasks,
        ts.todo_count,
        ts.in_progress_count,
        ts.done_count,
        ts.archived_count,
        ts.overdue_count
    FROM task_stats ts
    WHERE ts.user_id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 归档任务函数
CREATE OR REPLACE FUNCTION archive_task(task_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE tasks 
    SET is_archived = TRUE, updated_at = NOW()
    WHERE id = task_uuid AND user_id = auth.uid();
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 批量更新任务状态函数
CREATE OR REPLACE FUNCTION batch_update_task_status(
    task_ids UUID[],
    new_status TEXT
)
RETURNS INTEGER AS $$
DECLARE
    updated_count INTEGER;
BEGIN
    UPDATE tasks 
    SET status = new_status, updated_at = NOW()
    WHERE id = ANY(task_ids) 
    AND user_id = auth.uid()
    AND new_status IN ('todo', 'in_progress', 'done');
    
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RETURN updated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 创建通知表（用于未来的提醒功能）
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('due_reminder', 'overdue', 'task_assigned')),
    title TEXT NOT NULL,
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    scheduled_for TIMESTAMP WITH TIME ZONE
);

-- 为通知表创建索引
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_task_id ON notifications(task_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_scheduled_for ON notifications(scheduled_for);

-- 启用通知表的RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- 创建通知表的安全策略
CREATE POLICY "Users can view own notifications" ON notifications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON notifications
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notifications" ON notifications
    FOR DELETE USING (auth.uid() = user_id);

-- 系统可以插入通知（通过服务端函数）
CREATE POLICY "System can insert notifications" ON notifications
    FOR INSERT WITH CHECK (true);

COMMIT;