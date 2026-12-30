/**
 * AuthView.js - תצוגת ההרשמה וההתחברות.
 * בדיקות התקינות כאן הן לנוחות המשתמש; השרת בודק הכול שוב.
 * נכתב בעזרת כלי AI (Claude).
 */
const renderField = (name, label, attributes) => `
    <div class="field">
      <label for="auth-${name}">${label}</label>
      <input id="auth-${name}" name="${name}" class="input" required ${attributes}>
    </div>`;

const GOOGLE_LOGO = `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6C44.4 38 47 32 47 24.6z"/>
      <path fill="#FBBC05" d="M10.5 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-8-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z"/>
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z"/>
    </svg>`;

export function renderAuthView({ isSignUp }) {
    return `
      <div class="auth">
        <h2>${isSignUp ? 'פתיחת חשבון' : 'ברוכים השבים'}</h2>
        <div class="tabs">
          <button class="tab ${isSignUp ? '' : 'active'}" data-action="tab-signin" aria-pressed="${!isSignUp}">התחברות</button>
          <button class="tab ${isSignUp ? 'active' : ''}" data-action="tab-signup" aria-pressed="${isSignUp}">הרשמה</button>
        </div>
        <button class="btn btn-secondary btn-block" data-action="google">${GOOGLE_LOGO} המשך עם Google</button>
        <p class="divider">או עם אימייל וסיסמה</p>
        <form class="form" data-action="submit">
          ${isSignUp ? renderField('displayName', 'שם מלא', 'type="text" minlength="2" maxlength="60" autocomplete="name"') : ''}
          ${renderField('email', 'אימייל', 'type="email" maxlength="254" autocomplete="email" dir="ltr"')}
          ${isSignUp
              ? renderField('password', 'סיסמה (לפחות 8 תווים)', 'type="password" minlength="8" maxlength="128" autocomplete="new-password" dir="ltr"')
              : renderField('password', 'סיסמה', 'type="password" maxlength="128" autocomplete="current-password" dir="ltr"')}
          <button class="btn btn-primary btn-block">${isSignUp ? 'פתיחת חשבון' : 'התחברות'}</button>
        </form>
      </div>`;
}
