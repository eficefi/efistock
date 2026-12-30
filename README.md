# EfiStock

אתר למעקב אחר מניות: מחירים, גרפים, חדשות, רשימת מעקב אישית וניתוח AI.
שרת Node.js (Express) עם מסד נתונים SQLite, ולקוח Web שמתאים גם לטלפון.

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

## אחסון באינטרנט (GitHub + Render)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/eficefi/efistock)

1. לוחצים על הכפתור, נכנסים ל-Render עם GitHub ומזינים את המפתחות מקובץ `.env`.
2. מוסיפים את הכתובת שהתקבלה ב-Firebase, תחת Authentication > Settings > Authorized domains.

ההגדרות נמצאות ב-`render.yaml`. במסלול החינמי האתר נרדם אחרי 15 דקות בלי שימוש, ואז מסד הנתונים מתאפס.

## מבנה

```
server/
  schema.sql       טבלאות, מפתחות זרים ו-views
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
