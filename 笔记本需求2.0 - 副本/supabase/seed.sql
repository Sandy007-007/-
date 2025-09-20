-- Supabase 种子数据文件
-- 用于 Sandy's Notepad 项目的初始化数据

-- 插入示例任务数据
INSERT INTO tasks (id, title, description, status, priority, due_date, is_archived, user_id) VALUES
  (
    gen_random_uuid(),
    '设计新海报',
    '<p>为即将到来的活动设计一张<strong>吸引人的海报</strong>。</p><ul><li>确定主题色彩</li><li>选择合适的字体</li><li>添加必要的信息</li></ul>',
    'todo',
    'high',
    CURRENT_DATE + INTERVAL '3 days',
    false,
    auth.uid()
  ),
  (
    gen_random_uuid(),
    '完成项目文档',
    '<p>整理并完善项目的技术文档，包括：</p><ol><li>API 接口说明</li><li>数据库设计</li><li>部署指南</li></ol>',
    'in_progress',
    'medium',
    CURRENT_DATE + INTERVAL '1 week',
    false,
    auth.uid()
  ),
  (
    gen_random_uuid(),
    '学习 Vue 3 新特性',
    '<p>深入学习 Vue 3 的组合式 API 和新特性。</p><p>重点关注：</p><ul><li>Composition API</li><li>Teleport</li><li>Fragments</li></ul>',
    'done',
    'low',
    CURRENT_DATE - INTERVAL '2 days',
    false,
    auth.uid()
  ),
  (
    gen_random_uuid(),
    '准备团队会议',
    '<p>为下周的团队会议准备议程和材料。</p>',
    'todo',
    'medium',
    CURRENT_DATE + INTERVAL '5 days',
    false,
    auth.uid()
  ),
  (
    gen_random_uuid(),
    '优化网站性能',
    '<p>分析并优化网站的加载速度和用户体验。</p><h3>待优化项目：</h3><ul><li>图片压缩</li><li>代码分割</li><li>缓存策略</li></ul>',
    'in_progress',
    'high',
    CURRENT_DATE + INTERVAL '10 days',
    false,
    auth.uid()
  );

-- 插入示例附件数据（注意：实际文件需要单独上传到 Supabase Storage）
INSERT INTO attachments (id, task_id, file_name, file_url, file_type, file_size, user_id)
SELECT 
  gen_random_uuid(),
  t.id,
  'design-mockup.png',
  'https://example.com/placeholder-image.png',
  'image/png',
  1024000,
  auth.uid()
FROM tasks t 
WHERE t.title = '设计新海报' 
LIMIT 1;

INSERT INTO attachments (id, task_id, file_name, file_url, file_type, file_size, user_id)
SELECT 
  gen_random_uuid(),
  t.id,
  'project-requirements.pdf',
  'https://example.com/placeholder-document.pdf',
  'application/pdf',
  2048000,
  auth.uid()
FROM tasks t 
WHERE t.title = '完成项目文档' 
LIMIT 1;

-- 插入示例通知数据
INSERT INTO notifications (id, task_id, type, title, message, scheduled_for, is_sent, user_id)
SELECT 
  gen_random_uuid(),
  t.id,
  'due_reminder',
  '任务即将到期提醒',
  '您的任务「设计新海报」将在明天到期，请及时完成。',
  t.due_date - INTERVAL '1 day',
  false,
  auth.uid()
FROM tasks t 
WHERE t.title = '设计新海报' 
AND t.due_date > CURRENT_DATE
LIMIT 1;

-- 为当前用户创建一些统计数据（通过视图自动计算）
-- 这里不需要插入数据，因为 task_stats 视图会自动计算