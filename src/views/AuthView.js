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

export function renderAuthView({ isSignUp }) {
    return `
      <div class="auth">
        <h2>${isSignUp ? 'פתיחת חשבון' : 'ברוכים השבים'}</h2>
        <div class="tabs">
          <button class="tab ${isSignUp ? '' : 'active'}" data-action="tab-signin" aria-pressed="${!isSignUp}">התחברות</button>
          <button class="tab ${isSignUp ? 'active' : ''}" data-action="tab-signup" aria-pressed="${isSignUp}">הרשמה</button>
        </div>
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
