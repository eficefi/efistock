import { defineConfig } from 'vite';

export default defineConfig({
    server: {
        // גם אם פותחים את Vite לבדו (פורט 5173), בקשות ה-API עוברות לשרת. השרת חייב לפעול
        proxy: { '/api': 'http://localhost:3000' },
        // בזמן פיתוח Vite מגיש קבצים מהפרויקט; אלה לא יוצאים החוצה
        fs: { deny: ['.env', '.env.*', '**/.git/**', '**/server/**', '**/*.db'] },
        watch: { ignored: ['**/server/data/**'] }
    }
});
