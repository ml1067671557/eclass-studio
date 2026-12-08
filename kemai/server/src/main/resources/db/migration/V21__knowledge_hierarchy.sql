-- V21: knowledge hierarchy
ALTER TABLE knowledge_points ADD COLUMN IF NOT EXISTS era VARCHAR(32) NOT NULL DEFAULT '中国古代史';

UPDATE knowledge_points SET era = '中国古代史', module = '宋元经济' WHERE id = 1;
UPDATE knowledge_points SET era = '通史方法', module = '史学方法' WHERE id = 2;
UPDATE knowledge_points SET era = '中国古代史', module = '隋唐宋元制度' WHERE id = 3;
UPDATE knowledge_points SET era = '中国古代史', module = '秦汉制度' WHERE id = 4;
UPDATE knowledge_points SET era = '中国古代史', module = '秦汉政治' WHERE id = 5;
UPDATE knowledge_points SET era = '中国古代史', module = '隋唐经济' WHERE id = 6;
UPDATE knowledge_points SET era = '中国古代史', module = '宋元社会' WHERE id = 7;
