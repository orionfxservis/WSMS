import React, { useState, useEffect } from 'react';
import {
  Shield,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  LogOut,
  ExternalLink,
  Layout,
  Newspaper,
  Sparkles,
  Grid,
  Smartphone,
  Calculator,
  HeartHandshake,
  Mail,
  PanelBottom,
  Palette,
  Settings,
  Plus,
  Trash2,
  Download,
  Upload,
  Monitor,
  KeyRound,
  ArrowLeft,
  ChevronRight,
  Compass,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { SiteContent, FeatureIconKey } from '../types/siteContent';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';
import { Navbar } from './Navbar';
import { NewsTicker } from './NewsTicker';
import { HeroSection } from './HeroSection';
import { FeaturesSection } from './FeaturesSection';
import { LiveWorkflowDemo } from './LiveWorkflowDemo';
import { AboutSection } from './AboutSection';
import { ContactSection } from './ContactSection';
import { Footer } from './Footer';
import {
  SUPER_SESSION_KEY,
  SUPER_AUTH_KEY,
  DEFAULT_SUPER_AUTH,
  SuperAuthConfig,
  loadSuperAuth,
  saveSuperAuth,
  verifySuperAdminCredentials,
  activateSuperAdminSession,
  clearSuperAdminSession,
} from '../utils/superAuth';

type EditorTab =
  | 'visibility'
  | 'pages'
  | 'navbar'
  | 'ticker'
  | 'hero'
  | 'features'
  | 'fieldhub'
  | 'demo'
  | 'about'
  | 'contact'
  | 'footer'
  | 'theme'
  | 'security';

const TABS: Array<{ id: EditorTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'visibility', label: 'All Sections & Visibility', icon: Layout },
  { id: 'pages', label: 'Pages & Portals Hub', icon: Compass },
  { id: 'navbar', label: '1. Navbar & Brand', icon: Sparkles },
  { id: 'ticker', label: '2. Live News Ticker', icon: Newspaper },
  { id: 'hero', label: '3. Hero & Auth Card', icon: Shield },
  { id: 'features', label: '4. Features Cards', icon: Grid },
  { id: 'fieldhub', label: '5. Field Hub Callout', icon: Smartphone },
  { id: 'demo', label: '6. ROI & Workflow Demo', icon: Calculator },
  { id: 'about', label: '7. About, Mission & Vision', icon: HeartHandshake },
  { id: 'contact', label: '8. Contact & Helpline', icon: Mail },
  { id: 'footer', label: '9. Footer & Legal', icon: PanelBottom },
  { id: 'theme', label: '10. Theme & Colors', icon: Palette },
  { id: 'security', label: '11. Access, Export & Reset', icon: Settings },
];

export const SuperPortal: React.FC = () => {
  const { content, updateContent, setPreviewContent, resetContent } = useSiteContent();

  // Auth state
  const [authConfig, setAuthConfig] = useState<SuperAuthConfig>(() => loadSuperAuth());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SUPER_SESSION_KEY) === 'active';
    } catch {
      return false;
    }
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showResetBox, setShowResetBox] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  // Studio editor state
  const [activeTab, setActiveTab] = useState<EditorTab>('visibility');
  const [draft, setDraft] = useState<SiteContent>(content);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);
  const [showLivePreview, setShowLivePreview] = useState(false);

  // Credentials editor state
  const [newEmail, setNewEmail] = useState(authConfig.email);
  const [newPassword, setNewPassword] = useState('');
  const [importJsonText, setImportJsonText] = useState('');

  useEffect(() => {
    setDraft(content);
  }, [content]);

  // Update live preview context when live preview pane is open
  useEffect(() => {
    if (isAuthenticated && showLivePreview) {
      setPreviewContent(draft);
    } else {
      setPreviewContent(null);
    }
    return () => setPreviewContent(null);
  }, [isAuthenticated, showLivePreview, draft, setPreviewContent]);

  const patchDraft = (updater: (prev: SiteContent) => SiteContent) => {
    setDraft((prev) => {
      const next = updater(prev);
      return next;
    });
    setHasUnsavedChanges(true);
    setSaveBanner(null);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const { valid, config } = verifySuperAdminCredentials(loginEmail, loginPassword);

    if (!valid) {
      setLoginError('Invalid Super credentials. Use your Super email and password or click Fill Demo Credentials.');
      return;
    }

    activateSuperAdminSession(config);
    setAuthConfig(config);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    clearSuperAdminSession();
    setPreviewContent(null);
    setIsAuthenticated(false);
    setLoginPassword('');
  };

  const handleSavePublish = () => {
    updateContent(draft);
    setHasUnsavedChanges(false);
    setSaveBanner('All website changes saved and published live across all sections!');
    setTimeout(() => setSaveBanner(null), 5000);
  };

  const handleResetAll = () => {
    resetContent();
    setDraft(DEFAULT_SITE_CONTENT);
    setHasUnsavedChanges(false);
    setSaveBanner('All website sections restored to factory defaults.');
    setTimeout(() => setSaveBanner(null), 5000);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wsms-site-content.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(importJsonText);
      if (!parsed || typeof parsed !== 'object' || !parsed.hero || !parsed.navbar) {
        setSaveBanner('Invalid configuration JSON structure.');
        return;
      }
      setDraft(parsed as SiteContent);
      updateContent(parsed as SiteContent);
      setHasUnsavedChanges(false);
      setImportJsonText('');
      setSaveBanner('Configuration JSON imported and published!');
    } catch {
      setSaveBanner('Could not parse JSON. Please verify the syntax.');
    }
  };

  const handleUpdateCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || !newEmail.includes('@')) {
      setSaveBanner('Please enter a valid Super email.');
      return;
    }
    const updated: SuperAuthConfig = {
      ...authConfig,
      email: newEmail.trim(),
      password: newPassword.trim() ? newPassword.trim() : authConfig.password,
    };
    saveSuperAuth(updated);
    activateSuperAdminSession(updated);
    setAuthConfig(updated);
    setNewPassword('');
    setSaveBanner('Super login credentials updated.');
    setTimeout(() => setSaveBanner(null), 4000);
  };

  // ==================== PART A: SUPER LOGIN SCREEN ====================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0b1120] text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
        <div className="w-full max-w-md bg-[#111827] border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
          {/* Header */}
          <div className="flex items-center gap-3.5 mb-6">
            <div className="w-12 h-12 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0 shadow">
              <img
                src="./assets/img/logo/logo.png"
                alt="WSMS Logo"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = './logo.png';
                }}
              />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-white tracking-tight leading-snug">
                WSMS Super Control
              </h1>
              <p className="text-xs font-semibold text-sky-400">
                Website Editor &amp; Master Configuration Login
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="super-email" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Super Email
              </label>
              <input
                id="super-email"
                type="email"
                required
                autoComplete="username"
                placeholder="wsms@orionfx.net"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b1120] border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/25 outline-none transition-all"
              />
            </div>

            <div>
              <label htmlFor="super-password" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="super-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter Super password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#0b1120] border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/25 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#007bdb] hover:bg-[#0066b8] text-white font-bold text-sm transition-colors cursor-pointer shadow-lg shadow-sky-900/30"
            >
              Sign In to Super Studio
            </button>

            <button
              type="button"
              onClick={() => {
                setLoginEmail(authConfig.email);
                setLoginPassword(authConfig.password);
                setLoginError(null);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-sky-300 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Fill Super Demo ({authConfig.email})</span>
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setShowResetBox(!showResetBox);
                setResetNotice(null);
              }}
              className="text-sky-400 hover:text-sky-300 hover:underline cursor-pointer"
            >
              Reset Credentials?
            </button>
            <a
              href="./"
              className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1 no-underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </a>
          </div>

          {showResetBox && (
            <div className="mt-4 p-3.5 rounded-xl bg-[#0b1120] border border-slate-800 space-y-2.5 text-xs">
              <p className="text-slate-400">
                Restore default Super credentials (<strong className="text-slate-200">wsms@orionfx.net</strong> /{' '}
                <strong className="text-slate-200">SuperAdmin2026!</strong>):
              </p>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem(SUPER_AUTH_KEY);
                  } catch {}
                  setAuthConfig(DEFAULT_SUPER_AUTH);
                  setLoginEmail(DEFAULT_SUPER_AUTH.email);
                  setLoginPassword(DEFAULT_SUPER_AUTH.password);
                  setResetNotice('Credentials restored to factory default.');
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold cursor-pointer"
              >
                Restore Default Login
              </button>
              {resetNotice && <p className="text-emerald-400 font-medium">{resetNotice}</p>}
            </div>
          )}

          <p className="mt-5 text-center text-[11px] text-slate-500">
            © 2026 WSMS · Orion Fx Website Master Studio
          </p>
        </div>
      </div>
    );
  }

  // ==================== PART B: SUPER WEBSITE STUDIO ====================
  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100 flex flex-col font-sans">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-40 bg-[#111827] border-b border-slate-800 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white p-1 flex items-center justify-center shrink-0">
            <img
              src="./assets/img/logo/logo.png"
              alt="WSMS Logo"
              className="w-full h-full object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = './logo.png';
              }}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base text-white">WSMS Super Studio</span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                All Sections Editor
              </span>
              {hasUnsavedChanges && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Unsaved Changes
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">Signed in as {authConfig.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLivePreview(!showLivePreview)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              showLivePreview
                ? 'bg-sky-600 text-white border-sky-500'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>{showLivePreview ? 'Hide Live Preview' : 'Live Split Preview'}</span>
          </button>

          <a
            href="./"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 no-underline"
          >
            <span>Open Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={handleSavePublish}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors cursor-pointer shadow"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save &amp; Publish</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-red-950/60 hover:bg-red-900/70 text-red-200 border border-red-800/70 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Status Toast */}
      {saveBanner && (
        <div className="bg-emerald-950/90 border-b border-emerald-700 px-4 sm:px-6 py-2.5 text-xs text-emerald-200 flex items-center justify-between">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{saveBanner}</span>
          </div>
          <a href="./" className="text-emerald-300 underline font-bold">
            View Live Website →
          </a>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left Navigation Sidebar */}
        <aside className="w-full lg:w-64 bg-[#111827] border-b lg:border-b-0 lg:border-r border-slate-800 p-3 shrink-0 overflow-x-auto lg:overflow-y-auto">
          <div className="flex lg:flex-col gap-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer text-left ${
                    isActive
                      ? 'bg-[#007bdb] text-white shadow'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1">{tab.label}</span>
                  <ChevronRight className={`w-3.5 h-3.5 hidden lg:block ${isActive ? 'opacity-100' : 'opacity-30'}`} />
                </button>
              );
            })}
          </div>
        </aside>

        {/* Center Editor Panel */}
        <main className={`flex-1 p-4 sm:p-6 overflow-y-auto ${showLivePreview ? 'lg:max-w-[52%]' : ''}`}>
          <div className="max-w-3xl mx-auto space-y-6">
            {/* TAB 0: VISIBILITY & OVERVIEW */}
            {activeTab === 'visibility' && (
              <EditorCard
                title="All Website Sections & Visibility"
                subtitle="Toggle any section on or off, or click Edit to jump straight to its content."
              >
                <div className="space-y-2.5">
                  {(
                    [
                      { key: 'newsTicker', label: 'Live Karachi News Ticker', tab: 'ticker' as EditorTab },
                      { key: 'hero', label: 'Hero Banner & Sign-In Card', tab: 'hero' as EditorTab },
                      { key: 'features', label: 'Features Section (6 Cards)', tab: 'features' as EditorTab },
                      { key: 'fieldHubCallout', label: 'Field Hub Callout Banner', tab: 'fieldhub' as EditorTab },
                      { key: 'demo', label: 'Interactive ROI & 3-Step Workflow Demo', tab: 'demo' as EditorTab },
                      { key: 'about', label: 'About WSMS, Mission, Vision & Principles', tab: 'about' as EditorTab },
                      { key: 'contact', label: 'Contact WSMS & Helpline Section', tab: 'contact' as EditorTab },
                      { key: 'footer', label: 'Footer & Legal Compliance Links', tab: 'footer' as EditorTab },
                    ] as const
                  ).map((item) => {
                    const enabled = draft.sectionVisibility[item.key];
                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0b1120] border border-slate-800"
                      >
                        <div>
                          <div className="text-sm font-bold text-white">{item.label}</div>
                          <div className="text-[11px] text-slate-400">
                            Status: {enabled ? 'Visible on website' : 'Hidden from website'}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              patchDraft((prev) => ({
                                ...prev,
                                sectionVisibility: {
                                  ...prev.sectionVisibility,
                                  [item.key]: !enabled,
                                },
                              }))
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              enabled
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}
                          >
                            {enabled ? 'Visible' : 'Hidden'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab(item.tab)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#007bdb] hover:bg-[#0066b8] text-white cursor-pointer"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </EditorCard>
            )}

            {/* TAB 0B: PAGES & PORTALS HUB */}
            {activeTab === 'pages' && (
              <EditorCard
                title="Pages & Portals Hub (Super Admin Rights Active)"
                subtitle="Launch and verify any operational page or admin module while signed in with full Super Admin privileges."
              >
                <div className="space-y-5">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-2.5">
                      Operations Portal Pages (/pages/)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        { label: 'Main Dashboard', href: './pages/dashboard.html', desc: 'KPI cards, travel plan, reports & live feed' },
                        { label: 'Water Supply Dispatch', href: './pages/supply.html', desc: 'Customer deliveries, cans balance & billing' },
                        { label: 'Water Filling Log', href: './pages/filling.html', desc: 'Station filling records & tanker loads' },
                        { label: 'Customers Directory', href: './pages/customers.html', desc: 'Accounts, deposits & per-can discounts' },
                        { label: 'Inventory & Stock', href: './pages/inventory.html', desc: '19L/12L cans, bottles & damage ledger' },
                        { label: 'Filling Stations', href: './pages/stations.html', desc: 'Plant profiles, requests & station status' },
                        { label: 'Daily Expenses', href: './pages/expense.html', desc: 'Fuel, RO maintenance & settlement ledger' },
                        { label: 'Reports & Analytics', href: './pages/report.html', desc: 'Daily, weekly & monthly charts/exports' },
                        { label: 'Delivery Schedule', href: './pages/schedule.html', desc: 'Driver route stops & daily dispatch plan' },
                        { label: 'User & Driver Settings', href: './pages/settings.html', desc: 'Profile, branding & labour mobile accounts' },
                      ].map((page) => (
                        <a
                          key={page.href}
                          href={page.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => activateSuperAdminSession(authConfig)}
                          className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#0b1120] border border-slate-800 hover:border-sky-500/60 transition-colors no-underline group"
                        >
                          <div>
                            <div className="text-xs font-bold text-white group-hover:text-sky-300">{page.label}</div>
                            <div className="text-[11px] text-slate-400">{page.desc}</div>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2.5">
                      Super Admin System Console (/admin/)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        { label: 'Admin Overview Dashboard', href: './admin/dashboard.html', desc: 'System-wide metrics & approvals' },
                        { label: 'Pending Approvals', href: './admin/pending.html', desc: 'Review new registrations & requests' },
                        { label: 'User & Role Management', href: './admin/users.html', desc: 'Manage supplier, station & admin roles' },
                        { label: 'Suppliers Registry', href: './admin/suppliers.html', desc: 'Active suppliers & status control' },
                        { label: 'Stations Management', href: './admin/stations.html', desc: 'Approve & configure RO plants' },
                        { label: 'Subscription Plans', href: './admin/subscriptions/subscription-plans.html', desc: 'Plans, limits & billing tiers' },
                        { label: 'System Expenses', href: './admin/expenses.html', desc: 'Admin-level expense monitoring' },
                        { label: 'Audit Logs & Security', href: './admin/audit-logs.html', desc: 'Activity trail & system events' },
                        { label: 'Admin Profile', href: './admin/profile.html', desc: 'Root Super Admin account settings' },
                        { label: 'System Settings', href: './admin/settings.html', desc: 'Platform-wide configuration' },
                      ].map((page) => (
                        <a
                          key={page.href}
                          href={page.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => activateSuperAdminSession(authConfig)}
                          className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#0b1120] border border-slate-800 hover:border-amber-500/60 transition-colors no-underline group"
                        >
                          <div>
                            <div className="text-xs font-bold text-white group-hover:text-amber-300">{page.label}</div>
                            <div className="text-[11px] text-slate-400">{page.desc}</div>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </EditorCard>
            )}

            {/* TAB 1: NAVBAR */}
            {activeTab === 'navbar' && (
              <EditorCard title="Navbar & Brand Header" subtitle="Edit header branding, navigation link labels, and CTA button text.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Brand Name"
                    value={draft.navbar.brandName}
                    onChange={(v) => patchDraft((p) => ({ ...p, navbar: { ...p.navbar, brandName: v } }))}
                  />
                  <Field
                    label="Brand Tag"
                    value={draft.navbar.brandTag}
                    onChange={(v) => patchDraft((p) => ({ ...p, navbar: { ...p.navbar, brandTag: v } }))}
                  />
                </div>
                <Field
                  label="Brand Subtitle"
                  value={draft.navbar.brandSubtitle}
                  onChange={(v) => patchDraft((p) => ({ ...p, navbar: { ...p.navbar, brandSubtitle: v } }))}
                />
                <Field
                  label="Header Right CTA Label"
                  value={draft.navbar.ctaLabel}
                  onChange={(v) => patchDraft((p) => ({ ...p, navbar: { ...p.navbar, ctaLabel: v } }))}
                />
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {(Object.keys(draft.navbar.links) as Array<keyof typeof draft.navbar.links>).map((k) => (
                    <Field
                      key={k}
                      label={`Nav: ${k}`}
                      value={draft.navbar.links[k]}
                      onChange={(v) =>
                        patchDraft((p) => ({
                          ...p,
                          navbar: { ...p.navbar, links: { ...p.navbar.links, [k]: v } },
                        }))
                      }
                    />
                  ))}
                </div>
              </EditorCard>
            )}

            {/* TAB 2: NEWS TICKER */}
            {activeTab === 'ticker' && (
              <EditorCard title="Live News Ticker Bulletins" subtitle="Add, edit, or remove rotating news items shown under the navbar.">
                <div className="space-y-3">
                  {draft.newsTicker.items.map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-[#0b1120] border border-slate-800 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-sky-400">Bulletin #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            patchDraft((p) => ({
                              ...p,
                              newsTicker: { items: p.newsTicker.items.filter((_, i) => i !== idx) },
                            }))
                          }
                          className="text-xs text-red-400 hover:text-red-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                      <Field
                        label="Headline Text"
                        value={item.title}
                        onChange={(v) =>
                          patchDraft((p) => ({
                            ...p,
                            newsTicker: {
                              items: p.newsTicker.items.map((n, i) => (i === idx ? { ...n, title: v } : n)),
                            },
                          }))
                        }
                      />
                      <Field
                        label="Optional External Link (URL)"
                        value={item.link || ''}
                        onChange={(v) =>
                          patchDraft((p) => ({
                            ...p,
                            newsTicker: {
                              items: p.newsTicker.items.map((n, i) =>
                                i === idx ? { ...n, link: v.trim() ? v : undefined } : n
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      patchDraft((p) => ({
                        ...p,
                        newsTicker: {
                          items: [...p.newsTicker.items, { title: 'New WSMS Operational Update' }],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#007bdb] hover:bg-[#0066b8] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Bulletin
                  </button>
                </div>
              </EditorCard>
            )}

            {/* TAB 3: HERO & AUTH CARD */}
            {activeTab === 'hero' && (
              <EditorCard title="Hero Section & Auth Card" subtitle="Edit main headlines, summary copy, CTAs, metric counters, and login card text.">
                <Field
                  label="Live Status Tag"
                  value={draft.hero.statusPill}
                  onChange={(v) => patchDraft((p) => ({ ...p, hero: { ...p.hero, statusPill: v } }))}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Main Headline (Line 1)"
                    value={draft.hero.headlineTop}
                    onChange={(v) => patchDraft((p) => ({ ...p, hero: { ...p.hero, headlineTop: v } }))}
                  />
                  <Field
                    label="Main Headline (Line 2)"
                    value={draft.hero.headlineHighlight}
                    onChange={(v) => patchDraft((p) => ({ ...p, hero: { ...p.hero, headlineHighlight: v } }))}
                  />
                </div>
                <Field
                  label="Subheadline"
                  value={draft.hero.subheadline}
                  onChange={(v) => patchDraft((p) => ({ ...p, hero: { ...p.hero, subheadline: v } }))}
                />
                <TextAreaField
                  label="Hero Description"
                  value={draft.hero.description}
                  rows={4}
                  onChange={(v) => patchDraft((p) => ({ ...p, hero: { ...p.hero, description: v } }))}
                />
                <Field
                  label="Green Highlight Tagline"
                  value={draft.hero.highlightTagline}
                  onChange={(v) => patchDraft((p) => ({ ...p, hero: { ...p.hero, highlightTagline: v } }))}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {draft.hero.bullets.map((b, idx) => (
                    <Field
                      key={idx}
                      label={`Checkmark #${idx + 1}`}
                      value={b}
                      onChange={(v) =>
                        patchDraft((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            bullets: p.hero.bullets.map((old, i) => (i === idx ? v : old)),
                          },
                        }))
                      }
                    />
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Primary Button Label"
                    value={draft.hero.primaryCtaLabel}
                    onChange={(v) => patchDraft((p) => ({ ...p, hero: { ...p.hero, primaryCtaLabel: v } }))}
                  />
                  <Field
                    label="Secondary Button Label"
                    value={draft.hero.secondaryCtaLabel}
                    onChange={(v) => patchDraft((p) => ({ ...p, hero: { ...p.hero, secondaryCtaLabel: v } }))}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {draft.hero.metrics.map((m, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#0b1120] border border-slate-800 space-y-2">
                      <Field
                        label={`Metric #${idx + 1} Value`}
                        value={m.value}
                        onChange={(v) =>
                          patchDraft((p) => ({
                            ...p,
                            hero: {
                              ...p.hero,
                              metrics: p.hero.metrics.map((item, i) => (i === idx ? { ...item, value: v } : item)),
                            },
                          }))
                        }
                      />
                      <Field
                        label={`Metric #${idx + 1} Label`}
                        value={m.label}
                        onChange={(v) =>
                          patchDraft((p) => ({
                            ...p,
                            hero: {
                              ...p.hero,
                              metrics: p.hero.metrics.map((item, i) => (i === idx ? { ...item, label: v } : item)),
                            },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Auth Card Title"
                    value={draft.hero.authCardTitle}
                    onChange={(v) => patchDraft((p) => ({ ...p, hero: { ...p.hero, authCardTitle: v } }))}
                  />
                  <Field
                    label="Auth Card Subtitle"
                    value={draft.hero.authCardSubtitle}
                    onChange={(v) => patchDraft((p) => ({ ...p, hero: { ...p.hero, authCardSubtitle: v } }))}
                  />
                </div>
                <Field
                  label="Auth Card Footer Security Note"
                  value={draft.hero.authCardFooterNote}
                  onChange={(v) => patchDraft((p) => ({ ...p, hero: { ...p.hero, authCardFooterNote: v } }))}
                />
              </EditorCard>
            )}

            {/* TAB 4: FEATURES */}
            {activeTab === 'features' && (
              <EditorCard title="Features Section" subtitle="Edit section heading and all feature cards.">
                <Field
                  label="Section Badge"
                  value={draft.featuresSection.badge}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, featuresSection: { ...p.featuresSection, badge: v } }))
                  }
                />
                <Field
                  label="Section Heading"
                  value={draft.featuresSection.heading}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, featuresSection: { ...p.featuresSection, heading: v } }))
                  }
                />
                <TextAreaField
                  label="Section Description"
                  value={draft.featuresSection.description}
                  rows={3}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, featuresSection: { ...p.featuresSection, description: v } }))
                  }
                />

                <div className="space-y-4 pt-2">
                  {draft.featuresSection.items.map((feat, idx) => (
                    <div key={feat.id || idx} className="p-4 rounded-xl bg-[#0b1120] border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-sky-400">
                          Feature #{idx + 1}: {feat.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            patchDraft((p) => ({
                              ...p,
                              featuresSection: {
                                ...p.featuresSection,
                                items: p.featuresSection.items.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="text-xs text-red-400 hover:text-red-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Field
                          label="Title"
                          value={feat.title}
                          onChange={(v) =>
                            patchDraft((p) => ({
                              ...p,
                              featuresSection: {
                                ...p.featuresSection,
                                items: p.featuresSection.items.map((f, i) => (i === idx ? { ...f, title: v } : f)),
                              },
                            }))
                          }
                        />
                        <Field
                          label="Badge"
                          value={feat.badge}
                          onChange={(v) =>
                            patchDraft((p) => ({
                              ...p,
                              featuresSection: {
                                ...p.featuresSection,
                                items: p.featuresSection.items.map((f, i) => (i === idx ? { ...f, badge: v } : f)),
                              },
                            }))
                          }
                        />
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                            Icon
                          </label>
                          <select
                            value={feat.iconKey}
                            onChange={(e) =>
                              patchDraft((p) => ({
                                ...p,
                                featuresSection: {
                                  ...p.featuresSection,
                                  items: p.featuresSection.items.map((f, i) =>
                                    i === idx ? { ...f, iconKey: e.target.value as FeatureIconKey } : f
                                  ),
                                },
                              }))
                            }
                            className="w-full px-3 py-2 rounded-lg bg-[#111827] border border-slate-700 text-white text-xs outline-none"
                          >
                            <option value="users">Users</option>
                            <option value="truck">Truck</option>
                            <option value="boxes">Boxes</option>
                            <option value="dollar">Dollar</option>
                            <option value="building">Building</option>
                            <option value="chart">Chart</option>
                          </select>
                        </div>
                      </div>

                      <Field
                        label="Subtitle"
                        value={feat.subtitle}
                        onChange={(v) =>
                          patchDraft((p) => ({
                            ...p,
                            featuresSection: {
                              ...p.featuresSection,
                              items: p.featuresSection.items.map((f, i) => (i === idx ? { ...f, subtitle: v } : f)),
                            },
                          }))
                        }
                      />

                      <TextAreaField
                        label="Description"
                        value={feat.description}
                        rows={2}
                        onChange={(v) =>
                          patchDraft((p) => ({
                            ...p,
                            featuresSection: {
                              ...p.featuresSection,
                              items: p.featuresSection.items.map((f, i) => (i === idx ? { ...f, description: v } : f)),
                            },
                          }))
                        }
                      />

                      <TextAreaField
                        label="Benefits (one per line)"
                        value={feat.benefits.join('\n')}
                        rows={3}
                        onChange={(v) =>
                          patchDraft((p) => ({
                            ...p,
                            featuresSection: {
                              ...p.featuresSection,
                              items: p.featuresSection.items.map((f, i) =>
                                i === idx ? { ...f, benefits: v.split('\n').filter((line) => line.trim() !== '') } : f
                              ),
                            },
                          }))
                        }
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Field
                          label="Preview Title"
                          value={feat.previewTitle}
                          onChange={(v) =>
                            patchDraft((p) => ({
                              ...p,
                              featuresSection: {
                                ...p.featuresSection,
                                items: p.featuresSection.items.map((f, i) =>
                                  i === idx ? { ...f, previewTitle: v } : f
                                ),
                              },
                            }))
                          }
                        />
                        <Field
                          label="Preview Stat Value"
                          value={feat.previewStatValue}
                          onChange={(v) =>
                            patchDraft((p) => ({
                              ...p,
                              featuresSection: {
                                ...p.featuresSection,
                                items: p.featuresSection.items.map((f, i) =>
                                  i === idx ? { ...f, previewStatValue: v } : f
                                ),
                              },
                            }))
                          }
                        />
                        <Field
                          label="Preview Detail"
                          value={feat.previewDetail}
                          onChange={(v) =>
                            patchDraft((p) => ({
                              ...p,
                              featuresSection: {
                                ...p.featuresSection,
                                items: p.featuresSection.items.map((f, i) =>
                                  i === idx ? { ...f, previewDetail: v } : f
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      patchDraft((p) => ({
                        ...p,
                        featuresSection: {
                          ...p.featuresSection,
                          items: [
                            ...p.featuresSection.items,
                            {
                              id: `custom-${Date.now()}`,
                              title: 'New Feature Module',
                              subtitle: 'Operational Enhancement',
                              badge: 'New',
                              description: 'Describe how this module streamlines your water supply operations.',
                              iconKey: 'boxes',
                              benefits: ['Benefit 1', 'Benefit 2'],
                              previewTitle: 'Module Preview',
                              previewStatLabel: 'Status',
                              previewStatValue: 'Active',
                              previewDetail: 'Ready for daily route deployment.',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#007bdb] hover:bg-[#0066b8] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Feature Card
                  </button>
                </div>
              </EditorCard>
            )}

            {/* TAB 5: FIELD HUB CALLOUT */}
            {activeTab === 'fieldhub' && (
              <EditorCard title="Field Hub Callout Section" subtitle="Edit the mobile field dispatch banner between Features and Demo.">
                <Field
                  label="Status Badge"
                  value={draft.fieldHubCallout.badge}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, fieldHubCallout: { ...p.fieldHubCallout, badge: v } }))
                  }
                />
                <Field
                  label="Heading"
                  value={draft.fieldHubCallout.heading}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, fieldHubCallout: { ...p.fieldHubCallout, heading: v } }))
                  }
                />
                <TextAreaField
                  label="Description"
                  value={draft.fieldHubCallout.description}
                  rows={3}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, fieldHubCallout: { ...p.fieldHubCallout, description: v } }))
                  }
                />
                <Field
                  label="CTA Button Label"
                  value={draft.fieldHubCallout.ctaLabel}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, fieldHubCallout: { ...p.fieldHubCallout, ctaLabel: v } }))
                  }
                />
              </EditorCard>
            )}

            {/* TAB 6: ROI & WORKFLOW DEMO */}
            {activeTab === 'demo' && (
              <EditorCard title="ROI Calculator & 3-Step Workflow" subtitle="Customize defaults and workflow explanations.">
                <Field
                  label="Section Badge"
                  value={draft.demoSection.badge}
                  onChange={(v) => patchDraft((p) => ({ ...p, demoSection: { ...p.demoSection, badge: v } }))}
                />
                <Field
                  label="Section Heading"
                  value={draft.demoSection.heading}
                  onChange={(v) => patchDraft((p) => ({ ...p, demoSection: { ...p.demoSection, heading: v } }))}
                />
                <TextAreaField
                  label="Section Description"
                  value={draft.demoSection.description}
                  rows={2}
                  onChange={(v) => patchDraft((p) => ({ ...p, demoSection: { ...p.demoSection, description: v } }))}
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <NumberField
                    label="Default Daily Cans"
                    value={draft.demoSection.defaultDailyDemand}
                    onChange={(n) =>
                      patchDraft((p) => ({ ...p, demoSection: { ...p.demoSection, defaultDailyDemand: n } }))
                    }
                  />
                  <NumberField
                    label="Default Price (PKR)"
                    value={draft.demoSection.defaultPricePKR}
                    onChange={(n) =>
                      patchDraft((p) => ({ ...p, demoSection: { ...p.demoSection, defaultPricePKR: n } }))
                    }
                  />
                  <NumberField
                    label="Return Rate (%)"
                    value={draft.demoSection.defaultReturnRate}
                    onChange={(n) =>
                      patchDraft((p) => ({ ...p, demoSection: { ...p.demoSection, defaultReturnRate: n } }))
                    }
                  />
                  <NumberField
                    label="Bottle Cost (PKR)"
                    value={draft.demoSection.bottleReplacementCostPKR}
                    onChange={(n) =>
                      patchDraft((p) => ({ ...p, demoSection: { ...p.demoSection, bottleReplacementCostPKR: n } }))
                    }
                  />
                </div>
                <div className="space-y-3 pt-2">
                  {draft.demoSection.steps.map((step, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-[#0b1120] border border-slate-800 space-y-2">
                      <Field
                        label={`Step ${step.stepNumber} Title`}
                        value={step.title}
                        onChange={(v) =>
                          patchDraft((p) => ({
                            ...p,
                            demoSection: {
                              ...p.demoSection,
                              steps: p.demoSection.steps.map((s, i) => (i === idx ? { ...s, title: v } : s)),
                            },
                          }))
                        }
                      />
                      <TextAreaField
                        label={`Step ${step.stepNumber} Description`}
                        value={step.description}
                        rows={2}
                        onChange={(v) =>
                          patchDraft((p) => ({
                            ...p,
                            demoSection: {
                              ...p.demoSection,
                              steps: p.demoSection.steps.map((s, i) => (i === idx ? { ...s, description: v } : s)),
                            },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </EditorCard>
            )}

            {/* TAB 7: ABOUT */}
            {activeTab === 'about' && (
              <EditorCard title="About WSMS, Mission & Vision" subtitle="Update company overview, mission, vision, and 4 core principles.">
                <Field
                  label="Badge"
                  value={draft.aboutSection.badge}
                  onChange={(v) => patchDraft((p) => ({ ...p, aboutSection: { ...p.aboutSection, badge: v } }))}
                />
                <Field
                  label="Heading"
                  value={draft.aboutSection.heading}
                  onChange={(v) => patchDraft((p) => ({ ...p, aboutSection: { ...p.aboutSection, heading: v } }))}
                />
                <TextAreaField
                  label="About Overview Paragraph"
                  value={draft.aboutSection.description}
                  rows={4}
                  onChange={(v) => patchDraft((p) => ({ ...p, aboutSection: { ...p.aboutSection, description: v } }))}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-xl bg-[#0b1120] border border-slate-800 space-y-2">
                    <Field
                      label="Mission Title"
                      value={draft.aboutSection.missionTitle}
                      onChange={(v) =>
                        patchDraft((p) => ({ ...p, aboutSection: { ...p.aboutSection, missionTitle: v } }))
                      }
                    />
                    <TextAreaField
                      label="Mission Text"
                      value={draft.aboutSection.missionText}
                      rows={4}
                      onChange={(v) =>
                        patchDraft((p) => ({ ...p, aboutSection: { ...p.aboutSection, missionText: v } }))
                      }
                    />
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#0b1120] border border-slate-800 space-y-2">
                    <Field
                      label="Vision Title"
                      value={draft.aboutSection.visionTitle}
                      onChange={(v) =>
                        patchDraft((p) => ({ ...p, aboutSection: { ...p.aboutSection, visionTitle: v } }))
                      }
                    />
                    <TextAreaField
                      label="Vision Text"
                      value={draft.aboutSection.visionText}
                      rows={4}
                      onChange={(v) =>
                        patchDraft((p) => ({ ...p, aboutSection: { ...p.aboutSection, visionText: v } }))
                      }
                    />
                  </div>
                </div>
                <Field
                  label="Principles Section Heading"
                  value={draft.aboutSection.valuesHeading}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, aboutSection: { ...p.aboutSection, valuesHeading: v } }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {draft.aboutSection.values.map((val, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-[#0b1120] border border-slate-800 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <Field
                          label="Tag"
                          value={val.tag}
                          onChange={(v) =>
                            patchDraft((p) => ({
                              ...p,
                              aboutSection: {
                                ...p.aboutSection,
                                values: p.aboutSection.values.map((item, i) => (i === idx ? { ...item, tag: v } : item)),
                              },
                            }))
                          }
                        />
                        <Field
                          label="Title"
                          value={val.title}
                          onChange={(v) =>
                            patchDraft((p) => ({
                              ...p,
                              aboutSection: {
                                ...p.aboutSection,
                                values: p.aboutSection.values.map((item, i) =>
                                  i === idx ? { ...item, title: v } : item
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                      <TextAreaField
                        label="Description"
                        value={val.description}
                        rows={2}
                        onChange={(v) =>
                          patchDraft((p) => ({
                            ...p,
                            aboutSection: {
                              ...p.aboutSection,
                              values: p.aboutSection.values.map((item, i) =>
                                i === idx ? { ...item, description: v } : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </EditorCard>
            )}

            {/* TAB 8: CONTACT */}
            {activeTab === 'contact' && (
              <EditorCard title="Contact & Helpline Section" subtitle="Edit phone numbers, email, office hours, address, and enquiry form copy.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Badge"
                    value={draft.contactSection.badge}
                    onChange={(v) =>
                      patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, badge: v } }))
                    }
                  />
                  <Field
                    label="Heading"
                    value={draft.contactSection.heading}
                    onChange={(v) =>
                      patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, heading: v } }))
                    }
                  />
                </div>
                <Field
                  label="Subheading"
                  value={draft.contactSection.subheading}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, subheading: v } }))
                  }
                />
                <TextAreaField
                  label="Description"
                  value={draft.contactSection.description}
                  rows={2}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, description: v } }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Phone / WhatsApp Number"
                    value={draft.contactSection.phone}
                    onChange={(v) =>
                      patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, phone: v } }))
                    }
                  />
                  <Field
                    label="Phone Link (tel:...)"
                    value={draft.contactSection.phoneHref}
                    onChange={(v) =>
                      patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, phoneHref: v } }))
                    }
                  />
                </div>
                <Field
                  label="Phone Note"
                  value={draft.contactSection.phoneNote}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, phoneNote: v } }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Official Email"
                    value={draft.contactSection.email}
                    onChange={(v) =>
                      patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, email: v } }))
                    }
                  />
                  <Field
                    label="Email Response Note"
                    value={draft.contactSection.emailNote}
                    onChange={(v) =>
                      patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, emailNote: v } }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Headquarters Address"
                    value={draft.contactSection.address}
                    onChange={(v) =>
                      patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, address: v } }))
                    }
                  />
                  <Field
                    label="Business Hours"
                    value={draft.contactSection.hours}
                    onChange={(v) =>
                      patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, hours: v } }))
                    }
                  />
                </div>
                <TextAreaField
                  label="Trust Banner Text"
                  value={draft.contactSection.trustBanner}
                  rows={2}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, trustBanner: v } }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Form Heading"
                    value={draft.contactSection.formHeading}
                    onChange={(v) =>
                      patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, formHeading: v } }))
                    }
                  />
                  <Field
                    label="Submit Button Label"
                    value={draft.contactSection.submitLabel}
                    onChange={(v) =>
                      patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, submitLabel: v } }))
                    }
                  />
                </div>
                <Field
                  label="Form Subtitle"
                  value={draft.contactSection.formSubtitle}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, formSubtitle: v } }))
                  }
                />
                <Field
                  label="Form Disclaimer Note"
                  value={draft.contactSection.formDisclaimer}
                  onChange={(v) =>
                    patchDraft((p) => ({ ...p, contactSection: { ...p.contactSection, formDisclaimer: v } }))
                  }
                />
              </EditorCard>
            )}

            {/* TAB 9: FOOTER */}
            {activeTab === 'footer' && (
              <EditorCard title="Footer & Legal Bar" subtitle="Edit footer brand summary, node status, copyright, and Super Portal link label.">
                <Field
                  label="Footer Brand Name"
                  value={draft.footer.brandName}
                  onChange={(v) => patchDraft((p) => ({ ...p, footer: { ...p.footer, brandName: v } }))}
                />
                <TextAreaField
                  label="Footer Description"
                  value={draft.footer.description}
                  rows={3}
                  onChange={(v) => patchDraft((p) => ({ ...p, footer: { ...p.footer, description: v } }))}
                />
                <Field
                  label="Contact Summary Line"
                  value={draft.footer.contactSummary}
                  onChange={(v) => patchDraft((p) => ({ ...p, footer: { ...p.footer, contactSummary: v } }))}
                />
                <Field
                  label="Headquarters Line"
                  value={draft.footer.headquartersLine}
                  onChange={(v) => patchDraft((p) => ({ ...p, footer: { ...p.footer, headquartersLine: v } }))}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Field
                    label="Node Status"
                    value={draft.footer.nodeStatusText}
                    onChange={(v) => patchDraft((p) => ({ ...p, footer: { ...p.footer, nodeStatusText: v } }))}
                  />
                  <Field
                    label="Accessibility Badge"
                    value={draft.footer.accessibilityBadge}
                    onChange={(v) => patchDraft((p) => ({ ...p, footer: { ...p.footer, accessibilityBadge: v } }))}
                  />
                  <Field
                    label="Compliance Badge"
                    value={draft.footer.complianceBadge}
                    onChange={(v) => patchDraft((p) => ({ ...p, footer: { ...p.footer, complianceBadge: v } }))}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Copyright Notice"
                    value={draft.footer.copyrightText}
                    onChange={(v) => patchDraft((p) => ({ ...p, footer: { ...p.footer, copyrightText: v } }))}
                  />
                  <Field
                    label="Super Link Label (points to ./super.html)"
                    value={draft.footer.superLinkLabel}
                    onChange={(v) => patchDraft((p) => ({ ...p, footer: { ...p.footer, superLinkLabel: v } }))}
                  />
                </div>
              </EditorCard>
            )}

            {/* TAB 10: THEME & COLORS */}
            {activeTab === 'theme' && (
              <EditorCard title="Brand Theme & Colors" subtitle="Adjust primary WSMS colors applied across the navbar, hero, and page background.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ColorField
                    label="Navbar & Hero Primary Color"
                    value={draft.theme.headerBg}
                    onChange={(v) => patchDraft((p) => ({ ...p, theme: { ...p.theme, headerBg: v } }))}
                  />
                  <ColorField
                    label="Brand Accent Blue"
                    value={draft.theme.brandColor}
                    onChange={(v) => patchDraft((p) => ({ ...p, theme: { ...p.theme, brandColor: v } }))}
                  />
                  <ColorField
                    label="Accent Green"
                    value={draft.theme.accentGreen}
                    onChange={(v) => patchDraft((p) => ({ ...p, theme: { ...p.theme, accentGreen: v } }))}
                  />
                  <ColorField
                    label="Page Background"
                    value={draft.theme.pageBg}
                    onChange={(v) => patchDraft((p) => ({ ...p, theme: { ...p.theme, pageBg: v } }))}
                  />
                </div>
              </EditorCard>
            )}

            {/* TAB 11: SECURITY, EXPORT & RESET */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <EditorCard title="Super Access Credentials" subtitle="Update the email and password used to sign in to /super.html.">
                  <form onSubmit={handleUpdateCredentials} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Super Email" value={newEmail} onChange={setNewEmail} />
                      <Field
                        label="New Password (leave blank to keep current)"
                        value={newPassword}
                        onChange={setNewPassword}
                        type="password"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#007bdb] hover:bg-[#0066b8] text-white text-xs font-bold cursor-pointer"
                    >
                      Update Super Credentials
                    </button>
                  </form>
                </EditorCard>

                <EditorCard title="Export / Import & Factory Reset" subtitle="Backup your final website configuration as JSON, restore a backup, or reset to defaults.">
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Download JSON Config
                    </button>

                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-950/70 hover:bg-red-900 text-red-200 text-xs font-semibold border border-red-800 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset All Sections to Default
                    </button>
                  </div>

                  <div className="pt-3 border-t border-slate-800 space-y-2.5">
                    <TextAreaField
                      label="Import Configuration JSON"
                      value={importJsonText}
                      rows={4}
                      onChange={setImportJsonText}
                      placeholder="Paste previously exported wsms-site-content.json here..."
                    />
                    <button
                      type="button"
                      onClick={handleImportJson}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" /> Import &amp; Publish JSON
                    </button>
                  </div>
                </EditorCard>
              </div>
            )}
          </div>
        </main>

        {/* Optional Live Split Preview Pane */}
        {showLivePreview && (
          <aside className="lg:w-[48%] border-t lg:border-t-0 lg:border-l border-slate-800 bg-[#f7f9fb] text-[#222222] overflow-y-auto max-h-[calc(100vh-61px)] relative">
            <div className="sticky top-0 z-30 bg-slate-900 text-slate-200 px-4 py-2 text-xs font-semibold flex items-center justify-between border-b border-slate-700">
              <span>Live Preview (Updates as you edit)</span>
              <button
                type="button"
                onClick={handleSavePublish}
                className="px-2.5 py-1 rounded bg-emerald-500 text-slate-950 font-bold text-[11px] cursor-pointer"
              >
                Publish Now
              </button>
            </div>
            <div className="transform-gpu">
              <Navbar
                activeView="landing"
                setActiveView={() => {}}
                onOpenAuth={() => {}}
                onToggleA11y={() => {}}
              />
              {draft.sectionVisibility.newsTicker && (
                <div className="pt-20 max-w-7xl mx-auto px-4">
                  <NewsTicker className="mt-2" />
                </div>
              )}
              {draft.sectionVisibility.hero && (
                <HeroSection
                  onSuccessLogin={() => {}}
                  onExploreFeatures={() => {}}
                  onOpenFieldHub={() => {}}
                />
              )}
              {draft.sectionVisibility.features && <FeaturesSection />}
              {draft.sectionVisibility.fieldHubCallout && (
                <section className="py-12 bg-white border-y border-[#eef2f7] px-4">
                  <div className="max-w-5xl mx-auto bg-[#f7f9fb] border-2 border-[#0077cc]/20 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold text-emerald-800">{draft.fieldHubCallout.badge}</span>
                      <h3 className="text-xl font-bold text-[#222222]">{draft.fieldHubCallout.heading}</h3>
                      <p className="text-sm text-[#666666]">{draft.fieldHubCallout.description}</p>
                    </div>
                    <span className="px-5 py-3 rounded-xl font-bold text-slate-900 bg-gradient-to-r from-[#70e0a1] to-[#33c47a] text-sm">
                      {draft.fieldHubCallout.ctaLabel}
                    </span>
                  </div>
                </section>
              )}
              {draft.sectionVisibility.demo && <LiveWorkflowDemo />}
              {draft.sectionVisibility.about && <AboutSection />}
              {draft.sectionVisibility.contact && <ContactSection />}
              {draft.sectionVisibility.footer && <Footer />}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

// Reusable Editor UI Primitives
const EditorCard: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <section className="bg-[#111827] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-lg">
    <div className="border-b border-slate-800 pb-3">
      <h2 className="text-base sm:text-lg font-extrabold text-white">{title}</h2>
      <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
    </div>
    {children}
  </section>
);

const Field: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
}> = ({ label, value, onChange, type = 'text' }) => (
  <div>
    <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
      {label}
    </label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-slate-100 text-xs sm:text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 outline-none"
    />
  </div>
);

const NumberField: React.FC<{
  label: string;
  value: number;
  onChange: (val: number) => void;
}> = ({ label, value, onChange }) => (
  <div>
    <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
      {label}
    </label>
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(Number(e.target.value) || 0)}
      className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-slate-100 text-xs sm:text-sm focus:border-sky-500 outline-none"
    />
  </div>
);

const TextAreaField: React.FC<{
  label: string;
  value: string;
  rows?: number;
  placeholder?: string;
  onChange: (val: string) => void;
}> = ({ label, value, rows = 3, placeholder, onChange }) => (
  <div>
    <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
      {label}
    </label>
    <textarea
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-slate-100 text-xs sm:text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 outline-none resize-y"
    />
  </div>
);

const ColorField: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
}> = ({ label, value, onChange }) => (
  <div className="p-3 rounded-xl bg-[#0b1120] border border-slate-800 space-y-2">
    <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
      {label}
    </label>
    <div className="flex items-center gap-2.5">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-10 h-9 rounded border border-slate-700 bg-transparent cursor-pointer"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 px-3 py-2 rounded-lg bg-[#111827] border border-slate-700 text-slate-100 text-xs font-mono outline-none"
      />
    </div>
  </div>
);
