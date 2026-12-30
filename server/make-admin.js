/**
 * make-admin.js - הופך משתמש רשום למנהל:  npm run make-admin -- name@example.com
 * רק מי שיש לו גישה למחשב של השרת יכול להריץ, ולכן אין לזה כפתור באתר.
 * נכתב בעזרת כלי AI (Claude).
 */
import { DATABASE } from './config.js';
import { openDatabase } from './database.js';
import { UserRepository } from './repositories/UserRepository.js';

const email = String(process.argv[2] ?? '').trim().toLowerCase();
const found = await new UserRepository(await openDatabase(DATABASE)).makeAdmin(email);
console.log(found ? `${email} הוא עכשיו מנהל.` : 'לא נמצא משתמש כזה. צריך קודם להירשם באתר.');
process.exitCode = found ? 0 : 1;
