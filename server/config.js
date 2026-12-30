/** מיקום קובץ מסד הנתונים. נכתב בעזרת כלי AI (Claude). */
import { fileURLToPath } from 'node:url';

export const DB_PATH = process.env.DB_PATH || fileURLToPath(new URL('./data/efistock.db', import.meta.url));
