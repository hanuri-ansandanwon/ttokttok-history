/* 누리와 떠나는 세계사 여행 — 단원 게임 엔진 (중간 저장 없음: 새로 들어오면 처음부터) */
(function(){
const W = window.WORLD, IDX = W.findIndex(u => u.id === window.UNIT), U = W[IDX];
const NEXT = W[IDX+1], IMG = '../img/';
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const shuffle = a => { a = a.slice(); for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

document.title = `누리와 떠나는 세계사 여행 · ${U.book}호 ${U.no}단원`;
const board = $('.board');
board.innerHTML = `
<section class="scr on" id="title"><a class="back" href="../">← 여행 지도</a>
 <div class="center">
  <div class="portrait"><img src="${IMG}${U.id}.jpg" alt="누리"></div>
  <p class="sub">세계사 통사 ${U.book}호 · ${U.no}단원</p>
  <h1 class="big">누리와 떠나는<br><em>${esc(U.title)}</em></h1>
  <p class="sub">${esc(U.place)} · 10문제</p>
  <div class="btns" id="modes"></div>
  <button class="btn y" id="go" style="font-size:1.6em">출발하기 ▶</button>
 </div>
</section>
<section class="scr" id="arrive">
 <div class="arwrap"><img class="arimg" src="${IMG}${U.id}.jpg" alt="누리">
  <div class="artext"><span class="tag">${esc(U.place)}</span><h1 class="big">${esc(U.title)}</h1>
   <div class="say" style="font-size:1.35em">${esc(U.hello)}</div>
   <button class="btn y" id="begin">문제 시작 ▶</button></div></div>
</section>
<section class="scr" id="play">
 <div class="bar"><span class="pill y">${U.book}호 ${U.no}단원</span><span class="dots" id="dots"></span><span class="sp"></span><span id="status"></span></div>
 <div class="stage">
  <div class="host"><div class="pic" id="hostPic"><img src="${IMG}${U.id}.jpg" alt="누리"></div><span class="nm">누리</span></div>
  <div class="main"><span class="qno" id="qno"></span><div class="say" id="say"></div><div class="qa" id="qa"></div></div>
 </div>
</section>
<section class="scr" id="clear"><div class="center" id="clearBox"></div></section>
<div class="modal" id="over"><div class="mb">
 <h2 class="big" style="font-size:2.2em">하트가 다 떨어졌어!</h2>
 <p class="sub">괜찮아, 누리랑 처음부터 다시 도전해 보자.</p>
 <button class="btn y" id="retry">처음부터 다시 ▶</button></div></div>`;

const show = id => { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); };

/* 모드: 0 = 혼자, 2~4 = 팀 대항전 */
let mode = 0;
const modes = $('#modes');
[['혼자 하기',0],['2팀',2],['3팀',3],['4팀',4]].forEach(([t,v]) => {
  const b = el('button','btn'+(v===0?' sel':''),t);
  b.onclick = () => { mode = v; modes.querySelectorAll('.btn').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); };
  modes.appendChild(b);
});
$('#go').onclick = () => show('arrive');
$('#begin').onclick = start;
$('#retry').onclick = () => { $('#over').classList.remove('on'); start(); };

let qi, hearts, scores, results, missed;
const TEAM = ['1팀','2팀','3팀','4팀'];

function start(){
  qi = 0; hearts = 3; results = []; scores = [0,0,0,0];
  show('play'); render();
}
function statusBar(){
  const s = $('#status');
  if (mode === 0) {
    s.className = 'hearts';
    s.innerHTML = [0,1,2].map(i => `<b class="${i < hearts ? '' : 'lost'}">♥</b>`).join('');
  } else {
    s.className = 'teams';
    s.innerHTML = TEAM.slice(0,mode).map((t,i) => `<span class="${i === qi % mode ? 'cur' : ''}">${t} ${scores[i]}점</span>`).join('');
  }
  $('#dots').innerHTML = U.qs.map((_,i) => `<i class="${i < qi ? (results[i] ? 'ok' : 'no') : i === qi ? 'c' : ''}"></i>`).join('');
}
function render(){
  const q = U.qs[qi]; missed = false;
  statusBar();
  const kind = {c:'고르기',ox:'O·X',m:'짝짓기',s:'순서 맞추기'}[q.t];
  $('#qno').textContent = `${qi+1}번 문제 · ${kind}` + (mode ? ` · ${TEAM[qi % mode]} 차례!` : '');
  const say = $('#say'); say.className = 'say'; say.innerHTML = esc(q.q);
  const qa = $('#qa'); qa.innerHTML = '';
  ({c:renderChoice, ox:renderOX, m:renderMatch, s:renderSeq})[q.t](q, qa);
}

/* 객관식 */
function renderChoice(q, qa){
  const g = el('div','grid4');
  shuffle([q.a, ...q.o]).forEach(t => {
    const b = el('button','chip',esc(t));
    b.onclick = () => {
      g.querySelectorAll('.chip').forEach(x => { x.disabled = true; if (x.textContent === q.a) x.classList.add('right'); else if (x !== b) x.classList.add('fade'); });
      if (t === q.a) finish(true, b); else { b.classList.add('wrong','shake'); finish(false, b); }
    };
    g.appendChild(b);
  });
  qa.appendChild(g);
}
/* OX */
function renderOX(q, qa){
  const g = el('div','ox');
  [['O',true,''],['X',false,'x']].forEach(([t,v,c]) => {
    const b = el('button','chip '+c,t);
    b.onclick = () => {
      g.querySelectorAll('.chip').forEach(x => x.disabled = true);
      const right = g.querySelectorAll('.chip')[q.a ? 0 : 1]; right.classList.add('right');
      if (v === q.a) finish(true, b); else { b.classList.add('wrong','shake'); finish(false, b); }
    };
    g.appendChild(b);
  });
  qa.appendChild(g);
}
/* 짝짓기: 왼쪽을 누르고 알맞은 오른쪽을 누름 */
function renderMatch(q, qa){
  qa.appendChild(el('div','tip','왼쪽을 먼저 누르고, 짝이 되는 오른쪽을 눌러요'));
  const m = el('div','match'), L = el('div','col'), R = el('div','col');
  let sel = null, done = 0;
  shuffle(q.p).forEach(p => { const b = el('button','chip',esc(p[0])); b.dataset.k = p[0]; b.onclick = () => { if (b.disabled) return; L.querySelectorAll('.chip').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b; }; L.appendChild(b); });
  shuffle(q.p).forEach(p => {
    const b = el('button','chip',esc(p[1])); b.dataset.k = p[0];
    b.onclick = () => {
      if (b.disabled) return;
      if (!sel) { L.classList.add('shake'); setTimeout(() => L.classList.remove('shake'), 450); return; }
      if (sel.dataset.k === b.dataset.k) {
        [sel,b].forEach(x => { x.disabled = true; x.classList.remove('sel'); x.classList.add('done'); });
        const n = ++done; sel = null; if (n === q.p.length) finish(!missed, b);
      } else { miss(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); }
    };
    R.appendChild(b);
  });
  m.append(L, el('div','mid','⇄'), R); qa.appendChild(m);
}
/* 순서 맞추기 */
function renderSeq(q, qa){
  qa.appendChild(el('div','tip','먼저 일어난 것부터 차례대로 눌러요'));
  const slots = el('div','slots'), c = el('div','seqc');
  q.s.forEach((_,i) => { if (i) slots.appendChild(el('i','','→')); slots.appendChild(el('span','slot',String(i+1))); });
  let k = 0;
  shuffle(q.s).forEach(t => {
    const b = el('button','chip',esc(t));
    b.onclick = () => {
      if (t === q.s[k]) {
        const s = slots.querySelectorAll('.slot')[k]; s.textContent = t; s.classList.add('f');
        b.classList.add('used'); b.disabled = true;
        if (++k === q.s.length) finish(!missed, s);
      } else { miss(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); }
    };
    c.appendChild(b);
  });
  qa.append(slots, c);
}
function miss(){
  const p = $('#hostPic'); p.classList.remove('oops'); void p.offsetWidth; p.classList.add('oops');
  if (missed) return; missed = true;
  if (mode === 0) loseHeart();
}
function loseHeart(){
  hearts = Math.max(0, hearts-1); statusBar();
  const h = $('#status').querySelectorAll('b')[hearts]; if (h) h.classList.add('pop');
}

/* 정답 처리 */
const YES = ['딩동댕! 정답이야!','우아, 대단해!','역시 최고야!','맞았어! 멋지다!','완벽해!'];
const NO = ['아쉬워! 정답을 확인해 보자.','괜찮아, 다음엔 맞힐 수 있어!','앗, 다시 기억해 두자!'];
function finish(ok, from){
  const q = U.qs[qi];
  if (!ok && (q.t === 'c' || q.t === 'ox') && mode === 0) loseHeart();
  results[qi] = ok;
  if (mode && ok) scores[qi % mode] += 10;
  const p = $('#hostPic'); p.classList.remove('joy','oops'); void p.offsetWidth; p.classList.add(ok ? 'joy' : 'oops');
  const say = $('#say'); say.className = 'say ' + (ok ? 'ok' : 'no');
  const ans = q.t === 'c' ? `정답: ${q.a}` : q.t === 'ox' ? `정답: ${q.a ? 'O' : 'X'}` : '';
  const head = ok ? YES[Math.floor(Math.random()*YES.length)] : (q.t === 'm' || q.t === 's') ? '다 맞췄어! 다음엔 한 번에 해 보자.' : NO[Math.floor(Math.random()*NO.length)];
  say.innerHTML = `${head}<small>${ans ? '<b>'+esc(ans)+'</b> · ' : ''}${esc(q.e)}</small>`;
  statusBar();
  if (ok) celebrate(from);
  const nx = el('button','next', qi === U.qs.length-1 ? '도장 받으러 가기 ▶' : '다음 문제 ▶');
  nx.onclick = () => {
    if (mode === 0 && hearts === 0) { $('#over').classList.add('on'); return; }
    qi++; if (qi < U.qs.length) render(); else clear();
  };
  $('#qa').appendChild(nx);
}
function celebrate(from){
  const b = board.getBoundingClientRect(), r = (from || board).getBoundingClientRect();
  const x = r.left - b.left + r.width/2, y = r.top - b.top + r.height/2;
  ['⭐','✨','🎉','💛','⭐','✨'].forEach((t,i) => {
    const s = el('span','burst',t); s.style.left = x+'px'; s.style.top = y+'px';
    const a = i/6*Math.PI*2; s.style.setProperty('--dx', Math.cos(a)*90+'px'); s.style.setProperty('--dy', Math.sin(a)*90+'px');
    board.appendChild(s); setTimeout(() => s.remove(), 900);
  });
  let streak = 0; for (let i = qi; i >= 0 && results[i]; i--) streak++;
  if (streak >= 3) { const c = el('div','combo',`${streak}연속 정답!`); board.appendChild(c); setTimeout(() => c.remove(), 1100); }
}

/* 도장 화면 */
function clear(){
  show('clear');
  const right = results.filter(Boolean).length;
  let mid;
  if (mode === 0) {
    mid = `<div class="stars">${'★'.repeat(hearts)}${'☆'.repeat(3-hearts)}</div><p class="sub">10문제 중 ${right}문제를 한 번에 맞혔어!</p>`;
  } else {
    const order = TEAM.slice(0,mode).map((t,i) => ({t, s:scores[i]})).sort((a,b) => b.s - a.s), top = order[0].s;
    mid = `<div class="pod">${order.map(o => `<div class="${o.s === top ? 'win' : ''}">${o.t}<i style="height:${40 + o.s*1.4}px">${o.s}</i></div>`).join('')}</div>
      <p class="sub">${order.filter(o => o.s === top).map(o => o.t).join(', ')} 우승! 모두 수고했어!</p>`;
  }
  const last = !NEXT;
  $('#clearBox').innerHTML = `
    <div class="clrow">${last ? `<img class="friends" src="${IMG}friends.jpg" alt="누리와 똑똑이">` : `<div class="portrait" style="animation:none"><img src="${IMG}${U.id}.jpg" alt="누리"></div>`}
    <div class="stamp"><span>${U.book}호 ${U.no}단원</span><b>통과!</b><span>${esc(U.place)}</span></div></div>
    <h1 class="big">${last ? '세계사 여행 <em>완주!</em>' : `<em>${esc(U.title)}</em> 도장 쾅!`}</h1>
    ${mid}
    <p class="sub">${last ? '12개 도장을 모두 모았어! 똑똑이와 누리가 박수를 보내!' : `다음 여행지: ${NEXT.book}호 ${NEXT.no}단원 ${esc(NEXT.title)}`}</p>
    <div class="btns">
      <button class="btn" id="again">다시 하기</button>
      <a class="btn" href="../">여행 지도</a>
      ${last ? '' : `<a class="btn y" href="../${NEXT.id}/">다음 여행지로 ▶</a>`}
    </div>`;
  $('#again').onclick = () => show('title');
}
})();
