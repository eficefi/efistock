/**
 * AdminUser.js - מנהל. יורש מ-User ודורס את ההרשאה (פולימורפיזם).
 * זו רק התאמה של התצוגה; השרת בודק את ההרשאה בעצמו בכל בקשה.
 * נכתב בעזרת כלי AI (Claude).
 */
import { User } from './User.js';

export class AdminUser extends User {
    canManageStocks() { return true; }
}
