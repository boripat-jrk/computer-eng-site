/* ตัวตรวจก่อน push — จับบั๊กประเภทที่เคยหลุดไปแล้ว
   รัน: node tools/check.js
   ออกสถานะ 1 ถ้าเจอปัญหา เพื่อให้เอาไปผูกกับ pre-push hook ได้ */
const fs = require('fs');
const path = require('path');
let bad = 0;
const fail = (what, detail) => { bad++; console.log('✗ ' + what + '\n   ' + detail); };
const ok = what => console.log('✓ ' + what);

/* ---------- 1. ตัวหนีอักขระต้องปลอดภัยพอจะใส่ใน attribute ----------
   ต้นเหตุบั๊กจริงที่หลุดไปถึงนักเรียน: path.js มี esc() ที่หนีแค่ < และ &
   พอเอาไปใส่ data-l="..." บรรทัด print("เริ่ม") จึงขาดเหลือ print(
   ตรวจด้วยการ "เรียกใช้จริง" แล้วดูผล แม่นกว่าอ่านซอร์ส */
{
  const weak = [];
  for (const f of fs.readdirSync('js').filter(x => x.endsWith('.js'))) {
    const src = fs.readFileSync(path.join('js', f), 'utf8');
    const hasAttrSafe = /function escAttr|const escAttr/.test(src);
    const m = src.match(/(?:function esc\s*\([\s\S]{0,200}?\n\}|const esc\s*=\s*[^\n]+)/);
    if (!m) continue;
    let fn = null;
    try { fn = eval('(' + m[0].replace(/^function esc/, 'function') + ')'); } catch (e) {
      try { fn = eval('(' + m[0].replace(/^const esc\s*=\s*/, '') + ')'); } catch (e2) {}
    }
    if (typeof fn !== 'function') continue;
    let out; try { out = String(fn('a"b')); } catch (e) { continue; }
    if (out.includes('"') && !hasAttrSafe) weak.push(f + '  esc(\'a"b\') → ' + out);
  }
  weak.length
    ? fail('ตัวหนีอักขระไม่หนีเครื่องหมายคำพูด และไฟล์นั้นไม่มี escAttr ให้ใช้แทน', weak.join('\n   '))
    : ok('ทุกไฟล์มีตัวหนีอักขระที่ปลอดภัยสำหรับ attribute');
}

/* ---------- 2. บรรทัดโค้ดในโจทย์เรียงบรรทัด ต้องผ่าน attribute ได้ครบ ---------- */
{
  const src = fs.readFileSync('js/path.js', 'utf8');
  const escAttr = s2 => String(s2).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const a2 = src.indexOf('const PARSONS=');
  const seg = src.slice(a2, src.indexOf('\n};', a2));
  const lines = [...seg.matchAll(/'([^']*\([^']*)'/g)].map(m2 => m2[1]);
  const broken = lines.filter(l => {
    const html = '<b data-l="' + escAttr(l) + '">x</b>';
    const got = /data-l="([^"]*)"/.exec(html)[1]
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&amp;/g, '&');
    return got !== l;
  });
  broken.length
    ? fail('บรรทัดโค้ดผ่าน attribute แล้วไม่ครบ', broken.join('\n   '))
    : ok('บรรทัดโค้ดในโจทย์เรียงบรรทัด ' + lines.length + ' บรรทัด ผ่าน attribute ได้ครบ');
}

/* ---------- 3. ทุกชนิดโจทย์ที่เครื่องยนต์รองรับ ต้องมีข้อใช้จริงอย่างน้อยหนึ่งข้อ ----------
   เคยพลาดมาแล้ว: รายงานว่าชนิด order ไม่มีใครใช้ ทั้งที่มีอยู่หนึ่งข้อใน ORD
   เลยไม่เคยทดสอบ และปล่อยบั๊กหลุดไปถึงนักเรียน */
{
  const src = fs.readFileSync('js/path.js', 'utf8');
  const handled = [...new Set([...src.matchAll(/y\s*===\s*'([a-z]+)'/g)].map(m => m[1]))];
  const used = new Set([...src.matchAll(/y:\s*'([a-z]+)'/g)].map(m => m[1]));
  if (/const ORD\s*=/.test(src)) used.add('order');
  const unused = handled.filter(t => !used.has(t));
  unused.length
    ? console.log('! ชนิดโจทย์ที่เครื่องยนต์รองรับแต่ยังไม่มีข้อใช้: ' + unused.join(', ')
        + '\n   ไม่ใช่ข้อผิดพลาด แต่แปลว่าโค้ดส่วนนั้นไม่เคยถูกทดสอบจากการใช้งานจริง')
    : ok('ทุกชนิดโจทย์ที่เครื่องยนต์รองรับ มีข้อใช้จริง');
}

/* ---------- 4. เฉลยทุกข้อที่รันได้ ต้องให้ผลตรง และข้อซ่อมบั๊กต้องไม่ผ่านก่อนแก้ ---------- */
{
  const src = fs.readFileSync('js/path.js', 'utf8');
  const ia = src.indexOf('function PyErr'), ib = src.indexOf('/* ===================== หลักสูตร');
  const ca = src.indexOf('const CUR=['), cb = src.indexOf('const UM=');
  const tmp = require('os').tmpdir();
  fs.writeFileSync(path.join(tmp, '_ni.js'), src.slice(ia, ib) + '\nmodule.exports={runPy};');
  fs.writeFileSync(path.join(tmp, '_cur.js'), src.slice(ca, cb) + '\nmodule.exports={CUR};');
  const { runPy } = require(path.join(tmp, '_ni.js'));
  const { CUR } = require(path.join(tmp, '_cur.js'));
  let n = 0, solBad = [], fixBad = [];
  CUR.forEach(u => u.s.forEach(sb => sb.it.forEach(it => {
    if (it.y !== 'code' && it.y !== 'fix') return;
    n++;
    (it.cases || []).forEach((c, ci) => {
      const r = runPy(it.sol, c.v || {}, c.i || []);
      if (r.err || r.out.join('\n') !== (c.o || []).join('\n'))
        solBad.push(sb.k + ' case' + ci + ' ' + (r.err || JSON.stringify(r.out)));
    });
    if (it.y === 'fix') {
      const c0 = it.cases[0], r = runPy(it.start, c0.v || {}, c0.i || []);
      if (!r.err && r.out.join('\n') === (c0.o || []).join('\n')) fixBad.push(sb.k);
    }
  })));
  solBad.length ? fail('เฉลยให้ผลไม่ตรง', solBad.join('\n   ')) : ok('เฉลย ' + n + ' ข้อ ให้ผลตรงทุกข้อ');
  fixBad.length ? fail('ข้อซ่อมบั๊กผ่านตั้งแต่ยังไม่แก้', fixBad.join(', ')) : ok('ข้อซ่อมบั๊กไม่ผ่านก่อนแก้ ทุกข้อ');
}

/* ---------- 5. ไวยากรณ์ของทุกไฟล์ js ---------- */
{
  const { execSync } = require('child_process');
  let err = [];
  for (const f of fs.readdirSync('js').filter(x => x.endsWith('.js')))
    try { execSync('node --check js/' + f, { stdio: 'pipe' }); } catch (e) { err.push(f); }
  for (const f of fs.readdirSync('js/lessons').filter(x => x.endsWith('.js')))
    try { execSync('node --check js/lessons/' + f, { stdio: 'pipe' }); } catch (e) { err.push('lessons/' + f); }
  err.length ? fail('ไวยากรณ์ผิด', err.join(', ')) : ok('ไวยากรณ์ผ่านทุกไฟล์');
}

/* ---------- 6. ไม่มีลิงก์ไปหน้าที่ไม่มีอยู่ ---------- */
{
  const pages = fs.readdirSync('.').filter(x => x.endsWith('.html'));
  let dead = new Set();
  pages.forEach(p => {
    const src = fs.readFileSync(p, 'utf8');
    [...src.matchAll(/href="([a-z0-9_-]+\.html)/g)].forEach(m => {
      if (!fs.existsSync(m[1])) dead.add(p + ' → ' + m[1]);
    });
  });
  dead.size ? fail('ลิงก์ไปหน้าที่ไม่มีอยู่', [...dead].join('\n   ')) : ok('ไม่มีลิงก์ตาย');
}

/* ---------- 6.3 ปุ่มดูเฉลย ต้องมีเฉพาะบัญชีครู ---------- */
{
  const js = fs.readFileSync('js/path.js', 'utf8');
  /^.*id="subSol".*$/m.test(js) && /canSol\(\)\?/.test(js.match(/^.*id="subSol".*$/m)[0])
    ? ok('ปุ่มดูเฉลยแสดงเฉพาะบัญชีครู')
    : fail('ปุ่มดูเฉลยไม่ได้จำกัดเฉพาะครู', 'นักเรียนจะเห็นเฉลยของข้อเขียนโค้ดและซ่อมโค้ด');
}

/* ---------- 6.4 ชื่อคลาสของกล่องผลตรวจ ต้องไม่ชนกับคลาสอื่น ----------
   เคยพลาดมาแล้ว: ใช้คลาส hint ซึ่งชนกับป้ายลอย .pyui .hint
   กล่องคำใบ้จึงถูกซ่อน กดปุ่มคำใบ้แล้วเหมือนไม่มีอะไรเกิดขึ้น */
{
  const js = fs.readFileSync('js/path.js', 'utf8'), css = fs.readFileSync('css/path.css', 'utf8');
  const used = [...new Set([...js.matchAll(/subFb'\)\.className\s*=\s*'fb ([a-z-]+)'/g)].map(m => m[1]))];
  const clash = used.filter(c => new RegExp('\\.pyui \\.' + c + '\\s*\\{').test(css));
  const noStyle = used.filter(c => !css.includes('.fb.' + c + '{'));
  clash.length ? fail('คลาสกล่องผลตรวจชนกับคลาสอื่น', clash.join(', '))
    : noStyle.length ? fail('คลาสกล่องผลตรวจไม่มีสไตล์', noStyle.join(', '))
    : ok('กล่องผลตรวจใช้คลาสที่ไม่ชนและมีสไตล์ครบ (' + used.join(', ') + ')');
}

/* ---------- 6.5 คำอธิบายโดยละเอียด ต้องไม่เฉลย ----------
   ตรวจว่าฟังก์ชันที่สร้างหน้าต่างคำอธิบาย ไม่ได้หยิบคำตอบหรือโค้ดเฉลยมาแสดง */
{
  const js = fs.readFileSync('js/path.js', 'utf8');
  const a = js.indexOf('function explainSrc('), b = js.indexOf('/* keep:', a);
  const body = js.slice(a, b);
  const leak = [['it.sol', 'โค้ดเฉลย'], ['it.want', 'ลำดับที่ถูก'], ['it.o[it.a]', 'ตัวเลือกที่ถูก'], ['it.w', 'คำอธิบายหลังเฉลย'], ['answerOf', 'คำตอบที่ถูก']]
    .filter(([t]) => body.includes(t));
  leak.length
    ? fail('คำอธิบายโดยละเอียดเฉลยคำตอบ', leak.map(x => x[1] + ' (' + x[0] + ')').join(', '))
    : ok('คำอธิบายโดยละเอียดไม่เฉลยคำตอบ');
}

/* ---------- 7. ชื่อหน้าจอที่สลับไปมา ต้องมีอยู่จริงใน path.html ----------
   เคยพลาดมาแล้ว: ปุ่ม "กลับแผนที่" เรียก go('learn') ซึ่งไม่มีหน้านั้น
   ผลคือซ่อนทั้งสองหน้า นักเรียนจบบทแล้วกลับมาเจอหน้าว่าง */
{
  const js = fs.readFileSync('js/path.js', 'utf8'), html = fs.readFileSync('path.html', 'utf8');
  const views = [...new Set([...js.matchAll(/\bgo\('([a-z-]+)'\)/g)].map(m => m[1]))];
  const missing = views.filter(v => !html.includes('id="v-' + v + '"'));
  missing.length
    ? fail('สลับไปหน้าที่ไม่มีอยู่', missing.map(v => "go('" + v + "')").join(', '))
    : ok('ชื่อหน้าจอที่สลับไปมามีอยู่จริงทุกชื่อ (' + views.join(', ') + ')');
}

/* ---------- 7. กฎความคืบหน้าของนักเรียน ---------- */
{
  const { execSync } = require('child_process');
  try { execSync('node ' + path.join(__dirname, 'progress.js'), { stdio: 'pipe' }); ok('ความคืบหน้าของนักเรียนไม่หายและไม่ลดลง'); }
  catch (e) { fail('กฎความคืบหน้าไม่ผ่าน', String(e.stdout || '').trim()); }
}

console.log('\n' + (bad ? '✗ เจอปัญหา ' + bad + ' จุด' : '✓ ผ่านทั้งหมด'));
process.exit(bad ? 1 : 0);
