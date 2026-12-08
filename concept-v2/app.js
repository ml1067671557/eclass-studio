/* ============================================================
   时野 TIME FIELD — prototype interactions
   Vanilla JS. No build step, no external assets.
   ============================================================ */

var questions = [
  {
    id: 'q1',
    coordinate: '1085 · 汴京 · 城市与商业',
    topic: '城市与商业',
    stem: '据《东京梦华录》，汴京虹桥「其桥无柱，皆以巨木虚架，饰以丹雘，宛如飞虹」。这则材料最能说明北宋（ ）',
    quote: '其桥无柱，皆以巨木虚架，饰以丹雘，宛如飞虹。',
    source: '《东京梦华录》卷二 · 河道',
    hint: '先看材料的主语：它说的是「桥」，还是「市」？',
    options: {
      A: '城市商业突破了时空限制',
      B: '桥梁建造技术达到较高水平',
      C: '市民阶层开始形成',
      D: '漕运已经完全取代海运'
    },
    answer: 'B',
    explanation: '「无柱」「巨木虚架」「丹雘」都在描述桥梁的结构与工艺，最直接的结论是桥梁建造技术。商业突破时空限制是下一段材料的结论，不能从这句话直接推出。',
    wrongHint: '你选的选项把「桥」读成了「市」。材料的主语是桥，先别急着推到商业制度。',
    causes: ['材料误读', '结论拔高'],
    highlight: { x: 210, y: 145 }
  },
  {
    id: 'q2',
    coordinate: '1085 · 汴京 · 城市与商业',
    topic: '城市与商业',
    stem: '「夜市直至三更尽，才五更又复开张……如要闹去处，通晓不绝。」这段记载说明北宋汴京（ ）',
    quote: '夜市直至三更尽，才五更又复开张。如要闹去处，通晓不绝。',
    source: '《东京梦华录》卷三 · 马行街铺席',
    hint: '把材料里的时间词圈出来：三更、五更、通晓。',
    options: {
      A: '坊市之间的界限被打破',
      B: '商业活动突破了时间限制',
      C: '海外贸易超过了陆路贸易',
      D: '纸币开始在全国广泛流通'
    },
    answer: 'B',
    explanation: '「夜市」「三更」「五更」「通晓」反复指向营业时间，说明商业活动突破了时间限制。坊市界限是空间问题，海外贸易和纸币则是另外两条证据链。',
    wrongHint: '材料里反复出现的是「三更、五更、通晓」，关键词是时间，不是空间。',
    causes: ['概念混淆', '材料误读'],
    highlight: { x: 238, y: 132 }
  },
  {
    id: 'q3',
    coordinate: '1085 · 汴京 · 城市与商业',
    topic: '城市与商业',
    stem: '「瓦中多有货药、卖卦、喝故衣……终日居此，不觉抵暮。」这里的「瓦」最可能是（ ）',
    quote: '瓦中多有货药、卖卦、喝故衣、探搏、饮食、剃剪、纸画、令曲之类。终日居此，不觉抵暮。',
    source: '《东京梦华录》卷二 · 东角楼街巷',
    hint: '「货药、卖卦、饮食、剃剪、令曲」这些词，指向生产还是消费？',
    options: {
      A: '城市中的娱乐与消费场所',
      B: '官府控制的手工业作坊',
      C: '城墙上的军事防御设施',
      D: '漕运系统的仓储码头'
    },
    answer: 'A',
    explanation: '瓦子（瓦舍）是宋代城市中的娱乐场所，常与勾栏并称。材料里出现的是买卖、饮食、理发、曲艺等消费与娱乐活动，不是生产、军事或漕运。',
    wrongHint: '「货药、卖卦、饮食、剃剪、令曲」是消费与娱乐，不是生产或军事。',
    causes: ['概念混淆'],
    highlight: { x: 265, y: 155 }
  },
  {
    id: 'q4',
    coordinate: '1023 · 成都 · 城市与商业',
    topic: '城市与商业',
    stem: '北宋在四川出现「交子」，其直接原因是（ ）',
    quote: '交子之法，盖有取于唐之飞钱。',
    source: '《宋史·食货志》 · 会子/交子',
    hint: '想想商人在四川做长途贸易时，最不方便的是什么。',
    options: {
      A: '四川缺铜钱，商业交易需要更便利的支付',
      B: '政府强制推广纸币以增加税收',
      C: '海外贸易大量使用白银',
      D: '农民起义导致货币完全短缺'
    },
    answer: 'A',
    explanation: '交子最早由四川民间商人发行，后来由官府接管。直接原因是铁钱/铜钱沉重、携带不便，商业发展需要更便利的支付工具。',
    wrongHint: '纸币首先解决的是「携带和支付」问题，不是政府强制或海外白银。',
    causes: ['因果倒置', '概念混淆'],
    highlight: { x: 300, y: 178 }
  },
  {
    id: 'q5',
    coordinate: '1087 · 泉州 · 城市与商业',
    topic: '城市与商业',
    stem: '宋朝在泉州、广州等港口设市舶司。它的主要职责是（ ）',
    quote: '市舶司掌番货、海舶、征榷、贸易之事。',
    source: '《宋史·职官志》 · 市舶司',
    hint: '「舶」这个字，指的是什么船？',
    options: {
      A: '管理海外贸易、征收关税',
      B: '组织漕粮北运',
      C: '管理边疆民族事务',
      D: '负责城市消防'
    },
    answer: 'A',
    explanation: '市舶司的「舶」就是海船，它管理海上贸易、征收关税、检查货物。漕运走内河，边疆和消防则不在它的职责内。',
    wrongHint: '市舶司的「舶」就是海船；它管的是海上贸易，不是内河漕运。',
    causes: ['概念混淆'],
    highlight: { x: 320, y: 115 }
  },
  {
    id: 'q6',
    coordinate: '1125 · 汴京 · 城市与商业',
    topic: '城市与商业',
    stem: '《清明上河图》以长卷形式描绘汴京汴河两岸的市井生活。它的史料价值主要在于（ ）',
    quote: '舟车往来，人物错杂，市桥酒肆，皆极精妙。',
    source: '《清明上河图》题跋 · 张择端',
    hint: '风俗画能「看见」生活，但不能单独证明大的制度结论。',
    options: {
      A: '证明宋代已经出现资本主义萌芽',
      B: '再现北宋城市生活与社会风貌',
      C: '说明宋代放弃了重农抑商',
      D: '记录宋金战争的详细过程'
    },
    answer: 'B',
    explanation: '风俗画最直接的价值是再现城市生活场景。资本主义萌芽、放弃重农抑商、宋金战争都需要更多类型的史料互证。',
    wrongHint: '风俗画能「再现生活场景」，但不能单独证明大的制度结论；A、C 都过度推断。',
    causes: ['结论拔高', '材料误读'],
    highlight: { x: 225, y: 130 }
  },
  {
    id: 'q7',
    coordinate: '1085 · 汴京 · 城市与商业',
    topic: '城市与商业',
    stem: '唐代长安实行坊市制，宋代汴京「店铺随处开设，夜市通晓不绝」。这一变化反映（ ）',
    quote: '坊市之名，至宋尽废。店铺随处开设，夜市通晓不绝。',
    source: '《东京梦华录》与宋代城市笔记 · 综合',
    hint: '「随处」是空间，「通晓」是时间；把两个词分开看。',
    options: {
      A: '商业活动突破了空间与时间限制',
      B: '政府完全放弃了对商业的管理',
      C: '自然经济开始解体',
      D: '城市人口已经超过农村'
    },
    answer: 'A',
    explanation: '「随处开设」对应空间，「通晓不绝」对应时间，两者共同说明商业活动突破时空限制。政府并未完全放弃管理，自然经济解体是近代现象，城市人口超过农村也缺乏材料支撑。',
    wrongHint: '「随处」是空间，「通晓」是时间；B、C、D 都是过度或错误结论。',
    causes: ['概念混淆', '结论拔高'],
    highlight: { x: 250, y: 140 }
  },
  {
    id: 'q8',
    coordinate: '1125 · 汴京 · 城市与商业',
    topic: '城市与商业',
    stem: '宋代城市中，瓦子、勾栏、茶坊、酒楼等场所增多。这主要说明（ ）',
    quote: '瓦子勾栏，终日居此，不觉抵暮。',
    source: '《东京梦华录》 · 城市生活',
    hint: '这些场所服务于谁？他们为什么会在城市里出现？',
    options: {
      A: '城市经济与市民生活发展',
      B: '农业生产力出现严重下降',
      C: '科举制度走向衰落',
      D: '对外交通完全中断'
    },
    answer: 'A',
    explanation: '瓦子、勾栏、茶坊、酒楼服务于城市居民的消费与娱乐，直接反映城市经济发展和市民生活丰富。其他选项与材料没有直接关系。',
    wrongHint: '这些场所服务于城市居民的消费与娱乐，直接反映城市经济和市民生活。',
    causes: ['概念混淆'],
    highlight: { x: 270, y: 155 }
  }
];

var atlasData = {
  current: 'song',
  periods: [
    {
      id: 'preqin', name: '先秦', years: '前 221 以前', grow: 1.25,
      summary: '从部落到国家，从青铜到铁器。这是中国早期文明与思想的源头。',
      events: [['前 1046', '西周分封，礼乐秩序建立'], ['前 770', '平王东迁，春秋开始'], ['前 475', '战国七雄，百家争鸣']],
      questions: 15, practiced: 5, world: '地中海城邦与波斯帝国',
      nodes: ['镐京', '洛邑', '临淄']
    },
    {
      id: 'qinhan', name: '秦汉', years: '前 221–220', grow: 1.1,
      summary: '大一统国家的建立与巩固。郡县、驰道、丝绸之路，把不同区域连成一张网。',
      events: [['前 221', '秦统一六国，推行郡县制'], ['前 138', '张骞出使西域'], ['前 202', '西汉建立，休养生息']],
      questions: 19, practiced: 8, world: '罗马共和国向帝国过渡',
      nodes: ['咸阳', '长安', '敦煌', '番禺']
    },
    {
      id: 'weijin', name: '魏晋', years: '220–589', grow: .8,
      summary: '政权分立与民族交融。北方人口南迁，江南得到开发，文化在动荡中继续生长。',
      events: [['220', '三国鼎立'], ['383', '淝水之战'], ['494', '北魏孝文帝改革']],
      questions: 9, practiced: 2, world: '罗马帝国分裂与拜占庭',
      nodes: ['洛阳', '建康', '平城']
    },
    {
      id: 'suitang', name: '隋唐', years: '581–907', grow: 1.1,
      summary: '开放、流动、自信。大运河把南北连起来，长安成为世界性都市。',
      events: [['581', '隋朝统一'], ['618', '唐朝建立'], ['629', '玄奘西行']],
      questions: 17, practiced: 6, world: '伊斯兰世界兴起',
      nodes: ['长安', '洛阳', '扬州', '广州']
    },
    {
      id: 'song', name: '宋', years: '960–1279', grow: 1.15,
      summary: '城市、商业与市民生活一起生长。坊市界限被打破，夜市、瓦子、纸币和海外贸易进入日常。',
      events: [['960', '北宋建立，定都开封'], ['1023', '交子在四川出现'], ['1127', '靖康之变，南宋建立']],
      questions: 24, practiced: 11, world: '欧洲大学兴起与十字军东征',
      nodes: ['开封', '杭州', '泉州', '广州']
    },
    {
      id: 'yuan', name: '元', years: '1271–1368', grow: .8,
      summary: '疆域空前辽阔，驿站与海路把欧亚连接得更紧，冲突与交流同时发生。',
      events: [['1271', '忽必烈定国号为元'], ['1279', '南宋灭亡'], ['1340', '元末农民起义']],
      questions: 14, practiced: 3, world: '蒙古帝国与欧亚交通',
      nodes: ['大都', '泉州', '杭州']
    },
    {
      id: 'ming', name: '明', years: '1368–1644', grow: 1.05,
      summary: '国家治理与对外关系并重。郑和下西洋、长城与海禁，构成不同的开放与防御选择。',
      events: [['1368', '明朝建立'], ['1405', '郑和首次下西洋'], ['1644', '明朝灭亡']],
      questions: 18, practiced: 4, world: '文艺复兴与大航海',
      nodes: ['北京', '南京', '泉州']
    },
    {
      id: 'qing', name: '清', years: '1644–1912', grow: 1.1,
      summary: '统一多民族国家进一步巩固，也面对来自海洋与工业世界的冲击。',
      events: [['1644', '清军入关'], ['1684', '设台湾府'], ['1840', '鸦片战争']],
      questions: 30, practiced: 0, world: '工业革命与帝国扩张',
      nodes: ['北京', '广州', '上海']
    }
  ],
  nodes: {
    '镐京': { x: '33%', y: '35%', meta: '西周 · 都城', title: '镐京 · 分封的起点', quote: '封邦建国，以藩屏周。', source: '《左传》 · 西周分封', related: 3, qIndex: 0 },
    '洛邑': { x: '42%', y: '43%', meta: '东周 · 王城', title: '洛邑 · 礼乐与诸侯', quote: '平王东迁，王室衰微。', source: '《史记·周本纪》', related: 4, qIndex: 0 },
    '临淄': { x: '55%', y: '31%', meta: '战国 · 齐国', title: '临淄 · 稷下学宫', quote: '稷下学士，不治而议论。', source: '《史记·田敬仲完世家》', related: 2, qIndex: 0 },
    '咸阳': { x: '37%', y: '39%', meta: '秦 · 都城', title: '咸阳 · 郡县与驰道', quote: '分天下以为三十六郡。', source: '《史记·秦始皇本纪》', related: 5, qIndex: 6 },
    '长安': { x: '38%', y: '42%', meta: '汉唐 · 都城', title: '长安 · 丝绸之路的起点', quote: '张骞凿空，西域始通。', source: '《史记·大宛列传》', related: 7, qIndex: 4 },
    '敦煌': { x: '22%', y: '34%', meta: '汉唐 · 边塞', title: '敦煌 · 商路与石窟', quote: '华戎所交，一都会也。', source: '《后汉书·郡国志》', related: 4, qIndex: 4 },
    '番禺': { x: '58%', y: '73%', meta: '汉 · 港口', title: '番禺 · 海上丝路', quote: '粤地近海，多犀象玳瑁。', source: '《汉书·地理志》', related: 2, qIndex: 4 },
    '建康': { x: '59%', y: '46%', meta: '六朝 · 都城', title: '建康 · 江南开发', quote: '江南之为国盛矣。', source: '《宋书》', related: 3, qIndex: 2 },
    '平城': { x: '48%', y: '27%', meta: '北魏 · 都城', title: '平城 · 民族交融', quote: '迁都洛阳，改姓易服。', source: '《魏书·高祖纪》', related: 3, qIndex: 2 },
    '洛阳': { x: '46%', y: '36%', meta: '汉唐 · 东都', title: '洛阳 · 运河与仓储', quote: '天下之枢，贡赋所集。', source: '《隋书·食货志》', related: 4, qIndex: 1 },
    '扬州': { x: '58%', y: '48%', meta: '唐 · 运河城市', title: '扬州 · 运河与商业', quote: '扬一益二，富甲天下。', source: '《资治通鉴》', related: 3, qIndex: 1 },
    '广州': { x: '55%', y: '76%', meta: '唐宋 · 港口', title: '广州 · 市舶与蕃坊', quote: '广州通海夷道。', source: '《新唐书·地理志》', related: 5, qIndex: 4 },
    '开封': { x: '47%', y: '37%', meta: '北宋 · 东京', title: '开封 · 州桥与夜市', quote: '夜市直至三更尽，才五更又复开张。', source: '《东京梦华录》卷三', related: 12, qIndex: 1 },
    '杭州': { x: '60%', y: '50%', meta: '南宋 · 临安', title: '杭州 · 临安城', quote: '西湖歌舞几时休。', source: '林升《题临安邸》', related: 6, qIndex: 6 },
    '泉州': { x: '64%', y: '61%', meta: '宋元 · 港口', title: '泉州 · 市舶司', quote: '涨海声中万国商。', source: '李邴《咏清源》', related: 8, qIndex: 4 },
    '大都': { x: '51%', y: '23%', meta: '元 · 都城', title: '大都 · 驿站与欧亚', quote: '梯航毕达，海宇会同。', source: '《元史·地理志》', related: 4, qIndex: 3 },
    '北京': { x: '52%', y: '23%', meta: '明清 · 都城', title: '北京 · 长城与宫城', quote: '天子守国门。', source: '明史笔记', related: 6, qIndex: 7 },
    '南京': { x: '56%', y: '43%', meta: '明 · 留都', title: '南京 · 郑和起锚', quote: '宝船六十二艘，将士二万七千余人。', source: '《明史·郑和传》', related: 4, qIndex: 7 },
    '上海': { x: '62%', y: '46%', meta: '清 · 港口', title: '上海 · 海洋与条约', quote: '江海之通津，东南之都会。', source: '《上海县志》', related: 3, qIndex: 7 }
  }
};

var practice = { active: false, index: 0, selected: null, submitted: false, correct: 0, answers: [], confidence: null, seconds: 0, timer: null, done: false, cause: null, queue: null, mode: 'route' };
var reviewFilter = 'todo';
var reportView = 'student';
var lastFocus = null;

var reviewItems = [
  { id: 'r1', qIndex: 0, topic: '城市与商业', stem: '据《东京梦华录》，汴京虹桥「其桥无柱，皆以巨木虚架」。这最能说明北宋（ ）', selected: 'A', answer: 'B', count: 2, last: '昨天', cause: '材料误读', status: 'todo' },
  { id: 'r2', qIndex: 2, topic: '城市与商业', stem: '「瓦中多有货药、卖卦、饮食、剃剪、令曲之类。」这里的「瓦」最可能是（ ）', selected: 'C', answer: 'A', count: 1, last: '3 天前', cause: '概念混淆', status: 'todo' },
  { id: 'r3', qIndex: 6, topic: '城市与商业', stem: '唐代长安实行坊市制，宋代汴京「店铺随处开设，夜市通晓不绝」。这一变化反映（ ）', selected: 'C', answer: 'A', count: 2, last: '5 天前', cause: '结论拔高', status: 'todo' },
  { id: 'r4', qIndex: 4, topic: '城市与商业', stem: '宋朝在泉州、广州等港口设市舶司。它的主要职责是（ ）', selected: 'B', answer: 'A', count: 1, last: '上周', cause: '概念混淆', status: 'todo' },
  { id: 'r5', qIndex: 7, topic: '城市与商业', stem: '宋代城市中，瓦子、勾栏、茶坊、酒楼等场所增多。这主要说明（ ）', selected: 'A', answer: 'A', count: 0, last: '上周', cause: '已掌握', status: 'mastered' }
];

function $(sel, root) { return (root || document).querySelector(sel); }
function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function pad(n) { return n < 10 ? '0' + n : String(n); }
function formatTime(sec) { return pad(Math.floor(sec / 60)) + ':' + pad(sec % 60); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function toast(message) {
  var el = $('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(function () { el.classList.remove('is-visible'); }, 2800);
}

function openDetail(kicker, title, body) {
  lastFocus = document.activeElement;
  $('#detail-content').innerHTML = '<div class="detail-kicker">' + esc(kicker) + '</div><h3>' + esc(title) + '</h3>' + body;
  $('#detail-overlay').hidden = false;
  document.body.classList.add('is-locked');
  var close = $('.detail-close');
  if (close) close.focus();
}
function closeDetail() {
  $('#detail-overlay').hidden = true;
  document.body.classList.remove('is-locked');
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

function routeName() {
  var h = (location.hash || '#today').replace(/^#/, '');
  return ['today', 'practice', 'atlas', 'review', 'report'].indexOf(h) !== -1 ? h : 'today';
}
function navigate(route) {
  if (location.hash === '#' + route) { showRoute(route); }
  else location.hash = route;
}
function showRoute(route) {
  $$('.screen').forEach(function (s) { s.hidden = s.getAttribute('data-screen') !== route; });
  $$('[data-nav]').forEach(function (a) {
    var active = a.getAttribute('data-nav') === route;
    a.classList.toggle('is-active', active);
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (route !== 'practice') stopTimer();
  if (route === 'practice') {
    if (!practice.active) startPractice(0);
    else if (practice.done) {
      $('#practice-question-wrap').hidden = true;
      $('#practice-summary').hidden = false;
    } else {
      renderQuestion();
      startTimer();
    }
  }
  if (route === 'atlas') renderAtlas();
  if (route === 'review') renderReview();
  if (route === 'report') renderReport();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
/* ============================================================
   PRACTICE — a route is a session, not a single question
   ============================================================ */

function evidenceMap(q) {
  var h = q.highlight || { x: 210, y: 145 };
  return '<svg viewBox="0 0 400 260" role="img" aria-label="汴京城局部示意图，标出题目相关的位置">' +
    '<rect width="400" height="260" fill="#14221d"/>' +
    '<g stroke="rgba(233,221,194,.09)" stroke-width="1"><path d="M0 52H400M0 104H400M0 156H400M0 208H400M60 0V260M140 0V260M220 0V260M300 0V260M360 0V260"/></g>' +
    '<path d="M-20 205C55 186 95 160 145 170S230 204 280 174 345 120 430 112" fill="none" stroke="#2f5e63" stroke-width="24" stroke-linecap="round"/>' +
    '<path d="M-20 205C55 186 95 160 145 170S230 204 280 174 345 120 430 112" fill="none" stroke="rgba(217,227,221,.25)" stroke-width="1"/>' +
    '<path d="M42 48 360 32 378 214 300 244 76 232 30 148Z" fill="rgba(216,198,160,.03)" stroke="#b7a27b" stroke-width="1.5"/>' +
    '<g stroke="rgba(233,221,194,.18)" stroke-width="1"><path d="M92 52 112 228M178 42 192 238M264 36 274 240"/><path d="M46 104 366 92M38 164 374 152"/></g>' +
    '<g fill="rgba(233,221,194,.3)" font-size="8" font-family="Microsoft YaHei, PingFang SC, sans-serif"><text x="120" y="118" transform="rotate(82 120 118)">御街</text><text x="220" y="104" transform="rotate(82 220 104)">马行街</text></g>' +
    '<circle cx="' + h.x + '" cy="' + h.y + '" r="22" fill="none" stroke="rgba(191,70,50,.85)" stroke-width="1"/>' +
    '<circle cx="' + h.x + '" cy="' + h.y + '" r="13" fill="none" stroke="rgba(191,70,50,.4)" stroke-width="1"/>' +
    '<circle cx="' + h.x + '" cy="' + h.y + '" r="4.5" fill="#c24a34"/>' +
    '<text x="' + (h.x + 20) + '" y="' + (h.y + 4) + '" fill="#f3eee1" font-size="10" font-family="Songti SC, SimSun, serif">' + esc(q.topic) + '</text>' +
    '<g transform="translate(350 38)" fill="none" stroke="#cdba93" stroke-width="1"><circle r="15"/><path d="M0-21V21M-21 0H21"/><path d="M0-21 4-7 0-2-4-7Z" fill="#c24a34" stroke="none"/></g>' +
    '</svg>';
}

function renderQuestion() {
  var q = currentQuestion();
  var wrap = $('#practice-question-wrap');
  var panel = $('#question-panel');
  var evidence = $('#evidence-panel');
  if (!q || !panel) return;
  wrap.hidden = false;
  $('#practice-summary').hidden = true;

  var answered = practice.submitted;
  var keys = Object.keys(q.options);
  var optionHtml = keys.map(function (key) {
    var cls = 'option';
    if (practice.selected === key) cls += ' is-selected';
    if (answered && key === q.answer) cls += ' is-correct';
    if (answered && practice.selected === key && key !== q.answer) cls += ' is-wrong';
    return '<button class="' + cls + '" type="button" role="radio" aria-checked="' + (practice.selected === key) + '" data-option="' + key + '"' + (answered ? ' disabled' : '') + '>' +
      '<span class="option-letter">' + key + '</span>' +
      '<span class="option-text">' + esc(q.options[key]) + '</span>' +
      '</button>';
  }).join('');

  var feedback = '';
  if (answered) {
    var isCorrect = practice.selected === q.answer;
    feedback = '<div class="feedback-banner ' + (isCorrect ? 'correct' : 'wrong') + '">' +
      '<svg class="icon"><use href="#' + (isCorrect ? 'i-check' : 'i-spark') + '"/></svg>' +
      '<div><strong>' + (isCorrect ? '答对了。你抓住了材料里的关键词。' : '再看一眼材料：') + '</strong>' +
      '<p>' + (isCorrect ? '这句话支持的是「' + esc(q.options[q.answer]) + '」。把它和地图上的位置对上。' : esc(q.wrongHint)) + '</p></div>' +
      '</div>' +
      '<div class="explanation">' +
      '<h3><svg class="icon"><use href="#i-quote"/></svg>解析与证据</h3>' +
      '<p>' + esc(q.explanation) + '</p>' +
      '<div class="cause-chips" aria-label="选择你的错因">' +
      q.causes.map(function (c) { return '<button class="cause-chip' + (practice.cause === c ? ' is-active' : '') + '" type="button" data-cause="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') +
      '</div>' +
      '<div class="practice-controls" style="border-top:0;padding-top:0">' +
      '<span class="confidence-label">' + (practice.cause ? '已记录错因：' + esc(practice.cause) : '选一个错因，系统会安排同类题') + '</span>' +
      '<button class="btn btn-primary submit-btn" type="button" data-action="next-question"><span>下一题</span><svg class="icon"><use href="#i-arrow"/></svg></button>' +
      '</div>' +
      '</div>';
  }

  var confidenceHtml = '';
  if (!answered) {
    confidenceHtml = '<div class="confidence">' +
      '<span class="confidence-label">这题你有把握吗？</span>' +
      '<button class="seg-btn' + (practice.confidence === 'sure' ? ' is-active' : '') + '" type="button" data-confidence="sure">确定</button>' +
      '<button class="seg-btn' + (practice.confidence === 'unsure' ? ' is-active' : '') + '" type="button" data-confidence="unsure">不确定</button>' +
      '</div>';
  }

  var controls = '';
  if (!answered) {
    controls = '<div class="practice-controls' + (practice.selected ? ' is-ready' : '') + '">' +
      '<button class="btn btn-primary submit-btn" type="button" data-action="submit-answer"' + (practice.selected ? '' : ' disabled') + '><span>提交答案</span><svg class="icon"><use href="#i-arrow"/></svg></button>' +
      '</div>';
  }

  panel.innerHTML =
    '<div class="q-meta">' +
      '<span class="q-coordinate"><i></i>' + esc(q.coordinate) + '</span>' +
      '<span class="q-topic">' + esc(q.topic) + '</span>' +
      '<span>单项选择</span>' +
    '</div>' +
    '<h2 class="q-stem">' + esc(q.stem) + '</h2>' +
    '<div class="source-block"><blockquote>' + esc(q.quote) + '</blockquote><cite>' + esc(q.source) + ' · 演示史料</cite></div>' +
    confidenceHtml +
    '<div class="option-list" role="radiogroup" aria-label="选项">' + optionHtml + '</div>' +
    feedback + controls;

  evidence.innerHTML =
    '<div class="evidence-head"><span>史料与地图</span><button type="button" data-action="zoom-evidence">放大证据</button></div>' +
    '<div class="evidence-map">' + evidenceMap(q) + '</div>' +
    '<div class="evidence-quote"><blockquote>' + esc(q.quote) + '</blockquote><cite class="evidence-cite">' + esc(q.source) + '</cite></div>' +
    '<p class="evidence-note"><strong>读图提示：</strong>' + esc(q.hint) + '</p>' +
    '<div class="evidence-foot"><span>坐标 ' + esc(q.coordinate) + '</span><span>史料 1 / 1</span></div>';

  var total = practiceTotal();
  $('#practice-count').textContent = '第 ' + (practice.index + 1) + ' / ' + total + ' 题';
  $('#practice-progress-fill').style.width = (((practice.index + 1) / total) * 100) + '%';
  if (practice.mode !== 'review') setRouteStep(Math.min(3, Math.floor(practice.index / 3) + 1));
}

function setRouteStep(step) {
  var label = $('#route-progress');
  if (label) label.textContent = step + ' / 3';
  var stops = $$('.route-stops li');
  stops.forEach(function (li, index) {
    li.classList.toggle('is-current', index === step - 1);
    li.classList.toggle('is-done', index < step - 1);
  });
}

function practiceTotal() { return practice.queue ? practice.queue.length : questions.length; }
function currentQuestion() { return questions[practice.queue ? practice.queue[practice.index] : practice.index]; }

function startPractice(index) {
  startSession(null, typeof index === 'number' ? index : 0, 'route');
}
function startQueue(indices, mode) {
  startSession(indices && indices.length ? indices : [0], 0, mode || 'review');
}
function startSession(queue, index, mode) {
  stopTimer();
  practice.active = true;
  practice.queue = queue;
  practice.mode = mode || 'route';
  practice.index = typeof index === 'number' ? index : 0;
  practice.selected = null;
  practice.submitted = false;
  practice.correct = 0;
  practice.answers = [];
  practice.confidence = null;
  practice.seconds = 0;
  practice.done = false;
  practice.cause = null;
  $('#practice-summary').hidden = true;
  $('#practice-question-wrap').hidden = false;
  renderQuestion();
  startTimer();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function startTimer() {
  stopTimer();
  if (practice.done) return;
  practice.timer = setInterval(function () {
    practice.seconds += 1;
    var el = $('#practice-timer');
    if (el) el.textContent = formatTime(practice.seconds);
  }, 1000);
  var el = $('#practice-timer');
  if (el) el.textContent = formatTime(practice.seconds);
}
function stopTimer() {
  if (practice.timer) { clearInterval(practice.timer); practice.timer = null; }
}

function selectOption(key) {
  if (practice.submitted) return;
  practice.selected = key;
  renderQuestion();
}
function setConfidence(value) {
  if (practice.submitted) return;
  practice.confidence = value;
  renderQuestion();
}
function submitAnswer() {
  if (!practice.selected || practice.submitted) return;
  var q = currentQuestion();
  practice.submitted = true;
  practice.answers[practice.index] = { selected: practice.selected, correct: practice.selected === q.answer, confidence: practice.confidence };
  if (practice.selected === q.answer) practice.correct += 1;
  renderQuestion();
  toast(practice.selected === q.answer ? '落点已记录：' + q.coordinate : '再看一眼材料：' + q.wrongHint);
  setTimeout(function () {
    var banner = $('.feedback-banner');
    if (banner && banner.scrollIntoView) banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 80);
}
function nextQuestion() {
  if (practice.index < practiceTotal() - 1) {
    practice.index += 1;
    practice.selected = null;
    practice.submitted = false;
    practice.confidence = null;
    practice.cause = null;
    renderQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    renderSummary();
  }
}

function renderSummary() {
  practice.done = true;
  stopTimer();
  $('#practice-question-wrap').hidden = true;
  var summary = $('#practice-summary');
  var total = practiceTotal();
  var pct = Math.round((practice.correct / total) * 100);
  var isReview = practice.mode === 'review';
  summary.innerHTML =
    '<div class="summary-top">' +
      '<div><span class="date-line">' + (isReview ? '错题复习完成 · 城市与商业' : '今日路线完成 · 北宋汴京') + '</span><h2>' + (practice.correct >= Math.ceil(total * .75) ? (isReview ? '这组错题，已经钉牢了。' : '你把这条路线走通了。') : (isReview ? '这几道，值得再看一遍。' : '这条路，值得再走一遍。')) + '</h2>' +
      '<p>' + total + ' 道题 · 用时 ' + formatTime(practice.seconds) + ' · 正确率 ' + pct + '%</p></div>' +
      '<div class="summary-score"><strong>' + practice.correct + '<span style="font-size:32px;color:var(--muted)">/' + total + '</span></strong><span>本组正确</span></div>' +
    '</div>' +
    '<div class="summary-grid">' +
      '<div><h3>你现在能说清楚</h3><ul class="summary-list">' +
        '<li><span>城市商业与时空限制</span><strong>' + (practice.correct >= 2 ? '已点亮' : '再看一次') + '</strong></li>' +
        '<li><span>史料证据与结论的边界</span><strong>' + (practice.correct >= Math.ceil(total * .75) ? '已点亮' : '待巩固') + '</strong></li>' +
        '<li><span>宋代城市生活</span><strong>' + (practice.correct >= Math.ceil(total * .5) ? '已点亮' : '待巩固') + '</strong></li>' +
      '</ul></div>' +
      '<div><h3>下一步，不用刷更多</h3><ul class="summary-list">' +
        '<li><span>重练 3 道「坊市制」变式</span><strong>6 分钟</strong></li>' +
        '<li><span>看时间轴：唐长安 vs 宋汴京</span><strong>2 分钟</strong></li>' +
        '<li><span>周五前还 5 道错题</span><strong>18 分钟</strong></li>' +
      '</ul></div>' +
    '</div>' +
    '<div class="summary-actions">' +
      '<button class="btn btn-primary" type="button" data-action="summary-report"><span>看本周诊断</span><svg class="icon"><use href="#i-arrow"/></svg></button>' +
      '<button class="btn btn-ghost" type="button" data-action="summary-review">去错题本</button>' +
      '<button class="btn btn-ghost" type="button" data-action="summary-home">回到今日</button>' +
      '<button class="btn btn-ghost" type="button" data-action="summary-restart">再走一遍</button>' +
      '<span class="summary-stamp">坐标<br>点亮</span>' +
    '</div>';
  summary.hidden = false;
  if (!isReview) setRouteStep(3);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  toast((isReview ? '复习完成：' : '路线完成：') + practice.correct + ' / ' + total + (isReview ? '，错题状态已更新' : '，一个坐标已点亮'));
}

/* ============================================================
   ATLAS — one time window, two lanes, linked map
   ============================================================ */

var worldPeriods = [
  { name: '古典文明', years: '前 800–500', grow: 1.1 },
  { name: '帝国与宗教', years: '前 500–1000', grow: 1.2 },
  { name: '中古世界', years: '1000–1500', grow: 1.1 },
  { name: '近世转型', years: '1500–1800', grow: 1.0 },
  { name: '工业与现代', years: '1800 至今', grow: 1.2 }
];

var starNotes = {
  '先秦': '先秦：分封、礼乐与百家争鸣。你已经能区分制度与思想，但「原因/表现」还会混。',
  '秦汉': '秦汉：大一统的建立。郡县制、驰道、丝绸之路，你的证据意识在这条线上最稳。',
  '隋唐': '隋唐：开放与流动。科举、运河、长安，最近 3 次新题首答对了 2 次。',
  '宋元': '宋元：城市、商业与海洋。本周最大进步在这里，从 40% 到 75%。',
  '明清': '明清：统一与危机。目前只练过 2 次，样本不足，先别急着下结论。',
  '世界近代': '世界近代：革命、工业与殖民。你容易把「原因」写成「结果」，建议先看时间轴。',
  '中国近代': '中国近代：列强侵略与救亡。材料题的正确率高于纯记忆题。',
  '魏晋': '魏晋：分裂与交融。你已经能说出民族交融的表现，但时间线还会前后错位。'
};

function renderAtlas() {
  var china = $('#china-lane');
  var world = $('#world-lane');
  if (china && !china.getAttribute('data-ready')) {
    china.innerHTML = atlasData.periods.map(function (p) {
      return '<button class="period-block" type="button" data-period="' + p.id + '" style="flex-grow:' + p.grow + '">' +
        '<span class="pb-name">' + esc(p.name) + '</span><span class="pb-years">' + esc(p.years) + '</span>' +
        '<span class="pb-count">' + p.practiced + ' / ' + p.questions + ' 题</span><i class="pb-node"></i></button>';
    }).join('');
    china.setAttribute('data-ready', '1');
  }
  if (world && !world.getAttribute('data-ready')) {
    world.innerHTML = worldPeriods.map(function (p) {
      return '<div class="period-block" style="flex-grow:' + p.grow + '">' +
        '<span class="pb-name">' + esc(p.name) + '</span><span class="pb-years">' + esc(p.years) + '</span></div>';
    }).join('');
    world.setAttribute('data-ready', '1');
  }
  selectPeriod(atlasData.current);
}

function selectPeriod(id) {
  var period = atlasData.periods.filter(function (p) { return p.id === id; })[0] || atlasData.periods[4];
  atlasData.current = period.id;
  $$('#china-lane .period-block').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-period') === period.id); });
  var panel = $('#period-panel');
  if (panel) {
    panel.innerHTML =
      '<div class="period-kicker">当前坐标 · ' + esc(period.name) + '</div>' +
      '<h2>' + esc(period.name) + '</h2>' +
      '<span class="period-years">' + esc(period.years) + ' · 中国</span>' +
      '<p class="period-summary">' + esc(period.summary) + '</p>' +
      '<ul class="period-events">' + period.events.map(function (e) { return '<li><b>' + esc(e[0]) + '</b><span>' + esc(e[1]) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="period-stats"><div><strong>' + period.questions + '</strong><span>相关题</span></div><div><strong>' + period.practiced + '</strong><span>已练过</span></div><div><strong>' + period.nodes.length + '</strong><span>可探索地点</span></div></div>' +
      '<button class="btn btn-primary full" type="button" data-action="practice-period"><span>练这个时期</span><svg class="icon"><use href="#i-arrow"/></svg></button>';
  }
  var mapTitle = $('#atlas-map-title');
  if (mapTitle) mapTitle.textContent = period.name + ' · 城市与交通网络';
  var stage = $('#atlas-map-nodes');
  if (stage) {
    stage.innerHTML = period.nodes.map(function (name) {
      var node = atlasData.nodes[name];
      if (!node) return '';
      return '<button class="map-node" type="button" data-node="' + esc(name) + '" style="--x:' + node.x + ';--y:' + node.y + '">' +
        '<i></i><span>' + esc(name) + '</span><small>' + esc(node.meta.split(' · ')[0]) + '</small></button>';
    }).join('');
  }
  var note = $('#node-note');
  if (note) note.innerHTML = '<div class="node-note-empty">点一个城市，看看它和题目的关系。每个节点都有一条史料和一组可练的题。</div>';
  if (period.nodes.length) selectNode(period.nodes[0]);
}

function selectNode(name) {
  var node = atlasData.nodes[name];
  if (!node) return;
  $$('.map-node').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-node') === name); });
  var note = $('#node-note');
  if (note) {
    note.innerHTML =
      '<div><div class="node-coord">' + esc(node.meta) + ' · 相关题 ' + node.related + '</div><h3>' + esc(node.title) + '</h3>' +
      '<p>「' + esc(node.quote) + '」<br><span style="font-size:9px;color:#8f9d91">' + esc(node.source) + '</span></p></div>' +
      '<button class="btn btn-primary" type="button" data-action="practice-node" data-qindex="' + node.qIndex + '"><span>练这个节点</span><svg class="icon"><use href="#i-arrow"/></svg></button>';
  }
}

/* ============================================================
   REVIEW — error as a to-do, with cause + coordinate
   ============================================================ */

function renderReview() {
  var list = $('#review-list');
  if (!list) return;
  var items = reviewItems.filter(function (item) { return reviewFilter === 'all' || item.status === reviewFilter; });
  var todo = reviewItems.filter(function (i) { return i.status === 'todo'; });
  var mastered = reviewItems.filter(function (i) { return i.status === 'mastered'; });
  $('#filter-todo-count').textContent = todo.length;
  $('#filter-mastered-count').textContent = mastered.length;
  $('#review-due-count').textContent = todo.length;
  var startLabel = $('#review-start-label');
  if (startLabel) startLabel.textContent = todo.length ? '开始今天 ' + todo.length + ' 题' : '今天已经清空';
  $$('.filter-chip').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-filter') === reviewFilter); });
  if (!items.length) {
    list.innerHTML = '<div class="review-empty"><strong>这一栏清空了。</strong><p>去时空图谱找一条新线索，或者换一个筛选条件。</p><a class="btn btn-ghost" href="#atlas">去时空图谱</a></div>';
    return;
  }
  list.innerHTML = items.map(function (item) {
    var mastered = item.status === 'mastered';
    return '<article class="review-item" data-id="' + item.id + '">' +
      '<div class="review-item-main">' +
        '<div class="review-tags"><span class="tag-topic">' + esc(item.topic) + '</span>' +
          '<span class="status-tag ' + (mastered ? 'mastered' : 'todo') + '">' + (mastered ? '已掌握' : '待订正') + '</span>' +
          '<span>错 ' + item.count + ' 次</span><span>上次 · ' + esc(item.last) + '</span><span>错因 · ' + esc(item.cause) + '</span></div>' +
        '<h3 class="review-stem">' + esc(item.stem) + '</h3>' +
        '<div class="review-answer"><span>你选 <b class="wrong-answer">' + esc(item.selected) + '</b></span><span>正确 <b>' + esc(item.answer) + '</b></span><span>同一坐标还有 3 道变式</span></div>' +
      '</div>' +
      '<div class="review-side"><span class="review-count">' + (mastered ? '已验证 · 上周' : '预计 3 分钟') + '</span>' +
        '<div class="review-actions">' +
          '<button class="mini-btn primary" type="button" data-action="retry-review" data-qindex="' + item.qIndex + '">重练</button>' +
          (mastered ? '<button class="mini-btn" type="button" data-action="restore-review" data-id="' + item.id + '">撤销</button>' : '<button class="mini-btn" type="button" data-action="master-review" data-id="' + item.id + '">已掌握</button>') +
        '</div>' +
      '</div>' +
    '</article>';
  }).join('');
}

function markReviewMastered(id) {
  var item = reviewItems.filter(function (i) { return i.id === id; })[0];
  if (!item) return;
  item.status = 'mastered';
  item.last = '刚刚';
  renderReview();
  toast('已移入「已掌握」。7 天后会用同坐标的新题再验证一次。');
}
function restoreReview(id) {
  var item = reviewItems.filter(function (i) { return i.id === id; })[0];
  if (!item) return;
  item.status = 'todo';
  renderReview();
  toast('已放回「待订正」。');
}
function startReview() {
  var todo = reviewItems.filter(function (i) { return i.status === 'todo'; });
  if (!todo.length) { toast('今天的错题已经清空，去时空图谱找一条新线索吧。'); return; }
  startQueue(todo.map(function (i) { return i.qIndex; }), 'review');
  navigate('practice');
}

/* ============================================================
   REPORT — one diagnosis, three actions, evidence below
   ============================================================ */

function renderReport() {
  setReportView(reportView);
}

function setReportView(view) {
  reportView = view;
  var student = $('#report-student');
  var parent = $('#report-parent');
  if (!student || !parent) return;
  student.hidden = view !== 'student';
  parent.hidden = view !== 'parent';
  $$('[data-report-view]').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-report-view') === view); });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showStarNote(name) {
  var note = $('#star-note');
  if (!note) return;
  note.textContent = starNotes[name] || '这个考点还在积累样本，先别急着下结论。';
  $$('.star').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-star') === name); });
}

function openDenominator() {
  openDetail('数据口径 · 可解释', '为什么是 67%？',
    '<p>本周共 12 次已评分作答，其中 8 次正确，所以评分正确率是 8 / 12 = 67%。</p>' +
    '<div class="detail-rule">练习 8 次 + 考试 4 次 = 12 次。未作答的考试题按错误计入可评分题；缺答案题不参与评分。</div>' +
    '<div class="detail-rule">「新题首答 5 / 7」只统计第一次遇到的不同题，不把重复练原题算进去。这样能区分「记住答案」和「真的会了」。</div>');
}

/* ============================================================
   SHARE / PRINT / PROFILE
   ============================================================ */

function shareReport() {
  var text = '时野 · 林见夏本周学习简报：城市与商业 40% → 75%，下一步补「坊市制」的原因与表现。';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text + ' ' + location.href).then(function () { toast('简报摘要已复制，可以发给家长。'); }).catch(function () { toast('复制失败，请手动选择文本。'); });
  } else {
    toast('简报摘要：' + text);
  }
}

/* ============================================================
   EVENTS
   ============================================================ */

document.addEventListener('click', function (e) {
  var t = e.target;
  var overlay = $('#detail-overlay');
  if (overlay && !overlay.hidden && t === overlay) { closeDetail(); return; }

  var nav = t.closest ? t.closest('[data-nav]') : null;
  if (nav) return;

  var start = t.closest ? t.closest('[data-start-practice]') : null;
  if (start) {
    e.preventDefault();
    startPractice(parseInt(start.getAttribute('data-start-practice'), 10) || 0);
    navigate('practice');
    return;
  }

  var period = t.closest ? t.closest('[data-period]') : null;
  if (period) {
    var pid = period.getAttribute('data-period');
    if (period.closest('#china-lane')) {
      selectPeriod(pid);
      var mapPanel = $('.atlas-map-panel');
      if (mapPanel) mapPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      var map = { '先秦': 'preqin', '秦汉': 'qinhan', '魏晋': 'weijin', '隋唐': 'suitang', '宋': 'song', '明清': 'qing' };
      atlasData.current = map[pid] || 'song';
      navigate('atlas');
    }
    return;
  }

  var node = t.closest ? t.closest('[data-node]') : null;
  if (node) { selectNode(node.getAttribute('data-node')); return; }

  var star = t.closest ? t.closest('[data-star]') : null;
  if (star) { showStarNote(star.getAttribute('data-star')); return; }

  var opt = t.closest ? t.closest('[data-option]') : null;
  if (opt && practice.active && !practice.done) { selectOption(opt.getAttribute('data-option')); return; }

  var conf = t.closest ? t.closest('[data-confidence]') : null;
  if (conf && practice.active && !practice.done) { setConfidence(conf.getAttribute('data-confidence')); return; }

  var cause = t.closest ? t.closest('[data-cause]') : null;
  if (cause) {
    practice.cause = cause.getAttribute('data-cause');
    renderQuestion();
    toast('已记录错因：' + practice.cause + '。系统会优先推同类题。');
    return;
  }

  var filter = t.closest ? t.closest('[data-filter]') : null;
  if (filter) { reviewFilter = filter.getAttribute('data-filter'); renderReview(); return; }

  var viewBtn = t.closest ? t.closest('[data-report-view]') : null;
  if (viewBtn) { setReportView(viewBtn.getAttribute('data-report-view')); return; }

  var actionEl = t.closest ? t.closest('[data-action]') : null;
  if (!actionEl) return;
  var action = actionEl.getAttribute('data-action');

  if (action === 'submit-answer') { submitAnswer(); return; }
  if (action === 'next-question') { nextQuestion(); return; }
  if (action === 'retry-review') {
    var qi = parseInt(actionEl.getAttribute('data-qindex'), 10);
    startQueue([isNaN(qi) ? 0 : qi], 'review');
    navigate('practice');
    return;
  }
  if (action === 'master-review') { markReviewMastered(actionEl.getAttribute('data-id')); return; }
  if (action === 'restore-review') { restoreReview(actionEl.getAttribute('data-id')); return; }
  if (action === 'start-review') { startReview(); return; }
  if (action === 'practice-period') {
    var idx = atlasData.current === 'ming' || atlasData.current === 'qing' ? 7 : 0;
    startPractice(idx);
    navigate('practice');
    return;
  }
  if (action === 'practice-node') {
    var nq = parseInt(actionEl.getAttribute('data-qindex'), 10);
    startPractice(isNaN(nq) ? 0 : nq);
    navigate('practice');
    return;
  }
  if (action === 'summary-report') { reportView = 'student'; navigate('report'); return; }
  if (action === 'summary-review') { navigate('review'); return; }
  if (action === 'summary-home') { navigate('today'); return; }
  if (action === 'summary-restart') { startPractice(0); return; }
  if (action === 'practice-weak') { startPractice(6); navigate('practice'); return; }
  if (action === 'open-atlas-song') { atlasData.current = 'song'; navigate('atlas'); return; }
  if (action === 'review') { navigate('review'); return; }
  if (action === 'parent-brief') {
    reportView = 'parent';
    if (routeName() === 'report') { setReportView('parent'); }
    else { navigate('report'); setTimeout(function () { setReportView('parent'); }, 30); }
    return;
  }
  if (action === 'streak') { toast('连续 6 天：周五到周三，共 12 次作答。今天只差这一条路线。'); return; }
  if (action === 'profile') { toast('林见夏 · 七年级上 · 家长已绑定 · 本周已练 6 天'); return; }
  if (action === 'print') { window.print(); return; }
  if (action === 'share') { shareReport(); return; }
  if (action === 'assign-week') { toast('已生成下周任务草稿：6 道坊市制辨析 + 2 个时间轴节点。'); return; }
  if (action === 'show-denominator') { openDenominator(); return; }
  if (action === 'zoom-evidence') {
    var q = questions[practice.index];
    openDetail('史料与地图 · 放大', q.coordinate, '<div style="margin:10px 0 18px;border:1px solid var(--line);border-radius:10px;overflow:hidden">' + evidenceMap(q) + '</div><p>「' + esc(q.quote) + '」<br><span style="font-size:10px;color:var(--muted)">' + esc(q.source) + '</span></p><div class="detail-rule">' + esc(q.hint) + '</div>');
    return;
  }
  if (action === 'close-detail') { closeDetail(); return; }
});

document.addEventListener('keydown', function (e) {
  var modal = $('#detail-overlay');
  if (e.key === 'Tab' && modal && !modal.hidden) {
    var focusables = $$('#detail-overlay button, #detail-overlay a[href], #detail-overlay input, #detail-overlay [tabindex]:not([tabindex="-1"])').filter(function (el) { return el.offsetParent !== null; });
    if (focusables.length) {
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  if (e.key === 'Escape') {
    var overlay = $('#detail-overlay');
    if (overlay && !overlay.hidden) { closeDetail(); return; }
    if (routeName() === 'practice') { navigate('today'); return; }
  }
  if (routeName() !== 'practice' || practice.done) return;
  var tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  var k = e.key.toUpperCase();
  if (['A', 'B', 'C', 'D'].indexOf(k) !== -1) {
    e.preventDefault();
    selectOption(k);
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    if (!practice.submitted) submitAnswer();
    else nextQuestion();
  }
});

window.addEventListener('hashchange', function () {
  showRoute(routeName());
});

document.addEventListener('DOMContentLoaded', function () {
  var cont = document.querySelector('.continue-panel .text-link');
  if (cont) cont.setAttribute('data-start-practice', '1');
  if (!location.hash) location.hash = 'today';
  showRoute(routeName());
});


