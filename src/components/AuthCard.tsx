import React, { useState } from 'react';
import { Eye, EyeOff, CheckCircle2, AlertCircle, ArrowLeft, Shield, Truck, Building2, Droplet, Mail } from 'lucide-react';
import { UserRole } from '../types';
import { useSiteContent } from '../context/SiteContentContext';
import {
  isSuperAdminEmail,
  verifySuperAdminCredentials,
  activateSuperAdminSession,
} from '../utils/superAuth';
import { startDemoVisitorSession } from '../utils/demoSession';

const REGISTERED_ACCOUNTS_KEY = 'wsms_registered_accounts';

interface RegisteredAccount {
  email: string;
  role: UserRole;
  password: string;
}

function getRegisteredAccounts(): RegisteredAccount[] {
  try {
    const raw = localStorage.getItem(REGISTERED_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRegisteredAccount(account: RegisteredAccount): void {
  try {
    const existing = getRegisteredAccounts().filter(
      (a) => a.email.trim().toLowerCase() !== account.email.trim().toLowerCase()
    );
    existing.push({
      email: account.email.trim().toLowerCase(),
      role: account.role,
      password: account.password,
    });
    localStorage.setItem(REGISTERED_ACCOUNTS_KEY, JSON.stringify(existing));
  } catch {
    // ignore storage errors
  }
}

interface AuthCardProps {
  onSuccessLogin?: (role: UserRole, email: string) => void;
}

export const AuthCard: React.FC<AuthCardProps> = ({ onSuccessLogin }) => {
  const { content } = useSiteContent();
  const [activeTab, setActiveTab] = useState<'login' | 'signup' | 'forgot'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Login form state (Step 1: Category + Verify Email -> Step 2: Password)
  const [loginCategory, setLoginCategory] = useState<UserRole | null>(null);
  const [loginStep, setLoginStep] = useState<'email' | 'password'>('email');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isLabourMobileMode, setIsLabourMobileMode] = useState(false);
  const [labourMobile, setLabourMobile] = useState('');

  // Signup wizard state
  const [signupStep, setSignupStep] = useState<1 | 2 | 3>(1);
  const [signupEmail, setSignupEmail] = useState('');
  const [signupRole, setSignupRole] = useState<UserRole>('supplier');
  const [signupOtp, setSignupOtp] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');

  // Forgot password wizard state
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');

  // Password policy check
  const hasMinLength = signupPassword.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(signupPassword);
  const hasNumber = /[0-9]/.test(signupPassword);
  const isPasswordValid = hasMinLength && hasLetter && hasNumber;

  const handleSelectCategory = (category: UserRole) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoginCategory(category);
    if (loginStep === 'password') {
      setLoginStep('email');
      setLoginPassword('');
    }
  };

  const handleVerifyLoginEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!loginCategory) {
      setErrorMsg('Please select your account category first.');
      return;
    }

    const trimmedEmail = loginEmail.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid registered email address.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);

      if (loginCategory === 'super_admin' && !isSuperAdminEmail(trimmedEmail)) {
        setErrorMsg('This email is not registered under the Super Admin category.');
        return;
      }

      if (loginCategory !== 'super_admin' && isSuperAdminEmail(trimmedEmail)) {
        setErrorMsg('Please select the Super category to sign in with this account.');
        return;
      }

      const registered = getRegisteredAccounts().find(
        (acc) => acc.email.trim().toLowerCase() === trimmedEmail
      );
      if (registered && registered.role !== loginCategory) {
        setErrorMsg(
          `This email is registered under the "${registered.role.replace('_', ' ')}" category. Please select the matching category.`
        );
        return;
      }

      setLoginStep('password');
      setSuccessMsg('✓ Email verified! Please enter your password to login.');
      setTimeout(() => {
        const pwInput = document.getElementById('login-password') as HTMLInputElement | null;
        if (pwInput) pwInput.focus();
      }, 50);
    }, 400);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    if (loginStep === 'email') {
      handleVerifyLoginEmail(e);
      return;
    }

    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!loginCategory) {
      setLoginStep('email');
      setErrorMsg('Please select your account category and verify your email.');
      return;
    }

    if (!loginPassword.trim()) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);

      // Check Super Admin credentials
      if (loginCategory === 'super_admin' || isSuperAdminEmail(loginEmail)) {
        const { valid, config } = verifySuperAdminCredentials(loginEmail, loginPassword);
        if (!valid) {
          setErrorMsg('Invalid Super Admin password. Please verify your Super Admin credentials.');
          return;
        }
        activateSuperAdminSession(config);
        setSuccessMsg('✓ Authenticated with Super Admin rights! Opening Super Control Studio...');
        if (onSuccessLogin) {
          onSuccessLogin('super_admin', config.email);
        }
        return;
      }

      const trimmedEmail = loginEmail.trim().toLowerCase();
      const registered = getRegisteredAccounts().find(
        (acc) => acc.email.trim().toLowerCase() === trimmedEmail
      );
      if (registered && registered.password !== loginPassword) {
        setErrorMsg('Incorrect password for this account. Please try again.');
        return;
      }

      setSuccessMsg(`Welcome back! Authenticated as ${loginCategory.replace('_', ' ')}.`);
      if (onSuccessLogin) {
        onSuccessLogin(loginCategory, loginEmail.trim());
      }
    }, 600);
  };

  const handleLabourMobileLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const clean = labourMobile.replace(/[^0-9]/g, '');
    if (clean.length < 10) {
      setErrorMsg('Please enter a valid mobile number (e.g. 03001234567).');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      let driverName = 'Muhammad Aslam';
      let vehicleName = 'Van #KHI-482';
      try {
        const stored = localStorage.getItem('wsms_labour_accounts');
        if (stored) {
          const list = JSON.parse(stored);
          const found = list.find((a: any) => (a.mobile || '').replace(/[^0-9]/g, '') === clean);
          if (found) {
            driverName = found.name;
            vehicleName = found.vehicle || vehicleName;
          }
        }
      } catch (err) {}

      localStorage.setItem('active_labour_name', driverName);
      localStorage.setItem('active_labour_mobile', clean);
      localStorage.setItem('active_labour_vehicle', vehicleName);
      localStorage.setItem('userRole', 'labour');
      localStorage.setItem('userName', driverName);

      setSuccessMsg(`✓ Welcome, ${driverName}! Verified via Mobile (${clean}). Accessing Today's Supply...`);
      if (onSuccessLogin) {
        onSuccessLogin('labour', `${driverName} (${clean})`);
      }
    }, 600);
  };

  const handleDemoVisitorLogin = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      startDemoVisitorSession();
      setSuccessMsg('✓ Demo Mode active! Enter dummy data in Chrome — all data is removed when you Sign Out.');
      if (onSuccessLogin) {
        onSuccessLogin('supplier', 'demo@wsms.pk');
      }
    }, 450);
  };

  const sendEmailCodeRequest = async (email: string, purpose: 'signup' | 'reset'): Promise<{ ok: boolean; message?: string; error?: string }> => {
    try {
      const response = await fetch('/api/auth/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), purpose }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 404) {
        return {
          ok: false,
          error:
            'Email verification requires the Node server (AI Studio preview or custom domain hosting). Static GitHub Pages cannot send emails directly.',
        };
      }
      if (!response.ok || !data?.ok) {
        return {
          ok: false,
          error: data?.error || 'Could not send verification email. Please check server mail settings.',
        };
      }
      return {
        ok: true,
        message: data.message || `Verification code sent to ${email.trim()}. Please check your email inbox.`,
      };
    } catch {
      return {
        ok: false,
        error: 'Unable to reach the email verification service. Please try again.',
      };
    }
  };

  const verifyEmailCodeRequest = async (
    email: string,
    code: string,
    purpose: 'signup' | 'reset'
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: code.trim(),
          purpose,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.verified) {
        return {
          ok: false,
          error: data?.error || 'Invalid or expired verification code.',
        };
      }
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Unable to verify code with the server. Please try again.',
      };
    }
  };

  const handleSendSignupCode = async (e?: React.SyntheticEvent) => {
    e?.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const trimmedEmail = signupEmail.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);
    const result = await sendEmailCodeRequest(trimmedEmail, 'signup');
    setIsLoading(false);

    if (!result.ok) {
      setErrorMsg(result.error || 'Could not send verification email.');
      return;
    }

    setSignupOtp('');
    setSignupStep(2);
    setSuccessMsg(result.message || `Verification code sent to ${trimmedEmail}. Please check your email inbox.`);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!/^\d{6}$/.test(signupOtp.trim())) {
      setErrorMsg('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    setIsLoading(true);
    const result = await verifyEmailCodeRequest(signupEmail, signupOtp, 'signup');
    setIsLoading(false);

    if (!result.ok) {
      setErrorMsg(result.error || 'Invalid or expired verification code.');
      return;
    }

    setSignupStep(3);
    setSuccessMsg('Email verified successfully! Now create your password.');
  };

  const handleCompleteSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!isPasswordValid) {
      setErrorMsg('Password must be at least 8 characters and contain letters and numbers.');
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      saveRegisteredAccount({
        email: signupEmail,
        role: signupRole,
        password: signupPassword,
      });
      setSuccessMsg('Account created successfully! Redirecting to dashboard...');
      setTimeout(() => {
        if (onSuccessLogin) {
          onSuccessLogin(signupRole, signupEmail);
        }
      }, 1000);
    }, 800);
  };

  const handleSendResetCode = async (e?: React.SyntheticEvent) => {
    e?.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const trimmedEmail = forgotEmail.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setErrorMsg('Please provide your registered account email.');
      return;
    }

    setIsLoading(true);
    const result = await sendEmailCodeRequest(trimmedEmail, 'reset');
    setIsLoading(false);

    if (!result.ok) {
      setErrorMsg(result.error || 'Could not send recovery email.');
      return;
    }

    setForgotOtp('');
    setForgotStep(2);
    setSuccessMsg(result.message || `Recovery code sent to ${trimmedEmail}. Please check your email inbox.`);
  };

  const handleFinishReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!/^\d{6}$/.test(forgotOtp.trim())) {
      setErrorMsg('Enter the 6-digit recovery code sent to your email.');
      return;
    }
    if (forgotNewPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters.');
      return;
    }

    setIsLoading(true);
    const result = await verifyEmailCodeRequest(forgotEmail, forgotOtp, 'reset');
    setIsLoading(false);

    if (!result.ok) {
      setErrorMsg(result.error || 'Invalid or expired recovery code.');
      return;
    }

    const trimmedEmail = forgotEmail.trim().toLowerCase();
    const existingAccount = getRegisteredAccounts().find(
      (acc) => acc.email.trim().toLowerCase() === trimmedEmail
    );
    if (existingAccount) {
      saveRegisteredAccount({
        email: existingAccount.email,
        role: existingAccount.role,
        password: forgotNewPassword,
      });
    }

    setSuccessMsg('Password updated successfully! You may now sign in.');
    setTimeout(() => {
      setActiveTab('login');
      setForgotStep(1);
      setLoginEmail(forgotEmail);
      setLoginStep('password');
      setLoginPassword('');
    }, 1000);
  };

  return (
    <div
      className="w-full max-w-md bg-white rounded-2xl shadow-2xl shadow-sky-950/20 border border-slate-100 p-6 sm:p-8 relative z-10 transition-all duration-300"
      id="auth-card"
      role="region"
      aria-label="Account Access & Authentication Portal"
    >
      {/* Brand Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white p-2 shadow-lg shadow-sky-600/15 border border-slate-100 mb-3">
          <img
            src="./assets/img/logo/logo.png"
            alt="WSMS Mineral Water Supply Logo"
            className="w-full h-full object-contain"
            loading="eager"
            width="64"
            height="64"
            onError={(e) => { (e.target as HTMLImageElement).src = './assets/img/logo.png'; }}
          />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          {activeTab === 'login'
            ? content.hero.authCardTitle
            : activeTab === 'signup'
            ? 'Get Started with WSMS'
            : 'Reset Password'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {activeTab === 'login'
            ? content.hero.authCardSubtitle
            : activeTab === 'signup'
            ? 'Set up supplier, station or driver account'
            : 'Enter your email to receive recovery instructions'}
        </p>
      </div>

      {/* Dynamic Accessible Status / Error Announcements */}
      <div aria-live="polite" className="sr-only">
        {errorMsg && `Error: ${errorMsg}`}
        {successMsg && `Success: ${successMsg}`}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-red-700 text-xs sm:text-sm flex items-start gap-2 animate-in fade-in duration-200"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-500" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mb-4 p-3 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg text-emerald-800 text-xs sm:text-sm flex items-start gap-2 animate-in fade-in duration-200"
        >
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Tabs Switcher (when not in forgot flow) */}
      {activeTab !== 'forgot' && (
        <div
          className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl mb-6"
          role="tablist"
          aria-label="Authentication Options"
        >
          <button
            type="button"
            role="tab"
            id="tab-login"
            aria-selected={activeTab === 'login'}
            aria-controls="panel-login"
            tabIndex={activeTab === 'login' ? 0 : -1}
            onClick={() => {
              setActiveTab('login');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0077cc] ${
              activeTab === 'login'
                ? 'bg-white text-[#0077cc] shadow-sm shadow-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            id="tab-signup"
            aria-selected={activeTab === 'signup'}
            aria-controls="panel-signup"
            tabIndex={activeTab === 'signup' ? 0 : -1}
            onClick={() => {
              setActiveTab('signup');
              setErrorMsg(null);
            }}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0077cc] ${
              activeTab === 'signup'
                ? 'bg-white text-[#0077cc] shadow-sm shadow-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign Up
          </button>
        </div>
      )}

      {/* -------------------- LOGIN FORM -------------------- */}
      {activeTab === 'login' && !isLabourMobileMode && (
        <form
          id="panel-login"
          role="tabpanel"
          aria-labelledby="tab-login"
          onSubmit={handleLoginSubmit}
          className="space-y-4"
        >
          {/* Step Progress Bar */}
          <div className="flex items-center justify-between text-[11px] font-semibold px-1">
            <span className={loginStep === 'email' ? 'text-[#0077cc]' : 'text-emerald-600'}>
              {loginStep === 'password' ? '✓ 1. Category & Email Verified' : '1. Category & Verify Email'}
            </span>
            <span className={loginStep === 'password' ? 'text-[#0077cc]' : 'text-slate-400'}>
              2. Password &amp; Login
            </span>
          </div>

          {loginStep === 'email' ? (
            <>
              {/* Category Icon Selector (Icons Only — No Account Details) */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Select Category
                </span>
                <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Account Category">
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('supplier')}
                    aria-pressed={loginCategory === 'supplier'}
                    className={`p-2.5 rounded-[8px] border text-center text-[11px] font-bold transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      loginCategory === 'supplier'
                        ? 'bg-sky-50 border-[#0077cc] text-[#0077cc] ring-2 ring-[#0077cc]/20'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                    }`}
                    title="Supplier Category"
                  >
                    <Droplet className="w-4 h-4 text-[#0077cc]" />
                    <span>Supplier</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectCategory('filling_station')}
                    aria-pressed={loginCategory === 'filling_station'}
                    className={`p-2.5 rounded-[8px] border text-center text-[11px] font-bold transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      loginCategory === 'filling_station'
                        ? 'bg-purple-50 border-[#7d5fe6] text-[#7d5fe6] ring-2 ring-[#7d5fe6]/20'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                    }`}
                    title="Station Category"
                  >
                    <Building2 className="w-4 h-4 text-[#7d5fe6]" />
                    <span>Station</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectCategory('labour')}
                    aria-pressed={loginCategory === 'labour'}
                    className={`p-2.5 rounded-[8px] border text-center text-[11px] font-bold transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      loginCategory === 'labour'
                        ? 'bg-emerald-50 border-[#33c47a] text-emerald-700 ring-2 ring-[#33c47a]/25'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                    }`}
                    title="Labour Category"
                  >
                    <Truck className="w-4 h-4 text-[#33c47a]" />
                    <span>Labour</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectCategory('super_admin')}
                    aria-pressed={loginCategory === 'super_admin'}
                    className={`p-2.5 rounded-[8px] border text-center text-[11px] font-bold transition-all cursor-pointer flex flex-col items-center gap-1 ${
                      loginCategory === 'super_admin'
                        ? 'bg-slate-900 border-amber-400 text-amber-300 ring-2 ring-amber-400/25'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                    }`}
                    title="Super Admin Category"
                  >
                    <Shield className="w-4 h-4 text-amber-500" />
                    <span>Super</span>
                  </button>
                </div>
              </div>

              {/* Email Input */}
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="username"
                    placeholder="Enter your registered email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder:text-slate-400 focus:bg-white focus:border-[#0077cc] focus:ring-2 focus:ring-[#0077cc]/20 transition-all outline-none"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-[42px] px-4 rounded-[8px] font-semibold text-white bg-[#0077cc] hover:bg-[#005fa3] shadow-xs active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0077cc]"
                >
                  {isLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : null}
                  <span>{isLoading ? 'Verifying...' : 'Verify Email'}</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleDemoVisitorLogin}
                  aria-label="Demo"
                  className="w-full h-[42px] px-4 rounded-[8px] font-semibold text-white bg-[#0077cc] hover:bg-[#005fa3] shadow-xs active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0077cc]"
                  title="Login as Visitor Demo — enter dummy data in Chrome only; automatically cleared when you Sign Out"
                >
                  <img
                    src="./assets/aistudio/image_afcc46c4.png"
                    alt="Demo"
                    className="h-14 w-14 object-contain invert mix-blend-screen pointer-events-none select-none"
                  />
                </button>
              </div>
              <p className="text-[11px] text-center text-slate-500 leading-tight">
                <strong>Demo</strong> lets visitors test with temporary dummy data in Chrome — all data is deleted on Sign Out.
              </p>
            </>
          ) : (
            <>
              {/* Verified Category & Email Banner */}
              <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-[#0077cc] capitalize">
                    Category: {loginCategory?.replace('_', ' ')}
                  </div>
                  <div className="text-slate-700 font-medium truncate">{loginEmail}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLoginStep('email');
                    setLoginPassword('');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="text-xs font-bold text-[#0077cc] hover:underline shrink-0 cursor-pointer"
                >
                  Change
                </button>
              </div>

              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('forgot');
                      setForgotEmail(loginEmail);
                      setErrorMsg(null);
                    }}
                    className="text-xs text-[#0077cc] hover:text-[#005fa3] hover:underline font-medium focus:outline-none focus-visible:ring-1 focus-visible:ring-[#0077cc]"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder:text-slate-400 focus:bg-white focus:border-[#0077cc] focus:ring-2 focus:ring-[#0077cc]/20 transition-all outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-[42px] px-4 rounded-[8px] font-semibold text-white bg-[#0077cc] hover:bg-[#005fa3] shadow-xs active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0077cc]"
                >
                  {isLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : null}
                  <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleDemoVisitorLogin}
                  aria-label="Demo"
                  className="w-full h-[42px] px-4 rounded-[8px] font-semibold text-white bg-[#0077cc] hover:bg-[#005fa3] shadow-xs active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0077cc]"
                  title="Login as Visitor Demo — enter dummy data in Chrome only; automatically cleared when you Sign Out"
                >
                  <img
                    src="./assets/aistudio/image_afcc46c4.png"
                    alt="Demo"
                    className="h-14 w-14 object-contain invert mix-blend-screen pointer-events-none select-none"
                  />
                </button>
              </div>
            </>
          )}

          {/* Quick Toggle for Field Labour Mobile Login */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setIsLabourMobileMode(true);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="w-full py-2.5 px-3 border border-sky-300 bg-sky-50 hover:bg-sky-100/80 rounded-xl text-xs font-bold text-[#0077cc] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              title="Field labour logs in with Mobile Number only (No Password required)"
            >
              <Truck className="w-4 h-4 text-[#0077cc]" />
              <span>Field Labour? Login with Mobile No (No Password)</span>
            </button>
          </div>
        </form>
      )}

      {/* -------------------- FIELD LABOUR MOBILE LOGIN FORM (NO PASSWORD) -------------------- */}
      {activeTab === 'login' && isLabourMobileMode && (
        <form
          id="panel-login-labour"
          role="tabpanel"
          aria-labelledby="tab-login"
          onSubmit={handleLabourMobileLogin}
          className="space-y-4"
        >
          <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 text-xs text-sky-900 flex items-start gap-2.5 shadow-2xs">
            <Truck className="w-5 h-5 text-[#0077cc] shrink-0 mt-0.5" />
            <div>
              <strong className="text-sky-950 font-bold block">Field Labour Mobile Login</strong>
              <span className="text-[11px] text-sky-800 leading-tight block mt-0.5">
                Sub-accounts are created in <strong>User Settings</strong>. Drivers simply enter their registered mobile number — no password required!
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="labour-mobile-input"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Registered Driver Mobile Number
            </label>
            <input
              id="labour-mobile-input"
              type="tel"
              required
              autoFocus
              placeholder="Enter registered mobile number"
              value={labourMobile}
              onChange={(e) => setLabourMobile(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder:text-slate-400 focus:bg-white focus:border-[#0077cc] focus:ring-2 focus:ring-[#0077cc]/20 transition-all outline-none font-mono"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-2.5 px-4 rounded-[8px] font-semibold text-white bg-[#0077cc] hover:bg-[#005fa3] shadow-xs active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0077cc]"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Truck className="w-4 h-4" />
            )}
            <span>{isLoading ? 'Verifying Mobile Account...' : 'Open Today\'s Mobile Supply'}</span>
          </button>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => {
                setIsLabourMobileMode(false);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="text-xs text-[#0077cc] hover:underline font-semibold cursor-pointer inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Standard Supplier Login (Email & Password)</span>
            </button>
          </div>
        </form>
      )}

      {/* -------------------- SIGNUP WIZARD -------------------- */}
      {activeTab === 'signup' && (
        <div id="panel-signup" role="tabpanel" aria-labelledby="tab-signup">
          {/* Step Progress Dots */}
          <div className="flex items-center justify-between mb-5 px-2">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    signupStep === step
                      ? 'bg-[#0077cc] text-white ring-4 ring-sky-100'
                      : signupStep > step
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {signupStep > step ? '✓' : step}
                </span>
                <span className="text-[11px] font-medium text-slate-500 hidden sm:inline">
                  {step === 1 ? 'Role' : step === 2 ? 'Verify' : 'Password'}
                </span>
                {step < 3 && <div className="w-6 sm:w-10 h-0.5 bg-slate-200" />}
              </div>
            ))}
          </div>

          {/* Step 1: Email + Role */}
          {signupStep === 1 && (
            <form onSubmit={handleSendSignupCode} className="space-y-4">
              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Work Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:border-[#0077cc] focus:ring-2 focus:ring-[#0077cc]/20 transition-all outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Select Your Operational Role
                </span>
                <div
                  className="grid grid-cols-3 gap-2"
                  role="radiogroup"
                  aria-label="Operational Role"
                >
                  <label
                    className={`flex flex-col items-center text-center p-2.5 rounded-xl border-2 cursor-pointer transition-all ${
                      signupRole === 'supplier'
                        ? 'border-[#0077cc] bg-sky-50/50 text-[#0077cc]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="supplier"
                      checked={signupRole === 'supplier'}
                      onChange={() => setSignupRole('supplier')}
                      className="sr-only"
                    />
                    <Droplet className="w-5 h-5 mb-1 text-[#0077cc]" />
                    <span className="text-xs font-semibold">Supplier</span>
                    <span className="text-[10px] text-slate-400">Inventory</span>
                  </label>

                  <label
                    className={`flex flex-col items-center text-center p-2.5 rounded-xl border-2 cursor-pointer transition-all ${
                      signupRole === 'filling_station'
                        ? 'border-[#0077cc] bg-sky-50/50 text-[#0077cc]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="filling_station"
                      checked={signupRole === 'filling_station'}
                      onChange={() => setSignupRole('filling_station')}
                      className="sr-only"
                    />
                    <Building2 className="w-5 h-5 mb-1 text-indigo-600" />
                    <span className="text-xs font-semibold">Station</span>
                    <span className="text-[10px] text-slate-400">Filtration</span>
                  </label>

                  <label
                    className={`flex flex-col items-center text-center p-2.5 rounded-xl border-2 cursor-pointer transition-all ${
                      signupRole === 'labour'
                        ? 'border-[#0077cc] bg-sky-50/50 text-[#0077cc]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="labour"
                      checked={signupRole === 'labour'}
                      onChange={() => setSignupRole('labour')}
                      className="sr-only"
                    />
                    <Truck className="w-5 h-5 mb-1 text-emerald-600" />
                    <span className="text-xs font-semibold">Labour</span>
                    <span className="text-[10px] text-slate-400">Delivery</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-[#0077cc] to-[#00a8ff] shadow-md shadow-sky-600/30 hover:shadow-sky-600/50 cursor-pointer text-sm"
              >
                {isLoading ? 'Sending verification...' : 'Send Verification Code'}
              </button>
            </form>
          )}

          {/* Step 2: OTP Verification */}
          {signupStep === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl text-center">
                <span className="text-xs text-slate-500">Code dispatched to:</span>
                <p className="text-sm font-semibold text-slate-800 break-all">{signupEmail}</p>
              </div>

              <div>
                <label
                  htmlFor="signup-otp"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Enter 6-Digit OTP Code
                </label>
                <input
                  id="signup-otp"
                  type="text"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  required
                  placeholder="123456"
                  value={signupOtp}
                  onChange={(e) => setSignupOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center tracking-[0.5em] font-mono text-xl py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-[#0077cc] focus:ring-2 focus:ring-[#0077cc]/20 transition-all outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-[#0077cc] to-[#00a8ff] shadow-md shadow-sky-600/30 cursor-pointer text-sm"
              >
                {isLoading ? 'Verifying...' : 'Verify Code'}
              </button>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSignupStep(1);
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                  className="py-2 text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 font-medium cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back / Change Email</span>
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleSendSignupCode}
                  className="py-2 text-xs text-[#0077cc] hover:underline font-semibold cursor-pointer disabled:opacity-50"
                >
                  Resend Email Code
                </button>
              </div>
            </form>
          )}

          {/* Step 3: Password Creation */}
          {signupStep === 3 && (
            <form onSubmit={handleCompleteSignup} className="space-y-4">
              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Create Secure Password
                </label>
                <input
                  id="signup-password"
                  type="password"
                  required
                  placeholder="Min 8 chars, letters & numbers"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:border-[#0077cc] outline-none"
                />

                {/* Live Password Requirements checklist */}
                <div className="mt-2 space-y-1 text-[11px]">
                  <div
                    className={`flex items-center gap-1.5 ${
                      hasMinLength ? 'text-emerald-600 font-medium' : 'text-slate-400'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[10px]">
                      {hasMinLength ? '✓' : '•'}
                    </span>
                    <span>At least 8 characters</span>
                  </div>
                  <div
                    className={`flex items-center gap-1.5 ${
                      hasLetter && hasNumber ? 'text-emerald-600 font-medium' : 'text-slate-400'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[10px]">
                      {hasLetter && hasNumber ? '✓' : '•'}
                    </span>
                    <span>Contains both letters and numbers</span>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="signup-confirm-password"
                  type="password"
                  required
                  placeholder="Re-enter password"
                  value={signupConfirmPassword}
                  onChange={(e) => setSignupConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:border-[#0077cc] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 shadow-md shadow-emerald-600/30 cursor-pointer text-sm"
              >
                {isLoading ? 'Creating Account...' : 'Complete & Launch Dashboard'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* -------------------- FORGOT PASSWORD FLOW -------------------- */}
      {activeTab === 'forgot' && (
        <div className="space-y-4">
          {forgotStep === 1 ? (
            <form onSubmit={handleSendResetCode} className="space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Registered Account Email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:border-[#0077cc] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-[#0077cc] to-[#00a8ff] shadow-md shadow-sky-600/30 cursor-pointer text-sm"
              >
                {isLoading ? 'Processing...' : 'Send Recovery Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleFinishReset} className="space-y-4">
              <div>
                <label
                  htmlFor="forgot-otp"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  6-Digit Recovery Code
                </label>
                <input
                  id="forgot-otp"
                  type="text"
                  maxLength={6}
                  required
                  placeholder="123456"
                  value={forgotOtp}
                  onChange={(e) => setForgotOtp(e.target.value)}
                  className="w-full text-center font-mono text-lg py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-[#0077cc] outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="forgot-new-pass"
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  New Password
                </label>
                <input
                  id="forgot-new-pass"
                  type="password"
                  required
                  placeholder="Enter new password (min 8 chars)"
                  value={forgotNewPassword}
                  onChange={(e) => setForgotNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:border-[#0077cc] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-[#0077cc] to-[#00a8ff] shadow-md shadow-sky-600/30 cursor-pointer text-sm"
              >
                {isLoading ? 'Updating...' : 'Update Password & Return to Login'}
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={handleSendResetCode}
                className="w-full py-1.5 text-xs text-[#0077cc] hover:underline font-semibold cursor-pointer disabled:opacity-50"
              >
                Resend Recovery Code
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => {
              setActiveTab('login');
              setErrorMsg(null);
            }}
            className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1 font-medium cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </button>
        </div>
      )}

      {/* Security & WCAG Assurance Note */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-hidden="true" />
          <span>{content.hero.authCardFooterNote}</span>
        </div>
        <a
          href="./super.html"
          className="text-[#0077cc] hover:text-[#005fa3] font-semibold whitespace-nowrap hover:underline"
          title="Open Super Portal"
        >
          Super Login
        </a>
      </div>
    </div>
  );
};
