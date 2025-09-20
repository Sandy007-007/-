-- 添加开始时间和结束时间字段到任务表
-- 迁移文件：002_add_start_end_dates.sql

-- 为tasks表添加start_date和end_date字段
ALTER TABLE tasks 
ADD COLUMN IF NOT EXISTS start_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS end_date TIMESTAMP WITH TIME ZONE;

-- 为新字段创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_tasks_start_date ON tasks(start_date);
CREATE INDEX IF NOT EXISTS idx_tasks_end_date ON tasks(end_date);

-- 更新活跃任务视图以包含新的时间字段
DROP VIEW IF EXISTS active_tasks;
CREATE VIEW active_tasks AS
SELECT 
    id,
    created_at,
    updated_at,
    title,
    description,
    status,
    priority,
    start_date,
    end_date,
    due_date,
    user_id,
    CASE 
        WHEN due_date IS NULL THEN 'no_due_date'
        WHEN due_date < NOW() THEN 'overdue'
        WHEN due_date < NOW() + INTERVAL '1 day' THEN 'due_soon'
        ELSE 'on_time'
    END as due_status,
    CASE 
        WHEN start_date IS NOT NULL AND end_date IS NOT NULL THEN 
            CASE 
                WHEN NOW() < start_date THEN 'not_started'
                WHEN NOW() BETWEEN start_date AND end_date THEN 'in_timeframe'
                WHEN NOW() > end_date THEN 'past_timeframe'
                ELSE 'unknown'
            END
        ELSE 'no_timeframe'
    END as timeframe_status
FROM tasks 
WHERE is_archived = FALSE;

-- 添加约束确保结束时间不早于开始时间（如果两者都存在）
ALTER TABLE tasks 
ADD CONSTRAINT check_start_end_dates 
CHECK (
    (start_date IS NULL OR end_date IS NULL) OR 
    (end_date > start_date)
);

-- 添加注释说明新字段的用途
COMMENT ON COLUMN tasks.start_date IS '任务计划开始时间';
COMMENT ON COLUMN tasks.end_date IS '任务计划结束时间';