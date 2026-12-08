-- V11: finer knowledge points and more demo questions
INSERT INTO knowledge_points (id, name, period, module, description, status) VALUES
  (4, '秦朝制度', '秦', '制度', '皇帝制度、郡县制与统一措施', 'ACTIVE'),
  (5, '汉武帝大一统', '西汉', '政治', '推恩令、盐铁官营与罢黜百家', 'ACTIVE'),
  (6, '隋唐运河', '隋唐', '经济', '大运河与南北经济联系', 'ACTIVE'),
  (7, '宋代城市生活', '宋', '社会', '瓦子、夜市与市民生活', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

INSERT INTO questions (id, question_type, parent_question_id, stem, options, correct_answers, explanation, material, source, difficulty, grade, status) VALUES
  (1007, 'SINGLE_CHOICE', NULL, '秦朝在地方推行郡县制，最直接的作用是（ ）',
   '{"A":"分封诸侯","B":"加强中央对地方的控制","C":"实行科举选官","D":"允许地方世袭"}', '["B"]',
   '郡县主要官员由中央任免，不能世袭，加强了中央集权。', '', '秦朝制度', 2, '七年级', 'PUBLISHED'),
  (1008, 'MULTIPLE_CHOICE', NULL, '汉武帝为加强大一统采取的措施包括（多选）',
   '{"A":"颁布推恩令","B":"实行分封制","C":"盐铁官营","D":"罢黜百家，尊崇儒术"}', '["A","C","D"]',
   '推恩令削弱诸侯王，盐铁官营加强经济控制，尊崇儒术统一思想。', '', '汉武帝大一统', 3, '七年级', 'PUBLISHED'),
  (1009, 'TRUE_FALSE', NULL, '隋朝大运河以洛阳为中心，北抵涿郡，南至余杭。',
   '{"T":"正确","F":"错误"}', '["T"]',
   '大运河以洛阳为中心，连接南北，促进经济交流。', '', '隋唐运河', 2, '七年级', 'PUBLISHED'),
  (1010, 'SINGLE_CHOICE', NULL, '唐代长安城实行坊市制，主要特点是（ ）',
   '{"A":"居住区与商业区分开","B":"夜市通晓不绝","C":"店铺随处开设","D":"坊市没有围墙"}', '["A"]',
   '唐长安坊市分离，商业活动集中在市，受时间和空间限制。', '', '唐代城市', 2, '七年级', 'PUBLISHED'),
  (1011, 'SINGLE_CHOICE', NULL, '宋代城市中「瓦子」的兴盛反映了（ ）',
   '{"A":"农业人口减少","B":"海外贸易停止","C":"市民娱乐和商业活动发展","D":"政府放弃城市管理"}', '["C"]',
   '瓦子是娱乐场所，带动周边商业，反映市民生活与城市经济发展。', '', '宋代城市生活', 2, '七年级', 'PUBLISHED')
ON CONFLICT (id) DO NOTHING;

INSERT INTO question_knowledge_points (question_id, knowledge_point_id) VALUES
  (1007, 4), (1008, 5), (1009, 6), (1010, 7), (1011, 7)
ON CONFLICT DO NOTHING;
