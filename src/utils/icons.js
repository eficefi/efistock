/** האייקונים שבשימוש, מהספרייה lucide. נכתב בעזרת כלי AI (Claude). */
import {
    createIcons, Activity, Award, Bookmark, BookmarkCheck, CheckCircle, ExternalLink, Home,
    LayoutDashboard, LineChart, LogOut, Plus, Search, Shield, Sparkles, Trash2
} from 'lucide';

const icons = {
    Activity, Award, Bookmark, BookmarkCheck, CheckCircle, ExternalLink, Home,
    LayoutDashboard, LineChart, LogOut, Plus, Search, Shield, Sparkles, Trash2
};

/** מחליף כל <i data-lucide="..."> באייקון */
export const drawIcons = () => createIcons({ icons });
