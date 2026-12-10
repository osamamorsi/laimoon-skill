# محرر الفيديو بـ Claude — سكل «laimoon»

صوّر الخام، وخلّ Claude يمنتج: يقص السكتات، ويكتب الكابشن العربي على الكلمة، ويركّب الانتقالات والإفكتس البصرية
والمؤثرات الصوتية وعناصر 3D، ويعطيك رابط معاينة قبل التصدير. وكل هذا بأمر واحد: **`/laimoon`**.

---

## ١ · وش تحتاج (مرة وحدة بس)

| الأداة | ليش |
|---|---|
| **Claude Desktop** وداخله **Claude Code** | هو اللي يمنتج (افتحه من التطبيق، مو من المتصفح) |
| **Node.js 20+** | يشغّل Remotion (المحرك اللي يرسم الفيديو بالكود) |
| **FFmpeg** | قص السكتات وتجهيز المقاطع |
| **Python 3.10+** و **faster-whisper** | تفريغ الكلام كلمة كلمة للكابشن |

**ويندوز** (PowerShell):
```powershell
winget install OpenJS.NodeJS.LTS
```
```powershell
winget install Gyan.FFmpeg
```
```powershell
winget install Python.Python.3.12
```
```powershell
py -m pip install -U faster-whisper
```

**ماك**:
```bash
brew install node ffmpeg python && python3 -m pip install -U faster-whisper
```

**لينكس (Ubuntu)**:
```bash
sudo apt install -y nodejs npm ffmpeg python3-pip && python3 -m pip install -U faster-whisper
```

> ما تعرف تثبّتها؟ ثبّت Claude Code بس، وقله: «ثبّت لي متطلبات سكل laimoon» — وهو يسويها.

---

## ٢ · تثبيت السكل

**الأسهل:** افتح Claude Code واكتب له:
> ثبّت سكل laimoon من https://github.com/osamamorsi/laimoon-skill

**أو بأمر واحد:**

ويندوز (PowerShell):
```powershell
git clone https://github.com/osamamorsi/laimoon-skill "$env:USERPROFILE\.claude\skills\laimoon"
```

ماك / لينكس:
```bash
git clone https://github.com/osamamorsi/laimoon-skill ~/.claude/skills/laimoon
```

**أو بدون git:** اضغط **Code ← Download ZIP** فوق، وفك الضغط، وسمّ المجلد **`laimoon`**، وانقله إلى
`.claude/skills/` في مجلد المستخدم. لازم يكون المسار النهائي `.claude/skills/laimoon/SKILL.md`.

أعد فتح Claude Code، واكتب `/` بتلقى **laimoon** في القائمة.

**التحديث** لما ننزّل نسخة جديدة:
```bash
git -C ~/.claude/skills/laimoon pull
```

---

## ٣ · أول مرة: مجلد الشغل

سوّ مجلد باسم **AI Video Editor** وافتحه في Claude Code، واكتب:

```
/laimoon جهّز المشروع
```

بيسوي لك ٥ مجلدات + مشروع المونتاج:

| المجلد | وش تحط فيه |
|---|---|
| **Raw Footage** | الخام: تصويرك، الفويس |
| **References** | فيديوهات أو صور تعجبك (للإلهام مو للنسخ) |
| **Effects** | Light Leaks · Glitch · Ink · Paper · Film Grain · Dust & Scratches (اختياري — أغلبها مرسوم بالكود جاهز) |
| **SoundFX** | مكتبة المؤثرات الصوتية حقتك: whoosh · impact · riser · pop · click … |
| **Exports** | الفيديو النهائي يطلع هنا |

---

## ٤ · كل فيديو بعدها

١. حط الخام في **Raw Footage** (والمراجع والأصوات لو عندك جديد).
٢. اكتب:
```
/laimoon منتج الفيديو، ريل ٩:١٦، الهوك عن …
```
٣. Claude يفرّغ الكلام، يقص السكتات، يكتب خطة اللقطات، يركّب كل شي، ويعطيك رابط معاينة
   **http://localhost:3000** — شوف الفيديو قبل أي تصدير.
٤. **قله بكلامك** وش تبي يتغيّر:
   - «كبّر العنوان» · «الكابشن نازل على وجهي، ارفعه»
   - «الصوت عالي» · «حط whoosh هنا» · «أبطأ في البداية»
   - «خلّ الانتقال هنا حبر» · «حط ليمونة 3D تلف وقت ما أقول الاسم»
٥. لما يعجبك: «صدّره» ← يطلع في **Exports**.

---

## ٥ · وش في السكل

- **انتقالات**: Cut · Whip · Zoom · Slide · Glitch · Wipe (بلون البراند) · Iris · Ink · Paper · Light Leak — كل انتقال على الكلمة.
- **إفكتس بصرية**: Light Leaks · Film Grain · Dust & Scratches · Vignette · Glitch · Punch-in · Shake — مرسومة بالكود، بدون ملفات.
- **مؤثرات صوتية**: يختار من مكتبتك صوت لكل حركة، **وما يكرر نفس الملف أبداً**، ويخفّض الموسيقى تلقائياً وقت الكلام.
- **3D حقيقي**: ليمونة، جوهرة، مكعب، حلقة، عملة… تلف بإضاءة وتتفكك وترجع.
- **كابشن عربي صح**: ٣ كلمات بالكثير، الكلمة المهمة بلون البراند، ما يقص كلمة ولا يفصل «Claude Code».
- **برومبتات قوية**: لتوليد صور المشاهد وعناصر 3D بنفس الستايل (في [`references/prompts.md`](references/prompts.md)).

**الأسرار الأربعة**: حركة Bezier ناعمة مو خطية · المراجع للإلهام مو للنسخ · كابشن عربي صح · رابط معاينة قبل التصدير.

---

## ٦ · ملاحظات

- **أول تشغيل** ينزّل حزم Remotion (~300MB) وموديل Whisper (~1.6GB) — مرة وحدة بس.
- **الخط**: الافتراضي IBM Plex Sans Arabic (ينزل تلقائياً). تبي **ثمانية**؟ نزّله من صفحة الخط الرسمية وحط ملفاته في
  `studio/public/fonts/` وقل لـ Claude «استخدم خط ثمانية».
- **المؤثرات الصوتية**: استخدم مكتبة عندك ترخيصها، وحطها في **SoundFX** — السكل ما فيه ملفات صوت.
- **تصدير على سيرفر لينكس** (أسرع لو جهازك ضعيف): قل «جهّز لي ملف تصدير للسيرفر» ثم على السيرفر:
```bash
FPS=60 BLUR=true CONCURRENCY=4 nohup bash render.sh > render.log 2>&1 &
```

اكتب **مونتاج** في التعليقات لو عندك سؤال 🍋
