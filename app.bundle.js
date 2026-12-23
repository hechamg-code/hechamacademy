(function () {
  'use strict';
  // ---- src\utils.js ----
/**
 * Shared Utilities for HECHAM ACADEMY
 */

function usesHashMode() {
  return window.location.protocol === 'file:' || /\.github\.io$/i.test(window.location.hostname);
}

/**
 * Escapes untrusted text before any HTML rendering to prevent XSS injection.
 */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Strips control characters, trims, and enforces maximum input length.
 */
function sanitizeInput(str, maxLen = 500) {
  return String(str ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function assetUrl(path) {
  const clean = path.replace(/^\/+/, '');
  if (usesHashMode()) {
    return `./${clean}`;
  }
  return `/${clean}`;
}

function showToast(message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast-banner';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3400);
}

/**
 * Generates and downloads a structured study sheet file so every download button
 * across Physics, Science, and Digital Library delivers real, useful academic content.
 */
function downloadStudyResource({ fileName, title, subject, grade, summary, toastMsg }) {
  const content = [
    '====================================================================',
    '                    HECHAM ACADEMY · أكاديمية هشام',
    '             Learn · Explore · Excel | رؤية ثاقبة .. معرفة راسخة',
    '                      https://hechamacademy.com',
    '====================================================================',
    '',
    `Title / العنوان: ${title}`,
    `Subject / المادة: ${subject}`,
    `Grade / الصف: ${grade}`,
    '',
    '--------------------------------------------------------------------',
    'Overview / نبذة عن المورد التعليمي:',
    summary || '',
    '',
    '--------------------------------------------------------------------',
    'Notes / ملاحظات الطالب:',
    '- راجع الأهداف التعليمية والأمثلة المحلولة داخل المنصة.',
    '- اختبر فهمك عبر قسم الاختبارات التفاعلية في أكاديمية هشام.',
    '',
    '© 2026 Hecham Academy. All rights reserved.'
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName || 'HechamAcademy-Resource.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  if (toastMsg) showToast(toastMsg);
}

  // ---- src\router.js ----
/**
 * Bilingual SPA Router supporting structured paths:
 * /, /ar, /en, /ar/physics, /en/physics, /ar/science, /en/science,
 * /ar/assessments, /en/assessments, /ar/library, /en/library,
 * /ar/about, /en/about, /ar/contact, /en/contact
 * Uses History API on http(s) and automatically falls back to hash routing on file://.
 */

const VALID_PAGES = new Set(['home', 'physics', 'science', 'assessments', 'library', 'about', 'contact']);

function safeGetLang() {
  try {
    return localStorage.getItem('hecham_lang') || 'ar';
  } catch (_) {
    return 'ar';
  }
}

function safeSetLang(lang) {
  try {
    localStorage.setItem('hecham_lang', lang);
  } catch (_) {}
}

function isFileProtocol() {
  return window.location.protocol === 'file:' || /\.github\.io$/i.test(window.location.hostname);
}

function parseRoute() {
  const rawPath = isFileProtocol()
    ? (window.location.hash.replace(/^#/, '') || `/${safeGetLang()}`)
    : (window.location.pathname || `/${safeGetLang()}`);

  const segments = rawPath.split('/').filter(Boolean);
  let lang = safeGetLang();
  let page = 'home';

  if (segments.length === 0) {
    return { lang, page: 'home' };
  }

  if (segments[0] === 'ar' || segments[0] === 'en') {
    lang = segments[0];
    const candidate = segments[1] || 'home';
    page = VALID_PAGES.has(candidate) ? candidate : 'home';
  } else if (VALID_PAGES.has(segments[0])) {
    page = segments[0];
  }

  return { lang, page };
}

function buildPath(lang, page = 'home') {
  const safeLang = lang === 'en' ? 'en' : 'ar';
  if (!page || page === 'home') return `/${safeLang}`;
  return `/${safeLang}/${page}`;
}

function navigateTo(lang, page = 'home', replace = false) {
  const path = buildPath(lang, page);
  safeSetLang(lang);

  if (isFileProtocol()) {
    const hashTarget = `#${path}`;
    if (window.location.hash !== hashTarget) {
      window.location.hash = hashTarget;
    } else {
      window.dispatchEvent(new CustomEvent('hecham:routechange'));
    }
  } else {
    if (replace) {
      window.history.replaceState({ lang, page }, '', path);
    } else {
      window.history.pushState({ lang, page }, '', path);
    }
    window.dispatchEvent(new CustomEvent('hecham:routechange'));
  }
}

function applyDocumentLanguage(lang) {
  const isAr = lang === 'ar';
  document.documentElement.lang = isAr ? 'ar' : 'en';
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';
}

  // ---- src\components\MathFormat.js ----
/**
 * MathFormat — Semantic Textbook Mathematical Notation Helpers
 * Produces true stacked fractions (numerator over denominator),
 * proper italic variables, subscripts, and superscripts with zero external CDN dependencies.
 */

function frac(numerator, denominator) {
  return `<span class="math-frac"><span class="math-num">${numerator}</span><span class="math-den">${denominator}</span></span>`;
}

function math(content, inline = false) {
  return `<span class="math-expr${inline ? ' math-expr-inline' : ''}">${content}</span>`;
}

function v(name, sub = '', sup = '') {
  const s = sub ? `<sub>${sub}</sub>` : '';
  const p = sup ? `<sup>${sup}</sup>` : '';
  return `<span class="math-var">${name}</span>${s}${p}`;
}

  // ---- src\data\translations.js ----
/**
 * Bilingual Dictionary (Arabic & English) for HECHAM ACADEMY
 */
const UI_TEXT = {
  ar: {
    brandName: 'HECHAM ACADEMY',
    brandAr: 'أكاديمية هشام',
    taglineEn: 'Learn · Explore · Excel',
    taglineAr: 'رؤية ثاقبة .. معرفة راسخة',
    nav: {
      home: 'الرئيسية',
      physics: 'الفيزياء',
      science: 'العلوم',
      assessments: 'الاختبارات',
      library: 'المكتبة',
      about: 'عن الأكاديمية',
      contact: 'تواصل معنا',
      switchLang: 'English',
      watchIntro: 'عرض الفيديو الترحيبي'
    },
    splash: {
      welcomeCaption: 'أكاديمية هشام — منصة تعليمية رقمية تجمع المعرفة العلمية والتعلم التفاعلي والتقنيات الحديثة.',
      enterBtn: 'دخول الأكاديمية',
      skipBtn: 'تخطي المقدمة',
      unmute: 'تفعيل الصوت',
      mute: 'كتم الصوت',
      replay: 'إعادة التشغيل'
    },
    home: {
      badge: 'منصة علمية رقمية متكاملة · رؤية ثاقبة ومعرفة راسخة',
      heroTitle: 'مرحباً بك في <span class="gold-accent">أكاديمية هشام</span>',
      heroSubtitle: 'اكتشف العلوم، وافهم قوانين الطبيعة، وانطلق نحو تعلم أكثر تفاعلية وإبداعاً.',
      ctaPhysics: 'استكشف قسم الفيزياء',
      ctaScience: 'استكشف قسم العلوم',
      ctaAssessments: 'ابدأ اختباراً تفاعلياً',
      pillars: [
        { num: '01', name: 'الفيزياء' },
        { num: '02', name: 'العلوم' },
        { num: '03', name: 'التعلم التفاعلي' }
      ],
      holoTag: 'بيئة تعليمية ثلاثية الأبعاد',
      holoTitle: 'مختبر المعرفة الرقمي',
      holoSub: 'شروحات علمية دقيقة، معادلات تفاعلية، واختبارات ذكية بتصحيح فوري.',
      metrics: [
        { val: '4', label: 'مستويات فيزياء متدرجة' },
        { val: '4', label: 'مجالات علوم متكاملة' },
        { val: '+24', label: 'مورد وملخص قابل للتحميل' },
        { val: '100%', label: 'ثنائي اللغة (عربي / إنجليزي)' }
      ],
      tracksEyebrow: 'الأقسام التعليمية الرئيسية',
      tracksTitle: 'مساران علميان متكاملان لبناء فهم راسخ',
      tracksSubtitle: 'تصفح مناهج الفيزياء والعلوم المصممة بعناية للطلاب والمعلمين والمهتمين بالعلوم بأسلوب أكاديمي حديث.',
      physicsCardTitle: 'قسم الفيزياء',
      physicsCardDesc: 'رحلة متدرجة من الصف العاشر حتى الفيزياء المتقدمة: شروحات دروس، قوانين ومعادلات، رسوم علمية دقيقة، أوراق عمل، واختبارات تفاعلية.',
      physicsPills: ['الصف العاشر', 'الحادي عشر', 'الثاني عشر', 'الفيزياء المتقدمة'],
      scienceCardTitle: 'قسم العلوم',
      scienceCardDesc: 'استكشاف متكامل للأحياء والكيمياء والفيزياء وعلوم البيئة، مع تصنيف مرن حسب الصفوف الدراسية لتسهيل الوصول السريع للمحتوى.',
      sciencePills: ['الأحياء', 'الكيمياء', 'الفيزياء', 'علوم البيئة'],
      enterSection: 'الدخول إلى القسم',
      resourcesEyebrow: 'أحدث الموارد التعليمية',
      resourcesTitle: 'أوراق عمل، عروض تقديمية، وملخصات جاهزة',
      resourcesSubtitle: 'مكتبة متنامية من الملفات المصنفة بعناية لتعزيز الفهم والمراجعة الامتحانية.',
      viewAllLibrary: 'استعراض المكتبة الرقمية',
      interactiveEyebrow: 'منطقة التعلم التفاعلي',
      interactiveTitle: 'جرّب القانون بنفسك.. وتدرّب عبر الاختبارات الذكية',
      interactiveSubtitle: 'محاكاة حية لقانون أوم (V = I × R) توضح العلاقة بين الجهد والمقاومة وشدة التيار والقدرة الكهربائية لحظياً.',
      labTitle: 'محاكي الدائرة الكهربائية (قانون أوم)',
      voltageLabel: 'فرق الجهد (V)',
      resistanceLabel: 'المقاومة الكهربائية (R)',
      currentOut: 'شدة التيار (I)',
      powerOut: 'القدرة (P)',
      lampState: 'شدة الإضاءة',
      goAssessments: 'الانتقال إلى الاختبارات التفاعلية'
    },
    physics: {
      badge: '01 · التخصص الأول في الأكاديمية',
      title: 'قسم الفيزياء',
      subtitle: 'محتوى فيزيائي متكامل يجمع بين الدقة العلمية والتطبيق العملي، مقسم حسب الصف الدراسي ونوع المورد التعليمي.',
      grades: [
        { id: 'all', label: 'جميع المستويات' },
        { id: 'g10', label: 'الفيزياء للصف العاشر' },
        { id: 'g11', label: 'الفيزياء للصف الحادي عشر' },
        { id: 'g12', label: 'الفيزياء للصف الثاني عشر' },
        { id: 'advanced', label: 'الفيزياء المتقدمة' }
      ],
      views: [
        { id: 'lessons', label: 'شروحات الدروس' },
        { id: 'equations', label: 'القوانين والمعادلات' },
        { id: 'worksheets', label: 'أوراق العمل' },
        { id: 'quizzes', label: 'الاختبارات التفاعلية' }
      ],
      openLesson: 'فتح الدرس الكامل',
      objectives: 'الأهداف التعليمية',
      explanation: 'الشرح العلمي المنظم',
      diagram: 'الرسم التوضيحي العلمي',
      workedExample: 'مثال محلول خطوة بخطوة',
      selfCheck: 'سؤال تقويمي سريع',
      downloads: 'ملفات الدرس القابلة للتحميل',
      downloadBtn: 'تحميل الملف',
      correctMsg: 'إجابة صحيحة! أحسنت الفهم.',
      wrongMsg: 'إجابة غير دقيقة — راجع التفسير العلمي أدناه:'
    },
    science: {
      badge: '02 · التخصص الثاني في الأكاديمية',
      title: 'قسم العلوم',
      subtitle: 'استكشف مجالات الأحياء والكيمياء والفيزياء وعلوم البيئة مع قوائم مستقلة للصفوف الدراسية للوصول السريع.',
      allDomains: 'جميع المجالات',
      gradeLabel: 'تصفية حسب الصف الدراسي:',
      allGrades: 'جميع الصفوف',
      grades: [
        { id: 'all', label: 'جميع الصفوف' },
        { id: 'g6', label: 'الصف السادس' },
        { id: 'g7', label: 'الصف السابع' },
        { id: 'g8', label: 'الصف الثامن' },
        { id: 'g9', label: 'الصف التاسع' }
      ],
      domains: [
        { id: 'biology', name: 'الأحياء', desc: 'جسم الإنسان والخلايا والأجهزة الحيوية' },
        { id: 'chemistry', name: 'الكيمياء', desc: 'الذرات والعناصر والتفاعلات' },
        { id: 'physics', name: 'الفيزياء', desc: 'الحركة والطاقة والكهرباء' },
        { id: 'environment', name: 'علوم البيئة', desc: 'الاستدامة والتنوع الحيوي' }
      ],
      noResults: 'لا توجد دروس مطابقة للتصفية الحالية. جرّب اختيار صف آخر أو عرض جميع الصفوف.'
    },
    library: {
      badge: 'المكتبة الرقمية القابلة للتوسع',
      title: 'المكتبة الرقمية',
      subtitle: 'ابحث وصفِّ بين ملفات PDF وعروض PowerPoint وأوراق العمل والملخصات والمراجعات الامتحانية والأنشطة التعليمية.',
      searchPlaceholder: 'ابحث بعنوان الملف أو الموضوع...',
      allSubjects: 'جميع المواد',
      allTypes: 'جميع الأنواع',
      allGrades: 'جميع الصفوف',
      types: {
        pdf: 'ملف PDF',
        ppt: 'عرض PowerPoint',
        worksheet: 'ورقة عمل',
        summary: 'ملخص علمي',
        'exam-review': 'مراجعة امتحانية',
        activity: 'نشاط تعليمي'
      },
      preview: 'معاينة المحتوى',
      download: 'تحميل مباشر',
      resultsCount: 'ملف متاح',
      empty: 'لم يتم العثور على ملفات مطابقة لبحثك.'
    },
    assessments: {
      badge: '03 · التعلم التفاعلي والتقويم الذكي',
      title: 'الاختبارات التفاعلية',
      subtitle: 'اختر اختباراً لقياس فهمك مع ترتيب عشوائي للأسئلة، تصحيح تلقائي فوري، تفسير للإجابة الصحيحة، وتقرير أداء تفصيلي.',
      shuffleLabel: 'ترتيب عشوائي للأسئلة',
      startQuiz: 'بدء الاختبار',
      questionsWord: 'أسئلة',
      minutesWord: 'دقائق',
      questionOf: 'السؤال',
      of: 'من',
      checkAnswer: 'تأكيد الإجابة',
      nextQuestion: 'السؤال التالي',
      finishQuiz: 'عرض تقرير الأداء',
      explanationTitle: 'التفسير العلمي:',
      reportTitle: 'تقرير أداء الطالب',
      scoreLabel: 'النتيجة النهائية',
      correctAnswers: 'إجابات صحيحة',
      timeSpent: 'الوقت المستغرق',
      skillBreakdown: 'تحليل الأداء حسب المهارة والموضوع',
      retryShuffled: 'إعادة الاختبار بترتيب عشوائي جديد',
      backToList: 'العودة لقائمة الاختبارات',
      printReport: 'طباعة / حفظ التقرير',
      roadmapTitle: 'المرحلة القادمة في منظومة الاختبارات',
      roadmapItems: [
        'إصدار شهادات إنجاز رقمية معتمدة من الأكاديمية',
        'حسابات شخصية للطلاب لحفظ السجل والتقدم الزمني',
        'لوحة تحكم متقدمة للمعلم لإدارة الاختبارات وتحليل نتائج الصف'
      ]
    },
    about: {
      badge: 'الهوية والرسالة الأكاديمية',
      title: 'عن أكاديمية هشام',
      subtitle: 'منصة تعليمية رقمية طموحة تأسست لنقل تعليم الفيزياء والعلوم إلى مستوى أكثر عمقاً وتفاعلية وجمالاً.',
      storyTitle: 'قصة تأسيس الأكاديمية',
      storyText: 'انطلقت أكاديمية هشام من قناعة راسخة بأن العلوم ليست مجرد نصوص تُحفظ للامتحان، بل لغة لفهم الكون والطبيعة. بدأت الفكرة بتنظيم شروحات الفيزياء والعلوم وأوراق العمل الرقمية للطلاب، وتطورت لتصبح منصة تعليمية متكاملة ثنائية اللغة تعتمد على البساطة الأكاديمية والرسوم العلمية الدقيقة والتعلم التفاعلي.',
      missionTitle: 'الرسالة التعليمية',
      missionText: 'تمكين الطلاب والمعلمين والمهتمين بالعلوم من محتوى علمي موثوق ومنظم، يدمج بين الشرح الواضح، المحاكاة التفاعلية، والتقويم الذكي لبناء فهم عميق ومستدام.',
      visionTitle: 'الرؤية المستقبلية',
      visionText: 'أن تكون أكاديمية هشام (hechamacademy.com) مرجعاً عربياً وعالمياً رائداً في التعليم العلمي الرقمي التفاعلي، مع توسع تدريجي يشمل المختبرات الافتراضية، وحسابات الطلاب، ولوحات تحكم المعلمين، وشهادات الإنجاز.',
      founderTitle: 'معلومات المؤسس',
      founderName: 'الأستاذ هشام — مؤسس أكاديمية هشام',
      founderRole: 'تربوي ومتخصص في تدريس الفيزياء والعلوم وتطوير المحتوى التعليمي الرقمي',
      founderBio: 'يسعى من خلال الأكاديمية إلى تقديم تجربة تعليمية فاخرة تجمع بين الصرامة العلمية وجمال التصميم الحديث، لتقريب مفاهيم الفيزياء والعلوم للطلاب بأساليب بصرية وتفاعلية مبتكرة.',
      specialtiesTitle: 'التخصصات والمرتكزات العلمية'
    },
    contact: {
      badge: 'تواصل مباشر مع الأكاديمية',
      title: 'تواصل معنا',
      subtitle: 'يسعدنا استقبال استفسارات الطلاب، اقتراحات المعلمين، وطلبات التعاون الأكاديمي.',
      nameLabel: 'الاسم الكامل',
      namePlaceholder: 'أدخل اسمك الكامل',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'example@email.com',
      roleLabel: 'الصفة',
      roles: ['طالب', 'معلم', 'ولي أمر', 'مهتم بالعلوم'],
      subjectLabel: 'الموضوع',
      subjectPlaceholder: 'استفسار حول درس، اختبار، أو مورد تعليمي',
      messageLabel: 'الرسالة',
      messagePlaceholder: 'اكتب رسالتك هنا بالتفصيل...',
      submitBtn: 'إرسال الرسالة',
      successToast: 'تم استلام رسالتك بنجاح! سيتواصل معك فريق أكاديمية هشام قريباً.',
      infoTitle: 'قنوات التواصل الرسمية',
      domainLabel: 'الموقع الرسمي',
      emailOfficial: 'البريد الأكاديمي',
      hoursLabel: 'ساعات الرد والاستشارات',
      hoursVal: 'الأحد – الخميس · 9:00 صباحاً – 6:00 مساءً'
    },
    footer: {
      desc: 'منصة تعليمية رقمية تجمع المعرفة العلمية والتعلم التفاعلي والتقنيات الحديثة في الفيزياء والعلوم.',
      colPlatform: 'أقسام المنصة',
      colSpecialties: 'التخصصات والموارد',
      colConnect: 'التواصل واللغات',
      replayIntro: 'إعادة عرض الفيديو الترحيبي',
      copyright: '© 2026 أكاديمية هشام (HECHAM ACADEMY). جميع الحقوق محفوظة.'
    },
    common: {
      downloadedToast: 'تم تجهيز وتحميل الملف التعليمي بنجاح!',
      close: 'إغلاق'
    }
  },
  en: {
    brandName: 'HECHAM ACADEMY',
    brandAr: 'Hecham Academy',
    taglineEn: 'Learn · Explore · Excel',
    taglineAr: 'Insightful Vision · Solid Knowledge',
    nav: {
      home: 'Home',
      physics: 'Physics',
      science: 'Science',
      assessments: 'Assessments',
      library: 'Digital Library',
      about: 'About',
      contact: 'Contact',
      switchLang: 'العربية',
      watchIntro: 'Replay Welcome Video'
    },
    splash: {
      welcomeCaption: 'HECHAM ACADEMY — A digital educational platform uniting scientific rigor, interactive learning, and modern technology.',
      enterBtn: 'Enter Academy',
      skipBtn: 'Skip Intro',
      unmute: 'Enable Sound',
      mute: 'Mute',
      replay: 'Replay'
    },
    home: {
      badge: 'Bilingual Digital Science Platform · Learn · Explore · Excel',
      heroTitle: 'Welcome to <span class="gold-accent">Hecham Academy</span>',
      heroSubtitle: 'Discover Science. Understand Nature. Experience Interactive Learning.',
      ctaPhysics: 'Explore Physics',
      ctaScience: 'Explore Science',
      ctaAssessments: 'Take Interactive Quiz',
      pillars: [
        { num: '01', name: 'Physics' },
        { num: '02', name: 'Science' },
        { num: '03', name: 'Interactive Learning' }
      ],
      holoTag: '3D Scientific Environment',
      holoTitle: 'Digital Knowledge Lab',
      holoSub: 'Structured lessons, precision scientific diagrams, equations, and auto-graded interactive assessments.',
      metrics: [
        { val: '4', label: 'Physics Grade Tiers' },
        { val: '4', label: 'Core Science Disciplines' },
        { val: '24+', label: 'Downloadable Study Files' },
        { val: '100%', label: 'Bilingual (AR / EN)' }
      ],
      tracksEyebrow: 'Core Academic Tracks',
      tracksTitle: 'Two Flagship Pillars Built for Mastery',
      tracksSubtitle: 'Explore structured Physics and Science curricula tailored for students, educators, and lifelong science learners.',
      physicsCardTitle: 'Physics Department',
      physicsCardDesc: 'Progressive pathways from Grade 10 to Advanced Physics: structured lessons, formulas & equations, accurate diagrams, worksheets, and interactive quizzes.',
      physicsPills: ['Grade 10', 'Grade 11', 'Grade 12', 'Advanced Physics'],
      scienceCardTitle: 'Science Department',
      scienceCardDesc: 'Comprehensive coverage across Biology, Chemistry, Physics, and Environmental Science with clean grade-level filtering.',
      sciencePills: ['Biology', 'Chemistry', 'Physics', 'Environmental Science'],
      enterSection: 'Enter Department',
      resourcesEyebrow: 'Latest Academic Resources',
      resourcesTitle: 'Worksheets, Presentations & Structured Guides',
      resourcesSubtitle: 'A growing curated library of downloadable files engineered for clarity and exam readiness.',
      viewAllLibrary: 'Open Digital Library',
      interactiveEyebrow: 'Interactive Learning Zone',
      interactiveTitle: 'Experiment with Physics Laws & Smart Assessments',
      interactiveSubtitle: 'Live Ohm’s Law simulator (V = I × R) demonstrating real-time relationships between voltage, resistance, current, and electrical power.',
      labTitle: 'Interactive Circuit Lab (Ohm’s Law)',
      voltageLabel: 'Voltage (V)',
      resistanceLabel: 'Resistance (R)',
      currentOut: 'Current (I)',
      powerOut: 'Power (P)',
      lampState: 'Luminosity',
      goAssessments: 'Explore Interactive Assessments'
    },
    physics: {
      badge: '01 · Primary Specialization',
      title: 'Physics Department',
      subtitle: 'Rigorous, well-structured physics modules organized by grade level and resource type — built for deep conceptual and mathematical fluency.',
      grades: [
        { id: 'all', label: 'All Levels' },
        { id: 'g10', label: 'Grade 10 Physics' },
        { id: 'g11', label: 'Grade 11 Physics' },
        { id: 'g12', label: 'Grade 12 Physics' },
        { id: 'advanced', label: 'Advanced Physics' }
      ],
      views: [
        { id: 'lessons', label: 'Lesson Explanations' },
        { id: 'equations', label: 'Laws & Equations' },
        { id: 'worksheets', label: 'Worksheets' },
        { id: 'quizzes', label: 'Interactive Quizzes' }
      ],
      openLesson: 'Open Full Lesson',
      objectives: 'Learning Objectives',
      explanation: 'Structured Scientific Explanation',
      diagram: 'Scientific Illustration',
      workedExample: 'Step-by-Step Worked Example',
      selfCheck: 'Quick Self-Assessment Check',
      downloads: 'Downloadable Lesson Materials',
      downloadBtn: 'Download File',
      correctMsg: 'Correct! Excellent conceptual grasp.',
      wrongMsg: 'Not quite right — review the scientific explanation below:'
    },
    science: {
      badge: '02 · Secondary Specialization',
      title: 'Science Department',
      subtitle: 'Explore Biology, Chemistry, Physics, and Environmental Science with dedicated grade-level selectors for effortless navigation.',
      allDomains: 'All Disciplines',
      gradeLabel: 'Filter by Grade Level:',
      allGrades: 'All Grades',
      grades: [
        { id: 'all', label: 'All Grades' },
        { id: 'g6', label: 'Grade 6' },
        { id: 'g7', label: 'Grade 7' },
        { id: 'g8', label: 'Grade 8' },
        { id: 'g9', label: 'Grade 9' }
      ],
      domains: [
        { id: 'biology', name: 'Biology', desc: 'Human body, cells, and vital biological systems' },
        { id: 'chemistry', name: 'Chemistry', desc: 'Atoms, elements, and chemical reactions' },
        { id: 'physics', name: 'Physics', desc: 'Motion, energy, and electricity' },
        { id: 'environment', name: 'Environmental Science', desc: 'Sustainability and biodiversity' }
      ],
      noResults: 'No lessons match the current filter. Try choosing another grade or showing all grades.'
    },
    library: {
      badge: 'Expandable Digital Archive',
      title: 'Digital Library',
      subtitle: 'Search and filter PDFs, PowerPoint decks, worksheets, summaries, exam reviews, and interactive learning activities.',
      searchPlaceholder: 'Search by title or topic...',
      allSubjects: 'All Subjects',
      allTypes: 'All File Types',
      allGrades: 'All Grades',
      types: {
        pdf: 'PDF Document',
        ppt: 'PowerPoint Deck',
        worksheet: 'Worksheet',
        summary: 'Summary Sheet',
        'exam-review': 'Exam Review',
        activity: 'Learning Activity'
      },
      preview: 'Preview Content',
      download: 'Download',
      resultsCount: 'files available',
      empty: 'No files match your search criteria.'
    },
    assessments: {
      badge: '03 · Interactive Learning & Smart Evaluation',
      title: 'Interactive Assessments',
      subtitle: 'Test your mastery with randomized question ordering, automatic grading, detailed scientific explanations, and performance reports.',
      shuffleLabel: 'Randomize Question Order',
      startQuiz: 'Start Assessment',
      questionsWord: 'questions',
      minutesWord: 'min',
      questionOf: 'Question',
      of: 'of',
      checkAnswer: 'Submit Answer',
      nextQuestion: 'Next Question',
      finishQuiz: 'View Performance Report',
      explanationTitle: 'Scientific Explanation:',
      reportTitle: 'Student Performance Report',
      scoreLabel: 'Final Score',
      correctAnswers: 'Correct Answers',
      timeSpent: 'Time Spent',
      skillBreakdown: 'Topic & Skill Breakdown',
      retryShuffled: 'Retake with New Random Order',
      backToList: 'Back to Assessments',
      printReport: 'Print / Save Report',
      roadmapTitle: 'Upcoming Assessment Platform Milestones',
      roadmapItems: [
        'Verified digital achievement certificates issued by Hecham Academy',
        'Student accounts with longitudinal progress tracking',
        'Dedicated Teacher Dashboard for class analytics and custom exams'
      ]
    },
    about: {
      badge: 'Academic Identity & Mission',
      title: 'About Hecham Academy',
      subtitle: 'An ambitious bilingual digital academy built to elevate Physics and Science education through clarity, precision, and interactive design.',
      storyTitle: 'Our Founding Story',
      storyText: 'Hecham Academy was born from a firm conviction that science is not mere memorization for exams, but the living language of nature. Starting from carefully crafted Physics and Science guides and digital worksheets, it evolved into a scalable bilingual learning platform blending academic elegance with accurate visual explanations and interactive assessment.',
      missionTitle: 'Educational Mission',
      missionText: 'To empower students, teachers, and science enthusiasts with trustworthy, structured learning experiences combining clear instruction, interactive visualization, and intelligent feedback.',
      visionTitle: 'Future Vision',
      visionText: 'To establish Hecham Academy (hechamacademy.com) as a premier Arabic and English destination for digital scientific education — expanding into virtual labs, student portals, teacher dashboards, and digital certification.',
      founderTitle: 'Founder Profile',
      founderName: 'Mr. Hecham — Founder of Hecham Academy',
      founderRole: 'Science & Physics Educator · Digital Curriculum Architect',
      founderBio: 'Dedicated to crafting an elevated educational experience where scientific rigor meets modern 3D visual clarity, making complex Physics and Science concepts intuitive and inspiring.',
      specialtiesTitle: 'Core Specializations & Pillars'
    },
    contact: {
      badge: 'Direct Academic Support',
      title: 'Contact Us',
      subtitle: 'We welcome student inquiries, teacher feedback, and educational collaboration requests.',
      nameLabel: 'Full Name',
      namePlaceholder: 'Enter your full name',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@example.com',
      roleLabel: 'Role',
      roles: ['Student', 'Teacher', 'Parent', 'Science Enthusiast'],
      subjectLabel: 'Subject',
      subjectPlaceholder: 'Question regarding a lesson, quiz, or resource',
      messageLabel: 'Message',
      messagePlaceholder: 'Write your message in detail...',
      submitBtn: 'Send Message',
      successToast: 'Your message has been received! The Hecham Academy team will respond shortly.',
      infoTitle: 'Official Channels',
      domainLabel: 'Official Domain',
      emailOfficial: 'Academic Email',
      hoursLabel: 'Support Hours',
      hoursVal: 'Sunday – Thursday · 9:00 AM – 6:00 PM'
    },
    footer: {
      desc: 'A digital educational platform combining scientific knowledge, interactive learning, and modern technologies in Physics and Science.',
      colPlatform: 'Platform',
      colSpecialties: 'Specializations',
      colConnect: 'Connect & Language',
      replayIntro: 'Replay Welcome Video',
      copyright: '© 2026 HECHAM ACADEMY. All rights reserved.'
    },
    common: {
      downloadedToast: 'Educational file prepared and downloaded!',
      close: 'Close'
    }
  }
};

  // ---- src\data\physicsData.js ----
/**
 * Physics Department Bilingual Curriculum Data
 * Uses natural stacked-fraction mathematical notation via MathFormat helpers.
 */

const PHYSICS_LESSONS = [
  {
    id: 'phys-g10-kinematics',
    grade: 'g10',
    gradeLabel: { ar: 'الصف العاشر', en: 'Grade 10' },
    unit: { ar: 'الميكانيكا والحركة', en: 'Mechanics & Motion' },
    duration: { ar: '25 دقيقة', en: '25 min' },
    diagramKey: 'kinematics',
    title: {
      ar: 'الحركة بتسارع ثابت ومعادلات الحركة الخطية',
      en: 'Uniformly Accelerated Motion & Kinematic Equations'
    },
    summary: {
      ar: 'فهم العلاقة بين الإزاحة والسرعة الابتدائية والنهائية والتسارع المنتظم، مع تطبيقات بيانية وحسابية.',
      en: 'Understand the relationships between displacement, initial/final velocity, and uniform acceleration with graphical and analytical applications.'
    },
    objectives: {
      ar: [
        'التمييز الدقيق بين السرعة القياسية والسرعة المتجهة والتسارع المنتظم.',
        'تطبيق معادلات الحركة الثلاث لحل مسائل الحركة في خط مستقيم.',
        'تفسير منحنى (السرعة - الزمن) لحساب التسارع والإزاحة بيانياً.'
      ],
      en: [
        'Distinguish precisely between speed, velocity, and constant acceleration.',
        'Apply the three primary kinematic equations to straight-line motion problems.',
        'Interpret velocity-time graphs to determine acceleration (slope) and displacement (area).'
      ]
    },
    explanation: {
      ar: [
        `عندما يتحرك جسم في خط مستقيم بتسارع ثابت (${v('a')})، فإن سرعته تتغير بمقدار متساوٍ في كل ثانية. يُعرَّف التسارع بأنه المعدل الزمني لتغير السرعة المتجهة: ${math(`${v('a')} = ${frac(`${v('v')} − ${v('v', '0')}`, v('t'))}`, true)}`,
        `يمثل ميل منحنى (السرعة - الزمن) قيمة التسارع، بينما تمثل المساحة المحصورة تحت المنحنى مقدار الإزاحة الكلية (${math(`Δ${v('x')} = ${v('v', '0')}${v('t')} + ${frac('1', '2')}${v('a')}${v('t', '', '2')}`, true)}) التي قطعها الجسم خلال الفترة الزمنية.`,
        `كما تربط المعادلة المستقلة عن الزمن بين السرعتين والتسارع والإزاحة: ${math(`${v('v', '', '2')} = ${v('v', '0', '2')} + 2${v('a')}Δ${v('x')}`, true)}.`
      ],
      en: [
        `When an object moves along a straight line with constant acceleration (${v('a')}), its velocity changes by equal increments every second: ${math(`${v('a')} = ${frac(`${v('v')} − ${v('v', '0')}`, v('t'))}`, true)}`,
        `On a velocity–time graph, the slope represents constant acceleration, while the area beneath the curve equals net displacement: ${math(`Δ${v('x')} = ${v('v', '0')}${v('t')} + ${frac('1', '2')}${v('a')}${v('t', '', '2')}`, true)}`,
        `When time is unknown, use the time-independent kinematic identity: ${math(`${v('v', '', '2')} = ${v('v', '0', '2')} + 2${v('a')}Δ${v('x')}`, true)}.`
      ]
    },
    workedExample: {
      ar: {
        problem: `انطلقت سيارة سباق من السكون (${math(`${v('v', '0')} = 0 m/s`, true)}) بتسارع منتظم مقداره ${math(`4 ${frac('m', 's<sup>2</sup>')}`, true)} لمدة 6 ثوانٍ. احسب سرعتها النهائية والإزاحة المقطوعة.`,
        steps: [
          `المعطيات: ${math(`${v('v', '0')} = 0`, true)}، ${math(`${v('a')} = 4 ${frac('m', 's<sup>2</sup>')}`, true)}، ${math(`${v('t')} = 6 s`, true)}.`,
          `حساب السرعة النهائية: ${math(`${v('v')} = ${v('v', '0')} + ${v('a')}${v('t')} = 0 + (4)(6) = 24 ${frac('m', 's')}`, true)}`,
          `حساب الإزاحة: ${math(`Δ${v('x')} = ${v('v', '0')}${v('t')} + ${frac('1', '2')}${v('a')}${v('t', '', '2')} = 0 + ${frac('1', '2')}(4)(6<sup>2</sup>) = 72 m`, true)}`
        ],
        answer: `السرعة النهائية = ${math(`24 ${frac('m', 's')}`, true)}، والإزاحة الكلية = ${math('72 m', true)}.`
      },
      en: {
        problem: `A race car accelerates uniformly from rest (${math(`${v('v', '0')} = 0`, true)}) at ${math(`4 ${frac('m', 's<sup>2</sup>')}`, true)} for 6 seconds. Find its final velocity and total displacement.`,
        steps: [
          `Given: ${math(`${v('v', '0')} = 0`, true)}, ${math(`${v('a')} = 4 ${frac('m', 's<sup>2</sup>')}`, true)}, ${math(`${v('t')} = 6 s`, true)}.`,
          `Final velocity: ${math(`${v('v')} = ${v('v', '0')} + ${v('a')}${v('t')} = 0 + (4)(6) = 24 ${frac('m', 's')}`, true)}`,
          `Displacement: ${math(`Δ${v('x')} = ${v('v', '0')}${v('t')} + ${frac('1', '2')}${v('a')}${v('t', '', '2')} = 0 + ${frac('1', '2')}(4)(6<sup>2</sup>) = 72 m`, true)}`
        ],
        answer: `Final velocity = ${math(`24 ${frac('m', 's')}`, true)}; Total displacement = ${math('72 m', true)}.`
      }
    },
    selfCheck: {
      question: {
        ar: 'ما الذي تمثله المساحة المحصورة تحت منحنى (السرعة - الزمن)؟',
        en: 'What physical quantity is represented by the area under a velocity–time graph?'
      },
      options: {
        ar: ['التسارع اللحظي', 'الإزاحة المقطوعة', 'القوة المحصلة', 'الكتلة'],
        en: ['Instantaneous acceleration', 'Displacement', 'Net force', 'Mass']
      },
      correctIndex: 1,
      explanation: {
        ar: `المساحة تحت منحنى السرعة والزمن تساوي تكامل السرعة بالنسبة للزمن، وهو ما يمثل الإزاحة (${math(`Δ${v('x')}`, true)}).`,
        en: `The area under a velocity–time graph integrates velocity over time, giving displacement (${math(`Δ${v('x')}`, true)}).`
      }
    },
    downloads: [
      { title: { ar: 'ملخص معادلات الحركة الخطية (PDF)', en: 'Kinematic Equations Summary Sheet (PDF)' }, fileName: 'HechamAcademy-G10-Kinematics-Summary.txt', size: '1.2 MB' },
      { title: { ar: 'ورقة عمل تدريبية مع الحلول النموذجية', en: 'Practice Worksheet with Worked Solutions' }, fileName: 'HechamAcademy-G10-Kinematics-Worksheet.txt', size: '860 KB' }
    ]
  },
  {
    id: 'phys-g11-newton',
    grade: 'g11',
    gradeLabel: { ar: 'الصف الحادي عشر', en: 'Grade 11' },
    unit: { ar: 'الديناميكا وقوانين نيوتن', en: 'Dynamics & Newton’s Laws' },
    duration: { ar: '30 دقيقة', en: '30 min' },
    diagramKey: 'inclined-plane',
    title: {
      ar: 'تحليل القوى على المستوى المائل وقانون نيوتن الثاني',
      en: 'Force Analysis on an Inclined Plane & Newton’s Second Law'
    },
    summary: {
      ar: 'رسم مخطط الجسم الحر، تحليل متجه الوزن إلى مركبتين متعامدتين، وحساب التسارع بوجود الاحتكاك.',
      en: 'Construct free-body diagrams, resolve weight into perpendicular components, and compute acceleration with friction.'
    },
    objectives: {
      ar: [
        'رسم مخطط الجسم الحر (FBD) بدقة لجميع القوى المؤثرة على جسم فوق سطح مائل.',
        'تحليل قوة الوزن (mg) إلى مركبة موازية للسطح (mg sin θ) ومركبة عمودية (mg cos θ).',
        'تطبيق قانون نيوتن الثاني لحساب القوة العمودية والتسارع.'
      ],
      en: [
        'Construct accurate Free-Body Diagrams (FBD) for objects on inclined planes.',
        'Resolve gravitational weight (mg) into parallel (mg sin θ) and perpendicular (mg cos θ) components.',
        'Apply Newton’s Second Law to calculate normal force and acceleration.'
      ]
    },
    explanation: {
      ar: [
        `عند وضع جسم كتلته ${v('m')} على مستوى مائل بزاوية θ عن الأفق، تتحلل قوة الجاذبية (${math(`${v('W')} = ${v('m')}${v('g')}`, true)}) إلى مركبة موازية للسطح (${math(`${v('m')}${v('g')} sin θ`, true)}) ومركبة عمودية تتزن مع القوة العمودية (${math(`${v('N')} = ${v('m')}${v('g')} cos θ`, true)}).`,
        `بوجود احتكاك حركي (${math(`${v('f', 'k')} = μ<sub>k</sub>${v('N')}`, true)})، يُحسب التسارع من قانون نيوتن الثاني: ${math(`${v('a')} = ${frac(`Σ${v('F', 'x')}`, v('m'))} = ${frac(`${v('m')}${v('g')} sin θ − μ<sub>k</sub>${v('m')}${v('g')} cos θ`, v('m'))} = ${v('g')}(sin θ − μ<sub>k</sub> cos θ)`, true)}.`
      ],
      en: [
        `For a mass ${v('m')} on a plane inclined at angle θ, weight (${math(`${v('W')} = ${v('m')}${v('g')}`, true)}) resolves into ${math(`${v('m')}${v('g')} sin θ`, true)} parallel to the slope and ${math(`${v('N')} = ${v('m')}${v('g')} cos θ`, true)} perpendicular to it.`,
        `With kinetic friction (${math(`${v('f', 'k')} = μ<sub>k</sub>${v('N')}`, true)}), Newton’s Second Law yields: ${math(`${v('a')} = ${frac(`Σ${v('F', 'x')}`, v('m'))} = ${v('g')}(sin θ − μ<sub>k</sub> cos θ)`, true)}.`
      ]
    },
    workedExample: {
      ar: {
        problem: `ينزلق صندوق كتلته 5 kg على سطح مائل أملس زاويته 30°. احسب القوة العمودية وتسارع الصندوق (اعتبر ${math(`${v('g')} = 9.8 ${frac('m', 's<sup>2</sup>')}`, true)}).`,
        steps: [
          `القوة العمودية: ${math(`${v('N')} = ${v('m')}${v('g')} cos 30° = 5 × 9.8 × 0.866 ≈ 42.4 N`, true)}`,
          `القوة الموازية للمستوى: ${math(`Σ${v('F', 'x')} = ${v('m')}${v('g')} sin 30° = 5 × 9.8 × ${frac('1', '2')} = 24.5 N`, true)}`,
          `التسارع: ${math(`${v('a')} = ${frac(`Σ${v('F', 'x')}`, v('m'))} = ${frac('24.5', '5')} = 4.9 ${frac('m', 's<sup>2</sup>')}`, true)}`
        ],
        answer: `القوة العمودية ≈ 42.4 N، والتسارع = ${math(`4.9 ${frac('m', 's<sup>2</sup>')}`, true)}.`
      },
      en: {
        problem: `A 5 kg crate slides down a frictionless 30° incline. Calculate the normal force and acceleration (${math(`${v('g')} = 9.8 ${frac('m', 's<sup>2</sup>')}`, true)}).`,
        steps: [
          `Normal force: ${math(`${v('N')} = ${v('m')}${v('g')} cos 30° = 5 × 9.8 × 0.866 ≈ 42.4 N`, true)}`,
          `Net force along incline: ${math(`Σ${v('F', 'x')} = ${v('m')}${v('g')} sin 30° = 5 × 9.8 × ${frac('1', '2')} = 24.5 N`, true)}`,
          `Acceleration: ${math(`${v('a')} = ${frac(`Σ${v('F', 'x')}`, v('m'))} = ${frac('24.5', '5')} = 4.9 ${frac('m', 's<sup>2</sup>')}`, true)}`
        ],
        answer: `Normal Force ≈ 42.4 N; Acceleration = ${math(`4.9 ${frac('m', 's<sup>2</sup>')}`, true)}.`
      }
    },
    selfCheck: {
      question: {
        ar: 'إذا زادت زاوية ميل السطح (θ) من 20° إلى 45°، فماذا يحدث لمقدار القوة العمودية (N)؟',
        en: 'If the incline angle θ increases from 20° to 45°, what happens to the normal force N?'
      },
      options: {
        ar: ['تزداد القوة العمودية', 'تقل القوة العمودية', 'تبقى ثابتة', 'تصبح صفراً فوراً'],
        en: ['It increases', 'It decreases', 'It remains constant', 'It drops immediately to zero']
      },
      correctIndex: 1,
      explanation: {
        ar: `لأن ${math(`${v('N')} = ${v('m')}${v('g')} cos θ`, true)}، ومع زيادة الزاوية θ بين 0° و 90° تتناقص قيمة cos θ، وبالتالي تقل القوة العمودية.`,
        en: `Since ${math(`${v('N')} = ${v('m')}${v('g')} cos θ`, true)}, increasing θ toward 90° reduces cos θ, so the normal force decreases.`
      }
    },
    downloads: [
      { title: { ar: 'دليل رسم مخطط الجسم الحر (PDF)', en: 'Free-Body Diagram Visual Guide (PDF)' }, fileName: 'HechamAcademy-G11-Newton-FBD.txt', size: '1.8 MB' }
    ]
  },
  {
    id: 'phys-g12-em',
    grade: 'g12',
    gradeLabel: { ar: 'الصف الثاني عشر', en: 'Grade 12' },
    unit: { ar: 'الكهرباء والمغناطيسية', en: 'Electricity & Magnetism' },
    duration: { ar: '35 دقيقة', en: '35 min' },
    diagramKey: 'electric-field',
    title: {
      ar: 'المجال الكهربائي وخطوط القوة وثنائي القطب الكهربائي',
      en: 'Electric Fields, Field Lines & Electric Dipoles'
    },
    summary: {
      ar: 'دراسة شدة المجال الكهربائي الناتج عن الشحنات النقطية، مبدأ التراكب، وخصائص خطوط المجال الكهربائي.',
      en: 'Analyze electric field intensity from point charges, the superposition principle, and electric field line geometry.'
    },
    objectives: {
      ar: [
        'تعريف شدة المجال الكهربائي (E) ووحدة قياسه (N/C أو V/m).',
        'رسم وتفسير خطوط المجال الكهربائي حول شحنة مفردة وثنائي قطب كهربائي.',
        'حساب المجال المحصل عند نقطة باستخدام قانون كولوم ومبدأ التراكب.'
      ],
      en: [
        'Define electric field intensity (E) and its SI units (N/C or V/m).',
        'Sketch and interpret field lines around isolated point charges and dipoles.',
        'Compute net electric fields via Coulomb’s Law and vector superposition.'
      ]
    },
    explanation: {
      ar: [
        `المجال الكهربائي هو الحيز المحيط بالشحنة الذي تظهر فيه آثار قوتها على شحنة اختبار موجبة (${math(v('q', '0'), true)})، ويُعطى بالعلاقة: ${math(`${v('E')} = ${frac(v('F'), v('q', '0'))} = ${frac(`${v('k')} · |${v('Q')}|`, v('r', '', '2'))}`, true)}`,
        'تخرج خطوط المجال الكهربائي من الشحنة الموجبة وتدخل إلى الشحنة السالبة، ولا تتقاطع أبداً؛ وكثافة الخطوط في منطقة ما تدل على شدة المجال فيها.',
        'عند وجود عدة شحنات نقطية، نجد المجال الكلي عند أي نقطة عن طريق الجمع المتجهي للمجالات الفردية (مبدأ التراكب).'
      ],
      en: [
        `An electric field is the region surrounding a charge where a positive test charge (${math(v('q', '0'), true)}) experiences an electrostatic force: ${math(`${v('E')} = ${frac(v('F'), v('q', '0'))} = ${frac(`${v('k')} · |${v('Q')}|`, v('r', '', '2'))}`, true)}`,
        'Electric field lines originate on positive charges and terminate on negative charges. They never cross, and line density is proportional to field strength.',
        'For multiple charges, the resultant electric field at any point is the vector sum of individual fields (superposition principle).'
      ]
    },
    workedExample: {
      ar: {
        problem: `احسب شدة المجال الكهربائي على بُعد 0.3 m من شحنة نقطية موجبة مقدارها +4 μC في الفراغ (${math(`${v('k')} = 8.99 × 10<sup>9</sup> ${frac('N·m<sup>2</sup>', 'C<sup>2</sup>')}`, true)}).`,
        steps: [
          `تحويل الشحنة: ${math(`${v('Q')} = 4 × 10<sup>−6</sup> C`, true)}، المسافة ${math(`${v('r')} = 0.3 m`, true)}.`,
          `تطبيق القانون: ${math(`${v('E')} = ${frac('8.99 × 10<sup>9</sup> × 4 × 10<sup>−6</sup>', '(0.3)<sup>2</sup>')}`, true)}`,
          `الناتج: ${math(`${v('E')} = ${frac('35960', '0.09')} ≈ 4.0 × 10<sup>5</sup> ${frac('N', 'C')}`, true)} (مبتعداً عن الشحنة الموجبة).`
        ],
        answer: `${math(`${v('E')} ≈ 4.0 × 10<sup>5</sup> ${frac('N', 'C')}`, true)} باتجاه الخارج من الشحنة.`
      },
      en: {
        problem: `Calculate the electric field magnitude 0.3 m from a +4 μC point charge in vacuum (${math(`${v('k')} = 8.99 × 10<sup>9</sup> ${frac('N·m<sup>2</sup>', 'C<sup>2</sup>')}`, true)}).`,
        steps: [
          `Convert charge: ${math(`${v('Q')} = 4 × 10<sup>−6</sup> C`, true)}, distance ${math(`${v('r')} = 0.3 m`, true)}.`,
          `Apply formula: ${math(`${v('E')} = ${frac('8.99 × 10<sup>9</sup> × 4 × 10<sup>−6</sup>', '(0.3)<sup>2</sup>')}`, true)}`,
          `Compute: ${math(`${v('E')} = ${frac('35960', '0.09')} ≈ 4.0 × 10<sup>5</sup> ${frac('N', 'C')}`, true)} (radially outward).`
        ],
        answer: `${math(`${v('E')} ≈ 4.0 × 10<sup>5</sup> ${frac('N', 'C')}`, true)} directed radially outward.`
      }
    },
    selfCheck: {
      question: {
        ar: 'إذا تضاعفت المسافة (r) عن شحنة نقطية إلى مثليها، فإن شدة المجال الكهربائي:',
        en: 'If the distance r from a point charge is doubled, the electric field magnitude becomes:'
      },
      options: {
        ar: ['تقل إلى النصف', 'تقل إلى الربع', 'تتضاعف مرتين', 'تبقى كما هي'],
        en: ['Half as strong', 'One-fourth as strong', 'Twice as strong', 'Unchanged']
      },
      correctIndex: 1,
      explanation: {
        ar: `يتناسب المجال الكهربائي عكسياً مع مربع المسافة (${math(`${v('E')} ∝ ${frac('1', v('r', '', '2'))}`, true)})، لذا مضاعفة r تجعل المجال يقل إلى ${math(frac('1', '4'), true)} قيمته.`,
        en: `Electric field obeys the inverse-square law (${math(`${v('E')} ∝ ${frac('1', v('r', '', '2'))}`, true)}); doubling r reduces E to ${math(frac('1', '4'), true)} its original value.`
      }
    },
    downloads: [
      { title: { ar: 'ملزمة الكهرباء الساكنة والمجال الكهربائي (PDF)', en: 'Electrostatics & Electric Field Notes (PDF)' }, fileName: 'HechamAcademy-G12-ElectricField.txt', size: '2.4 MB' }
    ]
  },
  {
    id: 'phys-adv-quantum',
    grade: 'advanced',
    gradeLabel: { ar: 'الفيزياء المتقدمة', en: 'Advanced Physics' },
    unit: { ar: 'فيزياء الكم والذرة', en: 'Quantum & Atomic Physics' },
    duration: { ar: '40 دقيقة', en: '40 min' },
    diagramKey: 'quantum-atom',
    title: {
      ar: 'الظاهرة الكهروضوئية وتكميم الطاقة (معادلة أينشتاين)',
      en: 'The Photoelectric Effect & Energy Quantization'
    },
    summary: {
      ar: 'تفسير انبعاث الإلكترونات من أسطح الفلزات باستخدام فوتونات الضوء، تردد العتبة، واقتران الشغل.',
      en: 'Explain electron emission via light quanta (photons), threshold frequency, work function, and kinetic energy limits.'
    },
    objectives: {
      ar: [
        'بيان عجز الفيزياء الكلاسيكية عن تفسير الظاهرة الكهروضوئية.',
        'تطبيق معادلة أينشتاين الكهروضوئية بدقة.',
        'حساب تردد العتبة وطول موجة العتبة وجهد الإيقاف لفلزات مختلفة.'
      ],
      en: [
        'Explain why classical wave theory failed to predict photoelectric cutoff frequencies.',
        'Apply Einstein’s photoelectric equation accurately.',
        'Calculate threshold frequency, cutoff wavelength, and stopping potential.'
      ]
    },
    explanation: {
      ar: [
        `اقترح أينشتاين أن الضوء يتكون من كمّات طاقة (فوتونات) طاقة كل منها: ${math(`${v('E')} = ${v('h')}${v('f')} = ${frac(`${v('h')}${v('c')}`, 'λ')}`, true)}.`,
        `يتحرر الإلكترون فقط إذا فاقت طاقة الفوتون اقتران الشغل (${math('Φ', true)})، وتعطى الطاقة الحركية العظمى بالمعادلة: ${math(`${v('K', 'max')} = ${v('h')}${v('f')} − Φ`, true)}، كما يُحسب تردد العتبة بالعلاقة: ${math(`${v('f', '0')} = ${frac('Φ', v('h'))}`, true)}.`,
        `ويُحدد جهد الإيقاف بالعلاقة: ${math(`${v('V', 'stop')} = ${frac(v('K', 'max'), v('e'))}`, true)}.`
      ],
      en: [
        `Einstein proposed that light carries energy in discrete photons, each with energy: ${math(`${v('E')} = ${v('h')}${v('f')} = ${frac(`${v('h')}${v('c')}`, 'λ')}`, true)}.`,
        `An electron escapes only when photon energy exceeds the work function (${math('Φ', true)}), yielding: ${math(`${v('K', 'max')} = ${v('h')}${v('f')} − Φ`, true)} and threshold frequency ${math(`${v('f', '0')} = ${frac('Φ', v('h'))}`, true)}.`,
        `Stopping potential is given directly by: ${math(`${v('V', 'stop')} = ${frac(v('K', 'max'), v('e'))}`, true)}.`
      ]
    },
    workedExample: {
      ar: {
        problem: `سقط ضوء طاقة فوتونه 4.5 eV على سطح فلز اقتران شغله Φ = 2.3 eV. احسب الطاقة الحركية العظمى وجهد الإيقاف.`,
        steps: [
          `تطبيق معادلة أينشتاين: ${math(`${v('K', 'max')} = ${v('E', 'photon')} − Φ = 4.5 − 2.3 = 2.2 eV`, true)}`,
          `حساب جهد الإيقاف: ${math(`${v('V', 'stop')} = ${frac(v('K', 'max'), v('e'))} = ${frac('2.2 eV', 'e')} = 2.2 V`, true)}`
        ],
        answer: `${math(`${v('K', 'max')} = 2.2 eV`, true)}، وجهد الإيقاف = ${math('2.2 V', true)}.`
      },
      en: {
        problem: `Photons of energy 4.5 eV strike a metal with work function Φ = 2.3 eV. Find maximum kinetic energy and stopping potential.`,
        steps: [
          `Apply Einstein’s equation: ${math(`${v('K', 'max')} = ${v('E', 'photon')} − Φ = 4.5 − 2.3 = 2.2 eV`, true)}`,
          `Stopping potential: ${math(`${v('V', 'stop')} = ${frac(v('K', 'max'), v('e'))} = ${frac('2.2 eV', 'e')} = 2.2 V`, true)}`
        ],
        answer: `${math(`${v('K', 'max')} = 2.2 eV`, true)}; Stopping potential = ${math('2.2 V', true)}.`
      }
    },
    selfCheck: {
      question: {
        ar: 'ما العامل الذي يحدد الطاقة الحركية العظمى للإلكترونات المنبعثة في الظاهرة الكهروضوئية؟',
        en: 'Which property of incident light determines the maximum kinetic energy of emitted photoelectrons?'
      },
      options: {
        ar: ['شدة الضوء فقط', 'تردد الضوء الساقط ونوع الفلز', 'مساحة سطح الفلز', 'زمن التعرض للضوء'],
        en: ['Light intensity alone', 'Incident frequency and metal work function', 'Surface area of metal', 'Exposure duration']
      },
      correctIndex: 1,
      explanation: {
        ar: `وفق معادلة ${math(`${v('K', 'max')} = ${v('h')}${v('f')} − Φ`, true)}، تتحدد الطاقة الحركية العظمى بتردد الضوء (${v('f')}) واقتران شغل الفلز (Φ).`,
        en: `By ${math(`${v('K', 'max')} = ${v('h')}${v('f')} − Φ`, true)}, maximum kinetic energy is governed strictly by light frequency (${v('f')}) and the metal’s work function (Φ).`
      }
    },
    downloads: [
      { title: { ar: 'مراجعة الفيزياء الحديثة والكم (PDF)', en: 'Modern & Quantum Physics Master Sheet (PDF)' }, fileName: 'HechamAcademy-Adv-Quantum.txt', size: '3.1 MB' }
    ]
  }
];

const PHYSICS_EQUATIONS = [
  {
    grade: 'g10',
    formula: math(`${v('a')} = ${frac(`${v('v')} − ${v('v', '0')}`, v('t'))}`),
    name: { ar: 'معادلة التسارع المنتظم', en: 'Uniform Acceleration Equation' },
    vars: { ar: 'a: التسارع (m/s²) · v: السرعة النهائية · v₀: السرعة الابتدائية · t: الزمن (s)', en: 'a: acceleration (m/s²) · v: final velocity · v₀: initial velocity · t: time (s)' }
  },
  {
    grade: 'g10',
    formula: math(`Δ${v('x')} = ${v('v', '0')}${v('t')} + ${frac('1', '2')}${v('a')}${v('t', '', '2')}`),
    name: { ar: 'معادلة الإزاحة والتسارع', en: 'Kinematic Displacement Equation' },
    vars: { ar: 'Δx: الإزاحة (m) · v₀: السرعة الابتدائية · a: التسارع (m/s²) · t: الزمن (s)', en: 'Δx: displacement (m) · v₀: initial velocity · a: acceleration · t: time (s)' }
  },
  {
    grade: 'g11',
    formula: `${math(`Σ${v('F')} = ${v('m')} · ${v('a')}`)}<span class="math-sep"></span>${math(`${v('a')} = ${frac(`Σ${v('F')}`, v('m'))}`)}`,
    name: { ar: 'قانون نيوتن الثاني للحركة', en: 'Newton’s Second Law of Motion' },
    vars: { ar: 'ΣF: القوة المحصلة (N) · m: الكتلة (kg) · a: التسارع (m/s²)', en: 'ΣF: net force (N) · m: mass (kg) · a: acceleration (m/s²)' }
  },
  {
    grade: 'g11',
    formula: `${math(`${v('W')} = ${v('F')} · ${v('d')} · cos θ`)}<span class="math-sep"></span>${math(`${v('P')} = ${frac(v('W'), v('t'))}`)}`,
    name: { ar: 'الشغل والقدرة الميكانيكية', en: 'Mechanical Work & Power' },
    vars: { ar: 'W: الشغل (J) · F: القوة (N) · d: الإزاحة (m) · P: القدرة (W)', en: 'W: work (J) · F: force (N) · d: displacement (m) · P: power (W)' }
  },
  {
    grade: 'g12',
    formula: math(`${v('E')} = ${frac(v('F'), v('q', '0'))} = ${frac(`${v('k')} · |${v('Q')}|`, v('r', '', '2'))}`),
    name: { ar: 'شدة المجال الكهربائي لشحنة نقطية', en: 'Point Charge Electric Field' },
    vars: { ar: 'E: المجال (N/C) · k: ثابت كولوم · Q: الشحنة (C) · r: المسافة (m)', en: 'E: field (N/C) · k: Coulomb constant · Q: charge (C) · r: distance (m)' }
  },
  {
    grade: 'g12',
    formula: `${math(`${v('I')} = ${frac(v('V'), v('R'))}`)}<span class="math-sep"></span>${math(`${v('P')} = ${v('V')} · ${v('I')} = ${frac(v('V', '', '2'), v('R'))}`)}`,
    name: { ar: 'قانون أوم والقدرة الكهربائية', en: 'Ohm’s Law & Electric Power' },
    vars: { ar: 'V: فرق الجهد (V) · I: شدة التيار (A) · R: المقاومة (Ω) · P: القدرة (W)', en: 'V: voltage (V) · I: current (A) · R: resistance (Ω) · P: power (W)' }
  },
  {
    grade: 'advanced',
    formula: `${math(`${v('K', 'max')} = ${v('h')}${v('f')} − Φ`)}<span class="math-sep"></span>${math(`${v('V', 'stop')} = ${frac(v('K', 'max'), v('e'))}`)}`,
    name: { ar: 'معادلة أينشتاين الكهروضوئية وجهد الإيقاف', en: 'Einstein’s Photoelectric Equation & Stopping Potential' },
    vars: { ar: 'h: ثابت بلانك · f: التردد (Hz) · Φ: اقتران الشغل · e: شحنة الإلكترون', en: 'h: Planck’s constant · f: frequency (Hz) · Φ: work function · e: electron charge' }
  },
  {
    grade: 'advanced',
    formula: math(`λ = ${frac(v('h'), `${v('m')} · ${v('v')}`)} = ${frac(v('h'), v('p'))}`),
    name: { ar: 'طول موجة دي برولي للمادة', en: 'de Broglie Matter Wavelength' },
    vars: { ar: 'λ: الطول الموجي (m) · h: ثابت بلانك · m: الكتلة (kg) · p: الزخم الخطي', en: 'λ: wavelength (m) · h: Planck’s constant · m: mass (kg) · p: momentum' }
  }
];

  // ---- src\data\scienceData.js ----
/**
 * Science Department Bilingual Data
 * 4 Disciplines: Biology, Chemistry, Physics, Environmental Science
 * Independent Grade Level filtering: Grades 6, 7, 8, 9
 */

const SCIENCE_LESSONS = [
  {
    id: 'sci-bio-cell',
    domain: 'biology',
    grade: 'g7',
    gradeLabel: { ar: 'الصف السابع', en: 'Grade 7' },
    diagramKey: 'animal-cell',
    title: {
      ar: 'بنية الخلية الحيوانية ووظائف العضيات الحيوية',
      en: 'Animal Cell Architecture & Organelle Functions'
    },
    summary: {
      ar: 'تعرف على النواة والميتوكوندريا والغشاء البلازمي والشبكة الإندوبلازمية وكيفية تكاملها لإدامة الحياة.',
      en: 'Explore the nucleus, mitochondria, plasma membrane, and endoplasmic reticulum working in concert to sustain life.'
    },
    objectives: {
      ar: [
        'تحديد العضيات الأساسية داخل الخلية الحيوانية على الرسم العلمي.',
        'شرح دور الميتوكوندريا في إنتاج الطاقة الخلوية (ATP).',
        'المقارنة بين وظيفة الغشاء البلازمي والجدار الخلوي.'
      ],
      en: [
        'Identify major organelles inside an animal cell diagram.',
        'Explain the role of mitochondria in cellular ATP energy production.',
        'Compare selective permeability of the plasma membrane with plant cell walls.'
      ]
    },
    explanation: {
      ar: [
        'الخلية هي الوحدة البنائية والوظيفية الأساسية في جميع الكائنات الحية. يحيط بالخلية الحيوانية غشاء بلازمي شبه منفذ ينظم دخول الغذاء وخروج الفضلات.',
        'تعمل النواة بوصفها مركز التحكم، إذ تحتوي على المادة الوراثية (DNA) التي توجّه بناء البروتينات وانقسام الخلية.',
        'تقوم الميتوكوندريا بعملية التنفس الخلوي لتحويل الجلوكوز والأكسجين إلى جزيئات طاقة (ATP) تغذي كافة أنشطة الخلية.'
      ],
      en: [
        'The cell is the fundamental structural and functional unit of life. Its selectively permeable plasma membrane regulates nutrient intake and waste removal.',
        'The nucleus acts as the genetic command center housing DNA, directing protein synthesis and cell division.',
        'Mitochondria perform aerobic cellular respiration, converting glucose and oxygen into ATP molecules that power cellular work.'
      ]
    },
    workedExample: {
      ar: {
        problem: 'لماذا تحتوي خلايا عضلة القلب على أعداد هائلة من الميتوكوندريا مقارنة بخلايا الجلد؟',
        steps: [
          'تنقبض عضلة القلب باستمرار دون توقف طوال حياة الإنسان.',
          'يتطلب هذا الانقباض المستمر إمداداً هائلاً ومتواصلاً من الطاقة الكيميائية (ATP).',
          'بما أن الميتوكوندريا هي مصانع إنتاج ATP، فإن كثافتها ترتفع في الخلايا عالية النشاط.'
        ],
        answer: 'لتلبية الطلب المرتفع والمستمر على الطاقة (ATP) اللازمة لضخ الدم.'
      },
      en: {
        problem: 'Why do cardiac muscle cells contain far more mitochondria than skin cells?',
        steps: [
          'Cardiac muscle contracts rhythmically and continuously throughout life.',
          'Sustained contraction demands a constant, high supply of chemical energy (ATP).',
          'Because mitochondria synthesize ATP, metabolically active cells require high mitochondrial density.'
        ],
        answer: 'To meet the continuous, high ATP demand required to pump blood.'
      }
    },
    selfCheck: {
      question: { ar: 'أي عضيّة تُعرف بمركز إنتاج الطاقة (ATP) في الخلية؟', en: 'Which organelle is responsible for producing cellular ATP energy?' },
      options: {
        ar: ['جهاز جولجي', 'الميتوكوندريا', 'الفجوة العصارية', 'الليسوسوم'],
        en: ['Golgi apparatus', 'Mitochondria', 'Vacuole', 'Lysosome']
      },
      correctIndex: 1,
      explanation: {
        ar: 'الميتوكوندريا هي المسؤولة عن التنفس الخلوي وإنتاج جزيئات الطاقة (ATP).',
        en: 'Mitochondria carry out cellular respiration to generate ATP.'
      }
    },
    downloads: [
      { title: { ar: 'ملصق تشريحي للخلية الحيوانية (PDF)', en: 'Labeled Animal Cell Reference Sheet (PDF)' }, fileName: 'HechamAcademy-Bio-Cell.txt', size: '1.5 MB' }
    ]
  },
  {
    id: 'sci-chem-atoms',
    domain: 'chemistry',
    grade: 'g8',
    gradeLabel: { ar: 'الصف الثامن', en: 'Grade 8' },
    diagramKey: 'quantum-atom',
    title: {
      ar: 'التركيب الذري، التوزيع الإلكتروني، والروابط الكيميائية',
      en: 'Atomic Structure, Electron Shells & Chemical Bonding'
    },
    summary: {
      ar: 'فهم البروتونات والنيوترونات والإلكترونات، وكيف تحدد إلكترونات التكافؤ سلوك العنصر وتفاعلاته.',
      en: 'Master protons, neutrons, electrons, and how valence electrons govern periodic reactivity and bonding.'
    },
    objectives: {
      ar: [
        'حساب العدد الذري والعدد الكتلي لأي عنصر في الجدول الدوري.',
        'توزيع الإلكترونات على مستويات الطاقة الأساسية (2, 8, 8).',
        'التمييز بين الرابطة الأيونية والرابطة التساهمية.'
      ],
      en: [
        'Determine atomic number and mass number from periodic notation.',
        'Write electron shell configurations for the first 20 elements.',
        'Differentiate ionic electron transfer from covalent electron sharing.'
      ]
    },
    explanation: {
      ar: [
        'تتكون الذرة من نواة مركزية موجبة الشحنة تضم البروتونات والنيوترونات، وتدور حولها الإلكترونات سالبة الشحنة في مستويات طاقة محددة.',
        'إلكترونات المستوى الأخير تُسمى (إلكترونات التكافؤ)، وهي التي تحدد ميل الذرة لفقد الإلكترونات أو اكتسابها أو مشاركتها للوصول إلى حالة الاستقرار.',
        'تتكون الرابطة الأيونية عادةً بين فلز ولافلز عبر انتقال الإلكترونات (مثل NaCl)، بينما تتكون الرابطة التساهمية بين لافلزات عبر التشارك بالإلكترونات (مثل H₂O).'
      ],
      en: [
        'An atom consists of a dense positively charged nucleus (protons and neutrons) surrounded by negatively charged electrons occupying quantized shells.',
        'Outermost shell electrons (valence electrons) dictate whether an atom tends to lose, gain, or share electrons to achieve a stable octet.',
        'Ionic bonds form via electron transfer (e.g., NaCl), whereas covalent bonds form via shared electron pairs between nonmetals (e.g., H₂O).'
      ]
    },
    workedExample: {
      ar: {
        problem: 'عنصر الصوديوم (Na) عدده الذري 11. اكتب توزيعه الإلكتروني وحدد نوع الأيون الذي يكوّنه.',
        steps: [
          'عدد الإلكترونات في الذرة المتعادلة = 11 إلكتروناً.',
          'التوزيع الإلكتروني: المستوى الأول (2)، الثاني (8)، الثالث (1).',
          'يميل الصوديوم لفقد إلكترون التكافؤ الوحيد ليصل إلى استقرار (2, 8)، فيكوّن أيوناً موجباً (+Na).'
        ],
        answer: 'التوزيع (2, 8, 1) ويكوّن أيون الصوديوم الموجب Na⁺.'
      },
      en: {
        problem: 'Sodium (Na) has atomic number 11. Determine its electron configuration and resulting ion.',
        steps: [
          'Neutral sodium has 11 electrons.',
          'Shell distribution: 2, 8, 1.',
          'Losing its single valence electron achieves a stable 2, 8 configuration, forming a Na⁺ cation.'
        ],
        answer: 'Configuration: 2, 8, 1; forms a Na⁺ ion.'
      }
    },
    selfCheck: {
      question: { ar: 'ما نوع الرابطة الكيميائية في جزيء الماء (H₂O)؟', en: 'What type of chemical bond holds atoms together inside a water molecule (H₂O)?' },
      options: {
        ar: ['رابطة أيونية', 'رابطة تساهمية', 'رابطة فلزية', 'رابطة نووية'],
        en: ['Ionic bond', 'Covalent bond', 'Metallic bond', 'Nuclear bond']
      },
      correctIndex: 1,
      explanation: {
        ar: 'يتشارك الأكسجين والهيدروجين (كلاهما لافلز) بالإلكترونات لتكوين روابط تساهمية قطبية.',
        en: 'Oxygen and hydrogen (both nonmetals) share electron pairs to form polar covalent bonds.'
      }
    },
    downloads: [
      { title: { ar: 'بطاقة الجدول الدوري والتوزيع الإلكتروني (PDF)', en: 'Periodic Trends & Electron Shell Guide (PDF)' }, fileName: 'HechamAcademy-Chem-Atoms.txt', size: '1.7 MB' }
    ]
  },
  {
    id: 'sci-phys-energy',
    domain: 'physics',
    grade: 'g9',
    gradeLabel: { ar: 'الصف التاسع', en: 'Grade 9' },
    diagramKey: 'ohm-circuit',
    title: {
      ar: 'الطاقة الكهربائية وتوصيل المقاومات على التوالي والتوازي',
      en: 'Electrical Energy & Series vs. Parallel Circuits'
    },
    summary: {
      ar: 'دراسة سريان التيار الكهربائي، الفرق بين دوائر التوالي والتوازي، وتطبيقاتها في التمديدات المنزلية.',
      en: 'Investigate electric current pathways, compare series and parallel circuits, and connect them to household wiring.'
    },
    objectives: {
      ar: [
        'التمييز بين التيار الكهربائي (A) وفرق الجهد (V) والمقاومة (Ω).',
        'حساب المقاومة المكافئة في دوائر التوالي والتوازي.',
        'تفسير سبب توصيل الأجهزة المنزلية على التوازي.'
      ],
      en: [
        'Distinguish electric current (A), voltage (V), and resistance (Ω).',
        'Calculate equivalent resistance in series and parallel networks.',
        'Explain why household electrical outlets are wired in parallel.'
      ]
    },
    explanation: {
      ar: [
        'في التوصيل على التوالي، يمر التيار نفسه عبر جميع المصابيح، وتُجمع المقاومات (' + math(`${v('R', 'eq')} = ${v('R', '1')} + ${v('R', '2')}`, true) + ')، وإذا تعطل مصباح واحد انطفأت الدائرة كاملة.',
        'في التوصيل على التوازي، يتفرع التيار إلى عدة مسارات وتُحسب المقاومة المكافئة بالعلاقة: ' + math(`${frac('1', v('R', 'eq'))} = ${frac('1', v('R', '1'))} + ${frac('1', v('R', '2'))}`, true) + ' ويحصل كل جهاز على الجهد الكامل بشكل مستقل.'
      ],
      en: [
        'In a series circuit, a single current flows sequentially through every component (' + math(`${v('R', 'eq')} = ${v('R', '1')} + ${v('R', '2')}`, true) + '); any single break interrupts the entire circuit.',
        'In a parallel circuit, equivalent resistance obeys ' + math(`${frac('1', v('R', 'eq'))} = ${frac('1', v('R', '1'))} + ${frac('1', v('R', '2'))}`, true) + ', and each branch receives full source voltage independently.'
      ]
    },
    workedExample: {
      ar: {
        problem: 'وُصلت مقاومتان 4 Ω و 6 Ω على التوالي مع بطارية 20 V. احسب المقاومة المكافئة وشدة التيار.',
        steps: [
          'المقاومة المكافئة على التوالي: ' + math(`${v('R', 'eq')} = 4 + 6 = 10 Ω`, true) + '.',
          'تطبيق قانون أوم: ' + math(`${v('I')} = ${frac(v('V'), v('R', 'eq'))} = ${frac('20', '10')} = 2 A`, true) + '.'
        ],
        answer: 'R_eq = 10 Ω، والتيار I = 2 A.'
      },
      en: {
        problem: 'Two resistors (4 Ω and 6 Ω) are connected in series to a 20 V battery. Find R_eq and total current.',
        steps: [
          'Series equivalent resistance: ' + math(`${v('R', 'eq')} = 4 + 6 = 10 Ω`, true) + '.',
          'Apply Ohm’s Law: ' + math(`${v('I')} = ${frac(v('V'), v('R', 'eq'))} = ${frac('20', '10')} = 2 A`, true) + '.'
        ],
        answer: 'R_eq = 10 Ω; Current I = 2 A.'
      }
    },
    selfCheck: {
      question: { ar: 'لماذا تُوصل مصابيح وأجهزة المنزل على التوازي؟', en: 'Why are household lights and appliances wired in parallel?' },
      options: {
        ar: ['لتقليل عدد الأسلاك فقط', 'لكي يعمل كل جهاز بجهد كامل وبشكل مستقل', 'لزيادة المقاومة الكلية', 'لإطفاء جميع الأجهزة معاً'],
        en: ['To minimize wire count only', 'So every device receives full voltage independently', 'To maximize total resistance', 'So all devices turn off together']
      },
      correctIndex: 1,
      explanation: {
        ar: 'التوازي يمنح كل جهاز فرق الجهد الكامل ويسمح بتشغيله أو إطفائه دون التأثير على بقية الأجهزة.',
        en: 'Parallel wiring supplies full source voltage to every branch and keeps each appliance independent.'
      }
    },
    downloads: [
      { title: { ar: 'ورقة عمل الدوائر الكهربائية (PDF)', en: 'Electric Circuits Lab Worksheet (PDF)' }, fileName: 'HechamAcademy-Sci-Circuits.txt', size: '1.1 MB' }
    ]
  },
  {
    id: 'sci-env-ecosystems',
    domain: 'environment',
    grade: 'g6',
    gradeLabel: { ar: 'الصف السادس', en: 'Grade 6' },
    diagramKey: 'ecosystem-cycle',
    title: {
      ar: 'التنوع الحيوي، السلاسل الغذائية، والاستدامة البيئية',
      en: 'Biodiversity, Food Webs & Environmental Sustainability'
    },
    summary: {
      ar: 'فهم تدفق الطاقة عبر المنتجات والمستهلكات والمحللات وأهمية حماية التنوع الحيوي واستدامة الموارد.',
      en: 'Trace energy transfer across producers, consumers, and decomposers while exploring biodiversity conservation.'
    },
    objectives: {
      ar: [
        'تصنيف الكائنات الحية في النظام البيئي إلى منتجات ومستهلكات ومحللات.',
        'تتبع انتقال الطاقة بنسبة 10% بين المستويات الغذائية.',
        'اقتراح ممارسات عملية للاستدامة وحماية التنوع الحيوي.'
      ],
      en: [
        'Classify ecosystem organisms as producers, consumers, and decomposers.',
        'Explain the 10% energy transfer rule across trophic levels.',
        'Propose practical sustainability actions that preserve biodiversity.'
      ]
    },
    explanation: {
      ar: [
        'يعتمد استقرار أي نظام بيئي على تنوعه الحيوي وتكامل أدوار كائناته: المنتجات (النباتات والطحالب) تحوّل طاقة الشمس إلى غذاء عبر البناء الضوئي.',
        'تنتقل الطاقة إلى المستهلكات الأولية ثم الثانوية، بينما تعيد المحللات (البكتيريا والفطريات) العناصر الغذائية إلى التربة لإغلاق دورة الحياة.',
        'الحفاظ على الاستدامة يعني تلبية احتياجات الحاضر دون الإضرار بقدرة الأجيال القادمة على تلبية احتياجاتها عبر الطاقة النظيفة وتقليل النفايات وحماية المواطن الطبيعية.'
      ],
      en: [
        'Ecosystem resilience depends on biodiversity: producers capture solar energy through photosynthesis, converting it into chemical energy.',
        'Energy flows through primary and secondary consumers while decomposers recycle essential nutrients back into the soil.',
        'Sustainability means meeting present human needs without compromising future generations through renewable energy, conservation, and habitat protection.'
      ]
    },
    workedExample: {
      ar: {
        problem: 'إذا اختزنت النباتات (المنتجات) 10,000 جول من الطاقة الشمسية، فكم تبلغ الطاقة التي تصل تقريباً إلى المستهلكات الثانوية وفق قاعدة 10%؟',
        steps: [
          'المنتجات: 10,000 J.',
          'المستهلكات الأولية: ' + math(`${frac('10', '100')} × 10,000 = 1,000 J`, true) + '.',
          'المستهلكات الثانوية: ' + math(`${frac('10', '100')} × 1,000 = 100 J`, true) + '.'
        ],
        answer: 'تصل نحو 100 جول إلى المستهلكات الثانوية.'
      },
      en: {
        problem: 'If producers store 10,000 J of chemical energy, approximately how much energy reaches secondary consumers under the 10% rule?',
        steps: [
          'Producers: 10,000 J.',
          'Primary consumers: ' + math(`${frac('10', '100')} × 10,000 = 1,000 J`, true) + '.',
          'Secondary consumers: ' + math(`${frac('10', '100')} × 1,000 = 100 J`, true) + '.'
        ],
        answer: 'Approximately 100 J reaches secondary consumers.'
      }
    },
    selfCheck: {
      question: { ar: 'ما الدور الحيوي للمحللات في النظام البيئي؟', en: 'What is the essential ecological role of decomposers?' },
      options: {
        ar: ['إنتاج ضوء الشمس', 'تحليل بقايا الكائنات وإعادة المغذيات للتربة', 'منع هطول الأمطار', 'التغذي على الصخور فقط'],
        en: ['Generating sunlight', 'Breaking down organic matter and recycling nutrients', 'Preventing rainfall', 'Consuming only rocks']
      },
      correctIndex: 1,
      explanation: {
        ar: 'تعيد المحللات العناصر الأساسية (كالكربون والنيتروجين) إلى التربة لتستخدمها النباتات مجدداً.',
        en: 'Decomposers return vital nutrients (carbon, nitrogen, minerals) to the soil for producers.'
      }
    },
    downloads: [
      { title: { ar: 'إنفوجرافيك هرم الطاقة والاستدامة (PDF)', en: 'Energy Pyramid & Sustainability Infographic (PDF)' }, fileName: 'HechamAcademy-Env-Ecosystems.txt', size: '1.4 MB' }
    ]
  }
];

  // ---- src\data\libraryData.js ----
/**
 * Digital Library Bilingual Data
 * Types: pdf, ppt, worksheet, summary, exam-review, activity
 */

const LIBRARY_FILES = [
  {
    id: 'lib-01',
    type: 'pdf',
    subject: 'physics',
    subjectLabel: { ar: 'الفيزياء', en: 'Physics' },
    grade: 'g12',
    gradeLabel: { ar: 'الصف الثاني عشر', en: 'Grade 12' },
    size: '2.4 MB',
    pages: { ar: '28 صفحة', en: '28 Pages' },
    title: { ar: 'الدليل الشامل للمجالات الكهربائية والمغناطيسية', en: 'Comprehensive Guide to Electric & Magnetic Fields' },
    desc: { ar: 'شرح منظم مع رسوم متجهية ومسائل محلولة حول قانون كولوم وقانون غاوس والحث الكهرومغناطيسي.', en: 'Structured notes with vector diagrams and solved problems covering Coulomb’s Law, Gauss’s Law, and EM induction.' }
  },
  {
    id: 'lib-02',
    type: 'ppt',
    subject: 'physics',
    subjectLabel: { ar: 'الفيزياء', en: 'Physics' },
    grade: 'g11',
    gradeLabel: { ar: 'الصف الحادي عشر', en: 'Grade 11' },
    size: '5.1 MB',
    pages: { ar: '34 شريحة', en: '34 Slides' },
    title: { ar: 'عرض تقديمي تفاعلي: قوانين نيوتن وتحليل القوى', en: 'Interactive Deck: Newton’s Laws & Force Resolution' },
    desc: { ar: 'عرض PowerPoint مصمم للعرض الصفي والتعلم الذاتي يوضح مخططات الجسم الحر بأسلوب بصري متدرج.', en: 'Classroom-ready PowerPoint presentation walking step-by-step through Free-Body Diagrams and friction.' }
  },
  {
    id: 'lib-03',
    type: 'worksheet',
    subject: 'physics',
    subjectLabel: { ar: 'الفيزياء', en: 'Physics' },
    grade: 'g10',
    gradeLabel: { ar: 'الصف العاشر', en: 'Grade 10' },
    size: '940 KB',
    pages: { ar: '6 صفحات', en: '6 Pages' },
    title: { ar: 'ورقة عمل: معادلات الحركة والمنحنيات البيانية', en: 'Worksheet: Kinematics & Motion Graphs' },
    desc: { ar: '18 مسألة متدرجة الصعوبة من التأسيس حتى التميز، مرفقة بمفتاح الإجابات النهائية.', en: '18 scaffolded motion problems ranging from foundational practice to challenge tier with answer keys.' }
  },
  {
    id: 'lib-04',
    type: 'summary',
    subject: 'chemistry',
    subjectLabel: { ar: 'الكيمياء', en: 'Chemistry' },
    grade: 'g8',
    gradeLabel: { ar: 'الصف الثامن', en: 'Grade 8' },
    size: '1.3 MB',
    pages: { ar: '4 صفحات', en: '4 Pages' },
    title: { ar: 'ملخص بصري: الجدول الدوري والروابط الكيميائية', en: 'Visual Summary: Periodic Table & Chemical Bonds' },
    desc: { ar: 'خريطة ذهنية مركزة لقواعد التوزيع الإلكتروني، التكافؤ، ومقارنة الروابط الأيونية والتساهمية.', en: 'Concise visual map covering electron shells, valence rules, and ionic vs. covalent bonding.' }
  },
  {
    id: 'lib-05',
    type: 'exam-review',
    subject: 'physics',
    subjectLabel: { ar: 'الفيزياء', en: 'Physics' },
    grade: 'g12',
    gradeLabel: { ar: 'الصف الثاني عشر', en: 'Grade 12' },
    size: '3.8 MB',
    pages: { ar: '42 صفحة', en: '42 Pages' },
    title: { ar: 'المراجعة الامتحانية النهائية في الفيزياء (نماذج مجابة)', en: 'Final Physics Exam Review Bank (Solved Models)' },
    desc: { ar: 'تجميع لأهم أفكار الاختبارات النهائية وأخطاء الطلاب الشائعة مع استراتيجيات الحل السريع.', en: 'Curated final exam scenarios, common pitfall alerts, and structured problem-solving checklists.' }
  },
  {
    id: 'lib-06',
    type: 'activity',
    subject: 'biology',
    subjectLabel: { ar: 'الأحياء', en: 'Biology' },
    grade: 'g7',
    gradeLabel: { ar: 'الصف السابع', en: 'Grade 7' },
    size: '1.6 MB',
    pages: { ar: '8 صفحات', en: '8 Pages' },
    title: { ar: 'نشاط تعليمي استقصائي: مقارنة الخلية الحيوانية والنباتية', en: 'Inquiry Activity: Animal vs. Plant Cell Investigation' },
    desc: { ar: 'نشاط عملي يتضمن بطاقات تصنيف العضيات وأسئلة تفكير ناقد للمختبر المدرسي.', en: 'Hands-on organelle classification cards and critical thinking lab prompts for classroom use.' }
  },
  {
    id: 'lib-07',
    type: 'ppt',
    subject: 'environment',
    subjectLabel: { ar: 'علوم البيئة', en: 'Environmental Science' },
    grade: 'g6',
    gradeLabel: { ar: 'الصف السادس', en: 'Grade 6' },
    size: '4.2 MB',
    pages: { ar: '26 شريحة', en: '26 Slides' },
    title: { ar: 'عرض تقديمي: الاستدامة والتنوع الحيوي في الأنظمة البيئية', en: 'Presentation: Sustainability & Ecosystem Biodiversity' },
    desc: { ar: 'عرض غني بالرسوم العلمية حول دورات المادة في الطبيعة وحلول الطاقة المتجددة.', en: 'Visually rich deck illustrating nutrient cycles, food webs, and renewable sustainability solutions.' }
  },
  {
    id: 'lib-08',
    type: 'summary',
    subject: 'physics',
    subjectLabel: { ar: 'الفيزياء', en: 'Physics' },
    grade: 'advanced',
    gradeLabel: { ar: 'الفيزياء المتقدمة', en: 'Advanced Physics' },
    size: '1.9 MB',
    pages: { ar: '10 صفحات', en: '10 Pages' },
    title: { ar: 'ملخص ثوابت ومعادلات الفيزياء الحديثة والكم', en: 'Modern & Quantum Physics Constants & Formula Sheet' },
    desc: { ar: 'مرجع سريع للثوابت الكونية ومعادلات الظاهرة الكهروضوئية وموجات دي برولي وطيف ذرة الهيدروجين.', en: 'Quick-reference sheet for physical constants, photoelectric effect, de Broglie waves, and Bohr spectra.' }
  }
];

  // ---- src\data\assessmentsData.js ----
/**
 * Interactive Assessments Data
 * Supports randomized question ordering, auto-grading, explanations, and skill reports.
 */

const ASSESSMENTS = [
  {
    id: 'quiz-physics-core',
    subject: { ar: 'الفيزياء', en: 'Physics' },
    level: { ar: 'الصفوف 10–12', en: 'Grades 10–12' },
    minutes: 8,
    title: {
      ar: 'الاختبار التفاعلي الشامل في أساسيات الفيزياء والكهرباء',
      en: 'Core Physics & Electricity Mastery Assessment'
    },
    desc: {
      ar: 'يغطي معادلات الحركة، قوانين نيوتن، قانون أوم، والمجال الكهربائي مع تصحيح فوري وتقرير مهارات.',
      en: 'Covers kinematics, Newton’s laws, Ohm’s law, and electric fields with instant explanations and a skill report.'
    },
    questions: [
      {
        id: 'pq1',
        skill: { ar: 'الحركة الخطية', en: 'Kinematics' },
        prompt: {
          ar: 'يتحرك جسم من السكون بتسارع ثابت 3 m/s² لمدة 5 ثوانٍ. ما مقدار سرعته النهائية؟',
          en: 'An object starts from rest with a constant acceleration of 3 m/s² for 5 seconds. What is its final velocity?'
        },
        options: {
          ar: ['8 m/s', '15 m/s', '37.5 m/s', '1.67 m/s'],
          en: ['8 m/s', '15 m/s', '37.5 m/s', '1.67 m/s']
        },
        correct: 1,
        explanation: {
          ar: 'بتطبيق معادلة السرعة والزمن: ' + math(`${v('v')} = ${v('v', '0')} + ${v('a')}${v('t')} = 0 + (3)(5) = 15 ${frac('m', 's')}`, true),
          en: 'Using ' + math(`${v('v')} = ${v('v', '0')} + ${v('a')}${v('t')} = 0 + (3)(5) = 15 ${frac('m', 's')}`, true)
        }
      },
      {
        id: 'pq2',
        skill: { ar: 'قوانين نيوتن', en: 'Newton’s Laws' },
        prompt: {
          ar: 'أثرت قوة محصلة مقدارها 24 N في جسم كتلته 6 kg. ما مقدار التسارع الذي يكتسبه الجسم؟',
          en: 'A net force of 24 N acts on a 6 kg object. What acceleration does the object experience?'
        },
        options: {
          ar: ['4 m/s²', '144 m/s²', '0.25 m/s²', '18 m/s²'],
          en: ['4 m/s²', '144 m/s²', '0.25 m/s²', '18 m/s²']
        },
        correct: 0,
        explanation: {
          ar: 'وفق قانون نيوتن الثاني: ' + math(`${v('a')} = ${frac(`Σ${v('F')}`, v('m'))} = ${frac('24', '6')} = 4 ${frac('m', 's<sup>2</sup>')}`, true),
          en: 'By Newton’s Second Law: ' + math(`${v('a')} = ${frac(`Σ${v('F')}`, v('m'))} = ${frac('24', '6')} = 4 ${frac('m', 's<sup>2</sup>')}`, true)
        }
      },
      {
        id: 'pq3',
        skill: { ar: 'الدوائر الكهربائية', en: 'Electric Circuits' },
        prompt: {
          ar: 'مقاومة كهربائية قيمتها 8 Ω وُصلت ببطارية فرق جهدها 24 V. ما شدة التيار المار فيها؟',
          en: 'An 8 Ω resistor is connected across a 24 V battery. What current flows through it?'
        },
        options: {
          ar: ['0.33 A', '3 A', '16 A', '192 A'],
          en: ['0.33 A', '3 A', '16 A', '192 A']
        },
        correct: 1,
        explanation: {
          ar: 'من قانون أوم: ' + math(`${v('I')} = ${frac(v('V'), v('R'))} = ${frac('24', '8')} = 3 A`, true),
          en: 'From Ohm’s Law: ' + math(`${v('I')} = ${frac(v('V'), v('R'))} = ${frac('24', '8')} = 3 A`, true)
        }
      },
      {
        id: 'pq4',
        skill: { ar: 'المجال الكهربائي', en: 'Electric Fields' },
        prompt: {
          ar: 'كيف يكون اتجاه خطوط المجال الكهربائي حول شحنة نقطية موجبة معزولة؟',
          en: 'How are electric field lines oriented around an isolated positive point charge?'
        },
        options: {
          ar: ['متجهة نحو الشحنة للداخل', 'خارجة من الشحنة في جميع الاتجاهات', 'على شكل دوائر مغلقة حول الشحنة', 'موازية لمحور واحد فقط'],
          en: ['Pointing radially inward', 'Pointing radially outward in all directions', 'Closed concentric loops around the charge', 'Parallel to a single axis only']
        },
        correct: 1,
        explanation: {
          ar: 'تتحدد خطوط المجال باتجاه القوة المؤثرة على شحنة اختبار موجبة؛ ولأن الشحنتين الموجبتين تتنافران، تخرج الخطوط للخارج.',
          en: 'Field lines trace the force on a positive test charge; repulsion directs them radially outward.'
        }
      },
      {
        id: 'pq5',
        skill: { ar: 'فيزياء الكم', en: 'Quantum Physics' },
        prompt: {
          ar: 'في الظاهرة الكهروضوئية، إذا كان تردد الضوء الساقط أقل من تردد العتبة للفلز، فماذا يحدث عند زيادة شدة الضوء؟',
          en: 'In the photoelectric effect, if light frequency is below threshold frequency, what happens when intensity is doubled?'
        },
        options: {
          ar: ['تنبعث إلكترونات بطاقة حركية مضاعفة', 'تنبعث إلكترونات بعد فترة تسخين قصيرة', 'لا تنبعث أي إلكترونات مهما زادت الشدة', 'ينخفض اقتران الشغل للفلز'],
          en: ['Electrons are emitted with doubled energy', 'Electrons emit after brief heating', 'No electrons are emitted regardless of intensity', 'The work function decreases']
        },
        correct: 2,
        explanation: {
          ar: 'تحرير الإلكترون يتطلب أن يمتلك الفوتون الواحد طاقة hf ≥ Φ. زيادة الشدة تزيد عدد الفوتونات لكنها لا تزيد طاقة الفوتون الواحد.',
          en: 'Emission requires each single photon to satisfy hf ≥ Φ. Higher intensity increases photon count, not individual photon energy.'
        }
      }
    ]
  },
  {
    id: 'quiz-science-integrated',
    subject: { ar: 'العلوم المتكاملة', en: 'Integrated Science' },
    level: { ar: 'الصفوف 6–9', en: 'Grades 6–9' },
    minutes: 6,
    title: {
      ar: 'اختبار العلوم الشامل: الأحياء والكيمياء والبيئة',
      en: 'Integrated Science Quiz: Biology, Chemistry & Environment'
    },
    desc: {
      ar: 'تقييم تفاعلي يختبر مفاهيم الخلية، التركيب الذري، الروابط الكيميائية، والتوازن البيئي.',
      en: 'Interactive evaluation testing cell biology, atomic structure, chemical bonding, and ecological balance.'
    },
    questions: [
      {
        id: 'sq1',
        skill: { ar: 'الأحياء — الخلية', en: 'Biology — Cells' },
        prompt: {
          ar: 'ما الوظيفة الأساسية للغشاء البلازمي في الخلية؟',
          en: 'What is the primary function of the cell’s plasma membrane?'
        },
        options: {
          ar: ['تنظيم مرور المواد من وإلى الخلية', 'تخزين الكروموسومات فقط', 'إنتاج الكلوروفيل', 'تحطيم العظام'],
          en: ['Regulating transport of substances into and out of the cell', 'Storing chromosomes exclusively', 'Producing chlorophyll', 'Synthesizing bone tissue']
        },
        correct: 0,
        explanation: {
          ar: 'الغشاء البلازمي ذو نفاذية اختيارية، يتحكم بدخول المغذيات وخروج الفضلات للحفاظ على الاتزان الداخلي.',
          en: 'The plasma membrane is selectively permeable, maintaining homeostasis by controlling material exchange.'
        }
      },
      {
        id: 'sq2',
        skill: { ar: 'الكيمياء — الذرات', en: 'Chemistry — Atoms' },
        prompt: {
          ar: 'ما الجسيمات دون الذرية الموجودة داخل نواة الذرة؟',
          en: 'Which subatomic particles reside inside an atom’s nucleus?'
        },
        options: {
          ar: ['الإلكترونات فقط', 'البروتونات والإلكترونات', 'البروتونات والنيوترونات', 'النيوترونات والإلكترونات'],
          en: ['Electrons only', 'Protons and electrons', 'Protons and neutrons', 'Neutrons and electrons']
        },
        correct: 2,
        explanation: {
          ar: 'تحتوي النواة المركزية على البروتونات الموجبة والنيوترونات المتعادلة، بينما تدور الإلكترونات حولها.',
          en: 'The central nucleus houses positive protons and neutral neutrons, while electrons occupy surrounding shells.'
        }
      },
      {
        id: 'sq3',
        skill: { ar: 'الكيمياء — الروابط', en: 'Chemistry — Bonding' },
        prompt: {
          ar: 'تنشأ الرابطة الأيونية في ملح الطعام (NaCl) نتيجة:',
          en: 'The ionic bond in table salt (NaCl) forms due to:'
        },
        options: {
          ar: ['انتقال إلكترون من الصوديوم إلى الكلور وتجاذب الأيونين', 'تشارك متساوٍ في الإلكترونات', 'اندماج نواتي الذرتين', 'وجود رابطة هيدروجينية'],
          en: ['Transfer of an electron from Na to Cl followed by electrostatic attraction', 'Equal sharing of valence electrons', 'Fusion of the two nuclei', 'Hydrogen bonding']
        },
        correct: 0,
        explanation: {
          ar: 'يفقد الصوديوم إلكتروناً ليصبح Na⁺ ويكتسبه الكلور ليصبح Cl⁻، فيتجاذبان كهربائياً.',
          en: 'Sodium loses one electron (Na⁺) and chlorine gains it (Cl⁻), creating strong electrostatic attraction.'
        }
      },
      {
        id: 'sq4',
        skill: { ar: 'علوم البيئة', en: 'Environmental Science' },
        prompt: {
          ar: 'وفق قاعدة 10% في هرم الطاقة، إذا امتلكت النباتات 5,000 جول، فكم طاقة تنتقل للمستهلك الأولي؟',
          en: 'Under the 10% energy pyramid rule, if plants store 5,000 J, how much transfers to primary consumers?'
        },
        options: {
          ar: ['50 J', '500 J', '2,500 J', '5,000 J'],
          en: ['50 J', '500 J', '2,500 J', '5,000 J']
        },
        correct: 1,
        explanation: {
          ar: 'ينتقل 10% فقط للمستوى الغذائي التالي: ' + math(`${frac('10', '100')} × 5,000 = 500 J`, true) + ' بينما يُفقد الباقي كحرارة.',
          en: 'Roughly 10% transfers to the next trophic level: ' + math(`${frac('10', '100')} × 5,000 = 500 J`, true) + '; the rest dissipates as heat.'
        }
      }
    ]
  }
];

  // ---- src\components\Science3DCanvas.js ----
/**
 * Science3DCanvas — Lightweight Interactive 3D Scientific Background
 * Renders a 3D perspective atomic orbital model, electromagnetic wave field,
 * and depth-sorted constellation particles using pure HTML5 Canvas 2D projection.
 * Optimized for 60fps performance and respects prefers-reduced-motion.
 */

class Science3DCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rafId = null;
    this.time = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.particles = [];
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._onResize = this.resize.bind(this);
    this._onMouseMove = this.handleMouseMove.bind(this);
    this._onVisibilityChange = this.handleVisibility.bind(this);

    this.initParticles();
    this.resize();
    window.addEventListener('resize', this._onResize);
    window.addEventListener('mousemove', this._onMouseMove, { passive: true });
    document.addEventListener('visibilitychange', this._onVisibilityChange);

    if (this.reducedMotion) {
      this.renderFrame();
    } else {
      this.loop();
    }
  }

  initParticles() {
    this.particles = [];
    const count = 48;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: (Math.random() - 0.5) * 900,
        y: (Math.random() - 0.5) * 520,
        z: (Math.random() - 0.5) * 500,
        r: Math.random() * 2.2 + 0.9,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.18,
        color: i % 3 === 0 ? 'rgba(221, 184, 82, 0.72)' : 'rgba(45, 212, 191, 0.62)'
      });
    }
  }

  resize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = parent ? parent.clientWidth : window.innerWidth;
    this.height = parent ? parent.clientHeight : 620;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  handleMouseMove(e) {
    this.targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    this.targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }

  handleVisibility() {
    if (document.hidden) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    } else if (!this.reducedMotion && !this.rafId) {
      this.loop();
    }
  }

  project(x, y, z, cx, cy) {
    const fov = 620;
    const scale = fov / (fov + z + 320);
    return {
      x: cx + x * scale,
      y: cy + y * scale,
      scale
    };
  }

  rotatePoint(x, y, z, rx, ry, rz) {
    // Rotate X
    let y1 = y * Math.cos(rx) - z * Math.sin(rx);
    let z1 = y * Math.sin(rx) + z * Math.cos(rx);
    // Rotate Y
    let x2 = x * Math.cos(ry) + z1 * Math.sin(ry);
    let z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
    // Rotate Z
    let x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz);
    let y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz);
    return { x: x3, y: y3, z: z2 };
  }

  drawElectromagneticWave(ctx, w, h, t) {
    ctx.save();
    ctx.beginPath();
    const baseY = h * 0.78;
    for (let x = 0; x <= w; x += 12) {
      const y = baseY + Math.sin(x * 0.008 + t * 1.4) * 24 + Math.cos(x * 0.015 - t * 0.9) * 10;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.16)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y = baseY + Math.cos(x * 0.008 + t * 1.4) * 18;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  renderFrame() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);

    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    // Position 3D atomic center subtly depending on RTL/LTR
    const isRtl = document.documentElement.dir === 'rtl';
    const atomCenterX = w < 900 ? w * 0.5 : (isRtl ? w * 0.25 : w * 0.75);
    const atomCenterY = h * 0.46;

    // 1. Subtle Electromagnetic Wave Field
    this.drawElectromagneticWave(ctx, w, h, this.time);

    // 2. Floating 3D Constellation Nodes
    const projectedNodes = [];
    for (const p of this.particles) {
      if (!this.reducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x > 460) p.x = -460;
        if (p.x < -460) p.x = 460;
        if (p.y > 270) p.y = -270;
        if (p.y < -270) p.y = 270;
      }
      const rot = this.rotatePoint(p.x, p.y, p.z, this.mouseY * 0.16, this.mouseX * 0.2 + this.time * 0.06, 0);
      const proj = this.project(rot.x, rot.y, rot.z, w * 0.5, h * 0.5);
      projectedNodes.push({ ...proj, color: p.color, r: p.r });
    }

    // Subtle scientific lattice links between near nodes
    ctx.lineWidth = 0.7;
    for (let i = 0; i < projectedNodes.length; i++) {
      const a = projectedNodes[i];
      for (let j = i + 1; j < projectedNodes.length; j++) {
        const b = projectedNodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 14500) {
          const alpha = (1 - Math.sqrt(distSq) / 120) * 0.14;
          ctx.strokeStyle = `rgba(94, 234, 212, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (const node of projectedNodes) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, Math.max(0.7, node.r * node.scale), 0, Math.PI * 2);
      ctx.fillStyle = node.color;
      ctx.fill();
    }

    // 3. Precision 3D Atomic Orbital Model (Gold & Turquoise)
    const radiusX = Math.min(w, h) * 0.27;
    const radiusY = radiusX * 0.42;
    const orbitals = [
      { rx: 0.35 + this.mouseY * 0.25, ry: 0.4 + this.mouseX * 0.25, rz: 0.35, speed: 1.15, color: 'rgba(212, 175, 55, 0.34)', dot: '#f5e1a4' },
      { rx: -0.55 + this.mouseY * 0.22, ry: -0.25 + this.mouseX * 0.28, rz: 1.45, speed: -0.95, color: 'rgba(45, 212, 191, 0.34)', dot: '#5eead4' },
      { rx: 0.92 + this.mouseY * 0.2, ry: 0.65 + this.mouseX * 0.2, rz: -0.85, speed: 1.38, color: 'rgba(212, 175, 55, 0.24)', dot: '#ddb852' }
    ];

    // Nucleus glow
    const glow = ctx.createRadialGradient(atomCenterX, atomCenterY, 2, atomCenterX, atomCenterY, 56);
    glow.addColorStop(0, 'rgba(245, 225, 164, 0.55)');
    glow.addColorStop(0.45, 'rgba(14, 165, 164, 0.22)');
    glow.addColorStop(1, 'rgba(4, 11, 24, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(atomCenterX, atomCenterY, 56, 0, Math.PI * 2);
    ctx.fill();

    // Draw orbital rings & orbiting electrons
    for (let idx = 0; idx < orbitals.length; idx++) {
      const orb = orbitals[idx];
      ctx.beginPath();
      const steps = 72;
      for (let s = 0; s <= steps; s++) {
        const theta = (s / steps) * Math.PI * 2;
        const ox = Math.cos(theta) * radiusX;
        const oy = Math.sin(theta) * radiusY;
        const rotated = this.rotatePoint(ox, oy, 0, orb.rx + this.time * 0.12, orb.ry + this.time * 0.16, orb.rz);
        const pt = this.project(rotated.x, rotated.y, rotated.z, atomCenterX, atomCenterY);
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = orb.color;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Orbiting electron
      const eTheta = this.time * orb.speed + idx * 2.1;
      const ex = Math.cos(eTheta) * radiusX;
      const ey = Math.sin(eTheta) * radiusY;
      const eRot = this.rotatePoint(ex, ey, 0, orb.rx + this.time * 0.12, orb.ry + this.time * 0.16, orb.rz);
      const ePt = this.project(eRot.x, eRot.y, eRot.z, atomCenterX, atomCenterY);

      ctx.beginPath();
      ctx.arc(ePt.x, ePt.y, Math.max(2.6, 4.4 * ePt.scale), 0, Math.PI * 2);
      ctx.fillStyle = orb.dot;
      ctx.shadowColor = orb.dot;
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Core nucleus cluster
    ctx.beginPath();
    ctx.arc(atomCenterX, atomCenterY, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#f5e1a4';
    ctx.fill();
  }

  loop() {
    this.time += 0.014;
    this.renderFrame();
    this.rafId = requestAnimationFrame(() => this.loop());
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('mousemove', this._onMouseMove);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
  }
}

  // ---- src\components\ScientificDiagrams.js ----
/**
 * ScientificDiagrams — Accurate, High-Precision SVG Scientific Illustrations
 * Built specifically for academic clarity rather than generic decoration.
 */

function renderScientificDiagram(key, lang = 'ar') {
  const isAr = lang === 'ar';

  switch (key) {
    case 'kinematics':
      return `
        <svg viewBox="0 0 540 230" role="img" aria-label="Velocity-Time Graph">
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0.05"/>
            </linearGradient>
          </defs>
          <!-- Grid -->
          <g stroke="rgba(255,255,255,0.09)" stroke-width="1">
            <line x1="70" y1="35" x2="490" y2="35"/><line x1="70" y1="80" x2="490" y2="80"/>
            <line x1="70" y1="125" x2="490" y2="125"/><line x1="70" y1="170" x2="490" y2="170"/>
            <line x1="175" y1="30" x2="175" y2="190"/><line x1="280" y1="30" x2="280" y2="190"/>
            <line x1="385" y1="30" x2="385" y2="190"/>
          </g>
          <!-- Area under curve = Displacement -->
          <polygon points="70,190 70,150 450,45 450,190" fill="url(#areaGrad)"/>
          <!-- Axes -->
          <line x1="70" y1="190" x2="500" y2="190" stroke="#f5e1a4" stroke-width="2"/>
          <line x1="70" y1="190" x2="70" y2="22" stroke="#f5e1a4" stroke-width="2"/>
          <!-- Velocity Line -->
          <line x1="70" y1="150" x2="450" y2="45" stroke="#2dd4bf" stroke-width="3.2"/>
          <circle cx="70" cy="150" r="5" fill="#f5e1a4"/>
          <circle cx="450" cy="45" r="5" fill="#f5e1a4"/>
          <!-- Slope annotation (stacked fraction a = Δv / Δt) -->
          <line x1="220" y1="108" x2="340" y2="108" stroke="#ddb852" stroke-dasharray="5 4" stroke-width="1.5"/>
          <line x1="340" y1="108" x2="340" y2="75" stroke="#ddb852" stroke-dasharray="5 4" stroke-width="1.5"/>
          <g fill="#f5e1a4" font-family="Georgia, serif" font-size="14" font-style="italic">
            <text x="352" y="97">a =</text>
            <text x="394" y="88" text-anchor="middle">Δv</text>
            <line x1="380" y1="93" x2="408" y2="93" stroke="#f5e1a4" stroke-width="1.4"/>
            <text x="394" y="108" text-anchor="middle">Δt</text>
          </g>
          <!-- Area Label -->
          <text x="235" y="160" fill="#5eead4" font-size="14" font-weight="700">${isAr ? 'المساحة = الإزاحة Δx' : 'Area = Displacement Δx'}</text>
          <text x="20" y="34" fill="#f8f5ee" font-size="13" font-family="JetBrains Mono">v (m/s)</text>
          <text x="468" y="212" fill="#f8f5ee" font-size="13" font-family="JetBrains Mono">t (s)</text>
          <text x="42" y="155" fill="#ddb852" font-size="12" font-family="JetBrains Mono">v₀</text>
        </svg>`;

    case 'inclined-plane':
      return `
        <svg viewBox="0 0 540 240" role="img" aria-label="Inclined Plane Free Body Diagram">
          <!-- Ground & Plane -->
          <polygon points="75,205 465,205 465,60" fill="rgba(212,175,55,0.12)" stroke="#ddb852" stroke-width="2"/>
          <!-- Angle arc -->
          <path d="M 140 205 A 65 65 0 0 0 135 182" fill="none" stroke="#5eead4" stroke-width="2"/>
          <text x="150" y="196" fill="#5eead4" font-size="14" font-family="JetBrains Mono">θ</text>
          <!-- Block rotated on incline -->
          <g transform="translate(275,130) rotate(-20.4)">
            <rect x="-32" y="-36" width="64" height="36" rx="5" fill="#183666" stroke="#f5e1a4" stroke-width="2"/>
            <text x="-8" y="-13" fill="#ffffff" font-size="14" font-weight="700">m</text>
            <!-- Normal Force N -->
            <line x1="0" y1="-18" x2="0" y2="-86" stroke="#5eead4" stroke-width="2.6"/>
            <polygon points="0,-92 -5,-82 5,-82" fill="#5eead4"/>
            <text x="9" y="-76" fill="#5eead4" font-size="13" font-weight="700">N = mg cos θ</text>
            <!-- Friction fk -->
            <line x1="0" y1="-18" x2="68" y2="-18" stroke="#f59e0b" stroke-width="2.4"/>
            <polygon points="74,-18 64,-23 64,-13" fill="#f59e0b"/>
            <text x="42" y="-26" fill="#f59e0b" font-size="12" font-family="JetBrains Mono">fₖ</text>
            <!-- Parallel mg sin θ -->
            <line x1="0" y1="-18" x2="-74" y2="-18" stroke="#f5e1a4" stroke-width="2.6"/>
            <polygon points="-80,-18 -70,-23 -70,-13" fill="#f5e1a4"/>
            <text x="-112" y="-27" fill="#f5e1a4" font-size="12" font-family="JetBrains Mono">mg sin θ</text>
          </g>
          <!-- True Vertical Weight mg -->
          <line x1="281" y1="114" x2="281" y2="195" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="5 3"/>
          <polygon points="281,201 276,191 286,191" fill="#ef4444"/>
          <text x="290" y="186" fill="#fca5a5" font-size="13" font-weight="700">W = mg</text>
        </svg>`;

    case 'electric-field':
      return `
        <svg viewBox="0 0 540 230" role="img" aria-label="Electric Dipole Field Lines">
          <!-- Dipole Field Curves -->
          <g fill="none" stroke="#5eead4" stroke-width="1.7" opacity="0.82">
            <path d="M 165 115 L 375 115"/>
            <path d="M 165 115 C 215 45, 325 45, 375 115"/>
            <path d="M 165 115 C 215 185, 325 185, 375 115"/>
            <path d="M 165 115 C 195 10, 345 10, 375 115"/>
            <path d="M 165 115 C 195 220, 345 220, 375 115"/>
            <path d="M 165 115 C 125 65, 85 50, 55 45"/>
            <path d="M 165 115 C 125 165, 85 180, 55 185"/>
            <path d="M 375 115 C 415 65, 455 50, 485 45"/>
            <path d="M 375 115 C 415 165, 455 180, 485 185"/>
          </g>
          <!-- Direction arrows -->
          <polygon points="274,115 264,110 264,120" fill="#f5e1a4"/>
          <polygon points="274,63 264,58 264,68" fill="#f5e1a4"/>
          <polygon points="274,167 264,162 264,172" fill="#f5e1a4"/>
          <!-- Positive Charge -->
          <circle cx="165" cy="115" r="24" fill="#d97706" stroke="#f5e1a4" stroke-width="2.5"/>
          <text x="165" y="123" text-anchor="middle" fill="#ffffff" font-size="24" font-weight="800">+</text>
          <!-- Negative Charge -->
          <circle cx="375" cy="115" r="24" fill="#0ea5a4" stroke="#5eead4" stroke-width="2.5"/>
          <text x="375" y="122" text-anchor="middle" fill="#040b18" font-size="26" font-weight="800">−</text>
          <text x="270" y="216" text-anchor="middle" fill="#f5e1a4" font-size="13">${isAr ? 'خطوط المجال الكهربائي لثنائي قطب (+Q إلى −Q)' : 'Electric Dipole Field Lines (+Q → −Q)'}</text>
        </svg>`;

    case 'quantum-atom':
      return `
        <svg viewBox="0 0 540 230" role="img" aria-label="Bohr Atomic Energy Levels & Photon Emission">
          <g transform="translate(200,115)">
            <circle r="92" fill="none" stroke="rgba(45,212,191,0.38)" stroke-width="1.6" stroke-dasharray="6 4"/>
            <circle r="62" fill="none" stroke="rgba(212,175,55,0.52)" stroke-width="1.8"/>
            <circle r="34" fill="none" stroke="rgba(245,225,164,0.68)" stroke-width="1.8"/>
            <circle r="13" fill="#d4af37" stroke="#faf0cf" stroke-width="2"/>
            <text x="0" y="4" text-anchor="middle" fill="#040b18" font-size="11" font-weight="800">+Z</text>
            <!-- Electrons -->
            <circle cx="34" cy="0" r="5.5" fill="#5eead4"/>
            <circle cx="-62" cy="0" r="5.5" fill="#5eead4"/>
            <circle cx="65" cy="-65" r="6" fill="#f5e1a4"/>
            <!-- Transition Arrow -->
            <line x1="65" y1="-65" x2="45" y2="-43" stroke="#ef4444" stroke-width="2.2"/>
            <polygon points="41,-39 50,-42 44,-49" fill="#ef4444"/>
          </g>
          <!-- Photon wave -->
          <path d="M 272 60 Q 285 45, 298 60 T 324 60 T 350 60 T 376 60" fill="none" stroke="#f5e1a4" stroke-width="2.5"/>
          <polygon points="384,60 374,55 374,65" fill="#f5e1a4"/>
          <text x="394" y="64" fill="#f5e1a4" font-size="14" font-family="JetBrains Mono">E = h·f</text>
          <text x="330" y="128" fill="#5eead4" font-size="13">n = 1, 2, 3 ...</text>
          <text x="330" y="155" fill="#b6c4da" font-size="12">${isAr ? 'انتقال كمي بين مستويات الطاقة' : 'Quantized Energy Shell Transition'}</text>
        </svg>`;

    case 'animal-cell':
      return `
        <svg viewBox="0 0 540 230" role="img" aria-label="Animal Cell Diagram">
          <!-- Plasma membrane -->
          <ellipse cx="220" cy="115" rx="145" ry="92" fill="rgba(14,165,164,0.14)" stroke="#2dd4bf" stroke-width="3"/>
          <!-- Nucleus -->
          <circle cx="205" cy="110" r="42" fill="rgba(212,175,55,0.22)" stroke="#f5e1a4" stroke-width="2.5"/>
          <circle cx="205" cy="110" r="14" fill="#d4af37"/>
          <!-- Mitochondria -->
          <g transform="translate(295,88) rotate(22)">
            <ellipse rx="24" ry="11" fill="#0ea5a4" stroke="#5eead4" stroke-width="1.5"/>
            <path d="M -16 0 Q -8 -7, 0 0 T 16 0" fill="none" stroke="#040b18" stroke-width="1.6"/>
          </g>
          <g transform="translate(135,148) rotate(-18)">
            <ellipse rx="22" ry="10" fill="#0ea5a4" stroke="#5eead4" stroke-width="1.5"/>
            <path d="M -14 0 Q -7 -6, 0 0 T 14 0" fill="none" stroke="#040b18" stroke-width="1.5"/>
          </g>
          <!-- Labels -->
          <g font-size="12.5" fill="#f8f5ee" font-weight="600">
            <line x1="240" y1="86" x2="395" y2="48" stroke="#f5e1a4" stroke-width="1.2"/>
            <text x="402" y="52">${isAr ? 'النواة (DNA)' : 'Nucleus (DNA)'}</text>
            <line x1="316" y1="95" x2="395" y2="105" stroke="#5eead4" stroke-width="1.2"/>
            <text x="402" y="109">${isAr ? 'الميتوكوندريا (ATP)' : 'Mitochondria (ATP)'}</text>
            <line x1="350" y1="145" x2="395" y2="165" stroke="#2dd4bf" stroke-width="1.2"/>
            <text x="402" y="169">${isAr ? 'الغشاء البلازمي' : 'Plasma Membrane'}</text>
          </g>
        </svg>`;

    case 'ohm-circuit':
      return `
        <svg viewBox="0 0 540 220" role="img" aria-label="Series & Ohm Circuit Schematic">
          <rect x="110" y="42" width="320" height="136" rx="14" fill="none" stroke="#5eead4" stroke-width="2.6"/>
          <!-- Battery left -->
          <rect x="96" y="88" width="28" height="44" fill="#0a1b36"/>
          <line x1="94" y1="98" x2="126" y2="98" stroke="#f5e1a4" stroke-width="3.5"/>
          <line x1="102" y1="118" x2="118" y2="118" stroke="#f5e1a4" stroke-width="2.2"/>
          <text x="58" y="114" fill="#f5e1a4" font-size="14" font-family="JetBrains Mono">V</text>
          <!-- Resistor Top -->
          <rect x="210" y="28" width="120" height="28" fill="#0a1b36"/>
          <polyline points="210,42 222,30 238,54 254,30 270,54 286,30 302,54 318,30 330,42" fill="none" stroke="#ddb852" stroke-width="2.8"/>
          <text x="270" y="22" text-anchor="middle" fill="#f5e1a4" font-size="13" font-family="JetBrains Mono">R (Ω)</text>
          <!-- Ammeter bottom -->
          <circle cx="270" cy="178" r="18" fill="#0f2b52" stroke="#2dd4bf" stroke-width="2.2"/>
          <text x="270" y="183" text-anchor="middle" fill="#5eead4" font-size="14" font-weight="800">A</text>
          <!-- Current direction (stacked fraction I = V / R) -->
          <polygon points="430,118 424,104 436,104" fill="#f5e1a4"/>
          <g fill="#5eead4" font-family="Georgia, serif" font-size="14" font-style="italic">
            <text x="446" y="114">I =</text>
            <text x="480" y="105" text-anchor="middle">V</text>
            <line x1="470" y1="110" x2="490" y2="110" stroke="#5eead4" stroke-width="1.4"/>
            <text x="480" y="125" text-anchor="middle">R</text>
          </g>
        </svg>`;

    default: // ecosystem-cycle
      return `
        <svg viewBox="0 0 540 220" role="img" aria-label="Ecological Energy Pyramid">
          <polygon points="270,22 110,192 430,192" fill="rgba(14,165,164,0.16)" stroke="#2dd4bf" stroke-width="2"/>
          <line x1="158" y1="140" x2="382" y2="140" stroke="#ddb852" stroke-width="1.5"/>
          <line x1="208" y1="88" x2="332" y2="88" stroke="#ddb852" stroke-width="1.5"/>
          <text x="270" y="172" text-anchor="middle" fill="#5eead4" font-size="13" font-weight="700">${isAr ? 'المنتجات (100% طاقة)' : 'Producers (100% Energy)'}</text>
          <text x="270" y="118" text-anchor="middle" fill="#f5e1a4" font-size="13" font-weight="700">${isAr ? 'المستهلكات الأولية (10%)' : 'Primary Consumers (10%)'}</text>
          <text x="270" y="70" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="700">${isAr ? 'ثانوية (1%)' : 'Secondary (1%)'}</text>
        </svg>`;
  }
}

  // ---- src\components\VideoIntro.js ----
/**
 * VideoIntro — Fullscreen Welcome Video Splash Screen
 * Plays the user's attached video (welcome.mp4) when opening the site.
 * Features luxury gold framing, sound toggle, progress bar, skip/enter controls,
 * and can be replayed on demand from the navbar or footer.
 */


function mountVideoIntro(lang, { autoShow = true } = {}) {
  let splash = document.getElementById('hecham-video-splash');
  if (splash) splash.remove();

  const t = UI_TEXT[lang].splash;
  splash = document.createElement('div');
  splash.id = 'hecham-video-splash';
  splash.className = autoShow ? 'video-splash' : 'video-splash is-hidden';
  splash.setAttribute('role', 'dialog');
  splash.setAttribute('aria-modal', 'true');
  splash.setAttribute('aria-label', 'Hecham Academy Welcome Video');

  splash.innerHTML = `
    <div class="splash-topbar">
      <div class="splash-brand-mini">
        <img src="${assetUrl('logo.jpg')}" alt="HECHAM ACADEMY Logo">
        <div class="splash-brand-mini-text">
          <strong>HECHAM ACADEMY</strong>
          <span>Learn · Explore · Excel</span>
        </div>
      </div>
      <button type="button" class="splash-skip-btn" id="splash-skip-top">
        <span>${t.skipBtn}</span>
        <span aria-hidden="true">✕</span>
      </button>
    </div>

    <div class="splash-stage">
      <div class="splash-video-frame">
        <video id="splash-welcome-video" playsinline muted preload="auto">
          <source src="${assetUrl('welcome.mp4')}" type="video/mp4">
        </video>
        <div class="splash-video-controls">
          <button type="button" class="splash-ctrl-btn" id="splash-mute-btn">
            <span id="splash-mute-icon">🔇</span>
            <span id="splash-mute-label">${t.unmute}</span>
          </button>
          <button type="button" class="splash-ctrl-btn" id="splash-replay-btn">
            <span>↺</span>
            <span>${t.replay}</span>
          </button>
        </div>
        <div class="splash-progress-track">
          <div class="splash-progress-fill" id="splash-progress-fill"></div>
        </div>
      </div>

      <div class="splash-footer-cta">
        <p class="splash-welcome-caption">${t.welcomeCaption}</p>
        <div class="splash-actions">
          <button type="button" class="btn btn-gold" id="splash-enter-btn">
            <span>${t.enterBtn}</span>
            <span aria-hidden="true">${lang === 'ar' ? '←' : '→'}</span>
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(splash);

  const video = splash.querySelector('#splash-welcome-video');
  const progressFill = splash.querySelector('#splash-progress-fill');
  const muteBtn = splash.querySelector('#splash-mute-btn');
  const muteIcon = splash.querySelector('#splash-mute-icon');
  const muteLabel = splash.querySelector('#splash-mute-label');
  const replayBtn = splash.querySelector('#splash-replay-btn');
  const enterBtn = splash.querySelector('#splash-enter-btn');
  const skipBtn = splash.querySelector('#splash-skip-top');

  function closeSplash() {
    splash.classList.add('is-hidden');
    document.body.classList.remove('no-scroll');
    video.pause();
  }

  function openSplash(withSound = false) {
    splash.classList.remove('is-hidden');
    document.body.classList.add('no-scroll');
    video.currentTime = 0;
    video.muted = !withSound;
    updateMuteUI();
    video.play().catch(() => {
      // Fallback to muted autoplay if browser blocks unmuted playback
      video.muted = true;
      updateMuteUI();
      video.play().catch(() => {});
    });
  }

  function updateMuteUI() {
    const activeLang = document.documentElement.lang === 'en' ? 'en' : 'ar';
    const labels = UI_TEXT[activeLang].splash;
    muteIcon.textContent = video.muted ? '🔇' : '🔊';
    muteLabel.textContent = video.muted ? labels.unmute : labels.mute;
  }

  video.addEventListener('timeupdate', () => {
    if (video.duration > 0) {
      const pct = Math.min(100, (video.currentTime / video.duration) * 100);
      progressFill.style.width = `${pct}%`;
    }
  });

  video.addEventListener('ended', () => {
    progressFill.style.width = '100%';
    setTimeout(closeSplash, 900);
  });

  muteBtn.addEventListener('click', () => {
    video.muted = !video.muted;
    updateMuteUI();
    if (video.paused) video.play().catch(() => {});
  });

  replayBtn.addEventListener('click', () => {
    video.currentTime = 0;
    video.play().catch(() => {});
  });

  enterBtn.addEventListener('click', closeSplash);
  skipBtn.addEventListener('click', closeSplash);

  // Escape key closes intro
  const onKeyDown = (e) => {
    if (e.key === 'Escape' && !splash.classList.contains('is-hidden')) {
      closeSplash();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  if (autoShow) {
    openSplash(false);
  }

  return { openSplash, closeSplash };
}

  // ---- src\components\Navbar.js ----
/**
 * Navbar Component
 * Strictly anchors the attached HECHAM ACADEMY logo image on the LEFT edge
 * of the header bar in both Arabic (RTL) and English (LTR) layouts.
 */



function renderNavbar(lang, currentPage, { onReplayIntro }) {
  const t = UI_TEXT[lang];
  const nextLang = lang === 'ar' ? 'en' : 'ar';

  const navItems = [
    { id: 'home', label: t.nav.home },
    { id: 'physics', label: t.nav.physics },
    { id: 'science', label: t.nav.science },
    { id: 'assessments', label: t.nav.assessments },
    { id: 'library', label: t.nav.library },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact }
  ];

  const linksHtml = navItems
    .map(
      (item) => `
      <li>
        <a
          href="${buildPath(lang, item.id)}"
          data-nav-page="${item.id}"
          class="nav-link ${currentPage === item.id ? 'is-active' : ''}"
        >${item.label}</a>
      </li>`
    )
    .join('');

  const header = document.getElementById('site-header');
  header.innerHTML = `
    <div class="container navbar-inner">
      <!-- LEFT EDGE: Attached HECHAM ACADEMY Logo Image -->
      <a href="${buildPath(lang, 'home')}" data-nav-page="home" class="navbar-brand-left" aria-label="HECHAM ACADEMY Home">
        <span class="navbar-logo-wrap">
          <img src="${assetUrl('logo.jpg')}" alt="HECHAM ACADEMY Logo">
        </span>
        <span class="navbar-brand-meta">
          <span class="navbar-brand-title">HECHAM ACADEMY</span>
          <span class="navbar-brand-sub">Learn · Explore · Excel</span>
        </span>
      </a>

      <!-- CENTER: Primary Navigation -->
      <nav aria-label="Main Navigation">
        <ul class="navbar-links">${linksHtml}</ul>
      </nav>

      <!-- RIGHT EDGE: Language Switcher & Replay Welcome Video -->
      <div class="navbar-actions">
        <button type="button" class="intro-replay-icon-btn" id="nav-replay-intro" title="${t.nav.watchIntro}" aria-label="${t.nav.watchIntro}">
          ▶
        </button>
        <button type="button" class="lang-toggle-btn" id="nav-lang-toggle" aria-label="Switch Language">
          <span aria-hidden="true">🌐</span>
          <span>${t.nav.switchLang}</span>
        </button>
        <button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-label="Toggle Navigation Menu" aria-expanded="false">
          ☰
        </button>
      </div>
    </div>

    <div class="mobile-drawer" id="mobile-drawer">
      ${navItems
        .map(
          (item) => `
          <a href="${buildPath(lang, item.id)}" data-nav-page="${item.id}" class="nav-link ${currentPage === item.id ? 'is-active' : ''}">
            ${item.label}
          </a>`
        )
        .join('')}
      <button type="button" class="btn btn-gold" id="mobile-replay-intro" style="margin-top: 12px;">
        ▶ ${t.nav.watchIntro}
      </button>
    </div>
  `;

  // Wire navigation clicks
  header.querySelectorAll('[data-nav-page]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const targetPage = el.getAttribute('data-nav-page');
      navigateTo(lang, targetPage);
    });
  });

  // Wire language toggle (preserves active page!)
  header.querySelector('#nav-lang-toggle').addEventListener('click', () => {
    navigateTo(nextLang, currentPage);
  });

  // Wire replay intro
  const replay = () => {
    const drawer = header.querySelector('#mobile-drawer');
    if (drawer) drawer.classList.remove('is-open');
    onReplayIntro();
  };
  header.querySelector('#nav-replay-intro').addEventListener('click', replay);
  header.querySelector('#mobile-replay-intro').addEventListener('click', replay);

  // Wire mobile menu toggle
  const menuBtn = header.querySelector('#mobile-menu-toggle');
  const drawer = header.querySelector('#mobile-drawer');
  menuBtn.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.textContent = isOpen ? '✕' : '☰';
  });
}

  // ---- src\components\Footer.js ----
/**
 * Footer Component for HECHAM ACADEMY
 */



function renderFooter(lang, { onReplayIntro }) {
  const t = UI_TEXT[lang];
  const footer = document.getElementById('site-footer');

  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <div class="footer-brand-row">
            <img src="${assetUrl('logo.jpg')}" alt="HECHAM ACADEMY">
            <div>
              <strong style="display:block;font-family:var(--font-display);color:var(--gold-300);letter-spacing:0.08em;">HECHAM ACADEMY</strong>
              <span style="font-size:0.8rem;color:var(--teal-300);">${t.taglineEn} · ${t.taglineAr}</span>
            </div>
          </div>
          <p style="font-size:0.93rem;color:var(--text-on-dark-muted);line-height:1.75;max-width:340px;">
            ${t.footer.desc}
          </p>
        </div>

        <div class="footer-col">
          <h4>${t.footer.colPlatform}</h4>
          <ul class="footer-links">
            <li><a href="${buildPath(lang, 'home')}" data-footer-page="home">${t.nav.home}</a></li>
            <li><a href="${buildPath(lang, 'about')}" data-footer-page="about">${t.nav.about}</a></li>
            <li><a href="${buildPath(lang, 'contact')}" data-footer-page="contact">${t.nav.contact}</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>${t.footer.colSpecialties}</h4>
          <ul class="footer-links">
            <li><a href="${buildPath(lang, 'physics')}" data-footer-page="physics">${t.nav.physics}</a></li>
            <li><a href="${buildPath(lang, 'science')}" data-footer-page="science">${t.nav.science}</a></li>
            <li><a href="${buildPath(lang, 'assessments')}" data-footer-page="assessments">${t.nav.assessments}</a></li>
            <li><a href="${buildPath(lang, 'library')}" data-footer-page="library">${t.nav.library}</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>${t.footer.colConnect}</h4>
          <ul class="footer-links">
            <li><span style="color:var(--gold-300);font-family:var(--font-mono);font-size:0.86rem;">hechamacademy.com</span></li>
            <li><span style="color:var(--text-on-dark-muted);font-family:var(--font-mono);font-size:0.86rem;">info@hechamacademy.com</span></li>
            <li><button type="button" id="footer-replay-intro">▶ ${t.footer.replayIntro}</button></li>
            <li><button type="button" id="footer-switch-lang">🌐 ${t.nav.switchLang}</button></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>${t.footer.copyright}</span>
        <span style="font-family:var(--font-mono);font-size:0.82rem;color:var(--gold-400);">/ar &amp; /en · RTL &amp; LTR Ready</span>
      </div>
    </div>
  `;

  footer.querySelectorAll('[data-footer-page]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(lang, a.getAttribute('data-footer-page'));
    });
  });

  footer.querySelector('#footer-replay-intro').addEventListener('click', onReplayIntro);
  footer.querySelector('#footer-switch-lang').addEventListener('click', () => {
    const nextLang = lang === 'ar' ? 'en' : 'ar';
    navigateTo(nextLang, 'home');
  });
}

  // ---- src\components\LessonModal.js ----
/**
 * LessonModal — Full 7-Section Structured Lesson Viewer
 * Renders:
 * 1. Lesson Title  2. Learning Objectives  3. Structured Scientific Explanation
 * 4. Precision Scientific SVG Diagram  5. Step-by-Step Worked Example
 * 6. Interactive Self-Check Question  7. Downloadable Lesson Files
 */



function openLessonModal(lesson, lang) {
  const t = UI_TEXT[lang].physics;
  const common = UI_TEXT[lang].common;

  let backdrop = document.getElementById('lesson-modal-backdrop');
  if (backdrop) backdrop.remove();

  backdrop = document.createElement('div');
  backdrop.id = 'lesson-modal-backdrop';
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');

  const example = lesson.workedExample[lang];
  const check = lesson.selfCheck;

  backdrop.innerHTML = `
    <div class="lesson-modal">
      <div class="lesson-modal-header">
        <div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <span class="pill-badge pill-badge-gold">${lesson.gradeLabel[lang]}</span>
            ${lesson.unit ? `<span class="pill-badge pill-badge-teal-dark">${lesson.unit[lang]}</span>` : ''}
          </div>
          <h2 style="font-size:1.45rem;font-weight:800;line-height:1.3;">${lesson.title[lang]}</h2>
        </div>
        <button type="button" class="modal-close-btn" id="lesson-modal-close" aria-label="${common.close}">✕</button>
      </div>

      <div class="lesson-modal-body">
        <!-- 1. Learning Objectives -->
        <section class="lesson-block">
          <h3 class="lesson-block-title">🎯 ${t.objectives}</h3>
          <ul class="objectives-list">
            ${lesson.objectives[lang].map((obj) => `<li>${obj}</li>`).join('')}
          </ul>
        </section>

        <!-- 2. Structured Scientific Explanation -->
        <section class="lesson-block">
          <h3 class="lesson-block-title">📘 ${t.explanation}</h3>
          <div style="display:grid;gap:12px;color:var(--text-body);line-height:1.8;">
            ${lesson.explanation[lang].map((para) => `<p>${para}</p>`).join('')}
          </div>
        </section>

        <!-- 3. Precision Scientific Illustration -->
        <section class="lesson-block">
          <h3 class="lesson-block-title">🔬 ${t.diagram}</h3>
          <div class="diagram-frame">
            ${renderScientificDiagram(lesson.diagramKey, lang)}
          </div>
        </section>

        <!-- 4. Step-by-Step Worked Example -->
        <section class="lesson-block">
          <h3 class="lesson-block-title">🧮 ${t.workedExample}</h3>
          <div class="worked-example-box">
            <p style="font-weight:700;color:var(--navy-900);">${example.problem}</p>
            <ol style="padding-inline-start:20px;display:grid;gap:8px;color:var(--text-body);">
              ${example.steps.map((s) => `<li>${s}</li>`).join('')}
            </ol>
            <p style="font-weight:800;color:var(--teal-600);margin-top:4px;">✓ ${example.answer}</p>
          </div>
        </section>

        <!-- 5. Quick Self-Assessment Question -->
        <section class="lesson-block">
          <h3 class="lesson-block-title">⚡ ${t.selfCheck}</h3>
          <p style="font-weight:700;color:var(--navy-900);margin-bottom:8px;">${check.question[lang]}</p>
          <div id="lesson-check-options">
            ${check.options[lang]
              .map((opt, idx) => `<button type="button" class="check-q-option" data-opt-idx="${idx}">${opt}</button>`)
              .join('')}
          </div>
          <div id="lesson-check-feedback" style="margin-top:12px;display:none;"></div>
        </section>

        <!-- 6. Downloadable Files -->
        <section class="lesson-block">
          <h3 class="lesson-block-title">📥 ${t.downloads}</h3>
          <div style="display:grid;gap:10px;">
            ${lesson.downloads
              .map(
                (file, i) => `
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:12px 16px;border-radius:10px;background:var(--ivory-100);border:1px solid var(--border-light);">
                <div>
                  <strong style="display:block;color:var(--navy-900);">${file.title[lang]}</strong>
                  <span style="font-size:0.82rem;color:var(--text-muted);">${file.size}</span>
                </div>
                <button type="button" class="btn btn-navy btn-sm" data-dl-idx="${i}">
                  ⬇ ${t.downloadBtn}
                </button>
              </div>`
              )
              .join('')}
          </div>
        </section>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.classList.add('no-scroll');
  requestAnimationFrame(() => backdrop.classList.add('is-open'));

  const closeModal = () => {
    backdrop.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    setTimeout(() => backdrop.remove(), 240);
  };

  backdrop.querySelector('#lesson-modal-close').addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  // Self-check interactivity
  const optButtons = backdrop.querySelectorAll('[data-opt-idx]');
  const feedbackEl = backdrop.querySelector('#lesson-check-feedback');
  optButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = Number(btn.getAttribute('data-opt-idx'));
      optButtons.forEach((b, idx) => {
        b.classList.remove('is-correct', 'is-wrong');
        if (idx === check.correctIndex) b.classList.add('is-correct');
        else if (idx === chosen) b.classList.add('is-wrong');
      });
      const isRight = chosen === check.correctIndex;
      feedbackEl.style.display = 'block';
      feedbackEl.innerHTML = `
        <div class="quiz-explanation-box">
          <strong>${isRight ? t.correctMsg : t.wrongMsg}</strong>
          <p style="margin-top:6px;">${check.explanation[lang]}</p>
        </div>`;
    });
  });

  // Download buttons
  backdrop.querySelectorAll('[data-dl-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const file = lesson.downloads[Number(btn.getAttribute('data-dl-idx'))];
      downloadStudyResource({
        fileName: file.fileName,
        title: file.title[lang],
        subject: lesson.unit ? lesson.unit[lang] : 'Science',
        grade: lesson.gradeLabel[lang],
        summary: lesson.summary[lang],
        toastMsg: common.downloadedToast
      });
    });
  });
}

  // ---- src\pages\HomePage.js ----
/**
 * HomePage — Main Entry Portal for HECHAM ACADEMY
 * Contains all 6 required sections:
 * 1. Top Navbar (rendered globally)
 * 2. Hero Welcome Section with 3D Scientific Background
 * 3. Core Educational Tracks (Physics & Science)
 * 4. Latest Academic Resources
 * 5. Interactive Learning Zone (Live Ohm's Law Simulator + Assessments CTA)
 * 6. Footer (rendered globally)
 */







function renderHomePage(container, lang) {
  const t = UI_TEXT[lang].home;
  const libText = UI_TEXT[lang].library;
  const common = UI_TEXT[lang].common;
  const featuredResources = LIBRARY_FILES.slice(0, 4);

  container.innerHTML = `
    <!-- 2. HERO WELCOME SECTION WITH 3D SCIENTIFIC BACKGROUND -->
    <section class="hero-section">
      <canvas class="hero-canvas-layer" id="hero-3d-canvas" aria-hidden="true"></canvas>
      <div class="hero-grid-overlay" aria-hidden="true"></div>

      <div class="container hero-content-grid">
        <div>
          <div class="hero-eyebrow-row">
            <span class="pill-badge pill-badge-gold">✦ ${t.badge}</span>
          </div>

          <h1 class="hero-title">${t.heroTitle}</h1>
          <p class="hero-description">${t.heroSubtitle}</p>

          <div class="hero-cta-row">
            <button type="button" class="btn btn-gold" data-go-page="physics">
              <span>⚛ ${t.ctaPhysics}</span>
            </button>
            <button type="button" class="btn btn-teal" data-go-page="science">
              <span>🧬 ${t.ctaScience}</span>
            </button>
            <button type="button" class="btn btn-outline-light" data-go-page="assessments">
              <span>⚡ ${t.ctaAssessments}</span>
            </button>
                        <a href="./lab3d.html" class="btn btn-teal">
              <span>🧊 ${lang === 'ar' ? 'المختبر ثلاثي الأبعاد (3D)' : '3D Virtual Lab'}</span>
            </a>
          </div>

          <div class="hero-pillars-strip">
            ${t.pillars
              .map(
                (p, idx) => `
              <button type="button" class="hero-pillar-chip" data-go-page="${idx === 0 ? 'physics' : idx === 1 ? 'science' : 'assessments'}" style="text-align:start;">
                <span class="hero-pillar-num">${p.num}</span>
                <span class="hero-pillar-name">${p.name}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="hero-visual-panel">
          <div class="hero-holo-card">
            <div class="hero-holo-top">
              <div>
                <span class="pill-badge pill-badge-teal-dark" style="margin-bottom:8px;">${t.holoTag}</span>
                <h2 style="font-size:1.3rem;font-weight:800;color:var(--ivory-50);">${t.holoTitle}</h2>
              </div>
              <div class="hero-holo-logo-badge">
                <img src="${assetUrl('logo.jpg')}" alt="HECHAM ACADEMY Emblem">
              </div>
            </div>

            <p style="font-size:0.93rem;color:var(--text-on-dark-muted);line-height:1.7;">${t.holoSub}</p>

            <div class="hero-holo-metrics">
              ${t.metrics
                .map(
                  (m) => `
                <div class="holo-metric">
                  <strong>${m.val}</strong>
                  <span>${m.label}</span>
                </div>`
                )
                .join('')}
            </div>

            <div class="hero-live-formula-bar">
              <span style="font-size:0.9rem;color:var(--gold-300);font-weight:700;display:flex;align-items:center;gap:12px;flex-wrap:wrap;direction:ltr;">
                ${math(`${v('E')} = ${frac(`${v('k')}|${v('Q')}|`, v('r', '', '2'))}`)}
                <span>·</span>
                ${math(`${v('I')} = ${frac(v('V'), v('R'))}`)}
              </span>
              <code>hechamacademy.com</code>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. CORE EDUCATIONAL TRACKS (PHYSICS & SCIENCE) -->
    <section class="section">
      <div class="container">
        <div class="section-header section-header-center">
          <span class="pill-badge pill-badge-gold-light">${t.tracksEyebrow}</span>
          <h2 class="section-title">${t.tracksTitle}</h2>
          <p class="section-subtitle">${t.tracksSubtitle}</p>
        </div>

        <div class="tracks-grid">
          <!-- Physics Track -->
          <article class="track-card track-card-physics">
            <span class="track-card-num" aria-hidden="true">01</span>
            <div style="display:flex;flex-direction:column;gap:18px;">
              <div class="track-card-head">
                <div class="track-icon-box" aria-hidden="true">
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <circle cx="12" cy="12" r="2.2" fill="currentColor"/>
                    <ellipse cx="12" cy="12" rx="10" ry="4.2"/>
                    <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)"/>
                    <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)"/>
                  </svg>
                </div>
                <div>
                  <span style="font-size:0.78rem;color:var(--gold-300);letter-spacing:0.1em;text-transform:uppercase;font-weight:700;">PHYSICS</span>
                  <h3>${t.physicsCardTitle}</h3>
                </div>
              </div>
              <p>${t.physicsCardDesc}</p>
              <div class="track-sub-pills">
                ${t.physicsPills.map((pill) => `<span class="track-sub-pill">${pill}</span>`).join('')}
              </div>
              <div class="track-diagram-preview">
                ${renderScientificDiagram('electric-field', lang)}
              </div>
            </div>
                        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
              <button type="button" class="btn btn-gold" data-go-page="physics">
                <span>${t.enterSection}</span>
                <span aria-hidden="true">${lang === 'ar' ? '←' : '→'}</span>
              </button>
              <a href="https://hechamg-code.github.io/physics-grade10-T2/" target="_blank" rel="noopener noreferrer" class="btn btn-teal">
                <span>${lang === 'ar' ? '⚛️ فيزياء العاشر (ف2) — القوى وقوانين نيوتن' : '⚛️ Grade 10 Physics (T2)'}</span>
              </a>
            </div>
          </article>

          <!-- Science Track -->
          <article class="track-card track-card-science">
            <span class="track-card-num" aria-hidden="true">02</span>
            <div style="display:flex;flex-direction:column;gap:18px;">
              <div class="track-card-head">
                <div class="track-icon-box" aria-hidden="true">
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M9 3h6M10 3v5.5L5.2 17.8A2 2 0 0 0 7 20.7h10a2 2 0 0 0 1.8-2.9L14 8.5V3"/>
                    <path d="M7.5 15h9"/>
                  </svg>
                </div>
                <div>
                  <span style="font-size:0.78rem;color:var(--teal-300);letter-spacing:0.1em;text-transform:uppercase;font-weight:700;">SCIENCE</span>
                  <h3>${t.scienceCardTitle}</h3>
                </div>
              </div>
              <p>${t.scienceCardDesc}</p>
              <div class="track-sub-pills">
                ${t.sciencePills.map((pill) => `<span class="track-sub-pill">${pill}</span>`).join('')}
              </div>
              <div class="track-diagram-preview">
                ${renderScientificDiagram('animal-cell', lang)}
              </div>
            </div>
            <div>
              <button type="button" class="btn btn-teal" data-go-page="science">
                <span>${t.enterSection}</span>
                <span aria-hidden="true">${lang === 'ar' ? '←' : '→'}</span>
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 4. LATEST ACADEMIC RESOURCES -->
    <section class="section section-ivory">
      <div class="container">
        <div class="section-header-split">
          <div class="section-header">
            <span class="pill-badge pill-badge-teal">${t.resourcesEyebrow}</span>
            <h2 class="section-title">${t.resourcesTitle}</h2>
            <p class="section-subtitle">${t.resourcesSubtitle}</p>
          </div>
          <button type="button" class="btn btn-navy" data-go-page="library">
            📚 ${t.viewAllLibrary}
          </button>
        </div>

        <div class="grid-4">
          ${featuredResources
            .map(
              (item, idx) => `
            <article class="academic-card">
              <div class="card-meta-row">
                <span class="pill-badge pill-badge-gold-light">${libText.types[item.type]}</span>
                <span style="font-size:0.8rem;color:var(--text-muted);font-weight:600;">${item.size}</span>
              </div>
              <h3>${item.title[lang]}</h3>
              <p>${item.desc[lang]}</p>
              <div class="card-footer-row">
                <span class="pill-badge pill-badge-navy">${item.gradeLabel[lang]}</span>
                <button type="button" class="btn btn-outline-dark btn-sm" data-home-dl="${idx}">
                  ⬇ ${libText.download}
                </button>
              </div>
            </article>`
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- 5. INTERACTIVE LEARNING ZONE (LIVE OHM'S LAW LAB + ASSESSMENTS) -->
    <section class="section section-dark">
      <div class="container">
        <div class="section-header">
          <span class="pill-badge pill-badge-gold">03 · ${t.interactiveEyebrow}</span>
          <h2 class="section-title">${t.interactiveTitle}</h2>
          <p class="section-subtitle">${t.interactiveSubtitle}</p>
        </div>

        <div class="interactive-lab-box">
          <div>
            <h3 style="font-size:1.32rem;font-weight:800;color:var(--gold-300);margin-bottom:8px;">⚡ ${t.labTitle}</h3>
            <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;color:var(--ivory-100);direction:ltr;justify-content:flex-start;">
              ${math(`${v('I')} = ${frac(v('V'), v('R'))}`, true)}
              ${math(`${v('P')} = ${v('V')} · ${v('I')} = ${frac(v('V', '', '2'), v('R'))}`, true)}
            </div>

            <div class="sim-control-group">
              <div class="sim-slider-row">
                <div class="sim-slider-label">
                  <label for="sim-voltage">${t.voltageLabel}</label>
                  <output id="sim-voltage-out">12 V</output>
                </div>
                <input type="range" id="sim-voltage" class="sim-range" min="2" max="24" step="1" value="12">
              </div>

              <div class="sim-slider-row">
                <div class="sim-slider-label">
                  <label for="sim-resistance">${t.resistanceLabel}</label>
                  <output id="sim-resistance-out">6 Ω</output>
                </div>
                <input type="range" id="sim-resistance" class="sim-range" min="2" max="24" step="1" value="6">
              </div>
            </div>

            <div class="sim-readout-grid">
              <div class="sim-readout-card">
                <span>${t.currentOut}</span>
                <strong id="sim-current-val">2.00 A</strong>
              </div>
              <div class="sim-readout-card">
                <span>${t.powerOut}</span>
                <strong id="sim-power-val">24.0 W</strong>
              </div>
              <div class="sim-readout-card">
                <span>${t.lampState}</span>
                <strong id="sim-lamp-val">50%</strong>
              </div>
            </div>

            <div style="margin-top:24px;">
              <button type="button" class="btn btn-gold" data-go-page="assessments">
                🎯 ${t.goAssessments}
              </button>
            </div>
          </div>

          <div class="sim-visual-stage">
            <svg viewBox="0 0 420 250" id="ohm-live-svg" role="img" aria-label="Interactive Electric Circuit">
              <!-- Glow behind bulb -->
              <circle id="svg-bulb-glow" cx="210" cy="56" r="46" fill="rgba(245, 225, 164, 0.35)"/>
              <!-- Wire Loop -->
              <rect x="70" y="56" width="280" height="140" rx="16" fill="none" stroke="#2dd4bf" stroke-width="3.2"/>
              <!-- Battery Left -->
              <rect x="54" y="102" width="32" height="48" fill="#07152a"/>
              <line x1="52" y1="114" x2="88" y2="114" stroke="#f5e1a4" stroke-width="4"/>
              <line x1="62" y1="136" x2="78" y2="136" stroke="#f5e1a4" stroke-width="2.5"/>
              <text id="svg-v-label" x="20" y="130" fill="#f5e1a4" font-size="14" font-family="JetBrains Mono">12V</text>
              <!-- Lamp Top -->
              <circle id="svg-bulb-core" cx="210" cy="56" r="22" fill="#f5e1a4" stroke="#ffffff" stroke-width="2"/>
              <path d="M 200 56 Q 205 46, 210 56 T 220 56" fill="none" stroke="#0b1d3a" stroke-width="2"/>
              <!-- Resistor Bottom -->
              <rect x="155" y="182" width="110" height="28" fill="#07152a"/>
              <polyline points="155,196 167,184 181,208 195,184 209,208 223,184 237,208 251,184 265,196" fill="none" stroke="#ddb852" stroke-width="3"/>
              <text id="svg-r-label" x="210" y="232" text-anchor="middle" fill="#ddb852" font-size="14" font-family="JetBrains Mono">R = 6 Ω</text>
              <!-- Current readout arrow -->
              <polygon points="350,136 343,122 357,122" fill="#f5e1a4"/>
              <text id="svg-i-label" x="362" y="131" fill="#5eead4" font-size="13" font-family="JetBrains Mono">2.00A</text>
            </svg>
          </div>
        </div>
      </div>
    </section>
  `;

  // Initialize 3D Scientific Canvas
  const canvasEl = container.querySelector('#hero-3d-canvas');
  const scienceCanvas = new Science3DCanvas(canvasEl);

  // Wire navigation CTA buttons
  container.querySelectorAll('[data-go-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateTo(lang, btn.getAttribute('data-go-page'));
    });
  });

  // Wire featured resource downloads
  container.querySelectorAll('[data-home-dl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = featuredResources[Number(btn.getAttribute('data-home-dl'))];
      downloadStudyResource({
        fileName: `${item.id}-HechamAcademy.txt`,
        title: item.title[lang],
        subject: item.subjectLabel[lang],
        grade: item.gradeLabel[lang],
        summary: item.desc[lang],
        toastMsg: common.downloadedToast
      });
    });
  });

  // Wire Live Ohm's Law Interactive Simulator
  const vInput = container.querySelector('#sim-voltage');
  const rInput = container.querySelector('#sim-resistance');
  const vOut = container.querySelector('#sim-voltage-out');
  const rOut = container.querySelector('#sim-resistance-out');
  const iVal = container.querySelector('#sim-current-val');
  const pVal = container.querySelector('#sim-power-val');
  const lVal = container.querySelector('#sim-lamp-val');
  const bulbGlow = container.querySelector('#svg-bulb-glow');
  const bulbCore = container.querySelector('#svg-bulb-core');
  const svgV = container.querySelector('#svg-v-label');
  const svgR = container.querySelector('#svg-r-label');
  const svgI = container.querySelector('#svg-i-label');

  function updateSim() {
    const V = Number(vInput.value);
    const R = Number(rInput.value);
    const I = V / R;
    const P = V * I;
    const brightness = Math.min(100, Math.round((P / 120) * 100));
    const glowAlpha = Math.min(0.85, 0.1 + brightness / 120);

    vOut.textContent = `${V} V`;
    rOut.textContent = `${R} Ω`;
    iVal.textContent = `${I.toFixed(2)} A`;
    pVal.textContent = `${P.toFixed(1)} W`;
    lVal.textContent = `${brightness}%`;

    svgV.textContent = `${V}V`;
    svgR.textContent = `R = ${R} Ω`;
    svgI.textContent = `${I.toFixed(2)}A`;
    bulbGlow.setAttribute('r', String(28 + brightness * 0.34));
    bulbGlow.setAttribute('fill', `rgba(245, 225, 164, ${glowAlpha.toFixed(2)})`);
    bulbCore.setAttribute('opacity', String(Math.max(0.35, 0.35 + brightness / 140)));
  }

  vInput.addEventListener('input', updateSim);
  rInput.addEventListener('input', updateSim);
  updateSim();

  // Return cleanup function for router unmount
  return () => {
    scienceCanvas.destroy();
  };
}

  // ---- src\pages\PhysicsPage.js ----
/**
 * PhysicsPage — Flagship Department Page (/ar/physics, /en/physics)
 * Grade Tiers: Grade 10, Grade 11, Grade 12, Advanced Physics
 * Views: Lesson Explanations, Laws & Equations, Worksheets, Interactive Quizzes
 */







function renderPhysicsPage(container, lang) {
  const t = UI_TEXT[lang].physics;
  const common = UI_TEXT[lang].common;
  let activeGrade = 'all';
  let activeView = 'lessons';

  container.innerHTML = `
    <section class="page-hero-banner">
      <div class="container page-hero-inner">
        <span class="pill-badge pill-badge-gold">${t.badge}</span>
        <h1>${t.title}</h1>
        <p>${t.subtitle}</p>
      </div>
    </section>

    <section class="section-compact">
      <div class="container">
        <!-- Grade Level Selector -->
        <div class="tabs-bar" id="physics-grade-tabs" role="tablist">
          ${t.grades
            .map(
              (g) => `
            <button type="button" class="tab-btn ${g.id === activeGrade ? 'is-active' : ''}" data-grade="${g.id}">
              ${g.label}
            </button>`
            )
            .join('')}
        </div>

        <!-- Resource Category Selector -->
        <div class="sub-filter-bar" id="physics-view-tabs">
          ${t.views
            .map(
              (v) => `
            <button type="button" class="sub-filter-btn ${v.id === activeView ? 'is-active' : ''}" data-view="${v.id}">
              ${v.label}
            </button>`
            )
            .join('')}
        </div>

        <article class="academic-card" style="background:linear-gradient(140deg,var(--navy-900),var(--navy-800));color:var(--ivory-50);padding:26px;margin-bottom:24px;border-color:rgba(212,175,55,0.45);">
          <div class="card-meta-row">
            <span class="pill-badge pill-badge-gold">🚀 ${lang === 'ar' ? 'منصة تفاعلية · الفصل الثاني' : 'Interactive Platform · Term 2'}</span>
            <span class="pill-badge pill-badge-teal-dark">${lang === 'ar' ? 'الصف العاشر' : 'Grade 10'}</span>
          </div>
          <h3 style="color:var(--ivory-50);font-size:1.3rem;">${lang === 'ar' ? 'منصة فيزياء الصف العاشر التفاعلية — القوى وقوانين نيوتن' : 'Grade 10 Interactive Physics — Forces & Newton’s Laws'}</h3>
          <p style="color:var(--text-on-dark-muted);">${lang === 'ar' ? 'محاكيات وتجارب افتراضية حيّة، بنك مصطلحات، بنك أسئلة محلول، واختبارات إلكترونية مع شهادات إنجاز رقمية (مدرسة المعارف الحلقة الثالثة بنين).' : 'Live virtual simulations, bilingual glossary, solved question bank, and interactive quizzes with digital certificates.'}</p>
          <div class="card-footer-row">
            <a href="https://hechamg-code.github.io/physics-grade10-T2/" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm">
              ${lang === 'ar' ? '🌐 فتح المنصة التفاعلية ←' : '🌐 Open Interactive Platform →'}
            </a>
          </div>
        </article>

        <div id="physics-content-area"></div>      </div>
    </section>
  `;

  const contentArea = container.querySelector('#physics-content-area');

  function renderContent() {
    if (activeView === 'lessons') {
      const filtered = PHYSICS_LESSONS.filter((l) => activeGrade === 'all' || l.grade === activeGrade);
      contentArea.innerHTML = `
        <div class="grid-2">
          ${filtered
            .map(
              (lesson) => `
            <article class="academic-card">
              <div class="card-meta-row">
                <span class="pill-badge pill-badge-gold-light">${lesson.gradeLabel[lang]}</span>
                <span class="pill-badge pill-badge-teal">${lesson.unit[lang]}</span>
              </div>
              <h3>${lesson.title[lang]}</h3>
              <p>${lesson.summary[lang]}</p>
              <div class="diagram-frame" style="padding:12px;">
                ${renderScientificDiagram(lesson.diagramKey, lang)}
              </div>
              <div class="card-footer-row">
                <span style="font-size:0.84rem;color:var(--text-muted);font-weight:600;">⏱ ${lesson.duration[lang]} · 7 ${lang === 'ar' ? 'عناصر تعليمية' : 'lesson modules'}</span>
                <button type="button" class="btn btn-navy btn-sm" data-open-lesson="${lesson.id}">
                  📖 ${t.openLesson}
                </button>
              </div>
            </article>`
            )
            .join('')}
        </div>
      `;

      contentArea.querySelectorAll('[data-open-lesson]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const found = PHYSICS_LESSONS.find((l) => l.id === btn.getAttribute('data-open-lesson'));
          if (found) openLessonModal(found, lang);
        });
      });
    } else if (activeView === 'equations') {
      const eqs = PHYSICS_EQUATIONS.filter((e) => activeGrade === 'all' || e.grade === activeGrade);
      contentArea.innerHTML = `
        <div class="grid-2">
          ${eqs
            .map(
              (eq) => `
            <article class="academic-card">
              <div class="card-meta-row">
                <strong style="color:var(--navy-900);font-size:1.05rem;">${eq.name[lang]}</strong>
                <span class="pill-badge pill-badge-navy">${t.grades.find((g) => g.id === eq.grade)?.label || ''}</span>
              </div>
              <div class="equation-box">${eq.formula}</div>
              <p style="font-size:0.88rem;color:var(--text-muted);">${eq.vars[lang]}</p>
            </article>`
            )
            .join('')}
        </div>
      `;
    } else if (activeView === 'worksheets') {
      const sheets = LIBRARY_FILES.filter(
        (f) => f.subject === 'physics' && (activeGrade === 'all' || f.grade === activeGrade)
      );
      contentArea.innerHTML = `
        <div class="grid-3">
          ${sheets
            .map(
              (file) => `
            <article class="academic-card">
              <div class="card-meta-row">
                <span class="pill-badge pill-badge-gold-light">${file.gradeLabel[lang]}</span>
                <span style="font-size:0.82rem;color:var(--text-muted);">${file.size}</span>
              </div>
              <h3>${file.title[lang]}</h3>
              <p>${file.desc[lang]}</p>
              <div class="card-footer-row">
                <span style="font-size:0.84rem;color:var(--text-muted);">${file.pages[lang]}</span>
                <button type="button" class="btn btn-navy btn-sm" data-ws-dl="${file.id}">⬇ ${t.downloadBtn}</button>
              </div>
            </article>`
            )
            .join('')}
        </div>
      `;

      contentArea.querySelectorAll('[data-ws-dl]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const file = LIBRARY_FILES.find((f) => f.id === btn.getAttribute('data-ws-dl'));
          if (file) {
            downloadStudyResource({
              fileName: `${file.id}-HechamAcademy.txt`,
              title: file.title[lang],
              subject: file.subjectLabel[lang],
              grade: file.gradeLabel[lang],
              summary: file.desc[lang],
              toastMsg: common.downloadedToast
            });
          }
        });
      });
    } else {
      // Interactive quizzes shortcut panel
      contentArea.innerHTML = `
        <div class="academic-card" style="background:linear-gradient(140deg,var(--navy-900),var(--navy-800));color:var(--ivory-50);padding:36px;align-items:flex-start;">
          <span class="pill-badge pill-badge-gold">⚡ ${lang === 'ar' ? 'اختبارات الفيزياء التفاعلية' : 'Interactive Physics Assessments'}</span>
          <h3 style="color:var(--ivory-50);font-size:1.55rem;">${lang === 'ar' ? 'اختبر إتقانك لقوانين الفيزياء بأسئلة عشوائية وتصحيح تلقائي' : 'Test Your Physics Mastery with Randomized Auto-Graded Exams'}</h3>
          <p style="color:var(--text-on-dark-muted);max-width:640px;">${lang === 'ar' ? 'يتضمن نظام الاختبارات تفسيراً علمياً فورياً لكل سؤال وتقرير أداء تفصيلي حسب المهارة والموضوع.' : 'Includes instant scientific explanations for every question and a topic-by-topic performance report.'}</p>
          <button type="button" class="btn btn-gold" id="physics-go-quiz">
            🎯 ${lang === 'ar' ? 'الانتقال إلى الاختبار التفاعلي للفيزياء' : 'Launch Physics Assessment'}
          </button>
        </div>
      `;
      contentArea.querySelector('#physics-go-quiz').addEventListener('click', () => {
        navigateTo(lang, 'assessments');
      });
    }
  }

  container.querySelectorAll('#physics-grade-tabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGrade = btn.getAttribute('data-grade');
      container.querySelectorAll('#physics-grade-tabs .tab-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderContent();
    });
  });

  container.querySelectorAll('#physics-view-tabs .sub-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeView = btn.getAttribute('data-view');
      container.querySelectorAll('#physics-view-tabs .sub-filter-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderContent();
    });
  });

  renderContent();
}

  // ---- src\pages\SciencePage.js ----
/**
 * SciencePage — Divided into 4 clear scientific disciplines:
 * Biology, Chemistry, Physics, Environmental Science
 * Plus independent Grade Level selector menu (Grades 6–9)
 */




function renderSciencePage(container, lang) {
  const t = UI_TEXT[lang].science;
  const physT = UI_TEXT[lang].physics;
  let activeDomain = 'all';
  let activeGrade = 'all';

  const domainIcons = {
    biology: '🧬',
    chemistry: '⚗️',
    physics: '⚡',
    environment: '🌿'
  };

  container.innerHTML = `
    <section class="page-hero-banner">
      <div class="container page-hero-inner">
        <span class="pill-badge pill-badge-teal-dark">${t.badge}</span>
        <h1>${t.title}</h1>
        <p>${t.subtitle}</p>
      </div>
    </section>

    <section class="section-compact">
      <div class="container">
        <!-- 4 Core Scientific Disciplines Overview Cards -->
        <div class="grid-4" style="margin-bottom:28px;">
          ${t.domains
            .map(
              (d) => `
            <button type="button" class="academic-card" data-domain-card="${d.id}" style="text-align:start;cursor:pointer;">
              <div class="card-meta-row">
                <span style="font-size:1.75rem;">${domainIcons[d.id]}</span>
                <span class="pill-badge pill-badge-teal">${d.name}</span>
              </div>
              <h3>${d.name}</h3>
              <p>${d.desc}</p>
            </button>`
            )
            .join('')}
        </div>

        <!-- Discipline Filter + Independent Grade Level Selector Menu -->
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;padding:18px 20px;border-radius:var(--radius-md);background:var(--ivory-100);border:1px solid var(--border-light);margin-bottom:28px;">
          <div class="tabs-bar" style="margin-bottom:0;" id="science-domain-tabs">
            <button type="button" class="tab-btn is-active" data-domain="all">${t.allDomains}</button>
            ${t.domains
              .map((d) => `<button type="button" class="tab-btn" data-domain="${d.id}">${domainIcons[d.id]} ${d.name}</button>`)
              .join('')}
          </div>

          <div style="display:flex;align-items:center;gap:10px;min-width:240px;">
            <label for="science-grade-select" style="font-size:0.88rem;font-weight:700;color:var(--navy-800);white-space:nowrap;">${t.gradeLabel}</label>
            <select id="science-grade-select" class="select-field" style="padding:9px 14px;">
              ${t.grades.map((g) => `<option value="${g.id}">${g.label}</option>`).join('')}
            </select>
          </div>
        </div>

        <div id="science-lessons-grid"></div>
      </div>
    </section>
  `;

  const grid = container.querySelector('#science-lessons-grid');
  const gradeSelect = container.querySelector('#science-grade-select');

  function syncDomainButtons() {
    container.querySelectorAll('#science-domain-tabs .tab-btn').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-domain') === activeDomain);
    });
  }

  function renderLessons() {
    const filtered = SCIENCE_LESSONS.filter(
      (item) => (activeDomain === 'all' || item.domain === activeDomain) && (activeGrade === 'all' || item.grade === activeGrade)
    );

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="academic-card" style="text-align:center;padding:42px;">
          <p style="font-size:1.05rem;font-weight:600;color:var(--navy-800);">${t.noResults}</p>
        </div>`;
      return;
    }

    grid.innerHTML = `
      <div class="grid-2">
        ${filtered
          .map((lesson) => {
            const domainObj = t.domains.find((d) => d.id === lesson.domain);
            return `
            <article class="academic-card">
              <div class="card-meta-row">
                <span class="pill-badge pill-badge-teal">${domainIcons[lesson.domain]} ${domainObj?.name || ''}</span>
                <span class="pill-badge pill-badge-gold-light">${lesson.gradeLabel[lang]}</span>
              </div>
              <h3>${lesson.title[lang]}</h3>
              <p>${lesson.summary[lang]}</p>
              <div class="diagram-frame" style="padding:12px;">
                ${renderScientificDiagram(lesson.diagramKey, lang)}
              </div>
              <div class="card-footer-row">
                <span style="font-size:0.84rem;color:var(--text-muted);">${domainObj?.desc || ''}</span>
                <button type="button" class="btn btn-navy btn-sm" data-open-sci="${lesson.id}">
                  📖 ${physT.openLesson}
                </button>
              </div>
            </article>`;
          })
          .join('')}
      </div>
    `;

    grid.querySelectorAll('[data-open-sci]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = SCIENCE_LESSONS.find((l) => l.id === btn.getAttribute('data-open-sci'));
        if (found) openLessonModal(found, lang);
      });
    });
  }

  container.querySelectorAll('[data-domain-card]').forEach((card) => {
    card.addEventListener('click', () => {
      activeDomain = card.getAttribute('data-domain-card');
      syncDomainButtons();
      renderLessons();
    });
  });

  container.querySelectorAll('#science-domain-tabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeDomain = btn.getAttribute('data-domain');
      syncDomainButtons();
      renderLessons();
    });
  });

  gradeSelect.addEventListener('change', () => {
    activeGrade = gradeSelect.value;
    renderLessons();
  });

  renderLessons();
}

  // ---- src\pages\LibraryPage.js ----
/**
 * LibraryPage — Searchable & Filterable Digital Library
 * Supports PDF, PowerPoint, Worksheets, Summaries, Exam Reviews, and Activities.
 */



function renderLibraryPage(container, lang) {
  const t = UI_TEXT[lang].library;
  const common = UI_TEXT[lang].common;

  const typeIcons = {
    pdf: '📄',
    ppt: '📊',
    worksheet: '📝',
    summary: '📑',
    'exam-review': '🎓',
    activity: '🧪'
  };

  container.innerHTML = `
    <section class="page-hero-banner">
      <div class="container page-hero-inner">
        <span class="pill-badge pill-badge-gold">${t.badge}</span>
        <h1>${t.title}</h1>
        <p>${t.subtitle}</p>
      </div>
    </section>

    <section class="section-compact">
      <div class="container">
        <div class="library-toolbar">
          <input type="search" id="lib-search" class="input-field" placeholder="🔍 ${t.searchPlaceholder}">

          <select id="lib-type" class="select-field">
            <option value="all">${t.allTypes}</option>
            ${Object.entries(t.types)
              .map(([key, label]) => `<option value="${key}">${typeIcons[key]} ${label}</option>`)
              .join('')}
          </select>

          <select id="lib-subject" class="select-field">
            <option value="all">${t.allSubjects}</option>
            <option value="physics">${lang === 'ar' ? 'الفيزياء' : 'Physics'}</option>
            <option value="biology">${lang === 'ar' ? 'الأحياء' : 'Biology'}</option>
            <option value="chemistry">${lang === 'ar' ? 'الكيمياء' : 'Chemistry'}</option>
            <option value="environment">${lang === 'ar' ? 'علوم البيئة' : 'Environmental Science'}</option>
          </select>

          <select id="lib-grade" class="select-field">
            <option value="all">${t.allGrades}</option>
            <option value="g6">${lang === 'ar' ? 'الصف السادس' : 'Grade 6'}</option>
            <option value="g7">${lang === 'ar' ? 'الصف السابع' : 'Grade 7'}</option>
            <option value="g8">${lang === 'ar' ? 'الصف الثامن' : 'Grade 8'}</option>
            <option value="g10">${lang === 'ar' ? 'الصف العاشر' : 'Grade 10'}</option>
            <option value="g11">${lang === 'ar' ? 'الصف الحادي عشر' : 'Grade 11'}</option>
            <option value="g12">${lang === 'ar' ? 'الصف الثاني عشر' : 'Grade 12'}</option>
            <option value="advanced">${lang === 'ar' ? 'الفيزياء المتقدمة' : 'Advanced Physics'}</option>
          </select>
        </div>

        <p id="lib-count" style="font-weight:700;color:var(--text-muted);margin-bottom:18px;"></p>
        <div id="lib-results-grid"></div>
      </div>
    </section>
  `;

  const searchInput = container.querySelector('#lib-search');
  const typeSelect = container.querySelector('#lib-type');
  const subjectSelect = container.querySelector('#lib-subject');
  const gradeSelect = container.querySelector('#lib-grade');
  const countEl = container.querySelector('#lib-count');
  const grid = container.querySelector('#lib-results-grid');

  function renderFiles() {
    const q = searchInput.value.trim().toLowerCase();
    const selectedType = typeSelect.value;
    const selectedSubject = subjectSelect.value;
    const selectedGrade = gradeSelect.value;

    const filtered = LIBRARY_FILES.filter((file) => {
      const matchesType = selectedType === 'all' || file.type === selectedType;
      const matchesSubject = selectedSubject === 'all' || file.subject === selectedSubject;
      const matchesGrade = selectedGrade === 'all' || file.grade === selectedGrade;
      const hay = `${file.title.ar} ${file.title.en} ${file.desc.ar} ${file.desc.en} ${file.subjectLabel.ar} ${file.subjectLabel.en}`.toLowerCase();
      const matchesQuery = !q || hay.includes(q);
      return matchesType && matchesSubject && matchesGrade && matchesQuery;
    });

    countEl.textContent = `${filtered.length} ${t.resultsCount}`;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="academic-card" style="text-align:center;padding:42px;">
          <p style="font-size:1.05rem;font-weight:600;color:var(--navy-800);">${t.empty}</p>
        </div>`;
      return;
    }

    grid.innerHTML = `
      <div class="grid-3">
        ${filtered
          .map(
            (file) => `
          <article class="academic-card">
            <div class="card-meta-row">
              <span class="pill-badge pill-badge-gold-light">${typeIcons[file.type]} ${t.types[file.type]}</span>
              <span class="pill-badge pill-badge-teal">${file.subjectLabel[lang]}</span>
            </div>
            <h3>${file.title[lang]}</h3>
            <p>${file.desc[lang]}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.82rem;color:var(--text-muted);font-weight:600;">
              <span>🎓 ${file.gradeLabel[lang]}</span>
              <span>·</span>
              <span>${file.pages[lang]}</span>
              <span>·</span>
              <span>${file.size}</span>
            </div>
            <div class="card-footer-row">
              <button type="button" class="btn btn-navy btn-sm" style="width:100%;" data-lib-dl="${file.id}">
                ⬇ ${t.download}
              </button>
            </div>
          </article>`
          )
          .join('')}
      </div>
    `;

    grid.querySelectorAll('[data-lib-dl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const file = LIBRARY_FILES.find((f) => f.id === btn.getAttribute('data-lib-dl'));
        if (file) {
          downloadStudyResource({
            fileName: `${file.id}-HechamAcademy.txt`,
            title: file.title[lang],
            subject: file.subjectLabel[lang],
            grade: file.gradeLabel[lang],
            summary: file.desc[lang],
            toastMsg: common.downloadedToast
          });
        }
      });
    });
  }

  searchInput.addEventListener('input', renderFiles);
  typeSelect.addEventListener('change', renderFiles);
  subjectSelect.addEventListener('change', renderFiles);
  gradeSelect.addEventListener('change', renderFiles);

  renderFiles();
}

  // ---- src\pages\AssessmentsPage.js ----
/**
 * AssessmentsPage — Interactive Exam & Student Performance Report Engine
 * Features:
 * - Multiple-choice questions
 * - Automatic question shuffling (toggleable)
 * - Auto-grading with instant scientific explanation
 * - Live timer & final score
 * - Detailed Student Performance Report by topic/skill + print/save support
 */


function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function renderAssessmentsPage(container, lang) {
  const t = UI_TEXT[lang].assessments;
  let shuffleEnabled = true;
  let activeQuiz = null;
  let questions = [];
  let currentIndex = 0;
  let selectedOpt = null;
  let answered = false;
  let answersLog = [];
  let startTime = 0;
  let timerInterval = null;

  function clearTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function renderCatalog() {
    clearTimer();
    container.innerHTML = `
      <section class="page-hero-banner">
        <div class="container page-hero-inner">
          <span class="pill-badge pill-badge-gold">${t.badge}</span>
          <h1>${t.title}</h1>
          <p>${t.subtitle}</p>
        </div>
      </section>

      <section class="section-compact">
        <div class="container">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;padding:16px 22px;border-radius:var(--radius-md);background:var(--ivory-100);border:1px solid var(--border-light);margin-bottom:28px;">
            <label style="display:inline-flex;align-items:center;gap:10px;font-weight:700;color:var(--navy-900);cursor:pointer;">
              <input type="checkbox" id="shuffle-toggle" ${shuffleEnabled ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--teal-500);">
              <span>🔀 ${t.shuffleLabel}</span>
            </label>
            <span class="pill-badge pill-badge-teal">✓ ${lang === 'ar' ? 'تصحيح تلقائي + تفسير علمي + تقرير أداء' : 'Auto-Graded + Explanations + Skill Report'}</span>
          </div>

          <div class="grid-2" style="margin-bottom:36px;">
            ${ASSESSMENTS.map(
              (q) => `
              <article class="academic-card">
                <div class="card-meta-row">
                  <span class="pill-badge pill-badge-gold-light">${q.subject[lang]}</span>
                  <span class="pill-badge pill-badge-navy">${q.level[lang]}</span>
                </div>
                <h3>${q.title[lang]}</h3>
                <p>${q.desc[lang]}</p>
                <div class="card-footer-row">
                  <span style="font-size:0.86rem;color:var(--text-muted);font-weight:600;">
                    📝 ${q.questions.length} ${t.questionsWord} · ⏱ ${q.minutes} ${t.minutesWord}
                  </span>
                  <button type="button" class="btn btn-gold btn-sm" data-start-quiz="${q.id}">
                    ⚡ ${t.startQuiz}
                  </button>
                </div>
              </article>`
            ).join('')}
          </div>

          <!-- Scalable Roadmap Panel -->
          <div class="academic-card" style="background:linear-gradient(145deg,var(--navy-900),var(--navy-800));color:var(--ivory-50);padding:32px;border-color:rgba(212,175,55,0.4);">
            <span class="pill-badge pill-badge-gold" style="align-self:flex-start;">🚀 ${t.roadmapTitle}</span>
            <ul class="objectives-list" style="margin-top:8px;">
              ${t.roadmapItems.map((item) => `<li style="color:var(--ivory-100);">${item}</li>`).join('')}
            </ul>
          </div>
        </div>
      </section>
    `;

    container.querySelector('#shuffle-toggle').addEventListener('change', (e) => {
      shuffleEnabled = e.target.checked;
    });

    container.querySelectorAll('[data-start-quiz]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = ASSESSMENTS.find((a) => a.id === btn.getAttribute('data-start-quiz'));
        if (found) startQuiz(found);
      });
    });
  }

  function startQuiz(quiz) {
    activeQuiz = quiz;
    questions = shuffleEnabled ? shuffleArray(quiz.questions) : [...quiz.questions];
    currentIndex = 0;
    selectedOpt = null;
    answered = false;
    answersLog = [];
    startTime = Date.now();
    renderQuestion();
  }

  function formatDuration(ms) {
    const sec = Math.max(1, Math.round(ms / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function renderQuestion() {
    clearTimer();
    const q = questions[currentIndex];
    const pct = Math.round(((currentIndex + (answered ? 1 : 0)) / questions.length) * 100);
    const letters = ['A', 'B', 'C', 'D'];

    container.innerHTML = `
      <section class="section-compact">
        <div class="container">
          <div class="quiz-shell">
            <div class="quiz-header-bar">
              <div>
                <span style="font-size:0.8rem;color:var(--gold-300);font-weight:700;display:block;">${activeQuiz.title[lang]}</span>
                <strong style="font-size:1.05rem;">${t.questionOf} ${currentIndex + 1} ${t.of} ${questions.length}</strong>
              </div>
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="pill-badge pill-badge-teal-dark">${q.skill[lang]}</span>
                <span id="quiz-live-timer" style="font-family:var(--font-mono);color:var(--gold-300);font-weight:700;">⏱ ${formatDuration(Date.now() - startTime)}</span>
              </div>
            </div>

            <div class="quiz-progress-bar">
              <div class="quiz-progress-inner" style="width:${pct}%;"></div>
            </div>

            <div class="quiz-body">
              <h2 style="font-size:1.3rem;font-weight:800;color:var(--navy-900);margin-bottom:22px;line-height:1.5;">
                ${q.prompt[lang]}
              </h2>

              <div id="quiz-options-list">
                ${q.options[lang]
                  .map((opt, idx) => {
                    let cls = 'quiz-option-btn';
                    if (!answered && selectedOpt === idx) cls += ' selected';
                    if (answered && idx === q.correct) cls += ' correct';
                    else if (answered && selectedOpt === idx && idx !== q.correct) cls += ' wrong';
                    return `
                      <button type="button" class="${cls}" data-opt="${idx}" ${answered ? 'disabled' : ''}>
                        <span class="quiz-option-letter">${letters[idx]}</span>
                        <span>${opt}</span>
                      </button>`;
                  })
                  .join('')}
              </div>

              ${
                answered
                  ? `
                <div class="quiz-explanation-box">
                  <strong style="display:block;margin-bottom:6px;">💡 ${t.explanationTitle}</strong>
                  <p>${q.explanation[lang]}</p>
                </div>`
                  : ''
              }

              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-top:24px;">
                <button type="button" class="btn btn-outline-dark btn-sm" id="quiz-quit-btn">${t.backToList}</button>
                ${
                  !answered
                    ? `<button type="button" class="btn btn-gold" id="quiz-submit-btn" ${selectedOpt === null ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>${t.checkAnswer}</button>`
                    : `<button type="button" class="btn btn-navy" id="quiz-next-btn">${
                        currentIndex < questions.length - 1 ? t.nextQuestion : t.finishQuiz
                      }</button>`
                }
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    const timerEl = container.querySelector('#quiz-live-timer');
    timerInterval = setInterval(() => {
      if (timerEl) timerEl.textContent = `⏱ ${formatDuration(Date.now() - startTime)}`;
    }, 1000);

    container.querySelector('#quiz-quit-btn').addEventListener('click', renderCatalog);

    if (!answered) {
      container.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedOpt = Number(btn.getAttribute('data-opt'));
          renderQuestion();
        });
      });

      const submitBtn = container.querySelector('#quiz-submit-btn');
      if (submitBtn) {
        submitBtn.addEventListener('click', () => {
          if (selectedOpt === null) return;
          answered = true;
          answersLog.push({
            question: q,
            chosen: selectedOpt,
            isCorrect: selectedOpt === q.correct
          });
          renderQuestion();
        });
      }
    } else {
      container.querySelector('#quiz-next-btn').addEventListener('click', () => {
        if (currentIndex < questions.length - 1) {
          currentIndex++;
          selectedOpt = null;
          answered = false;
          renderQuestion();
        } else {
          renderReport();
        }
      });
    }
  }

  function renderReport() {
    clearTimer();
    const total = questions.length;
    const correctCount = answersLog.filter((a) => a.isCorrect).length;
    const percentage = Math.round((correctCount / total) * 100);
    const elapsed = formatDuration(Date.now() - startTime);

    const tierLabel =
      percentage >= 85
        ? lang === 'ar' ? 'متميز · إتقان عالٍ' : 'Distinction · High Mastery'
        : percentage >= 60
        ? lang === 'ar' ? 'جيد جداً · في الطريق الصحيح' : 'Proficient · Solid Progress'
        : lang === 'ar' ? 'يحتاج مراجعة إضافية للدروس' : 'Needs Additional Review';

    // Aggregate performance by skill
    const skillMap = new Map();
    for (const entry of answersLog) {
      const skillName = entry.question.skill[lang];
      const cur = skillMap.get(skillName) || { right: 0, total: 0 };
      cur.total += 1;
      if (entry.isCorrect) cur.right += 1;
      skillMap.set(skillName, cur);
    }

    container.innerHTML = `
      <section class="section-compact">
        <div class="container">
          <div class="quiz-shell">
            <div class="quiz-header-bar">
              <div>
                <span style="font-size:0.82rem;color:var(--gold-300);font-weight:700;">HECHAM ACADEMY</span>
                <h2 style="font-size:1.35rem;font-weight:800;">📊 ${t.reportTitle}</h2>
              </div>
              <span class="pill-badge pill-badge-gold">${tierLabel}</span>
            </div>

            <div class="quiz-body" style="display:grid;gap:26px;">
              <div style="text-align:center;">
                <div class="report-score-ring">
                  <strong>${percentage}%</strong>
                  <span style="font-size:0.82rem;color:var(--teal-300);">${t.scoreLabel}</span>
                </div>
                <div class="grid-3" style="margin-top:22px;">
                  <div class="academic-card" style="padding:16px;text-align:center;">
                    <span style="font-size:0.84rem;color:var(--text-muted);">${t.correctAnswers}</span>
                    <strong style="font-size:1.35rem;color:var(--navy-900);">${correctCount} / ${total}</strong>
                  </div>
                  <div class="academic-card" style="padding:16px;text-align:center;">
                    <span style="font-size:0.84rem;color:var(--text-muted);">${t.timeSpent}</span>
                    <strong style="font-size:1.35rem;color:var(--navy-900);direction:ltr;">${elapsed}</strong>
                  </div>
                  <div class="academic-card" style="padding:16px;text-align:center;">
                    <span style="font-size:0.84rem;color:var(--text-muted);">${activeQuiz.subject[lang]}</span>
                    <strong style="font-size:1.1rem;color:var(--teal-600);">${activeQuiz.level[lang]}</strong>
                  </div>
                </div>
              </div>

              <div class="lesson-block">
                <h3 class="lesson-block-title">🎯 ${t.skillBreakdown}</h3>
                <div style="display:grid;gap:14px;">
                  ${Array.from(skillMap.entries())
                    .map(([skill, stats]) => {
                      const pct = Math.round((stats.right / stats.total) * 100);
                      return `
                        <div>
                          <div style="display:flex;justify-content:space-between;font-weight:700;font-size:0.92rem;color:var(--navy-900);">
                            <span>${skill}</span>
                            <span>${stats.right}/${stats.total} (${pct}%)</span>
                          </div>
                          <div class="skill-bar-track">
                            <div class="skill-bar-fill" style="width:${pct}%;"></div>
                          </div>
                        </div>`;
                    })
                    .join('')}
                </div>
              </div>

              <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
                <button type="button" class="btn btn-gold" id="report-retry">🔀 ${t.retryShuffled}</button>
                <button type="button" class="btn btn-navy" id="report-print">🖨 ${t.printReport}</button>
                <button type="button" class="btn btn-outline-dark" id="report-back">${t.backToList}</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    container.querySelector('#report-retry').addEventListener('click', () => {
      shuffleEnabled = true;
      startQuiz(activeQuiz);
    });
    container.querySelector('#report-print').addEventListener('click', () => window.print());
    container.querySelector('#report-back').addEventListener('click', renderCatalog);
  }

  renderCatalog();

  return () => {
    clearTimer();
  };
}

  // ---- src\pages\AboutPage.js ----
/**
 * AboutPage — Founding Story, Mission, Vision, Specializations & Founder Profile
 */



function renderAboutPage(container, lang) {
  const t = UI_TEXT[lang].about;
  const nav = UI_TEXT[lang].nav;

  container.innerHTML = `
    <section class="page-hero-banner">
      <div class="container page-hero-inner">
        <span class="pill-badge pill-badge-gold">${t.badge}</span>
        <h1>${t.title}</h1>
        <p>${t.subtitle}</p>
      </div>
    </section>

    <section class="section-compact">
      <div class="container" style="display:grid;gap:28px;">
        <!-- Story + Identity Emblem -->
        <div class="grid-2" style="align-items:center;">
          <article class="academic-card" style="padding:32px;">
            <span class="pill-badge pill-badge-gold-light" style="align-self:flex-start;">🏛 ${t.storyTitle}</span>
            <h2 style="font-size:1.5rem;color:var(--navy-900);">${t.storyTitle}</h2>
            <p style="font-size:1rem;line-height:1.85;">${t.storyText}</p>
          </article>

          <div class="academic-card" style="background:linear-gradient(145deg,var(--navy-950),var(--navy-800));color:var(--ivory-50);padding:32px;align-items:center;text-align:center;border-color:rgba(212,175,55,0.45);">
            <div style="width:140px;height:140px;border-radius:24px;background:#ffffff;padding:10px;border:2px solid var(--gold-400);box-shadow:var(--shadow-gold);">
              <img src="${assetUrl('logo.jpg')}" alt="HECHAM ACADEMY Official Emblem" style="width:100%;height:100%;object-fit:contain;">
            </div>
            <h3 style="color:var(--gold-300);font-family:var(--font-display);font-size:1.45rem;margin-top:8px;">HECHAM ACADEMY</h3>
            <p style="color:var(--teal-300);font-weight:600;">Learn · Explore · Excel &nbsp;|&nbsp; رؤية ثاقبة .. معرفة راسخة</p>
          </div>
        </div>

        <!-- Mission & Vision -->
        <div class="grid-2">
          <article class="academic-card" style="padding:28px;">
            <span class="pill-badge pill-badge-teal" style="align-self:flex-start;">🎯 ${t.missionTitle}</span>
            <h3>${t.missionTitle}</h3>
            <p style="line-height:1.85;">${t.missionText}</p>
          </article>

          <article class="academic-card" style="padding:28px;">
            <span class="pill-badge pill-badge-gold-light" style="align-self:flex-start;">🔭 ${t.visionTitle}</span>
            <h3>${t.visionTitle}</h3>
            <p style="line-height:1.85;">${t.visionText}</p>
          </article>
        </div>

        <!-- Founder Profile -->
        <article class="academic-card" style="padding:32px;background:var(--ivory-100);border-color:rgba(212,175,55,0.4);">
          <span class="pill-badge pill-badge-navy" style="align-self:flex-start;">👨‍🏫 ${t.founderTitle}</span>
          <h3 style="font-size:1.45rem;color:var(--navy-900);">${t.founderName}</h3>
          <p style="font-weight:700;color:var(--teal-600);">${t.founderRole}</p>
          <p style="line-height:1.85;max-width:820px;">${t.founderBio}</p>
          <div style="margin-top:8px;display:flex;gap:12px;flex-wrap:wrap;">
            <button type="button" class="btn btn-navy btn-sm" id="about-go-contact">✉ ${nav.contact}</button>
            <button type="button" class="btn btn-gold btn-sm" id="about-go-physics">⚛ ${nav.physics}</button>
          </div>
        </article>
      </div>
    </section>
  `;

  container.querySelector('#about-go-contact').addEventListener('click', () => navigateTo(lang, 'contact'));
  container.querySelector('#about-go-physics').addEventListener('click', () => navigateTo(lang, 'physics'));
}

  // ---- src\pages\ContactPage.js ----
/**
 * ContactPage — Bilingual Contact Form & Academic Support Channels
 */


function renderContactPage(container, lang) {
  const t = UI_TEXT[lang].contact;
  let lastSubmitAt = 0;

  container.innerHTML = `
    <section class="page-hero-banner">
      <div class="container page-hero-inner">
        <span class="pill-badge pill-badge-teal-dark">${t.badge}</span>
        <h1>${t.title}</h1>
        <p>${t.subtitle}</p>
      </div>
    </section>

    <section class="section-compact">
      <div class="container">
        <div class="grid-2" style="align-items:start;">
          <form class="academic-card" id="contact-form" style="padding:30px;gap:16px;" novalidate>
            <!-- Anti-Bot Honeypot Field (invisible to humans) -->
            <div class="sr-only" aria-hidden="true">
              <label for="c-hp">Website</label>
              <input type="text" id="c-hp" name="website" tabindex="-1" autocomplete="off">
            </div>

            <div>
              <label for="c-name" style="display:block;font-weight:700;margin-bottom:6px;">${t.nameLabel}</label>
              <input type="text" id="c-name" class="input-field" required maxlength="100" placeholder="${t.namePlaceholder}">
            </div>

            <div>
              <label for="c-email" style="display:block;font-weight:700;margin-bottom:6px;">${t.emailLabel}</label>
              <input type="email" id="c-email" class="input-field" required maxlength="140" placeholder="${t.emailPlaceholder}">
            </div>

            <div>
              <label for="c-role" style="display:block;font-weight:700;margin-bottom:6px;">${t.roleLabel}</label>
              <select id="c-role" class="select-field">
                ${t.roles.map((r) => `<option value="${r}">${r}</option>`).join('')}
              </select>
            </div>

            <div>
              <label for="c-subject" style="display:block;font-weight:700;margin-bottom:6px;">${t.subjectLabel}</label>
              <input type="text" id="c-subject" class="input-field" required maxlength="160" placeholder="${t.subjectPlaceholder}">
            </div>

            <div>
              <label for="c-msg" style="display:block;font-weight:700;margin-bottom:6px;">${t.messageLabel}</label>
              <textarea id="c-msg" class="textarea-field" rows="4" required maxlength="1500" placeholder="${t.messagePlaceholder}"></textarea>
            </div>

            <button type="submit" class="btn btn-gold" style="width:100%;">
              ✉ ${t.submitBtn}
            </button>
          </form>

          <div style="display:grid;gap:20px;">
            <article class="academic-card" style="background:linear-gradient(145deg,var(--navy-900),var(--navy-800));color:var(--ivory-50);padding:30px;">
              <h3 style="color:var(--gold-300);font-size:1.3rem;">${t.infoTitle}</h3>
              <div style="display:grid;gap:14px;margin-top:8px;">
                <div>
                  <span style="display:block;font-size:0.82rem;color:var(--teal-300);">${t.domainLabel}</span>
                  <strong style="font-family:var(--font-mono);">https://hechamacademy.com</strong>
                </div>
                <div>
                  <span style="display:block;font-size:0.82rem;color:var(--teal-300);">${t.emailOfficial}</span>
                  <strong style="font-family:var(--font-mono);">info@hechamacademy.com</strong>
                </div>
                <div>
                  <span style="display:block;font-size:0.82rem;color:var(--teal-300);">${t.hoursLabel}</span>
                  <strong>${t.hoursVal}</strong>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  `;

  const form = container.querySelector('#contact-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // 1. Honeypot check: silently drop automated bot submissions
    const hp = form.querySelector('#c-hp').value;
    if (hp && hp.trim().length > 0) {
      form.reset();
      return;
    }

    // 2. Rate limiting (30s cooldown)
    const now = Date.now();
    if (now - lastSubmitAt < 30000) {
      showToast(lang === 'ar' ? 'يرجى الانتظار 30 ثانية قبل إرسال رسالة أخرى.' : 'Please wait 30 seconds before sending another message.');
      return;
    }

    // 3. Strict input sanitization & validation
    const name = sanitizeInput(form.querySelector('#c-name').value, 100);
    const email = sanitizeInput(form.querySelector('#c-email').value, 140);
    const subject = sanitizeInput(form.querySelector('#c-subject').value, 160);
    const msg = sanitizeInput(form.querySelector('#c-msg').value, 1500);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (name.length < 2 || !emailRegex.test(email) || subject.length < 2 || msg.length < 5) {
      showToast(lang === 'ar' ? 'يرجى التحقق من تعبئة جميع الحقول بشكل صحيح.' : 'Please complete all fields with valid information.');
      return;
    }

    lastSubmitAt = now;
    form.reset();
    showToast(t.successToast);
  });
}

  // ---- src\main.js ----
/**
 * Main Application Entry Point — HECHAM ACADEMY
 * Orchestrates bilingual routing (/ar/* and /en/*), RTL/LTR state,
 * welcome video splash screen on initial launch, and page lifecycle cleanup.
 */












let currentCleanup = null;
let splashController = null;

function renderCurrentRoute() {
  const { lang, page } = parseRoute();
  applyDocumentLanguage(lang);

  const pageTitleMap = UI_TEXT[lang].nav;
  document.title = `${pageTitleMap[page] || pageTitleMap.home} | HECHAM ACADEMY`;

  const onReplayIntro = () => {
    splashController = mountVideoIntro(lang, { autoShow: true });
    splashController.openSplash(true);
  };

  renderNavbar(lang, page, { onReplayIntro });
  renderFooter(lang, { onReplayIntro });

  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }

  const mainEl = document.getElementById('app-main');
  mainEl.innerHTML = '';

  switch (page) {
    case 'physics':
      currentCleanup = renderPhysicsPage(mainEl, lang);
      break;
    case 'science':
      currentCleanup = renderSciencePage(mainEl, lang);
      break;
    case 'library':
      currentCleanup = renderLibraryPage(mainEl, lang);
      break;
    case 'assessments':
      currentCleanup = renderAssessmentsPage(mainEl, lang);
      break;
    case 'about':
      currentCleanup = renderAboutPage(mainEl, lang);
      break;
    case 'contact':
      currentCleanup = renderContactPage(mainEl, lang);
      break;
    default:
      currentCleanup = renderHomePage(mainEl, lang);
      break;
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

function init() {
  // Normalize root path `/` cleanly to `/ar` on http(s)
  if (!isFileProtocol() && window.location.pathname === '/') {
    const preferred = safeGetLang();
    navigateTo(preferred, 'home', true);
  }

  const { lang } = parseRoute();
  applyDocumentLanguage(lang);

  // Render underlying platform immediately so transition out of video splash is seamless
  renderCurrentRoute();

  // Launch the welcome video intro screen upon opening the website
  splashController = mountVideoIntro(lang, { autoShow: true });

  window.addEventListener('hecham:routechange', renderCurrentRoute);
  window.addEventListener('popstate', renderCurrentRoute);
  window.addEventListener('hashchange', renderCurrentRoute);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

})();
