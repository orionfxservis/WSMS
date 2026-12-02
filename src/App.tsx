import React, { useState, useEffect, Suspense } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FeaturesSection } from './components/FeaturesSection';
import { LiveWorkflowDemo } from './components/LiveWorkflowDemo';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { NewsTicker } from './components/NewsTicker';
import { SuperPortal } from './components/SuperPortal';
import { SiteContentProvider, useSiteContent } from './context/SiteContentContext';
import { initialInventory, initialDeliveries, initialStations } from './data/mockData';
import { CanInventory, DeliveryRecord, StationData, UserRole, AppViewMode } from './types';
import { Smartphone, CheckCircle2, ArrowRight, Shield } from 'lucide-react';
import { hasActiveSuperAdminSession, clearSuperAdminSession, loadSuperAuth } from './utils/superAuth';
import { isDemoModeActive, clearAllDemoBrowserData } from './utils/demoSession';

// Direct imports for instant zero-latency view switching and unified offline bundling
import { DashboardView } from './components/DashboardView';
import { LabourSupplierHub } from './components/LabourSupplierHub';
import { AccessibilityTester } from './components/AccessibilityTester';

const ViewSkeleton: React.FC<{ title: string }> = ({ title }) => (
  <div className="max-w-7xl mx-auto px-4 py-20 flex flex-col items-center justify-center min-h-[40vh] text-center space-y-3">
    <div className="w-9 h-9 border-3 border-[#007bdb]/20 border-t-[#007bdb] rounded-full animate-spin" />
    <p className="text-xs font-semibold text-[#007bdb]">Loading {title}...</p>
  </div>
);

function isSuperPortalRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return (
    path.endsWith('/super.html') ||
    path.endsWith('/super.html/') ||
    path.endsWith('/super') ||
    path.endsWith('/super/') ||
    hash === '#super'
  );
}

function AppShell() {
  const { content } = useSiteContent();
  const [isSuperRoute] = useState<boolean>(() => isSuperPortalRoute());
  const [activeView, setActiveView] = useState<AppViewMode>('landing');

  // Ensure 'dashboard' view always navigates directly to the standalone dashboard.html
  useEffect(() => {
    if (activeView === 'dashboard') {
      window.location.href = './pages/dashboard.html';
    }
  }, [activeView]);

  const [inventory, setInventory] = useState<CanInventory>(initialInventory);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>(initialDeliveries);
  const [stations] = useState<StationData[]>(initialStations);
  const [isA11yOpen, setIsA11yOpen] = useState(false);
  const [authenticatedUser, setAuthenticatedUser] = useState<{
    role: UserRole;
    email: string;
    isDemo?: boolean;
  } | null>(() => {
    if (hasActiveSuperAdminSession()) {
      const cfg = loadSuperAuth();
      return { role: 'super_admin', email: cfg.email };
    }
    if (isDemoModeActive()) {
      return { role: 'supplier', email: 'demo@wsms.pk', isDemo: true };
    }
    return null;
  });

  if (isSuperRoute) {
    return <SuperPortal />;
  }

  const handleSuccessLogin = (role: UserRole, email: string) => {
    try {
      localStorage.setItem('loggedIn', 'true');
      localStorage.setItem('userRole', role);
      localStorage.setItem('userEmail', email);
      if (!localStorage.getItem('userName') || role === 'super_admin') {
        const namePart = email.includes('@') ? email.split('@')[0] : email;
        localStorage.setItem('userName', role === 'super_admin' ? 'Super Admin' : (namePart.charAt(0).toUpperCase() + namePart.slice(1)));
      }
    } catch (e) {}

    if (role === 'super_admin') {
      window.location.href = './super.html';
      return;
    }

    // After login to this application, load standalone dashboard.html
    window.location.href = './pages/dashboard.html';
  };

  const handleOpenAuth = () => {
    if (activeView !== 'landing') {
      setActiveView('landing');
    }
    setTimeout(() => {
      const authEl = document.getElementById('auth-card');
      if (authEl) {
        authEl.scrollIntoView({ behavior: 'smooth' });
        const input = authEl.querySelector('input');
        if (input) input.focus();
      }
    }, 100);
  };

  const handleExploreFeatures = () => {
    if (activeView !== 'landing') {
      setActiveView('landing');
    }
    setTimeout(() => {
      const featEl = document.getElementById('features');
      if (featEl) featEl.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const { sectionVisibility, fieldHubCallout, theme } = content;

  return (
    <div
      className="min-h-screen text-[#222222] flex flex-col font-sans selection:bg-[#007bdb] selection:text-white"
      style={{ backgroundColor: theme.pageBg || '#f7f9fb' }}
    >
      {/* Main page nav bar should only be on the main login page, not on other pages */}
      {activeView === 'landing' && (
        <Navbar
          activeView={activeView}
          setActiveView={setActiveView}
          onOpenAuth={handleOpenAuth}
          onToggleA11y={() => setIsA11yOpen(true)}
        />
      )}

      {/* Logged In Status Bar under Navbar */}
      {activeView === 'landing' && authenticatedUser && (
        <aside
          role="status"
          aria-label="User session state"
          className="fixed top-[64px] sm:top-[70px] left-0 right-0 z-40 text-slate-900 text-xs py-2 px-4 flex items-center justify-between shadow-sm border-b border-emerald-300"
          style={{ background: 'var(--g-green)' }}
        >
          <div className="max-w-7xl mx-auto w-full flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {authenticatedUser.role === 'super_admin' ? (
                <Shield className="w-4 h-4 shrink-0 text-slate-900" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-slate-900" />
              )}
              <span>
                {authenticatedUser.isDemo ? (
                  <>
                    Active Session: <strong className="text-slate-950 font-bold">Demo Visitor</strong> (Temporary Chrome Data — cleared on Sign Out)
                  </>
                ) : (
                  <>
                    Active Session: <strong className="capitalize text-slate-950 font-bold">{authenticatedUser.role.replace('_', ' ')}</strong> (
                    {authenticatedUser.email})
                  </>
                )}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {authenticatedUser.role === 'super_admin' && (
                <a
                  href="./super.html"
                  className="text-[11px] font-bold bg-[#007bdb] text-white hover:bg-[#0063b1] px-3 py-1 rounded-full shadow-xs cursor-pointer transition-colors no-underline inline-block"
                >
                  Open Super Studio
                </a>
              )}
              <a
                href="./pages/dashboard.html"
                className="text-[11px] font-bold bg-slate-900 text-white hover:bg-slate-800 px-3 py-1 rounded-full shadow-xs cursor-pointer transition-colors no-underline inline-block"
              >
                Go to Dashboard
              </a>
              {authenticatedUser.role === 'super_admin' && (
                <a
                  href="./admin/dashboard.html"
                  className="text-[11px] font-bold bg-slate-800 text-amber-300 hover:bg-slate-900 px-3 py-1 rounded-full shadow-xs cursor-pointer transition-colors no-underline inline-block"
                >
                  Admin Console
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  if (authenticatedUser.isDemo || isDemoModeActive()) {
                    clearAllDemoBrowserData();
                  } else {
                    clearSuperAdminSession();
                  }
                  setAuthenticatedUser(null);
                }}
                className="text-[11px] font-bold bg-white text-emerald-800 hover:bg-emerald-50 px-3 py-1 rounded-full shadow-xs cursor-pointer transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 focus:outline-none" tabIndex={-1}>
        {/* VIEW 1: LANDING OVERVIEW PAGE */}
        {activeView === 'landing' && (
          <>
            {/* Live Karachi News Bulletin Bar on Landing Page */}
            {sectionVisibility.newsTicker && (
              <div className="pt-20 sm:pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <NewsTicker className="mt-2" />
              </div>
            )}

            {/* Hero Section with Integrated Modern AuthCard */}
            {sectionVisibility.hero && (
              <HeroSection
                onSuccessLogin={handleSuccessLogin}
                onExploreFeatures={handleExploreFeatures}
                onOpenFieldHub={() => {
                  setActiveView('field-hub');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* Core Features Section (6 Cards with Micro-Interactions) */}
            {sectionVisibility.features && <FeaturesSection />}

            {/* Streamlined Field Hub Callout matching dashboard theme */}
            {sectionVisibility.fieldHubCallout && (
              <section
                className="py-12 bg-white border-y border-[#eef2f7]"
                aria-labelledby="hub-callout-heading"
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="bg-[#f7f9fb] border-2 border-[#0077cc]/20 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
                    <div className="space-y-2 text-center md:text-left">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                        <span className="w-2 h-2 rounded-full bg-[#33c47a] animate-pulse" />
                        <span>{fieldHubCallout.badge}</span>
                      </div>
                      <h3 id="hub-callout-heading" className="text-xl sm:text-2xl font-bold text-[#222222]">
                        {fieldHubCallout.heading}
                      </h3>
                      <p className="text-sm text-[#666666] max-w-2xl">
                        {fieldHubCallout.description} ({inventory.waterVolumeLitres.toLocaleString()}L in stock)
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('field-hub');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-slate-900 bg-gradient-to-r from-[#70e0a1] to-[#33c47a] hover:from-[#5cd390] hover:to-[#2cb36e] transition-all shadow-md shadow-emerald-950/10 hover:-translate-y-0.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#33c47a]"
                    >
                      <Smartphone className="w-4 h-4 text-slate-900" />
                      <span>{fieldHubCallout.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 text-slate-900" />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Interactive ROI Calculator & Workflow Demonstration */}
            {sectionVisibility.demo && <LiveWorkflowDemo />}

            {/* About & Trust Section (Orion Fx Story, Values & Compliance) */}
            {sectionVisibility.about && <AboutSection />}

            {/* Contact WSMS Section (Two-column responsive form before footer) */}
            {sectionVisibility.contact && <ContactSection />}
          </>
        )}

        {/* VIEW 2: LIVE WSMS DASHBOARD (Matches dashboard.html faithfully with Karachi News Feed) */}
        {activeView === 'dashboard' && (
          <div>
            <Suspense fallback={<ViewSkeleton title="Operations Dashboard" />}>
              <DashboardView
                inventory={inventory}
                deliveries={deliveries}
                stations={stations}
                onNavigateToSupply={() => {
                  setActiveView('field-hub');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onNavigateToLanding={() => {
                  if (isDemoModeActive()) {
                    clearAllDemoBrowserData();
                  } else {
                    clearSuperAdminSession();
                  }
                  setAuthenticatedUser(null);
                  setActiveView('landing');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </Suspense>
          </div>
        )}

        {/* VIEW 3: FIELD HUB FOR LABOURS & SUPPLIERS */}
        {activeView === 'field-hub' && (
          <div>
            <div className="bg-[#007bdb] text-white py-2.5 px-4 shadow-sm">
              <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
                <span className="text-white font-bold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#70e0a1] animate-ping" />
                  WSMS Field Hub · Real-Time Operations Node
                </span>
                <div className="flex items-center gap-3">
                  <a
                    href="./pages/dashboard.html"
                    className="text-white hover:text-blue-100 font-semibold underline cursor-pointer"
                  >
                    Go to Dashboard
                  </a>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('landing');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-white hover:text-blue-100 font-semibold underline cursor-pointer"
                  >
                    Return to Website
                  </button>
                </div>
              </div>
            </div>

            {/* News Ticker also visible inside Field Hub for field operators */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
              <NewsTicker />
            </div>

            <Suspense fallback={<ViewSkeleton title="Field Hub" />}>
              <LabourSupplierHub
                inventory={inventory}
                setInventory={setInventory}
                deliveries={deliveries}
                setDeliveries={setDeliveries}
                stations={stations}
              />
            </Suspense>
          </div>
        )}
      </main>

      {/* Footer displayed on main page only, not in Operations Dashboard or other views */}
      {activeView === 'landing' && sectionVisibility.footer && <Footer />}

      {/* WCAG 2.1 Compliance & Accessibility Inspector Modal */}
      {isA11yOpen && (
        <Suspense fallback={null}>
          <AccessibilityTester isOpen={isA11yOpen} onClose={() => setIsA11yOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SiteContentProvider>
      <AppShell />
    </SiteContentProvider>
  );
}
