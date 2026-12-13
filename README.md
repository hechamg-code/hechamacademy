# HECHAM ACADEMY · أكاديمية هشام

**Learn · Explore · Excel** | **رؤية ثاقبة .. معرفة راسخة**

منصة تعليمية رقمية ثنائية اللغة (العربية والإنجليزية) تجمع بين المعرفة العلمية الدقيقة، التعلم التفاعلي، والتصميم الأكاديمي ثلاثي الأبعاد لتدريس **الفيزياء** و**العلوم**.

A bilingual (Arabic RTL / English LTR) digital educational platform uniting rigorous scientific knowledge, interactive learning, and 3D visuals for **Physics** and **Science**.

---

## المزايا الرئيسية | Core Features

- **فيديو ترحيبي افتتاحي (Welcome Video Splash):** يظهر عند فتح الموقع مع التحكم بالصوت وإعادة التشغيل وتخطي المقدمة.
- **هوية أكاديمية فاخرة:** كحلي أكاديمي · ذهبي معدني · أبيض عاجي · تركواز علمي، مع تثبيت شعار الأكاديمية على الطرف الأيسر للشريط العلوي.
- **معادلات رياضية طبيعية (بسط ومقام):** عرض القوانين والعلاقات الفيزيائية والحلول الرياضية بكسور حقيقية وأسس وأدلة سفلية دون الاعتماد على مكتبات خارجية.
- **خلفية علمية ثلاثية الأبعاد (3D Canvas):** ذرة ومدارات إلكترونية وموجات كهرومغناطيسية خفيفة وسلسة.
- **الأقسام الكاملة (`/ar/*` & `/en/*`):**
  - الرئيسية (`Home`) + محاكي تفاعلي حي لقانون أوم
  - قسم الفيزياء (`Physics` — الصفوف 10، 11، 12، والمتقدمة)
  - قسم العلوم (`Science` — الأحياء، الكيمياء، الفيزياء، علوم البيئة مع تصفية الصفوف)
  - المكتبة الرقمية (`Digital Library` — بحث وتصفية حسب النوع والمادة والصف)
  - الاختبارات التفاعلية (`Assessments` — ترتيب عشوائي، تصحيح فوري، تفسير علمي، وتقرير أداء تفصيلي)
  - عن الأكاديمية (`About`) وتواصل معنا (`Contact`)

---

## هيكل المشروع | Project Structure

```text
hecham-academy/
├── index.html                  # الصفحة الرئيسية (متوافقة مع file:// و GitHub Pages والدومين المخصص)
├── 404.html                    # إعادة توجيه ذكية لـ GitHub Pages
├── _redirects                  # إعدادات التوجيه لـ Cloudflare Pages / Netlify
├── vercel.json                 # إعدادات التوجيه لـ Vercel
├── .github/workflows/          # النشر التلقائي على GitHub Pages
├── assets/media/               # الشعار (logo.jpg) والفيديو الترحيبي (welcome.mp4)
├── src/
│   ├── styles/main.css         # نظام التصميم والكسور الرياضية والتجاوب RTL/LTR
│   ├── components/             # 3D Canvas, MathFormat, ScientificDiagrams, Navbar, VideoIntro, LessonModal
│   ├── data/                   # قواعد البيانات ثنائية اللغة (الفيزياء، العلوم، المكتبة، الاختبارات)
│   ├── pages/                  # الصفحات السبع للمنصة
│   └── app.bundle.js           # الحزمة المجمعة للعمل السريع في جميع البيئات
├── build-bundle.ps1            # سكربت إعادة تجميع الحزمة بعد أي تعديل في src/
└── start-server.ps1            # خادم محلي خفيف للتجربة على http://localhost:8080
```

---

## التطوير والتحديث | Updating Content

بعد تعديل أي ملف داخل المجلد `src/`، شغّل الأمر التالي لإعادة تحديث الحزمة `src/app.bundle.js`:

```powershell
powershell -ExecutionPolicy Bypass -File .\build-bundle.ps1
```

وللتجربة محلياً على `http://localhost:8080`:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-server.ps1
```

---

## النشر على GitHub Pages وربط الدومين `hechamacademy.com`

1. أنشئ مستودعاً جديداً على GitHub (مثلاً `hecham-academy`).
2. ارفع جميع ملفات هذا المجلد إلى فرع `main`.
3. من إعدادات المستودع على GitHub: **Settings → Pages → Source → GitHub Actions**.
4. خلال دقيقة واحدة سيصبح الموقع متاحاً عبر رابط GitHub Pages، ويمكنك لاحقاً إضافة الدومين المخصص `hechamacademy.com` من نفس صفحة **Pages** (أو نشره عبر Cloudflare Pages).

---

© 2026 **HECHAM ACADEMY**. All rights reserved.
