/* ตรวจกฎ "ความคืบหน้าของนักเรียนต้องไม่หายและต้องไม่ลดลง"
   รัน: node tools/progress.js  (tools/check.js เรียกให้อัตโนมัติ)
   ทดสอบฟังก์ชันรวมความคืบหน้าจริงจาก js/path.js ไม่ใช่สำเนาที่เขียนใหม่ */
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../js/path.js', 'utf8');
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const code = cut('function bestLearn(', 'function loadState()');
const F = {};
new Function('G', 'exports', code + '\nexports.bestLearn=bestLearn;exports.bestSess=bestSess;exports.bestAns=bestAns;')({}, F);

let bad = 0;
const t = (name, got, want) => {
  const a = JSON.stringify(got), b = JSON.stringify(want);
  if (a === b) return console.log('✓ ' + name);
  bad++; console.log('✗ ' + name + '\n   ได้ ' + a + '\n   ควรได้ ' + b);
};

/* เครื่องมีของใหม่กว่าคลาวด์ ต้องไม่ถูกคลาวด์เขียนทับ */
t('เครื่องใหม่กว่าคลาวด์ เก็บของเครื่อง',
  F.bestLearn({ '1.1': { ok: 4, tot: 4, pct: 100 } }, { '1.1': { ok: 1, tot: 4, pct: 25 } }),
  { '1.1': { ok: 4, tot: 4, pct: 100 } });

/* คลาวด์มีของที่เครื่องนี้ยังไม่มี เช่น เล่นมาจากอีกเครื่อง */
t('คลาวด์มีบทที่เครื่องนี้ไม่มี ต้องได้ทั้งสองบท',
  F.bestLearn({ '1.1': { ok: 4, tot: 4, pct: 100 } }, { '2.1': { ok: 3, tot: 4, pct: 75 } }),
  { '1.1': { ok: 4, tot: 4, pct: 100 }, '2.1': { ok: 3, tot: 4, pct: 75 } });

/* ทำใหม่ได้คะแนนน้อยกว่าเดิม ต้องเก็บค่าที่ดีที่สุด */
t('ทำใหม่ได้น้อยกว่าเดิม เก็บค่าที่ดีที่สุด',
  F.bestLearn({ '3.1': { ok: 5, tot: 5, pct: 100 } }, { '3.1': { ok: 2, tot: 5, pct: 40 } }),
  { '3.1': { ok: 5, tot: 5, pct: 100 } });

/* ไม่มีข้อมูลสักฝั่ง ต้องไม่พัง */
t('ฝั่งเดียวว่าง', F.bestLearn(null, { '1.1': { ok: 2, tot: 4, pct: 50 } }), { '1.1': { ok: 2, tot: 4, pct: 50 } });
t('ว่างทั้งคู่', F.bestLearn(null, null), {});

/* ยอดสะสมของบท ต้องไม่ลดลงเช่นกัน */
t('ยอดสะสมเอาค่าสูงสุด',
  F.bestSess({ '1.1': { ok: 3, n: 4 } }, { '1.1': { ok: 1, n: 2 } }),
  { '1.1': { ok: 3, n: 4 } });

/* คำตอบรายข้อ เลือกฝั่งที่ตอบไว้มากกว่า */
t('คำตอบรายข้อ เลือกฝั่งที่ตอบมากกว่า',
  F.bestAns({ '1.1': { '1:0': { ok: true }, '1:1': { ok: false } } }, { '1.1': { '1:0': { ok: true } } }),
  { '1.1': { '1:0': { ok: true }, '1:1': { ok: false } } });

/* ค่าที่เพี้ยนจากข้อมูลเก่า ต้องไม่ทำให้ตัวเลขกลายเป็น NaN */
t('ค่าเสียหายต้องไม่กลายเป็น NaN',
  F.bestLearn({ '1.1': { ok: 'x', pct: undefined } }, { '1.1': { ok: 2, tot: 4, pct: 50 } }),
  { '1.1': { ok: 2, tot: 4, pct: 50 } });

console.log(bad ? '\n✗ กฎความคืบหน้าไม่ผ่าน ' + bad + ' ข้อ' : '\n✓ กฎความคืบหน้าผ่านทั้งหมด');
process.exit(bad ? 1 : 0);
