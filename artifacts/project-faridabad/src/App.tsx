import { type ReactNode, useEffect, useRef } from 'react';
import { ClerkProvider, SignIn, SignUp, useAuth, useClerk, useUser } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { setAuthTokenGetter, setBaseUrl } from '@workspace/api-client-react';
import { Redirect, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { About, AdminAccount, AdminAudit, AdminCollection, AdminFamilies, AdminMaster, AdminOverview, AdminReports, AdminUsers, Catalog, Contact, Directory, FamilyDetail, Home, Register } from '@/pages/pages';

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
const clerkPubKey = publishableKeyFromHost(window.location.hostname, import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL || (
  import.meta.env.PROD ? `${window.location.origin}/api/__clerk` : undefined
);
const superadminEmail = (import.meta.env.VITE_SUPERADMIN_EMAIL || '').toLowerCase();
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim();
setBaseUrl(apiBaseUrl || null);

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: 'clerk',
  options: {
    logoPlacement: 'inside' as const,
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: 'hsl(184 46% 23%)',
    colorForeground: 'hsl(184 35% 16%)',
    colorMutedForeground: 'hsl(184 14% 42%)',
    colorDanger: 'hsl(0 65% 46%)',
    colorBackground: 'hsl(42 45% 99%)',
    colorInput: 'hsl(42 38% 96%)',
    colorInputForeground: 'hsl(184 35% 16%)',
    colorNeutral: 'hsl(39 21% 84%)',
    fontFamily: 'Manrope, sans-serif',
    borderRadius: '0.75rem',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    cardBox: 'bg-[#fffdf9] rounded-2xl w-[440px] max-w-full overflow-hidden',
    card: '!shadow-none !border-0 !bg-transparent !rounded-none',
    footer: '!shadow-none !border-0 !bg-transparent !rounded-none',
    headerTitle: 'text-[#1d3d3e] font-extrabold',
    headerSubtitle: 'text-[#536d6d]',
    socialButtonsBlockButtonText: 'text-[#1d3d3e] font-bold',
    formFieldLabel: 'text-[#1d3d3e] font-bold',
    footerActionLink: 'text-[#c9573f] font-bold',
    footerActionText: 'text-[#536d6d]',
    dividerText: 'text-[#536d6d]',
    identityPreviewEditButton: 'text-[#c9573f]',
    formFieldSuccessText: 'text-[#2f7048]',
    alertText: 'text-[#8d3427]',
    logoBox: 'mb-4',
    logoImage: 'max-h-12',
    socialButtonsBlockButton: 'border-[#d9d5ca] bg-[#fffdf9]',
    formButtonPrimary: 'bg-[#1d3d3e] hover:bg-[#27585a]',
    formFieldInput: 'border-[#d9d5ca] bg-[#f8f5ee] text-[#1d3d3e]',
    footerAction: 'border-[#d9d5ca]',
    dividerLine: 'bg-[#d9d5ca]',
    alert: 'border-[#d9aaa1] bg-[#fff4f1]',
    otpCodeFieldInput: 'border-[#d9d5ca] bg-[#f8f5ee] text-[#1d3d3e]',
    formFieldRow: 'gap-2',
    main: 'bg-transparent',
  },
};

function stripBase(path: string) {
  return basePath && path.startsWith(basePath) ? path.slice(basePath.length) || '/' : path;
}

function SignInPage() {
  return <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4"><SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} initialValues={{ emailAddress: superadminEmail }} /></div>;
}

function SignUpPage() {
  return <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4"><SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} /></div>;
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const { getToken } = useAuth();
  const client = useQueryClient();
  const previousUserId = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    setAuthTokenGetter(async () => await getToken());
    return () => setAuthTokenGetter(null);
  }, [getToken]);
  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (previousUserId.current !== undefined && previousUserId.current !== userId) client.clear();
      previousUserId.current = userId;
    });
    return unsubscribe;
  }, [addListener, client]);
  return null;
}

function AdminGuard({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const { signOut } = useClerk();
  if (!isLoaded) return <div className="grid min-h-[100dvh] place-items-center bg-background text-sm text-muted-foreground">Loading secure workspace…</div>;
  if (!isSignedIn) return <Redirect to="/sign-in" />;
  const email = user?.primaryEmailAddress?.emailAddress?.toLowerCase();
  if (!superadminEmail || email !== superadminEmail) return <div className="grid min-h-[100dvh] place-items-center bg-background px-5 text-center"><div><h1 className="display text-4xl text-[hsl(var(--primary))]">Access restricted</h1><p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">This account is not authorised for the Project Faridabad administration workspace.</p><button onClick={() => signOut({ redirectUrl: '/' })} className="mt-6 rounded-full bg-[hsl(var(--primary))] px-5 py-3 text-sm font-bold text-white">Sign out</button></div></div>;
  return <>{children}</>;
}

function Protected({ children }: { children: ReactNode }) {
  return <AdminGuard>{children}</AdminGuard>;
}

function Router() {
  const [, setLocation] = useLocation();
  return <ErrorBoundary resetKey={window.location.pathname}><Switch>
    <Route path="/" component={Home} />
    <Route path="/register" component={Register} />
    <Route path="/directory" component={Directory} />
    <Route path="/gotra">{() => <Catalog kind="gotra" />}</Route>
    <Route path="/tehsil">{() => <Catalog kind="tehsil" />}</Route>
    <Route path="/about" component={About} />
    <Route path="/contact" component={Contact} />
    <Route path="/admin/login">{() => <Redirect to="/sign-in" />}</Route>
    <Route path="/admin">{() => <Protected><AdminOverview /></Protected>}</Route>
    <Route path="/admin/families/pending">{() => <Protected><AdminFamilies filter="Pending review" /></Protected>}</Route>
    <Route path="/admin/families/approved">{() => <Protected><AdminFamilies filter="Approved" /></Protected>}</Route>
    <Route path="/admin/families/rejected">{() => <Protected><AdminFamilies filter="Rejected" /></Protected>}</Route>
    <Route path="/admin/families/archived">{() => <Protected><AdminFamilies filter="Archived" /></Protected>}</Route>
    <Route path="/admin/families/:id">{() => <Protected><FamilyDetail /></Protected>}</Route>
    <Route path="/admin/families">{() => <Protected><AdminFamilies /></Protected>}</Route>
    <Route path="/admin/population">{() => <Protected><AdminCollection kind="population" /></Protected>}</Route>
    <Route path="/admin/employment">{() => <Protected><AdminCollection kind="employment" /></Protected>}</Route>
    <Route path="/admin/dynamic-fields">{() => <Protected><AdminMaster kind="dynamic" /></Protected>}</Route>
    <Route path="/admin/gotra">{() => <Protected><AdminMaster kind="gotra" /></Protected>}</Route>
    <Route path="/admin/tehsil">{() => <Protected><AdminMaster kind="tehsil" /></Protected>}</Route>
    <Route path="/admin/reports">{() => <Protected><AdminReports /></Protected>}</Route>
    <Route path="/admin/users">{() => <Protected><AdminUsers /></Protected>}</Route>
    <Route path="/admin/audit-logs">{() => <Protected><AdminAudit /></Protected>}</Route>
    <Route path="/admin/account">{() => <Protected><AdminAccount /></Protected>}</Route>
    <Route path="/sign-in/*?" component={SignInPage} />
    <Route path="/sign-up/*?" component={SignUpPage} />
    <Route component={NotFound} />
  </Switch></ErrorBoundary>;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();
  return <ClerkProvider publishableKey={clerkPubKey} proxyUrl={clerkProxyUrl} appearance={clerkAppearance} signInUrl={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} localization={{ signIn: { start: { title: 'Welcome back', subtitle: 'Sign in to access the workspace' } }, signUp: { start: { title: 'Create your account', subtitle: 'Get started with Project Faridabad' } } }} routerPush={to => setLocation(stripBase(to))} routerReplace={to => setLocation(stripBase(to), { replace: true })}><QueryClientProvider client={queryClient}><ClerkQueryClientCacheInvalidator /><Router /></QueryClientProvider></ClerkProvider>;
}

export default function App() {
  return <WouterRouter base={basePath}><TooltipProvider><ClerkProviderWithRoutes /><Toaster /></TooltipProvider></WouterRouter>;
}