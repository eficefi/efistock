/**
 * AuthView.js
 * -----------
 * מסך הרשמה והתחברות למערכת.
 */

export function renderAuthView(activeTab = 'signin', message = { text: '', type: '' }) {
    return `
    <div style="max-width: 480px; margin: 40px auto;">
      <div class="glass-panel" style="padding: 32px;">
        
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="width: 52px; height: 52px; border-radius: 14px; background: var(--accent-gradient); display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; box-shadow: var(--shadow-glow);">
            <i data-lucide="lock" style="color: white; width: 26px; height: 26px;"></i>
          </div>
          <h2 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 6px;">כניסה למערכת EfiStock</h2>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin: 0;">התחבר כדי לגשת לדשבורד האישי ולרשימות המעקב שלך</p>
        </div>

        <!-- Tab Selector -->
        <div style="display: flex; border-bottom: 1px solid var(--border-subtle); margin-bottom: 20px;">
          <button id="auth-view-tab-signin" style="flex: 1; padding: 10px; background: none; border: none; border-bottom: 2px solid ${activeTab === 'signin' ? 'var(--accent-primary)' : 'transparent'}; color: ${activeTab === 'signin' ? 'white' : 'var(--text-muted)'}; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
            <i data-lucide="log-in" style="width: 16px; height: 16px;"></i>
            התחברות
          </button>
          <button id="auth-view-tab-signup" style="flex: 1; padding: 10px; background: none; border: none; border-bottom: 2px solid ${activeTab === 'signup' ? 'var(--accent-primary)' : 'transparent'}; color: ${activeTab === 'signup' ? 'white' : 'var(--text-muted)'}; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
            <i data-lucide="user-plus" style="width: 16px; height: 16px;"></i>
            הרשמה
          </button>
        </div>

        ${message.text ? `
          <div style="padding: 10px 14px; border-radius: 8px; margin-bottom: 16px; font-size: 0.85rem; display: flex; align-items: center; gap: 8px; ${message.type === 'success' ? 'background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); color: #34d399;' : 'background: rgba(244, 63, 94, 0.15); border: 1px solid rgba(244, 63, 94, 0.4); color: #fb7185;'}">
            <i data-lucide="${message.type === 'success' ? 'check-circle' : 'alert-triangle'}" style="width: 16px; height: 16px;"></i>
            ${message.text}
          </div>
        ` : ''}

        ${activeTab === 'signin' ? `
          <!-- Sign In Form -->
          <form id="view-signin-form" style="display: flex; flex-direction: column; gap: 14px;">
            <div>
              <label style="display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px;">אימייל:</label>
              <input type="email" id="view-signin-email" required placeholder="name@example.com" style="width: 100%; padding: 10px 14px; border-radius: 8px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); color: white; outline: none;">
            </div>
            <div>
              <label style="display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px;">סיסמה:</label>
              <input type="password" id="view-signin-password" required placeholder="••••••••" style="width: 100%; padding: 10px 14px; border-radius: 8px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); color: white; outline: none;">
            </div>
            <button type="submit" class="btn btn-primary" style="margin-top: 8px; padding: 12px;">
              <i data-lucide="log-in" style="width: 16px; height: 16px;"></i>
              התחבר עכשיו
            </button>
          </form>
        ` : `
          <!-- Sign Up Form -->
          <form id="view-signup-form" style="display: flex; flex-direction: column; gap: 14px;">
            <div>
              <label style="display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px;">שם מלא:</label>
              <input type="text" id="view-signup-name" required placeholder="ישראל ישראלי" style="width: 100%; padding: 10px 14px; border-radius: 8px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); color: white; outline: none;">
            </div>
            <div>
              <label style="display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px;">אימייל:</label>
              <input type="email" id="view-signup-email" required placeholder="name@example.com" style="width: 100%; padding: 10px 14px; border-radius: 8px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); color: white; outline: none;">
            </div>
            <div>
              <label style="display: block; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px;">סיסמה (לפחות 6 תווים):</label>
              <input type="password" id="view-signup-password" required minlength="6" placeholder="••••••••" style="width: 100%; padding: 10px 14px; border-radius: 8px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); color: white; outline: none;">
            </div>
            <button type="submit" class="btn btn-primary" style="margin-top: 8px; padding: 12px;">
              <i data-lucide="user-plus" style="width: 16px; height: 16px;"></i>
              הירשם ופתח חשבון
            </button>
          </form>
        `}

        <!-- Quick Demo Switcher -->
        <div style="margin-top: 24px; padding-top: 18px; border-top: 1px solid var(--border-subtle);">
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 10px;">חשבונות הדגמה מהירים (לחיצה אחת):</div>
          <div style="display: flex; gap: 8px;">
            <button id="view-quick-user" class="btn btn-secondary" style="flex: 1; font-size: 0.75rem; padding: 8px;">
              משתמש רשום (דוד)
            </button>
            <button id="view-quick-admin" class="btn btn-secondary" style="flex: 1; font-size: 0.75rem; padding: 8px;">
              מנהל מערכת (Admin)
            </button>
          </div>
        </div>

      </div>
    </div>
    `;
}
