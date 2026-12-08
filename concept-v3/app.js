/* ============================================================
   课脉 KEMAI — institution / teacher workspace prototype
   Vanilla JS. No build step. Demo data only.
   ============================================================ */

var classes = [
  {
    id: 'c1', name: '初二（1）班', term: '2026 秋季 · 中国古代史', teacher: '周予安',
    schedule: '周二 / 周四 / 周五', color: 'coral', total: 32, avg: 72, completion: 86, risk: 3,
    trend: [64, 67, 70, 72],
    kps: ['城市与商业', '史料证据', '宋代生活', '坊市制', '海外贸易', '经济重心'],
    students: [
      { name: '陈一诺', initial: '陈', color: 'coral', mastery: 82, completion: 92, last: '2 天前', status: 'steady', values: [4,4,3,3,4,3] },
      { name: '林见夏', initial: '林', color: 'teal', mastery: 76, completion: 88, last: '今天', status: 'steady', values: [3,4,3,3,3,4] },
      { name: '周子墨', initial: '周', color: 'yellow', mastery: 71, completion: 80, last: '今天', status: 'watch', values: [3,3,2,3,3,3] },
      { name: '许星然', initial: '许', color: 'lilac', mastery: 68, completion: 75, last: '昨天', status: 'watch', values: [3,2,2,3,3,2] },
      { name: '王一帆', initial: '王', color: 'rose', mastery: 64, completion: 70, last: '2 天前', status: 'watch', values: [2,3,2,2,3,2] },
      { name: '赵清和', initial: '赵', color: 'green', mastery: 61, completion: 68, last: '3 天前', status: 'risk', values: [2,2,2,2,2,3] },
      { name: '沈知行', initial: '沈', color: 'coral', mastery: 58, completion: 62, last: '4 天前', status: 'risk', values: [2,2,1,2,2,2] },
      { name: '唐可欣', initial: '唐', color: 'teal', mastery: 55, completion: 58, last: '4 天前', status: 'risk', values: [1,2,2,1,2,2] },
      { name: '顾言', initial: '顾', color: 'yellow', mastery: 86, completion: 95, last: '今天', status: 'steady', values: [4,4,4,3,4,4] },
      { name: '苏晚', initial: '苏', color: 'lilac', mastery: 79, completion: 90, last: '昨天', status: 'steady', values: [3,4,3,4,3,3] }
    ]
  },
  {
    id: 'c2', name: '初一（3）班', term: '2026 秋季 · 中国古代史', teacher: '林若',
    schedule: '周一 / 周三 / 周五', color: 'teal', total: 28, avg: 64, completion: 78, risk: 5,
    trend: [58, 60, 62, 64],
    kps: ['秦汉统一', '郡县制', '丝绸之路', '史料证据', '汉武帝', '经济'],
    students: [
      { name: '李知微', initial: '李', color: 'teal', mastery: 78, completion: 90, last: '今天', status: 'steady', values: [4,3,3,4,3,3] },
      { name: '江晏', initial: '江', color: 'coral', mastery: 72, completion: 84, last: '昨天', status: 'steady', values: [3,3,3,3,3,3] },
      { name: '何田田', initial: '何', color: 'yellow', mastery: 66, completion: 78, last: '昨天', status: 'watch', values: [2,3,2,3,3,2] },
      { name: '方也', initial: '方', color: 'lilac', mastery: 63, completion: 72, last: '2 天前', status: 'watch', values: [2,2,3,2,2,3] },
      { name: '孟川', initial: '孟', color: 'rose', mastery: 59, completion: 66, last: '3 天前', status: 'risk', values: [2,2,2,2,2,2] },
      { name: '邵一', initial: '邵', color: 'green', mastery: 56, completion: 60, last: '4 天前', status: 'risk', values: [1,2,2,2,2,1] },
      { name: '徐嘉禾', initial: '徐', color: 'coral', mastery: 53, completion: 55, last: '4 天前', status: 'risk', values: [1,2,1,2,1,2] },
      { name: '安可', initial: '安', color: 'teal', mastery: 82, completion: 94, last: '今天', status: 'steady', values: [4,4,3,4,4,3] }
    ]
  },
  {
    id: 'c3', name: '初三冲刺班', term: '2026 秋季 · 中考专题', teacher: '周予安',
    schedule: '周二 / 周六', color: 'yellow', total: 24, avg: 81, completion: 92, risk: 2,
    trend: [76, 78, 80, 81],
    kps: ['中国近代史', '列强侵略', '辛亥革命', '新民主主义', '抗日战争', '史料证据'],
    students: [
      { name: '宋亦', initial: '宋', color: 'yellow', mastery: 91, completion: 100, last: '今天', status: 'steady', values: [4,4,4,4,4,4] },
      { name: '闻舟', initial: '闻', color: 'teal', mastery: 86, completion: 96, last: '今天', status: 'steady', values: [4,4,3,4,3,4] },
      { name: '白露', initial: '白', color: 'coral', mastery: 82, completion: 92, last: '昨天', status: 'steady', values: [3,4,3,4,3,3] },
      { name: '程野', initial: '程', color: 'lilac', mastery: 78, completion: 88, last: '昨天', status: 'steady', values: [3,3,3,3,3,4] },
      { name: '顾青', initial: '顾', color: 'green', mastery: 74, completion: 82, last: '2 天前', status: 'watch', values: [3,3,2,3,3,2] },
      { name: '余声', initial: '余', color: 'rose', mastery: 68, completion: 76, last: '3 天前', status: 'watch', values: [2,3,2,3,2,2] },
      { name: '许砚', initial: '许', color: 'yellow', mastery: 61, completion: 65, last: '4 天前', status: 'risk', values: [2,2,2,2,2,2] },
      { name: '沈迟', initial: '沈', color: 'teal', mastery: 57, completion: 58, last: '5 天前', status: 'risk', values: [2,1,2,2,1,2] }
    ]
  }
];

var schedule = [
  { time: '08:00', cells: [null, { cls: 'c2', topic: '秦汉统一', color: 'teal' }, null, { cls: 'c2', topic: '郡县制', color: 'teal' }, null] },
  { time: '10:20', cells: [{ cls: 'c1', topic: '宋代城市', color: 'coral' }, null, { cls: 'c1', topic: '城市与商业', color: 'coral' }, null, { cls: 'c3', topic: '近代史测', color: 'yellow' }] },
  { time: '14:00', cells: [null, { cls: 'c3', topic: '辛亥革命', color: 'yellow' }, null, { cls: 'c1', topic: '史料证据', color: 'coral' }, null] }
];

var assignments = [
  { id: 'a1', title: '宋代城市与商业 · 分层练习', cls: 'c1', due: '今天 18:00', total: 32, submitted: 28, graded: 12, avg: 76, status: 'grading', color: 'coral', questions: 18, minutes: 25 },
  { id: 'a2', title: '秦汉统一 · 基础巩固', cls: 'c2', due: '明天 20:00', total: 28, submitted: 20, graded: 0, avg: null, status: 'active', color: 'teal', questions: 15, minutes: 20 },
  { id: 'a3', title: '中国近代史 · 阶段测', cls: 'c3', due: '周五 18:00', total: 24, submitted: 24, graded: 24, avg: 84, status: 'done', color: 'yellow', questions: 25, minutes: 40 },
  { id: 'a4', title: '史料证据 · 专项', cls: 'c1', due: '上周五', total: 32, submitted: 32, graded: 32, avg: 79, status: 'done', color: 'lilac', questions: 12, minutes: 18 },
  { id: 'a5', title: '宋代生活 · 随堂测', cls: 'c1', due: '今天 11:05', total: 32, submitted: 32, graded: 32, avg: 82, status: 'done', color: 'rose', questions: 8, minutes: 10 }
];

var questions = [
  { id: 'q1', stem: '据《东京梦华录》，汴京虹桥「其桥无柱，皆以巨木虚架，饰以丹雘，宛如飞虹」。这则材料最能说明北宋（ ）', knowledge: '城市与商业', difficulty: '中', year: '2025 · 江西', usage: 128, hot: true },
  { id: 'q2', stem: '「夜市直至三更尽，才五更又复开张……如要闹去处，通晓不绝。」这段记载说明北宋汴京（ ）', knowledge: '城市与商业', difficulty: '易', year: '2024 · 安徽', usage: 96, hot: true },
  { id: 'q3', stem: '唐代长安实行坊市制，宋代汴京「店铺随处开设，夜市通晓不绝」。这一变化反映（ ）', knowledge: '坊市制', difficulty: '中', year: '2025 · 江苏', usage: 74, hot: false },
  { id: 'q4', stem: '宋朝在泉州、广州等港口设市舶司。它的主要职责是（ ）', knowledge: '海外贸易', difficulty: '易', year: '2023 · 福建', usage: 65, hot: false },
  { id: 'q5', stem: '北宋在四川出现「交子」，其直接原因是（ ）', knowledge: '宋代经济', difficulty: '中', year: '2024 · 四川', usage: 52, hot: false },
  { id: 'q6', stem: '《清明上河图》以长卷形式描绘汴京汴河两岸的市井生活。它的史料价值主要在于（ ）', knowledge: '史料证据', difficulty: '易', year: '2025 · 北京', usage: 88, hot: true },
  { id: 'q7', stem: '宋代城市中，瓦子、勾栏、茶坊、酒楼等场所增多。这主要说明（ ）', knowledge: '宋代生活', difficulty: '易', year: '2023 · 山东', usage: 43, hot: false },
  { id: 'q8', stem: '宋代经济重心南移，南方人口与赋税比重上升。下列最能支持这一结论的是（ ）', knowledge: '经济重心', difficulty: '难', year: '2024 · 湖北', usage: 31, hot: false }
];

var teachers = [
  { name: '周予安', initial: '周', color: 'coral', role: '教研组长', classes: ['初二（1）班', '初三冲刺班'], hours: 14, status: '在职' },
  { name: '林若', initial: '林', color: 'teal', role: '历史教师', classes: ['初一（3）班', '初二（1）班'], hours: 12, status: '在职' },
  { name: '陈默', initial: '陈', color: 'yellow', role: '历史教师', classes: ['初一（3）班', '初三冲刺班'], hours: 10, status: '在职' },
  { name: '许知远', initial: '许', color: 'lilac', role: '历史教师', classes: ['初二（1）班'], hours: 8, status: '在职' },
  { name: '顾清', initial: '顾', color: 'rose', role: '实习教师', classes: ['初一（3）班'], hours: 6, status: '待转正' },
  { name: '沈岚', initial: '沈', color: 'green', role: '历史教师', classes: ['初三冲刺班'], hours: 13, status: '在职' }
];

var assignmentDraft = { classId: 'c1', scope: ['城市与商业', '史料证据'], count: 10, due: '周五 18:00', selected: [] };
var basket = [];
var currentClassId = 'c1';
var assignmentFilter = 'all';
var currentRoute = 'workbench';

var pageTitles = { workbench: '工作台', classes: '班级', assignments: '作业', bank: '题库', team: '教师团队' };

function $(sel, root) { return (root || document).querySelector(sel); }
function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function classById(id) { return classes.filter(function (c) { return c.id === id; })[0] || classes[0]; }
function teacherInitial(name) { return name.charAt(0); }

function toast(message) {
  var el = $('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { el.classList.remove('is-visible'); }, 2800);
}

function routeName() {
  var h = (location.hash || '#workbench').replace(/^#/, '');
  return pageTitles[h] ? h : 'workbench';
}
function navigate(route) {
  if (location.hash === '#' + route) showRoute(route);
  else location.hash = route;
}
function showRoute(route) {
  currentRoute = route;
  $$('.screen').forEach(function (s) { s.classList.toggle('is-visible', s.getAttribute('data-screen') === route); });
  $$('[data-route]').forEach(function (b) {
    var active = b.getAttribute('data-route') === route;
    b.classList.toggle('is-active', active);
    if (active) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  var title = $('#pageTitle');
  if (title) title.textContent = pageTitles[route] || '工作台';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (route === 'workbench') renderWorkbench();
  if (route === 'classes') renderClasses();
  if (route === 'assignments') renderAssignments();
  if (route === 'bank') renderBank();
  if (route === 'team') renderTeam();
}

function openDrawer(html, title) {
  var overlay = $('#overlay');
  var drawer = $('#drawer');
  drawer.innerHTML = '<div class="drawer-head"><div><h2 id="drawerTitle">' + esc(title) + '</h2></div><button class="drawer-close" type="button" data-action="close-drawer" aria-label="关闭"><svg class="icon"><use href="#i-close"/></svg></button></div>' + html;
  overlay.hidden = false;
  document.body.classList.add('is-locked');
  var close = $('.drawer-close');
  if (close) close.focus();
}
function closeDrawer() {
  $('#overlay').hidden = true;
  document.body.classList.remove('is-locked');
}
function openModal(html) {
  $('#modal').innerHTML = html;
  $('#modalOverlay').hidden = false;
  document.body.classList.add('is-locked');
  var focus = $('#modal .modal-focus');
  if (focus) focus.focus();
}
function closeModal() {
  $('#modalOverlay').hidden = true;
  document.body.classList.remove('is-locked');
}

/* ============================================================
   WORKBENCH
   ============================================================ */

function sparkline(values) {
  var max = Math.max.apply(null, values), min = Math.min.apply(null, values);
  var range = max - min || 1;
  var pts = values.map(function (v, i) {
    var x = 4 + i * (62 / (values.length - 1));
    var y = 22 - ((v - min) / range) * 16;
    return x.toFixed(1) + ',' + y.toFixed(1);
  }).join(' ');
  return '<svg class="sparkline" viewBox="0 0 70 26" aria-hidden="true"><path d="M' + pts.replace(/ /g, ' L') + '" /></svg>';
}

function renderWorkbench() {
  var dots = $('#pulseDots');
  if (dots) {
    var html = '';
    for (var i = 0; i < 32; i++) {
      var cls = i < 3 ? 'risk' : 'online';
      html += '<span class="' + cls + '" title="学生 ' + (i + 1) + (i < 3 ? ' · 需要关注' : '') + '"></span>';
    }
    dots.innerHTML = html;
  }

  var rows = $('#classPulseRows');
  if (rows) {
    rows.innerHTML = classes.map(function (c) {
      return '<button class="pulse-row" type="button" data-class-id="' + c.id + '">' +
        '<span class="pulse-class"><i class="class-dot ' + c.color + '"></i><span><strong>' + esc(c.name) + '</strong><small>' + esc(c.teacher) + ' · ' + c.total + ' 人</small></span></span>' +
        '<span class="mastery-cell"><span class="mini-bar"><i style="width:' + c.avg + '%;background:' + (c.color === 'teal' ? 'var(--teal)' : c.color === 'yellow' ? 'var(--yellow)' : 'var(--coral)') + '"></i></span><b>' + c.avg + '%</b></span>' +
        '<span>' + c.completion + '%</span>' +
        '<span><span class="risk-num ' + (c.risk === 0 ? 'zero' : '') + '">' + c.risk + '</span></span>' +
        '<span>' + sparkline(c.trend) + '</span>' +
        '<svg class="icon" style="width:14px;height:14px;color:var(--muted-2)"><use href="#i-chevron"/></svg>' +
      '</button>';
    }).join('');
  }

  var grid = $('#scheduleGrid');
  if (grid) {
    var days = ['周一', '周二', '周三', '周四', '周五'];
    var out = '<span class="schedule-time"></span>' + days.map(function (d) { return '<span class="schedule-day">' + d + '</span>'; }).join('');
    schedule.forEach(function (row) {
      out += '<span class="schedule-time">' + esc(row.time) + '</span>';
      row.cells.forEach(function (cell) {
        if (!cell) { out += '<div class="schedule-cell empty"></div>'; return; }
        var c = classById(cell.cls);
        out += '<button class="schedule-cell ' + cell.color + '" type="button" data-class-id="' + cell.cls + '"><strong>' + esc(c.name.replace('班', '')) + '</strong><small>' + esc(cell.topic) + '</small></button>';
      });
    });
    grid.innerHTML = out;
  }

  var attention = $('#attentionList');
  if (attention) {
    var atRisk = [];
    classes.forEach(function (c) {
      c.students.forEach(function (s) { if (s.status === 'risk') atRisk.push({ cls: c, student: s }); });
    });
    atRisk = atRisk.slice(0, 3);
    attention.innerHTML = atRisk.map(function (item) {
      return '<div class="attention-row">' +
        '<span class="avatar avatar-' + item.student.color + '">' + esc(item.student.initial) + '</span>' +
        '<span class="attention-copy"><strong>' + esc(item.student.name) + ' · ' + esc(item.cls.name) + '</strong><small>最近一次作业 ' + item.student.completion + '% · 上次活跃 ' + esc(item.student.last) + '</small></span>' +
        '<span class="attention-reason">连续 2 次低于 60%</span>' +
        '<button class="attention-action" type="button" data-action="open-student" data-name="' + esc(item.student.name) + '" data-class="' + item.cls.id + '">看学情</button>' +
      '</div>';
    }).join('');
  }
}

/* ============================================================
   CLASSES
   ============================================================ */

function renderClasses() {
  var pills = $('#classPills');
  if (pills) {
    pills.innerHTML = classes.map(function (c) {
      return '<button class="class-pill ' + (c.id === currentClassId ? 'is-active' : '') + '" type="button" role="tab" aria-selected="' + (c.id === currentClassId) + '" data-class-id="' + c.id + '"><i class="class-dot ' + c.color + '"></i>' + esc(c.name) + '</button>';
    }).join('');
  }
  var c = classById(currentClassId);
  var name = $('#className'), term = $('#classTerm'), desc = $('#classDesc');
  if (name) name.textContent = c.name;
  if (term) term.textContent = c.term;
  if (desc) desc.textContent = c.total + ' 名学生 · 任课教师 ' + c.teacher + ' · ' + c.schedule;

  var stats = $('#classStats');
  if (stats) {
    stats.innerHTML =
      '<div class="summary-stat"><strong>' + c.total + '</strong><span>学生人数</span><small>本周活跃 ' + Math.round(c.total * .9) + ' 人</small></div>' +
      '<div class="summary-stat"><strong>' + c.avg + '%</strong><span>平均掌握</span><small>较上周 +' + (c.trend[3] - c.trend[2]) + '%</small></div>' +
      '<div class="summary-stat"><strong>' + c.completion + '%</strong><span>作业完成</span><small>最近一次作业</small></div>' +
      '<div class="summary-stat"><strong>' + c.risk + '</strong><span>需关注</span><small>连续两次低于 60%</small></div>';
  }

  renderHeatmap(c);
  renderWeak(c);
  renderTrend(c);
  renderStudents(c);
  renderClassAssignments(c);
}

function heatClass(v) { return v === 4 ? 'heat-4' : v === 3 ? 'heat-3' : v === 2 ? 'heat-2' : 'heat-1'; }

function renderHeatmap(c) {
  var el = $('#heatmap');
  if (!el) return;
  var head = '<table><thead><tr><th>学生</th>' + c.kps.map(function (k) { return '<th>' + esc(k) + '</th>'; }).join('') + '</tr></thead><tbody>';
  var body = c.students.map(function (s) {
    return '<tr><td><span class="student-cell"><span class="avatar avatar-' + s.color + '">' + esc(s.initial) + '</span><span><strong>' + esc(s.name) + '</strong></span></span></td>' +
      s.values.map(function (v, i) {
        return '<td><button class="heat-cell ' + heatClass(v) + '" type="button" data-action="open-student" data-name="' + esc(s.name) + '" data-class="' + c.id + '" title="' + esc(s.name) + ' · ' + esc(c.kps[i]) + ' · ' + (v * 25) + '%" aria-label="' + esc(s.name) + ' · ' + esc(c.kps[i]) + ' · ' + (v * 25) + '%"></button></td>';
      }).join('') + '</tr>';
  }).join('');
  el.innerHTML = head + body + '</tbody></table>';
}

function renderWeak(c) {
  var el = $('#weakList');
  if (!el) return;
  var weak = c.kps.map(function (k, i) {
    var total = 0, low = 0;
    c.students.forEach(function (s) { total += s.values[i]; if (s.values[i] <= 2) low++; });
    return { k: k, avg: total / c.students.length, low: low };
  }).sort(function (a, b) { return a.avg - b.avg; }).slice(0, 4);
  el.innerHTML = weak.map(function (w, i) {
    return '<div class="weak-row"><div class="weak-row-head"><strong>' + esc(w.k) + '</strong><span>未掌握 ' + w.low + ' 人</span></div><div class="weak-bar"><i style="width:' + ((1 - w.avg / 4) * 100) + '%"></i></div></div>';
  }).join('');
}

function renderTrend(c) {
  var el = $('#trendChart');
  if (!el) return;
  var max = Math.max.apply(null, c.trend);
  el.innerHTML = c.trend.map(function (v) { return '<i style="height:' + Math.round((v / max) * 100) + '%"></i>'; }).join('');
}

function statusTag(status) {
  if (status === 'risk') return '<span class="status-tag risk">需关注</span>';
  if (status === 'watch') return '<span class="status-tag watch">观察</span>';
  return '<span class="status-tag steady">稳定</span>';
}

function renderStudents(c) {
  var body = $('#studentTableBody');
  if (!body) return;
  body.innerHTML = c.students.slice().sort(function (a, b) { return a.mastery - b.mastery; }).map(function (s) {
    return '<tr><td><span class="student-cell"><span class="avatar avatar-' + s.color + '">' + esc(s.initial) + '</span><span><strong>' + esc(s.name) + '</strong><small>' + esc(c.name) + '</small></span></span></td>' +
      '<td><span class="mastery-cell"><span class="mini-bar"><i style="width:' + s.mastery + '%;background:' + (s.mastery < 60 ? 'var(--coral)' : 'var(--teal)') + '"></i></span><b>' + s.mastery + '%</b></span></td>' +
      '<td>' + s.completion + '%</td>' +
      '<td>' + esc(s.last) + '</td>' +
      '<td>' + statusTag(s.status) + '</td>' +
      '<td><button class="mini-action" type="button" data-action="open-student" data-name="' + esc(s.name) + '" data-class="' + c.id + '">看学情</button></td></tr>';
  }).join('');
}

function renderClassAssignments(c) {
  var el = $('#classAssignmentList');
  if (!el) return;
  var list = assignments.filter(function (a) { return a.cls === c.id; }).slice(0, 4);
  if (!list.length) { el.innerHTML = '<div class="empty-basket" style="margin:14px 20px">还没有作业记录。点击右上角布置第一次作业。</div>'; return; }
  el.innerHTML = list.map(function (a) {
    var pct = a.total ? Math.round(a.submitted / a.total * 100) : 0;
    return '<div class="class-assignment-row"><span class="assignment-ico ' + (a.color === 'coral' ? '' : a.color) + '"><svg class="icon"><use href="#i-clipboard"/></svg></span><span><strong>' + esc(a.title) + '</strong><small>' + esc(a.due) + ' · ' + a.questions + ' 题</small></span><span class="class-assignment-progress"><i style="width:' + pct + '%"></i></span><span style="font-size:9px;color:var(--muted)">' + a.submitted + '/' + a.total + ' 已交</span><button class="mini-action" type="button" data-action="grade" data-id="' + a.id + '">查看</button></div>';
  }).join('');
}

function selectClass(id) {
  currentClassId = id;
  renderClasses();
  if (currentRoute !== 'classes') navigate('classes');
}

function setClassTab(tab) {
  $$('.tab').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-class-tab') === tab); });
  ['overview', 'students', 'assignments'].forEach(function (t) {
    var el = $('#classTab-' + t);
    if (el) el.hidden = t !== tab;
  });
}

/* ============================================================
   ASSIGNMENTS
   ============================================================ */

function statusForAssignment(a) {
  if (a.status === 'done') return '<span class="status-tag steady">已完成</span>';
  if (a.status === 'grading') return '<span class="status-tag watch">待批改</span>';
  return '<span class="status-tag pending">进行中</span>';
}

function renderAssignments() {
  var el = $('#assignmentList');
  if (!el) return;
  var list = assignments.filter(function (a) { return assignmentFilter === 'all' || a.status === assignmentFilter; });
  if (!list.length) {
    el.innerHTML = '<div class="panel" style="padding:40px;text-align:center"><strong style="font-size:15px">这个筛选下还没有作业</strong><p style="font-size:11px;color:var(--muted)">换一个筛选，或新建一次作业。</p><button class="btn btn-primary" data-action="new-assignment">新建作业</button></div>';
    return;
  }
  el.innerHTML = list.map(function (a) {
    var c = classById(a.cls);
    var pct = a.total ? Math.round(a.submitted / a.total * 100) : 0;
    return '<div class="assignment-row">' +
      '<div class="assignment-main"><span class="assignment-ico ' + (a.color === 'coral' ? '' : a.color) + '"><svg class="icon"><use href="#i-clipboard"/></svg></span><div><strong>' + esc(a.title) + '</strong><small>' + esc(c.name) + ' · ' + esc(a.due) + ' · ' + a.questions + ' 题</small></div></div>' +
      '<div class="assignment-cell"><b>' + a.submitted + '/' + a.total + '</b><span>已提交</span></div>' +
      '<div class="assignment-cell"><b>' + (a.avg == null ? '—' : a.avg) + '</b><span>平均分</span></div>' +
      '<div class="assignment-progress"><span class="mini-bar"><i style="width:' + pct + '%;background:' + (a.status === 'done' ? 'var(--green)' : 'var(--teal)') + '"></i></span><small style="font-size:8px;color:var(--muted)">' + a.graded + '/' + a.total + ' 已批</small></div>' +
      '<div class="assignment-actions">' + statusForAssignment(a) + '<button class="mini-action primary" type="button" data-action="' + (a.status === 'grading' ? 'grade' : 'view-assignment') + '" data-id="' + a.id + '">' + (a.status === 'grading' ? '去批改' : '查看') + '</button></div>' +
    '</div>';
  }).join('');
}

function assignmentStepBar(step) {
  return '<div class="step-bar">' + [1, 2, 3].map(function (n) { return '<span class="step ' + (n <= step ? 'done' : '') + '"></span>'; }).join('') + '</div>';
}

function openAssignmentDrawer(step) {
  var s = step || 1;
  var d = assignmentDraft;
  if (!d.classId) d.classId = currentClassId;
  if (!d.selected.length) d.selected = questions.slice(0, 6).map(function (q) { return q.id; });
  var body = '';
  if (s === 1) {
    body = assignmentStepBar(1) +
      '<div class="drawer-body"><p style="color:var(--muted);margin:0 0 16px">先确定练什么、练多久。系统会按班级薄弱点推荐题目。</p>' +
      '<div class="field"><label for="draftClass">班级</label><select id="draftClass" data-draft-class>' + classes.map(function (c) { return '<option value="' + c.id + '"' + (c.id === d.classId ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><span>覆盖范围</span><div class="option-grid">' + ['城市与商业','史料证据','宋代生活','坊市制','海外贸易','经济重心'].map(function (k) { return '<label class="option-pill"><input type="checkbox" data-scope value="' + esc(k) + '"' + (d.scope.indexOf(k) !== -1 ? ' checked' : '') + '>' + esc(k) + '</label>'; }).join('') + '</div><small>建议选 1–3 个，题量控制在 20 分钟内。</small></div>' +
      '<div class="field"><span>题量</span><div class="segmented" style="align-self:flex-start">' + [10, 15, 20].map(function (n) { return '<button type="button" class="' + (d.count === n ? 'is-active' : '') + '" data-count="' + n + '">' + n + ' 题</button>'; }).join('') + '</div></div>' +
      '<div class="field"><label for="draftDue">截止时间</label><input id="draftDue" data-due value="' + esc(d.due) + '" placeholder="例如：周五 18:00"></div>' +
      '<div class="assignment-summary"><div><span>预计用时</span><strong>' + Math.max(10, d.count * 1.4).toFixed(0) + ' 分钟</strong></div><div><span>覆盖知识点</span><strong>' + d.scope.length + ' 个</strong></div><div><span>推荐依据</span><strong>班级薄弱点</strong></div></div></div>' +
      '<div class="drawer-foot"><button class="btn btn-soft" data-action="close-drawer">取消</button><button class="btn btn-primary" data-action="assignment-next" data-step="1">下一步<svg class="icon"><use href="#i-arrow"/></svg></button></div>';
  } else if (s === 2) {
    var selected = d.selected;
    body = assignmentStepBar(2) +
      '<div class="drawer-body"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px"><p style="margin:0;color:var(--muted);font-size:10px">已选 <strong id="pickCount" style="color:var(--ink)">' + selected.length + '</strong> 题 · 来自校本题库</p><button class="btn btn-soft small" type="button" data-action="recommend-questions"><svg class="icon"><use href="#i-spark"/></svg>智能推荐</button></div>' +
      '<div class="pick-list">' + questions.map(function (q) {
        var checked = selected.indexOf(q.id) !== -1;
        return '<label class="pick-item"><input type="checkbox" data-pick value="' + q.id + '"' + (checked ? ' checked' : '') + '><span><strong style="display:block;font-size:9px;margin-bottom:2px">' + esc(q.knowledge) + ' · ' + esc(q.difficulty) + '</strong>' + esc(q.stem) + '</span></label>';
      }).join('') + '</div>' +
      '<p style="font-size:8px;color:var(--muted-2);margin-top:9px">同一道题不会在同一份作业里重复出现。</p></div>' +
      '<div class="drawer-foot"><button class="btn btn-soft" data-action="assignment-back" data-step="2">上一步</button><button class="btn btn-primary" data-action="assignment-next" data-step="2">下一步<svg class="icon"><use href="#i-arrow"/></svg></button></div>';
  } else {
    var c = classById(d.classId);
    body = assignmentStepBar(3) +
      '<div class="drawer-body"><p style="color:var(--muted);margin:0 0 14px">确认后，学生会收到今日任务，家长端同步可见。</p>' +
      '<div class="assignment-summary" style="padding:18px"><div><span>班级</span><strong>' + esc(c.name) + '</strong></div><div><span>题目</span><strong>' + d.selected.length + ' 题</strong></div><div><span>覆盖范围</span><strong>' + d.scope.join('、') + '</strong></div><div><span>预计用时</span><strong>' + Math.max(10, d.count * 1.4).toFixed(0) + ' 分钟</strong></div><div><span>截止时间</span><strong>' + esc(d.due) + '</strong></div></div>' +
      '<div class="option-pill" style="margin-top:12px"><input type="checkbox" checked disabled>发布后同步到家长端</div></div>' +
      '<div class="drawer-foot"><button class="btn btn-soft" data-action="assignment-back" data-step="3">上一步</button><button class="btn btn-primary" data-action="publish-assignment">发布作业<svg class="icon"><use href="#i-check"/></svg></button></div>';
  }
  openDrawer(body, '新建作业 · ' + s + '/3');
}

function publishAssignment() {
  var d = assignmentDraft;
  var c = classById(d.classId);
  var newAssignment = {
    id: 'a' + (assignments.length + 1) + '-' + Date.now(),
    title: (d.scope[0] || '历史') + ' · 针对性练习',
    cls: d.classId,
    due: d.due || '本周五 18:00',
    total: c.total, submitted: 0, graded: 0, avg: null, status: 'active', color: c.color === 'teal' ? 'teal' : c.color === 'yellow' ? 'yellow' : 'coral',
    questions: d.selected.length, minutes: Math.max(10, d.count * 1.4)
  };
  assignments.unshift(newAssignment);
  closeDrawer();
  renderAssignments();
  renderClasses();
  toast('作业已发布到 ' + c.name + '：' + newAssignment.questions + ' 题，截止 ' + newAssignment.due);
}

function openGrading(id) {
  var a = assignments.filter(function (x) { return x.id === id; })[0];
  if (!a) return;
  var c = classById(a.cls);
  var students = c.students.slice(0, 5);
  var body = '<div class="drawer-body"><p style="color:var(--muted);margin:0 0 14px">' + esc(a.title) + ' · ' + esc(c.name) + ' · 已交 ' + a.submitted + '/' + a.total + '</p>' +
    '<div class="grade-list">' + students.map(function (s, i) {
      return '<button class="grade-student ' + (i === 0 ? 'is-active' : '') + '" type="button" data-grade-student="' + i + '"><span class="avatar avatar-' + s.color + '">' + esc(s.initial) + '</span><span><strong>' + esc(s.name) + '</strong><small>' + (i < 3 ? '已提交 · 待批' : '已提交') + '</small></span></button>';
    }).join('') + '</div>' +
    '<div class="grade-card" id="gradeCard"><div class="grade-question">' + esc(questions[0].stem) + '</div><div class="grade-answer"><span>学生答案</span><strong>B</strong><span class="grade-ok">正确</span></div><div class="field"><label>评分</label><div class="segmented" style="align-self:flex-start"><button class="is-active" type="button">10 分</button><button type="button">8 分</button><button type="button">6 分</button></div></div><div class="field"><label>教师评语（可选）</label><textarea placeholder="例如：材料读得很准，注意把结论收回到题干。"></textarea></div></div></div>' +
    '<div class="drawer-foot"><button class="btn btn-soft" data-action="close-drawer">取消</button><button class="btn btn-primary" data-action="save-grade" data-id="' + a.id + '">保存并下一个<svg class="icon"><use href="#i-arrow"/></svg></button></div>';
  openDrawer(body, '批改作业');
}

function saveGrade(id) {
  var a = assignments.filter(function (x) { return x.id === id; })[0];
  if (!a) return;
  a.graded = Math.min(a.total, a.graded + 1);
  if (a.graded >= a.total) { a.status = 'done'; a.avg = a.avg == null ? 78 : a.avg; }
  closeDrawer();
  renderAssignments();
  renderClasses();
  toast('已保存 1 份批改 · ' + a.graded + '/' + a.total);
}

/* ============================================================
   QUESTION BANK
   ============================================================ */

function renderBank() {
  var list = $('#questionList');
  if (!list) return;
  list.innerHTML = questions.map(function (q) {
    var checked = basket.indexOf(q.id) !== -1;
    return '<article class="question-card">' +
      '<button class="q-select ' + (checked ? 'checked' : '') + '" type="button" aria-label="' + (checked ? '取消选择' : '选择') + '题目" data-action="toggle-question" data-id="' + q.id + '"></button>' +
      '<div class="q-body"><div class="q-tags"><span class="q-tag hot">' + esc(q.knowledge) + '</span><span class="q-tag">' + esc(q.difficulty) + '</span>' + (q.hot ? '<span class="q-tag hot">高频错题</span>' : '') + '</div>' +
      '<p class="q-stem">' + esc(q.stem) + '</p>' +
      '<div class="q-meta"><span>' + esc(q.year) + '</span><span>使用 ' + q.usage + ' 次</span><span>单选</span></div></div>' +
      '<button class="q-add" type="button" data-action="toggle-question" data-id="' + q.id + '">' + (checked ? '已选' : '+ 加入') + '</button>' +
    '</article>';
  }).join('');
  renderBasket();
}

function renderBasket() {
  var count = $('#basketCount'), minutes = $('#basketMinutes'), list = $('#basketList');
  if (count) count.textContent = basket.length;
  if (minutes) minutes.textContent = Math.max(0, Math.round(basket.length * 1.4));
  if (!list) return;
  if (!basket.length) {
    list.innerHTML = '<div class="empty-basket">还没有选题。<br>从左侧加入，或让系统按薄弱点推荐。</div>';
    return;
  }
  list.innerHTML = basket.map(function (id) {
    var q = questions.filter(function (x) { return x.id === id; })[0];
    return '<div class="basket-item"><span>' + esc(q.knowledge) + ' · ' + esc(q.difficulty) + '<br><span style="color:var(--muted)">' + esc(q.stem.slice(0, 30)) + '…</span></span><button type="button" aria-label="移除" data-action="toggle-question" data-id="' + id + '">×</button></div>';
  }).join('');
}

function toggleQuestion(id) {
  var i = basket.indexOf(id);
  if (i === -1) basket.push(id); else basket.splice(i, 1);
  renderBank();
}

function openSmartPaper() {
  openModal('<h2>智能组卷</h2><p>根据初二（1）班的薄弱点，推荐一组 18 分钟内的题。</p>' +
    '<div class="field"><span>重点补什么</span><div class="option-grid">' + ['城市与商业','史料证据','坊市制','经济重心'].map(function (k, i) { return '<label class="option-pill"><input type="checkbox" checked data-smart-scope>' + k + '</label>'; }).join('') + '</div></div>' +
    '<div class="assignment-summary"><div><span>推荐题量</span><strong>6 题</strong></div><div><span>预计用时</span><strong>约 12 分钟</strong></div><div><span>覆盖</span><strong>3 个薄弱点</strong></div></div>' +
    '<div class="modal-actions"><button class="btn btn-soft" type="button" data-action="close-modal">取消</button><button class="btn btn-primary" type="button" data-action="generate-smart">生成组卷<svg class="icon"><use href="#i-spark"/></svg></button></div>');
}

function generateSmartPaper() {
  basket = ['q1', 'q2', 'q3', 'q5', 'q6', 'q8'];
  closeModal();
  renderBank();
  toast('已按薄弱点生成 6 题，已加入组卷篮');
}

/* ============================================================
   TEAM
   ============================================================ */

function renderTeam() {
  var stats = $('#teamStats');
  if (stats) {
    stats.innerHTML =
      '<div class="team-stat"><span>历史组教师</span><strong>12</strong><small>本周 3 位有调课</small></div>' +
      '<div class="team-stat"><span>在管班级</span><strong>18</strong><small>3 个年级 · 6 个班型</small></div>' +
      '<div class="team-stat"><span>在读学生</span><strong>426</strong><small>本周活跃 391 人</small></div>' +
      '<div class="team-stat"><span>待加入</span><strong>3</strong><small>已发出邀请</small></div>';
  }
  var rows = $('#teacherRows');
  if (rows) {
    rows.innerHTML = teachers.slice().sort(function (a, b) { return b.hours - a.hours; }).map(function (t) {
      return '<tr><td><span class="teacher-name"><span class="avatar avatar-' + t.color + '">' + esc(t.initial) + '</span><span><strong>' + esc(t.name) + '</strong><small>历史学科</small></span></span></td>' +
        '<td><span class="role-tag ' + (t.role === '教研组长' ? 'lead' : '') + '">' + esc(t.role) + '</span></td>' +
        '<td><span class="class-tags">' + (t.classes.length ? t.classes.map(function (n) { return '<span class="class-tag">' + esc(n) + '</span>'; }).join('') : '<span class="class-tag" style="background:var(--surface-3);color:var(--muted)">待分配</span>') + '</span></td>' +
        '<td><strong style="font-size:11px">' + t.hours + '</strong><span style="font-size:8px;color:var(--muted)"> 课时</span></td>' +
        '<td><span class="status-tag ' + (t.status === '在职' ? 'steady' : 'watch') + '">' + esc(t.status) + '</span></td>' +
        '<td><button class="mini-action" type="button" data-action="permissions" data-name="' + esc(t.name) + '">权限</button></td></tr>';
    }).join('');
  }
  var cards = $('#teacherCards');
  if (cards) {
    cards.innerHTML = teachers.slice().sort(function (a, b) { return b.hours - a.hours; }).map(function (t) {
      return '<div class="teacher-card"><span class="avatar avatar-' + t.color + '">' + esc(t.initial) + '</span><div><strong>' + esc(t.name) + ' <span class="role-tag ' + (t.role === '教研组长' ? 'lead' : '') + '">' + esc(t.role) + '</span></strong><small>' + (t.classes.length ? esc(t.classes.join(' · ')) : '待分配班级') + ' · ' + t.hours + ' 课时</small></div><span class="status-tag ' + (t.status === '在职' ? 'steady' : 'watch') + '">' + esc(t.status) + '</span><button class="mini-action" type="button" data-action="permissions" data-name="' + esc(t.name) + '">权限</button></div>';
    }).join('');
  }
  var bars = $('#workloadBars');
  if (bars) {
    var max = 16;
    bars.innerHTML = teachers.slice().sort(function (a, b) { return b.hours - a.hours; }).map(function (t) {
      return '<div class="workload-row"><div class="workload-head"><strong>' + esc(t.name) + '</strong><span>' + t.hours + ' 课时</span></div><div class="workload-bar"><i style="width:' + Math.round(t.hours / max * 100) + '%;background:' + (t.hours >= 13 ? 'var(--coral)' : 'var(--teal)') + '"></i></div></div>';
    }).join('');
  }
}

function inviteTeacherModal() {
  openModal('<h2 id="modalTitle">邀请教师</h2><p>邀请后会先进入“待加入”，分配班级和权限后生效。</p>' +
    '<div class="field"><label for="inviteName">姓名</label><input id="inviteName" class="modal-focus" placeholder="例如：林若"></div>' +
    '<div class="field"><label for="invitePhone">手机号</label><input id="invitePhone" placeholder="用于登录与通知"></div>' +
    '<div class="field"><label for="inviteRole">角色</label><select id="inviteRole"><option>历史教师</option><option>教研组长</option><option>实习教师</option></select></div>' +
    '<div class="modal-actions"><button class="btn btn-soft" type="button" data-action="close-modal">取消</button><button class="btn btn-primary" type="button" data-action="submit-invite">发送邀请</button></div>');
}

function submitInvite() {
  var name = ($('#inviteName') && $('#inviteName').value.trim()) || '新教师';
  var role = ($('#inviteRole') && $('#inviteRole').value) || '历史教师';
  teachers.push({ name: name, initial: name.charAt(0), color: 'lilac', role: role, classes: [], hours: 0, status: '待加入' });
  closeModal();
  renderTeam();
  toast('已向 ' + name + ' 发出邀请，待对方接受');
}

function openPermissions(name) {
  var t = teachers.filter(function (x) { return x.name === name; })[0];
  if (!t) return;
  openDrawer('<div class="drawer-body"><p style="color:var(--muted);margin:0 0 14px">' + esc(t.name) + ' · ' + esc(t.role) + ' · 本周 ' + t.hours + ' 课时</p>' +
    '<div class="field"><span>角色</span><div class="option-grid"><label class="option-pill"><input type="checkbox" checked>任课教师</label><label class="option-pill"><input type="checkbox" ' + (t.role === '教研组长' ? 'checked' : '') + '>教研组长</label><label class="option-pill"><input type="checkbox">机构管理员</label><label class="option-pill"><input type="checkbox">只读旁听</label></div></div>' +
    '<div class="field"><span>班级范围</span><div class="option-grid">' + classes.map(function (c) { return '<label class="option-pill"><input type="checkbox" ' + (t.classes.indexOf(c.name) !== -1 ? 'checked' : '') + '>' + esc(c.name) + '</label>'; }).join('') + '</div></div>' +
    '<div class="field"><span>敏感操作</span><label class="option-pill"><input type="checkbox" checked>可导出班级学情</label><label class="option-pill"><input type="checkbox">可删除题库内容</label></div></div>' +
    '<div class="drawer-foot"><button class="btn btn-soft" data-action="close-drawer">取消</button><button class="btn btn-primary" data-action="save-permissions" data-name="' + esc(t.name) + '">保存权限</button></div>', '教师权限 · ' + t.name);
}

function openStudent(name, classId) {
  var c = classById(classId);
  var s = c.students.filter(function (x) { return x.name === name; })[0];
  if (!s) return;
  var kpBars = c.kps.map(function (k, i) {
    return '<div class="weak-row"><div class="weak-row-head"><strong>' + esc(k) + '</strong><span>' + (s.values[i] * 25) + '%</span></div><div class="weak-bar"><i style="width:' + (s.values[i] * 25) + '%;background:' + (s.values[i] <= 2 ? 'var(--coral)' : 'var(--teal)') + '"></i></div></div>';
  }).join('');
  openDrawer('<div class="drawer-body"><div class="student-profile"><span class="avatar avatar-' + s.color + '" style="width:52px;height:52px;font-size:18px">' + esc(s.initial) + '</span><div><h3 style="font-size:18px;margin:0 0 2px">' + esc(s.name) + '</h3><p style="margin:0;color:var(--muted);font-size:10px">' + esc(c.name) + ' · 最近活跃 ' + esc(s.last) + '</p></div><span class="status-tag ' + (s.status === 'risk' ? 'risk' : s.status === 'watch' ? 'watch' : 'steady') + '">' + (s.status === 'risk' ? '需关注' : s.status === 'watch' ? '观察' : '稳定') + '</span></div>' +
    '<div class="profile-stats"><div><strong>' + s.mastery + '%</strong><span>平均掌握</span></div><div><strong>' + s.completion + '%</strong><span>作业完成</span></div><div><strong>' + (s.status === 'risk' ? '2' : '0') + '</strong><span>连续低分</span></div></div>' +
    '<h3 style="font-size:12px;margin:18px 0 4px">知识点掌握</h3>' + kpBars +
    '<div class="profile-note"><strong>建议动作</strong><p>' + (s.status === 'risk' ? '先发一条家长周报，再用 6 道「城市与商业」变式做一次个别练习。' : '保持当前节奏，下一次作业加 1 道证据类变式。') + '</p></div></div>' +
    '<div class="drawer-foot"><button class="btn btn-soft" data-action="send-report" data-name="' + esc(s.name) + '">发家长周报</button><button class="btn btn-primary" data-action="student-assign" data-name="' + esc(s.name) + '" data-class="' + c.id + '">布置个别作业</button></div>', '学生学情 · ' + s.name);
}

/* ============================================================
   SEARCH
   ============================================================ */

function openSearch() {
  openModal('<h2 id="modalTitle">搜索</h2><p>学生、班级、题目，一个入口。</p><input class="search-modal-input modal-focus" id="searchModalInput" placeholder="输入姓名、班级或知识点" aria-label="搜索"><div class="search-hints"><button type="button" data-action="search-pick" data-value="初二（1）班">初二（1）班</button><button type="button" data-action="search-pick" data-value="城市与商业">城市与商业</button><button type="button" data-action="search-pick" data-value="陈一诺">陈一诺</button></div><div class="modal-actions"><button class="btn btn-soft" type="button" data-action="close-modal">取消</button><button class="btn btn-primary" type="button" data-action="run-search">搜索</button></div>');
}

/* ============================================================
   EVENTS
   ============================================================ */

function stepOneFromDom() {
  var cls = $('#draftClass');
  if (cls) assignmentDraft.classId = cls.value;
  var scopes = $$('[data-scope]:checked').map(function (x) { return x.value; });
  if (scopes.length) assignmentDraft.scope = scopes;
  var due = $('#draftDue');
  if (due) assignmentDraft.due = due.value || assignmentDraft.due;
}

function runSearch() {
  var input = $('#searchModalInput');
  var q = input ? input.value.trim() : '';
  closeModal();
  if (!q) { toast('输入学生、班级或知识点再搜索'); return; }
  if (q.indexOf('初二') !== -1 || q.indexOf('班级') !== -1) { navigate('classes'); toast('已定位到初二（1）班'); return; }
  if (q.indexOf('陈一诺') !== -1) { openStudent('陈一诺', 'c1'); return; }
  navigate('bank');
  toast('找到 3 道与「' + q + '」相关的题');
}

function openAssignmentView(id) {
  var a = assignments.filter(function (x) { return x.id === id; })[0];
  if (!a) return;
  var c = classById(a.cls);
  var pct = a.total ? Math.round(a.submitted / a.total * 100) : 0;
  openDrawer('<div class="drawer-body"><div class="assignment-summary" style="padding:18px"><div><span>班级</span><strong>' + esc(c.name) + '</strong></div><div><span>截止</span><strong>' + esc(a.due) + '</strong></div><div><span>题目</span><strong>' + a.questions + ' 题</strong></div><div><span>提交</span><strong>' + a.submitted + ' / ' + a.total + '</strong></div><div><span>已批改</span><strong>' + a.graded + ' / ' + a.total + '</strong></div><div><span>平均分</span><strong>' + (a.avg == null ? '待批完' : a.avg) + '</strong></div></div>' +
    '<div class="weak-row" style="padding:8px 0 0"><div class="weak-row-head"><strong>提交进度</strong><span>' + pct + '%</span></div><div class="weak-bar"><i style="width:' + pct + '%"></i></div></div>' +
    '<div class="profile-note" style="margin-top:18px"><strong>班级共性</strong><p>「史料证据」错得最多：学生能找到材料，但容易把结论推得比材料更远。建议下节课用 2 道变式收束。</p></div></div>' +
    '<div class="drawer-foot"><button class="btn btn-soft" data-action="close-drawer">关闭</button><button class="btn btn-primary" data-action="grade" data-id="' + a.id + '">去批改<svg class="icon"><use href="#i-arrow"/></svg></button></div>', a.title);
}

document.addEventListener('click', function (e) {
  var t = e.target;
  var routeEl = t.closest ? t.closest('[data-route]') : null;
  if (routeEl) {
    closeDrawer(); closeModal();
    navigate(routeEl.getAttribute('data-route'));
    return;
  }
  var classEl = t.closest ? t.closest('[data-class-id]') : null;
  if (classEl && !t.closest('[data-action]')) {
    selectClass(classEl.getAttribute('data-class-id'));
    return;
  }
  var tabEl = t.closest ? t.closest('[data-class-tab]') : null;
  if (tabEl) { setClassTab(tabEl.getAttribute('data-class-tab')); return; }
  var filterEl = t.closest ? t.closest('[data-assignment-filter]') : null;
  if (filterEl) {
    assignmentFilter = filterEl.getAttribute('data-assignment-filter');
    $$('[data-assignment-filter]').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-assignment-filter') === assignmentFilter); });
    renderAssignments();
    return;
  }
  var countEl = t.closest ? t.closest('[data-count]') : null;
  if (countEl) {
    assignmentDraft.count = parseInt(countEl.getAttribute('data-count'), 10) || 10;
    openAssignmentDrawer(1);
    return;
  }
  var gradeStudent = t.closest ? t.closest('[data-grade-student]') : null;
  if (gradeStudent) {
    $$('.grade-student').forEach(function (b) { b.classList.toggle('is-active', b === gradeStudent); });
    return;
  }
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
  if (action === 'search-pick') {
    var inp = $('#searchModalInput'); if (inp) inp.value = actionEl.getAttribute('data-value');
    runSearch(); return;
  }
  if (action === 'new-assignment') { assignmentDraft.classId = currentClassId; assignmentDraft.selected = []; openAssignmentDrawer(1); return; }
  if (action === 'new-quiz') { toast('已发起 5 分钟随堂测：5 道题已推送到初二（1）班'); return; }
  if (action === 'enter-class') { selectClass('c1'); return; }
  if (action === 'export-class') { toast('已导出初二（1）班学情 CSV（演示）'); return; }
  if (action === 'open-student') { openStudent(actionEl.getAttribute('data-name'), actionEl.getAttribute('data-class')); return; }
  if (action === 'send-report') { closeDrawer(); toast('已生成家长周报，发送到家长微信（演示）'); return; }
  if (action === 'student-assign') { closeDrawer(); assignmentDraft.classId = actionEl.getAttribute('data-class') || currentClassId; assignmentDraft.selected = []; openAssignmentDrawer(1); return; }
  if (action === 'grade') { openGrading(actionEl.getAttribute('data-id')); return; }
  if (action === 'view-assignment') { openAssignmentView(actionEl.getAttribute('data-id')); return; }
  if (action === 'save-grade') { saveGrade(actionEl.getAttribute('data-id')); return; }
  if (action === 'assignment-next') {
    var step = parseInt(actionEl.getAttribute('data-step'), 10);
    if (step === 1) stepOneFromDom();
    if (step === 2) {
      assignmentDraft.selected = $$('[data-pick]:checked').map(function (x) { return x.value; });
      if (!assignmentDraft.selected.length) { toast('至少选 1 道题'); return; }
    }
    openAssignmentDrawer(step + 1);
    return;
  }
  if (action === 'assignment-back') {
    openAssignmentDrawer(parseInt(actionEl.getAttribute('data-step'), 10) - 1);
    return;
  }
  if (action === 'publish-assignment') { publishAssignment(); return; }
  if (action === 'recommend-questions') {
    assignmentDraft.selected = questions.slice(0, 6).map(function (q) { return q.id; });
    openAssignmentDrawer(2);
    toast('已按薄弱点推荐 6 题');
    return;
  }
  if (action === 'toggle-question') { toggleQuestion(actionEl.getAttribute('data-id')); return; }
  if (action === 'clear-basket') { basket = []; renderBank(); return; }
  if (action === 'basket-assign') {
    if (!basket.length) { toast('先加入几道题，再布置作业'); return; }
    assignmentDraft.selected = basket.slice();
    assignmentDraft.count = basket.length;
    openAssignmentDrawer(2);
    return;
  }
  if (action === 'smart-paper') { openSmartPaper(); return; }
  if (action === 'generate-smart') { generateSmartPaper(); return; }
  if (action === 'invite-teacher') { inviteTeacherModal(); return; }
  if (action === 'submit-invite') { submitInvite(); return; }
  if (action === 'permissions') { openPermissions(actionEl.getAttribute('data-name')); return; }
  if (action === 'save-permissions') { closeDrawer(); toast('权限已更新：' + actionEl.getAttribute('data-name')); return; }
  if (action === 'open-class') { selectClass(actionEl.getAttribute('data-class-id')); return; }
});

document.addEventListener('change', function (e) {
  var t = e.target;
  if (t.id === 'draftClass') { assignmentDraft.classId = t.value; return; }
  if (t.hasAttribute && t.hasAttribute('data-scope')) { assignmentDraft.scope = $$('[data-scope]:checked').map(function (x) { return x.value; }); return; }
  if (t.hasAttribute && t.hasAttribute('data-pick')) { assignmentDraft.selected = $$('[data-pick]:checked').map(function (x) { return x.value; }); var pc = $('#pickCount'); if (pc) pc.textContent = assignmentDraft.selected.length; return; }
  if (t.id === 'draftDue') { assignmentDraft.due = t.value; return; }
});

document.addEventListener('keydown', function (e) {
  var drawer = $('#overlay'), modal = $('#modalOverlay');
  if (e.key === 'Escape') {
    if (drawer && !drawer.hidden) { closeDrawer(); return; }
    if (modal && !modal.hidden) { closeModal(); return; }
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (modal && !modal.hidden) closeModal();
    openSearch();
    return;
  }
  if (e.key === 'Tab') {
    var root = (drawer && !drawer.hidden) ? drawer : ((modal && !modal.hidden) ? modal : null);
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
  renderWorkbench();
  renderClasses();
  renderAssignments();
  renderBank();
  renderTeam();
  setClassTab('overview');
  if (!location.hash) location.hash = 'workbench';
  showRoute(routeName());
});




