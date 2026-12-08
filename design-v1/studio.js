'use strict';
const questions = [
  ['张骞第一次出使西域，是从哪座城市启程的？',['洛阳','长安','建康','开封'],1,'西汉的都城是长安。读图时先定位都城，再沿路线向西看。'],
  ['从关中前往西域，途中经过哪条重要通道？',['河西走廊','辽西走廊','京杭运河','珠江水道'],0,'河西走廊位于关中以西，连接中原与西域。'],
  ['哪项材料最能支持汉代东西方之间存在商品交流？',['唐代科举考试名录','宋代市舶司账册','西域遗址出土汉代丝织品','明代长城砖铭'],2,'材料的时代、发现地点与物品种类都与考察的问题相关。'],
  ['沿示意图从长安向西行，三个地点应怎样排列？',['西域、河西走廊、长安','长安、河西走廊、西域','河西走廊、长安、西域','长安、西域、河西走廊'],1,'先在图的东端找到长安，沿金色路线向西，依次经过河西走廊，到达西域。'],
  ['读到“西域遗址发现来自中原的汉代丝织品”，可以据此推断什么？',['丝织技术最早诞生于西域','中原人全部迁居西域','中原与西域之间存在物品交流','丝织品只能通过海运送达'],2,'发现地点在西域，物品来自中原。两项信息共同支持物品交流，不能单凭发现地推定技术起源或唯一运输方式。'],
  ['把张骞出使西域与后来的丝绸之路联系起来，哪项解释最恰当？',['出使增进了汉朝对西域的了解，为往来创造条件','出使使汉代所有居民都经商','出使的当年就建成了全部驿站','出使后陆路交流代替了所有海路交流'],0,'出使带回沿途情况，加深联系。解释历史影响时，要区分“创造条件”和“立即完成”。']
];
const places = [ ['长安','启程之地','先看图的东端。长安是西汉都城，张骞由此出发，向西探访西域。',415,164], ['河西走廊','东西之间的通道','祁连山以北的通道衔接关中与西域。在图上沿路线寻找这段狭长地带。',274,130], ['西域','交通与交流','汉代西域范围广阔，图上仅以一个节点表示方向。使者的见闻增进了汉朝对西域的了解。',95,85] ];
const paths={home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',atlas:'m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2z M9 3v15 M15 6v15',wrong:'M5 3h14v18l-7-4-7 4z M9 8h6 M9 11h4',report:'M4 3v17h17 M8 15v-4 M13 15V7 M18 15v-6',pen:'m4 16 12-12 4 4L8 20l-5 1z M13 7l4 4',arrow:'M4 12h15m-5-5 5 5-5 5'};
const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
const labels={home:'学习台',atlas:'时空图谱',wrong:'错题本',report:'我的学情'};
const key='shiji-review-v1.0';
const base=()=>({index:0,selected:null,answers:[],done:false,started:false,read:false,place:0,reviewed:{},reviews:[]});
let state=base();try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{}
let filter='open',reviewSelection=null,reviewResult=null;
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
const main=document.querySelector('main');
function route(){return location.hash.slice(1)||'home'}
function go(page){if(route()===page)render();else location.hash=page}
const link=(page,text,cls='cta')=>`<a class="${cls}" href="#${page}">${text}</a>`;
function recent(){const marks=new Map([[0,false],[1,true],[2,false]]);state.answers.forEach((a,i)=>marks.set(i+3,a===questions[i+3][2]));state.reviews.forEach(([id,a])=>marks.set(id,a===questions[id][2]));return marks}
function wrongIds(){return [0,2,...state.answers.flatMap((a,i)=>a===questions[i+3][2]?[]:[i+3])]}
function taskLabel(){return state.done?'查看本组结果':state.started?'继续专项练习':'开始专项练习'}
function row(page,ico,title,desc){return `<a class="row" href="#${page}"><span class="row-icon">${icon(ico)}</span><span><b>${title}</b><small>${desc}</small></span><span class="arrow" aria-hidden="true">›</span></a>`}
// A custom relief illustration. Contours and the route are intentionally schematic.
function landscape(){let layers='';for(let i=0;i<31;i++){const ridge=(offset,base,amplitude)=>{let path='';for(let x=-20;x<=540;x+=5){const y=base+i*3.5+amplitude*Math.sin(x/82+offset)+11*Math.sin(x/29+offset+i*.044)+4*Math.sin(x/10+offset+i*.07);path+=`${x===-20?'M':'L'}${x},${y.toFixed(1)} `}return path};layers+=`<path d="${ridge(1,-42,26)} ${ridge(2,161,28)}"/>`}return layers}
const relief=landscape();
function mapArt(interactive=false){return `<svg class="mapart" viewBox="0 0 510 265" ${interactive?'role="group"':'role="img"'} aria-label="从东向西依次为长安、河西走廊和西域，路线为教学示意"><defs><pattern id="grid" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M38 0H0V38" fill="none" stroke="#c6dfcd" opacity=".13"/></pattern></defs><rect width="510" height="265" fill="url(#grid)"/><g fill="none" stroke="#9cb69b" stroke-width=".8" opacity=".43">${relief}</g><path d="M415 164 C380 166 375 135 341 144 S299 141 274 130 S236 109 210 112 S160 94 145 92 S116 92 95 85" fill="none" stroke="#f2d58e" stroke-width="3" stroke-dasharray="6 4"/><g transform="translate(455 13)"><text class="note" x="0" y="10" text-anchor="middle">北</text><path d="m0 16 5 15-5-4-5 4z" fill="#e3dab3"/></g>${places.map(([name,,,x,y],i)=>`<g ${interactive?`role="button" tabindex="0" aria-label="地图地点 ${name}" data-place="${i}"`:''}><circle cx="${x}" cy="${y}" r="21" fill="transparent"/><circle cx="${x}" cy="${y}" r="${interactive&&state.place===i?13:8}" fill="none" stroke="#f2d58e"/><circle cx="${x}" cy="${y}" r="4" fill="#ffe4a4"/><text x="${x}" y="${y-18}" text-anchor="middle">${name}</text></g>`).join('')}<text class="note" x="489" y="251" text-anchor="end">西行路线示意　/　非等比例</text></svg>`}
function activity(){const days=['五','六','日','一','二','三','四'], counts=[2,3,0,4,1,2,state.answers.length+state.reviews.length];const high=Math.max(...counts);return `<div class="chartbox"><div class="metric"><strong>${counts.reduce((a,b)=>a+b,0)}</strong><span>次作答</span></div><div class="bars" aria-label="近七天每日作答次数">${counts.map((n,i)=>`<span class="bar" aria-label="星期${days[i]} ${n}次"><em>${n}</em><i style="height:${Math.max(2,48*n/high)}px"></i><small>${days[i]}</small></span>`).join('')}</div><div class="chartfoot"><span>11 月 27 日 — 12 月 3 日</span>${route()==='home'?link('report','查看学情','linkBtn'):''}</div></div>`}
function counts(){
  const all=wrongIds(), done=all.filter(id=>state.reviewed[id]);
  return {all:all.length,done:done.length,open:all.length-done.length};
}
function overview(){
  const marks=recent();
  return {correct:[...marks.values()].filter(Boolean).length,total:marks.size,attempts:12+state.answers.length+state.reviews.length};
}
function panel(title,body,detail=''){
  return `<section class="panel"><div class="panel-title"><h2>${title}</h2>${detail}</div>${body}</section>`;
}
function familyTeaser(){
  return `<a class="family-card" href="#family"><div class="family-emblem">${icon('report')}</div><div><strong>家庭周报</strong><p>看看林禾这周练了什么</p></div><span class="arrow" aria-hidden="true">›</span></a>`;
}
function home(){
  const to=state.done?'result':'quiz', c=counts();
  const rows=row('atlas','atlas','沿图辨认西行路线',state.read?'已阅读，可再看一次':'读图约 2 分钟')+row(to,'pen',state.done?'回看本组专项':'练习路线与史料判断',`专项练习　${state.answers.length} / 3 题`)+row('wrong','wrong','回顾容易混淆的题',`${c.open} 道待订正`);
  const lead=state.done?'本组已完成，可以查看答案和本次成绩。':state.started?'上次的作答已保存，可以接着完成这组题。':'上次 3 题答对 1 题，今天再练西行路线。';
  return `<div class="page-head"><div><h1>林禾的学习台</h1><p>七年级上册<span class="sep">/</span>中国古代史</p></div><span class="date">12 月 3 日　星期四</span></div>
  <div class="dashboard"><div class="primary-col"><section class="feature"><div class="feature-copy"><span class="caption"><i></i>今日推荐专项</span><h2>张骞通西域</h2><p>${lead}</p><div class="feature-meta">3 道题<span>约 6 分钟</span></div>${link(to,taskLabel()+icon('arrow'),'cta light')}</div><span class="photo-note">沙漠风貌配图</span></section>
  ${panel('学习路线',`<div class="rows">${rows}</div>`,`<span class="meta">本次专项</span>`)}</div><div class="secondary-col">${panel('近七天学习',activity())}${familyTeaser()}</div></div>`;
}
let wrongQuery='';
function wrongList(){
  const ids=wrongIds().filter(id=>Boolean(state.reviewed[id])===(filter==='done')).filter(id=>('张骞通西域'+questions[id][0]).includes(wrongQuery.trim()));
  if(!ids.length){
    const empty=wrongQuery?'没有找到匹配的题目':filter==='open'?'待订正的题已清空':'还没有已订正的题';
    return `<div class="empty">${icon('wrong')}<h3>${empty}</h3><p>${wrongQuery?'试试“西域”或清除搜索词。':'完成一次错题订正后，可以在这里查看进展。'}</p></div>`;
  }
  return ids.map(id=>`<article class="question-row"><div class="q-summary"><div class="q-tags"><b class="tag ${filter==='done'?'green':'amber'}">${filter==='done'?'已订正':'待订正'}</b><span>张骞通西域</span></div><h3>${questions[id][0]}</h3></div>${link('review-'+id,filter==='done'?'再练一次':'去订正','ghost')}</article>`).join('');
}
function wrong(){
  const c=counts();
  return `<div class="page-head"><div><h1>我的错题本</h1><p>原题订正后，保留记录，方便下次复习。</p></div></div><div class="dashboard"><div class="primary-col"><section class="panel question-panel"><div id="filter-panel"></div><div id="wrong-list" aria-live="polite">${wrongList()}</div></section></div><div class="secondary-col">${panel('订正进度',`<div class="progress-stat"><strong>${c.done}<small> / ${c.all} 道</small></strong><span>已订正</span></div><progress value="${c.done}" max="${c.all||1}" aria-label="已订正比例"></progress><p class="sub">${c.open?'还有 '+c.open+' 道题待订正。':'已经完成全部原题的订正。'}</p>`)}${panel('相关复习材料',`<a class="mini-atlas" href="#atlas">${icon('atlas')}<span>西行路线图<small>长安 · 河西走廊 · 西域</small></span><b>›</b></a>`)}${familyTeaser()}</div></div>`;
}
function mountFilters(){
  const c=counts();
  const updateList=()=>{document.getElementById('wrong-list').innerHTML=wrongList()};
  StudyFilters.attach(document.getElementById('filter-panel'),[{label:`待订正 ${c.open}`,value:'open'},{label:`已订正 ${c.done}`,value:'done'}],filter,wrongQuery,value=>{filter=value;updateList()},value=>{wrongQuery=value;updateList()});
}
function family(){
  const m=overview(),c=counts();
  return `<div class="page-head"><div><h1>林禾的家庭周报</h1><p>11 月 27 日至 12 月 3 日<span class="sep">/</span>七年级上册</p></div></div><div class="dashboard"><div class="primary-col">${panel('本周学习情况',`<div class="numbers"><div><strong>${m.attempts}</strong><span>累计作答次数</span></div><div><strong>${c.done}</strong><span>已订正题目</span></div><div><strong>${c.open}</strong><span>待订正题目</span></div></div>`)}${panel('可以怎样陪孩子复习',`<div class="family-advice"><span class="tag green">张骞通西域</span><h3>${m.correct/m.total<.8?'从一道题问起':'请林禾讲讲判断依据'}</h3><p>本周这个考点练过 ${m.total} 道不同题，最近一次答对 ${m.correct} 道。</p><blockquote>“从长安往西，为什么要经过河西走廊？你能在图上指给我看吗？”</blockquote><p>先让林禾用自己的话解释，再一起对照图上的三个地点。</p>${link('atlas','一起看路线图','ghost')}</div>`)}</div><div class="secondary-col">${panel('每天的作答量',activity())}</div></div>`;
}
function atlas(){const p=places[state.place];return `<h1>时空图谱</h1><p class="intro">西汉 · 张骞通西域</p><div class="split"><div class="atlasmap">${mapArt(true)}</div><section class="surface"><div class="chapterline">选择路线上的地点</div><div class="chips">${places.map(([n],i)=>`<button class="chip" data-place="${i}" aria-pressed="${i===state.place}">${n}</button>`).join('')}</div><h2>${p[0]}：${p[1]}</h2><p>${p[2]}</p></section></div><section class="surface"><h2>读图后，试着解释</h2><p>从长安出发，要抵达西域，途中经过哪里？将地图中的位置关系与汉代物品交流的证据联系起来。</p>${link(state.done?'result':'quiz',taskLabel())}</section>`}
function quiz(id,review){const q=questions[id], choice=review?reviewSelection:state.selected, submitted=review?reviewResult!==null:state.answers.length>state.index, answer=submitted?(review?reviewResult:state.answers[state.index]):choice;return `<div class="study"><a class="back" href="#${review?'wrong':'home'}">‹ 返回${review?'错题本':'学习台'}</a><h1>${review?'错题订正':'张骞通西域'}</h1><p class="intro">${review?'重新独立作答，比较自己的判断与解析。':`专项练习　第 ${state.index+1} 题 / 共 3 题`}</p>${review?'':`<div class="strip">${[0,1,2].map(i=>`<i class="${i<=state.index?'on':''}"></i>`).join('')}</div>`}<section class="surface"><fieldset ${submitted?'disabled':''}><legend>${q[0]}</legend>${q[1].map((a,i)=>`<label class="opt ${submitted&&i===q[2]?'right':submitted&&i===answer?'wrong':''}"><input type="radio" name="choice" value="${i}" ${i===answer?'checked':''}><span>${'ABCD'[i]}　${a}</span></label>`).join('')}</fieldset>${submitted?`<div role="status" class="feedback ${answer===q[2]?'':'bad'}"><b>${answer===q[2]?'答对了':`你选了 ${'ABCD'[answer]}，正确答案是 ${'ABCD'[q[2]]}`}</b><p>${q[3]}</p>${review&&answer===q[2]?'<small>已订正，等待隔日新题验证。</small>':''}</div>`:''}<div class="actions">${submitted?(review?link('wrong','回到错题本'):`<button class="cta" data-next>${state.index===2?'查看本组结果':'下一题'}</button>`):`<button class="cta" data-check="${id}" ${choice===null?'disabled':''}>检查答案</button>`}${!review&&!submitted?link('atlas','回看路线图','linkBtn'):''}</div></section></div>`}
function result(){const correct=state.answers.filter((a,i)=>a===questions[i+3][2]).length;return `<h1>本组练习完成</h1><p class="intro">张骞通西域 · 本组首次提交成绩</p><section class="surface study"><strong class="result">${correct} / 3</strong><p>答对 ${correct} 道，答错 ${3-correct} 道。${correct===3?'可以查看近期表现。':'需要订正的题已加入错题本。'}</p>${state.answers.map((a,i)=>`<div class="tableline"><span>${questions[i+3][0]}</span><b>${a===questions[i+3][2]?'答对':'答错'}</b></div>`).join('')}<div class="actions">${link(correct===3?'report':'wrong',correct===3?'查看近期学情':'去订正错题')}${link('home','回学习台','ghost')}</div></section>`}
function report(){const m=recent(),n=[...m.values()].filter(Boolean).length;return `<h1>我的学情</h1><p class="intro">近七天 · 11 月 27 日至 12 月 3 日</p><div class="cols"><section><div class="sectionhead"><h2>考点表现</h2></div><div class="surface" style="margin-top:0"><small>七年级上册</small><h2>张骞通西域</h2><div class="result">${n} / ${m.size}</div><b>${n/m.size<.8?'建议巩固':'近期较稳'}</b><p>近七天练过 ${m.size} 道不同题，其中 ${n} 道最近一次答对。重练原题会更新此处，本组首次提交成绩单独保留。</p>${link('wrong','查看错题','ghost')}</div></section><section><div class="sectionhead"><h2>全部考点作答量</h2></div>${activity()}</section></div>`}
function render(){
  const page=route(), review=/^review-([0-5])$/.exec(page);
  if(page==='quiz'&&state.done){go('result');return}
  if(page==='result'&&!state.done){go('home');return}
  if(page==='quiz')state.started=true;
  if(page==='atlas')state.read=true;
  save();
  StudyFilters.detach();
  const active=review?'wrong':['quiz','result'].includes(page)?'home':page;
  document.querySelector('nav').innerHTML=Object.entries(labels).map(([k,v])=>`<a href="#${k}" ${k===active?'aria-current="page"':''}>${icon(k)}${v}</a>`).join('');
  const familyLink=document.querySelector('.family-entry');
  if(page==='family')familyLink.setAttribute('aria-current','page');else familyLink.removeAttribute('aria-current');
  const views={home,atlas,wrong,report,result,family,quiz:()=>quiz(state.index+3,false)};
  main.innerHTML=(review?quiz(Number(review[1]),true):(views[page]||home)())+`<footer>史迹研习室<span>家庭版原型 · 示例记录保存在此浏览器</span></footer>`;
  if(page==='wrong')mountFilters();
  document.title=`${page==='family'?'家庭周报':labels[active]||'学习台'} · 史迹研习室`;
}
main.addEventListener('change',e=>{if(e.target.name!=='choice')return;const value=Number(e.target.value);if(route().startsWith('review-'))reviewSelection=value;else state.selected=value;save();main.querySelector('[data-check]').disabled=false});
main.addEventListener('click',e=>{const el=e.target.closest('[data-place],[data-filter],[data-check],[data-next]');if(!el)return;const d=el.dataset;if(d.place!==undefined){state.place=Number(d.place);render();main.querySelector(`.chip[data-place="${d.place}"]`).focus();return}if(d.filter){filter=d.filter;render();main.querySelector(`[data-filter="${filter}"]`).focus();return}if(d.check!==undefined){const id=Number(d.check);if(route().startsWith('review-')){if(reviewResult!==null||reviewSelection===null)return;reviewResult=reviewSelection;state.reviews.push([id,reviewResult]);state.reviewed[id]=reviewResult===questions[id][2]}else{if(state.answers.length>state.index||state.selected===null)return;state.answers.push(state.selected)}save();render();main.querySelector('.actions a,.actions button')?.focus();return}if(d.next!==undefined){if(state.index===2){state.done=true;save();go('result')}else{state.index++;state.selected=null;save();render();main.querySelector('input')?.focus()}}});
main.addEventListener('keydown',e=>{if(e.target.matches('g[data-place]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
window.addEventListener('hashchange',()=>{reviewResult=null;reviewSelection=null;render();main.focus({preventScroll:true});window.scrollTo(0,0)});render();
