import { defineConfig } from 'vite';

export default defineConfig({
    server: {
        // בזמן פיתוח Vite מגיש קבצים מהפרויקט; אלה לא יוצאים החוצה
        fs: { deny: ['.env', '.env.*', '**/.git/**', '**/server/**', '**/*.db'] },
        watch: { ignored: ['**/server/data/**'] }
    }
});
