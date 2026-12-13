# Security Policy — HECHAM ACADEMY

## الحماية المطبّقة في المنصة | Implemented Security Controls

1. **معمارية ثابتة آمنة (Static Architecture):** لا توجد قواعد بيانات مكشوفة أو لوحات تحكم PHP/CMS تقليدية، مما يلغي سطح الهجوم الخاص بـ SQL Injection واختراق الإضافات.
2. **سياسة أمان المحتوى (`Content-Security-Policy`):** تقيد تشغيل السكربتات بـ `'self'` مع التحقق بالتوقيع التشفيري `SHA-256` فقط، مما يمنع حقن أكواد `XSS`.
3. **ترويسات الأمان (`_headers` و `vercel.json`):**
   - `Strict-Transport-Security (HSTS)` لإجبار الاتصال المشفر HTTPS.
   - `X-Frame-Options: DENY` و `frame-ancestors 'none'` لمنع هجمات الاختطاف بالإطارات (Clickjacking).
   - `X-Content-Type-Options: nosniff` لمنع هجمات MIME Sniffing.
   - `Permissions-Policy` لتعطيل الكاميرا والميكروفون والموقع الجغرافي.
   - `Referrer-Policy: strict-origin-when-cross-origin`.
4. **حماية النماذج والمدخلات:** تعقيم المدخلات (`escapeHtml` / `sanitizeInput`)، حقل `Honeypot` لصد البوتات، وتحديد معدل الإرسال (`Rate Limiting`).
5. **تأمين الخادم المحلي:** منع اختراق المسارات (`Path Traversal`) في `start-server.ps1`.

## الإبلاغ عن ثغرة أمنية | Reporting a Vulnerability

إذا اكتشفت أي ثغرة أمنية في `hechamacademy.com`، يرجى التواصل مباشرة عبر البريد الرسمي:
**security@hechamacademy.com** أو **info@hechamacademy.com** دون نشر تفاصيل الثغرة علناً قبل معالجتها.

## توصيات الأمان عند التوسع المستقبلي (حسابات الطلاب ولوحة المعلم)

- تفعيل **المصادقة الثنائية (2FA)** على حساب GitHub وحساب الدومين (Cloudflare).
- تفعيل **Branch Protection** على فرع `main` في GitHub.
- استخدام **Cloudflare Free WAF + DDoS Protection** مع وضع **SSL/TLS: Full (Strict)** عند ربط الدومين `hechamacademy.com`.
- عند إضافة حسابات الطلاب ولوحة المعلم مستقبلاً، استخدام مزود مصادقة موثوق (مثل Supabase Auth مع سياسات Row Level Security) وعدم تخزين أي مفاتيح سرية (API Secrets) في الكود الأمامي أبداً.
