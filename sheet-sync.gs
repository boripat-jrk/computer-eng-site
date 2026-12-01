/**
 * ตัวรับเช็คชื่อจากเว็บ Pythonia เข้าสู่ชีทเช็คชื่อโดยตรง
 * ===========================================================
 * ติดตั้งครั้งเดียว แล้วเว็บจะส่งผลเช็คชื่อมาลงชีทให้ทุกครั้งที่กดบันทึก
 *
 * เรื่องความปลอดภัย
 * ไม่ใช้รหัสลับ เพราะไฟล์ฝั่งเว็บเปิดอ่านได้ทุกคน รหัสที่ฝังไว้จึงไม่เป็นความลับจริง
 * แทนที่ด้วยการให้เว็บส่ง Firebase ID token ของบัญชี Google ที่ล็อกอินอยู่มาด้วย
 * สคริปต์นี้เอา token ไปถาม Firebase ว่าเป็นของจริงและเป็นของใคร
 * แล้วเขียนลงชีทเฉพาะเมื่ออีเมลอยู่ในรายชื่อ TEACHERS ด้านล่าง
 * ใครที่ไม่ได้ล็อกอินด้วยบัญชีครู ต่อให้รู้ URL นี้ก็เขียนอะไรไม่ได้
 *
 * วิธีติดตั้ง
 * 1. เปิดชีท "เช็คชื่อนักเรียน ภาคเรียนที่ 2-2569"
 * 2. เมนู ส่วนขยาย (Extensions) → Apps Script
 * 3. ลบโค้ดเดิมในไฟล์ Code.gs ทิ้ง แล้ววางโค้ดทั้งหมดนี้ลงไป
 * 4. ตรวจ TEACHERS และ FB_KEY ด้านล่างให้ตรงกับโปรเจกต์ Firebase ของเว็บ
 * 5. กด Deploy → New deployment → เลือก Web app
 *      Execute as:        Me
 *      Who has access:    Anyone
 *    แล้วกด Deploy และอนุญาตสิทธิ์ (ครั้งแรกจะขอสิทธิ์เรียกเว็บภายนอกด้วย)
 * 6. คัดลอก Web app URL ที่ได้ มาวางใน js/config.js ที่ window.SHEET_HOOK
 *
 * หมายเหตุ: ทุกครั้งที่แก้ไฟล์นี้ ต้อง Deploy ใหม่เป็น New version
 */

/* อีเมลที่มีสิทธิ์เขียนลงชีท ต้องตรงกับ TEACHER_EMAILS ใน js/config.js */
const TEACHERS = ['kruboripat.jrk@gmail.com', 'boripat@kw.ac.th'];

/* Web API key ของโปรเจกต์ Firebase computer-eng-kw
   ค่านี้เปิดเผยได้ตามปกติของ Firebase ลำพังตัวมันเองใช้เขียนอะไรไม่ได้ */
const FB_KEY = 'AIzaSyDcYyj8BXLKLjKJOAlgzmmJ7HEkoK3uKHU';

/**
 * ถาม Firebase ว่า ID token นี้ของจริงไหม และเป็นของใคร
 * คืนอีเมลถ้าเป็นครู คืน null ถ้าไม่ใช่
 */
/* รันฟังก์ชันนี้หนึ่งครั้งจากหน้า Apps Script เมื่อ Google ขอสิทธิ์ใหม่
   (เช่น หลังแก้โค้ดให้เรียกเว็บภายนอกเป็นครั้งแรก) */
function authorise() { return teacherOf('trigger-consent'); }

function teacherOf(idToken) {
  if (!idToken) return null;
  try {
    const res = UrlFetchApp.fetch(
      'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + FB_KEY,
      { method: 'post', contentType: 'application/json',
        payload: JSON.stringify({ idToken: idToken }), muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return null;
    const u = (JSON.parse(res.getContentText()).users || [])[0];
    /* ต้องยืนยันอีเมลแล้ว กันคนสมัครบัญชีด้วยอีเมลครูแล้วไม่ยืนยัน */
    if (!u || !u.email || u.emailVerified !== true) return null;
    const email = String(u.email).toLowerCase();
    return TEACHERS.indexOf(email) >= 0 ? email : null;
  } catch (err) {
    return null;
  }
}

/* ---- ตำแหน่งในชีท ---- */
/* แปลงเป็นรหัสย่อที่ชีทใช้: มา / ส / ข / ล  (ลาป่วยและลากิจลงเป็น ล เหมือนเดิม) */
const SHORT = { 'มา': 'มา', 'สาย': 'ส', 'ขาด': 'ข', 'ลาป่วย': 'ล', 'ลากิจ': 'ล', 'ลา': 'ล' };

const CFG = {
  sheetName: 'เพิ่มเติม ม4',
  dateRow: 5,      // แถวที่เก็บวันที่ของแต่ละคาบ
  firstCol: 6,     // คอลัมน์ F คือคาบแรก
  keyCol: 4,       // คอลัมน์ D คือห้อง เช่น "ม.4/1"
  numCol: 5,       // คอลัมน์ E คือเลขที่ เช่น 7
  firstRow: 8,     // แถวแรกของรายชื่อนักเรียน
  noteCol: 33      // คอลัมน์ AG สำหรับหมายเหตุ (ตั้ง 0 ถ้าไม่ต้องการ)
};

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const teacher = teacherOf(body.idToken);
    if (!teacher) return out({ ok: false, error: 'ต้องเข้าสู่ระบบด้วยบัญชีครูก่อน' });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(CFG.sheetName);
    if (!sh) return out({ ok: false, error: 'ไม่พบชีทชื่อ ' + CFG.sheetName });

    const col = findDateCol(sh, body.date);
    if (!col) return out({ ok: false, error: 'ไม่พบคอลัมน์ของวันที่ ' + body.date + ' ในแถวที่ ' + CFG.dateRow });

    /* แผนที่ "4/1 เลขที่ 7" → หมายเลขแถว */
    const last = sh.getLastRow();
    /* อ่านสองคอลัมน์พร้อมกัน: ห้อง และ เลขที่ */
    const keys = sh.getRange(CFG.firstRow, CFG.keyCol, last - CFG.firstRow + 1, 2).getValues();
    const rowOf = {};
    keys.forEach((r, i) => {
      const k = normKey(r[0] + ' เลขที่ ' + r[1]);
      if (k) rowOf[k] = CFG.firstRow + i;
    });

    let wrote = 0;
    const missed = [];
    (body.rows || []).forEach(x => {
      const k = normKey(x.room + ' เลขที่ ' + x.no);
      const row = rowOf[k];
      if (!row) { missed.push(x.room + ' เลขที่ ' + x.no + ' (' + (x.name || '') + ')'); return; }
      sh.getRange(row, col).setValue(SHORT[x.status] || x.status);
      /* ลาป่วยกับลากิจ ลงรหัส ล เหมือนกัน จึงบันทึกชนิดการลาไว้ในหมายเหตุ */
      if (CFG.noteCol && (x.status === 'ลาป่วย' || x.status === 'ลากิจ')) {
        const cell = sh.getRange(row, CFG.noteCol);
        const old = String(cell.getValue() || '');
        const tag = fmtThai(body.date) + ' ' + x.status;
        if (old.indexOf(tag) < 0) cell.setValue(old ? old + ' · ' + tag : tag);
      }
      wrote++;
    });

    /* ทำเครื่องหมายว่าคาบนี้สอนแล้ว */
    const stRow = CFG.dateRow + 2;
    if (sh.getRange(stRow, col).getValue() !== 'งด') sh.getRange(stRow, col).setValue('เรียน');

    return out({ ok: true, wrote: wrote, missed: missed, col: col, date: body.date, by: teacher });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

/* เปิดด้วยเบราว์เซอร์เพื่อทดสอบว่า deploy สำเร็จ */
function doGet() {
  return out({ ok: true, msg: 'ตัวรับเช็คชื่อ Pythonia พร้อมทำงาน' });
}

/**
 * ตัดข้อความต่อท้ายและช่องว่างส่วนเกินออก
 * "4/10 เลขที่ 9 "                      → "4/10 เลขที่ 9"
 * "4/1 เลขที่ 12 · ลาออกจากโรงเรียนแล้ว" → "4/1 เลขที่ 12"
 * "ม.4/1 เลขที่ 7"                      → "4/1 เลขที่ 7"
 *
 * หมายเหตุ: ในชีทคอลัมน์ห้องเก็บเป็น "ม.4/1" ไม่ใช่ "4/1"
 * เพราะ Google ชีตจะตีความ "4/1" เป็นวันที่ 4 มกราคม แล้วจับคู่ไม่ติด
 */
function normKey(s) {
  if (!s) return '';
  let t = String(s).replace(/^ม\.?\s*/, '').split('·')[0];
  const m = t.match(/(\d+\s*\/\s*\d+)\s*เลขที่\s*(\d+)/);
  if (!m) return '';
  return m[1].replace(/\s/g, '') + ' เลขที่ ' + m[2];
}

/** หาคอลัมน์ของวันที่ โดยเทียบเฉพาะ วัน เดือน ปี ไม่สนรูปแบบการแสดงผล */
function findDateCol(sh, iso) {
  const want = String(iso).slice(0, 10);               // 2026-12-01
  const lastCol = sh.getLastColumn();
  const vals = sh.getRange(CFG.dateRow, CFG.firstCol, 1, lastCol - CFG.firstCol + 1).getValues()[0];
  const tz = Session.getScriptTimeZone();
  for (let i = 0; i < vals.length; i++) {
    const v = vals[i];
    if (!v) continue;
    let got = '';
    if (Object.prototype.toString.call(v) === '[object Date]') {
      got = Utilities.formatDate(v, tz, 'yyyy-MM-dd');
    } else {
      /* ข้อความรูปแบบ dd/MM/yy หรือ dd/MM/yyyy */
      const m = String(v).match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
      if (!m) continue;
      let y = +m[3];
      if (y < 100) y += 2000;
      if (y > 2400) y -= 543;                           // เผื่อกรอกเป็น พ.ศ.
      got = y + '-' + pad(m[2]) + '-' + pad(m[1]);
    }
    if (got === want) return CFG.firstCol + i;
  }
  return 0;
}

function pad(n) { return ('0' + n).slice(-2); }
function fmtThai(iso) {
  const p = String(iso).slice(0, 10).split('-');
  return p.length === 3 ? (+p[2]) + '/' + (+p[1]) + '/' + (String(+p[0] + 543).slice(-2)) : iso;
}
function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
