/* ทดสอบด่านฝึกพื้นฐานแบบ "เล่นจริง" ในมุมมองนักเรียน
   เปิด path.html ใน DOM จำลอง แล้วกดเล่นทุกบท ทุกชนิดโจทย์ เหมือนนักเรียนนั่งทำ
   จับสิ่งที่ตัวตรวจแบบอ่านโค้ดจับไม่ได้ เช่น ฟังก์ชันหาย ปุ่มกดแล้วเงียบ

   รัน: node tools/runtime.js   (tools/check.js เรียกให้อัตโนมัติ ถ้าไม่มี jsdom จะข้ามไป)
*/
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch (e) { console.log('ข้าม: ไม่มี jsdom ในเครื่องนี้ (npm install jsdom)'); process.exit(0); }

let bad = 0;
const fail = (m, d) => { bad++; console.log('✗ ' + m + (d ? '\n   ' + d : '')); };
const ok = m => console.log('✓ ' + m);

/* ---------- เตรียมหน้าเว็บจำลอง ---------- */
const html = fs.readFileSync(path.join(ROOT, 'path.html'), 'utf8')
  .replace(/<script[^>]*src="[^"]*"[^>]*><\/script>/g, '')   /* ตัดสคริปต์อื่นออกให้เหลือแต่ที่เราใส่เอง */
  .replace(/<link[^>]*>/g, '');

const errors = [];
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://x.test/path.html' });
const win = dom.window;
win.addEventListener('error', e => errors.push(String(e.error || e.message)));

/* ตัวแทนของระบบหลัก พอให้ path.js ทำงานได้ โดยไม่ต้องต่อ Firebase */
win.eval(`
  window.T2 = {
    ready: true, user: { uid: 'test-student', email: 'student@test' }, guest: false,
    state: { room: 'ม.4/1', no: 1 }, isTeacher: () => false, isTeacherReal: () => false,
    on: () => {}, save: () => {}, pushCloud: () => {}, addXP: () => {}, toast: () => {},
    icons: () => {}, esc: s => String(s)
  };
  window.LESSONS = []; window.ACT = x => x;
`);
win.eval(fs.readFileSync(path.join(ROOT, 'js/path.js'), 'utf8'));

const doc = win.document, $ = id => doc.getElementById(id);
const click = el => { if (!el) return false; el.dispatchEvent(new win.MouseEvent('click', { bubbles: true })); return true; };

if (!win.PATH_CUR) { fail('โหลด path.js ไม่สำเร็จ', errors.join('\n')); process.exit(1); }

/* ---------- เล่นทุกบท ---------- */
const CUR = win.PATH_CUR;
const subs = CUR.flatMap(u => u.s.map(s => s.k));
const seen = { predict: 0, fill: 0, order: 0, fix: 0, code: 0 };
const dead = [];      /* กดแล้วไม่มีอะไรเกิดขึ้น */
const noHint = [];    /* กดคำใบ้แล้วเงียบ */

for (const k of subs) {
  const row = doc.querySelector('.subrow[data-s="' + k + '"]');
  if (!row) { fail('ไม่พบปุ่มเข้าบท ' + k); continue; }
  click(row);
  click($('subNext'));                       /* ผ่านหน้าเนื้อหา */

  for (let step = 0; step < 40; step++) {
    const body = $('subBody');
    if (!body) break;
    const fb = $('subFb');
    fb.className = 'fb'; fb.innerHTML = '';

    /* คำใบ้ต้องขึ้นข้อความทุกครั้งที่มีปุ่ม */
    const hb = $('subHint');
    if (hb) {
      click(hb);
      if (!fb.textContent.trim()) noHint.push(k + ' ขั้น' + step);
      fb.className = 'fb'; fb.innerHTML = '';
    }

    let acted = false;
    if (body.querySelector('.opt')) {
      seen.predict++;
      click(body.querySelectorAll('.opt')[0]); acted = true;
    } else if ($('fillIn')) {
      seen.fill++;
      $('fillIn').value = 'x'; click($('fillGo')); acted = true;
    } else if (body.querySelector('.pl')) {
      seen.order++;
      body.querySelectorAll('.pl').forEach(b => click(b));
      click($('ordGo')); acted = true;
    } else if ($('subCode')) {
      seen[body.textContent.includes('ซ่อม') ? 'fix' : 'code']++;
      $('subCode').value = 'print(1)'; click($('subRun')); acted = true;
    }

    if (acted && !fb.textContent.trim() && !($('subOut') || {}).textContent)
      dead.push(k + ' ขั้น' + step + ' กดแล้วไม่มีผลตรวจ');

    const nx = $('subNext');
    if (!nx || nx.className.includes('hidden')) break;
    if (nx.textContent.includes('จบบทเรียน')) { click(nx); break; }
    click(nx);
  }
}

/* ---------- สรุป ---------- */
const hard = errors.filter(e => !/firebase|network|fetch/i.test(e));
hard.length ? fail('มีข้อผิดพลาดขณะเล่น ' + hard.length + ' ครั้ง', [...new Set(hard)].slice(0, 5).join('\n   '))
  : ok('เล่นครบ ' + subs.length + ' บท โดยไม่มีข้อผิดพลาด');

dead.length ? fail('กดตอบแล้วไม่มีอะไรเกิดขึ้น ' + dead.length + ' จุด', dead.slice(0, 6).join('\n   '))
  : ok('ทุกข้อตอบแล้วมีผลตรวจขึ้นจริง');

noHint.length ? fail('กดคำใบ้แล้วไม่มีอะไรขึ้น ' + noHint.length + ' จุด', noHint.slice(0, 6).join('\n   '))
  : ok('ปุ่มคำใบ้ขึ้นข้อความทุกจุด');

const missing = Object.entries(seen).filter(([, n]) => !n).map(([t]) => t);
missing.length ? fail('ไม่ได้ทดสอบชนิดโจทย์', missing.join(', '))
  : ok('ทดสอบครบทุกชนิดโจทย์ ' + Object.entries(seen).map(([t, n]) => t + ' ' + n).join(' · '));

/* ปุ่มดูเฉลยต้องไม่มีในมุมมองนักเรียน */
$('subSol') ? fail('นักเรียนเห็นปุ่มดูเฉลย') : ok('มุมมองนักเรียนไม่เห็นปุ่มดูเฉลย');

console.log(bad ? '\n✗ การเล่นจริงไม่ผ่าน ' + bad + ' ข้อ' : '\n✓ เล่นจริงผ่านทั้งหมด');
process.exit(bad ? 1 : 0);
