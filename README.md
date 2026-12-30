# EfiStock

אתר למעקב אחר מניות: מחירים, גרפים, חדשות, רשימת מעקב אישית וניתוח AI.
שרת Node.js (Express) עם מסד נתונים SQLite (קובץ במחשב, או Turso בענן), ולקוח Web שמתאים גם לטלפון.

## הפעלה

נדרש Node.js 24 ומעלה.

1. `npm install`
2. העתיקו את `.env.example` לקובץ `.env` ומלאו את הערכים.
3. `npm run dev`, ופתחו את http://localhost:3000

| פקודה | מה היא עושה |
|---|---|
| `npm run dev` | פיתוח, עם רענון אוטומטי של הדפדפן |
| `npm run build` ואז `npm start` | הגרסה הבנויה, להצגה בבחינה |
| `npm test` | בדיקות אוטומטיות של השרת |
| `npm run make-admin -- name@example.com` | הופך משתמש רשום למנהל |

מסד הנתונים נוצר לבד בקובץ `server/data/efistock.db`. לגיבוי מעתיקים אותו, ולאיפוס מוחקים אותו כשהשרת כבוי.

## אחסון באינטרנט (GitHub + Vercel)

האתר: https://efistock.vercel.app. כל push לענף `main` מעלה גרסה חדשה. הגדרה ראשונית:

1. ב-Vercel, בלשונית Storage, יוצרים מסד Turso ומחברים אותו לפרויקט. נוצרים `TURSO_DATABASE_URL` ו-`TURSO_AUTH_TOKEN`.
2. ב-Settings > Environment Variables מייבאים את הקובץ `.env`.
3. ב-Deployments בוחרים Redeploy.
4. ב-Firebase, תחת Authentication > Settings > Authorized domains, מוסיפים `efistock.vercel.app`.

אם מוסיפים את שני ערכי Turso גם ל-`.env` במחשב, המחשב והאתר משתמשים באותו מסד.

## מבנה

```
api/index.js       נקודת הכניסה ב-Vercel
server/
  schema.sql       טבלאות, מפתחות זרים ו-views
  setup.js         חיבור חלקי השרת, למחשב ול-Vercel
  app.js           כתובות ה-API והרשאות
  repositories/    שאילתות SQL, מחלקה לכל נושא
  services/        התחברות (גם עם Google), מחירים, חדשות ו-AI
  tests/           בדיקות
src/
  App.js           ניתוב בין מסכים ומצב האפליקציה
  controllers/     מחלקה לכל מסך, יורשת מ-BaseController
  views/           ה-HTML של כל מסך
  components/      חלקי תצוגה משותפים
  models/          User, Stock, Watchlist, AiAnalysis
```

## הרשאות

| פעולה | אורח | רשום | מנהל |
|---|---|---|---|
| צפייה במניות, בגרפים ובחדשות | ✓ | ✓ | ✓ |
| רשימת מעקב, כתבות שמורות וניתוח AI | | ✓ | ✓ |
| סימון מניות חמות וסטטיסטיקה | | | ✓ |

## מגבלות

- **התחברות עם Google:** עובדת בכתובות שמאושרות ב-Firebase (Authentication > Settings > Authorized domains). `localhost` מאושר; כתובת IP של המחשב לא.
- **מחירים:** המסלול החינמי של Alpha Vantage מאפשר 25 בקשות ביום. השרת מעדכן כל מניה פעם ביום, ומציג "מחיר דוגמה" עד העדכון הראשון.
- **חדשות:** ב-NewsAPI החינמי הכתבות מתעכבות ב-24 שעות, והתנאים מתירים שימוש בפיתוח בלבד.

הקוד נכתב בעזרת כלי AI (Claude), כפי שמצוין בראש כל קובץ.
