-- V12: timeline source notes
ALTER TABLE timeline_periods ADD COLUMN IF NOT EXISTS sources JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE timeline_periods SET sources = '["《史记·夏本纪》","二里头遗址考古资料"]' WHERE name = '夏';
UPDATE timeline_periods SET sources = '["《史记·殷本纪》","殷墟甲骨文"]' WHERE name = '商';
UPDATE timeline_periods SET sources = '["《史记·周本纪》","《礼记》"]' WHERE name = '西周';
UPDATE timeline_periods SET sources = '["《左传》","《史记·秦本纪》"]' WHERE name = '春秋';
UPDATE timeline_periods SET sources = '["《战国策》","《史记·商君列传》"]' WHERE name = '战国';
UPDATE timeline_periods SET sources = '["《史记·秦始皇本纪》","睡虎地秦简"]' WHERE name = '秦';
UPDATE timeline_periods SET sources = '["《史记·汉武帝本纪》","《汉书》"]' WHERE name = '西汉';
UPDATE timeline_periods SET sources = '["《隋书》","《资治通鉴》"]' WHERE name = '隋';
UPDATE timeline_periods SET sources = '["《旧唐书》","《新唐书》"]' WHERE name = '唐';
UPDATE timeline_periods SET sources = '["《宋史》","《东京梦华录》"]' WHERE name = '北宋';
UPDATE timeline_periods SET sources = '["《宋史》","《梦粱录》"]' WHERE name = '南宋';
UPDATE timeline_periods SET sources = '["《元史》","《马可·波罗行纪》"]' WHERE name = '元';
UPDATE timeline_periods SET sources = '["《明史》","《郑和航海图》"]' WHERE name = '明';
UPDATE timeline_periods SET sources = '["《清史稿》","《清实录》"]' WHERE name = '清';
