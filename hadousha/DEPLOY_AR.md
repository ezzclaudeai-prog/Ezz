# خطوات النشر (10 دقائق، كله مجاني) ❤️

## 1) Supabase — قاعدة البيانات
1. افتح https://supabase.com وسجّل بحساب GitHub أو Google.
2. New project → الاسم: `hadousha` → اختر كلمة مرور لقاعدة البيانات (احفظها) → Create.
3. من القائمة الجانبية: **SQL Editor** → New query → الصق محتوى ملف `supabase/schema.sql` → **Run**.
4. من **Project Settings → API** انسخ:
   - Project URL
   - anon public key
   - service_role key (سرّي جدًا)

## 2) GitHub — رفع الكود
1. أنشئ Repository **خاص** (Private) باسم `hadousha`.
2. ارفع محتوى هذا المجلد (ملف `.env.local` لن يُرفع أبدًا لأنه في `.gitignore`).

## 3) Vercel — الاستضافة
1. افتح https://vercel.com وسجّل بحساب GitHub.
2. Add New → Project → اختر `hadousha` → Import.
3. في قسم **Environment Variables** أضف:
   - `PRIVATE_PASSWORD` = كلمة المرور المشتركة بينكما
   - `SESSION_SECRET` = نص عشوائي طويل (64 حرف)
   - `ROOM_SECRET` = نص عشوائي (32 حرف)
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role من Supabase
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon key
4. اضغط **Deploy**. بعد دقيقة يظهر الرابط: `https://hadousha.vercel.app` (أو `ezz-hadousha`).

## 4) الدخول
افتحا الرابط من الهاتف → اختر اسمك (عز / هدوووشه) → اكتب كلمة المرور → دخول ❤️
من متصفح الهاتف اختر "إضافة إلى الشاشة الرئيسية" ليصبح مثل تطبيق حقيقي.

## تغيير كلمة المرور لاحقًا
Vercel → Settings → Environment Variables → عدّل `PRIVATE_PASSWORD` → Redeploy.
