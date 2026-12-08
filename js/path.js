/* =====================================================================
   เส้นทางการเรียนรู้ไพทอน · พอร์ตจากแพลตฟอร์ม Pythonia
   115 โจทย์ 28 บทย่อย 6 หน่วย · ทุกข้อต้องตอบหรือเขียนโค้ด ไม่มีข้อให้กดผ่าน
   ===================================================================== */
(function () {
'use strict';
const $ = id => document.getElementById(id);

/* ---------- สถานะ: เก็บใน T2 เพื่อให้ซิงก์กับบัญชีนักเรียน ---------- */
const LSK = 'py_path_v1';
let G = { learn: {}, ls: null, me: null, found: [], ans: {}, sess: {} };
/* ---------- รวมความคืบหน้าจากสองแหล่ง ----------
   เครื่องนักเรียน (localStorage) กับคลาวด์ (T2.state.path) อาจไม่ตรงกัน
   เช่น เล่นบนมือถือแล้วมาต่อบนคอม หรือเน็ตหลุดตอนบันทึก
   จึงต้อง "รวม" ไม่ใช่ "เลือกแหล่งเดียวแล้วทิ้งอีกแหล่ง"
   ทุกตัวเลขเอาค่าที่ดีที่สุด ความคืบหน้าจึงลดลงไม่ได้เลย */
function bestLearn(a, b) {
  const out = {}, A = a || {}, B = b || {};
  Object.keys(A).concat(Object.keys(B)).forEach(k => {
    if (out[k]) return;
    const x = A[k] || {}, y = B[k] || {};
    out[k] = { ok: Math.max(+x.ok || 0, +y.ok || 0), tot: +x.tot || +y.tot || 0, pct: Math.max(+x.pct || 0, +y.pct || 0) };
  });
  return out;
}
function bestSess(a, b) {
  const out = {}, A = a || {}, B = b || {};
  Object.keys(A).concat(Object.keys(B)).forEach(k => {
    if (out[k]) return;
    const x = A[k] || {}, y = B[k] || {};
    out[k] = { ok: Math.max(+x.ok || 0, +y.ok || 0), n: Math.max(+x.n || 0, +y.n || 0) };
  });
  return out;
}
/* คำตอบรายข้อ เลือกฝั่งที่ตอบไว้มากกว่าของแต่ละบท */
function bestAns(a, b) {
  const out = {}, A = a || {}, B = b || {};
  Object.keys(A).concat(Object.keys(B)).forEach(k => {
    if (out[k]) return;
    const x = A[k] || {}, y = B[k] || {};
    out[k] = Object.keys(x).length >= Object.keys(y).length ? x : y;
  });
  return out;
}
function loadState() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(LSK) || 'null'); } catch (e) {}
  const cloud = (window.T2 && T2.state && T2.state.path) || null;
  G.learn = bestLearn((raw || {}).learn, (cloud || {}).learn);
  G.ls = (cloud || {}).ls || (raw || {}).ls || null;
  /* ans: คำตอบรายข้อของแต่ละบท · sess: ยอดข้อที่ถูกครั้งแรกและข้อที่ทำไปแล้วของบทนั้น
     เก็บไว้เพื่อให้ย้อนกลับ สลับด่าน หรือปิดแล้วกลับมา ก็ยังเห็นของเดิมครบ */
  G.ans = bestAns((raw || {}).ans, (cloud || {}).ans);
  G.sess = bestSess((raw || {}).sess, (cloud || {}).sess);
}
let saveT = 0;
/* เอกสารผู้ใช้บน Firestore มีเพดานขนาด ถ้าเกินจะเขียนไม่สำเร็จทั้งก้อน
   แปลว่าความคืบหน้าจะหยุดบันทึกเงียบ ๆ จึงกันไว้ก่อนด้วยการตัด "คำตอบรายข้อ" ของบทเก่าออก
   learn กับ sess ซึ่งเป็นความคืบหน้าจริง ไม่ถูกแตะไม่ว่ากรณีใด */
function snapOf() {
  let snap = { learn: G.learn, ls: G.ls, ans: G.ans, sess: G.sess };
  let str = JSON.stringify(snap);
  if (str.length > 120000) {
    const keys = Object.keys(G.ans);
    while (str.length > 120000 && keys.length > 1) {
      delete G.ans[keys.shift()];
      snap = { learn: G.learn, ls: G.ls, ans: G.ans, sess: G.sess };
      str = JSON.stringify(snap);
    }
  }
  return snap;
}
function save() {
  const snap = snapOf();
  try { localStorage.setItem(LSK, JSON.stringify(snap)); } catch (e) {}
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    if (window.T2 && T2.state && T2.user && !T2.guest || (window.T2 && T2.state)) {
      try { T2.state.path = snap; T2.save && T2.save(); } catch (e) {}
    }
  }, 900);
}
/* ปิดแท็บหรือสลับไปแอปอื่นกลางคัน ให้ดันขึ้นคลาวด์ทันที ไม่ต้องรอดีเลย์
   ไม่อย่างนั้นข้อที่เพิ่งตอบก่อนหมดคาบจะหายไป */
function flushSave() {
  const snap = snapOf();
  try { localStorage.setItem(LSK, JSON.stringify(snap)); } catch (e) {}
  try { if (window.T2 && T2.state) { T2.state.path = snap; T2.save && T2.save(); T2.pushCloud && T2.pushCloud(); } } catch (e) {}
}
addEventListener('pagehide', flushSave);
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushSave(); });
window.PATH_XP = n => { try { if (window.T2 && T2.addXP) T2.addXP(n, 'เส้นทางการเรียนรู้ไพทอน'); } catch (e) {} };

/* ---------- หน้าต่างและข้อความแจ้ง ---------- */
function modal(title, html) {
  let m = $('pmod');
  if (!m) {
    m = document.createElement('div'); m.id = 'pmod'; m.className = 'pmod';
    m.innerHTML = '<div class="pmod-c"><button class="pmod-x" aria-label="ปิด">✕</button><h3 id="pmodT"></h3><div id="pmodB"></div></div>';
    document.body.appendChild(m);
    m.addEventListener('click', ev => { if (ev.target === m) closeModal(); });
    m.querySelector('.pmod-x').onclick = closeModal;
  }
  $('pmodT').textContent = title; $('pmodB').innerHTML = html; m.classList.add('on');
}
function closeModal() { const m = $('pmod'); if (m) m.classList.remove('on'); }
window.closeModal = closeModal;
function toast(t) {
  let x = document.createElement('div'); x.className = 'ptoast'; x.textContent = t;
  document.body.appendChild(x); setTimeout(() => x.classList.add('on'), 15);
  setTimeout(() => { x.classList.remove('on'); setTimeout(() => x.remove(), 320); }, 2600);
}
function go(v) {
  ['path', 'sub'].forEach(x => { const el = $('v-' + x); if (el) el.classList.toggle('hidden', x !== v); });
  if (window.T2 && T2.icons) try { T2.icons(); } catch (e) {}
  if (v === 'path') { drawLearn(); drawHead(); }
  scrollTo({ top: 0, behavior: 'smooth' });
}
window.go = go;
const pick = a => a[Math.floor(Math.random() * a.length)];
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
/* ใช้เมื่อต้องใส่ข้อความลงใน attribute ต้องหนีเครื่องหมายคำพูดด้วย
   ไม่อย่างนั้นโค้ดที่มี " เช่น print("เริ่ม") จะทำให้ attribute ขาดกลางคัน */
function escAttr(s){return esc(s).replace(/"/g,'&quot;').replace(/'/g,'&#39;')}

/* ---------- อธิบายเมนู: เก็บไว้หลังปุ่ม ไม่กินพื้นที่หน้าหลัก ---------- */
function openWhat() {
  modal('ด่านฝึกพื้นฐานคืออะไร', `
    <p class="pw-lead"><b>สนามฝึกพื้นฐานไพทอนของคุณเอง</b>
      ไล่ด่านจากคำสั่งแรกสุดไปจนถึงการวนซ้ำ ด่านต่อไปเปิดเมื่อผ่านด่านก่อนหน้า</p>
    <div class="pw-g">
      <div><span>⚡</span><b>ตอบแล้วรู้ผลทันที</b>ไม่ต้องรอโหลด</div>
      <div><span>✍️</span><b>ไม่มีข้อให้กดผ่าน</b>ทุกข้อต้องตอบหรือเขียนเอง</div>
      <div><span>🎖</span><b>ได้ XP และเหรียญตรา</b>เข้าโปรไฟล์เดียวกับภารกิจ</div>
      <div><span>🔁</span><b>ผิดได้ไม่จำกัด</b>ไม่มีคะแนนเก็บ ไม่มีวันส่ง</div>
      <div><span>💡</span><b>ติดแล้วมีทางออก</b>มีคำใบ้และปุ่มฉันยังไม่รู้</div>
      <div><span>🧭</span><b>ต่อยอดเข้าคาบ</b>แต่ละด่านบอกว่าใช้กับภารกิจไหน</div>
    </div>
    <p class="pwhat-n">ต่างจาก <b>ภารกิจในคาบ</b> ที่เป็นชิ้นงาน 90 นาทีบน Colab มีคะแนนและวันส่ง
      (<a href="missions.html">แผนที่เขตปฏิบัติการ</a>)</p>`);
}

/* ---------- ไอคอนพิกเซลประจำขั้น วาดด้วย SVG ในชุดสี Pythonia ---------- */
const PX = (cells, bg) => {
  const C = { k:'#1A2430', g:'#F6C544', G:'#D9A017', b:'#4C8FD4', B:'#2F6AA8',
              w:'#FFF6DF', r:'#B0333A', m:'#59C9A5', s:'#6B8299', d:'#3A4654' };
  let r = `<svg viewBox="0 0 16 16" class="pxico" aria-hidden="true">
    <rect width="16" height="16" rx="3" fill="${bg||'#243242'}"/>`;
  cells.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.' ) return;
    r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${C[ch]||'#fff'}"/>`;
  }));
  return r + '</svg>';
};
/* 1 เสาส่งสัญญาณ · 2 กล่องเก็บค่า · 3 จานรับสัญญาณ · 4 เฟือง · 5 ประตูไฟ · 6 วงรอบ */
const STEPICON = {
 1: PX(['................','.......g........','......g.g.......','.....g...g......',
        '.......w........','.......w........','......www.......','.....w.w.w......',
        '....w..w..w.....','.......w........','.......w........','......sss.......',
        '.....sssss......','....ss...ss.....','................','................']),
 2: PX(['................','................','....bbbbbbbb....','...b........b...',
        '...b.wwwwww.b...','...b.w....w.b...','...b.w.gg.w.b...','...b.w.gg.w.b...',
        '...b.w....w.b...','...b.wwwwww.b...','...b........b...','....bbbbbbbb....',
        '.....b....b.....','................','................','................']),
 3: PX(['................','.............g..','............g...','...wwww....g....',
        '..w....w..g.....','.w......w.......','.w......w.......','..w....w........',
        '...wwww.........','.....ss.........','.....ss.........','....ssss........',
        '...ssssss.......','................','................','................']),
 4: PX(['................','......ss........','.....ssss.......','..s..s..s..s....',
        '.ssssssssssss...','..s.s....s.s....','....s....s......','...s......s.....',
        '...s......s.....','....s....s......','..s.s....s.s....','.ssssssssssss...',
        '..s..s..s..s....','.....ssss.......','......ss........','................']),
 5: PX(['................','...mmmm..rrrr...','..m....m.r...r..','..m....m.r...r..',
        '..m....m.r...r..','..mmmmmm.rrrrr..','.....m......r...','.....m......r...',
        '....www....www..','...w...w..w...w.','...w.m.w..w.r.w.','...w...w..w...w.',
        '....www....www..','................','................','................']),
 6: PX(['................','.....bbbbbb.....','...bb......bb...','..b..........b..',
        '..b...gggg...b..','.b...g....g...b.','.b...g....g...b.','.b...g....g...b.',
        '.b....gggg....b.','..b..........b..','..b..........b..','...bb......bb...',
        '.....bbbbbb.....','........bb......','.......bbb......','................'])
};

/* ---------- ขั้นฝึกทักษะนี้ ไปใช้กับภารกิจไหนในคาบ ---------- */
const STEP2MISSION = {
  1: ['1.2 สัญญาณแรกจากฐานพาลาดิน'],
  2: ['2.1 ยูนิตผู้ช่วยที่จำชื่อเราได้'],
  3: ['2.1 ยูนิตผู้ช่วยที่จำชื่อเราได้'],
  4: ['2.1 ยูนิตผู้ช่วยที่จำชื่อเราได้', '3.1 ด่านตรวจอัตโนมัติ TOI-Zero'],
  5: ['2.2 ด่านตรวจประตูฐาน'],
  6: ['2.3 ตราสัญลักษณ์ของหน่วย', '4.1 บันทึกภารกิจที่ฉันเขียนเอง', '4.2 แผนผังเขตกักกัน'],
  7: ['2.4 ห้องสอบเทียบความรู้', '4.2 แผนผังเขตกักกัน'],
  8: ['5.1 ปฏิบัติการของฉัน: รุ่นอัลฟา', '5.2 ตรวจจุดพังก่อนใช้งานจริง'],
  9: ['3.1 ด่านตรวจอัตโนมัติ TOI-Zero']
};


/* ---------- กล่องถาม: ส่งเข้าระบบยกมือเดิมของเว็บ ครูเห็นในแผงห้องเรียนสด ---------- */
function askBox(){
  return `<div class="askb">
    <input class="f" id="askIn" maxlength="160" placeholder="ติดตรงไหน พิมพ์ถามได้ ครูและเพื่อนในห้องเห็น">
    <button class="btn ghost sm" id="askGo">✋ ยกมือ</button></div><div id="askOut"></div>`;
}
function bindAsk(){
  const i = $('askIn'); if (!i) return;
  i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') $('askGo').click(); });
  $('askGo').onclick = () => {
    const v = i.value.trim(); if (!v) return;
    const where = (typeof SBK !== 'undefined' && SBK) ? (SBK.k + ' ' + SBK.t) : 'เส้นทางการเรียนรู้';
    let sent = false;
    try {
      if (window.T2 && T2.state && T2.user) {
        T2.state.help = { msg: v, lid: 'path', sec: where, to: 'friend', ts: Date.now() };
        T2.save && T2.save(); sent = true;
      }
    } catch (e) {}
    i.value = '';
    $('askOut').innerHTML = sent
      ? '<div class="aifoot">✋ ยกมือแล้ว ครูและเพื่อนในห้องเห็นคำถามนี้</div>'
      : '<div class="aifoot">เข้าสู่ระบบก่อน คำถามจึงจะส่งถึงครูได้ ระหว่างนี้ลองกดคำใบ้ดูก่อน</div>';
    if (typeof toast === 'function') toast(sent ? '✋ ยกมือแล้ว' : 'ต้องเข้าสู่ระบบก่อน');
  };
}


/* ===================== ตัวแปลไพทอนรุ่นย่อ ===================== */
function PyErr(m){this.msg=m}

/* พจนานุกรม: ใช้ Map เพื่อคงลำดับการใส่ และแยก 1 กับ "1" ออกจากกัน */
function PyDict(){this.m=new Map()}
const dkey=k=>(typeof k)+'\u0000'+String(k);
PyDict.prototype.setv=function(k,v){this.m.set(dkey(k),[k,v]);return this};
PyDict.prototype.hasv=function(k){return this.m.has(dkey(k))};
PyDict.prototype.getv=function(k){const e=this.m.get(dkey(k));return e?e[1]:undefined};
PyDict.prototype.delv=function(k){return this.m.delete(dkey(k))};
PyDict.prototype.keys=function(){return [...this.m.values()].map(e=>e[0])};
PyDict.prototype.vals=function(){return [...this.m.values()].map(e=>e[1])};
PyDict.prototype.ents=function(){return [...this.m.values()].map(e=>new PyTup([e[0],e[1]]))};
PyDict.prototype.size=function(){return this.m.size};

/* ทูเพิล: ใช้กับ .items() เป็นหลัก */
function PyTup(a){this.a=a}

const KW2=['**','//','==','!=','<=','>=','+=','-=','*='];
function tokenize(s){const t=[];let i=0;
  while(i<s.length){const c=s[i];
    if(/\s/.test(c)){i++;continue}
    if(KW2.includes(s.slice(i,i+2))){t.push({k:'op',v:s.slice(i,i+2)});i+=2;continue}
    if(c==='f'&&(s[i+1]==='"'||s[i+1]==="'")){const q=s[i+1];let j=i+2;
      while(j<s.length&&s[j]!==q)j++;
      if(j>=s.length)throw new PyErr('ลืมปิดเครื่องหมายคำพูด');
      t.push({k:'fstr',v:s.slice(i+2,j)});i=j+1;continue}
    if(c==='"'||c==="'"){let j=i+1;
      while(j<s.length&&s[j]!==c)j++;
      if(j>=s.length)throw new PyErr('ลืมปิดเครื่องหมายคำพูด');
      t.push({k:'str',v:s.slice(i+1,j)});i=j+1;continue}
    if(/[0-9]/.test(c)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;
      t.push({k:'num',v:parseFloat(s.slice(i,j))});i=j;continue}
    if(/[A-Za-z_฀-๿]/.test(c)){let j=i;while(j<s.length&&/[A-Za-z0-9_฀-๿]/.test(s[j]))j++;
      t.push({k:'id',v:s.slice(i,j)});i=j;continue}
    if('+-*/%(),<>[]{}:.'.includes(c)){t.push({k:'op',v:c});i++;continue}
    throw new PyErr('ยังไม่รู้จักเครื่องหมาย '+c)}
  return t}

function repr(v){
  if(typeof v==='string')return "'"+v.replace(/'/g,"\\'")+"'";
  return fmt(v)}
function fmt(v){
  if(v===true)return 'True';
  if(v===false)return 'False';
  if(v===null||v===undefined)return 'None';
  if(Array.isArray(v))return '['+v.map(repr).join(', ')+']';
  if(v instanceof PyTup)return '('+v.a.map(repr).join(', ')+(v.a.length===1?',':'')+')';
  if(v instanceof PyDict)return '{'+v.ents().map(e=>repr(e.a[0])+': '+repr(e.a[1])).join(', ')+'}';
  return String(v)}
function truthy(v){
  if(typeof v==='number')return v!==0;
  if(typeof v==='string')return v!=='';
  if(Array.isArray(v))return v.length>0;
  if(v instanceof PyTup)return v.a.length>0;
  if(v instanceof PyDict)return v.size()>0;
  if(v===null||v===undefined)return false;
  return !!v}
function same(a,b){
  if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((x,i)=>same(x,b[i]));
  if(a instanceof PyTup&&b instanceof PyTup)return same(a.a,b.a);
  if(a instanceof PyDict&&b instanceof PyDict){
    if(a.size()!==b.size())return false;
    return a.ents().every(e=>b.hasv(e.a[0])&&same(b.getv(e.a[0]),e.a[1]))}
  return a===b}
const tyName=v=>Array.isArray(v)?'ลิสต์':v instanceof PyDict?'พจนานุกรม':v instanceof PyTup?'ทูเพิล':
  typeof v==='string'?'ข้อความ':typeof v==='number'?'ตัวเลข':typeof v==='boolean'?'ค่าจริงเท็จ':'ค่านี้';
const seqOf=v=>Array.isArray(v)?v:v instanceof PyTup?v.a:null;

let _INQ=[];          /* คิวของค่าที่ผู้ใช้พิมพ์เข้ามา */
let _FUNCS=null;      /* ฟังก์ชันที่ผู้เรียนนิยามเอง */
let _CALL=null;       /* ตัวเรียกฟังก์ชันเหล่านั้น ตั้งค่าโดย runPy */

function parseExpr(t,vars){let p=0;
  const at=()=>t[p], eat=v=>{if(t[p]&&t[p].v===v){p++;return true}return false};
  function fstr(raw){let o='',i=0;
    while(i<raw.length){if(raw[i]==='{'){let j=i+1,d=1;
        while(j<raw.length&&d){if(raw[j]==='{')d++;if(raw[j]==='}')d--;if(d)j++}
        if(d)throw new PyErr('ลืมปิดวงเล็บปีกกา');
        o+=fmt(parseExpr(tokenize(raw.slice(i+1,j)),vars));i=j+1}else{o+=raw[i];i++}}
    return o}
  function args(close){const a=[];
    if(!(at()&&at().v===close)){a.push(orE());while(eat(','))a.push(orE())}
    if(!eat(close))throw new PyErr('ลืมปิดวงเล็บ');
    return a}
  function num(v,what){if(typeof v!=='number')throw new PyErr(what+'ต้องเป็นตัวเลข');return v}
  function callBuiltin(name,a){
    switch(name){
      case 'input':return _INQ.length?String(_INQ.shift()):'';
      case 'float':return Number(a[0])||0;
      case 'round':return Math.round(Number(a[0])||0);
      case 'int':{const v=a[0];
        if(typeof v==='string'){const n=parseFloat(v);
          if(isNaN(n))throw new PyErr('แปลงข้อความ "'+v+'" เป็นตัวเลขไม่ได้');return Math.trunc(n)}
        return Math.trunc(Number(v)||0)}
      case 'str':return fmt(a[0]);
      case 'bool':return truthy(a[0]);
      case 'abs':return Math.abs(num(a[0],'abs() '));
      case 'len':{const v=a[0];
        if(typeof v==='string')return v.length;
        const s=seqOf(v);if(s)return s.length;
        if(v instanceof PyDict)return v.size();
        throw new PyErr('len() ใช้กับ'+tyName(v)+'ไม่ได้')}
      case 'range':{const n=a.map(x=>num(x,'range() '));
        let lo=0,hi=n[0],st=1;
        if(n.length>=2){lo=n[0];hi=n[1]}
        if(n.length>=3)st=n[2];
        if(st===0)throw new PyErr('range step เป็น 0 ไม่ได้');
        const out=[];for(let c=lo;st>0?c<hi:c>hi;c+=st){out.push(c);
          if(out.length>5000)throw new PyErr('range ยาวเกินไป')}
        return out}
      case 'list':{const v=a[0];
        if(v===undefined)return [];
        if(typeof v==='string')return v.split('');
        const s=seqOf(v);if(s)return s.slice();
        if(v instanceof PyDict)return v.keys();
        throw new PyErr('list() ใช้กับ'+tyName(v)+'ไม่ได้')}
      case 'sum':{const s=seqOf(a[0]);
        if(!s)throw new PyErr('sum() ต้องการลิสต์');
        return s.reduce((x,y)=>x+num(y,'สมาชิกในลิสต์ของ sum() '),0)}
      case 'max':
      case 'min':{let s=a.length===1?seqOf(a[0]):a;
        if(!s)throw new PyErr(name+'() ต้องการลิสต์หรือหลายค่า');
        if(!s.length)throw new PyErr(name+'() ใช้กับลิสต์ว่างไม่ได้');
        return s.reduce((x,y)=>(name==='max'?(y>x):(y<x))?y:x)}
      case 'sorted':{const s=seqOf(a[0]);
        if(!s)throw new PyErr('sorted() ต้องการลิสต์');
        return sortArr(s.slice())}
    }
    return undefined}
  function sortArr(arr){
    if(arr.every(x=>typeof x==='number'))return arr.sort((x,y)=>x-y);
    if(arr.every(x=>typeof x==='string'))return arr.sort((x,y)=>x<y?-1:x>y?1:0);
    throw new PyErr('เรียงลำดับได้เฉพาะลิสต์ที่เป็นตัวเลขล้วนหรือข้อความล้วน');
  }
  function idx(v,i){
    if(typeof v==='string'||seqOf(v)){
      const s=typeof v==='string'?v:seqOf(v);
      const n=num(i,'ตำแหน่งในลิสต์ ');
      const j=n<0?s.length+n:n;
      if(j<0||j>=s.length)throw new PyErr('ตำแหน่ง '+n+' เกินขอบเขต ('+tyName(v)+'มี '+s.length+' ตัว)');
      return typeof v==='string'?v[j]:s[j]}
    if(v instanceof PyDict){
      if(!v.hasv(i))throw new PyErr('ไม่มีคีย์ '+repr(i)+' ในพจนานุกรม');
      return v.getv(i)}
    throw new PyErr('ใช้วงเล็บเหลี่ยมกับ'+tyName(v)+'ไม่ได้')}
  function slice(v,a1,a2){
    const s=typeof v==='string'?v:seqOf(v);
    if(!s)throw new PyErr('ตัดช่วงกับ'+tyName(v)+'ไม่ได้');
    let lo=a1===null?0:num(a1,'ช่วงเริ่ม '),hi=a2===null?s.length:num(a2,'ช่วงจบ ');
    if(lo<0)lo+=s.length;if(hi<0)hi+=s.length;
    const r=typeof v==='string'?v.slice(lo,hi):s.slice(lo,hi);
    return r}
  function method(v,name,a){
    const s=seqOf(v);
    if(Array.isArray(v)){
      if(name==='append'){v.push(a[0]);return null}
      if(name==='pop'){if(!v.length)throw new PyErr('ลิสต์ว่าง pop() ไม่ได้');
        return a.length?v.splice(num(a[0],'ตำแหน่ง '),1)[0]:v.pop()}
      if(name==='insert'){v.splice(num(a[0],'ตำแหน่ง '),0,a[1]);return null}
      if(name==='remove'){const k=v.findIndex(x=>same(x,a[0]));
        if(k<0)throw new PyErr('ไม่มีค่า '+repr(a[0])+' ในลิสต์');v.splice(k,1);return null}
      if(name==='sort'){sortArr(v);return null}
      if(name==='reverse'){v.reverse();return null}
      if(name==='count')return v.filter(x=>same(x,a[0])).length;
      if(name==='index'){const k=v.findIndex(x=>same(x,a[0]));
        if(k<0)throw new PyErr('ไม่มีค่า '+repr(a[0])+' ในลิสต์');return k}
    }
    if(typeof v==='string'){
      if(name==='upper')return v.toUpperCase();
      if(name==='lower')return v.toLowerCase();
      if(name==='strip')return v.trim();
      if(name==='split'){const sep=a.length?a[0]:null;
        return sep===null?v.trim().split(/\s+/).filter(x=>x!==''):v.split(String(sep))}
      if(name==='join'){const q=seqOf(a[0]);
        if(!q)throw new PyErr('join() ต้องการลิสต์');
        return q.map(x=>{if(typeof x!=='string')throw new PyErr('join() ต่อได้เฉพาะข้อความ');return x}).join(v)}
      if(name==='replace')return v.split(String(a[0])).join(String(a[1]));
      if(name==='startswith')return v.startsWith(String(a[0]));
      if(name==='endswith')return v.endsWith(String(a[0]));
      if(name==='count')return a[0]===''?0:v.split(String(a[0])).length-1;
      if(name==='find')return v.indexOf(String(a[0]));
    }
    if(v instanceof PyDict){
      if(name==='keys')return v.keys();
      if(name==='values')return v.vals();
      if(name==='items')return v.ents();
      if(name==='get')return v.hasv(a[0])?v.getv(a[0]):(a.length>1?a[1]:null);
      if(name==='pop'){if(!v.hasv(a[0])){if(a.length>1)return a[1];
          throw new PyErr('ไม่มีคีย์ '+repr(a[0])+' ในพจนานุกรม')}
        const old=v.getv(a[0]);v.delv(a[0]);return old}
    }
    throw new PyErr(tyName(v)+'ไม่มีเมธอดชื่อ '+name+'()')}
  function primary(){const x=at();
    if(!x)throw new PyErr('นิพจน์ไม่สมบูรณ์');
    if(x.k==='id'&&x.v==='not'){p++;return !truthy(unary())}
    if(x.k==='op'&&x.v==='-'){p++;const v=unary();
      if(typeof v!=='number')throw new PyErr('ใส่ลบหน้า'+tyName(v)+'ไม่ได้');return -v}
    if(x.k==='op'&&x.v==='('){p++;
      const first=orE();
      if(at()&&at().v===','){const items=[first];
        while(eat(','))if(!(at()&&at().v===')'))items.push(orE());
        if(!eat(')'))throw new PyErr('ลืมปิดวงเล็บ');
        return new PyTup(items)}
      if(!eat(')'))throw new PyErr('ลืมปิดวงเล็บ');
      return first}
    if(x.k==='op'&&x.v==='['){p++;return args(']')}
    if(x.k==='op'&&x.v==='{'){p++;const d=new PyDict();
      if(!(at()&&at().v==='}')){
        for(;;){const k=orE();
          if(!eat(':'))throw new PyErr('พจนานุกรมต้องเขียนเป็น คีย์: ค่า');
          d.setv(k,orE());
          if(!eat(','))break}}
      if(!eat('}'))throw new PyErr('ลืมปิดวงเล็บปีกกา');
      return d}
    if(x.k==='num'||x.k==='str'){p++;return x.v}
    if(x.k==='fstr'){p++;return fstr(x.v)}
    if(x.k==='id'){p++;
      if(x.v==='True')return true;
      if(x.v==='False')return false;
      if(x.v==='None')return null;
      if(t[p]&&t[p].v==='('){p++;const a=args(')');
        if(_FUNCS&&Object.prototype.hasOwnProperty.call(_FUNCS,x.v))return _CALL(x.v,a);
        const r=callBuiltin(x.v,a);
        if(r!==undefined)return r;
        if(r===undefined&&['input','str','len','list','sorted','sum'].includes(x.v))return r;
        throw new PyErr('ยังไม่รู้จักฟังก์ชัน '+x.v+'()')}
      if(!(x.v in vars))throw new PyErr('ยังไม่มีตัวแปรชื่อ '+x.v);
      return vars[x.v]}
    throw new PyErr('อ่านไม่ออกตรง '+x.v)}
  function unary(){let v=primary();
    for(;;){const x=at();
      if(!x)break;
      if(x.k==='op'&&x.v==='['){p++;
        let a1=null,a2=null,isSl=false;
        if(!(at()&&at().v===':'))a1=orE();
        if(at()&&at().v===':'){isSl=true;p++;if(!(at()&&at().v===']'))a2=orE()}
        if(!eat(']'))throw new PyErr('ลืมปิดวงเล็บเหลี่ยม');
        v=isSl?slice(v,a1,a2):idx(v,a1);continue}
      if(x.k==='op'&&x.v==='.'){p++;const nm=at();
        if(!nm||nm.k!=='id')throw new PyErr('หลังจุดต้องเป็นชื่อเมธอด');
        p++;
        if(!(at()&&at().v==='('))throw new PyErr('เมธอด '+nm.v+' ต้องมีวงเล็บต่อท้าย');
        p++;v=method(v,nm.v,args(')'));continue}
      break}
    return v}
  function power(){let v=unary();
    if(at()&&at().k==='op'&&at().v==='**'){p++;const r=power();
      if(typeof v!=='number'||typeof r!=='number')throw new PyErr('ยกกำลังต้องเป็นตัวเลขทั้งสองข้าง');
      return Math.pow(v,r)}
    return v}
  function term(){let v=power();
    while(at()&&at().k==='op'&&['*','/','%','//'].includes(at().v)){const o=at().v;p++;const r=power();
      if(typeof v==='string'&&typeof r==='number'&&o==='*'){v=v.repeat(Math.max(0,Math.trunc(r)));continue}
      if(Array.isArray(v)&&typeof r==='number'&&o==='*'){const b=[];
        for(let c=0;c<Math.max(0,Math.trunc(r));c++)b.push(...v);v=b;continue}
      if(typeof v!=='number'||typeof r!=='number')throw new PyErr('คูณหารกับ'+tyName(typeof v!=='number'?v:r)+'ไม่ได้');
      if((o==='/'||o==='%'||o==='//')&&r===0)throw new PyErr('หารด้วยศูนย์ไม่ได้');
      v=o==='*'?v*r:o==='/'?v/r:o==='//'?Math.floor(v/r):((v%r)+r)%r}
    return v}
  function add(){let v=term();
    while(at()&&at().k==='op'&&['+','-'].includes(at().v)){const o=at().v;p++;const r=term();
      if(Array.isArray(v)&&Array.isArray(r)){
        if(o==='-')throw new PyErr('ลบลิสต์ไม่ได้');
        v=v.concat(r);continue}
      if(typeof v==='string'||typeof r==='string'){
        if(o==='-')throw new PyErr('ลบข้อความไม่ได้');
        if(typeof v!==typeof r)throw new PyErr('เอาข้อความบวกกับ'+tyName(typeof v==='string'?r:v)+'ตรง ๆ ไม่ได้ ต้องใช้ str() ครอบก่อน');
        v=v+r;continue}
      if(typeof v!=='number'||typeof r!=='number')throw new PyErr('บวกลบกับ'+tyName(typeof v!=='number'?v:r)+'ไม่ได้');
      v=o==='+'?v+r:v-r}
    return v}
  function contains(box,x){
    if(typeof box==='string')return box.indexOf(String(x))>=0;
    const s=seqOf(box);if(s)return s.some(y=>same(y,x));
    if(box instanceof PyDict)return box.hasv(x);
    throw new PyErr('ใช้ in กับ'+tyName(box)+'ไม่ได้')}
  function cmp(){let v=add();
    for(;;){const x=at();
      if(!x)break;
      if(x.k==='id'&&x.v==='in'){p++;v=contains(add(),v);continue}
      if(x.k==='id'&&x.v==='not'&&t[p+1]&&t[p+1].v==='in'){p+=2;v=!contains(add(),v);continue}
      if(x.k==='op'&&['==','!=','<','>','<=','>='].includes(x.v)){const o=x.v;p++;const r=add();
        if(o==='==')  {v=same(v,r);continue}
        if(o==='!=')  {v=!same(v,r);continue}
        if(typeof v!==typeof r||typeof v==='boolean')
          throw new PyErr('เทียบ'+tyName(v)+'กับ'+tyName(r)+'ด้วย '+o+' ไม่ได้');
        v=o==='<'?v<r:o==='>'?v>r:o==='<='?v<=r:v>=r;continue}
      break}
    return v}
  function andE(){let v=cmp();while(at()&&at().k==='id'&&at().v==='and'){p++;const r=cmp();v=truthy(v)&&truthy(r)}return v}
  function orE(){let v=andE();while(at()&&at().k==='id'&&at().v==='or'){p++;const r=andE();v=truthy(v)||truthy(r)}return v}
  const out=orE();if(p<t.length)throw new PyErr('มีบางอย่างเกินมาตรง '+t[p].v);return out}

const NAME='[A-Za-z_\\u0E00-\\u0E7F][A-Za-z0-9_\\u0E00-\\u0E7F]*';

function runPy(src,preVars,inputs){
  _INQ=(inputs||[]).slice();
  const raw=String(src||'').replace(/\t/g,'    ').split('\n');
  const vars=Object.assign({},preVars||{}),out=[];let steps=0,depth=0;
  const funcs={};_FUNCS=funcs;
  const ind=l=>l.length-l.replace(/^ +/,'').length;
  function bodyOf(i,myInd,to){let j=i+1,bi=null;
    while(j<to){const l=raw[j];if(!l.trim()){j++;continue}
      const k=ind(l);if(k<=myInd)break;if(bi===null)bi=k;j++}
    return {s:i+1,e:j,bi}}
  function splitArgs(str){const parts=[];let d=0,cur='',q=null;
    for(const ch of str){
      if(q){cur+=ch;if(ch===q)q=null;continue}
      if(ch==='"'||ch==="'"){q=ch;cur+=ch;continue}
      if('([{'.includes(ch))d++;
      if(')]}'.includes(ch))d--;
      if(ch===','&&d===0){parts.push(cur);cur=''}else cur+=ch}
    if(cur.trim())parts.push(cur);
    return parts}
  _CALL=(name,a)=>{
    const f=funcs[name];
    if(++depth>60){depth--;throw new PyErr('ฟังก์ชันเรียกตัวเองลึกเกินไป อาจลืมเงื่อนไขหยุด')}
    if(a.length>f.ps.length)throw new PyErr(name+'() รับ '+f.ps.length+' ค่า แต่ส่งมา '+a.length+' ค่า');
    const local=Object.assign({},vars);
    f.ps.forEach((pn,k)=>{
      if(k<a.length)local[pn]=a[k];
      else if(f.df[pn]!==undefined)local[pn]=f.df[pn];
      else throw new PyErr(name+'() ยังขาดค่าของ '+pn)});
    let rv=null;
    try{block(f.s,f.e,f.bi,local)}
    catch(e){if(e&&e.__ret)rv=e.v;else{depth--;throw e}}
    depth--;return rv};
  function assignTo(target,val,sc){
    let m;
    if(m=new RegExp('^('+NAME+')$').exec(target)){sc[m[1]]=val;return}
    if(m=new RegExp('^('+NAME+')\\s*\\[(.+)\\]$').exec(target)){
      if(!(m[1] in sc))throw new PyErr('ยังไม่มีตัวแปรชื่อ '+m[1]);
      const box=sc[m[1]],key=parseExpr(tokenize(m[2]),sc);
      if(Array.isArray(box)){
        const n=typeof key==='number'?key:NaN;
        if(isNaN(n))throw new PyErr('ตำแหน่งในลิสต์ต้องเป็นตัวเลข');
        const j=n<0?box.length+n:n;
        if(j<0||j>=box.length)throw new PyErr('ตำแหน่ง '+n+' เกินขอบเขต (ลิสต์มี '+box.length+' ตัว)');
        box[j]=val;return}
      if(box instanceof PyDict){box.setv(key,val);return}
      throw new PyErr('กำหนดค่าใส่'+tyName(box)+'ด้วยวงเล็บเหลี่ยมไม่ได้')}
    throw new PyErr('ยังไม่รองรับการกำหนดค่าแบบนี้: '+target)}
  function iterOf(v){
    if(typeof v==='string')return v.split('');
    const s=seqOf(v);if(s)return s.slice();
    if(v instanceof PyDict)return v.keys();
    throw new PyErr('วนซ้ำกับ'+tyName(v)+'ไม่ได้')}
  function runLoopBody(bd,sc){
    try{block(bd.s,bd.e,bd.bi,sc)}
    catch(e){if(e&&e.__cont)return 'c';if(e&&e.__brk)return 'b';throw e}
    return ''}
  function block(from,to,indent,sc){let i=from;
    while(i<to){const line=raw[i],txt=line.trim();
      if(!txt||txt.startsWith('#')){i++;continue}
      if(ind(line)<indent)return;
      if(++steps>40000)throw new PyErr('โปรแกรมทำงานนานเกินไป น่าจะมีลูปที่ไม่จบ');
      let m;
      if(m=new RegExp('^def\\s+('+NAME+')\\s*\\((.*)\\)\\s*:$').exec(txt)){
        const bd=bodyOf(i,ind(line),to);
        if(bd.bi===null)throw new PyErr('หลัง def ต้องมีบรรทัดที่ย่อหน้าเข้าไป');
        const ps=[],df={};
        splitArgs(m[2]).forEach(x=>{const q=x.trim();if(!q)return;
          const eq=q.indexOf('=');
          if(eq>0){const nm=q.slice(0,eq).trim();ps.push(nm);df[nm]=parseExpr(tokenize(q.slice(eq+1)),sc)}
          else ps.push(q)});
        funcs[m[1]]={ps,df,s:bd.s,e:bd.e,bi:bd.bi};
        i=bd.e;continue}
      if(m=/^return\b(.*)$/.exec(txt)){
        const v=m[1].trim()?parseExpr(tokenize(m[1]),sc):null;
        throw {__ret:true,v}}
      if(/^break$/.test(txt))throw {__brk:true};
      if(/^continue$/.test(txt))throw {__cont:true};
      if(m=new RegExp('^for\\s+('+NAME+')\\s+in\\s+range\\s*\\((.+)\\)\\s*:$').exec(txt)){
        const nums=splitArgs(m[2]).map(x=>parseExpr(tokenize(x),sc));
        if(nums.some(n=>typeof n!=='number'))throw new PyErr('range ต้องการตัวเลข');
        let a=0,b=nums[0],st=1;
        if(nums.length>=2){a=nums[0];b=nums[1]}
        if(nums.length>=3)st=nums[2];
        if(st===0)throw new PyErr('range step เป็น 0 ไม่ได้');
        const bd=bodyOf(i,ind(line),to);
        if(bd.bi===null)throw new PyErr('หลัง for ต้องมีบรรทัดที่ย่อหน้าเข้าไป');
        let gu=0;
        for(let c=a;st>0?c<b:c>b;c+=st){if(++gu>5000)throw new PyErr('ลูปยาวเกินไป');
          sc[m[1]]=c;if(runLoopBody(bd,sc)==='b')break}
        i=bd.e;continue}
      if(m=new RegExp('^for\\s+('+NAME+'(?:\\s*,\\s*'+NAME+')*)\\s+in\\s+(.+):$').exec(txt)){
        const names=m[1].split(',').map(x=>x.trim());
        const seq=iterOf(parseExpr(tokenize(m[2]),sc));
        const bd=bodyOf(i,ind(line),to);
        if(bd.bi===null)throw new PyErr('หลัง for ต้องมีบรรทัดที่ย่อหน้าเข้าไป');
        let gu=0,stop=false;
        for(const item of seq){
          if(++gu>5000)throw new PyErr('ลูปยาวเกินไป');
          if(names.length===1)sc[names[0]]=item;
          else{const parts=seqOf(item);
            if(!parts||parts.length!==names.length)
              throw new PyErr('แยกค่าเป็น '+names.length+' ตัวไม่ได้ เพราะแต่ละรอบได้'+tyName(item));
            names.forEach((nm,k)=>sc[nm]=parts[k])}
          if(runLoopBody(bd,sc)==='b'){stop=true;break}}
        i=bd.e;continue}
      if(m=/^while\s+(.+):$/.exec(txt)){
        const bd=bodyOf(i,ind(line),to);
        if(bd.bi===null)throw new PyErr('หลัง while ต้องมีบรรทัดที่ย่อหน้าเข้าไป');
        let gu=0;
        while(truthy(parseExpr(tokenize(m[1]),sc))){
          if(++gu>5000)throw new PyErr('while วนไม่จบ ลืมทำให้เงื่อนไขเป็นเท็จหรือเปล่า');
          if(runLoopBody(bd,sc)==='b')break}
        i=bd.e;continue}
      if(m=/^if\s+(.+):$/.exec(txt)){
        const myInd=ind(line),brs=[];
        let bd=bodyOf(i,myInd,to);
        if(bd.bi===null)throw new PyErr('หลัง if ต้องมีบรรทัดที่ย่อหน้าเข้าไป');
        brs.push({c:m[1],b:bd});let k=bd.e;
        while(k<to){const l=raw[k];if(!l.trim()){k++;continue}
          if(ind(l)!==myInd)break;const t2=l.trim();let m2;
          if(m2=/^elif\s+(.+):$/.exec(t2)){const b2=bodyOf(k,myInd,to);
            if(b2.bi===null)throw new PyErr('หลัง elif ต้องมีบรรทัดที่ย่อหน้าเข้าไป');
            brs.push({c:m2[1],b:b2});k=b2.e;continue}
          if(/^else\s*:$/.test(t2)){const b2=bodyOf(k,myInd,to);
            if(b2.bi===null)throw new PyErr('หลัง else ต้องมีบรรทัดที่ย่อหน้าเข้าไป');
            brs.push({c:null,b:b2});k=b2.e}
          break}
        for(const br of brs){if(br.c===null||truthy(parseExpr(tokenize(br.c),sc))){block(br.b.s,br.b.e,br.b.bi,sc);break}}
        i=k;continue}
      if(/^(elif|else)\b/.test(txt))throw new PyErr(txt.split(/\s/)[0]+' ต้องมี if อยู่ข้างบนที่ย่อหน้าตรงกัน');
      if(m=/^print\s*\((.*)\)$/.exec(txt)){
        const inner=m[1].trim();
        if(!inner){out.push('');i++;continue}
        out.push(splitArgs(inner).map(x=>fmt(parseExpr(tokenize(x),sc))).join(' '));
        if(out.length>500)throw new PyErr('พิมพ์ออกมาเกิน 500 บรรทัด — ลูปอาจจะไม่จบ');
        i++;continue}
      if(m=/^(.+?)\s*(\+=|-=|\*=)\s*(.+)$/.exec(txt)){
        const tgt=m[1].trim();
        if(new RegExp('^'+NAME+'(\\s*\\[.+\\])?$').test(tgt)){
          const curv=parseExpr(tokenize(tgt),sc);
          const addv=parseExpr(tokenize(m[3]),sc);
          const op=m[2][0];
          let nv;
          if(op==='+'){
            if(Array.isArray(curv)&&Array.isArray(addv))nv=curv.concat(addv);
            else if(typeof curv==='string'||typeof addv==='string'){
              if(typeof curv!==typeof addv)throw new PyErr('เอาข้อความบวกกับ'+tyName(typeof curv==='string'?addv:curv)+'ตรง ๆ ไม่ได้ ต้องใช้ str() ครอบก่อน');
              nv=curv+addv}
            else nv=curv+addv}
          else{
            if(typeof curv!=='number'||typeof addv!=='number')throw new PyErr('ใช้ '+m[2]+' ได้เฉพาะกับตัวเลข');
            nv=op==='-'?curv-addv:curv*addv}
          assignTo(tgt,nv,sc);i++;continue}}
      if(m=/^(.+?)\s*=(?!=)\s*(.+)$/.exec(txt)){
        const tgt=m[1].trim();
        if(new RegExp('^'+NAME+'(\\s*\\[.+\\])?$').test(tgt)){
          assignTo(tgt,parseExpr(tokenize(m[2]),sc),sc);i++;continue}}
      /* บรรทัดที่เป็นการเรียกใช้อย่างเดียว เช่น a.append(5) หรือ ฟังก์ชันที่นิยามเอง */
      if(/[.(]/.test(txt)){parseExpr(tokenize(txt),sc);i++;continue}
      throw new PyErr('ยังไม่รองรับคำสั่งนี้: '+txt)}}
  let err=null;
  try{block(0,raw.length,0,vars)}
  catch(e){
    if(e&&e.__ret)err='return อยู่นอกฟังก์ชัน';
    else if(e&&e.__brk)err='break อยู่นอกลูป';
    else if(e&&e.__cont)err='continue อยู่นอกลูป';
    else err=e&&e.msg?e.msg:String(e)}
  _FUNCS=null;_CALL=null;
  return {out,err,vars}}


/* ===================== หลักสูตร: ลำดับขั้นการเรียนรู้ ===================== */
const CUR=[
{n:1,t:'เริ่มต้นกับไพทอน',d:'print, ข้อความ, คอมเมนต์',s:[
 {k:'1.1',t:'print ครั้งแรก',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไรออกมา',code:'print("สวัสดี")',
   o:['สวัสดี','"สวัสดี"','print("สวัสดี")','ไม่แสดงอะไร'],a:0,
   w:'print คือคำสั่งให้แสดงผล ส่วนเครื่องหมายคำพูดเป็นแค่ที่คั่นบอกว่าตรงไหนคือข้อความ ไม่ถูกแสดงออกมาด้วย'},
  {y:'fill',q:'เติมคำสั่งให้แสดงคำว่า ยินดีต้อนรับ',code:'___("ยินดีต้อนรับ")',a:['print'],
   w:'ทุกครั้งที่อยากให้คอมพิวเตอร์พูดอะไรออกมา ต้องใช้ print'},
  {y:'fix',q:'โค้ดนี้รันไม่ได้ ซ่อมให้แสดงคำว่า พาลาดิน',start:'print(พาลาดิน)',
   cases:[{v:{},o:['พาลาดิน']}],hint:'ข้อความต้องอยู่ในเครื่องหมายคำพูด " "',sol:'print("พาลาดิน")',
   w:'ถ้าไม่ใส่คำพูด ไพทอนจะคิดว่าเป็นชื่อตัวแปร แล้วหาไม่เจอ · ชื่อตัวแปรต้องเป็นภาษาอังกฤษเสมอ'},
  {y:'code',q:'เขียนโปรแกรมแสดงคำว่า ระบบออนไลน์',start:'',cases:[{v:{},o:['ระบบออนไลน์']}],
   hint:'print("ข้อความ")',sol:'print("ระบบออนไลน์")',w:'นี่คือบรรทัดแรกของทุกโปรแกรมที่คุณจะเขียนต่อจากนี้'}]},
 {k:'1.2',t:'ข้อความหลายบรรทัด',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงกี่บรรทัด',code:'print("A")\nprint("B")\nprint("C")',
   o:['3 บรรทัด','1 บรรทัด','2 บรรทัด','ไม่แสดง'],a:0,w:'print หนึ่งครั้ง = หนึ่งบรรทัด คำสั่งทำงานไล่จากบนลงล่าง'},
  {y:'predict',q:'บรรทัดไหนถูกแสดงออกมาบ้าง',code:'print("เปิดประตู")\n# print("ปิดประตู")\nprint("ผ่านไปได้")',
   o:['เปิดประตู และ ผ่านไปได้','ทั้งสามบรรทัด','เฉพาะ เปิดประตู','ไม่แสดงอะไร'],a:0,
   w:'บรรทัดที่ขึ้นต้นด้วย # คือคอมเมนต์ ไพทอนข้ามไปเลย ใช้เขียนโน้ตเตือนตัวเอง'},
  {y:'code',q:'แสดงสองบรรทัด บรรทัดแรก เริ่มภารกิจ บรรทัดสอง เตรียมพร้อม',start:'',
   cases:[{v:{},o:['เริ่มภารกิจ','เตรียมพร้อม']}],hint:'ใช้ print สองครั้ง',
   sol:'print("เริ่มภารกิจ")\nprint("เตรียมพร้อม")',w:'ลำดับของคำสั่งสำคัญเสมอ สลับที่กันผลก็เปลี่ยน'},
  {y:'fix',q:'ทำให้โปรแกรมแสดง 3 บรรทัด คือ 1 2 3',start:'print("1")\nprint("3")',
   cases:[{v:{},o:['1','2','3']}],hint:'ขาดบรรทัดกลางไป',sol:'print("1")\nprint("2")\nprint("3")',
   w:'การอ่านผลลัพธ์แล้วเทียบกับที่ต้องการ คือทักษะที่คุณจะใช้ไปตลอด'}]}]},

{n:2,t:'ตัวแปร',d:'กล่องเก็บค่า ชนิดข้อมูล การเปลี่ยนค่า',s:[
 {k:'2.1',t:'สร้างตัวแปร',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'name = "เอเธน่า"\nprint(name)',
   o:['เอเธน่า','name','"เอเธน่า"','ผิดพลาด'],a:0,
   w:'เครื่องหมาย = คือการเก็บค่าใส่กล่อง เมื่อเรียกชื่อกล่อง ไพทอนเอาค่าข้างในมาให้'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'x = 5\ny = x\nprint(y)',o:['5','x','y','0'],a:0,
   w:'y = x คือคัดลอกค่าจากกล่อง x มาใส่กล่อง y'},
  {y:'fill',q:'เติมให้ตัวแปรชื่อ hp เก็บเลข 100',code:'hp ___ 100',a:['='],
   w:'= ในไพทอนไม่ได้แปลว่าเท่ากับ แต่แปลว่า "เอาค่าทางขวาใส่กล่องทางซ้าย"'},
  {y:'code',q:'สร้างตัวแปรชื่อ city เก็บคำว่า โอเอซิส แล้วแสดงออกมา',start:'',
   cases:[{v:{},o:['โอเอซิส']}],hint:'สองบรรทัด บรรทัดแรกเก็บค่า บรรทัดสองแสดง',
   sol:'city = "โอเอซิส"\nprint(city)',w:'ตัวแปรทำให้แก้ค่าที่เดียวแล้วเปลี่ยนทั้งโปรแกรม'}]},
 {k:'2.2',t:'ตัวเลขกับข้อความต่างกัน',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'print(2 + 3)',o:['5','23','2 + 3','ผิดพลาด'],a:0,
   w:'ตัวเลขไม่มีคำพูดครอบ ไพทอนจึงคำนวณให้'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'print("2" + "3")',o:['23','5','2 + 3','ผิดพลาด'],a:0,
   w:'มีคำพูดครอบ = เป็นข้อความ การบวกข้อความคือเอามาต่อกัน ไม่ใช่บวกเลข'},
  {y:'predict',q:'โปรแกรมนี้เกิดอะไรขึ้น',code:'print("อายุ" + 16)',
   o:['ผิดพลาด เพราะเอาข้อความบวกตัวเลข','แสดง อายุ16','แสดง อายุ 16','แสดง 16'],a:0,
   w:'ข้อความกับตัวเลขบวกกันตรง ๆ ไม่ได้ ต้องใช้ str() ครอบตัวเลขก่อน'},
  {y:'fix',q:'ซ่อมให้แสดงคำว่า เลเวล7',start:'print("เลเวล" + 7)',cases:[{v:{},o:['เลเวล7']}],
   hint:'ใช้ str(7) เพื่อเปลี่ยนตัวเลขเป็นข้อความ',sol:'print("เลเวล" + str(7))',
   w:'str() คือเครื่องแปลงตัวเลขให้เป็นข้อความ'},
  {y:'code',q:'ตัวแปร lv เก็บเลข 7 ไว้แล้ว เขียนต่อให้แสดงคำว่า พลังระดับ 7',start:'lv = 7\n',
   cases:[{v:{},o:['พลังระดับ 7']}],hint:'f-string ง่ายที่สุด: print(f"พลังระดับ {lv}")',
   sol:'lv = 7\nprint(f"พลังระดับ {lv}")',
   w:'f-string ใส่ค่าตัวแปรลงในข้อความได้เลย ไม่ต้องแปลงชนิดและไม่ต้องบวก'}]},
 {k:'2.3',t:'เปลี่ยนค่าตัวแปร',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'hp = 100\nhp = 80\nprint(hp)',o:['80','100','180','20'],a:0,
   w:'ค่าใหม่ทับค่าเก่า กล่องเก็บได้ทีละค่าเท่านั้น'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'hp = 100\nhp = hp - 30\nprint(hp)',o:['70','100','30','130'],a:0,
   w:'อ่านจากขวาไปซ้าย คิด hp - 30 ได้ 70 ก่อน แล้วค่อยเก็บกลับลงกล่อง hp'},
  {y:'fill',q:'เติมให้ coin เพิ่มขึ้น 50',code:'coin = 20\ncoin = ___ + 50\nprint(coin)',a:['coin'],
   w:'รูปแบบนี้ใช้บ่อยมาก คือเอาค่าเดิมมาคิดต่อแล้วเก็บกลับที่เดิม'},
  {y:'code',q:'เริ่มด้วย hp = 50 โดนโจมตีลด 15 แล้วฟื้น 10 แสดง hp สุดท้าย',start:'hp = 50\n',
   cases:[{v:{},o:['45']}],hint:'ลดก่อนแล้วค่อยเพิ่ม แต่ละครั้งเก็บกลับลงตัวแปรเดิม',
   sol:'hp = 50\nhp = hp - 15\nhp = hp + 10\nprint(hp)',w:'นี่คือวิธีที่เกมทุกเกมเก็บค่าเลือด'}]}]},

{n:3,t:'รับข้อมูลเข้า',d:'input, การแปลงชนิด, รับ-ประมวลผล-แสดงผล',s:[
 {k:'3.1',t:'input ครั้งแรก',it:[
  {y:'predict',q:'ถ้าผู้ใช้พิมพ์ โอดิน โปรแกรมนี้แสดงอะไร',code:'name = input()\nprint(name)',
   o:['โอดิน','name','input()','ว่าง'],a:0,w:'input() คือการหยุดรอรับสิ่งที่ผู้ใช้พิมพ์ แล้วส่งค่านั้นกลับมา'},
  {y:'code',q:'รับชื่อจากผู้ใช้ แล้วแสดงคำว่า สวัสดี ตามด้วยชื่อ (เว้นวรรค)',start:'',
   cases:[{v:{},i:['ธอร์'],o:['สวัสดี ธอร์']},{v:{},i:['เฟรยา'],o:['สวัสดี เฟรยา']}],
   hint:'ใช้ f-string: print(f"สวัสดี {name}")',sol:'name = input()\nprint(f"สวัสดี {name}")',
   w:'ตั้งแต่นี้โปรแกรมของคุณเริ่มคุยกับคนได้แล้ว'},
  {y:'predict',q:'ผู้ใช้พิมพ์ 5 โปรแกรมนี้แสดงอะไร',code:'n = input()\nprint(n + n)',
   o:['55','10','5','ผิดพลาด'],a:0,w:'ข้อควรระวังที่สำคัญที่สุด: input() ให้ค่ากลับมาเป็นข้อความเสมอ แม้ผู้ใช้จะพิมพ์ตัวเลข'}]},
 {k:'3.2',t:'แปลงเป็นตัวเลขด้วย int()',it:[
  {y:'predict',q:'ผู้ใช้พิมพ์ 5 โปรแกรมนี้แสดงอะไร',code:'n = int(input())\nprint(n + n)',
   o:['10','55','5','ผิดพลาด'],a:0,w:'int() เปลี่ยนข้อความให้เป็นจำนวนเต็ม พอเป็นตัวเลขแล้ว + จึงเป็นการบวกจริง'},
  {y:'fix',q:'ผู้ใช้พิมพ์อายุมา ต้องแสดงอายุในอีก 10 ปี',start:'age = input()\nprint(age + 10)',
   cases:[{v:{},i:['16'],o:['26']},{v:{},i:['40'],o:['50']}],hint:'ครอบ input() ด้วย int()',
   sol:'age = int(input())\nprint(age + 10)',w:'ลืม int() คือบั๊กที่เด็กเจอบ่อยที่สุดในโลก'},
  {y:'code',q:'รับตัวเลขสองตัว แล้วแสดงผลบวก',start:'',
   cases:[{v:{},i:['3','4'],o:['7']},{v:{},i:['10','25'],o:['35']}],
   hint:'เรียก int(input()) สองครั้ง เก็บคนละตัวแปร',sol:'a = int(input())\nb = int(input())\nprint(a + b)',
   w:'นี่คือโครง รับ-ประมวลผล-แสดงผล ที่โปรแกรมเกือบทุกตัวใช้'}]},
 {k:'3.3',t:'สูตรคำนวณจากข้อมูลผู้ใช้',it:[
  {y:'predict',q:'ผู้ใช้พิมพ์ 4 แล้วพิมพ์ 5 โปรแกรมนี้แสดงอะไร',
   code:'a = int(input())\nb = int(input())\nprint(a * b + 1)',o:['21','20','45','41'],a:0,
   w:'คูณทำก่อนบวก 4 คูณ 5 ได้ 20 แล้วค่อยบวก 1'},
  {y:'code',q:'รับความกว้างและความยาว แสดงพื้นที่สี่เหลี่ยม',start:'',
   cases:[{v:{},i:['3','4'],o:['12']},{v:{},i:['7','6'],o:['42']}],hint:'พื้นที่ = กว้าง × ยาว ใช้เครื่องหมาย *',
   sol:'w = int(input())\nh = int(input())\nprint(w * h)',w:'โปรแกรมคือสูตรที่ใส่ค่าอะไรก็ได้ ไม่ใช่คำตอบตายตัว'},
  {y:'code',q:'รับคะแนนเต็มและคะแนนที่ได้ แสดงร้อยละ (ตัดเศษทิ้ง)',start:'',
   cases:[{v:{},i:['50','40'],o:['80']},{v:{},i:['20','15'],o:['75']}],
   hint:'ได้ ÷ เต็ม × 100 แล้วใช้ int() ตัดเศษ',sol:'full = int(input())\ngot = int(input())\nprint(int(got / full * 100))',
   w:'ลำดับสำคัญ ถ้าหารทีหลังคูณผลจะเปลี่ยน'},
  {y:'fix',q:'ต้องแสดงข้อความว่า ยอดรวม X บาท แต่โค้ดนี้พัง',
   start:'price = int(input())\nqty = int(input())\nprint("ยอดรวม " + price * qty + " บาท")',
   cases:[{v:{},i:['20','3'],o:['ยอดรวม 60 บาท']}],hint:'ใช้ f-string จะง่ายกว่าการต่อข้อความ',
   sol:'price = int(input())\nqty = int(input())\nprint(f"ยอดรวม {price * qty} บาท")',
   w:'f-string ใส่ค่าลงในข้อความได้เลย ไม่ต้อง str() ไม่ต้องบวก'}]}]},

{n:4,t:'ตัวดำเนินการ',d:'+ - * / // % ** และลำดับการคำนวณ',s:[
 {k:'4.1',t:'บวก ลบ คูณ หาร',it:[
  {y:'predict',q:'ผลลัพธ์คือ',code:'print(7 * 3)',o:['21','73','10','4'],a:0,w:'เครื่องหมายคูณในไพทอนคือ * ไม่ใช่ x'},
  {y:'predict',q:'ผลลัพธ์คือ',code:'print(10 - 3 * 2)',o:['4','14','11','5'],a:0,
   w:'คูณหารทำก่อนบวกลบ เหมือนคณิตศาสตร์ ถ้าอยากให้ลบก่อนต้องใส่วงเล็บ'},
  {y:'fill',q:'เติมเครื่องหมายให้ได้ผลลัพธ์ 4',code:'print(12 ___ 3)',a:['/','//'],
   w:'ทั้ง / และ // ได้ 4 แต่ / ให้ทศนิยม ส่วน // ตัดเศษทิ้ง'},
  {y:'code',q:'แสดงผลของ (8 + 4) คูณ 2',start:'',cases:[{v:{},o:['24']}],
   hint:'ใส่วงเล็บให้บวกก่อน',sol:'print((8 + 4) * 2)',w:'วงเล็บคือเครื่องมือบังคับลำดับ'}]},
 {k:'4.2',t:'หารปัดเศษ // และ เศษ %',it:[
  {y:'predict',q:'ผลลัพธ์คือ',code:'print(17 // 5)',o:['3','3.4','2','4'],a:0,w:'// คือหารแล้วตัดเศษทิ้ง ได้จำนวนเต็ม'},
  {y:'predict',q:'ผลลัพธ์คือ',code:'print(17 % 5)',o:['2','3','3.4','0'],a:0,w:'% คือเศษที่เหลือจากการหาร 17 = 5×3 เหลือ 2'},
  {y:'predict',q:'ผลลัพธ์คือ',code:'print(8 % 2)',o:['0','4','2','1'],a:0,
   w:'เลขคู่หารด้วย 2 ลงตัว เศษเป็น 0 เสมอ เป็นวิธีเช็กเลขคู่คี่ที่ใช้บ่อยมาก'},
  {y:'code',q:'รับจำนวนเหรียญ แล้วแสดงว่าแบ่งให้ 4 คนได้คนละกี่เหรียญ และเหลือเศษเท่าไร (สองบรรทัด)',start:'',
   cases:[{v:{},i:['14'],o:['3','2']},{v:{},i:['20'],o:['5','0']}],hint:'บรรทัดแรกใช้ // บรรทัดสองใช้ %',
   sol:'n = int(input())\nprint(n // 4)\nprint(n % 4)',w:'สองเครื่องหมายนี้ทำงานคู่กันเสมอเวลาแบ่งของ'}]},
 {k:'4.3',t:'ยกกำลังและลำดับ',it:[
  {y:'predict',q:'ผลลัพธ์คือ',code:'print(2 ** 5)',o:['32','10','25','7'],a:0,w:'** คือยกกำลัง 2 ยกกำลัง 5 เท่ากับ 2×2×2×2×2'},
  {y:'predict',q:'ผลลัพธ์คือ',code:'print(2 + 3 * 4 ** 2)',o:['50','80','400','26'],a:0,
   w:'ลำดับคือ ยกกำลัง → คูณหาร → บวกลบ จึงเป็น 4**2=16 แล้ว 3*16=48 แล้ว +2'},
  {y:'code',q:'รับความยาวด้านของสี่เหลี่ยมจัตุรัส แสดงพื้นที่โดยใช้การยกกำลัง',start:'',
   cases:[{v:{},i:['5'],o:['25']},{v:{},i:['12'],o:['144']}],hint:'ด้าน ** 2',
   sol:'d = int(input())\nprint(d ** 2)',w:'เขียนสั้นกว่า d * d และสื่อความหมายชัดกว่า'}]}]},

{n:5,t:'เงื่อนไข',d:'if, if-else, elif, เงื่อนไขประกอบ',s:[
 {k:'5.1',t:'if ทางเดียว',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'hp = 20\nif hp < 30:\n    print("เลือดน้อย")\nprint("จบ")',
   o:['เลือดน้อย แล้ว จบ','เฉพาะ จบ','เฉพาะ เลือดน้อย','ไม่แสดงอะไร'],a:0,
   w:'เงื่อนไขเป็นจริง จึงทำบรรทัดที่ย่อหน้า ส่วน print("จบ") ไม่ได้ย่อหน้า จึงทำเสมอ'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'hp = 80\nif hp < 30:\n    print("เลือดน้อย")\nprint("จบ")',
   o:['เฉพาะ จบ','เลือดน้อย แล้ว จบ','เฉพาะ เลือดน้อย','ผิดพลาด'],a:0,
   w:'เงื่อนไขเป็นเท็จ ไพทอนข้ามบล็อกที่ย่อหน้าไปทั้งก้อน'},
  {y:'fix',q:'ซ่อมโค้ดให้รันได้',start:'x = 10\nif x > 5\n    print("มากกว่า")',
   cases:[{v:{},o:['มากกว่า']}],hint:'หลังเงื่อนไขต้องมีเครื่องหมายอะไรสักอย่าง',
   sol:'x = 10\nif x > 5:\n    print("มากกว่า")',w:'ลืมโคลอนท้าย if เป็นข้อผิดพลาดอันดับหนึ่งของผู้เริ่มต้น'},
  {y:'code',q:'รับคะแนน ถ้าได้ตั้งแต่ 50 ขึ้นไปให้แสดงคำว่า ผ่าน (ถ้าไม่ถึงไม่ต้องแสดงอะไร)',start:'',
   cases:[{v:{},i:['60'],o:['ผ่าน']},{v:{},i:['50'],o:['ผ่าน']},{v:{},i:['20'],o:[]}],
   hint:'ตั้งแต่ 50 ขึ้นไป คือ >= 50',sol:'s = int(input())\nif s >= 50:\n    print("ผ่าน")',
   w:'ระวังความต่างระหว่าง > กับ >= คะแนน 50 พอดีต้องผ่านด้วย'}]},
 {k:'5.2',t:'if-else',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'n = 7\nif n % 2 == 0:\n    print("คู่")\nelse:\n    print("คี่")',
   o:['คี่','คู่','ทั้งคู่','ผิดพลาด'],a:0,w:'7 % 2 ได้ 1 ไม่เท่ากับ 0 เงื่อนไขเป็นเท็จ จึงไปทาง else'},
  {y:'predict',q:'เครื่องหมายใดใช้เปรียบเทียบว่าเท่ากัน',code:'if x __ 5:',
   o:['==','=','=>','><'],a:0,w:'= คือเก็บค่า ส่วน == คือถามว่าเท่ากันไหม สองอย่างนี้คนละความหมาย'},
  {y:'code',q:'รับอายุ ถ้า 18 ขึ้นไปแสดง ผ่านเข้าได้ ไม่งั้นแสดง ยังไม่ถึงเกณฑ์',start:'',
   cases:[{v:{},i:['18'],o:['ผ่านเข้าได้']},{v:{},i:['17'],o:['ยังไม่ถึงเกณฑ์']}],
   hint:'if แล้วตามด้วย else',sol:'a = int(input())\nif a >= 18:\n    print("ผ่านเข้าได้")\nelse:\n    print("ยังไม่ถึงเกณฑ์")',
   w:'if-else คือทางแยกสองทาง ต้องไปทางใดทางหนึ่งเสมอ'},
  {y:'code',q:'รับตัวเลข แสดงว่า คู่ หรือ คี่',start:'',
   cases:[{v:{},i:['4'],o:['คู่']},{v:{},i:['9'],o:['คี่']},{v:{},i:['0'],o:['คู่']}],
   hint:'ใช้ % 2 == 0',sol:'n = int(input())\nif n % 2 == 0:\n    print("คู่")\nelse:\n    print("คี่")',
   w:'โจทย์คลาสสิกที่รวมตัวดำเนินการกับเงื่อนไขเข้าด้วยกัน'}]},
 {k:'5.3',t:'if-elif-else',it:[
  {y:'predict',q:'คะแนน 75 จะแสดงอะไร',
   code:'s = 75\nif s >= 80:\n    print("ดีมาก")\nelif s >= 60:\n    print("ดี")\nelse:\n    print("ปรับปรุง")',
   o:['ดี','ดีมาก','ปรับปรุง','ดีมาก และ ดี'],a:0,
   w:'ไพทอนเช็กจากบนลงล่าง เจออันแรกที่จริงก็ทำแล้วออกเลย ไม่เช็กอันที่เหลือ'},
  {y:'predict',q:'คะแนน 90 จะแสดงอะไร',
   code:'s = 90\nif s >= 60:\n    print("ดี")\nelif s >= 80:\n    print("ดีมาก")',
   o:['ดี','ดีมาก','ทั้งสอง','ไม่แสดง'],a:0,
   w:'บั๊กที่พบบ่อย เรียงเงื่อนไขผิดลำดับ ต้องเช็กเกณฑ์สูงสุดก่อนเสมอ'},
  {y:'code',q:'รับคะแนน แสดงเกรด: 80 ขึ้นไป A, 70 ขึ้นไป B, 60 ขึ้นไป C, ต่ำกว่านั้น F',start:'',
   cases:[{v:{},i:['85'],o:['A']},{v:{},i:['70'],o:['B']},{v:{},i:['65'],o:['C']},{v:{},i:['10'],o:['F']}],
   hint:'เรียงจากเกณฑ์สูงไปต่ำ ใช้ elif สองครั้ง แล้วปิดด้วย else',
   sol:'s = int(input())\nif s >= 80:\n    print("A")\nelif s >= 70:\n    print("B")\nelif s >= 60:\n    print("C")\nelse:\n    print("F")',
   w:'นี่คือโครงที่คุณจะใช้ทำระบบตัดเกรด ระบบส่วนลด และระบบเลเวลในเกม'}]},
 {k:'5.4',t:'เงื่อนไขประกอบ and or',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'a = 7\nif a > 5 and a < 10:\n    print("อยู่ในช่วง")\nelse:\n    print("นอกช่วง")',
   o:['อยู่ในช่วง','นอกช่วง','ผิดพลาด','ทั้งสอง'],a:0,w:'and ต้องจริงทั้งสองข้างถึงจะจริง 7 มากกว่า 5 และน้อยกว่า 10 จึงจริงทั้งคู่'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'lv = 2\nkey = 1\nif lv >= 5 or key == 1:\n    print("เปิดได้")\nelse:\n    print("เปิดไม่ได้")',
   o:['เปิดได้','เปิดไม่ได้','ผิดพลาด','ไม่แสดง'],a:0,w:'or ขอแค่ข้างใดข้างหนึ่งจริงก็พอ เลเวลไม่ถึงแต่มีกุญแจ จึงผ่าน'},
  {y:'code',q:'รับเลเวลและจำนวนกุญแจ ถ้าเลเวลถึง 3 และมีกุญแจอย่างน้อย 1 แสดง เปิดประตู ไม่งั้นแสดง ยังเข้าไม่ได้',start:'',
   cases:[{v:{},i:['3','1'],o:['เปิดประตู']},{v:{},i:['5','0'],o:['ยังเข้าไม่ได้']},{v:{},i:['2','4'],o:['ยังเข้าไม่ได้']}],
   hint:'เชื่อมสองเงื่อนไขด้วย and',
   sol:'lv = int(input())\nk = int(input())\nif lv >= 3 and k >= 1:\n    print("เปิดประตู")\nelse:\n    print("ยังเข้าไม่ได้")',
   w:'เงื่อนไขการเข้าด่านแบบกลุ่มในเกมนี้ เขียนด้วยหลักการเดียวกันเป๊ะ'}]}]},

{n:6,t:'การวนซ้ำ',d:'for, range, while, การสะสมค่า, ลูปซ้อน',s:[
 {k:'6.1',t:'for กับ range',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไรบ้าง',code:'for i in range(3):\n    print(i)',
   o:['0 1 2','1 2 3','0 1 2 3','3'],a:0,w:'range(3) ให้ 0 1 2 เริ่มที่ 0 และไม่ถึง 3 จำข้อนี้ให้ขึ้นใจ'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไรบ้าง',code:'for i in range(1, 4):\n    print(i)',
   o:['1 2 3','1 2 3 4','0 1 2 3','1 4'],a:0,w:'ใส่สองค่าคือ เริ่มที่ 1 และหยุดก่อนถึง 4'},
  {y:'fix',q:'ต้องการให้แสดง 1 ถึง 5 แต่โค้ดนี้ได้ 0 ถึง 4',start:'for i in range(5):\n    print(i)',
   cases:[{v:{},o:['1','2','3','4','5']}],hint:'ใช้ range(1, 6)',
   sol:'for i in range(1, 6):\n    print(i)',w:'ตัวเลขหลังสุดคือจุดที่หยุด ไม่ใช่ค่าสุดท้ายที่ได้'},
  {y:'code',q:'แสดงคำว่า ตรวจระบบ จำนวน 4 บรรทัด โดยเขียนไม่เกิน 2 บรรทัด',start:'',
   cases:[{v:{},o:['ตรวจระบบ','ตรวจระบบ','ตรวจระบบ','ตรวจระบบ']}],hint:'for i in range(4): แล้ว print ข้างใน',
   sol:'for i in range(4):\n    print("ตรวจระบบ")',w:'ลูปมีไว้เพื่อไม่ต้องพิมพ์ซ้ำ ถ้าเปลี่ยนเป็น 1000 บรรทัดก็แก้เลขเดียว'}]},
 {k:'6.2',t:'สะสมค่าในลูป',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงเลขอะไร',code:'s = 0\nfor i in range(1, 4):\n    s = s + i\nprint(s)',
   o:['6','3','0','10'],a:0,w:'ตัวแปรสะสมเริ่มที่ 0 แล้วบวกทีละรอบ 0+1=1 1+2=3 3+3=6'},
  {y:'fill',q:'เติมให้นับจำนวนรอบได้ถูกต้อง',code:'n = 0\nfor i in range(5):\n    n = ___ + 1\nprint(n)',a:['n'],
   w:'เอาค่าเดิมบวกหนึ่งแล้วเก็บกลับ เป็นวิธีนับที่ใช้ทุกภาษา'},
  {y:'code',q:'รับตัวเลข n แล้วแสดงผลรวมของ 1 ถึง n',start:'',
   cases:[{v:{},i:['5'],o:['15']},{v:{},i:['10'],o:['55']},{v:{},i:['1'],o:['1']}],
   hint:'สร้างตัวแปรสะสมก่อนลูป แล้วบวกในลูป และ print หลังลูปจบ',
   sol:'n = int(input())\ns = 0\nfor i in range(1, n + 1):\n    s = s + i\nprint(s)',
   w:'ระวังย่อหน้า ถ้าเอา print ไว้ในลูปจะแสดงทุกรอบ'},
  {y:'fix',q:'ต้องแสดงผลรวมครั้งเดียวตอนจบ แต่โค้ดนี้แสดงทุกรอบ',
   start:'s = 0\nfor i in range(1, 4):\n    s = s + i\n    print(s)',cases:[{v:{},o:['6']}],
   hint:'เลื่อน print ออกมาไม่ให้อยู่ในลูป',sol:'s = 0\nfor i in range(1, 4):\n    s = s + i\nprint(s)',
   w:'ย่อหน้าคือสิ่งที่บอกไพทอนว่าคำสั่งไหนอยู่ในลูป'}]},
 {k:'6.3',t:'while',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไรบ้าง',code:'x = 3\nwhile x > 0:\n    print(x)\n    x = x - 1',
   o:['3 2 1','3 2 1 0','1 2 3','วนไม่จบ'],a:0,w:'while ทำซ้ำตราบใดที่เงื่อนไขยังจริง พอ x เป็น 0 เงื่อนไขเท็จจึงหยุด'},
  {y:'predict',q:'โปรแกรมนี้จะเกิดอะไรขึ้น',code:'x = 3\nwhile x > 0:\n    print(x)',
   o:['วนไม่รู้จบ','แสดง 3 2 1','แสดง 3 ครั้งเดียว','ผิดพลาดทันที'],a:0,
   w:'ลืมเปลี่ยนค่า x เงื่อนไขจึงจริงตลอดไป นี่คือกับดักคลาสสิกของ while'},
  {y:'code',q:'รับตัวเลข n แล้วนับถอยหลังจาก n ถึง 1 ด้วย while',start:'',
   cases:[{v:{},i:['3'],o:['3','2','1']},{v:{},i:['5'],o:['5','4','3','2','1']}],
   hint:'พิมพ์ก่อน แล้วค่อยลดค่าลง 1',sol:'n = int(input())\nwhile n > 0:\n    print(n)\n    n = n - 1',
   w:'ใช้ while เมื่อไม่รู้ล่วงหน้าว่าต้องวนกี่รอบ ใช้ for เมื่อรู้'}]},
 {k:'6.4',t:'ลูปซ้อนลูป',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงกี่บรรทัด',code:'for i in range(3):\n    for j in range(2):\n        print(i)',
   o:['6 บรรทัด','5 บรรทัด','3 บรรทัด','2 บรรทัด'],a:0,w:'ลูปนอก 3 รอบ ลูปในรอบละ 2 ครั้ง จึงได้ 3 คูณ 2'},
  {y:'code',q:'แสดงสามเหลี่ยม # จำนวน n แถว แถวที่ 1 มี 1 ตัว แถวที่ n มี n ตัว',start:'',
   cases:[{v:{},i:['3'],o:['#','##','###']},{v:{},i:['5'],o:['#','##','###','####','#####']}],
   hint:'"#" * 3 ได้ ### ลองคิดว่าแถวที่ i ต้องมีกี่ตัว',
   sol:'n = int(input())\nfor i in range(1, n + 1):\n    print("#" * i)',
   w:'การคูณข้อความช่วยให้ไม่ต้องเขียนลูปซ้อนจริงในหลายกรณี'},
  {y:'code',q:'รับตัวเลข n แสดงสูตรคูณแม่ n ตั้งแต่ 1 ถึง 5 ในรูปแบบ n x i = ผลลัพธ์',start:'',
   cases:[{v:{},i:['2'],o:['2 x 1 = 2','2 x 2 = 4','2 x 3 = 6','2 x 4 = 8','2 x 5 = 10']}],
   hint:'ใช้ f-string: f"{n} x {i} = {n*i}"',
   sol:'n = int(input())\nfor i in range(1, 6):\n    print(f"{n} x {i} = {n * i}")',
   w:'เมื่อรวม ลูป ตัวแปร และ f-string ได้ คุณเขียนโปรแกรมที่มีประโยชน์จริงได้แล้ว'}]}]}
,
{n:7,t:'คลังข้อมูล',d:'ลิสต์ พจนานุกรม เก็บหลายค่าไว้ด้วยกัน',s:[
 {k:'7.1',t:'ลิสต์เก็บได้หลายค่า',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'items = ["น้ำ", "ไฟฉาย", "เชือก"]\nprint(items[0])',
   o:['น้ำ','ไฟฉาย','เชือก','0'],a:0,
   w:'ลิสต์นับตำแหน่งจาก 0 ไม่ใช่ 1 ตัวแรกจึงเป็นตำแหน่ง 0 เสมอ'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'supply = [5, 8, 12]\nprint(len(supply))',
   o:['3','25','12','5'],a:0,
   w:'len() บอกจำนวนสมาชิกในลิสต์ ไม่ใช่ผลรวมของค่าข้างใน'},
  {y:'fill',q:'เติมให้แสดงของชิ้นสุดท้ายในลิสต์',code:'items = ["น้ำ", "ไฟฉาย", "เชือก"]\nprint(items[___])',a:['2','-1'],
   w:'ตำแหน่งสุดท้ายคือ len-1 หรือจะใช้ -1 ก็ได้ ไพทอนนับถอยหลังจากท้ายให้'},
  {y:'fix',q:'ซ่อมให้แสดงคำว่า ไฟฉาย',start:'items = ["น้ำ", "ไฟฉาย", "เชือก"]\nprint(items[2])',
   cases:[{v:{},o:['ไฟฉาย']}],hint:'นับจาก 0: น้ำ=0 ไฟฉาย=1 เชือก=2',
   sol:'items = ["น้ำ", "ไฟฉาย", "เชือก"]\nprint(items[1])',
   w:'พลาดตำแหน่งไปหนึ่งช่องคือบั๊กที่เจอบ่อยที่สุดเรื่องลิสต์ เรียกกันว่า off-by-one'},
  {y:'code',q:'สร้างลิสต์ชื่อ team เก็บ 3 ชื่อคือ อัลฟา บราโว ชาร์ลี แล้วแสดงจำนวนสมาชิก',start:'',
   cases:[{v:{},o:['3']}],hint:'สร้างลิสต์ด้วย [ ] แล้วใช้ len()',
   sol:'team = ["อัลฟา", "บราโว", "ชาร์ลี"]\nprint(len(team))',
   w:'ลิสต์ทำให้เก็บของหลายชิ้นในตัวแปรเดียว ไม่ต้องตั้งตัวแปรทีละตัว'}]},
 {k:'7.2',t:'เพิ่มของและวนดูทั้งลิสต์',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'bag = []\nbag.append(7)\nbag.append(9)\nprint(bag)',
   o:['[7, 9]','[9, 7]','[]','16'],a:0,
   w:'append ต่อท้ายเสมอ ของที่ใส่ก่อนอยู่หน้า'},
  {y:'predict',q:'โปรแกรมนี้แสดงกี่บรรทัด',code:'for x in [10, 20, 30]:\n    print(x)',
   o:['3 บรรทัด','1 บรรทัด','30 บรรทัด','ไม่แสดง'],a:0,
   w:'for วนลิสต์จะทำซ้ำเท่าจำนวนสมาชิก รอบละหนึ่งตัว'},
  {y:'fill',q:'เติมให้เพิ่มเลข 5 เข้าไปในลิสต์',code:'hp = [1, 2]\nhp.___(5)\nprint(hp)',a:['append'],
   w:'append คือคำสั่งต่อท้ายลิสต์ ใช้บ่อยที่สุดเวลาสะสมค่าทีละตัว'},
  {y:'fix',q:'ซ่อมให้รวมค่าทุกตัวในลิสต์แล้วแสดงผลรวม',start:'nums = [3, 4, 5]\ntotal = 0\nfor x in nums:\n    total = x\nprint(total)',
   cases:[{v:{},o:['12']}],hint:'ต้องบวกสะสม ไม่ใช่ทับค่าเดิม',
   sol:'nums = [3, 4, 5]\ntotal = 0\nfor x in nums:\n    total = total + x\nprint(total)',
   w:'ลืม "total +" คือบั๊กคลาสสิก ค่าเดิมถูกทับทุกรอบ เหลือแค่ตัวสุดท้าย'},
  {y:'code',q:'มีลิสต์ scores = [12, 7, 20] เขียนต่อให้แสดงเฉพาะคะแนนที่มากกว่า 10 ทีละบรรทัด',
   start:'scores = [12, 7, 20]\n',cases:[{v:{},o:['12','20']}],hint:'วน for แล้วใส่ if ข้างใน',
   sol:'scores = [12, 7, 20]\nfor x in scores:\n    if x > 10:\n        print(x)',
   w:'วนซ้ำคู่กับเงื่อนไขคือคู่หูที่ใช้กรองข้อมูลในงานจริงแทบทุกแบบ'}]},
 {k:'7.3',t:'พจนานุกรม จับคู่ชื่อกับค่า',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'stock = {"น้ำ": 5, "ไฟฉาย": 2}\nprint(stock["น้ำ"])',
   o:['5','น้ำ','2','{"น้ำ": 5}'],a:0,
   w:'พจนานุกรมหาค่าจากคีย์ ไม่ใช่จากตำแหน่ง จึงไม่ต้องจำว่าอยู่ช่องที่เท่าไร'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'stock = {"น้ำ": 5}\nstock["ยา"] = 3\nprint(len(stock))',
   o:['2','1','3','8'],a:0,
   w:'กำหนดค่าให้คีย์ที่ยังไม่มี คือการเพิ่มคู่ใหม่เข้าไป'},
  {y:'fill',q:'เติมให้เพิ่มเชือก 4 เส้นเข้าคลัง',code:'stock = {"น้ำ": 5}\nstock[___] = 4\nprint(stock["เชือก"])',a:['"เชือก"',"'เชือก'"],
   w:'คีย์ที่เป็นข้อความต้องมีเครื่องหมายคำพูดครอบเหมือนข้อความทั่วไป'},
  {y:'fix',q:'ซ่อมให้แสดงจำนวนไฟฉายที่มีอยู่',start:'stock = {"น้ำ": 5, "ไฟฉาย": 2}\nprint(stock[1])',
   cases:[{v:{},o:['2']}],hint:'พจนานุกรมใช้คีย์ ไม่ใช่ตำแหน่ง',
   sol:'stock = {"น้ำ": 5, "ไฟฉาย": 2}\nprint(stock["ไฟฉาย"])',
   w:'นี่คือความต่างสำคัญระหว่างลิสต์กับพจนานุกรม ลิสต์ใช้เลขตำแหน่ง พจนานุกรมใช้ชื่อ'},
  {y:'code',q:'สร้างพจนานุกรมชื่อ power ที่ให้ อัลฟา = 80 และ บราโว = 95 แล้วแสดงค่าพลังของ บราโว',
   start:'',cases:[{v:{},o:['95']}],hint:'{"ชื่อ": ค่า, "ชื่อ": ค่า} แล้วเรียกด้วย ["บราโว"]',
   sol:'power = {"อัลฟา": 80, "บราโว": 95}\nprint(power["บราโว"])',
   w:'ข้อมูลผู้ใช้ คะแนน และการตั้งค่าของโปรแกรมจริง เก็บด้วยโครงแบบนี้แทบทั้งหมด'}]}]},

{n:8,t:'เครื่องมือที่สร้างเอง',d:'ฟังก์ชัน พารามิเตอร์ และการคืนค่า',s:[
 {k:'8.1',t:'สร้างฟังก์ชันของตัวเอง',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'def greet():\n    print("ฐานพาลาดินพร้อม")\n\ngreet()\ngreet()',
   o:['ฐานพาลาดินพร้อม 2 บรรทัด','ฐานพาลาดินพร้อม 1 บรรทัด','ไม่แสดงอะไร','ผิดพลาด'],a:0,
   w:'def เป็นแค่การตั้งชื่อให้ชุดคำสั่ง มันยังไม่ทำงานจนกว่าจะถูกเรียก และเรียกกี่ครั้งก็ได้'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'def warn():\n    print("ระวัง")\n\nprint("เริ่ม")',
   o:['เริ่ม','ระวัง','เริ่ม แล้วตามด้วย ระวัง','ไม่แสดงอะไร'],a:0,
   w:'นิยามฟังก์ชันไว้เฉย ๆ แต่ไม่เรียก ข้างในจึงไม่ทำงานเลย'},
  {y:'fill',q:'เติมคำสั่งที่ใช้สร้างฟังก์ชัน',code:'___ report():\n    print("ปกติ")\n\nreport()',a:['def'],
   w:'def ย่อมาจาก define คือการประกาศว่าต่อจากนี้คือเครื่องมือชิ้นใหม่ของเรา'},
  {y:'fix',q:'ซ่อมให้โปรแกรมแสดงคำว่า เปิดระบบ',start:'def boot():\n    print("เปิดระบบ")',
   cases:[{v:{},o:['เปิดระบบ']}],hint:'สร้างไว้แล้วแต่ยังไม่ได้เรียกใช้',
   sol:'def boot():\n    print("เปิดระบบ")\n\nboot()',
   w:'สร้างแล้วลืมเรียก เป็นอาการที่เจอบ่อยตอนเริ่มเขียนฟังก์ชันใหม่ ๆ'},
  {y:'code',q:'สร้างฟังก์ชันชื่อ countdown ที่พิมพ์ 3 2 1 ทีละบรรทัด แล้วเรียกใช้',start:'',
   cases:[{v:{},o:['3','2','1']}],hint:'ใช้ for i in range(3, 0, -1) ข้างในฟังก์ชัน',
   sol:'def countdown():\n    for i in range(3, 0, -1):\n        print(i)\n\ncountdown()',
   w:'พอเก็บเป็นฟังก์ชันแล้ว จะเอาไปใช้ซ้ำที่ไหนก็ได้โดยไม่ต้องเขียนลูปใหม่'}]},
 {k:'8.2',t:'ส่งค่าเข้า และรับค่ากลับ',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'def hello(name):\n    print("สวัสดี " + name)\n\nhello("ธอร์")',
   o:['สวัสดี ธอร์','สวัสดี name','ธอร์','ผิดพลาด'],a:0,
   w:'ค่าที่ใส่ในวงเล็บตอนเรียก จะถูกส่งเข้าไปแทนที่ชื่อพารามิเตอร์ข้างใน'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'def double(x):\n    return x * 2\n\nprint(double(5))',
   o:['10','5','x * 2','ไม่แสดง'],a:0,
   w:'return ส่งค่ากลับออกมาให้คนเรียกใช้ต่อ ต่างจาก print ที่แค่แสดงบนจอ'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'def add(a, b):\n    return a + b\n\nresult = add(3, 4)\nprint(result + 1)',
   o:['8','7','34','ผิดพลาด'],a:0,
   w:'เพราะ return คืนค่า 7 ออกมาเก็บในตัวแปรได้ จึงเอาไปคิดต่อเป็น 8 ได้'},
  {y:'fix',q:'ซ่อมให้แสดงเลข 12',start:'def mul(a, b):\n    print(a * b)\n\nresult = mul(3, 4)\nprint(result)',
   cases:[{v:{},o:['12']}],hint:'ฟังก์ชันต้อง return ค่ากลับมา ไม่ใช่แค่ print',
   sol:'def mul(a, b):\n    return a * b\n\nresult = mul(3, 4)\nprint(result)',
   w:'ถ้าใช้ print แทน return ค่าที่ได้จะเป็น None เพราะฟังก์ชันไม่ได้คืนอะไรกลับมา'},
  {y:'code',q:'สร้างฟังก์ชันชื่อ area ที่รับความกว้างและความยาว แล้วคืนค่าพื้นที่ จากนั้นแสดงพื้นที่ของ 6 กับ 7',
   start:'',cases:[{v:{},o:['42']}],hint:'def area(w, h): แล้ว return w * h',
   sol:'def area(w, h):\n    return w * h\n\nprint(area(6, 7))',
   w:'ฟังก์ชันที่คืนค่าเอาไปต่อยอดได้ไม่จำกัด เช่น เอาผลไปบวกกัน เก็บลงลิสต์ หรือส่งเข้าฟังก์ชันอื่น'}]},
 {k:'8.3',t:'แยกปัญหาใหญ่เป็นฟังก์ชันย่อย',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'def twice(x):\n    return x * 2\n\ndef add_one(x):\n    return x + 1\n\nprint(add_one(twice(5)))',
   o:['11','12','10','6'],a:0,
   w:'ไพทอนคิดจากวงเล็บในสุดออกมา twice(5) ได้ 10 ก่อน แล้วค่อย add_one เป็น 11'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'def passed(score):\n    if score >= 50:\n        return "ผ่าน"\n    return "ไม่ผ่าน"\n\nprint(passed(72))',
   o:['ผ่าน','ไม่ผ่าน','72','True'],a:0,
   w:'พอ return ทำงาน ฟังก์ชันจบทันที บรรทัดล่างจึงไม่ถูกอ่าน'},
  {y:'fill',q:'เติมให้ฟังก์ชันคืนค่าผลรวมของลิสต์',code:'def total(a):\n    ___ sum(a)\n\nprint(total([1, 2, 3]))',a:['return'],
   w:'ถ้าไม่มี return ฟังก์ชันจะคืน None ออกมาแทนคำตอบที่เราอุตส่าห์คำนวณไว้'},
  {y:'fix',q:'ซ่อมให้แสดงคำว่า ไม่ผ่าน',start:'def check(x):\n    if x >= 50:\n        return "ผ่าน"\n\nprint(check(20))',
   cases:[{v:{},o:['ไม่ผ่าน']}],hint:'ยังไม่ได้บอกว่าถ้าไม่เข้าเงื่อนไขให้คืนอะไร',
   sol:'def check(x):\n    if x >= 50:\n        return "ผ่าน"\n    return "ไม่ผ่าน"\n\nprint(check(20))',
   w:'ฟังก์ชันที่มีทางออกไม่ครบ จะคืน None เงียบ ๆ โดยไม่ฟ้องว่าผิด ตรวจยากที่สุด'},
  {y:'code',q:'สร้างฟังก์ชันชื่อ largest ที่รับลิสต์แล้วคืนค่ามากที่สุด โดยห้ามใช้ max แล้วแสดงผลของ [4, 19, 7]',
   start:'',cases:[{v:{},o:['19']}],hint:'ตั้งตัวแปรเก็บค่าแรกไว้ แล้ววนเทียบทีละตัว',
   sol:'def largest(a):\n    m = a[0]\n    for x in a:\n        if x > m:\n            m = x\n    return m\n\nprint(largest([4, 19, 7]))',
   w:'นี่คืออัลกอริทึมจริงตัวแรกของคุณ และเป็นวิธีเดียวกับที่ max() ทำงานอยู่ข้างใน'}]}]},

{n:9,t:'อัลกอริทึมพื้นฐาน',d:'ค้นหา นับ เรียงลำดับ และโจทย์แนวแข่งขัน',s:[
 {k:'9.1',t:'ค้นหาในลิสต์',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'a = [5, 8, 9]\nprint(8 in a)',
   o:['True','False','8','1'],a:0,
   w:'in ตอบแค่ว่ามีหรือไม่มี ถ้าอยากรู้ว่าอยู่ตำแหน่งไหนต้องวนหาเอง'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'a = [5, 8, 9]\nfor i in range(len(a)):\n    if a[i] == 8:\n        print(i)',
   o:['1','8','2','0'],a:0,
   w:'range(len(a)) ให้เลขตำแหน่ง 0 1 2 จึงใช้คู่กับ a[i] เพื่อรู้ว่าเจอที่ช่องไหน'},
  {y:'fill',q:'เติมให้ตรวจว่ามีเลข 7 อยู่ในลิสต์หรือไม่',code:'a = [1, 7, 3]\nprint(7 ___ a)',a:['in'],
   w:'in อ่านได้เหมือนภาษาอังกฤษปกติ เป็นจุดที่ไพทอนอ่านง่ายกว่าภาษาอื่น'},
  {y:'fix',q:'ซ่อมให้แสดงตำแหน่งของเลข 9',start:'a = [5, 8, 9]\nfor i in range(len(a)):\n    if a[i] == 9:\n        print(a[i])',
   cases:[{v:{},o:['2']}],hint:'ต้องการตำแหน่ง ไม่ใช่ค่าที่เก็บอยู่',
   sol:'a = [5, 8, 9]\nfor i in range(len(a)):\n    if a[i] == 9:\n        print(i)',
   w:'สับสนระหว่างตำแหน่ง i กับค่า a[i] คือบั๊กที่เจอบ่อยมากในโจทย์แข่งขัน'},
  {y:'code',q:'เขียนฟังก์ชันชื่อ find ที่รับลิสต์กับค่าที่ต้องการ คืนตำแหน่งแรกที่เจอ ถ้าไม่เจอคืน -1 แล้วแสดงผลของ find([4, 6, 8], 6)',
   start:'',cases:[{v:{},o:['1']}],hint:'วน range(len(a)) เจอแล้ว return i ถ้าจบลูปยังไม่เจอให้ return -1',
   sol:'def find(a, t):\n    for i in range(len(a)):\n        if a[i] == t:\n            return i\n    return -1\n\nprint(find([4, 6, 8], 6))',
   w:'นี่คือ linear search อัลกอริทึมค้นหาพื้นฐานที่สุด และเป็นข้อสอบข้อแรก ๆ ของสนามแข่งเสมอ'}]},
 {k:'9.2',t:'นับ และหาค่าสุดขั้ว',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'a = [3, 7, 3, 9]\nn = 0\nfor x in a:\n    if x == 3:\n        n = n + 1\nprint(n)',
   o:['2','3','4','9'],a:0,
   w:'ตัวนับเริ่มที่ 0 แล้วบวกทีละหนึ่งเมื่อเข้าเงื่อนไข เป็นแบบแผนที่ใช้ซ้ำได้ตลอด'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'a = [4, 2, 9]\nprint(max(a), min(a), sum(a))',
   o:['9 2 15','4 9 15','9 2 9','2 9 15'],a:0,
   w:'print ที่คั่นด้วยจุลภาคจะแสดงหลายค่าในบรรทัดเดียว โดยเว้นวรรคให้เอง'},
  {y:'fill',q:'เติมให้แสดงค่าเฉลี่ยของลิสต์',code:'a = [2, 4, 6]\nprint(sum(a) / ___(a))',a:['len'],
   w:'ค่าเฉลี่ยคือผลรวมหารจำนวนสมาชิก สองคำสั่งนี้จึงมักมาคู่กัน'},
  {y:'fix',q:'ซ่อมให้นับจำนวนเลขที่มากกว่า 5',start:'a = [3, 7, 9]\nn = 0\nfor x in a:\n    if x > 5:\n        n = 1\nprint(n)',
   cases:[{v:{},o:['2']}],hint:'ตัวนับต้องเพิ่มขึ้น ไม่ใช่ตั้งเป็น 1 ทุกรอบ',
   sol:'a = [3, 7, 9]\nn = 0\nfor x in a:\n    if x > 5:\n        n = n + 1\nprint(n)',
   w:'n = 1 ทำให้ไม่ว่าจะเจอกี่ตัว คำตอบก็เป็น 1 เสมอ ต้องเป็น n = n + 1'},
  {y:'code',q:'มีลิสต์ scores = [55, 80, 42, 91] เขียนต่อให้แสดงจำนวนคนที่สอบผ่าน (ตั้งแต่ 50 ขึ้นไป)',
   start:'scores = [55, 80, 42, 91]\n',cases:[{v:{},o:['3']}],hint:'ตัวนับ + วนลิสต์ + เงื่อนไข',
   sol:'scores = [55, 80, 42, 91]\nn = 0\nfor x in scores:\n    if x >= 50:\n        n = n + 1\nprint(n)',
   w:'งานสรุปผลสอบ สรุปยอดขาย และรายงานทุกชนิด ล้วนเป็นโครงเดียวกับข้อนี้'}]},
 {k:'9.3',t:'เรียงลำดับ และโจทย์คลาสสิก',it:[
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'a = [5, 1, 3]\nprint(sorted(a))',
   o:['[1, 3, 5]','[5, 3, 1]','[5, 1, 3]','9'],a:0,
   w:'sorted() คืนลิสต์ใหม่ที่เรียงแล้ว ส่วนลิสต์เดิมยังเรียงเหมือนเดิมไม่เปลี่ยน'},
  {y:'predict',q:'โปรแกรมนี้แสดงอะไร',code:'def hcf(a, b):\n    while b != 0:\n        t = b\n        b = a % b\n        a = t\n    return a\n\nprint(hcf(12, 18))',
   o:['6','12','18','2'],a:0,
   w:'นี่คือวิธีของยุคลิดอายุสองพันกว่าปี ยังเป็นวิธีหา ห.ร.ม. ที่เร็วที่สุดที่เราใช้กันทุกวันนี้'},
  {y:'fill',q:'เติมให้เรียงลิสต์จากน้อยไปมากโดยเปลี่ยนลิสต์เดิม',code:'a = [3, 1, 2]\na.___()\nprint(a)',a:['sort'],
   w:'sort() เรียงลิสต์เดิมในที่เดิม ส่วน sorted() สร้างลิสต์ใหม่ เลือกใช้ให้ตรงงาน'},
  {y:'fix',q:'ซ่อมให้ตรวจจำนวนเฉพาะถูกต้อง โดย 9 ต้องตอบ False',
   start:'def is_prime(n):\n    if n < 2:\n        return False\n    for i in range(2, n):\n        return True\n    return True\n\nprint(is_prime(9))',
   cases:[{v:{},o:['False']}],hint:'ในลูปต้องเช็กว่าหารลงตัวไหม ถ้าลงตัวแปลว่าไม่ใช่จำนวนเฉพาะ',
   sol:'def is_prime(n):\n    if n < 2:\n        return False\n    for i in range(2, n):\n        if n % i == 0:\n            return False\n    return True\n\nprint(is_prime(9))',
   w:'ลูปที่ return ทันทีรอบแรกเท่ากับไม่ได้ตรวจอะไรเลย ต้องปล่อยให้วนจนครบก่อนสรุป'},
  {y:'code',q:'เขียนโปรแกรมรับตัวเลข 1 จำนวนจาก input แล้วแสดง เฉพาะ ถ้าเป็นจำนวนเฉพาะ และ ไม่เฉพาะ ถ้าไม่ใช่',
   start:'',cases:[{v:{},i:['7'],o:['เฉพาะ']},{v:{},i:['12'],o:['ไม่เฉพาะ']},{v:{},i:['1'],o:['ไม่เฉพาะ']}],
   hint:'แปลง input เป็น int ก่อน แล้ววนหาตัวหารตั้งแต่ 2 ถึง n-1',
   sol:'n = int(input())\nok = True\nif n < 2:\n    ok = False\nfor i in range(2, n):\n    if n % i == 0:\n        ok = False\nif ok:\n    print("เฉพาะ")\nelse:\n    print("ไม่เฉพาะ")',
   w:'รับค่าเข้า ประมวลผล แล้วพิมพ์คำตอบบรรทัดเดียว คือรูปแบบของโจทย์ TOI-Zero แทบทุกข้อ'}]}]}
];


/* ===================== คำใบ้ของข้อที่ยังไม่มี =====================
   ข้อชนิด fix และ code มี hint อยู่ในตัวข้อแล้ว
   ตารางนี้เติมให้ข้อชนิด predict และ fill จนครบทุกข้อ
   คีย์คือรหัสบท ค่าคือคำใบ้เรียงตามลำดับข้อในบทนั้น ช่องว่างคือข้อที่มีคำใบ้อยู่แล้ว */
const HINT={
'1.1':['ลองอ่านออกเสียงสิ่งที่อยู่ในวงเล็บ · เครื่องหมายคำพูดเป็นแค่ที่คั่นบอกจุดเริ่มจุดจบ ถ้าเอาออกแล้วเหลืออะไร',
 'ย้อนดูตัวอย่างในหน้าเนื้อหา คำสั่งไหนที่ทำให้ข้อความโผล่บนจอ',
 'ไพทอนแยกไม่ออกว่าคำนี้คือข้อความหรือชื่อตัวแปร · ต้องเติมอะไรลงไปให้มันรู้ว่าเป็นข้อความ',
 'ข้อก่อนหน้าใช้โครงอะไร · ลองเขียนโครงเดิมแล้วเปลี่ยนแค่ข้อความข้างใน'],
'1.2':['นับว่ามีคำสั่ง print กี่ตัว แล้วถามตัวเองว่า print หนึ่งตัวได้ผลกี่บรรทัด',
 'มีบรรทัดหนึ่งขึ้นต้นต่างจากเพื่อน ลองหาว่าบรรทัดไหน แล้วทบทวนว่าไพทอนทำอย่างไรกับบรรทัดแบบนั้น',
 'ผลลัพธ์ต้องมีกี่บรรทัด แล้วต้องใช้ print กี่ครั้ง',
 'เขียนผลที่ต้องการกับผลที่โค้ดให้มา เทียบกันบรรทัดต่อบรรทัด · ตรงไหนที่หายไป'],
'2.1':['ไล่ทีละบรรทัด บรรทัดแรกใส่อะไรลงในกล่อง บรรทัดสองสั่งพิมพ์กล่องหรือพิมพ์ชื่อกล่อง',
 'ลองวาดกล่องสองใบแล้วเติมค่าตามบรรทัด · พอถึงบรรทัดสุดท้าย ในกล่อง y มีอะไร',
 'เราต้องการ เอา 100 ใส่กล่อง hp ไม่ได้ถามว่าเท่ากันไหม · เครื่องหมายไหนแปลว่าใส่ค่า',
 'งานนี้มีสองเรื่อง เก็บค่า กับ แสดงค่า · แต่ละเรื่องใช้กี่บรรทัด'],
'2.2':['ตัวเลขสองตัวนี้มีเครื่องหมายคำพูดครอบไหม ถ้าไม่มี ไพทอนจะมองว่าเป็นอะไร',
 'คราวนี้มีคำพูดครอบ · ถ้าเอาข้อความสองก้อนมา บวก กัน มันควรกลายเป็นอะไร',
 'ข้างซ้ายเป็นชนิดอะไร ข้างขวาเป็นชนิดอะไร · สองชนิดนี้บวกกันตรง ๆ ได้ไหม',
 'ปัญหาคือสองข้างคนละชนิด · จะทำให้เหมือนกันต้องแปลงฝั่งไหน และใช้คำสั่งอะไรแปลง',
 'มีสองทาง ต่อข้อความด้วย + หรือใส่ตัวแปรลงไปในข้อความเลย · ทางหลังเขียนสั้นกว่า ลองนึกว่าทำอย่างไร'],
'2.3':['กล่องหนึ่งใบเก็บได้กี่ค่าพร้อมกัน แล้วค่าที่มาทีหลังไปอยู่ไหน',
 'กฎคือคิดฝั่งขวาให้เสร็จก่อน · ฝั่งขวาได้เท่าไร แล้วค่านั้นไปอยู่ที่ไหนต่อ',
 'เราอยากได้ ค่าเดิม + 50 · แล้วค่าเดิมเก็บอยู่ที่ไหน ชื่ออะไร',
 'ทำทีละเหตุการณ์ ไม่ต้องรวบ · แต่ละเหตุการณ์เขียนหนึ่งบรรทัด และเก็บผลกลับที่เดิมทุกครั้ง'],
'3.1':['input() คืนสิ่งที่ผู้ใช้พิมพ์กลับมา · ผู้ใช้พิมพ์อะไร แล้วบรรทัดสองสั่งพิมพ์อะไร',
 'สองขั้น รับค่าเก็บไว้ก่อน แล้วค่อยพิมพ์ · ตอนพิมพ์โจทย์ขอให้มีเว้นวรรคคั่นด้วย',
 'ถามตัวเองว่าสิ่งที่ input() คืนมาเป็นตัวเลขหรือข้อความ · ถ้าเป็นข้อความ บวก แปลว่าอะไร (ย้อนดูบท 2.2)'],
'3.2':['คราวนี้มีคำสั่งครอบ input() อยู่ · มันเปลี่ยนชนิดของค่าไหม แล้ว + จึงกลายเป็นอะไร',
 'เทียบกับข้อก่อนหน้า โค้ดนี้ขาดอะไรไปหนึ่งอย่าง · สังเกตว่าบรรทัดล่างเอา age ไปทำอะไร',
 'ต้องรับค่ากี่ครั้ง เก็บไว้กี่กล่อง · และอย่าลืมบทเรียนเมื่อครู่เรื่องชนิดของค่าที่ input ให้มา'],
'3.3':['ลำดับการคำนวณ คูณหรือบวกทำก่อน · แทนค่าแล้วคิดตามลำดับนั้นทีละขั้น',
 'พื้นที่สี่เหลี่ยมคิดอย่างไร · เขียนสูตรเป็นภาษาไทยก่อน แล้วค่อยแปลงเป็นโค้ด',
 'เขียนสูตรร้อยละออกมาก่อน · แล้วถามว่าจะตัดเศษทิ้งต้องใช้คำสั่งไหนครอบ',
 'ไล่ชนิดของแต่ละก้อนที่เอามาต่อกัน · มีก้อนไหนที่ชนิดไม่เข้าพวก และมีวิธีเขียนแบบไหนที่ไม่ต้องต่อเลย'],
'4.1':['เครื่องหมายนี้ในไพทอนอ่านว่าอะไร แล้วลองคิดเลขตามนั้น',
 'ทำอันไหนก่อน · ลองวงเล็บส่วนที่ต้องทำก่อนด้วยดินสอ แล้วค่อยคิด',
 '12 กับ 3 ทำอะไรกันถึงได้ 4 · ลองไล่ บวก ลบ คูณ หาร ดูทีละตัว',
 'ถ้าเขียนเรียงกันไปเฉย ๆ ไพทอนจะคูณก่อน · ต้องใส่อะไรเพื่อบังคับให้บวกก่อน'],
'4.2':['17 แบ่งเป็นกอง กองละ 5 ได้เต็ม ๆ กี่กอง',
 'แบ่งกองละ 5 แล้วเหลือเศษเท่าไร',
 '8 แบ่งกองละ 2 ลงตัวพอดีไหม · ถ้าลงตัว เศษเป็นเท่าไร',
 'คนละกี่เหรียญใช้เครื่องหมายไหน เหลือเศษเท่าไรใช้เครื่องหมายไหน · สองบรรทัดคนละเครื่องหมาย'],
'4.3':['2 คูณตัวเองกี่ครั้ง · ลองคูณไล่ไปทีละขั้น 2 4 8 ไปเรื่อย ๆ',
 'ลำดับคือยกกำลัง แล้วคูณหาร แล้วบวกลบ · ทำทีละขั้นแล้วจดผลระหว่างทางไว้',
 'พื้นที่จัตุรัสคือด้านคูณด้าน · โจทย์ขอให้ใช้การยกกำลัง จะเขียนอย่างไรให้สั้นกว่าคูณสองครั้ง'],
'5.1':['เงื่อนไขเป็นจริงหรือเท็จ · แล้วดูด้วยว่าบรรทัดไหนย่อหน้า บรรทัดไหนไม่ย่อหน้า สองแบบนี้ต่างกันอย่างไร',
 'คราวนี้เงื่อนไขเป็นจริงหรือเท็จ · บรรทัดที่ย่อหน้าจะถูกทำไหม แล้วบรรทัดที่ไม่ย่อหน้าล่ะ',
 'เทียบ if บรรทัดนี้กับ if ในตัวอย่างของบททีละตัวอักษร · ท้ายบรรทัดของตัวอย่างมีอะไรที่โค้ดนี้ไม่มี',
 'ตั้งแต่ 50 ขึ้นไป แปลเป็นเครื่องหมายเปรียบเทียบว่าอะไร · และโจทย์บอกว่าถ้าไม่ถึงไม่ต้องแสดงอะไร แปลว่าต้องมี else ไหม'],
'5.2':['7 หารด้วย 2 เหลือเศษเท่าไร · เศษนั้นเท่ากับ 0 ไหม แล้วจะไปทางไหน',
 'เครื่องหมายเดียวถูกใช้เก็บค่าไปแล้ว · ถ้าจะถามว่าเท่ากันไหม ต้องเขียนต่างออกไปอย่างไร',
 'มีสองทางที่ต้องแสดงผล ทางหนึ่งเมื่อจริง อีกทางเมื่อเท็จ · โครงไหนรองรับสองทางพอดี',
 'จะรู้ว่าเป็นเลขคู่ได้อย่างไร · เศษจากการหารด้วย 2 บอกอะไรเราได้'],
'5.3':['ไล่จากบนลงล่างทีละเงื่อนไข · 75 ผ่านเงื่อนไขแรกไหม ถ้าไม่ผ่านไปเงื่อนไขถัดไป',
 'ไล่จากบนลงล่างเหมือนเดิม · 90 ชนเงื่อนไขไหนก่อน แล้วพอทำเงื่อนไขนั้นแล้ว ยังอ่านบรรทัดล่างต่อไหม',
 'มีกี่ทางเลือก · ลำดับการเขียนเงื่อนไขสำคัญมาก ลองถามว่าถ้าเอาเกณฑ์ต่ำขึ้นก่อนจะเกิดอะไรขึ้น'],
'5.4':['แยกเป็นสองคำถาม 7 มากกว่า 5 ไหม และ 7 น้อยกว่า 10 ไหม · and ต้องการคำตอบแบบไหนจากทั้งสอง',
 'ตรวจทีละข้างว่าข้างไหนจริงบ้าง · or ขอแค่กี่ข้างจริงก็พอ',
 'มีสองเงื่อนไขที่ต้องเป็นจริงพร้อมกัน · คำเชื่อมไหนที่แปลว่า ทั้งคู่'],
'6.1':['range เริ่มนับที่เลขอะไร และหยุดก่อนถึงเลขอะไร · ลองจดค่าที่ i ได้ออกมาทีละรอบ',
 'คราวนี้มีสองตัวเลข ตัวแรกคือจุดเริ่ม ตัวหลังคือจุดที่หยุดก่อนถึง · ไล่จดค่าที่ได้ออกมา',
 'โค้ดนี้ได้ 0 ถึง 4 แต่อยากได้ 1 ถึง 5 · ต้องขยับจุดเริ่มกับจุดหยุดไปอย่างละเท่าไร',
 'จำนวนรอบอยู่ในวงเล็บของ range · แล้วสิ่งที่ต้องทำซ้ำต้องวางไว้ตรงไหนของลูป'],
'6.2':['ทำตารางสองช่อง รอบที่ กับ ค่า s · เติมทีละรอบจนลูปจบ แล้วดูช่องสุดท้าย',
 'ตัวนับต้องเอาค่าเดิมของตัวเองมาบวกหนึ่ง · ค่าเดิมเก็บอยู่ในตัวแปรชื่ออะไร',
 'สามขั้น เตรียมตัวสะสมก่อนลูป บวกในลูป แสดงหลังลูป · ถ้า print อยู่ในลูปจะเกิดอะไรขึ้น',
 'คำสั่ง print อยู่ย่อหน้าระดับเดียวกับอะไร · ถ้าเลื่อนย่อหน้าของมัน ผลจะเปลี่ยนอย่างไร'],
'6.3':['ไล่ทีละรอบว่าพิมพ์อะไร แล้ว x เปลี่ยนเป็นเท่าไร · วนจนเงื่อนไขเป็นเท็จเมื่อไร',
 'ในลูปมีบรรทัดไหนที่ทำให้ x เปลี่ยนค่าบ้าง · ถ้าไม่มีเลย เงื่อนไขจะเป็นเท็จได้ไหม',
 'ลูปนี้ต้องทำสองอย่างในแต่ละรอบ · อย่างหนึ่งคือแสดงค่า อีกอย่างคือทำให้เข้าใกล้จุดจบ'],
'6.4':['ลูปนอกทำกี่รอบ · แต่ละรอบของลูปนอก ลูปในทำกี่รอบ · สองจำนวนนี้ทำอะไรกันถึงได้คำตอบ',
 'แถวที่ 1 มีกี่ตัว แถวที่ 2 มีกี่ตัว · จำนวนตัวสัมพันธ์กับเลขแถวอย่างไร และ "#" * 3 ให้ผลอะไร',
 'แต่ละบรรทัดมีค่าที่เปลี่ยนไปตามรอบ · ค่าไหนคงที่ ค่าไหนเปลี่ยน แล้วจะวางลงในข้อความอย่างไร'],
'7.1':['ชี้นิ้วไล่สมาชิกแล้วนับ 0 1 2 · ช่องที่โจทย์ขอตรงกับของชิ้นไหน',
 'len ถามว่ามีกี่ชิ้น ไม่ได้ถามว่ารวมกันได้เท่าไร · ในลิสต์นี้มีกี่ชิ้น',
 'ถ้ามี 3 ชิ้นและเริ่มนับที่ 0 ชิ้นสุดท้ายอยู่เลขอะไร · มีอีกวิธีที่นับถอยหลังจากท้ายได้ด้วย',
 'นับตำแหน่งของแต่ละชิ้นออกมาก่อน โดยเริ่มที่ 0 · แล้วไฟฉายอยู่เลขอะไร',
 'สองงาน สร้างลิสต์ กับ ถามจำนวนสมาชิก · แต่ละงานใช้เครื่องหมายหรือคำสั่งอะไร'],
'7.2':['append แปลว่าต่อท้าย · ใส่ 7 ก่อน 9 ทีหลัง แล้วลำดับในลิสต์จะเป็นอย่างไร',
 'ลิสต์มีสมาชิกกี่ตัว · ลูปจะทำกี่รอบ แล้วแต่ละรอบพิมพ์กี่บรรทัด',
 'เราต้องการเพิ่มเข้าไปท้ายลิสต์ · คำสั่งที่แปลว่าต่อท้ายคือคำไหน ย้อนดูข้อแรกของบทนี้',
 'ไล่ทีละรอบว่า total เป็นเท่าไร · พอจบลูปเหลือค่าอะไร ทำไมถึงไม่ใช่ผลรวม',
 'ต้องดูทุกตัวในลิสต์ ใช้โครงอะไร · แล้วจะเลือกเฉพาะบางตัว ต้องใส่อะไรเพิ่มข้างใน'],
'7.3':['พจนานุกรมจับคู่ชื่อกับค่า · มองหาคู่ที่ชื่อตรงกับในวงเล็บ แล้วค่าของมันคืออะไร',
 'ก่อนเพิ่มมีกี่คู่ · บรรทัดกลางเป็นการเพิ่มคู่ใหม่หรือแก้คู่เดิม แล้วสุดท้ายมีกี่คู่',
 'บรรทัดล่างเรียกของชิ้นนี้ด้วยคำว่าอะไร · คำนั้นต้องเขียนแบบข้อความหรือแบบชื่อตัวแปร',
 'ลิสต์เรียกด้วยเลขตำแหน่ง แต่พจนานุกรมเรียกด้วยอะไร · ในวงเล็บควรใส่อะไรแทน 1',
 'สร้างคู่ชื่อกับค่าใช้วงเล็บแบบไหน · แล้วตอนเรียกค่าออกมาต้องใส่อะไรในวงเล็บเหลี่ยม'],
'8.1':['def เป็นแค่การตั้งชื่อ ยังไม่ทำงาน · นับว่ามีการเรียกใช้กี่ครั้ง แต่ละครั้งพิมพ์กี่บรรทัด',
 'ในโค้ดนี้มีบรรทัดไหนที่เรียก warn บ้างไหม · ถ้าไม่มี ข้างในจะได้ทำงานไหม',
 'คำสั่งที่ใช้ประกาศฟังก์ชัน ย่อมาจากคำว่า define · เขียนย่อว่าอะไร',
 'โค้ดนี้สร้างเครื่องมือไว้แล้ว แต่ยังขาดอีกขั้นหนึ่ง · ลองเทียบกับข้อแรกของบทนี้',
 'สองส่วน ประกาศฟังก์ชัน กับ เรียกใช้ · ข้างในนับถอยหลัง ลองคิดว่า range ต้องเดินไปทางไหน'],
'8.2':['ค่าที่ใส่ตอนเรียกจะไปแทนที่ชื่อในวงเล็บของ def · ลองแทนค่าแล้วอ่านบรรทัดข้างในใหม่',
 'return ต่างจาก print อย่างไร · ค่าที่ส่งกลับมาถูกใครรับไปทำอะไรต่อ',
 'ฟังก์ชันคืนค่าอะไรออกมา · ค่านั้นถูกเก็บไว้ที่ไหน แล้วบรรทัดสุดท้ายเอาไปทำอะไรต่อ',
 'ลองถามว่า result ได้ค่าอะไรมา · ฟังก์ชันนี้ส่งค่ากลับออกมา หรือแค่แสดงบนจอ',
 'ฟังก์ชันนี้ต้องรับกี่ค่า · และโจทย์ขอให้คืนค่า ไม่ใช่แสดงผล สองอย่างนี้ต่างกันตรงไหน'],
'8.3':['เริ่มจากวงเล็บในสุด · ได้ค่าเท่าไร แล้วค่านั้นถูกส่งต่อไปที่ไหน',
 '72 เข้าเงื่อนไขไหม · พอ return ทำงานแล้ว บรรทัดล่างยังถูกอ่านอีกไหม',
 'ถ้าใช้ print ข้างใน แล้ว print(total(...)) ข้างนอกจะได้อะไรออกมา · คำสั่งไหนทำให้ค่าออกมาจากฟังก์ชันได้จริง',
 'ไล่ดูว่าถ้า x เป็น 20 โปรแกรมเดินไปทางไหน · แล้วจบฟังก์ชันด้วยค่าอะไร',
 'ห้ามใช้ max แล้วจะหาเองอย่างไร · ลองนึกถึงการถือค่าที่มากที่สุดไว้ในมือ แล้วเทียบกับตัวถัดไปทีละตัว'],
'9.1':['in ถามแค่ว่ามีไหม · คำตอบของคำถามแบบมีหรือไม่มี หน้าตาเป็นอย่างไรในไพทอน',
 'i คือเลขอะไร a[i] คือค่าอะไร · ไล่ทีละรอบจนเงื่อนไขเป็นจริง ตอนนั้น i เป็นเท่าไร',
 'คำที่อ่านแล้วแปลว่า อยู่ใน ตรง ๆ · เป็นคำภาษาอังกฤษสั้น ๆ สองตัวอักษร',
 'โจทย์ขอตำแหน่งหรือขอค่า · ในโค้ดนี้ตัวไหนคือตำแหน่ง ตัวไหนคือค่า',
 'เจอแล้วต้องหยุดทันที ใช้คำสั่งอะไร · แล้วถ้าวนจนจบยังไม่เจอ ต้องเขียนอะไรไว้บรรทัดสุดท้าย'],
'9.2':['ไล่ทีละตัวแล้วขีดนับเมื่อเจอ 3 · สุดท้ายขีดได้กี่ขีด',
 'สามคำสั่งเรียงตามลำดับในวงเล็บ · ตอบทีละตัวแล้วเรียงผลตามลำดับเดิม',
 'ค่าเฉลี่ยคือผลรวมหารด้วยอะไร · คำสั่งที่บอกจำนวนสมาชิกชื่อว่าอะไร',
 'ไล่ทีละรอบว่า n เป็นเท่าไร · ถ้าเจอสองตัวที่เข้าเงื่อนไข n ควรเป็นเท่าไร แต่โค้ดนี้ให้เท่าไร',
 'ใช้โครงเดียวกับข้อนับเมื่อครู่ · เตรียมตัวนับ วนลิสต์ ใส่เงื่อนไข แล้วแสดงตอนจบ'],
'9.3':['sorted คืนลิสต์ใหม่ที่เรียงแล้ว · เรียงจากน้อยไปมาก หรือมากไปน้อย',
 'ทำตารางช่อง a กับ b แล้วเดินตามโค้ดทีละรอบจนกว่า b จะเป็น 0 · ตอนนั้น a เป็นเท่าไร',
 'โจทย์บอกว่าให้เปลี่ยนลิสต์เดิม ไม่ได้ขอลิสต์ใหม่ · คำสั่งสองแบบนี้ชื่อต่างกันนิดเดียว ตัวไหนเปลี่ยนของเดิม',
 'ในลูปเราควรตรวจอะไรกับ i · ถ้า n หารด้วย i ลงตัว แปลว่า n เป็นจำนวนเฉพาะไหม',
 'ลองใช้ตัวแปรจำคำตอบไว้ก่อนว่าใช่ แล้วถ้าเจอตัวหารค่อยเปลี่ยนเป็นไม่ใช่ · อย่าลืมเงื่อนไขของเลขที่น้อยกว่า 2']};
/* คำใบ้ในตารางนี้มีสิทธิ์ทับของเดิมที่ฝังอยู่ในตัวข้อ เพื่อให้แก้คำใบ้ทุกข้อได้จากที่เดียว */
CUR.forEach(u=>u.s.forEach(sb=>{const h=HINT[sb.k];if(h)sb.it.forEach((it,i)=>{if(h[i])it.hint=h[i]})}));

/* ===================== ชั้นความหมายของแต่ละหน่วย ===================== */
const UM={
 1:{em:'📡',op:'ปฏิบัติการ เสียงแรก',
  why:'คอมพิวเตอร์ที่คิดเก่งแค่ไหน ถ้าบอกผลออกมาไม่ได้ก็ไม่มีประโยชน์กับใคร คำสั่งแรกที่ทุกภาษาสอนจึงเป็นคำสั่งพูด',
  hist:'คีโด ฟัน โรสซุม เริ่มเขียนไพทอนในช่วงคริสต์มาสปี 1989 เพราะที่ทำงานปิดและเขาเบื่อ เป้าหมายของเขาคือให้โค้ดอ่านรู้เรื่องเหมือนภาษาคน ไม่ใช่เหมือนรหัสเครื่อง',
  use:['ข้อความแจ้งเตือนในแอปทุกตัวที่คุณใช้','บรรทัดสถานะที่ไหลบนจอตอนเครื่องกำลังบูต','ผลลัพธ์ที่นักวิทยาศาสตร์พิมพ์ออกมาตรวจก่อนเชื่อตัวเลข'],
  sc:'เครื่องรับส่งในฐานยังดี แต่ไม่มีใครเขียนคำสั่งให้มันประกาศข้อความได้ ถ้าไม่มีเสียงออกไป ฐานอื่นจะคิดว่าที่นี่ไม่มีคนเหลืออยู่',
  st:'ภารกิจแรกของคุณไม่ใช่การสู้ แต่คือทำให้ฐานนี้ส่งเสียงออกไปได้อีกครั้ง'},
 2:{em:'📦',op:'ปฏิบัติการ กล่องบรรจุ',
  why:'ค่าที่จำไว้ในหัวเราได้ไม่กี่ตัว แต่เครื่องจำได้เป็นล้าน ตัวแปรคือที่ที่เราฝากค่าไว้แล้วเรียกกลับมาใช้เมื่อไรก็ได้',
  hist:'มนุษย์ฝากตัวเลขไว้นอกหัวมาตั้งแต่ลูกคิดเมื่อสองพันเจ็ดร้อยปีก่อน ลูกปัดบนร่องดินทำหน้าที่เดียวกับตัวแปรวันนี้ คือเก็บค่าไว้ไม่ให้ลืม',
  use:['คะแนนในเกมที่เพิ่มขึ้นทุกครั้งที่คุณยิงโดน','ยอดเงินในแอปธนาคาร','อุณหภูมิที่เซนเซอร์อ่านได้ทุกวินาที'],
  sc:'คลังเสบียงของฐานนับของด้วยการขีดบนผนัง พอฝนสาดเข้ามาตัวเลขก็หาย ต้องมีที่เก็บที่เชื่อถือได้กว่านั้น',
  st:'ช่างในโรงซ่อมบำรุงจะสอนคุณฝากค่าลงกล่อง และเรียกมันกลับมาโดยไม่ผิดชื่อ'},
 3:{em:'🎙',op:'ปฏิบัติการ รับสัญญาณ',
  why:'โปรแกรมที่ให้คำตอบเดิมทุกครั้งมีประโยชน์ครั้งเดียว โปรแกรมที่รับค่าจากข้างนอกได้ ใช้กับสถานการณ์ใหม่ได้ไม่จำกัด',
  hist:'ก่อนมีแป้นพิมพ์ การป้อนข้อมูลคือเจาะรูบนบัตรแข็ง ผิดหนึ่งรูต้องเจาะใบใหม่ทั้งใบ เครื่องทอผ้าแจ็กการ์ดปี 1801 ใช้วิธีนี้ก่อนคอมพิวเตอร์จะเกิดเกือบร้อยห้าสิบปี',
  use:['ช่องค้นหาทุกช่องบนอินเทอร์เน็ต','ฟอร์มสมัครที่กรอกชื่อกับอายุ','คำสั่งเสียงที่คุณพูดกับโทรศัพท์'],
  sc:'เครื่องวัดรังสีในฐานอ่านค่าได้ แต่ต้องมีคนพิมพ์ค่าจุดตรวจเข้าไปก่อน ถ้ารับค่าไม่ได้ก็เตือนภัยไม่ได้',
  st:'คุณจะได้สร้างทางให้คนข้างนอกพูดกับเครื่องของคุณได้เป็นครั้งแรก'},
 4:{em:'⚙',op:'ปฏิบัติการ เฟืองคำนวณ',
  why:'การตัดสินใจเกือบทุกอย่างลงท้ายที่ตัวเลข พอกี่ไหม เหลือเท่าไร แบ่งกันลงตัวหรือไม่ ตัวดำเนินการคือเครื่องมือตอบคำถามพวกนี้',
  hist:'แบลส ปาสกาล สร้างเครื่องบวกเลขด้วยเฟืองในปี 1642 ตอนอายุ 19 เพราะเห็นพ่อซึ่งเป็นเจ้าพนักงานภาษีนั่งบวกเลขจนดึกทุกคืน เหตุผลเดียวกับที่เราเขียนโปรแกรมวันนี้',
  use:['ค่าส่งที่คิดจากน้ำหนักและระยะทาง','ส่วนลดเปอร์เซ็นต์ตอนกดจ่ายเงิน','การแบ่งของเท่า ๆ กันแล้วดูว่าเหลือเศษเท่าไร'],
  sc:'เสบียงชุดสุดท้ายต้องแบ่งให้ทุกคนเท่ากัน และต้องรู้ว่าเหลือกี่ชุดสำรองไว้ให้หน่วยที่ยังไม่กลับมา',
  st:'โรงซ่อมบำรุงมีเฟืองคำนวณที่ต้องตั้งค่าใหม่ ตั้งผิดหนึ่งตัว เสบียงจะขาดไปหนึ่งคน'},
 5:{em:'🚦',op:'ปฏิบัติการ ประตูตัดสิน',
  why:'โปรแกรมที่ทำเหมือนกันทุกกรณีคือเครื่องมือทื่อ ๆ เงื่อนไขทำให้มันแยกแยะได้ และนี่คือจุดเริ่มของทุกอย่างที่เราเรียกว่าฉลาด',
  hist:'จอร์จ บูล เสนอในปี 1854 ว่าตรรกะของมนุษย์เขียนเป็นสมการได้ด้วยค่าเพียงจริงกับเท็จ ตอนนั้นไม่มีใครรู้ว่าจะใช้ทำอะไร แปดสิบปีต่อมามันกลายเป็นหัวใจของคอมพิวเตอร์ทุกเครื่อง',
  use:['ระบบคัดกรองว่าใครผ่านเกณฑ์','ไฟเตือนที่ติดเมื่อค่าเกินกำหนด','ด่านตรวจสิทธิ์ก่อนเข้าระบบ'],
  sc:'ประตูฐานต้องเปิดให้คนของเรา และปิดตายกับหน่วยจักรกล ถ้าเงื่อนไขเขียนผิดด้านเดียว ฐานทั้งฐานเสี่ยง',
  st:'นี่คือบทที่ DAVINCI กลัวที่สุด เพราะเงื่อนไขหนึ่งบรรทัดปิดทางเข้าของมันได้'},
 6:{em:'🔁',op:'ปฏิบัติการ วงรอบนิรันดร์',
  why:'งานที่ต้องทำซ้ำหมื่นครั้งคือสิ่งที่คนทำไม่ได้แต่เครื่องทำได้ทั้งคืน การวนซ้ำคือที่ที่โปรแกรมเริ่มเก่งกว่าคนที่เขียนมันจริง ๆ',
  hist:'ดีปบลูเอาชนะแชมป์หมากรุกโลกในปี 1997 ด้วยการคิด 200 ล้านตาต่อวินาที มันไม่เข้าใจหมากรุกเลย มันแค่วนซ้ำเร็วกว่ามนุษย์มาก',
  use:['ไล่อ่านข้อมูลทุกบรรทัดในไฟล์ล้านบรรทัด','ฝึกโมเดลปัญญาประดิษฐ์ที่วนปรับค่าหลายล้านรอบ','สแกนทุกจุดตรวจตามรอบเวลา'],
  sc:'โดรนลาดตระเวนต้องวนทุกจุดตรวจไม่ให้ขาด และต้องรู้ว่าจะหยุดเมื่อไร วงรอบที่ไม่มีทางหยุดคือวงรอบที่กินไฟจนฐานดับ',
  st:'บทสุดท้ายก่อนลงไปถึงแกนกลาง เพราะ DAVINCI เองก็เป็นวงรอบหนึ่งที่ไม่มีใครเขียนเงื่อนไขหยุดให้มัน'},
 7:{em:'🗃',op:'ปฏิบัติการ คลังข้อมูล',
  why:'ค่าเดียวต่อหนึ่งกล่องพอสำหรับโจทย์เล็ก แต่พอข้อมูลเป็นร้อยเป็นพัน เราต้องมีที่เก็บที่เรียกทั้งกองมาใช้ทีเดียวได้',
  hist:'ลิสต์และโครงสร้างข้อมูลแบบนี้มาจากภาษา Lisp ปี 1958 ซึ่งเก่าแก่เป็นอันดับสองของโลกที่ยังมีคนใช้อยู่ แนวคิดเดียวกันนั้นยังอยู่ในไพทอนวันนี้',
  use:['รายชื่อนักเรียนทั้งห้องที่ประมวลผลพร้อมกัน','ตะกร้าสินค้าที่เพิ่มของได้เรื่อย ๆ','ข้อมูลผู้ใช้ที่จับคู่ชื่อกับค่าในแอปทุกตัว'],
  sc:'บัญชีเสบียงของฐานยังจดแยกเป็นใบ ๆ นับทีต้องรื้อทั้งกล่อง ถ้ารวมเป็นคลังเดียวที่ค้นได้ จะรู้ทันทีว่าเหลืออะไรเท่าไร',
  st:'คุณจะได้เลิกตั้งตัวแปรทีละตัว แล้วเริ่มคิดกับข้อมูลเป็นกอง'},
 8:{em:'🛠',op:'ปฏิบัติการ โรงหล่อเครื่องมือ',
  why:'โค้ดชุดเดิมที่ต้องใช้ซ้ำหลายที่ ถ้าคัดลอกไปวางทุกครั้ง พอต้องแก้ก็ต้องไล่แก้ทุกจุด ฟังก์ชันทำให้แก้ที่เดียวแล้วเปลี่ยนทั้งโปรแกรม',
  hist:'เกรซ ฮอปเปอร์ เสนอแนวคิดว่าโปรแกรมควรประกอบจากชิ้นส่วนที่เรียกใช้ซ้ำได้ตั้งแต่ทศวรรษ 1950 ตอนนั้นถูกมองว่าเพ้อฝัน วันนี้ไม่มีซอฟต์แวร์ตัวไหนไม่ใช้วิธีนี้',
  use:['ปุ่มเดียวที่ใช้ซ้ำทั้งเว็บ','สูตรคำนวณภาษีที่แก้ที่เดียวแล้วถูกทั้งระบบ','ไลบรารีที่คนทั้งโลกเรียกใช้ร่วมกัน'],
  sc:'ช่างในฐานซ่อมเครื่องแบบเดิมซ้ำทุกวันโดยไม่มีคู่มือ ถ้าหล่อเครื่องมือมาตรฐานขึ้นมาได้ คนใหม่ก็ซ่อมเองเป็น',
  st:'ถึงตรงนี้คุณจะเลิกเป็นคนเขียนคำสั่ง แล้วเริ่มเป็นคนสร้างเครื่องมือ'},
 9:{em:'🧮',op:'ปฏิบัติการ แกะรหัสเครื่อง',
  why:'คำตอบที่ถูกยังไม่พอ เครื่องตรวจอัตโนมัติวัดด้วยว่าเร็วพอไหม อัลกอริทึมคือวิธีคิดที่ทำให้คำตอบมาทันเวลา',
  hist:'วิธีหา ห.ร.ม. ที่คุณกำลังจะเขียน ยุคลิดบันทึกไว้เมื่อประมาณ 300 ปีก่อนคริสตกาล ผ่านมาสองพันสามร้อยปี ยังไม่มีใครคิดวิธีที่ดีกว่าสำหรับงานนี้',
  use:['เครื่องตรวจข้อสอบอัตโนมัติอย่าง TOI-Zero','การค้นหาในข้อมูลหลายล้านรายการภายในเสี้ยววินาที','การจัดอันดับผลลัพธ์ที่เสิร์ชเอนจินทำทุกครั้งที่คุณพิมพ์'],
  sc:'ด่านตรวจของ DAVINCI ไม่รับคำอธิบาย รับแต่คำตอบที่ถูกและมาทันเวลา นี่คือสนามจริงที่หน่วยของคุณต้องผ่าน',
  st:'ด่านสุดท้ายของการฝึก ผ่านแล้วคุณพร้อมลงสนาม TOI-Zero จริง'}};

const SUBS=[];CUR.forEach(u=>u.s.forEach(s=>SUBS.push(Object.assign({u:u.n,ut:u.t},s))));
const subAt=k=>SUBS.find(s=>s.k===k);
/* จำนวนข้อทั้งหมดของบท = ข้อในตัวบท + โจทย์เรียงบรรทัดถ้ามี
   ใช้ตัวเลขเดียวกันทุกที่ ทำครบทุกข้อจึงได้ 100% พอดี */
function subTotal(sb){return (sb&&sb.it?sb.it.length:0)+((sb&&PARSONS[sb.k])?1:0)||1}
function pctOf(k){const p=(G.learn&&G.learn[k])||null;if(!p)return 0;
  if(p.pct!=null)return Math.min(100,Math.round(+p.pct||0));
  return Math.min(100,Math.round((p.ok||0)/subTotal(subAt(k))*100))}
function unitPct(u){const ks=u.s.map(s=>s.k);
  return Math.round(ks.reduce((a,k)=>a+pctOf(k),0)/ks.length)}
function subDone(k){return pctOf(k)>=80}
/* เปิดทุกบทให้เข้าเล่นได้เลย ไม่ต้องรอผ่านบทก่อนหน้า
   เปอร์เซ็นต์และเครื่องหมายผ่านยังทำงานเหมือนเดิม ใช้ดูความคืบหน้าของตัวเอง */
function unlockedSub(k){return true}


function openWhy(n){
  const u=CUR.find(x=>x.n===n),m=UM[n];if(!m)return;
  const tlp=TL.filter(x=>x.py||[1,2,4,5,6].indexOf(n)>=0).slice(0,0);
  modal(m.em+' '+m.op+' · '+u.t,
   `<div class="whyw">
     <div class="whyc q"><b>เรียนไปทำไม</b><p>${m.why}</p></div>
     <div class="whyc h"><b>มันมาจากไหน</b><p>${m.hist}</p>
       <button class="btn ghost sm" onclick="openTL()">🕰 ดูในเส้นเวลามนุษยชาติ</button></div>
     <div class="whyc u"><b>โลกจริงใช้ทำอะไร</b>
       <ul>${m.use.map(x=>`<li>${x}</li>`).join('')}</ul></div>
     <div class="whyc s"><b>สถานการณ์ในฐาน</b><p>${m.sc}</p></div>
   </div>
   <div class="whysub"><b>ภารกิจย่อยในหน่วยนี้</b>
     ${u.s.map((s,i)=>{const p=pctOf(s.k),un=unlockedSub(s.k);
       return `<div class="wsrow ${un?'':'lk'}">
         <span class="n">${n}.${i+1}</span><span class="t">${s.t}</span>
         <span class="b"><i style="width:${p}%"></i></span>
         <span class="p">${un?p+'%':'🔒'}</span></div>`}).join('')}</div>
   <div class="row" style="margin-top:13px">
     <button class="btn gold sm" onclick="closeModal()">เริ่มภารกิจแรกของหน่วยนี้</button></div>`)}


/* ===================== หน้าแผนที่การเรียนรู้ ===================== */
function drawLearn(){
  const box=$('path');let html='';
  CUR.forEach((u,ui)=>{
    /* เปิดทุกด่านให้เข้าเล่นได้เลย ไม่ต้องรอด่านก่อนหน้าผ่าน 80%
       ยังไฮไลต์ด่านแรกที่ยังไม่ผ่าน ไว้บอกว่าปกติควรอยู่ตรงไหน */
    const up=unitPct(u),open=true;
    const cur=up<100&&CUR.slice(0,ui).every(x=>unitPct(x)>=80);
    html+=`<div class="unitrow">
      <div class="unode ${up>=80?'done':(cur?'cur':'')}">${u.n}</div>
      <div class="ucard ${open?'':'lock'}">
        <h4>${STEPICON[u.n]||''}<span>${u.t}</span> ${up>=80?'<span class="okmark">ผ่านแล้ว</span>':''}</h4>
        <div class="uop">ด่านที่ ${u.n} · ฝึกทักษะ</div>
        <div class="ud">${u.d}</div>
        ${STEP2MISSION[u.n]?`<div class="umap">ได้ใช้จริงใน ${STEP2MISSION[u.n].map(x=>`<b>${x}</b>`).join(' · ')}</div>`:''}
        ${open&&UM[u.n]?`<div class="ust">${UM[u.n].st}</div>
          <button class="btn ghost sm uwhy" data-u="${u.n}">❓ เรียนไปทำไม · ที่มา · ใช้จริงที่ไหน</button>`:''}
        <div class="ubar"><i style="width:${up}%"></i></div>
        ${open?u.s.map(s=>{
          const p=pctOf(s.k),un=unlockedSub(s.k);
          return `<div class="subrow ${un?'':'lock'}" ${un?`data-s="${s.k}"`:''}>
            <span class="sk">${s.k}</span>
            <span class="st">${s.t}</span>
            <span class="sp">${un?p+'%':'🔒'}</span>
            <div class="sbar"><i style="width:${p}%;background:${p>=80?'var(--green)':'var(--blue)'}"></i></div>
          </div>`}).join(''):''}
      </div></div>`});
  box.innerHTML=html;
  box.onclick=e=>{const r=e.target.closest('.subrow[data-s]');if(r)openSub(r.dataset.s)};
  const all=SUBS.length,ok=SUBS.filter(s=>subDone(s.k)).length;
  const s=(typeof LS==='function')?LS():{xp:0};
  $('learnSum').innerHTML=`ผ่านแล้ว <b>${ok}</b> จาก ${all} บทเรียน · ${Math.round(ok/all*100)}% ของเส้นทาง ·
    เลเวล <b>${typeof lvl==='function'?lvl():1}</b> · ${s.xp||0} XP ·
    🔥 ${typeof streak==='function'?streak():0} วันต่อเนื่อง`}


const LEAD={
'1.1':{t:'print คือคำสั่งให้แสดงผล',b:'สิ่งที่อยู่ในวงเล็บจะถูกแสดงบนหน้าจอ ข้อความต้องอยู่ในเครื่องหมายคำพูด ส่วนตัวเลขไม่ต้อง',code:'print("สวัสดี พาลาดิน")\nprint(2170)',out:'สวัสดี พาลาดิน\n2170'},
'1.2':{t:'คำสั่งทำงานจากบนลงล่าง',b:'print หนึ่งครั้งได้หนึ่งบรรทัด บรรทัดที่ขึ้นต้นด้วย # คือคอมเมนต์ ไพทอนจะข้ามไป ใช้เขียนโน้ตเตือนตัวเอง',code:'print("เปิดประตู")\n# บรรทัดนี้ถูกข้าม\nprint("ผ่านไปได้")',out:'เปิดประตู\nผ่านไปได้'},
'2.1':{t:'ตัวแปรคือกล่องเก็บค่า',b:'เครื่องหมาย = ไม่ได้แปลว่าเท่ากับ แต่แปลว่าเอาค่าทางขวาใส่กล่องทางซ้าย เรียกชื่อกล่องเมื่อไรก็ได้ค่าข้างในออกมา',code:'name = "เอเธน่า"\nhp = 100\nprint(name)\nprint(hp)',out:'เอเธน่า\n100'},
'2.2':{t:'ตัวเลขกับข้อความไม่เหมือนกัน',b:'ไม่มีคำพูดครอบ = ตัวเลข บวกกันได้ผลลัพธ์ทางคณิตศาสตร์ มีคำพูดครอบ = ข้อความ บวกกันคือเอามาต่อกัน',code:'print(2 + 3)\nprint("2" + "3")',out:'5\n23'},
'2.3':{t:'ค่าใหม่ทับค่าเก่า',b:'กล่องเก็บได้ทีละค่า การเขียน hp = hp - 30 คือคิดด้านขวาก่อนแล้วค่อยเก็บกลับลงกล่องเดิม',code:'hp = 100\nhp = hp - 30\nprint(hp)',out:'70'},
'3.1':{t:'input คือการรอรับสิ่งที่ผู้ใช้พิมพ์',b:'โปรแกรมจะหยุดรอจนกว่าผู้ใช้จะพิมพ์แล้วกด Enter สิ่งที่ได้กลับมาเป็นข้อความเสมอ แม้จะพิมพ์ตัวเลขก็ตาม',code:'name = input()\nprint(f"สวัสดี {name}")',out:'(พิมพ์ ธอร์) → สวัสดี ธอร์'},
'3.2':{t:'ครอบด้วย int() เมื่อต้องการตัวเลข',b:'เพราะ input ให้ข้อความ ถ้าจะเอาไปคำนวณต้องแปลงก่อน ไม่งั้น 5 + 5 จะกลายเป็น 55',code:'n = int(input())\nprint(n + 10)',out:'(พิมพ์ 16) → 26'},
'3.3':{t:'f-string ใส่ค่าลงในข้อความ',b:'ใส่ f หน้าเครื่องหมายคำพูด แล้วใส่ชื่อตัวแปรหรือการคำนวณไว้ในวงเล็บปีกกา ไม่ต้อง str() ไม่ต้องบวก',code:'price = 20\nqty = 3\nprint(f"ยอดรวม {price * qty} บาท")',out:'ยอดรวม 60 บาท'},
'4.1':{t:'เครื่องหมายคำนวณพื้นฐาน',b:'บวก + ลบ - คูณ * หาร / และวงเล็บใช้บังคับลำดับ คูณหารทำก่อนบวกลบเสมอ',code:'print(10 - 3 * 2)\nprint((10 - 3) * 2)',out:'4\n14'},
'4.2':{t:'// ตัดเศษ และ % เอาเศษ',b:'17 // 5 ได้ 3 คือจำนวนเต็มที่หารลงตัว ส่วน 17 % 5 ได้ 2 คือเศษที่เหลือ ใช้ % 2 == 0 เช็กเลขคู่',code:'print(17 // 5)\nprint(17 % 5)',out:'3\n2'},
'4.3':{t:'** คือยกกำลัง',b:'ลำดับการคำนวณคือ ยกกำลัง แล้วคูณหาร แล้วบวกลบ ถ้าอยากเปลี่ยนลำดับให้ใช้วงเล็บ',code:'print(2 ** 5)\nprint(2 + 3 * 4 ** 2)',out:'32\n50'},
'5.1':{t:'if ทำเมื่อเงื่อนไขเป็นจริง',b:'ต้องมีโคลอนท้ายบรรทัด และบรรทัดที่จะทำต้องย่อหน้าเข้าไป บรรทัดที่ไม่ย่อหน้าจะทำเสมอไม่ว่าเงื่อนไขจริงหรือเท็จ',code:'hp = 20\nif hp < 30:\n    print("เลือดน้อย")\nprint("จบ")',out:'เลือดน้อย\nจบ'},
'5.2':{t:'if-else คือทางแยกสองทาง',b:'จริงไปทาง if เท็จไปทาง else ต้องไปทางใดทางหนึ่งเสมอ จำไว้ว่า = คือเก็บค่า ส่วน == คือถามว่าเท่ากันไหม',code:'n = 7\nif n % 2 == 0:\n    print("คู่")\nelse:\n    print("คี่")',out:'คี่'},
'5.3':{t:'elif สำหรับหลายทางเลือก',b:'ไพทอนเช็กจากบนลงล่าง เจออันแรกที่เป็นจริงก็ทำแล้วออกเลย จึงต้องเรียงเกณฑ์สูงสุดไว้บนสุดเสมอ',code:'s = 75\nif s >= 80:\n    print("A")\nelif s >= 70:\n    print("B")\nelse:\n    print("C")',out:'B'},
'5.4':{t:'and ต้องจริงทั้งคู่ or ขอแค่ข้างเดียว',b:'ใช้รวมหลายเงื่อนไขเข้าด้วยกัน เช่นเงื่อนไขเข้าด่านที่ต้องถึงเลเวลและมีกุญแจพร้อมกัน',code:'lv = 3\nk = 1\nif lv >= 3 and k >= 1:\n    print("เปิดประตู")',out:'เปิดประตู'},
'6.1':{t:'for ทำซ้ำตามจำนวนรอบที่กำหนด',b:'range(3) ให้ 0 1 2 เริ่มที่ศูนย์และหยุดก่อนถึงเลขที่ใส่ ถ้าอยากได้ 1 ถึง 5 ต้องเขียน range(1, 6)',code:'for i in range(3):\n    print(i)',out:'0\n1\n2'},
'6.2':{t:'ตัวแปรสะสมค่าในลูป',b:'สร้างตัวแปรเริ่มที่ 0 ก่อนลูป บวกเพิ่มในลูป แล้ว print หลังลูปจบ ถ้า print อยู่ในลูปจะแสดงทุกรอบ',code:'s = 0\nfor i in range(1, 4):\n    s = s + i\nprint(s)',out:'6'},
'6.3':{t:'while ทำซ้ำตราบที่เงื่อนไขยังจริง',b:'ใช้เมื่อไม่รู้ล่วงหน้าว่าต้องวนกี่รอบ ต้องมีบรรทัดที่ทำให้เงื่อนไขเป็นเท็จได้ ไม่งั้นจะวนไม่จบ',code:'x = 3\nwhile x > 0:\n    print(x)\n    x = x - 1',out:'3\n2\n1'},
'6.4':{t:'ลูปซ้อนลูป',b:'ลูปนอกหนึ่งรอบ ลูปในทำครบทุกรอบ จำนวนครั้งทั้งหมดคือผลคูณของสองลูป การคูณข้อความช่วยลดลูปซ้อนได้หลายกรณี',code:'for i in range(1, 4):\n    print("#" * i)',out:'#\n##\n###'}};

/* ============ ขั้นที่ 3: โจทย์เรียงบรรทัด (มีบรรทัดหลอก) ============ */
const PARSONS={
'1.2':{hint:'ลำดับที่พิมพ์ออกมาต้องเป็นอย่างไร · และในกองมีบรรทัดหนึ่งที่เขียนข้อความไม่ครบ ลองหาว่าบรรทัดไหน',q:'เรียงบรรทัดให้โปรแกรมแสดง เริ่ม แล้ว จบ',want:['print("เริ่ม")','print("จบ")'],extra:'print(เริ่ม)'},
'2.3':{hint:'เรียงตามลำดับเหตุการณ์จริง ตั้งค่า แล้วเปลี่ยนค่า แล้วแสดงผล · บรรทัดหลอกคือบรรทัดที่ทำสิ่งตรงข้ามกับโจทย์',q:'เรียงให้ hp เริ่มที่ 50 ลด 15 แล้วแสดงผล',want:['hp = 50','hp = hp - 15','print(hp)'],extra:'hp = hp + 15'},
'3.2':{hint:'โจทย์ต้องเอาค่าไปบวก · ค่าที่รับมาต้องเป็นชนิดไหนถึงจะบวกได้ แล้วบรรทัดไหนในกองที่ให้ชนิดนั้น',q:'เรียงให้รับ age แล้วแสดงอายุในอีก 10 ปี',want:['age = int(input())','print(age + 10)'],extra:'age = input()'},
'4.2':{hint:'โจทย์ถามว่าคนละกี่เหรียญ ไม่ได้ถามเศษ · เครื่องหมายสองตัวนี้ต่างกันอย่างไร',q:'เรียงให้รับจำนวนเหรียญแล้วแสดงว่าแบ่ง 4 คนได้คนละกี่เหรียญ',want:['n = int(input())','print(n // 4)'],extra:'print(n % 4)'},
'5.2':{hint:'รับค่า แล้วตรวจ แล้วแยกสองทาง · บรรทัดหลอกใช้เครื่องหมายเท่ากับผิดจำนวนตัว ลองนับดู',q:'เรียงให้ตรวจเลขคู่หรือคี่',want:['n = int(input())','if n % 2 == 0:','    print("คู่")','else:','    print("คี่")'],extra:'if n % 2 = 0:'},
'6.2':{hint:'ตัวสะสมต้องตั้งก่อนลูปหรือในลูป · และ print ต้องอยู่ในลูปหรือนอกลูป ลองดูย่อหน้าของแต่ละบรรทัดในกอง',q:'เรียงให้หาผลรวม 1 ถึง 5',want:['s = 0','for i in range(1, 6):','    s = s + i','print(s)'],extra:'    print(s)'}};

/* ============ ระบบ XP สตรีค ภารกิจวันวัน ============ */
const CT={predict:'หารูปแบบ',fill:'นามธรรม',order:'อ่านโค้ด',fix:'แยกย่อยปัญหา',code:'เขียนโค้ด'};
const CTK=['แยกย่อยปัญหา','หารูปแบบ','นามธรรม','อ่านโค้ด','เขียนโค้ด'];
const BADGE=[
 {id:'b1',n:'บรรทัดแรก',d:'ทำโจทย์สำเร็จข้อแรก',chk:s=>s.items>=1},
 {id:'b2',n:'สิบข้อแรก',d:'ทำโจทย์ถูกครบ 10 ข้อ',chk:s=>s.items>=10},
 {id:'b3',n:'ห้าสิบข้อ',d:'ทำโจทย์ถูกครบ 50 ข้อ',chk:s=>s.items>=50},
 {id:'b4',n:'ผ่านบทแรก',d:'ผ่านบทเรียนย่อยบทแรก',chk:s=>s.subs>=1},
 {id:'b5',n:'ครึ่งทาง',d:'ผ่านบทเรียนย่อย 10 บท',chk:s=>s.subs>=10},
 {id:'b6',n:'คอมโบ 5',d:'ตอบถูกติดกัน 5 ข้อ',chk:s=>s.maxcombo>=5},
 {id:'b7',n:'คอมโบ 10',d:'ตอบถูกติดกัน 10 ข้อ',chk:s=>s.maxcombo>=10},
 {id:'b8',n:'มาต่อเนื่อง 3 วัน',d:'เข้าเรียน 3 วันติด',chk:s=>s.streak>=3},
 {id:'b9',n:'ไม่ยอมแพ้',d:'ทำบทเรียนซ้ำจนผ่านหลังเคยไม่ผ่าน',chk:s=>s.retry>=1},
 {id:'b10',n:'นักกู้ความรู้',d:'ผ่านบทเรียนย่อยได้ 5 บท',chk:s=>s.subs>=5}];
function LS(){if(!G.ls)G.ls={xp:0,items:0,subs:0,combo:0,maxcombo:0,retry:0,days:[],daily:{},badges:[],ct:{},ask:[]};
  const d={help:[],helpPt:0,pets:['p1'],pet:'p1',petData:{},stat:{},tlBonus:0};
  for(const k in d)if(G.ls[k]===undefined)G.ls[k]=d[k];
  CTK.forEach(k=>{if(G.ls.ct[k]===undefined)G.ls.ct[k]=0});return G.ls}
const today=()=>new Date().toISOString().slice(0,10);
function touchDay(){const s=LS(),d=today();
  if(s.days.indexOf(d)<0){s.days.push(d);if(s.days.length>60)s.days.shift()}
  if(s.daily.d!==d)s.daily={d,items:0,subs:0,frag:0};save()}
function streak(){const s=LS();let n=0,d=new Date();
  for(;;){const k=d.toISOString().slice(0,10);
    if(s.days.indexOf(k)>=0){n++;d.setDate(d.getDate()-1)}else break}
  return n}
function addXP(n){const s=LS();s.xp+=n;save();if(window.PATH_XP)window.PATH_XP(n)}
function lvl(){return Math.floor(LS().xp/100)+1}
function checkBadges(){const s=LS(),st={items:s.items,subs:s.subs,maxcombo:s.maxcombo,retry:s.retry,streak:streak()};
  BADGE.forEach(b=>{if(s.badges.indexOf(b.id)<0&&b.chk(st)){s.badges.push(b.id);save();
    toast(`🎖 ได้เหรียญตรา · ${b.n}`)}})}
function dailyList(){const s=LS(),d=s.daily;
  return [{t:'ทำโจทย์ให้ถูก 5 ข้อ',a:Math.min(5,d.items||0),b:5},
    {t:'ผ่านบทเรียนย่อย 1 บท',a:Math.min(1,d.subs||0),b:1},
    {t:'กู้ชิ้นส่วนความรู้ 1 ชิ้น',a:Math.min(1,d.frag||0),b:1}]}

/* ============ ตัวรันบทเรียนแบบ 4 ขั้น ============ */
/* หน้าอื่นที่ไม่ใช่ด่านฝึกพื้นฐาน เช่น เมนูครู โหลดไฟล์นี้เพื่อใช้โครงหลักสูตรอย่างเดียว
   ไม่ต้องผูกปุ่มหรือวาดหน้าจอ เพราะไม่มีองค์ประกอบเหล่านั้นอยู่ */
window.PATH_CUR=CUR;
if(!document.getElementById('v-path'))return;
const STAGE=[{n:'เรียนรู้',k:'lead'},{n:'คิดเชิงคำนวณ',k:'think'},
  {n:'วิเคราะห์โค้ด',k:'read'},{n:'เขียนโค้ด',k:'write'}];
let ST=0,QL=[],QI=0,REV=[],SBK=null,FIRST=true,SESSOK=0,SESSN=0;
/* GOLAST: ให้ renderStage ไปหยุดที่ข้อสุดท้ายของขั้น ใช้ตอนกดย้อนกลับข้ามขั้น
   SEEN: ข้อที่เคยตอบไปแล้วในรอบนี้ ย้อนกลับมาดูซ้ำได้ แต่ไม่นับคะแนนซ้ำ */
let GOLAST=false,SEEN=new Set(),QKEY='',REVMODE=false;
/* ANS: คำตอบที่นักเรียนเลือกหรือพิมพ์ไว้ในแต่ละข้อ ใช้คืนค่าเมื่อกดย้อนกลับมาดูซ้ำ */
let ANS={};
function buildStages(sb){
  const th=sb.it.filter(i=>i.y==='predict'||i.y==='fill');
  const rd=sb.it.filter(i=>i.y==='fix');
  const wr=sb.it.filter(i=>i.y==='code');
  const par=PARSONS[sb.k];
  if(par)rd.unshift(Object.assign({y:'order'},par));
  return [[],th,rd,wr]}
/* เริ่มบทนี้ใหม่ทั้งบท: ล้างคำตอบและยอดสะสมของบทนั้นเพื่อให้นับคะแนนใหม่ได้
   คะแนนที่ดีที่สุดใน G.learn ยังอยู่ครบ ความคืบหน้าเดิมจึงไม่หาย */
function restartSub(k){
  if(G.ans)delete G.ans[k];
  if(G.sess)delete G.sess[k];
  save();openSub(k)}
window.restartSub=restartSub;
function openSub(k){
  SBK=subAt(k);ST=0;QI=0;REV=[];GOLAST=false;REVMODE=false;
  if(!G.ans)G.ans={};if(!G.sess)G.sess={};
  /* ต่อจากของเดิมของบทนี้ ไม่ล้างทิ้ง ไม่ว่าจะย้อนกลับมาหรือสลับด่านไปมา */
  ANS=G.ans[k]||(G.ans[k]={});
  SEEN=new Set(Object.keys(ANS));
  const ss=G.sess[k]||{ok:0,n:0};SESSOK=ss.ok||0;SESSN=ss.n||0;
  SBK._st=buildStages(SBK);
  if(!G.learn)G.learn={};
  touchDay();go('sub');renderStage()}
function renderStage(){
  const sb=SBK;
  $('subTitle').textContent=sb.k+' '+sb.t;
  $('subUnit').textContent='ด่านที่ '+sb.u+' '+sb.ut;
  $('stageBar').innerHTML=STAGE.map((s,i)=>{
    const st=stageState(i);
    return `<div class="stg ${st} ${i===ST?'now':''}" data-st="${i}" role="button" tabindex="0"
      title="ไปขั้นที่ ${i+1} ${s.n}"><i>${st==='done'?'✓':i+1}</i><span>${s.n}</span></div>`}).join('');
  $('stageBar').onclick=ev=>{const b=ev.target.closest('[data-st]');if(!b)return;
    const i=+b.dataset.st;if(i===ST)return;ST=i;GOLAST=false;REVMODE=false;renderStage()};
  const pct=pctOf(sb.k);
  $('masBar').innerHTML=`<div class="mb"><i style="width:${pct}%"></i></div><b>${pct}%</b>`;
  if(ST===0){GOLAST=false;return renderLead()}
  QL=sb._st[ST];
  if(!QL.length){ST++;return renderStage()}
  QI=GOLAST?QL.length-1:0;GOLAST=false;
  renderQ()}
/* ย้อนกลับไปข้อก่อนหน้า หรือข้ามไปขั้นก่อนหน้าเมื่ออยู่ข้อแรก
   เผื่อไว้ให้นักเรียนกลับไปอ่านเนื้อหาหรือทบทวนโจทย์ที่ผ่านมาได้ */
function prevStep(){
  if(ST===0)return;
  if(QI>0){QI--;return renderQ()}
  if(REVMODE)return;
  let st=ST-1;
  while(st>0&&!(SBK._st[st]||[]).length)st--;
  ST=st;GOLAST=true;renderStage()}
/* ขั้นไหนตอบครบและถูกหมด = เขียว · ตอบไปบ้างแล้ว = กำลังทำ · ยังไม่แตะ = ว่าง
   ขั้นที่ 1 เป็นเนื้อหา ถือว่าผ่านเมื่อเริ่มทำโจทย์ไปแล้ว */
function stageState(i){
  if(!SBK||!SBK._st)return '';
  if(i===0)return Object.keys(ANS).length?'done':'';
  const L=SBK._st[i]||[];
  if(!L.length)return 'done';
  let n=0,okn=0;
  L.forEach((q,j)=>{const a=ANS[i+':'+j];if(a&&a.ok!==undefined){n++;if(a.ok)okn++}});
  if(okn===L.length)return 'done';
  return n?'part':''}
function renderLead(){
  const L=LEAD[SBK.k]||{t:SBK.t,b:'',code:'',out:''};
  $('subCount').textContent='ขั้นที่ 1 · เรียนรู้';
  $('subFb').className='fb';$('subFb').innerHTML='';
  $('subBody').innerHTML=`<h3 style="margin:0 0 7px;font-size:17px;font-weight:600">${L.t}</h3>
    <p style="font-size:14.5px;line-height:1.85;margin:0 0 12px">${L.b}</p>
    ${L.code?`<pre class="codebox">${esc(L.code)}</pre>
      <div style="font-size:12.5px;color:var(--mut);margin-bottom:4px">ผลลัพธ์</div>
      <pre class="out" style="margin:0">${esc(L.out)}</pre>`:''}`;
  $('subPrev').classList.add('hidden');$('subRetry').classList.add('hidden');
  $('subNext').classList.remove('hidden');
  $('subNext').textContent='เข้าใจแล้ว เริ่มทำโจทย์ →'}

/* ===================== คำอธิบายโดยละเอียด =====================
   อ่านโค้ดทีละบรรทัดแล้วอธิบายเป็นภาษาไทย ใช้ได้กับทุกข้อโดยไม่ต้องเขียนคำอธิบายแยกทีละข้อ
   ประกอบกับหลักการของบทนั้น คำใบ้ และเหตุผลของเฉลย */
function lineWhy(raw){
  const t=raw.trim();
  if(!t)return '';
  if(t.includes('___'))return 'บรรทัดนี้คือช่องที่ต้องเติมให้สมบูรณ์ ดูจากบรรทัดรอบ ๆ ว่าต้องการอะไร';
  if(t[0]==='#')return 'บรรทัดคอมเมนต์ ไพทอนข้ามไป ไม่ทำงาน ใช้เขียนโน้ตเตือนตัวเอง';
  let m;
  if(m=t.match(/^print\((.*)\)$/)){
    const v=m[1].trim();
    if(/^f["']/.test(v))return 'แสดงข้อความแบบ f-string คือแทนค่าของสิ่งที่อยู่ในวงเล็บปีกกาลงไปในข้อความ แล้วพิมพ์ออกหน้าจอ';
    if(/^["']/.test(v))return 'พิมพ์ข้อความในเครื่องหมายคำพูดออกหน้าจอ ตัวเครื่องหมายคำพูดเองไม่ถูกแสดง';
    if(v.includes(','))return 'พิมพ์หลายค่าในบรรทัดเดียว ไพทอนเว้นวรรคคั่นให้เอง';
    return 'คิดค่าของ '+v+' ให้เสร็จก่อน แล้วพิมพ์ผลออกหน้าจอ';
  }
  if(m=t.match(/^(\w+)\.append\((.*)\)$/))return 'เพิ่ม '+m[2]+' ต่อท้ายลิสต์ '+m[1]+' ของเดิมยังอยู่ครบ';
  if(m=t.match(/^(\w+)\.sort\(\)$/))return 'เรียงลิสต์ '+m[1]+' จากน้อยไปมาก โดยเปลี่ยนลิสต์เดิมเลย ไม่ได้สร้างลิสต์ใหม่';
  if(m=t.match(/^(\w+)\s*\[(.+)\]\s*=\s*(.+)$/))return 'กำหนดค่า '+m[3]+' ให้ช่อง '+m[2]+' ของ '+m[1]+' ถ้ายังไม่มีช่องนี้คือการเพิ่มเข้าไปใหม่';
  if(m=t.match(/^(\w+)\s*=\s*(.+)$/)){
    const nm=m[1],rhs=m[2].trim();
    let ex='เก็บค่า '+rhs+' ไว้ในตัวแปร '+nm;
    if(new RegExp('\\b'+nm+'\\b').test(rhs))ex='คิดฝั่งขวา '+rhs+' ให้เสร็จก่อน แล้วเก็บผลกลับลงตัวแปร '+nm+' ตัวเดิม ค่าเก่าจึงถูกแทนที่';
    if(/int\s*\(\s*input\s*\(/.test(rhs))ex+=' · รับสิ่งที่ผู้ใช้พิมพ์ แล้วแปลงเป็นจำนวนเต็มก่อนเก็บ';
    else if(/input\s*\(/.test(rhs))ex+=' · สิ่งที่ input() ให้กลับมาเป็นข้อความเสมอ แม้ผู้ใช้จะพิมพ์ตัวเลข';
    else if(/^\[/.test(rhs))ex+=' · เป็นลิสต์ นับตำแหน่งจาก 0';
    else if(/^\{/.test(rhs))ex+=' · เป็นพจนานุกรม เรียกค่าด้วยคีย์ ไม่ใช่ตำแหน่ง';
    return ex;
  }
  if(m=t.match(/^if\s+(.+):$/))return 'ถ้า '+m[1]+' เป็นจริง จึงทำบรรทัดที่ย่อหน้าอยู่ข้างใต้ ถ้าเป็นเท็จก็ข้ามไป';
  if(m=t.match(/^elif\s+(.+):$/))return 'ถ้าเงื่อนไขก่อนหน้าเป็นเท็จ และ '+m[1]+' เป็นจริง จึงทำบรรทัดที่ย่อหน้าข้างใต้';
  if(/^else\s*:$/.test(t))return 'ถ้าเงื่อนไขข้างบนเป็นเท็จทั้งหมด ให้ทำบรรทัดที่ย่อหน้าข้างใต้แทน';
  if(m=t.match(/^for\s+(\w+)\s+in\s+range\((.*)\):$/))return 'วนซ้ำ โดย '+m[1]+' รับค่าจาก range('+m[2]+') ทีละค่า · range เริ่มที่ค่าแรกและหยุดก่อนถึงค่าหลัง';
  if(m=t.match(/^for\s+(\w+)\s+in\s+(.+):$/))return 'วนซ้ำเท่าจำนวนสมาชิกของ '+m[2]+' โดย '+m[1]+' รับค่ามาทีละตัว';
  if(m=t.match(/^while\s+(.+):$/))return 'วนซ้ำตราบที่ '+m[1]+' ยังเป็นจริง ต้องมีบรรทัดที่ทำให้เงื่อนไขเป็นเท็จได้ ไม่งั้นจะวนไม่จบ';
  if(m=t.match(/^def\s+(\w+)\((.*)\):$/))return 'ประกาศฟังก์ชันชื่อ '+m[1]+(m[2]?' ที่รับค่า '+m[2]:' ที่ไม่รับค่าอะไร')+' · ตรงนี้ยังไม่ทำงาน จนกว่าจะถูกเรียก';
  if(m=t.match(/^return\s*(.*)$/))return 'ส่งค่า '+(m[1]||'(ว่าง)')+' กลับออกไปให้คนที่เรียกฟังก์ชัน และจบฟังก์ชันทันที บรรทัดล่างจะไม่ถูกอ่าน';
  if(/^break$/.test(t))return 'ออกจากลูปทันที';
  if(/^continue$/.test(t))return 'ข้ามไปเริ่มรอบถัดไปของลูปทันที';
  if(m=t.match(/^(\w+)\((.*)\)$/))return 'เรียกใช้ฟังก์ชัน '+m[1]+(m[2]?' โดยส่งค่า '+m[2]+' เข้าไป':'')+' คำสั่งข้างในจึงเริ่มทำงาน';
  if(t.includes('___'))return 'บรรทัดที่ต้องเติมให้สมบูรณ์';
  return 'ทำคำสั่งในบรรทัดนี้';
}
function codeWhy(src){
  return String(src||'').split('\n').map(l=>{
    const w=lineWhy(l);
    if(!l.trim())return '';
    const ind=(l.match(/^ */)||[''])[0].length;
    return `<div class="ex-l"${ind?' style="margin-left:'+(ind*7)+'px"':''}><code>${esc(l.trim())}</code><span>${esc(w)}</span></div>`;
  }).filter(Boolean).join('');
}
function answerOf(it){
  if(it.y==='predict')return esc(it.o[it.a]);
  if(it.y==='fill')return esc(it.a[0]);
  if(it.y==='order')return '<pre class="codebox" style="margin:6px 0 0">'+esc(it.want.join('\n'))+'</pre>';
  return '<pre class="codebox" style="margin:6px 0 0">'+esc(it.sol||'')+'</pre>';
}
/* ก่อนตอบ: อธิบายเฉพาะโค้ดที่อยู่บนหน้าจอของโจทย์ ไม่แตะเฉลย
   หลังตอบแล้ว: จึงเพิ่มคำตอบที่ถูกและเหตุผลเต็ม */
function explainSrc(it,done){
  if(it.y==='order')return done?it.want.join('\n'):'';
  if(it.y==='fix')return done?(it.sol||''):(it.start||'');
  if(it.y==='code')return done?(it.sol||''):(it.start||'');
  return it.code||'';
}
function openExplain(it){
  FIRST=false;
  const a=ANS[QKEY]||{},done=a.ok!==undefined;
  const L=LEAD[SBK.k]||null,src=explainSrc(it,done);
  modal('📖 คำอธิบายโดยละเอียด',
   `<p class="ex-q">${it.q}</p>
    ${L?`<div class="ex-s"><b>หลักการของบทนี้ · ${esc(L.t)}</b><p>${L.b}</p>
      ${done&&L.code?`<pre class="codebox" style="margin:8px 0 0">${esc(L.code)}</pre>
      <pre class="out" style="margin:4px 0 0">${esc(L.out||'')}</pre>`:''}</div>`:''}
    ${src?`<div class="ex-s"><b>อ่านโค้ดทีละบรรทัด</b>
      <small class="ex-n">${done?(it.y==='fix'?'โค้ดหลังแก้แล้ว':'โค้ดของเฉลย'):'โค้ดที่โจทย์ให้มา'}</small>${codeWhy(src)}</div>`:''}
    ${it.hint?`<div class="ex-s"><b>จุดที่ต้องสังเกต</b><p>${esc(it.hint)}</p></div>`:''}
    ${done?`<div class="ex-s"><b>คำตอบที่ถูก</b><div class="ex-a">${answerOf(it)}</div></div>
      <div class="ex-s"><b>เพราะอะไร</b><p>${it.w||''}</p></div>`:''}
    <p class="ex-f">${done?'อ่านแล้วลองกด ↻ เริ่มใหม่ เพื่อทำข้อนี้ด้วยตัวเองอีกครั้ง'
      :'คำอธิบายนี้ยังไม่เฉลย · ลองตอบด้วยตัวเองก่อน ตอบแล้วกดปุ่มนี้อีกครั้งจะเห็นคำตอบและเหตุผลเต็ม'}</p>`);
}
/* keep: ช่องเก็บคำตอบของข้อที่กำลังทำ
   restoreAns: ใส่คำตอบเดิมกลับเข้าไปเมื่อนักเรียนกดย้อนกลับมาดูข้อที่เคยทำแล้ว */
function keep(){return REVMODE?{}:(ANS[QKEY]||(ANS[QKEY]={}))}
/* สร้างข้อความผลตรวจขึ้นใหม่จากคำตอบที่เก็บไว้ ใช้ข้อความชุดเดียวกับตอนตอบจริง
   จึงไม่ต้องเก็บ HTML ลงเครื่อง ประหยัดที่และไม่ทำให้ข้อมูลผู้ใช้บวม */
function whyOf(it,a){
  if(it.y==='predict')return a.idk?'ไม่เป็นไร คำตอบคือ '+it.o[it.a]+' · '+it.w:it.w;
  if(it.y==='fill')return it.w+(a.ok?'':' · คำตอบที่ถูกคือ '+it.a[0]);
  if(it.y==='order')return a.ok?'เรียงถูกทุกบรรทัด และไม่หลงใช้บรรทัดหลอก':
    'ลำดับที่ถูกคือ<br><code style="font-size:12.5px">'+it.want.join('<br>')+'</code>';
  return it.w}
function restoreAns(it){
  const a=ANS[QKEY];if(!a)return;
  const b=$('subBody');
  if(it.y==='predict'&&a.pick!==undefined){
    const op=[...b.querySelectorAll('.opt')];
    op.forEach(x=>x.disabled=true);
    if(a.pick!=='idk'&&a.pick!==it.a&&op[a.pick])op[a.pick].classList.add('wrong');
    if(op[it.a])op[it.a].classList.add('right')}
  else if(it.y==='fill'&&a.val!==undefined&&$('fillIn')){
    $('fillIn').value=a.val;$('fillIn').disabled=true;$('fillGo').disabled=true}
  else if(it.y==='order'&&a.seq&&$('pool')){
    const pool=[...$('pool').children];
    a.seq.forEach(l=>{const el=pool.find(x=>!x.disabled&&x.dataset.l===l);if(el)el.disabled=true});
    $('chosen').innerHTML=a.seq.map((l,i)=>`<div class="cl"><b>${i+1}</b><code>${esc(l)}</code></div>`).join('');
    $('ordGo').disabled=true}
  else if(a.src!==undefined&&$('subCode')){
    $('subCode').value=a.src;if($('subOut'))$('subOut').textContent=a.out||''}
  if(a.ok!==undefined){
    $('subFb').className='fb '+(a.ok?'good':'bad');
    $('subFb').innerHTML=(a.ok?'<b>ถูกต้อง</b> ':(a.idk?'<b>ตอบว่าไม่รู้</b> ':'<b>ยังไม่ถูก</b> '))+(whyOf(it,a)||'');
    $('subNext').classList.remove('hidden');
    $('subNext').textContent=(QI>=QL.length-1)&&(ST>=3)?'จบบทเรียน':'ถัดไป →'}}
/* ปุ่มคำใบ้ ใช้ได้ทุกชนิดโจทย์ กดแล้วข้อนั้นไม่นับเป็นถูกครั้งแรก แต่ไม่เสียคะแนนที่มีอยู่ */
function hintBtn(it){return (it.hint?'<button class="btn ghost sm" id="subHint">💡 คำใบ้</button>':'')+
  '<button class="btn ghost sm" id="subWhy">📖 ต้องการคำอธิบายโดยละเอียด</button>'}
function hintRow(it){return '<div class="row" style="margin-top:8px">'+hintBtn(it)+'</div>'}
function renderQ(){
  const it=QL[QI];
  /* ข้อที่เคยตอบแล้วและย้อนกลับมาดูใหม่ จะไม่นับเป็นถูกครั้งแรกอีก */
  QKEY=ST+':'+QI;FIRST=!SEEN.has(QKEY);
  $('subPrev').classList.toggle('hidden',REVMODE&&QI===0);
  $('subRetry').classList.remove('hidden');
  $('subCount').textContent=`ขั้นที่ ${ST+1} · ${STAGE[ST].n} · ข้อ ${QI+1}/${QL.length}`;
  $('subFb').className='fb';$('subFb').innerHTML='';
  $('subNext').classList.add('hidden');
  const b=$('subBody');
  const tag=`<div class="tags"><span>${CT[it.y]||''}</span><span>ระดับ ${1+(ST)}/5</span></div>`;
  if(it.y==='predict'){
    b.innerHTML=tag+`<div class="qq">${it.q}</div><pre class="codebox">${esc(it.code)}</pre>
      <div class="opts">${it.o.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}
      <button class="opt idk" data-idk="1">ฉันไม่รู้</button></div>
      <p style="font-size:12px;color:var(--mut);margin:8px 0 0">ไม่ต้องเดา ข้อที่ตอบว่าไม่รู้จะถูกนำกลับมาทบทวนให้</p>`+hintRow(it)+askBox();
    b.querySelectorAll('.opt').forEach(el=>el.onclick=()=>{
      b.querySelectorAll('.opt').forEach(x=>x.disabled=true);
      keep().pick=el.dataset.idk?'idk':+el.dataset.i;
      if(el.dataset.idk){b.querySelectorAll('.opt')[it.a].classList.add('right');
        return judge2(false,it,'ไม่เป็นไร คำตอบคือ '+it.o[it.a]+' · '+it.w,true)}
      const ok=+el.dataset.i===it.a;
      el.classList.add(ok?'right':'wrong');
      if(!ok)b.querySelectorAll('.opt')[it.a].classList.add('right');
      judge2(ok,it,it.w)})}
  else if(it.y==='fill'){
    b.innerHTML=tag+`<div class="qq">${it.q}</div><pre class="codebox">${esc(it.code)}</pre>
      <div class="row"><input class="f" id="fillIn" placeholder="พิมพ์สิ่งที่หายไป" style="flex:1">
      <button class="btn mint" id="fillGo">ตรวจ</button></div>`+hintRow(it)+askBox();
    const g2=()=>{const v=($('fillIn').value||'').trim();keep().val=v;
      const ok=it.a.some(a=>a.toLowerCase()===v.toLowerCase());
      $('fillIn').disabled=true;$('fillGo').disabled=true;
      judge2(ok,it,it.w+(ok?'':' · คำตอบที่ถูกคือ '+it.a[0]))};
    $('fillGo').onclick=g2;
    $('fillIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')g2()})}
  else if(it.y==='order'){
    const pool=it.want.concat([it.extra]).map((l,i)=>({l,i}));
    for(let i=pool.length-1;i>0;i--){const j=(i*7+3)%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
    b.innerHTML=tag+`<div class="qq">${it.q}</div>
      <p style="font-size:12.5px;color:var(--mut);margin:0 0 8px">
        แตะบรรทัดตามลำดับที่ถูกต้อง · <b>มีบรรทัดหลอก 1 บรรทัดที่ไม่ต้องใช้</b></p>
      <div class="chosen" id="chosen"><span class="ph">ยังไม่ได้เลือกบรรทัด</span></div>
      <div class="pool" id="pool">${pool.map(x=>`<button class="pl" data-l="${escAttr(x.l)}">${esc(x.l)}</button>`).join('')}</div>
      <div class="row" style="margin-top:9px"><button class="btn mint" id="ordGo">ตรวจ</button>
      <button class="btn ghost sm" id="ordClr">ล้าง</button>`+hintBtn(it)+`</div>`+askBox();
    let seq=[];
    const paint=()=>{$('chosen').innerHTML=seq.length?seq.map((l,i)=>
      `<div class="cl"><b>${i+1}</b><code>${esc(l)}</code></div>`).join(''):'<span class="ph">ยังไม่ได้เลือกบรรทัด</span>'};
    $('pool').onclick=e=>{const el=e.target.closest('.pl');if(!el||el.disabled)return;
      seq.push(el.dataset.l);el.disabled=true;paint()};
    $('ordClr').onclick=()=>{seq=[];[...$('pool').children].forEach(x=>x.disabled=false);paint()};
    $('ordGo').onclick=()=>{const ok=seq.join('\n')===it.want.join('\n');keep().seq=seq.slice();
      $('ordGo').disabled=true;
      judge2(ok,it,ok?'เรียงถูกทุกบรรทัด และไม่หลงใช้บรรทัดหลอก':
        'ลำดับที่ถูกคือ<br><code style="font-size:12.5px">'+it.want.join('<br>')+'</code>')}}
  else{
    b.innerHTML=tag+`<div class="qq">${it.q}</div>
      <textarea id="subCode" spellcheck="false">${esc(it.start||'')}</textarea>
      <div class="row" style="margin-top:8px">
        <button class="btn mint" id="subRun">▶ รัน</button>
        <button class="btn ghost sm" id="subHint">💡 คำใบ้</button>
        <button class="btn ghost sm" id="subSol">ดูเฉลย</button>
        <button class="btn ghost sm" id="subWhy">📖 ต้องการคำอธิบายโดยละเอียด</button></div>
      <pre class="out" id="subOut">ยังไม่ได้รัน</pre>`+askBox();
    $('subCode').addEventListener('keydown',e=>{e.stopPropagation();
      if((e.ctrlKey||e.metaKey)&&e.key==='Enter')$('subRun').click()});
    $('subHint').onclick=()=>{FIRST=false;$('subFb').className='fb hint';$('subFb').textContent='💡 '+it.hint};
    $('subSol').onclick=()=>{FIRST=false;$('subCode').value=it.sol;
      $('subFb').className='fb hint';$('subFb').textContent='เฉลยวางให้แล้ว อ่านให้เข้าใจก่อนแล้วกดรัน'};
    $('subRun').onclick=()=>{
      const src=$('subCode').value;let pass=0,log=[];
      for(const c of it.cases){const r=runPy(src,c.v,c.i);
        if(r.err){log.push('⚠ '+r.err);continue}
        const got=r.out.join('\n').trimEnd();
        if(got===c.o.join('\n'))pass++;
        else log.push(`อินพุต [${(c.i||[]).join(', ')}] ได้ [${r.out.join(', ')}] ต้องการ [${c.o.join(', ')}]`)}
      const ok=pass===it.cases.length;
      $('subOut').textContent=ok?'✓ ผ่านทุกชุดทดสอบ':log.join('\n');
      const a=keep();a.src=src;a.out=String($('subOut').textContent||'').slice(0,400);save();
      if(ok)judge2(true,it,it.w);
      else{$('subFb').className='fb bad';$('subFb').textContent='ยังไม่ผ่าน ดูผลลัพธ์ที่ต่างกันแล้วแก้อีกที';FIRST=false}}}
  restoreAns(it);
  const hb=$('subHint');
  if(hb)hb.onclick=()=>{FIRST=false;$('subFb').className='fb hint';$('subFb').textContent='💡 '+it.hint};
  const wb=$('subWhy');
  if(wb)wb.onclick=()=>openExplain(it);
  bindAsk()}
function judge2(ok,it,why,idk){
  const s=LS();
  /* ถ้ากดย้อนกลับมาตอบข้อเดิมซ้ำ ให้ดูเฉลยได้ แต่ไม่นับคะแนนและไม่นับจำนวนข้อซ้ำ
     เพื่อให้ปุ่มย้อนกลับใช้ทบทวนได้โดยไม่กระทบเปอร์เซ็นต์ */
  const again=REVMODE||SEEN.has(QKEY);SEEN.add(QKEY);
  if(!again){
    SESSN++;
    if(ok&&FIRST){SESSOK++;s.items++;s.daily.items=(s.daily.items||0)+1;
      s.combo++;if(s.combo>s.maxcombo)s.maxcombo=s.combo;
      s.ct[CT[it.y]]=(s.ct[CT[it.y]]||0)+1;addXP(10)}
    else{s.combo=0;REV.push(it)}
    save();checkBadges();touchSub()}
  else if(!ok)REV.push(it);
  $('subFb').className='fb '+(ok?'good':'bad');
  $('subFb').innerHTML=(ok?'<b>ถูกต้อง</b> ':(idk?'<b>ตอบว่าไม่รู้</b> ':'<b>ยังไม่ถูก</b> '))+(why||'')+
    (ok&&s.combo>1?` <span class="combo">🔥 คอมโบ ${s.combo}</span>`:'');
  $('subNext').classList.remove('hidden');
  const last=(QI>=QL.length-1)&&(ST>=3);
  $('subNext').textContent=last?'จบบทเรียน':'ถัดไป →';
  const a=keep();a.ok=!!ok;a.idk=!!idk;
  if(!ok)FIRST=false}
$('subNext').onclick=()=>{
  if(ST===0){ST=1;return renderStage()}
  if(QI<QL.length-1){QI++;return renderQ()}
  if(ST<3){ST++;return renderStage()}
  if(REV.length){const r=REV.slice();REV=[];QL=r;QI=0;ST=3;REVMODE=true;
    toast('🔁 ทบทวนข้อที่ยังไม่ผ่าน '+r.length+' ข้อ');return renderQ()}
  finishSub()};
$('subPrev').onclick=()=>prevStep();
/* เริ่มข้อนี้ใหม่: ล้างคำตอบและคำใบ้ที่กดไว้ กลับไปเป็นโจทย์เปล่า
   ข้อที่เคยตอบแล้วยังไม่นับคะแนนซ้ำ จึงกดทำใหม่ได้โดยไม่กระทบเปอร์เซ็นต์ */
$('subRetry').onclick=()=>{if(ST>0){delete ANS[QKEY];save();renderQ()}};
/* เก็บความคืบหน้าของบทที่กำลังทำทุกครั้งที่ตอบข้อใหม่
   คิดจากจำนวนข้อที่ถูกตั้งแต่ครั้งแรก เทียบกับจำนวนข้อทั้งหมดของบทนั้น
   จึงเพิ่มขึ้นได้อย่างเดียว ออกกลางคันแล้วกลับมาก็ไม่เสียของเดิม */
function touchSub(){
  if(!SBK)return;
  const tot=subTotal(SBK),prev=G.learn[SBK.k]||{};
  const ok=Math.max(prev.ok||0,SESSOK),pct=Math.max(prev.pct||0,Math.min(100,Math.round(SESSOK/tot*100)));
  G.sess[SBK.k]={ok:SESSOK,n:SESSN};
  if(ok===(prev.ok||0)&&pct===(prev.pct||0)&&prev.tot===tot){save();return}
  G.learn[SBK.k]={ok,tot,pct};save()}
function finishSub(){
  const s=LS(),tot=subTotal(SBK),pct=Math.min(100,Math.round(SESSOK/tot*100));
  const old=G.learn[SBK.k]||{},prev=old.pct||0;
  const was=prev>=80;
  /* ความคืบหน้าเดิมของนักเรียนต้องไม่ลดลง ทำใหม่ได้คะแนนน้อยกว่าเดิมก็เก็บของเดิมไว้ */
  G.learn[SBK.k]={ok:Math.max(old.ok||0,SESSOK),tot:subTotal(SBK),pct:Math.max(prev,pct)};
  const pass=pct>=80;
  if(pass&&!was){s.subs++;s.daily.subs=(s.daily.subs||0)+1;addXP(30);
    if(prev>0)s.retry++}
  save();checkBadges();
  modal(pass?'ผ่านบทเรียนแล้ว':'ยังไม่ผ่าน ลองอีกครั้ง',
   `<div style="text-align:center">
    <div style="font-size:34px">${pass?'🏅':'🔁'}</div>
    <h3 style="margin:4px 0;font-weight:600">${SBK.k} ${SBK.t}</h3>
    <div style="font-size:28px;color:${pass?'var(--mint)':'var(--mut)'};font-weight:600">${pct}%</div>
    <p style="font-size:13px;color:var(--mut);margin:7px 0 0">
      ตอบถูกตั้งแต่ครั้งแรก ${SESSOK} จาก ${tot} ข้อ · +${pass&&!was?40:10} XP<br>
      ${pass?'กู้ความรู้ชิ้นนี้คืนมาได้แล้ว บทถัดไปเปิดแล้ว':'ต้องได้ 80% ขึ้นไปจึงจะผ่าน ลองใหม่ได้ไม่จำกัด'}</p>
    <div class="row" style="justify-content:center;margin-top:12px">
      ${pass?'':'<button class="btn mint sm" onclick="closeModal();restartSub(\''+SBK.k+'\')">ทำใหม่</button>'}
      <button class="btn ${pass?'mint':'ghost'} sm" onclick="closeModal();go('learn')">กลับแผนที่</button>
    </div></div>`)}
window.openSub=openSub;


/* ---------- แถบหัว: ความคืบหน้า เหรียญตรา และเป้าหมายถัดไป ---------- */
function nextGoal() {
  const s = LS();
  const b = BADGE.find(x => s.badges.indexOf(x.id) < 0 && !x.chk(statOf()));
  if (b) return { t: 'เหรียญตราถัดไป · ' + b.n, d: b.d };
  const nx = SUBS.find(x => !subDone(x.k));
  return nx ? { t: 'บทถัดไป · ' + nx.k + ' ' + nx.t, d: 'ทำให้ถูกตั้งแต่ครั้งแรก 80% เพื่อผ่าน' }
            : { t: 'ผ่านครบทุกบทแล้ว', d: 'กลับมาทบทวนบทไหนก็ได้ ไม่เสียคะแนน' };
}
function statOf() { const s = LS(); return { items: s.items, subs: s.subs, maxcombo: s.maxcombo, retry: s.retry, streak: streak() }; }
function nextSub() { return SUBS.find(x => !subDone(x.k) && unlockedSub(x.k)) || SUBS[0]; }

function drawHead() {
  const s = LS(), L = lvl(), done = SUBS.filter(x => subDone(x.k)).length;
  const h = $('pHead'); if (!h) return;
  const inLv = s.xp % 100, g = nextGoal(), nx = nextSub();
  h.innerHTML = `
    <div class="ph-top">
      <div class="ph-lv"><span class="ph-badge">Lv ${L}</span>
        <div class="ph-xpw"><div class="ph-xpb"><i style="width:${inLv}%"></i></div>
          <small>${s.xp} XP · อีก ${100 - inLv} XP ขึ้นระดับ ${L + 1}</small></div></div>
      <div class="ph-stats">
        <div><b>${done}/${SUBS.length}</b><span>บทที่ผ่าน</span></div>
        <div><b>${s.items}</b><span>โจทย์ที่ถูก</span></div>
        <div><b>🔥 ${streak()}</b><span>วันต่อเนื่อง</span></div>
        <div><b>${s.maxcombo}</b><span>คอมโบสูงสุด</span></div>
      </div>
    </div>
    <div class="ph-go">
      <div><small>ทำต่อจากตรงนี้</small><b>${nx.k} ${nx.t}</b></div>
      <button class="btn gold" id="pGo">▶ เริ่มเลย</button>
    </div>
    <div class="ph-next">🎯 ${g.t}<span>${g.d}</span></div>
    <div class="ph-daily">${dailyList().map(d => `<span class="${d.a >= d.b ? 'ok' : ''}">
      ${d.a >= d.b ? '✓' : '○'} ${d.t} <i>${d.a}/${d.b}</i></span>`).join('')}</div>
    <details class="ph-bd"><summary>🎖 เหรียญตรา ${s.badges.length}/${BADGE.length}</summary>
      <div class="bdgrid">${BADGE.map(b => { const got = s.badges.indexOf(b.id) >= 0;
        return `<div class="bdg ${got ? 'got' : ''}"><span>${got ? '🎖' : '🔒'}</span>
          <b>${got ? b.n : '· · ·'}</b><small>${b.d}</small></div>`; }).join('')}</div></details>`;
  const gb = $('pGo'); if (gb) gb.onclick = () => openSub(nextSub().k);
}

/* ---------- เริ่มทำงาน ---------- */
function boot() {
  loadState(); LS(); touchDay();
  const bk = $('subBack'); if (bk) bk.onclick = () => go('path');
  const pw = $('pwBtn'); if (pw) pw.onclick = openWhat;
  go('path');
  const rs = $('pReset');
  if (rs) rs.onclick = () => {
    if (!confirm('ล้างความคืบหน้าของเส้นทางการเรียนรู้ทั้งหมด?')) return;
    G.learn = {}; G.ls = null; G.ans = {}; G.sess = {}; LS(); save(); go('path');
  };
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot); else boot();
if (window.T2 && T2.on) T2.on(() => {
  /* กำลังทำบทอยู่ ห้ามโหลดทับ ไม่อย่างนั้นข้อที่เพิ่งตอบจะถูกข้อมูลเก่าจากคลาวด์เขียนทับ */
  if ($('v-sub') && !$('v-sub').classList.contains('hidden')) return;
  loadState(); drawLearn(); drawHead();
});
})();
