/** הופך תווים מיוחדים לטקסט, כדי שתוכן מבחוץ לא ירוץ כקוד (XSS). נכתב בעזרת כלי AI (Claude). */
export function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}
