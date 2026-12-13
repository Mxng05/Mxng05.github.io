# DEE Portfolio V2

เว็บ HTML/CSS/JavaScript ธรรมดา ขึ้น GitHub Pages ได้เลย ไม่ต้อง build

- `index.html` หน้าหลัก · `documents.html` ห้องอ่าน PDF · `projects/` หน้าผลงาน
- `style.css` สีและฟอนต์อยู่บรรทัดบนสุด · `script.js` เมนู ตัวกรอง และตัวอ่าน PDF
- `assets/docs/` ไฟล์ PDF · `assets/pdfjs/` ไลบรารี PDF.js (Apache-2.0) ห้ามลบ

ตัวอ่าน PDF เต็มรูปแบบทำงานเมื่อเปิดผ่านเว็บจริง ถ้าดับเบิลคลิกเปิดจากเครื่อง จะใช้ตัวอ่านของเบราว์เซอร์แทน

## ให้ DEE OM FAE, Open House และเมนูอาหาร ใช้ตัวอ่านเต็มรูปแบบ
ตอนนี้สามเอกสารนี้แสดงผ่านตัวอ่านของ Google Drive (ห้ามปิดการแชร์โฟลเดอร์)
1. บีบอัด PDF ให้เล็กกว่า 25MB แล้วอัปโหลดเข้า `assets/docs/` ชื่อ `dee-om-fae.pdf`, `open-house.pdf`, `menu.pdf`
2. ในหน้า HTML ที่มีเอกสารนั้น แทนที่บล็อก `<section class="reader" ... data-embed>` ด้วยบล็อกแบบ `data-pdf` (คัดลอกจากเอกสารอื่น แล้วเปลี่ยนชื่อไฟล์และข้อความ)
   หรือส่งไฟล์ให้ Claude ปรับให้
