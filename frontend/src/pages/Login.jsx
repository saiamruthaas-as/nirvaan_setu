import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';

/**
 * Google Icon SVG
 */
const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.98 0 12s.45 3.83 1.25 5.42l4.03-3.15z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
    />
  </svg>
);

export const AUTHORIZED_OFFICERS = [
  {
    employeeId: 'EMP-4091',
    password: 'officer@123',
    name: 'Er. Vikram Singh',
    designation: 'Chief Engineer',
    department: 'Public Works Department (PWD)',
    zone: 'Bengaluru Central',
  },
  {
    employeeId: 'EMP-2084',
    password: 'water@123',
    name: 'Shri Rajesh Kumar',
    designation: 'Deputy Commissioner',
    department: 'Municipal Water Supply Board',
    zone: 'Bengaluru North',
  },
  {
    employeeId: 'EMP-9102',
    password: 'sanitation@123',
    name: 'Dr. Sunita Rao',
    designation: 'Chief Health Officer',
    department: 'Sanitation & Waste Management',
    zone: 'Bengaluru East',
  },
  {
    employeeId: 'ADMIN-1001',
    password: 'admin@123',
    name: 'Shri Suresh V.',
    designation: 'State Grievance Director',
    department: 'Super Admin Cell',
    zone: 'Karnataka State',
  },
];

/**
 * Login Component with i18n support
 */
export const Login = () => {
  const { t } = useTranslation();
  const { user, login, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from || '/';
  const isFilingRedirect = redirectPath === '/file-grievance' || location.state?.reason === 'auth_required';

  const [loginMode, setLoginMode] = useState('citizen'); // 'citizen' | 'officer'
  const [mobileNumber, setMobileNumber] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // 1. Citizen Mobile OTP Login Handler
  const handleCitizenOtpSubmit = (e) => {
    e.preventDefault();
    if (!mobileNumber || mobileNumber.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }
    setErrorMessage('');
    login({
      id: 'CIT-' + mobileNumber.slice(-4),
      phone: mobileNumber,
      name: 'Citizen (' + mobileNumber.slice(0, 5) + '...)',
      role: 'citizen',
    });
    navigate(redirectPath);
  };

  // 2. Google Sign-In Handler
  const handleGoogleLogin = () => {
    login({
      id: 'CIT-GOOG',
      name: 'Citizen User',
      email: 'citizen@example.com',
      phone: '9876543210',
      role: 'citizen',
    });
    navigate(redirectPath);
  };

  // 3. Aadhaar / DigiLocker Handler
  const handleAadhaarLogin = () => {
    login({
      id: 'CIT-AADHAAR',
      name: 'Verified Citizen (DigiLocker)',
      phone: '9876543210',
      aadhaarVerified: true,
      role: 'citizen',
    });
    navigate(redirectPath);
  };

  // 4. Officer Login Handler (Validates against Authorized Database)
  const handleOfficerLoginSubmit = (e) => {
    e.preventDefault();
    if (!employeeId || !employeeId.trim()) {
      setErrorMessage('Please enter your Officer Employee ID.');
      return;
    }
    if (!password || !password.trim()) {
      setErrorMessage('Please enter your Officer Access Code / Password.');
      return;
    }

    const matchedOfficer = AUTHORIZED_OFFICERS.find(
      (off) =>
        off.employeeId.toUpperCase() === employeeId.trim().toUpperCase() &&
        off.password === password
    );

    if (!matchedOfficer) {
      setErrorMessage('❌ Access Denied: Invalid Officer Employee ID or Access Password. Only authorized Nodal Officers may log in.');
      return;
    }

    setErrorMessage('');
    login({
      id: matchedOfficer.employeeId,
      employeeId: matchedOfficer.employeeId,
      name: matchedOfficer.name,
      designation: matchedOfficer.designation,
      department: matchedOfficer.department,
      zone: matchedOfficer.zone,
      role: 'officer',
      token: `auth-token-${matchedOfficer.employeeId}`,
    });
    navigate('/officer-dashboard');
  };

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col antialiased">
      {/* Top Header */}
      <Header showLanguageSelector={true} showSimpleMode={false} />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto flex items-center justify-center p-margin-mobile md:p-margin-desktop relative py-12">
        {/* If already logged in, show active session banner */}
        {isAuthenticated ? (
          <div className="bg-surface-white border border-border-subtle rounded-xl w-full max-w-md p-6 shadow-md relative z-10 text-center flex flex-col gap-4">
            <div className="w-14 h-14 rounded-full bg-growth-green/10 text-growth-green flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[32px]">check_circle</span>
            </div>
            <div>
              <h2 className="text-headline-sm font-bold text-navy-ink">{t('login.already_logged_in')}</h2>
              <p className="text-sm text-on-surface-variant mt-1">
                You are currently signed in as{' '}
                <strong className="text-navy-ink font-bold">
                  {user.role === 'officer'
                    ? `Officer (${user.employeeId})`
                    : user.phone
                    ? `Citizen (+91 ${user.phone})`
                    : user.name}
                </strong>
                .
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                type="button"
                onClick={() => navigate(user.role === 'officer' ? '/officer-dashboard' : '/')}
                className="flex-1 bg-navy-ink text-white py-2.5 px-4 rounded-lg font-bold text-xs hover:bg-[#083058] transition-colors"
              >
                {user.role === 'officer' ? t('login.go_officer_dash') : t('login.go_home')}
              </button>
              <button
                type="button"
                onClick={logout}
                className="flex-1 border border-border-subtle bg-surface text-error py-2.5 px-4 rounded-lg font-bold text-xs hover:bg-error/10 transition-colors"
              >
                {t('login.sign_out')}
              </button>
            </div>
          </div>
        ) : (
          /* Login Container Card */
          <div className="bg-surface-white border border-border-subtle rounded-xl w-full max-w-md shadow-[0px_2px_4px_rgba(12,68,124,0.05)] relative z-10 overflow-hidden flex flex-col transition-all duration-200">
            {/* Top Color Accent Line */}
            <div
              className={`h-1.5 w-full transition-colors duration-200 ${
                loginMode === 'citizen' ? 'bg-saffron-action' : 'bg-navy-ink'
              }`}
            />

            <div className="p-5 md:p-8 flex flex-col gap-6">
              {/* Filing Authentication Banner */}
              {isFilingRedirect && (
                <div className="bg-amber-50 border-2 border-amber-400 p-4 rounded-xl flex items-start gap-3 text-left animate-fadeIn shadow-xs">
                  <span className="material-symbols-outlined text-saffron-action text-2xl shrink-0 mt-0.5">lock_person</span>
                  <div className="text-xs">
                    <h4 className="font-bold text-navy-ink text-xs uppercase tracking-wider mb-1">Authentication Required to File Grievance</h4>
                    <p className="text-slate-700 leading-relaxed">
                      Please sign in with your mobile number or credentials to lodge a tracked grievance, or click <strong>File Anonymously</strong> below to proceed without login.
                    </p>
                  </div>
                </div>
              )}

              {/* Segmented Tab Switcher */}
              <div className="flex p-1 bg-surface-container-low rounded-lg border border-border-subtle/50">
                <button
                  type="button"
                  id="citizen-tab"
                  onClick={() => {
                    setLoginMode('citizen');
                    setErrorMessage('');
                  }}
                  className={`flex-1 py-2 text-label-lg font-label-lg rounded-md transition-all duration-200 ${
                    loginMode === 'citizen'
                      ? 'bg-surface-white text-navy-ink font-bold shadow-xs border border-border-subtle/60'
                      : 'text-on-surface-variant hover:text-navy-ink font-medium'
                  }`}
                >
                  {t('login.citizen_tab')}
                </button>
                <button
                  type="button"
                  id="officer-tab"
                  onClick={() => {
                    setLoginMode('officer');
                    setErrorMessage('');
                  }}
                  className={`flex-1 py-2 text-label-lg font-label-lg rounded-md transition-all duration-200 ${
                    loginMode === 'officer'
                      ? 'bg-surface-white text-navy-ink font-bold shadow-xs border border-border-subtle/60'
                      : 'text-on-surface-variant hover:text-navy-ink font-medium'
                  }`}
                >
                  {t('login.officer_tab')}
                </button>
              </div>

              {/* Error Callout */}
              {errorMessage && (
                <div className="bg-error/10 border border-error/30 text-error text-xs p-2.5 rounded-lg flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* CITIZEN LOGIN TAB CONTENT */}
              {loginMode === 'citizen' && (
                <div className="flex flex-col gap-6 animate-fadeIn">
                  {/* Title & Instructions */}
                  <div className="flex flex-col gap-1 text-center">
                    <h1 className="text-headline-sm font-headline-sm text-navy-ink font-bold">
                      {t('login.citizen_title')}
                    </h1>
                    <p className="text-body-md font-body-md text-on-surface-variant text-sm">
                      {t('login.citizen_subtitle')}
                    </p>
                  </div>

                  {/* Method 1: Mobile OTP Form */}
                  <form onSubmit={handleCitizenOtpSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label
                        className="text-label-lg font-label-lg text-navy-ink font-semibold text-sm"
                        htmlFor="mobile"
                      >
                        {t('login.mobile_label')}
                      </label>
                      <div className="relative flex items-center">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-body-md font-body-md border-r border-border-subtle pr-2.5 font-medium">
                          +91
                        </span>
                        <input
                          id="mobile"
                          name="mobile"
                          type="tel"
                          pattern="[0-9]{10}"
                          maxLength={10}
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                          placeholder={t('login.mobile_placeholder')}
                          className="w-full pl-16 pr-3 py-2.5 border border-border-subtle rounded-lg text-body-md font-body-md focus:outline-none focus:border-navy-ink focus:ring-1 focus:ring-navy-ink bg-surface-white placeholder:text-on-surface-variant/60 shadow-2xs"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-saffron-action hover:bg-[#e68a2e] text-white text-label-lg font-label-lg font-bold py-3 rounded-lg min-h-[44px] transition-colors duration-200 shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{t('login.get_otp_btn')}</span>
                      <span className="material-symbols-outlined text-[18px]">
                        arrow_forward
                      </span>
                    </button>
                  </form>

                  {/* Divider 1 */}
                  <div className="flex items-center gap-3">
                    <div className="h-px bg-border-subtle flex-1" />
                    <span className="text-label-md font-label-md text-on-surface-variant text-xs uppercase font-semibold">
                      {t('login.or')}
                    </span>
                    <div className="h-px bg-border-subtle flex-1" />
                  </div>

                  {/* Method 2: Google Sign-In */}
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="w-full border border-border-subtle bg-surface-white text-on-surface hover:bg-surface-container-low text-label-lg font-label-lg font-semibold py-2.5 rounded-lg min-h-[44px] flex items-center justify-center gap-3 transition-colors duration-200 shadow-2xs cursor-pointer"
                  >
                    <GoogleIcon />
                    <span>{t('login.continue_google')}</span>
                  </button>

                  {/* Divider 2 */}
                  <div className="flex items-center gap-3">
                    <div className="h-px bg-border-subtle flex-1" />
                    <span className="text-label-md font-label-md text-on-surface-variant text-xs uppercase font-semibold">
                      {t('login.or')}
                    </span>
                    <div className="h-px bg-border-subtle flex-1" />
                  </div>

                  {/* Method 3: Aadhaar / DigiLocker */}
                  <button
                    type="button"
                    onClick={handleAadhaarLogin}
                    className="w-full border border-navy-ink text-navy-ink hover:bg-surface-container-low text-label-lg font-label-lg font-bold py-2.5 rounded-lg min-h-[44px] flex items-center justify-center gap-2 transition-colors duration-200 shadow-2xs cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-[20px]"
                      data-icon="fingerprint"
                    >
                      fingerprint
                    </span>
                    <span>{t('login.login_aadhaar')}</span>
                  </button>

                  {/* Method 4: Anonymous Filing */}
                  <div className="text-center pt-3 border-t border-border-subtle/50 bg-growth-green/5 p-3 rounded-xl border border-growth-green/20">
                    <Link
                      to="/file-grievance?anonymous=true"
                      className="w-full bg-growth-green hover:bg-emerald-700 text-white text-xs font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 no-underline transition-all shadow-xs"
                    >
                      <span className="material-symbols-outlined text-[18px]">visibility_off</span>
                      <span>File Grievance Anonymously (No Credentials Required)</span>
                    </Link>
                    <p className="text-[11px] text-slate-600 mt-1.5 leading-tight font-medium">
                      File sensitive or whistleblowing reports without providing personal identity or phone number.
                    </p>
                  </div>
                </div>
              )}

              {/* OFFICER LOGIN TAB CONTENT */}
              {loginMode === 'officer' && (
                <div className="flex flex-col gap-5 animate-fadeIn">
                  {/* Restricted Access Badge */}
                  <div className="flex items-center justify-center">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-container text-navy-ink font-label-md text-label-md text-xs font-semibold border border-border-subtle">
                      <span
                        className="material-symbols-outlined text-[14px] mr-1 text-navy-ink"
                        data-icon="shield"
                      >
                        shield
                      </span>
                      {t('login.officer_badge')}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <div className="text-center">
                    <h1 className="font-headline-md text-headline-md text-navy-ink font-bold mb-1">
                      {t('login.officer_title')}
                    </h1>
                    <p className="font-body-md text-body-md text-on-surface-variant text-sm">
                      {t('login.officer_subtitle')}
                    </p>
                  </div>

                  {/* Officer Form */}
                  <form onSubmit={handleOfficerLoginSubmit} className="space-y-4">
                    {/* Employee ID */}
                    <div className="flex flex-col gap-1.5">
                      <label
                        className="font-label-lg text-label-lg text-navy-ink font-semibold text-sm"
                        htmlFor="emp-id"
                      >
                        {t('login.emp_label')}
                      </label>
                      <div className="relative flex items-center">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-on-surface-variant pointer-events-none">
                          <span
                            className="material-symbols-outlined text-[18px]"
                            data-icon="badge"
                          >
                            badge
                          </span>
                        </span>
                        <input
                          id="emp-id"
                          name="emp-id"
                          type="text"
                          value={employeeId}
                          onChange={(e) => setEmployeeId(e.target.value)}
                          placeholder={t('login.emp_placeholder')}
                          className="w-full pl-10 pr-3 py-2.5 border border-border-subtle rounded-lg text-body-md font-body-md focus:outline-none focus:border-navy-ink focus:ring-1 focus:ring-navy-ink bg-surface-white placeholder:text-on-surface-variant/60 shadow-2xs"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-center">
                        <label
                          className="font-label-lg text-label-lg text-navy-ink font-semibold text-sm"
                          htmlFor="password"
                        >
                          {t('login.password_label')}
                        </label>
                        <a
                          href="#forgot-password"
                          className="text-label-md font-label-md text-navy-ink hover:underline text-xs"
                        >
                          {t('login.forgot_pwd')}
                        </a>
                      </div>
                      <div className="relative flex items-center">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-on-surface-variant pointer-events-none">
                          <span
                            className="material-symbols-outlined text-[18px]"
                            data-icon="lock"
                          >
                            lock
                          </span>
                        </span>
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={t('login.password_placeholder')}
                          className="w-full pl-10 pr-10 py-2.5 border border-border-subtle rounded-lg text-body-md font-body-md focus:outline-none focus:border-navy-ink focus:ring-1 focus:ring-navy-ink bg-surface-white shadow-2xs"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-on-surface-variant hover:text-navy-ink"
                          title={showPassword ? 'Hide password' : 'Show password'}
                        >
                          <span
                            className="material-symbols-outlined text-[18px]"
                            data-icon={showPassword ? 'visibility_off' : 'visibility'}
                          >
                            {showPassword ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="w-full bg-navy-ink hover:bg-[#083058] text-white py-3 px-4 rounded-lg font-label-lg text-label-lg font-bold transition-colors duration-200 shadow-xs min-h-[44px] flex items-center justify-center gap-2 pt-2 cursor-pointer"
                    >
                      <span>{t('login.officer_login_btn')}</span>
                      <span className="material-symbols-outlined text-[18px]">
                        lock_open
                      </span>
                    </button>

                    {/* Authorized Demo Credentials Helper Box */}
                    <div className="mt-4 p-3.5 bg-surface-alt border border-border-subtle rounded-lg text-xs text-left shadow-2xs">
                      <div className="flex items-center gap-1.5 font-bold text-navy-ink mb-1.5">
                        <span className="material-symbols-outlined text-[16px] text-saffron-action">verified_user</span>
                        <span>Authorized Nodal Officer Test Credentials:</span>
                      </div>
                      <div className="space-y-1 text-[11px] text-on-surface-variant font-mono">
                        <div className="flex justify-between items-center bg-surface-white px-2 py-1 rounded border border-border-subtle">
                          <span>ID: <strong className="text-navy-ink">EMP-4091</strong></span>
                          <span>Pass: <strong className="text-navy-ink">officer@123</strong> (PWD)</span>
                        </div>
                        <div className="flex justify-between items-center bg-surface-white px-2 py-1 rounded border border-border-subtle">
                          <span>ID: <strong className="text-navy-ink">EMP-2084</strong></span>
                          <span>Pass: <strong className="text-navy-ink">water@123</strong> (Water)</span>
                        </div>
                        <div className="flex justify-between items-center bg-surface-white px-2 py-1 rounded border border-border-subtle">
                          <span>ID: <strong className="text-navy-ink">ADMIN-1001</strong></span>
                          <span>Pass: <strong className="text-navy-ink">admin@123</strong> (Admin)</span>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Secure Footer Info Banner */}
            <div className="bg-surface-container-low p-3 text-center border-t border-border-subtle">
              <p className="text-label-md font-label-md text-on-surface-variant flex items-center justify-center gap-1.5 text-xs">
                <span
                  className="material-symbols-outlined text-[14px] text-growth-green"
                  data-icon="lock"
                >
                  lock
                </span>
                <span>{t('login.secure_note')}</span>
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Login;
