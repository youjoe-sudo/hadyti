# هديتي — HADYTI

موقع هدايا رقمية: الطلب، الدفع (فودافون كاش / إنستاباي)، لينك هدية بيقفل لحد وقت الفتح، ولوحة إدارة.

## Stack
- Next.js 14 (App Router) + TypeScript + Tailwind
- Supabase (Postgres + Storage) — مشروع `hadyti`
- Vercel

## Environment
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_EMAIL=
NEXT_PUBLIC_SITE_URL=
```

## Database
`supabase/schema.sql` — الجداول `orders`, `order_photos`, `songs` + بكتس `gift-photos`, `payment-proofs`, `songs`.
كل الجداول RLS مقفولة: الوصول بس من السيرفر بـ service role. صفحات الهدية بتتقرأ بالـ slug بس.

## Admin
`/admin` — دخول بكود يتبعت على `ADMIN_EMAIL` (Supabase OTP). الحالات: جديد ← مدفوع ← قيد التجهيز ← جاهزة ← اتسلمت.
لما تحول لـ«مدفوع» بيتعمل لينك الهدية.

## Local
```
npm install
npm run dev
```

## Deploy
Live on Vercel: https://hadyti.vercel.app

