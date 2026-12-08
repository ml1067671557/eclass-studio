/* ============================================================
   课脉 v4 — student / parent / admin
   ============================================================ */

var roles = {
  student: {
    key: 'student', label: '学生', name: '林见夏', avatar: '林', avatarClass: 'avatar-coral',
    contextTitle: '我的学习', contextSub: '七年级（1）班', contextAvatar: '林',
    tipTitle: '本周目标', tipText: '再完成 2 次练习，就能点亮「宋代城市」。', tipAction: '查看目标',
    searchLabel: '搜索题目、知识点', defaultRoute: 'student-today',
    nav: [
      { route: 'student-today', label: '今日', icon: 'i-grid' },
      { route: 'student-practice', label: '练习', icon: 'i-book' },
      { route: 'student-review', label: '错题', icon: 'i-flag' },
      { route: 'student-atlas', label: '时空', icon: 'i-target' },
      { route: 'student-report', label: '报告', icon: 'i-chart' }
    ]
  },
  parent: {
    key: 'parent', label: '家长', name: '林妈妈', avatar: '林', avatarClass: 'avatar-teal',
    contextTitle: '林妈妈的家庭', contextSub: '已绑定 2 个孩子', contextAvatar: '家',
    tipTitle: '家长小贴士', tipText: '先看结论，再看细节；每周只需要 1 分钟。', tipAction: '看本周简报',
    searchLabel: '搜索孩子、周报', defaultRoute: 'parent-home',
    nav: [
      { route: 'parent-home', label: '孩子', icon: 'i-users' },
      { route: 'parent-report', label: '周报', icon: 'i-chart' },
      { route: 'parent-tasks', label: '任务', icon: 'i-clipboard' },
      { route: 'parent-profile', label: '我的', icon: 'i-settings' }
    ]
  },
  admin: {
    key: 'admin', label: '管理员', name: '周主任', avatar: '周', avatarClass: 'avatar-lilac',
    contextTitle: '课脉后台', contextSub: '系统管理', contextAvatar: '管',
    tipTitle: '运营提醒', tipText: '12 个新账号待审核，3 个家长绑定申请。', tipAction: '去处理',
    searchLabel: '搜索账号、班级', defaultRoute: 'admin-overview',
    nav: [
      { route: 'admin-overview', label: '概览', icon: 'i-grid' },
      { route: 'admin-users', label: '用户管理', icon: 'i-users' },
      { route: 'admin-classes', label: '班级', icon: 'i-team' },
      { route: 'admin-bank', label: '题库', icon: 'i-layers' }
    ]
  }
};

var pageTitles = {
  'student-today': '今日', 'student-practice': '练习', 'student-review': '错题', 'student-atlas': '时空', 'student-report': '报告',
  'parent-home': '孩子', 'parent-report': '周报', 'parent-tasks': '任务', 'parent-profile': '我的',
  'admin-overview': '概览', 'admin-users': '用户管理', 'admin-classes': '班级', 'admin-bank': '题库'
};

var questions = [
  { id: 'q1', coordinate: '1085 · 汴京 · 城市与商业', topic: '城市与商业', stem: '据《东京梦华录》，汴京虹桥「其桥无柱，皆以巨木虚架，饰以丹雘，宛如飞虹」。这则材料最能说明北宋（ ）', quote: '其桥无柱，皆以巨木虚架，饰以丹雘，宛如飞虹。', source: '《东京梦华录》卷二 · 河道', hint: '先看材料的主语：它说的是「桥」，还是「市」？', options: { A: '城市商业突破了时空限制', B: '桥梁建造技术达到较高水平', C: '市民阶层开始形成', D: '漕运已经完全取代海运' }, answer: 'B', explanation: '「无柱」「巨木虚架」「丹雘」都在描述桥梁的结构与工艺，最直接的结论是桥梁建造技术。商业突破时空限制是下一段材料的结论，不能从这句话直接推出。', wrong: '你选的选项把「桥」读成了「市」。材料的主语是桥，先别急着推到商业制度。', causes: ['材料误读', '结论拔高'] },
  { id: 'q2', coordinate: '1085 · 汴京 · 城市与商业', topic: '城市与商业', stem: '「夜市直至三更尽，才五更又复开张……如要闹去处，通晓不绝。」这段记载说明北宋汴京（ ）', quote: '夜市直至三更尽，才五更又复开张。如要闹去处，通晓不绝。', source: '《东京梦华录》卷三 · 马行街铺席', hint: '把材料里的时间词圈出来：三更、五更、通晓。', options: { A: '坊市之间的界限被打破', B: '商业活动突破了时间限制', C: '海外贸易超过了陆路贸易', D: '纸币开始在全国广泛流通' }, answer: 'B', explanation: '「夜市」「三更」「五更」「通晓」反复指向营业时间，说明商业活动突破了时间限制。坊市界限是空间问题，海外贸易和纸币则是另外两条证据链。', wrong: '材料里反复出现的是「三更、五更、通晓」，关键词是时间，不是空间。', causes: ['概念混淆', '材料误读'] },
  { id: 'q3', coordinate: '1085 · 汴京 · 城市与商业', topic: '城市与商业', stem: '「瓦中多有货药、卖卦、喝故衣……终日居此，不觉抵暮。」这里的「瓦」最可能是（ ）', quote: '瓦中多有货药、卖卦、喝故衣、探搏、饮食、剃剪、纸画、令曲之类。终日居此，不觉抵暮。', source: '《东京梦华录》卷二 · 东角楼街巷', hint: '「货药、卖卦、饮食、剃剪、令曲」这些词，指向生产还是消费？', options: { A: '城市中的娱乐与消费场所', B: '官府控制的手工业作坊', C: '城墙上的军事防御设施', D: '漕运系统的仓储码头' }, answer: 'A', explanation: '瓦子（瓦舍）是宋代城市中的娱乐场所，常与勾栏并称。材料里出现的是买卖、饮食、理发、曲艺等消费与娱乐活动，不是生产、军事或漕运。', wrong: '「货药、卖卦、饮食、剃剪、令曲」是消费与娱乐，不是生产或军事。', causes: ['概念混淆'] },
  { id: 'q4', coordinate: '1085 · 汴京 · 城市与商业', topic: '城市与商业', stem: '唐代长安实行坊市制，宋代汴京「店铺随处开设，夜市通晓不绝」。这一变化反映（ ）', quote: '坊市之名，至宋尽废。店铺随处开设，夜市通晓不绝。', source: '《东京梦华录》与宋代城市笔记 · 综合', hint: '「随处」是空间，「通晓」是时间；把两个词分开看。', options: { A: '商业活动突破了空间与时间限制', B: '政府完全放弃了对商业的管理', C: '自然经济开始解体', D: '城市人口已经超过农村' }, answer: 'A', explanation: '「随处开设」对应空间，「通晓不绝」对应时间，两者共同说明商业活动突破时空限制。政府并未完全放弃管理，自然经济解体是近代现象。', wrong: '「随处」是空间，「通晓」是时间；B、C、D 都是过度或错误结论。', causes: ['概念混淆', '结论拔高'] },
  { id: 'q5', coordinate: '1087 · 泉州 · 城市与商业', topic: '城市与商业', stem: '宋朝在泉州、广州等港口设市舶司。它的主要职责是（ ）', quote: '市舶司掌番货、海舶、征榷、贸易之事。', source: '《宋史·职官志》 · 市舶司', hint: '「舶」这个字，指的是什么船？', options: { A: '管理海外贸易、征收关税', B: '组织漕粮北运', C: '管理边疆民族事务', D: '负责城市消防' }, answer: 'A', explanation: '市舶司的「舶」就是海船，它管理海上贸易、征收关税、检查货物。漕运走内河，边疆和消防则不在它的职责内。', wrong: '市舶司的「舶」就是海船；它管的是海上贸易，不是内河漕运。', causes: ['概念混淆'] }
];

var reviewItems = [
  { id: 'r1', qIndex: 0, topic: '城市与商业', stem: '据《东京梦华录》，汴京虹桥「其桥无柱，皆以巨木虚架」。这最能说明北宋（ ）', selected: 'A', answer: 'B', count: 2, last: '昨天', cause: '材料误读', status: 'todo' },
  { id: 'r2', qIndex: 2, topic: '城市与商业', stem: '「瓦中多有货药、卖卦、饮食、剃剪、令曲之类。」这里的「瓦」最可能是（ ）', selected: 'C', answer: 'A', count: 1, last: '3 天前', cause: '概念混淆', status: 'todo' },
  { id: 'r3', qIndex: 3, topic: '城市与商业', stem: '唐代长安实行坊市制，宋代汴京「店铺随处开设，夜市通晓不绝」。这一变化反映（ ）', selected: 'C', answer: 'A', count: 2, last: '5 天前', cause: '结论拔高', status: 'todo' },
  { id: 'r4', qIndex: 4, topic: '城市与商业', stem: '宋朝在泉州、广州等港口设市舶司。它的主要职责是（ ）', selected: 'B', answer: 'A', count: 1, last: '上周', cause: '概念混淆', status: 'todo' },
  { id: 'r5', qIndex: 1, topic: '城市与商业', stem: '「夜市直至三更尽，才五更又复开张。」这段记载说明（ ）', selected: 'B', answer: 'B', count: 0, last: '上周', cause: '已掌握', status: 'mastered' }
];

var periods = [
  { id: 'preqin', name: '先秦', years: '前 221 以前', summary: '从部落到国家，从青铜到铁器，中国早期文明与思想的源头。', events: [['前 1046', '西周分封，礼乐秩序建立'], ['前 770', '平王东迁，春秋开始'], ['前 475', '战国七雄，百家争鸣']], nodes: ['镐京', '洛邑', '临淄'] },
  { id: 'qinhan', name: '秦汉', years: '前 221–220', summary: '大一统国家的建立与巩固，郡县、驰道、丝绸之路把不同区域连成一张网。', events: [['前 221', '秦统一六国，推行郡县制'], ['前 138', '张骞出使西域'], ['前 202', '西汉建立，休养生息']], nodes: ['咸阳', '长安', '敦煌'] },
  { id: 'weijin', name: '魏晋', years: '220–589', summary: '政权分立与民族交融，北方人口南迁，江南得到开发。', events: [['220', '三国鼎立'], ['383', '淝水之战'], ['494', '北魏孝文帝改革']], nodes: ['洛阳', '建康', '平城'] },
  { id: 'suitang', name: '隋唐', years: '581–907', summary: '开放、流动、自信。大运河把南北连起来，长安成为世界性都市。', events: [['581', '隋朝统一'], ['618', '唐朝建立'], ['629', '玄奘西行']], nodes: ['长安', '扬州', '广州'] },
  { id: 'song', name: '宋', years: '960–1279', summary: '城市、商业与市民生活一起生长，坊市界限被打破，夜市、瓦子、纸币和海外贸易进入日常。', events: [['960', '北宋建立，定都开封'], ['1023', '交子在四川出现'], ['1127', '靖康之变，南宋建立']], nodes: ['开封', '杭州', '泉州', '广州'] },
  { id: 'ming', name: '明', years: '1368–1644', summary: '国家治理与对外关系并重，郑和下西洋、长城与海禁构成不同的开放与防御选择。', events: [['1368', '明朝建立'], ['1405', '郑和首次下西洋'], ['1644', '明朝灭亡']], nodes: ['北京', '南京', '泉州'] }
];

var atlasNodes = {
  '镐京': { x: '32%', y: '34%', meta: '西周 · 都城', title: '镐京 · 分封的起点', quote: '封邦建国，以藩屏周。', source: '《左传》', qIndex: 0 },
  '洛邑': { x: '41%', y: '43%', meta: '东周 · 王城', title: '洛邑 · 礼乐与诸侯', quote: '平王东迁，王室衰微。', source: '《史记·周本纪》', qIndex: 0 },
  '临淄': { x: '54%', y: '31%', meta: '战国 · 齐国', title: '临淄 · 稷下学宫', quote: '稷下学士，不治而议论。', source: '《史记》', qIndex: 0 },
  '咸阳': { x: '36%', y: '38%', meta: '秦 · 都城', title: '咸阳 · 郡县与驰道', quote: '分天下以为三十六郡。', source: '《史记·秦始皇本纪》', qIndex: 3 },
  '长安': { x: '37%', y: '42%', meta: '汉唐 · 都城', title: '长安 · 丝绸之路的起点', quote: '张骞凿空，西域始通。', source: '《史记·大宛列传》', qIndex: 3 },
  '敦煌': { x: '22%', y: '34%', meta: '汉唐 · 边塞', title: '敦煌 · 商路与石窟', quote: '华戎所交，一都会也。', source: '《后汉书》', qIndex: 3 },
  '建康': { x: '57%', y: '46%', meta: '六朝 · 都城', title: '建康 · 江南开发', quote: '江南之为国盛矣。', source: '《宋书》', qIndex: 0 },
  '平城': { x: '47%', y: '27%', meta: '北魏 · 都城', title: '平城 · 民族交融', quote: '迁都洛阳，改姓易服。', source: '《魏书》', qIndex: 0 },
  '洛阳': { x: '45%', y: '36%', meta: '汉唐 · 东都', title: '洛阳 · 运河与仓储', quote: '天下之枢，贡赋所集。', source: '《隋书》', qIndex: 2 },
  '扬州': { x: '56%', y: '47%', meta: '唐 · 运河城市', title: '扬州 · 运河与商业', quote: '扬一益二，富甲天下。', source: '《资治通鉴》', qIndex: 2 },
  '广州': { x: '54%', y: '76%', meta: '唐宋 · 港口', title: '广州 · 市舶与蕃坊', quote: '广州通海夷道。', source: '《新唐书》', qIndex: 4 },
  '开封': { x: '47%', y: '37%', meta: '北宋 · 东京', title: '开封 · 州桥与夜市', quote: '夜市直至三更尽，才五更又复开张。', source: '《东京梦华录》', qIndex: 1 },
  '杭州': { x: '60%', y: '50%', meta: '南宋 · 临安', title: '杭州 · 临安城', quote: '西湖歌舞几时休。', source: '林升《题临安邸》', qIndex: 2 },
  '泉州': { x: '63%', y: '61%', meta: '宋元 · 港口', title: '泉州 · 市舶司', quote: '涨海声中万国商。', source: '李邴《咏清源》', qIndex: 4 },
  '北京': { x: '52%', y: '23%', meta: '明 · 都城', title: '北京 · 长城与宫城', quote: '天子守国门。', source: '明史笔记', qIndex: 3 },
  '南京': { x: '56%', y: '43%', meta: '明 · 留都', title: '南京 · 郑和起锚', quote: '宝船六十二艘，将士二万七千余人。', source: '《明史·郑和传》', qIndex: 3 }
};

var parentTasks = [
  { id: 'p1', child: '林见夏', title: '宋代城市与商业 · 分层练习', note: '老师布置 · 今天 18:00 截止', status: '进行中', progress: 60, action: '查看' },
  { id: 'p2', child: '林见夏', title: '坊市制 · 针对性复习', note: '你安排 · 周五 20:00 截止', status: '未开始', progress: 0, action: '提醒' },
  { id: 'p3', child: '林见秋', title: '原始农耕生活 · 基础练习', note: '你安排 · 周日 18:00 截止', status: '进行中', progress: 30, action: '提醒' }
];

var parentChildren = [
  { id: 's1', name: '林见夏', className: '七年级（1）班', topic: '城市与商业', avatar: '林', color: 'coral', mastery: 75, attempts: 12, wrong: 4, streak: 6, goal: 3, target: 5, headline: '这周，他有一个真实的进步。', copy: '「城市与商业」从 40% 到 75%。他不是记住了更多名词，而是开始能从《东京梦华录》的句子里找证据。下一步要补的是“制度变化的原因”，不是再刷更多题。', body2: '「坊市制」只有 41%。他能说出“店铺随处开设”，但还不太能解释“为什么会被打破”。下一步要练的是原因和表现的区分，不是继续刷题量。', actions: ['让他讲讲：为什么宋代夜市能开起来？', '一起看 2 分钟时间轴，比较唐长安和宋汴京。', '周五前提醒他复习 4 道错题，不用代答。'], tip: '别问“今天做了多少题”，问他“为什么宋代的夜市能开起来”。一个具体问题，比十次催促有用。' },
  { id: 's2', name: '林见秋', className: '五年级（2）班', topic: '原始农耕', avatar: '林', color: 'teal', mastery: 68, attempts: 9, wrong: 2, streak: 4, goal: 2, target: 4, headline: '这周，她开始主动读史料。', copy: '她能用自己的话讲清“半坡居民种粟”，但在“为什么定居”上还会把原因和表现混在一起。下一步用 3 道变式把因果说清楚。', body2: '「原始农耕」的细节记得不错，但“定居”和“农业”的因果关系还会说反。下一步少刷题，先把一条时间线讲顺。', actions: ['让她讲讲：半坡居民为什么选择定居？', '一起看 2 分钟时间轴：旧石器 → 新石器。', '周日之前提醒她完成 3 道变式。'], tip: '别急着纠正“定居”和“农业”的顺序，先让她把一条时间线讲顺。' }
];

var adminUsers = [
  { id: 'u1', name: '林见夏', role: 'student', username: 'linjianxia', className: '七年级（1）班', last: '今天 08:42', status: '正常', initial: '林', color: 'coral' },
  { id: 'u2', name: '陈一诺', role: 'student', username: 'chenyinuo', className: '七年级（1）班', last: '今天 08:30', status: '正常', initial: '陈', color: 'teal' },
  { id: 'u3', name: '周子墨', role: 'student', username: 'zhouzimo', className: '七年级（1）班', last: '昨天 21:10', status: '正常', initial: '周', color: 'yellow' },
  { id: 'u4', name: '许星然', role: 'student', username: 'xuxingran', className: '七年级（1）班', last: '3 天前', status: '待激活', initial: '许', color: 'lilac' },
  { id: 'u5', name: '林见秋', role: 'student', username: 'linjianqiu', className: '五年级（2）班', last: '今天 09:02', status: '正常', initial: '林', color: 'teal' },
  { id: 'u6', name: '王泽明', role: 'student', username: '13866687875', className: '八年级（2）班', last: '今天 07:58', status: '正常', initial: '王', color: 'rose' },
  { id: 'u7', name: '唐可欣', role: 'student', username: 'tangkeyin', className: '八年级（2）班', last: '4 天前', status: '已归档', initial: '唐', color: 'green' },
  { id: 'p1', name: '林妈妈', role: 'parent', username: '138****6721', last: '今天 09:10', status: '正常', initial: '林', color: 'teal' },
  { id: 'p2', name: '林爸爸', role: 'parent', username: '139****2210', last: '昨天 21:30', status: '正常', initial: '林', color: 'yellow' },
  { id: 'p3', name: '陈爸爸', role: 'parent', username: '139****8820', last: '昨天 20:30', status: '正常', initial: '陈', color: 'yellow' },
  { id: 'p4', name: '陈妈妈', role: 'parent', username: '137****3018', last: '今天 07:40', status: '正常', initial: '陈', color: 'rose' },
  { id: 'p5', name: '王妈妈', role: 'parent', username: '137****9012', last: '2 天前', status: '正常', initial: '王', color: 'lilac' },
  { id: 'p6', name: '周爸爸', role: 'parent', username: '136****4431', last: '从未登录', status: '待激活', initial: '周', color: 'rose' }
];

var bindings = [
  { id: 'b1', parent: '林妈妈', student: '林见夏', relation: '母亲', date: '2026/11/20' },
  { id: 'b2', parent: '林爸爸', student: '林见夏', relation: '父亲', date: '2026/11/20' },
  { id: 'b3', parent: '林妈妈', student: '林见秋', relation: '母亲', date: '2026/11/21' },
  { id: 'b4', parent: '陈爸爸', student: '陈一诺', relation: '父亲', date: '2026/11/22' },
  { id: 'b5', parent: '陈妈妈', student: '陈一诺', relation: '母亲', date: '2026/11/22' },
  { id: 'b6', parent: '王妈妈', student: '王泽明', relation: '母亲', date: '2026/11/23' }
];

var adminClasses = [
  { name: '七年级（1）班', grade: '七年级', students: 42, avg: 72, active: 39 },
  { name: '八年级（2）班', grade: '八年级', students: 38, avg: 68, active: 34 },
  { name: '九年级冲刺班', grade: '九年级', students: 36, avg: 81, active: 35 }
];

var currentRole = 'student';
var currentRoute = 'student-today';
var currentParentChildId = 's1';
var studyState = { completed: 2, correct: 2, route: 0 };
var reviewFilter = 'todo';
var practice = { active: false, queue: null, index: 0, selected: null, submitted: false, correct: 0, seconds: 0, timer: null, done: false, cause: null, mode: 'practice' };
var lastFocus = null;

function $(sel, root) { return (root || document).querySelector(sel); }
function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function parentsForStudent(name) { return bindings.filter(function (b) { return b.student === name; }).map(function (b) { return b.parent; }); }
function childrenForParent(name) { return bindings.filter(function (b) { return b.parent === name; }).map(function (b) { return b.student; }); }
function currentParentChild() { return parentChildren.filter(function (c) { return c.id === currentParentChildId; })[0] || parentChildren[0]; }

function toast(message) {
  var el = $('#toast'); if (!el) return;
  el.textContent = message; el.classList.add('is-visible');
  clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('is-visible'); }, 2800);
}

function routeName() {
  var h = (location.hash || '#student-today').replace(/^#/, '');
  return pageTitles[h] ? h : roles[currentRole].defaultRoute;
}
function navigate(route) {
  if (location.hash === '#' + route) showRoute(route);
  else location.hash = route;
}
function showRoute(route) {
  currentRoute = route;
  var inferred = roleForRoute(route);
  if (inferred !== currentRole) { currentRole = inferred; renderShell(); }
  $$('.screen').forEach(function (s) { s.classList.toggle('is-visible', s.getAttribute('data-screen') === route); });
  $$('[data-route]').forEach(function (b) {
    var active = b.getAttribute('data-route') === route;
    b.classList.toggle('is-active', active);
    if (active) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  var title = $('#pageTitle'); if (title) title.textContent = pageTitles[route] || '';
  if (route !== 'student-practice') stopTimer();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (route === 'student-today') renderStudentToday();
  if (route === 'student-practice') {
    if (!practice.active) startPractice(null, 'practice');
    else if (practice.done) { $('#practiceQuestionWrap').hidden = true; $('#practiceSummary').hidden = false; }
    else { renderQuestion(); startTimer(); }
  }
  if (route === 'student-review') renderReview();
  if (route === 'student-atlas') renderAtlas();
  if (route === 'parent-home' || route === 'parent-tasks') renderParentTasks();
  if (route === 'admin-overview') renderAdminOverview();
  if (route === 'admin-users') renderAdminUsers();
  if (route === 'admin-classes') renderAdminClasses();
}

function renderNav() {
  var r = roles[currentRole];
  var html = r.nav.map(function (item) {
    return '<button class="nav-item" type="button" data-route="' + item.route + '"><svg class="icon"><use href="#' + item.icon + '"/></svg><span>' + item.label + '</span></button>';
  }).join('');
  $('#sideNav').innerHTML = html;
  $('#mobileNav').innerHTML = r.nav.map(function (item) {
    return '<button type="button" data-route="' + item.route + '"><svg class="icon"><use href="#' + item.icon + '"/></svg><span>' + item.label + '</span></button>';
  }).join('');
}

function renderShell() {
  var r = roles[currentRole];
  $('#contextCard').querySelector('.org-avatar').textContent = r.contextAvatar;
  $('#contextTitle').textContent = r.contextTitle;
  $('#contextSub').textContent = r.contextSub;
  $('#tipTitle').textContent = r.tipTitle;
  $('#tipText').textContent = r.tipText;
  $('#tipAction').textContent = r.tipAction;
  $('#sideAvatar').textContent = r.avatar;
  $('#sideAvatar').className = 'avatar ' + r.avatarClass;
  $('#sideName').textContent = r.name;
  $('#sideRole').textContent = r.label + (currentRole === 'student' ? ' · 七年级' : currentRole === 'parent' ? ' · 已绑定' : ' · 系统管理');
  $('#roleAvatar').textContent = r.avatar;
  $('#roleAvatar').className = 'avatar ' + r.avatarClass;
  $('#roleLabel').textContent = r.label;
  $('#roleName').textContent = r.name;
  $('#searchLabel').textContent = r.searchLabel;
  $('#brandLink').setAttribute('href', '#' + r.defaultRoute);
  renderNav();
  $$('#roleMenu [data-role]').forEach(function (b) { b.classList.toggle('is-current', b.getAttribute('data-role') === currentRole); });
}

function switchRole(role) {
  if (!roles[role]) return;
  currentRole = role;
  renderShell();
  closeRoleMenu();
  navigate(roles[role].defaultRoute);
  toast('已切换到' + roles[role].label + '视角');
}

function openRoleMenu() {
  $('#roleMenu').hidden = false;
  $('#roleSwitch').setAttribute('aria-expanded', 'true');
}
function closeRoleMenu() {
  $('#roleMenu').hidden = true;
  $('#roleSwitch').setAttribute('aria-expanded', 'false');
}

function openDrawer(html, title) {
  lastFocus = document.activeElement;
  $('#drawer').innerHTML = '<div class="drawer-head"><div><h2 id="drawerTitle">' + esc(title) + '</h2></div><button class="drawer-close" type="button" data-action="close-drawer" aria-label="关闭"><svg class="icon"><use href="#i-close"/></svg></button></div>' + html;
  $('#overlay').hidden = false; document.body.classList.add('is-locked');
  var close = $('.drawer-close'); if (close) close.focus();
}
function closeDrawer() {
  $('#overlay').hidden = true; document.body.classList.remove('is-locked');
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
function openModal(html) {
  lastFocus = document.activeElement;
  $('#modal').innerHTML = html;
  $('#modalOverlay').hidden = false; document.body.classList.add('is-locked');
  var focus = $('#modal .modal-focus'); if (focus) focus.focus();
}
function closeModal() {
  $('#modalOverlay').hidden = true; document.body.classList.remove('is-locked');
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

/* ============================================================
   STUDENT TODAY
   ============================================================ */

function updateTodayProgress() {
  var done = Math.min(studyState.completed, 5);
  var meta = $('#todayTaskMeta');
  if (meta) meta.textContent = '5 道题 · 3 个史料 · ' + (done >= 5 ? '已完成' : '进行中 ' + done + '/5');
  var bar = $('#todayTaskBar');
  if (bar) bar.style.width = (done / 5 * 100) + '%';
  var route = $('#todayRouteCount');
  if (route) route.textContent = (studyState.route || (done >= 5 ? 1 : 0)) + ' / 3';
  var firstStep = $('.route-step');
  if (firstStep) { firstStep.classList.toggle('is-done', done >= 5); firstStep.classList.toggle('is-current', done < 5); }
  var tag = $('#continueTag');
  var heading = $('#continueHeading');
  var continueMeta = $('#continueMeta');
  var taskAction = $('#todayTaskAction');
  if (heading) heading.textContent = done >= 5 ? '今日路线' : '继续上次';
  if (continueMeta) continueMeta.textContent = done >= 5 ? '今天 · 5 / 5 题' : '3 天前 · 第 2 / 5 题';
  if (taskAction) taskAction.textContent = done >= 5 ? '再练' : '继续';
  var title = $('#continueTitle');
  var copy = $('#continueCopy');
  var bar = $('#continueBar');
  var btn = $('#continueButton');
  if (tag) tag.textContent = done >= 5 ? '已完成' : '未完成';
  if (title) title.textContent = done >= 5 ? '这条路线已经走完。' : '你停在「坊市制」的第二道题。';
  if (copy) copy.textContent = done >= 5 ? '去报告看看你点亮了哪几个坐标，也可以再走一组。' : '上次读到一半的史料还在。先读完，再决定要不要重来。';
  if (bar) bar.style.width = (done / 5 * 100) + '%';
  if (btn) {
    btn.innerHTML = (done >= 5 ? '看报告' : '继续做题') + '<svg class="icon"><use href="#i-arrow"/></svg>';
    if (done >= 5) { btn.setAttribute('data-route', 'student-report'); btn.removeAttribute('data-action'); }
    else { btn.removeAttribute('data-route'); btn.setAttribute('data-action', 'start-practice'); }
  }
  $$('.js-start-label').forEach(function (label) { label.textContent = done >= 5 ? '再练一组' : '继续今日练习'; });
}

function renderStudentToday() {
  var el = $('#todayWrongList');
  if (el) el.innerHTML = reviewItems.filter(function (i) { return i.status === 'todo'; }).slice(0, 3).map(function (item) {
    return '<div class="wrong-mini-row"><span class="wrong-mini-icon"><svg class="icon"><use href="#i-flag"/></svg></span><span class="wrong-mini-main"><strong>' + esc(item.stem) + '</strong><small>' + esc(item.cause) + ' · 错 ' + item.count + ' 次</small></span><span class="wrong-mini-tag">待复习</span><button class="mini-action" type="button" data-action="retry-review" data-id="' + item.id + '">重练</button></div>';
  }).join('');
  updateTodayProgress();
}

/* ============================================================
   PRACTICE
   ============================================================ */

function practiceTotal() { return practice.queue ? practice.queue.length : questions.length; }
function currentQuestion() { return questions[practice.queue ? practice.queue[practice.index] : practice.index]; }

function startPractice(queue, mode, opts) {
  stopTimer();
  opts = opts || {};
  practice.active = true;
  practice.queue = queue && queue.length ? queue.slice() : null;
  practice.mode = mode || 'practice';
  practice.index = opts.startIndex || 0;
  practice.selected = null;
  practice.submitted = false;
  practice.correct = opts.seedCorrect || 0;
  practice.seconds = 0;
  practice.done = false;
  practice.cause = null;
  $('#practiceSummary').hidden = true;
  $('#practiceQuestionWrap').hidden = false;
  renderQuestion();
  startTimer();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function startTimer() {
  stopTimer();
  if (practice.done) { renderTimer(); return; }
  practice.timer = setInterval(function () { practice.seconds += 1; renderTimer(); }, 1000);
  renderTimer();
}
function stopTimer() { if (practice.timer) { clearInterval(practice.timer); practice.timer = null; } }
function renderTimer() {
  var el = $('#practiceTimer'); if (el) el.textContent = formatTime(practice.seconds);
}
function formatTime(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

function evidenceMap(q) {
  return '<svg viewBox="0 0 360 180" role="img" aria-label="汴京城局部示意图"><rect width="360" height="180" fill="#edf6f2"/><path d="M-20 140C55 122 95 98 145 106S230 142 280 114 330 60 390 54" fill="none" stroke="#8cc4b6" stroke-width="22" stroke-linecap="round"/><path d="M30 20 330 12 348 150 270 170 54 162 18 100Z" fill="rgba(255,255,255,.5)" stroke="#b7d9ce" stroke-width="1.5"/><g stroke="#cfe5dc" stroke-width="1"><path d="M70 22 86 160M140 16 150 166M220 12 230 168"/><path d="M28 54 342 44M22 102 344 92"/></g><circle cx="180" cy="102" r="14" fill="none" stroke="#f26b4d" stroke-width="1.5"/><circle cx="180" cy="102" r="5" fill="#f26b4d"/><text x="195" y="106" fill="#8f3d29" font-size="9" font-family="Microsoft YaHei, sans-serif">' + esc(q.topic) + '</text></svg>';
}

function renderQuestion() {
  var q = currentQuestion();
  var total = practiceTotal();
  var panel = $('#practiceCard');
  var hint = $('#hintCard');
  if (!q || !panel) return;
  var answered = practice.submitted;
  var optionHtml = Object.keys(q.options).map(function (key) {
    var cls = 'option-btn';
    if (practice.selected === key) cls += ' is-selected';
    if (answered && key === q.answer) cls += ' is-correct';
    if (answered && practice.selected === key && key !== q.answer) cls += ' is-wrong';
    return '<button class="' + cls + '" type="button" data-option="' + key + '"' + (answered ? ' disabled' : '') + '><span class="option-letter">' + key + '</span><span>' + esc(q.options[key]) + '</span></button>';
  }).join('');

  var feedback = '';
  if (answered) {
    var correct = practice.selected === q.answer;
    feedback = '<div class="feedback-banner ' + (correct ? 'correct' : 'wrong') + '"><svg class="icon"><use href="#' + (correct ? 'i-check' : 'i-spark') + '"/></svg><div><strong>' + (correct ? '答对了。你抓住了材料里的关键词。' : '再看一眼材料：') + '</strong><p>' + (correct ? '这句话支持的是「' + esc(q.options[q.answer]) + '」。' : esc(q.wrong)) + '</p></div></div>' +
      '<div class="explanation"><h3><svg class="icon"><use href="#i-book"/></svg>解析与证据</h3><p>' + esc(q.explanation) + '</p><div class="cause-chips">' + q.causes.map(function (c) { return '<button class="cause-chip' + (practice.cause === c ? ' is-active' : '') + '" type="button" data-cause="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div><div class="practice-controls" style="border-top:0;padding-top:0"><span style="font-size:8px;color:var(--muted)">' + (practice.cause ? '已记录错因：' + esc(practice.cause) : '选一个错因，系统会安排同类题') + '</span><button class="btn btn-primary submit-btn" type="button" data-action="next-question">下一题<svg class="icon"><use href="#i-arrow"/></svg></button></div></div>';
  }
  var controls = '';
  if (!answered) {
    controls = '<div class="practice-controls' + (practice.selected ? ' is-ready' : '') + '"><div class="confidence"><span>这题你有把握吗？</span><button class="seg-btn" type="button" data-confidence="sure">确定</button><button class="seg-btn" type="button" data-confidence="unsure">不确定</button></div><button class="btn btn-primary submit-btn" type="button" data-action="submit-answer"' + (practice.selected ? '' : ' disabled') + '>提交答案<svg class="icon"><use href="#i-arrow"/></svg></button></div>';
  }
  panel.innerHTML = '<div class="q-meta"><span class="q-coordinate"><i></i>' + esc(q.coordinate) + '</span><span class="q-topic">' + esc(q.topic) + '</span><span>单项选择</span></div><h2 class="q-stem">' + esc(q.stem) + '</h2><div class="source-block"><blockquote>' + esc(q.quote) + '</blockquote><cite>' + esc(q.source) + ' · 演示史料</cite></div><div class="option-list" role="radiogroup" aria-label="选项">' + optionHtml + '</div>' + feedback + controls;
  hint.innerHTML = '<div class="hint-head"><span>本组提示</span><span>' + (practice.index + 1) + ' / ' + total + '</span></div><div class="hint-quote">「' + esc(q.quote) + '」<cite>' + esc(q.source) + '</cite></div><div class="hint-map">' + evidenceMap(q) + '</div><div class="hint-tip"><strong>读图提示：</strong>' + esc(q.hint) + '</div>';
  $('#practiceCount').textContent = '第 ' + (practice.index + 1) + ' / ' + total + ' 题';
  $('#practiceFill').style.width = (((practice.index + 1) / total) * 100) + '%';
}

function selectOption(key) { if (!practice.submitted) { practice.selected = key; renderQuestion(); } }
function submitAnswer() {
  if (!practice.selected || practice.submitted) return;
  var q = currentQuestion();
  practice.submitted = true;
  if (practice.selected === q.answer) practice.correct += 1;
  renderQuestion();
  toast(practice.selected === q.answer ? '落点已记录：' + q.coordinate : '再看一眼材料：' + q.wrong);
}
function nextQuestion() {
  if (practice.index < practiceTotal() - 1) {
    practice.index += 1; practice.selected = null; practice.submitted = false; practice.cause = null;
    renderQuestion(); window.scrollTo({ top: 0, behavior: 'smooth' });
  } else renderPracticeSummary();
}

function renderPracticeSummary() {
  practice.done = true; stopTimer();
  if (practice.mode === 'practice' && !practice.queue) {
    studyState.completed = 5;
    studyState.correct = practice.correct;
    studyState.route = Math.max(1, studyState.route);
    updateTodayProgress();
  }
  $('#practiceQuestionWrap').hidden = true;
  var total = practiceTotal();
  var pct = Math.round(practice.correct / total * 100);
  var isReview = practice.mode === 'review';
  var isQuiz = practice.mode === 'quiz';
  var summary = $('#practiceSummary');
  summary.innerHTML = '<div class="summary-top"><div><span class="date-line">' + (isReview ? '错题复习完成 · 城市与商业' : isQuiz ? '随堂测完成 · 宋代城市与商业' : '今日路线完成 · 北宋汴京') + '</span><h2>' + (practice.correct >= Math.ceil(total * .75) ? (isReview ? '这组错题，已经钉牢了。' : isQuiz ? '这组随堂测，完成了。' : '你把这条路线走通了。') : '这条路，值得再走一遍。') + '</h2><p>' + total + ' 道题 · 用时 ' + formatTime(practice.seconds) + ' · 正确率 ' + pct + '%</p></div><div class="summary-score"><strong>' + practice.correct + '<span style="font-size:22px;color:var(--muted)">/' + total + '</span></strong><span>本组正确</span></div></div>' +
    '<div class="summary-grid"><div><h3>你现在能说清楚</h3><ul class="summary-list"><li><span>城市商业与时空限制</span><strong>' + (practice.correct >= 2 ? '已点亮' : '再看一次') + '</strong></li><li><span>史料证据与结论的边界</span><strong>' + (practice.correct >= Math.ceil(total * .75) ? '已点亮' : '待巩固') + '</strong></li><li><span>宋代城市生活</span><strong>' + (practice.correct >= Math.ceil(total * .5) ? '已点亮' : '待巩固') + '</strong></li></ul></div><div><h3>下一步，不用刷更多</h3><ul class="summary-list"><li><span>重练 3 道「坊市制」变式</span><strong>6 分钟</strong></li><li><span>看时间轴：唐长安 vs 宋汴京</span><strong>2 分钟</strong></li><li><span>周五前复习 4 道错题</span><strong>8 分钟</strong></li></ul></div></div>' +
    '<div class="summary-actions"><button class="btn btn-primary" type="button" data-route="student-report">看本周诊断<svg class="icon"><use href="#i-arrow"/></svg></button><button class="btn btn-soft" type="button" data-route="student-review">去错题本</button><button class="btn btn-soft" type="button" data-route="student-today">回到今日</button><button class="btn btn-soft" type="button" data-action="start-practice">再走一遍</button><span class="summary-stamp">坐标<br>点亮</span></div>';
  summary.hidden = false;
  toast((isReview ? '复习完成：' : isQuiz ? '随堂测完成：' : '路线完成：') + practice.correct + ' / ' + total);
}

/* ============================================================
   REVIEW
   ============================================================ */

function renderReview() {
  var list = $('#reviewList'); if (!list) return;
  var items = reviewItems.filter(function (i) { return reviewFilter === 'all' || i.status === reviewFilter; });
  var todo = reviewItems.filter(function (i) { return i.status === 'todo'; });
  var mastered = reviewItems.filter(function (i) { return i.status === 'mastered'; });
  $('#reviewTodoCount').textContent = todo.length;
  $('#reviewMasteredCount').textContent = mastered.length;
  $$('[data-review-filter]').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-review-filter') === reviewFilter); });
  if (!items.length) { list.innerHTML = '<div style="padding:44px;text-align:center"><strong style="font-size:14px">这一栏清空了。</strong><p style="font-size:10px;color:var(--muted)">换一个筛选，或者去时空图谱找一条新线索。</p></div>'; return; }
  list.innerHTML = items.map(function (item) {
    var m = item.status === 'mastered';
    return '<div class="review-item"><div><div class="review-tags"><span class="tag-topic">' + esc(item.topic) + '</span><span class="status-tag ' + (m ? 'steady' : 'risk') + '">' + (m ? '已掌握' : '待复习') + '</span><span>错 ' + item.count + ' 次</span><span>上次 · ' + esc(item.last) + '</span><span>错因 · ' + esc(item.cause) + '</span></div><h3 class="review-stem">' + esc(item.stem) + '</h3><div class="review-answer"><span>你选 <b class="wrong-answer">' + esc(item.selected) + '</b></span><span>正确 <b>' + esc(item.answer) + '</b></span><span>同一坐标还有 3 道变式</span></div></div><div class="review-side"><span class="review-count">' + (m ? '已验证 · 上周' : '预计 3 分钟') + '</span><div class="review-actions"><button class="mini-action primary" type="button" data-action="retry-review" data-id="' + item.id + '">重练</button><button class="mini-action" type="button" data-action="' + (m ? 'restore-review' : 'master-review') + '" data-id="' + item.id + '">' + (m ? '撤销' : '已掌握') + '</button></div></div></div>';
  }).join('');
}
function startReview() {
  var todo = reviewItems.filter(function (i) { return i.status === 'todo'; });
  if (!todo.length) { toast('今天的错题已经清空'); return; }
  startPractice(todo.map(function (i) { return i.qIndex; }), 'review');
  navigate('student-practice');
}
function markReview(id) { var i = reviewItems.filter(function (x) { return x.id === id; })[0]; if (i) { i.status = 'mastered'; renderReview(); renderStudentToday(); toast('已移入「已掌握」。7 天后会用同坐标的新题再验证。'); } }
function restoreReview(id) { var i = reviewItems.filter(function (x) { return x.id === id; })[0]; if (i) { i.status = 'todo'; renderReview(); renderStudentToday(); toast('已放回「待复习」。'); } }

/* ============================================================
   ATLAS
   ============================================================ */

var currentPeriod = 'song';
function renderAtlas() {
  var timeline = $('#studentTimeline'); if (!timeline) return;
  timeline.innerHTML = periods.map(function (p) { return '<button class="timeline-period" type="button" data-period="' + p.id + '"><strong>' + esc(p.name) + '</strong><small>' + esc(p.years) + '</small></button>'; }).join('');
  selectPeriod(currentPeriod);
}
function selectPeriod(id) {
  var p = periods.filter(function (x) { return x.id === id; })[0] || periods[4];
  currentPeriod = p.id;
  $$('.timeline-period').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-period') === p.id); });
  $('#studentPeriodDetail').innerHTML = '<div class="period-kicker">当前坐标 · ' + esc(p.name) + '</div><h2>' + esc(p.name) + '</h2><span class="period-years">' + esc(p.years) + ' · 中国</span><p class="period-summary">' + esc(p.summary) + '</p><ul>' + p.events.map(function (e) { return '<li><b>' + esc(e[0]) + '</b><span>' + esc(e[1]) + '</span></li>'; }).join('') + '</ul><button class="btn btn-primary full" style="margin-top:14px" type="button" data-action="practice-period">练这个时期<svg class="icon"><use href="#i-arrow"/></svg></button>';
  $('#studentMapTitle').textContent = p.name + ' · 城市与交通';
  var stage = $('#studentMapNodes');
  stage.innerHTML = p.nodes.map(function (name) { var n = atlasNodes[name]; return n ? '<button class="student-map-node" type="button" data-node="' + esc(name) + '" style="--x:' + n.x + ';--y:' + n.y + '"><i></i>' + esc(name) + '</button>' : ''; }).join('');
  var note = $('#studentNodeNote'); note.innerHTML = '点一个城市，看看它和题目的关系。';
  if (p.nodes.length) selectNode(p.nodes[0]);
}
function selectNode(name) {
  var n = atlasNodes[name]; if (!n) return;
  $$('.student-map-node').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-node') === name); });
  $('#studentNodeNote').innerHTML = '<strong>' + esc(n.title) + '</strong> · ' + esc(n.meta) + '<br>「' + esc(n.quote) + '」<span style="color:var(--muted-2)"> ' + esc(n.source) + '</span><button class="mini-action primary" style="margin-left:10px" type="button" data-action="practice-node" data-qindex="' + n.qIndex + '">练这个节点</button>';
}

/* ============================================================
   PARENT
   ============================================================ */

function renderParentTasks() {
  renderParentChildSwitch();
  updateParentHome();
  updateParentReport();
  var child = currentParentChild();
  var tasks = parentTasks.filter(function (t) { return t.child === child.name; });
  var home = $('#parentTaskList');
  if (home) home.innerHTML = tasks.slice(0, 2).map(function (t) { return parentTaskRow(t); }).join('') || '<div style="padding:18px;font-size:10px;color:var(--muted)">这个孩子暂时没有新任务。</div>';
  var page = $('#parentTaskPageList');
  if (page) page.innerHTML = tasks.map(function (t) { return parentTaskCard(t); }).join('') || '<div class="empty-basket" style="margin:10px 0">还没有任务。</div>';
}
function renderParentChildSwitch() {
  var el = $('#parentChildSwitch'); if (!el) return;
  el.innerHTML = parentChildren.map(function (c) {
    return '<button class="parent-child-pill ' + (c.id === currentParentChildId ? 'is-active' : '') + '" type="button" data-child="' + c.id + '" aria-pressed="' + (c.id === currentParentChildId ? 'true' : 'false') + '"><span class="avatar avatar-' + c.color + '">' + esc(c.avatar) + '</span><span><strong>' + esc(c.name) + '</strong><small>' + esc(c.className) + '</small></span></button>';
  }).join('');
}

function selectParentChild(id) {
  currentParentChildId = id;
  renderParentChildSwitch();
  updateParentHome();
  updateParentReport();
  renderParentTasks();
}

function updateParentHome() {
  var c = currentParentChild(); if (!c) return;
  var title = $('#parentWelcomeTitle'); if (title) title.textContent = c.name + '的学习';
  var avatar = $('#parentChildAvatar'); if (avatar) { avatar.textContent = c.avatar; avatar.className = 'avatar avatar-' + c.color + ' parent-avatar'; }
  var name = $('#parentChildName'); if (name) name.textContent = c.name;
  var meta = $('#parentChildMeta'); if (meta) meta.textContent = c.className + ' · 本周连续 ' + c.streak + ' 天学习';
  var tags = $('#parentChildTags'); if (tags) tags.innerHTML = '<span>' + esc(c.topic) + ' ' + c.mastery + '%</span><span>本周 ' + c.attempts + ' 次</span><span>错题 ' + c.wrong + ' 道</span>';
  var actions = $('#parentActionsList'); if (actions) actions.innerHTML = c.actions.map(function (a) { return '<label><input type="checkbox"><span>' + esc(a) + '</span></label>'; }).join('');
  var tip = $('#parentTipText'); if (tip) tip.textContent = c.tip;
  var goal = $('#parentGoal'); if (goal) goal.textContent = c.goal + ' / ' + c.target;
  var note = $('#parentGoalNote'); if (note) note.textContent = '还差 ' + (c.target - c.goal) + ' 次练习';
  var bar = $('#parentGoalBar'); if (bar) bar.style.width = Math.round(c.goal / c.target * 100) + '%';
  var headline = $('#parentBriefHeadline'); if (headline) headline.textContent = c.headline;
  var copy = $('#parentBriefCopy'); if (copy) copy.textContent = c.copy;
  var binding = $('#parentBindingText'); if (binding) binding.textContent = '林妈妈 · 已绑定 ' + parentChildren.length + ' 个孩子';
}

function updateParentReport() {
  var c = currentParentChild(); if (!c) return;
  var title = $('#parentReportTitle'); if (title) title.textContent = c.name + '的本周学习简报';
  var meta = $('#parentReportMeta'); if (meta) meta.textContent = '11.27–12.03 · ' + c.className + ' · 第 06 期';
  var childMeta = $('#parentReportChildMeta'); if (childMeta) childMeta.textContent = c.name + ' · ' + c.className + ' · 2026.11.27–12.03';
  var headline = $('#parentReportHeadline'); if (headline) headline.textContent = c.headline;
  var b1 = $('#parentReportBody1'); if (b1) b1.textContent = c.copy;
  var b2 = $('#parentReportBody2'); if (b2) b2.textContent = c.body2;
  var stats = $('.parent-report-foot .report-stats'); if (stats) stats.innerHTML = '<div><strong>' + c.attempts + '</strong><span>次作答</span></div><div><strong>' + c.streak + '</strong><span>天连续</span></div><div><strong>' + c.mastery + '%</strong><span>' + esc(c.topic) + '</span></div><div><strong>' + c.wrong + '</strong><span>道待复习</span></div>';
  var checklist = $('#parentReportChecklist'); if (checklist) checklist.innerHTML = c.actions.map(function (a) { return '<label><input type="checkbox"><span>' + esc(a) + '</span></label>'; }).join('');
}


function parentTaskRow(t) {
  return '<div class="parent-task-row"><span class="parent-task-icon"><svg class="icon"><use href="#i-clipboard"/></svg></span><div><strong>' + esc(t.title) + '</strong><small>' + esc(t.note) + '</small></div><span class="status-tag ' + (t.status === '已完成' ? 'steady' : t.status === '进行中' ? 'watch' : 'pending') + '">' + esc(t.status) + '</span></div>';
}
function parentTaskCard(t) {
  return '<div class="parent-task-card"><span class="parent-task-icon"><svg class="icon"><use href="#i-clipboard"/></svg></span><div><strong>' + esc(t.title) + '</strong><small>' + esc(t.note) + '</small><div class="task-progress" style="margin-top:6px"><i style="width:' + t.progress + '%"></i></div></div><span class="status-tag ' + (t.status === '已完成' ? 'steady' : t.status === '进行中' ? 'watch' : 'pending') + '">' + esc(t.status) + '</span><button class="mini-action" type="button" data-action="toast" data-message="已发送提醒">' + esc(t.action) + '</button></div>';
}

/* ============================================================
   ADMIN
   ============================================================ */

var currentUserTab = 'student';
var userSearch = '';

function renderAdminOverview() {
  var body = $('#recentUsersBody'); if (!body) return;
  body.innerHTML = adminUsers.slice(0, 5).map(function (u) {
    var meta = u.role === 'student' ? u.className : (childrenForParent(u.name).join('、') || '待绑定');
    return '<tr><td><span class="student-cell"><span class="avatar avatar-' + u.color + '">' + esc(u.initial) + '</span><span><strong>' + esc(u.name) + '</strong></span></span></td><td>' + (u.role === 'student' ? '学生' : '家长') + '</td><td>' + esc(u.username) + '</td><td>' + esc(meta) + '</td><td>2026/12/03</td><td><span class="status-tag ' + statusClass(u.status) + '">' + esc(u.status) + '</span></td></tr>';
  }).join('');
}

function statusClass(status) {
  return status === '正常' ? 'steady' : status === '待激活' ? 'watch' : status === '已归档' ? 'archived' : 'risk';
}
function renderAdminUsers() {
  var body = $('#userTableBody'); if (!body) return;
  var bindingTab = currentUserTab === 'binding';
  $('#userPanel').hidden = bindingTab;
  $('#bindingPanel').hidden = !bindingTab;
  $$('#userTabs [data-user-tab]').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-user-tab') === currentUserTab); });
  $('#bindingCount').textContent = bindings.length;
  if (bindingTab) { renderBindings(); return; }
  var q = userSearch.trim().toLowerCase();
  var list = adminUsers.filter(function (u) {
    if (u.role !== currentUserTab) return false;
    var linked = u.role === 'student' ? parentsForStudent(u.name).join(' ') : childrenForParent(u.name).join(' ');
    if (!q) return true;
    return (u.name + ' ' + u.username + ' ' + (u.className || '') + ' ' + linked).toLowerCase().indexOf(q) !== -1;
  });
  $('#userTableMeta').textContent = '显示 ' + Math.min(list.length, 10) + ' / ' + (currentUserTab === 'student' ? '426' : '318') + ' 个账号';
  if (!list.length) {
    body.innerHTML = '<tr><td colspan="7" style="padding:40px;text-align:center;color:var(--muted);font-size:10px">没有匹配的账号。试试姓名、登录账号或班级。</td></tr>';
    var emptyCards = $('#userCards');
    if (emptyCards) emptyCards.innerHTML = '<div style="padding:24px;text-align:center;color:var(--muted);font-size:10px">没有匹配的账号。</div>';
    return;
  }
  body.innerHTML = list.slice(0, 10).map(function (u) {
    var linked = u.role === 'student' ? parentsForStudent(u.name).join('、') : childrenForParent(u.name).join('、');
    var meta = u.role === 'student' ? u.className : (linked || '待绑定');
    var archive = u.role === 'student' ? '<button class="mini-action" type="button" data-action="' + (u.status === '已归档' ? 'unarchive-user' : 'archive-user') + '" data-id="' + u.id + '">' + (u.status === '已归档' ? '恢复' : '归档') + '</button>' : '';
    var stop = '<button class="mini-action" type="button" data-action="toggle-user" data-id="' + u.id + '"' + (u.status === '已归档' ? ' disabled' : '') + '>' + (u.status === '已停用' ? '恢复' : '停用') + '</button>';
    return '<tr><td><span class="student-cell"><span class="avatar avatar-' + u.color + '">' + esc(u.initial) + '</span><span><strong>' + esc(u.name) + '</strong><small>' + (u.role === 'student' ? '学生' : '家长') + '</small></span></span></td><td>' + (u.role === 'student' ? '学生' : '家长') + '</td><td>' + esc(u.username) + '</td><td>' + esc(meta) + '</td><td>' + esc(u.last) + '</td><td><span class="status-tag ' + statusClass(u.status) + '">' + esc(u.status) + '</span></td><td><div class="table-actions"><button class="mini-action" type="button" data-action="reset-password" data-name="' + esc(u.name) + '">重置</button>' + (u.role === 'student' ? '<button class="mini-action" type="button" data-action="bind-parent" data-name="' + esc(u.name) + '">绑定</button>' : '<button class="mini-action" type="button" data-action="new-binding">绑定</button>') + archive + stop + '</div></td></tr>';
  }).join('');
  var cards = $('#userCards');
  if (cards) {
    cards.innerHTML = list.slice(0, 10).map(function (u) {
      var linked = u.role === 'student' ? parentsForStudent(u.name).join('、') : childrenForParent(u.name).join('、');
      return '<div class="user-card"><span class="avatar avatar-' + u.color + '">' + esc(u.initial) + '</span><div><strong>' + esc(u.name) + ' · ' + (u.role === 'student' ? '学生' : '家长') + '</strong><small>' + esc(u.username) + ' · ' + esc(u.role === 'student' ? u.className : (linked || '待绑定')) + '</small><small>' + esc(u.last) + '</small></div><span class="status-tag ' + statusClass(u.status) + '">' + esc(u.status) + '</span><div class="user-card-actions">' + (u.role === 'student' ? '<button class="mini-action" type="button" data-action="bind-parent" data-name="' + esc(u.name) + '">绑定</button><button class="mini-action" type="button" data-action="' + (u.status === '已归档' ? 'unarchive-user' : 'archive-user') + '" data-id="' + u.id + '">' + (u.status === '已归档' ? '恢复' : '归档') + '</button>' : '<button class="mini-action" type="button" data-action="new-binding">绑定</button>') + '<button class="mini-action" type="button" data-action="reset-password" data-name="' + esc(u.name) + '">重置</button></div></div>';
    }).join('');
  }
}

function renderBindings() {
  var body = $('#bindingTableBody'); if (!body) return;
  if (!bindings.length) { body.innerHTML = '<tr><td colspan="5" style="padding:40px;text-align:center;color:var(--muted);font-size:10px">还没有绑定关系。点右上角“新增绑定”。</td></tr>'; $('#bindingMeta').textContent = '共 0 条绑定'; return; }
  body.innerHTML = bindings.map(function (b) {
    return '<tr><td><span class="teacher-name"><span class="avatar avatar-teal">' + esc(b.parent.charAt(0)) + '</span><span><strong>' + esc(b.parent) + '</strong><small>家长账号</small></span></span></td><td>' + esc(b.student) + '</td><td>' + esc(b.relation) + '</td><td>' + esc(b.date) + '</td><td><button class="mini-action" type="button" data-action="unbind" data-id="' + b.id + '">解除绑定</button></td></tr>';
  }).join('');
  $('#bindingMeta').textContent = '共 ' + bindings.length + ' 条绑定';
}

function renderAdminClasses() {
  var el = $('#adminClassGrid'); if (!el) return;
  el.innerHTML = adminClasses.map(function (c) {
    return '<div class="admin-class-card"><div class="class-card-head"><div><h3>' + esc(c.name) + '</h3><small>' + esc(c.grade) + ' · 历史</small></div><span class="status-tag steady">正常</span></div><div class="class-card-stats"><div><strong>' + c.students + '</strong><span>学生</span></div><div><strong>' + c.avg + '%</strong><span>平均掌握</span></div><div><strong>' + c.active + '</strong><span>本周活跃</span></div></div><button class="mini-action" style="margin-top:12px" type="button" data-route="admin-users">查看学生</button></div>';
  }).join('');
}

function openNewUser(role) {
  openModal('<h2 id="modalTitle">新建账号</h2><p>账号由管理员创建。登录账号可以填手机号、用户名或姓名，提交时自动查重。</p>' +
    '<div class="field"><label for="newUserRole">账号角色</label><select id="newUserRole" class="modal-focus"><option value="student"' + (role === 'student' ? ' selected' : '') + '>学生</option><option value="parent"' + (role === 'parent' ? ' selected' : '') + '>家长</option></select></div>' +
    '<div class="field"><label for="newUserName">姓名</label><input id="newUserName" placeholder="例如：林见夏"></div>' +
    '<div class="field"><label for="newUserUsername">登录账号</label><input id="newUserUsername" placeholder="手机号 / 用户名 / 姓名均可"><small>登录时使用；全平台唯一。</small></div>' +
    '<div class="field"><label for="newUserPassword">初始密码</label><input id="newUserPassword" type="password" placeholder="至少 8 位"></div>' +
    '<div class="field"><label for="newUserClass">班级 / 孩子</label><input id="newUserClass" placeholder="学生填班级，家长可留空稍后绑定"></div>' +
    '<p class="form-error" id="newUserError" hidden></p>' +
    '<div class="modal-actions"><button class="btn btn-soft" type="button" data-action="close-modal">取消</button><button class="btn btn-primary" type="button" data-action="save-user">创建账号</button></div>');
}

function saveUser() {
  var role = $('#newUserRole').value;
  var name = $('#newUserName').value.trim();
  var login = $('#newUserUsername').value.trim();
  var password = $('#newUserPassword').value;
  var cls = $('#newUserClass').value.trim() || (role === 'student' ? '未分班' : '待绑定');
  var err = $('#newUserError');
  function fail(msg) { if (err) { err.textContent = msg; err.hidden = false; } }
  if (!name) { fail('请填写姓名'); return; }
  if (!login) { fail('请填写登录账号：手机号、用户名或姓名均可'); return; }
  var isPhone = /^1[3-9]\d{9}$/.test(login);
  if (adminUsers.some(function (u) { return u.username.toLowerCase() === login.toLowerCase() || (!isPhone && u.name.toLowerCase() === login.toLowerCase()); })) { fail('登录账号「' + login + '」已被使用' + (isPhone ? '' : '（与现有账号或姓名冲突）') + '，请换一个'); return; }
  if (password.length < 8) { fail('初始密码至少 8 位'); return; }
  adminUsers.unshift({ id: 'u' + Date.now(), name: name, role: role, username: login, className: cls, last: '从未登录', status: '待激活', initial: name.charAt(0), color: role === 'student' ? 'coral' : 'teal' });
  closeModal();
  currentUserTab = role;
  renderAdminUsers();
  renderAdminOverview();
  toast((role === 'student' ? '学生账号' : '家长账号') + '「' + name + '」已创建，登录账号：' + login);
}

function openBindParent(studentName) {
  var parents = adminUsers.filter(function (u) { return u.role === 'parent'; });
  var students = adminUsers.filter(function (u) { return u.role === 'student' && u.status !== '已归档'; });
  openModal('<h2 id="modalTitle">新增家长绑定</h2><p>一个家长可以绑定多个孩子；一个孩子也可以绑定父母双方。</p>' +
    (studentName ? '<div class="field"><label>孩子</label><input value="' + esc(studentName) + '" disabled></div>' : '<div class="field"><label for="bindStudentSelect">孩子</label><select id="bindStudentSelect" class="modal-focus">' + students.map(function (s) { return '<option value="' + esc(s.name) + '">' + esc(s.name) + ' · ' + esc(s.className) + '</option>'; }).join('') + '</select></div>') +
    '<div class="field"><label for="bindParentSelect">家长账号</label><select id="bindParentSelect"' + (studentName ? ' class="modal-focus"' : '') + '>' + parents.map(function (p) { return '<option value="' + esc(p.name) + '">' + esc(p.name) + ' · ' + esc(p.username) + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label for="bindRelation">关系</label><select id="bindRelation"><option>母亲</option><option>父亲</option><option>其他监护人</option></select></div>' +
    '<p class="form-error" id="bindError" hidden></p>' +
    '<div class="modal-actions"><button class="btn btn-soft" type="button" data-action="close-modal">取消</button><button class="btn btn-primary" type="button" data-action="submit-bind" data-student="' + esc(studentName || '') + '">确认绑定</button></div>');
}

function submitBind(studentName) {
  var parentName = $('#bindParentSelect').value;
  var student = studentName || ($('#bindStudentSelect') ? $('#bindStudentSelect').value : '');
  var relation = $('#bindRelation') ? $('#bindRelation').value : '其他监护人';
  if (!student) { toast('请选择孩子'); return; }
  if (bindings.some(function (b) { return b.parent === parentName && b.student === student; })) {
    var err = $('#bindError'); if (err) { err.textContent = '这条绑定关系已经存在'; err.hidden = false; }
    return;
  }
  bindings.push({ id: 'b' + Date.now(), parent: parentName, student: student, relation: relation, date: '2026/12/03' });
  closeModal();
  renderAdminUsers();
  renderAdminOverview();
  toast('已绑定：' + parentName + ' ↔ ' + student + '（' + relation + '）');
}

function unbind(id) {
  bindings = bindings.filter(function (b) { return b.id !== id; });
  renderAdminUsers();
  renderAdminOverview();
  toast('已解除绑定');
}

function resetPassword(name) {
  openModal('<h2 id="modalTitle">重置密码</h2><p>将为「' + esc(name) + '」生成一条临时密码，发送到绑定手机号。</p><div class="modal-actions"><button class="btn btn-soft" type="button" data-action="close-modal">取消</button><button class="btn btn-primary" type="button" data-action="toast" data-message="临时密码已发送">确认重置</button></div>');
}

function toggleUser(id) {
  var u = adminUsers.filter(function (x) { return x.id === id; })[0]; if (!u) return;
  if (u.status === '已归档') { toast('已归档账号不能停用，请先恢复'); return; }
  u.status = u.status === '已停用' ? '正常' : '已停用';
  renderAdminUsers();
  renderAdminOverview();
  toast(u.name + ' 已' + (u.status === '已停用' ? '停用' : '恢复'));
}

function archiveUser(id) {
  var u = adminUsers.filter(function (x) { return x.id === id; })[0]; if (!u) return;
  openModal('<h2 id="modalTitle">归档学生账号</h2><p>「' + esc(u.name) + '」将变为归档状态。归档后不能登录，历史学习记录保留，管理员可在用户管理中恢复。</p><div class="modal-actions"><button class="btn btn-soft" type="button" data-action="close-modal">取消</button><button class="btn btn-primary" type="button" data-action="confirm-archive" data-id="' + u.id + '">确认归档</button></div>');
}
function confirmArchive(id) {
  var u = adminUsers.filter(function (x) { return x.id === id; })[0];
  if (u) { u.status = '已归档'; closeModal(); renderAdminUsers(); renderAdminOverview(); toast(u.name + ' 已归档，历史学习记录保留'); }
}
function unarchiveUser(id) {
  var u = adminUsers.filter(function (x) { return x.id === id; })[0];
  if (u) { u.status = '正常'; renderAdminUsers(); renderAdminOverview(); toast(u.name + ' 已恢复为正常账号'); }
}

/* ============================================================
   PARENT ASSIGN
   ============================================================ */

function openParentAssign() {
  openModal('<h2 id="modalTitle">安排一次练习</h2><p>只安排“练什么”和“什么时候”，不替孩子答题。</p>' +
    '<div class="field"><label for="assignScope">练什么</label><select id="assignScope" class="modal-focus"><option>城市与商业</option><option>坊市制</option><option>史料证据</option><option>宋代生活</option></select></div>' +
    '<div class="field"><label for="assignCount">题量</label><select id="assignCount"><option>6 题</option><option>8 题</option><option>10 题</option></select></div>' +
    '<div class="field"><label for="assignDue">截止时间</label><input id="assignDue" value="周五 20:00"></div>' +
    '<div class="modal-actions"><button class="btn btn-soft" type="button" data-action="close-modal">取消</button><button class="btn btn-primary" type="button" data-action="submit-assign">安排练习</button></div>');
}

function submitAssign() {
  var scope = $('#assignScope').value;
  var count = $('#assignCount').value;
  var due = $('#assignDue').value;
  var child = currentParentChild();
  parentTasks.unshift({ id: 'p' + Date.now(), child: child.name, title: scope + ' · 针对性练习', note: '你安排 · ' + due + ' 截止 · ' + count, status: '未开始', progress: 0, action: '查看' });
  closeModal();
  renderParentTasks();
  toast('已为' + child.name + '安排：' + scope + ' · ' + count);
}

/* ============================================================
   SEARCH
   ============================================================ */

function openSearch() {
  openModal('<h2 id="modalTitle">搜索</h2><p>' + (currentRole === 'admin' ? '学生、家长、班级' : '题目、知识点') + '，一个入口。</p><input class="search-modal-input modal-focus" id="searchInput" placeholder="' + (currentRole === 'admin' ? '输入姓名、用户名、班级' : '输入知识点或题干') + '"><div class="search-hints"><button type="button" data-action="search-pick" data-value="城市与商业">城市与商业</button><button type="button" data-action="search-pick" data-value="坊市制">坊市制</button><button type="button" data-action="search-pick" data-value="林见夏">林见夏</button></div><div class="modal-actions"><button class="btn btn-soft" type="button" data-action="close-modal">取消</button><button class="btn btn-primary" type="button" data-action="run-search">搜索</button></div>');
}

function runSearch() {
  var input = $('#searchInput'); var q = input ? input.value.trim() : '';
  closeModal();
  if (!q) { toast('输入关键词再搜索'); return; }
  if (currentRole === 'admin') { userSearch = q; navigate('admin-users'); renderAdminUsers(); toast('已筛选用户：' + q); }
  else if (currentRole === 'student') { toast('找到 3 道与「' + q + '」相关的题'); }
  else { toast('已找到「' + q + '」相关记录'); }
}

/* ============================================================
   EVENTS
   ============================================================ */

function roleForRoute(route) {
  if (route.indexOf('parent-') === 0) return 'parent';
  if (route.indexOf('admin-') === 0) return 'admin';
  return 'student';
}

document.addEventListener('click', function (e) {
  var t = e.target;
  var roleBtn = t.closest ? t.closest('#roleSwitch') : null;
  if (roleBtn) {
    if ($('#roleMenu').hidden) openRoleMenu(); else closeRoleMenu();
    return;
  }
  var rolePick = t.closest ? t.closest('[data-role]') : null;
  if (rolePick) { switchRole(rolePick.getAttribute('data-role')); return; }
  if (!t.closest || !t.closest('.role-wrap')) closeRoleMenu();

  var routeEl = t.closest ? t.closest('[data-route]') : null;
  if (routeEl) { closeDrawer(); closeModal(); navigate(routeEl.getAttribute('data-route')); return; }

  var periodEl = t.closest ? t.closest('[data-period]') : null;
  if (periodEl) { selectPeriod(periodEl.getAttribute('data-period')); return; }
  var nodeEl = t.closest ? t.closest('[data-node]') : null;
  if (nodeEl) { selectNode(nodeEl.getAttribute('data-node')); return; }
  var optEl = t.closest ? t.closest('[data-option]') : null;
  if (optEl) { selectOption(optEl.getAttribute('data-option')); return; }
  var confEl = t.closest ? t.closest('[data-confidence]') : null;
  if (confEl) { $$('.seg-btn').forEach(function (b) { b.classList.remove('is-active'); }); confEl.classList.add('is-active'); return; }
  var causeEl = t.closest ? t.closest('[data-cause]') : null;
  if (causeEl) { practice.cause = causeEl.getAttribute('data-cause'); renderQuestion(); toast('已记录错因：' + practice.cause); return; }
  var reviewFilterEl = t.closest ? t.closest('[data-review-filter]') : null;
  if (reviewFilterEl) { reviewFilter = reviewFilterEl.getAttribute('data-review-filter'); renderReview(); return; }
  var userTab = t.closest ? t.closest('[data-user-tab]') : null;
  if (userTab) { currentUserTab = userTab.getAttribute('data-user-tab'); renderAdminUsers(); return; }
  var childEl = t.closest ? t.closest('[data-child]') : null;
  if (childEl) { selectParentChild(childEl.getAttribute('data-child')); return; }

  var actionEl = t.closest ? t.closest('[data-action]') : null;
  if (!actionEl) {
    if (t === $('#overlay')) closeDrawer();
    if (t === $('#modalOverlay')) closeModal();
    return;
  }
  var action = actionEl.getAttribute('data-action');

  if (action === 'close-drawer') { closeDrawer(); return; }
  if (action === 'close-modal') { closeModal(); return; }
  if (action === 'toast') { toast(actionEl.getAttribute('data-message') || '已完成'); return; }
  if (action === 'search') { openSearch(); return; }
  if (action === 'run-search') { runSearch(); return; }
  if (action === 'search-pick') { var si = $('#searchInput'); if (si) si.value = actionEl.getAttribute('data-value'); runSearch(); return; }
  if (action === 'tip-action') {
    if (currentRole === 'student') navigate('student-report');
    else if (currentRole === 'parent') navigate('parent-report');
    else navigate('admin-users');
    return;
  }
  if (action === 'start-practice') {
    var opts = {};
    if (currentRoute === 'student-today' && studyState.completed < 5) { opts.startIndex = studyState.completed; opts.seedCorrect = studyState.correct; }
    startPractice(null, 'practice', opts);
    navigate('student-practice');
    return;
  }
  if (action === 'quick-quiz') { startPractice([0, 1, 2, 3, 4], 'quiz', { startIndex: 0 }); navigate('student-practice'); return; }
  if (action === 'submit-answer') { submitAnswer(); return; }
  if (action === 'next-question') { nextQuestion(); return; }
  if (action === 'start-review') { startReview(); return; }
  if (action === 'retry-review') {
    var rid = actionEl.getAttribute('data-id');
    var item = reviewItems.filter(function (x) { return x.id === rid; })[0];
    if (item) { startPractice([item.qIndex], 'review'); navigate('student-practice'); }
    return;
  }
  if (action === 'master-review') { markReview(actionEl.getAttribute('data-id')); return; }
  if (action === 'restore-review') { restoreReview(actionEl.getAttribute('data-id')); return; }
  if (action === 'practice-period') { startPractice([0], 'practice'); navigate('student-practice'); return; }
  if (action === 'practice-node') { var qi = parseInt(actionEl.getAttribute('data-qindex'), 10); startPractice([isNaN(qi) ? 0 : qi], 'practice'); navigate('student-practice'); return; }
  if (action === 'parent-assign') { openParentAssign(); return; }
  if (action === 'submit-assign') { submitAssign(); return; }
  if (action === 'new-user') { openNewUser('student'); return; }
  if (action === 'save-user') { saveUser(); return; }
  if (action === 'bind-parent') { openBindParent(actionEl.getAttribute('data-name')); return; }
  if (action === 'new-binding') { openBindParent(''); return; }
  if (action === 'submit-bind') { submitBind(actionEl.getAttribute('data-student')); return; }
  if (action === 'unbind') { unbind(actionEl.getAttribute('data-id')); return; }
  if (action === 'reset-password') { resetPassword(actionEl.getAttribute('data-name')); return; }
  if (action === 'toggle-user') { toggleUser(actionEl.getAttribute('data-id')); return; }
  if (action === 'archive-user') { archiveUser(actionEl.getAttribute('data-id')); return; }
  if (action === 'confirm-archive') { confirmArchive(actionEl.getAttribute('data-id')); return; }
  if (action === 'unarchive-user') { unarchiveUser(actionEl.getAttribute('data-id')); return; }
});

document.addEventListener('input', function (e) {
  if (e.target.id === 'userSearch') { userSearch = e.target.value; renderAdminUsers(); }
});

document.addEventListener('keydown', function (e) {
  var overlay = $('#overlay'), modal = $('#modalOverlay'), roleMenu = $('#roleMenu');
  if (e.key === 'Escape') {
    if (overlay && !overlay.hidden) { closeDrawer(); return; }
    if (modal && !modal.hidden) { closeModal(); return; }
    if (roleMenu && !roleMenu.hidden) { closeRoleMenu(); return; }
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (modal && !modal.hidden) closeModal();
    openSearch();
    return;
  }
  if (currentRoute === 'student-practice' && practice.active && !practice.done) {
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag);
    if (!typing && (!overlay || overlay.hidden) && (!modal || modal.hidden)) {
      if (/^[a-dA-D]$/.test(e.key)) { e.preventDefault(); selectOption(e.key.toUpperCase()); return; }
      if (e.key === 'Enter') {
        e.preventDefault();
        if (!practice.submitted && practice.selected) submitAnswer();
        else if (practice.submitted) nextQuestion();
        return;
      }
    }
  }
  if (e.key === 'Tab') {
    var root = (overlay && !overlay.hidden) ? overlay : ((modal && !modal.hidden) ? modal : null);
    if (!root) return;
    var focusables = $$('button, input, textarea, select, [tabindex]:not([tabindex="-1"])', root).filter(function (el) { return el.offsetParent !== null && !el.disabled; });
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

window.addEventListener('hashchange', function () { showRoute(routeName()); });

document.addEventListener('DOMContentLoaded', function () {
  var route = routeName();
  currentRole = roleForRoute(route);
  renderShell();
  renderStudentToday();
  renderReview();
  renderAtlas();
  renderParentTasks();
  renderAdminOverview();
  renderAdminUsers();
  renderAdminClasses();
  if (!location.hash) location.hash = roles[currentRole].defaultRoute;
  showRoute(route);
});



