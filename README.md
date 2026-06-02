# 💎 Ice Diamonds — מערכת ניהול פיננסי

מערכת ניהול פיננסי לעסק תכשיטים, בנויה עם Next.js 14, Supabase ו-Tailwind CSS.

---

## הגדרה ראשונית

### 1. דרישות מוקדמות
- Node.js 18+
- חשבון Supabase (חינמי)

### 2. יצירת פרויקט Supabase
1. היכנס ל-[supabase.com](https://supabase.com) וצור פרויקט חדש
2. לאחר יצירת הפרויקט, לך ל-**Settings → API**
3. העתק את ה-`Project URL` ו-`anon public key`

### 3. הגדרת משתני סביבה
```bash
cp .env.local.example .env.local
```
ערוך את `.env.local` והכנס את הערכים מ-Supabase:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### 4. יצירת טבלאות ונתוני seed
1. ב-Supabase, לך ל-**SQL Editor**
2. העתק את כל התוכן מהקובץ `supabase/seed.sql`
3. הדבק והרץ (Run)

### 5. יצירת משתמש
1. ב-Supabase, לך ל-**Authentication → Users**
2. לחץ **Add user → Create new user**
3. הכנס אימייל וסיסמה לכניסה למערכת

### 6. התקנה והרצה
```bash
npm install
npm run dev
```
פתח את [http://localhost:3000](http://localhost:3000)

---

## מבנה הפרויקט

```
/app
  /login          — דף כניסה
  /(app)
    /dashboard    — לוח בקרה חודשי
    /income       — הכנסות
    /expenses
      /fixed      — הוצאות קבועות
      /variable   — הוצאות משתנות
    /debts        — חובות
    /deliveries   — משלוחים
/components
  AppShell.tsx    — ניווט ראשי
  MonthSelector   — בחירת חודש
  SummaryStrip    — סרגל סיכום
  StatusBadge     — תג סטטוס תשלום
/lib
  supabase.ts     — Supabase client
  month-context   — Context לחודש נבחר
/supabase
  seed.sql        — סכמה + נתוני אפריל 2026
```

---

## תכונות עיקריות

- **RTL עברי מלא** — כל הממשק בעברית, כיוון ימין לשמאל
- **ניווט חודשי** — בחירת חודש בראש הדף משפיעה על כל הנתונים
- **סרגל סיכום** — מוצג בכל דף: הכנסות, הוצאות, יתרה
- **ניהול סטטוס תשלום** — 3 מצבים: שולם / שולם חלקית / לא שולם (לחיצה מחזורית)
- **עריכה inline** — לחיצה על שורה פותחת עריכה במקום
- **ניווט תחתון במובייל** — Bottom nav bar למסכים קטנים
- **לוח בקרה** — יתרה נטו עם צבעים (ירוק/אדום), פירוט הוצאות
- **חובות עם progress bar** — אחוז החזר חוב מוצג ויזואלית

---

## Deploy ל-Vercel

```bash
npm install -g vercel
vercel
```
הוסף את משתני הסביבה ב-Vercel Dashboard תחת Settings → Environment Variables.
