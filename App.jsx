import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Boxes, BrainCircuit, BriefcaseBusiness,
  Award, BookOpen, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardCheck,
  Clock3, Download, Factory, FileText, Filter, LayoutDashboard, Leaf, LogOut, Menu, MoreHorizontal,
  Package, Plus, Search, Settings, ShieldCheck, ShoppingBag, Sparkles, Truck, Users, Wallet,
  X, XCircle, Bell, ChevronUp, UserRound, CircleDollarSign, TrendingUp, PackageCheck
} from 'lucide-react';
import { demoData, demoInsights } from './demoData.js';
import RecognitionPage from './RecognitionPage.jsx';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from 'recharts';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const navigation = [
  { section: 'WORKSPACE', items: [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Orders', icon: ShoppingBag, resource: 'orders' },
    { name: 'Customers', icon: Users, resource: 'customers' },
    { name: 'Raw materials', icon: Leaf, resource: 'materials' },
    { name: 'Inventory', icon: Boxes, resource: 'inventory' },
    { name: 'Suppliers', icon: Truck, resource: 'suppliers' },
  ]},
  { section: 'OPERATIONS', items: [
    { name: 'Production planning', icon: Factory, resource: 'production' },
    { name: 'Workflow tracking', icon: Activity, resource: 'workflow' },
    { name: 'Quality monitoring', icon: ShieldCheck, resource: 'quality' },
  ]},
  { section: 'PEOPLE & FINANCE', items: [
    { name: 'Artisans', icon: UserRound, resource: 'artisans' },
    { name: 'Attendance', icon: CalendarDays, resource: 'attendance' },
    { name: 'Payments & payroll', icon: Wallet, resource: 'payments' },
    { name: 'Artisan Recognition', icon: Award, resource: 'recognition' },
  ]},
  { section: 'INSIGHTS', items: [
    { name: 'AI insights & reports', icon: BrainCircuit, resource: 'insights' },
    { name: 'Knowledge Vault', icon: BookOpen, resource: 'knowledge' },
    { name: 'Settings', icon: Settings, resource: 'settings' },
  ]},
];

const resourceMeta = {
  orders: { title: 'Orders', subtitle: 'Keep every customer commitment on track.', singular: 'order', icon: ShoppingBag, fields: [['orderNumber','Order number'],['customer','Customer'],['product','Product'],['quantity','Quantity'],['amount','Total (₹)'],['orderDate','Order date'],['dueDate','Delivery date'],['status','Status']], statuses: ['New','In production','Quality check','Ready','Delivered'] },
  customers: { title: 'Customers', subtitle: 'Build lasting relationships with every customer.', singular: 'customer', icon: Users, fields: [['name','Customer name'],['phone','Phone number'],['location','Location'],['email','Email address'],['orders','Orders'],['status','Status']], statuses: ['Active','New','Inactive'] },
  materials: { title: 'Raw materials', subtitle: 'Know what you have before the next order arrives.', singular: 'material', icon: Leaf, fields: [['name','Material name'],['category','Category'],['stock','Available stock'],['required','Required quantity'],['unit','Unit'],['unitPrice','Price per unit (₹)'],['minimum','Minimum level'],['supplier','Supplier']], statuses: ['In stock','Low stock','Out of stock'] },
  inventory: { title: 'Inventory', subtitle: 'A clear view of finished goods, ready to move.', singular: 'item', icon: Boxes, fields: [['name','Product name'],['sku','SKU'],['stock','Quantity'],['reserved','Reserved'],['unit','Unit'],['location','Storage location'],['status','Status']], statuses: ['In stock','Low stock','Reserved'] },
  suppliers: { title: 'Suppliers', subtitle: 'Manage the partners who keep your work moving.', singular: 'supplier', icon: Truck, fields: [['name','Supplier name'],['contact','Contact person'],['phone','Phone number'],['materials','Materials supplied'],['location','Location'],['status','Status']], statuses: ['Active','On hold'] },
  production: { title: 'Production planning', subtitle: 'Plan work confidently and deliver on time.', singular: 'production plan', icon: Factory, fields: [['product','Product'],['orderNumber','Order'],['quantity','Target quantity'],['completed','Completed quantity'],['artisan','Lead artisan'],['startDate','Start date'],['dueDate','Due date'],['stage','Stage']], statuses: ['Scheduled','In progress','Completed','On hold','Quality check','Ready'] },
  workflow: { title: 'Workflow tracking', subtitle: 'Balance jobs across your team and track progress.', singular: 'workflow task', icon: Activity, fields: [['task','Task'],['product','Product'],['orderNumber','Order'],['artisan','Assigned artisan'],['assignedQuantity','Assigned'],['completedQuantity','Completed'],['progress','Progress %'],['stage','Stage'],['dueDate','Due date']], statuses: ['Not started','In progress','Completed','Needs help'] },
  quality: { title: 'Quality monitoring', subtitle: 'Protect the craft and quality your customers trust.', singular: 'inspection', icon: ShieldCheck, fields: [['product','Product'],['orderNumber','Order'],['artisan','Artisan'],['inspector','Inspector'],['date','Inspection date'],['result','Result'],['notes','Notes']], statuses: ['Accepted','Needs rework','Rejected'] },
  artisans: { title: 'Artisans', subtitle: 'Celebrate the people behind every finished piece.', singular: 'artisan', icon: UserRound, fields: [['name','Artisan name'],['craft','Primary craft'],['skills','Skills'],['experienceYears','Experience (years)'],['completedTasks','Completed tasks'],['phone','Phone number'],['location','Village'],['rate','Daily rate (₹)'],['status','Status']], statuses: ['Active','On leave','Inactive'] },
  attendance: { title: 'Attendance', subtitle: 'Keep a simple, fair record of every workday.', singular: 'attendance record', icon: CalendarDays, fields: [['artisan','Artisan'],['date','Date'],['checkIn','Check-in'],['checkOut','Check-out'],['hours','Hours worked'],['status','Status']], statuses: ['Present','Absent','Half day','Leave'] },
  payments: { title: 'Payments & payroll', subtitle: 'Clear payments build trust and steady livelihoods.', singular: 'payment', icon: Wallet, fields: [['artisan','Artisan / payee'],['period','Work period'],['amount','Amount (₹)'],['dueDate','Due date'],['method','Payment method'],['status','Status']], statuses: ['Pending','Paid','Overdue'] },
  insights: { title: 'AI insights & reports', subtitle: 'Turn everyday records into your next smart decision.', singular: 'insight', icon: BrainCircuit, fields: [['title','Insight'],['category','Category'],['description','Recommendation'],['priority','Priority'],['createdAt','Date']], statuses: ['New','Reviewed','Actioned'] },
  knowledge: { title: 'Artisan Knowledge Vault', subtitle: 'Preserve the techniques and practical wisdom behind every craft.', singular: 'knowledge note', icon: BookOpen, fields: [['title','Knowledge title'],['artisan','Artisan'],['category','Product category'],['technique','Technique'],['problem','Problem faced'],['solution','Solution used'],['materials','Materials used'],['timeTaken','Time taken (min)'],['date','Date'],['helpfulVotes','Helpful votes']], statuses: [] },
  recognition: { title: 'Artisan Recognition', subtitle: 'Celebrate craft, quality, teamwork and knowledge sharing.', singular: 'recognition', icon: Award, fields: [], statuses: [] },
  settings: { title: 'Settings', subtitle: 'Make Kottravai work the way your team works.', singular: 'setting', icon: Settings, fields: [['name','Workspace name'],['location','Location'],['currency','Currency'],['language','Language'],['timezone','Time zone']], statuses: [] },
};

function readStoredUser() {
  try { return JSON.parse(localStorage.getItem('kottravai_user') || 'null'); }
  catch { return null; }
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('kottravai_token') || '');
  const [user, setUser] = useState(readStoredUser);
  const [page, setPage] = useState('Dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All status');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [workspaceName, setWorkspaceName] = useState('Your workspace');
  const [authMode, setAuthMode] = useState('landing');

  const notify = useCallback((message, kind = 'success') => {
    setNotice({ message, kind });
    window.setTimeout(() => setNotice(null), 3600);
  }, []);

  const apiFetch = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || 'Something went wrong. Please try again.');
    return body;
  }, [token]);

  const loadRecords = useCallback(async (resource) => {
    if (!token || !resource || ['settings','insights','recognition'].includes(resource)) return;
    setLoading(true);
    try {
      const { records: items } = await apiFetch(`/records/${resource}`);
      setRecords((prev) => ({ ...prev, [resource]: items }));
    } catch (error) {
      notify(error.message, 'error');
    } finally { setLoading(false); }
  }, [apiFetch, notify, token]);

  useEffect(() => {
    const resource = navigation.flatMap((group) => group.items).find((item) => item.name === page)?.resource;
    if (resource && token) loadRecords(resource);
    if (page === 'AI insights & reports' && token) {
      setAiLoading(true);
      apiFetch('/ai/insights').then(setAiData).catch((error) => notify(error.message, 'error')).finally(() => setAiLoading(false));
    }
  }, [page, token, loadRecords, apiFetch, notify]);

  useEffect(() => {
    if (!token) return;
    apiFetch('/records/settings')
      .then(({ records: items }) => setWorkspaceName(items[0]?.name || 'Your workspace'))
      .catch((error) => notify(error.message, 'error'));
  }, [apiFetch, notify, token]);

  const logout = () => {
    localStorage.removeItem('kottravai_token'); localStorage.removeItem('kottravai_user');
    setToken(''); setUser(null); setPage('Dashboard'); notify('You have been signed out.');
  };
  const saveAuth = (data) => {
    localStorage.setItem('kottravai_token', data.token);
    localStorage.setItem('kottravai_user', JSON.stringify(data.user));
    setToken(data.token); setUser(data.user); notify(`Welcome ${data.user.name.split(' ')[0]}!`);
  };

  const currentItem = navigation.flatMap((group) => group.items).find((item) => item.name === page);
  const resource = currentItem?.resource;
  if (!token || !user) return <AuthScreen mode={authMode} setMode={setAuthMode} apiFetch={apiFetch} onAuth={saveAuth} notify={notify} notice={notice} clearNotice={() => setNotice(null)} />;
  const visibleNavigation = user.role === 'Artisan'
    ? navigation.map((group) => ({ ...group, items: group.items.filter((item) => ['Dashboard', 'Orders', 'Production planning', 'Workflow tracking', 'Quality monitoring', 'Attendance', 'Artisan Recognition', 'Knowledge Vault', 'Settings'].includes(item.name)) })).filter((group) => group.items.length)
    : navigation;

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Leaf size={21} strokeWidth={2.2} /></div>
          <div><div className="brand-name">kottravai<span>.</span></div><div className="brand-caption">RURAL MANUFACTURING ERP</div></div>
          <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <button className="workspace-switcher" onClick={() => setPage('Settings')}>
          <span className="workspace-avatar">{workspaceName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span>
          <span className="workspace-copy"><strong>{workspaceName}</strong><small>Workspace</small></span>
          <ChevronDown size={16} className="muted"/>
        </button>
        <nav className="sidebar-nav">
          {visibleNavigation.map((group) => <div className="nav-group" key={group.section}>
            <div className="nav-label">{group.section}</div>
            {group.items.map(({name, icon: Icon}) => <button key={name} onClick={() => {setPage(name); setMobileOpen(false); setQuery(''); setStatusFilter('All status');}} className={`nav-item ${page === name ? 'active' : ''}`}>
              <Icon size={18} strokeWidth={1.8}/><span>{name}</span>{name === 'Payments & payroll' && <span className="nav-dot"/>}
            </button>)}
          </div>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><strong>Need a hand?</strong><span>Our team is here to help you.</span><button onClick={() => notify('Support: hello@kottravai.in')}>Visit help center <ArrowRight size={14}/></button></div>
          <div className="profile-row"><div className="profile-avatar">{user.name?.split(' ').map((n) => n[0]).slice(0,2).join('')}</div><div className="profile-copy"><strong>{user.name}</strong><small>{user.role}</small></div><button className="icon-button profile-menu" onClick={logout} aria-label="Sign out"><LogOut size={17}/></button></div>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <button className="menu-toggle icon-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14}/><strong>{page}</strong></div>
          <div className="topbar-actions">          <div className="today-label"><CalendarDays size={15}/><span>{new Intl.DateTimeFormat('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</span></div><button className="icon-button notification-button" onClick={() => notify('You’re all caught up!')} aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">{user.name?.split(' ').map((n) => n[0]).slice(0,2).join('')}</div></div>
        </header>
        <div className="content-area">
          {page === 'Dashboard' ? <Dashboard onNavigate={setPage} notify={notify} apiFetch={apiFetch} /> :
            page === 'Settings' ? <SettingsContent apiFetch={apiFetch} notify={notify} user={user} onWorkspaceChange={setWorkspaceName} /> :
            page === 'Artisan Recognition' ? <RecognitionPage apiFetch={apiFetch} notify={notify} user={user} /> :
            resource ? <ResourcePage page={page} resource={resource} rows={records[resource] || []} loading={loading} query={query} setQuery={setQuery} statusFilter={statusFilter} setStatusFilter={setStatusFilter} canEdit={user.role !== 'Artisan'||resource==='workflow'} canDelete={user.role!=='Artisan'} user={user} canAdd={user.role !== 'Artisan'||resource==='knowledge'} onAdd={() => {setEditing(null);setModal(true);}} onEdit={(row) => {setEditing(row);setModal(true);}} onInvoice={(row)=>openInvoice(row,notify)} onDelete={async (id) => {if (!window.confirm('Delete this record? This cannot be undone.')) return; try {await apiFetch(`/records/${resource}/${id}`,{method:'DELETE'});notify('Record deleted.');loadRecords(resource);}catch(e){notify(e.message,'error');}}} onKnowledgeVote={async (row)=>{try{const result=await apiFetch(`/knowledge/${row._id}/helpful`,{method:'POST'});setRecords((current)=>({...current,knowledge:(current.knowledge||[]).map((item)=>item._id===row._id?{...item,helpfulVotes:result.helpfulVotes}:item)}));return true;}catch(error){notify(error.message,'error');return false;}}} aiData={aiData} aiLoading={aiLoading} onRefreshAI={() => {setAiLoading(true);apiFetch('/ai/insights').then(setAiData).catch((e)=>notify(e.message,'error')).finally(()=>setAiLoading(false));}} onDemoData={() => seedDemoData(resource, apiFetch, loadRecords, notify)} /> :
              <Dashboard onNavigate={setPage} notify={notify} apiFetch={apiFetch} />}
          {modal && resource && <RecordModal meta={resourceMeta[resource]} record={editing} user={user} onClose={() => setModal(false)} onSave={async (payload) => {
            try { const endpoint=user.role==='Artisan'&&resource==='workflow'?`/workflow/${editing._id}/status`:`/records/${resource}${editing ? `/${editing._id}` : ''}`; await apiFetch(endpoint, { method: editing ? 'PUT' : 'POST', body: JSON.stringify(payload) }); notify(editing ? 'Changes saved.' : `${resourceMeta[resource].singular} added.`); setModal(false); loadRecords(resource); }
            catch (error) { notify(error.message, 'error'); }
          }} />}
        </div>
      </main>
      {notice && <div className={`toast ${notice.kind}`}><span className="toast-icon">{notice.kind === 'error' ? <XCircle size={17}/> : <Check size={17}/>}</span>{notice.message}<button className="toast-close" onClick={() => setNotice(null)} aria-label="Dismiss"><X size={15}/></button></div>}
    </div>
  );
}

function AuthScreen({mode, setMode, apiFetch, onAuth, notify, notice, clearNotice}) {
  const [form, setForm] = useState({name:'', email:'', password:''});
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true);
    try {
      const path = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login' ? {email:form.email,password:form.password} : form;
      const result = await apiFetch(path, {method:'POST', body:JSON.stringify(payload)});
      onAuth(result);
    } catch (error) { notify(error.message,'error'); }
    finally { setBusy(false); }
  };
  if (mode === 'landing') return <LandingPage onGetStarted={() => setMode('register')} onSignIn={() => setMode('login')} notice={notice} clearNotice={clearNotice} />;
  return <div className="auth-page">
    <div className="auth-photo"><div className="auth-photo-overlay"/><div className="auth-brand"><span className="brand-mark"><Leaf size={21}/></span><span className="brand-name">kottravai<span>.</span></span></div><div className="auth-quote"><span className="quote-mark">“</span><h2>Every craft carries a story.<br/>Let’s help yours grow.</h2><p>Thoughtful tools for the hands that make our communities thrive.</p><div className="photo-caption"><span/> ARTISANS AT WORK · TAMIL NADU, INDIA</div></div></div>
    <div className="auth-form-side"><div className="auth-form-wrap"><div className="auth-mobile-brand"><span className="brand-mark"><Leaf size={21}/></span><span className="brand-name">kottravai<span>.</span></span></div><div className="auth-eyebrow">WELCOME TO KOTTRAVAI</div><h1>{mode === 'login' ? 'A better day starts here.' : 'Let’s grow together.'}</h1><p className="auth-intro">{mode === 'login' ? 'Sign in to your workspace to pick up where you left off.' : 'Create your workspace account and bring your work into one place.'}</p>
      <form className="auth-form" onSubmit={submit}>{mode === 'register' && <label>Your name<input required autoComplete="name" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} placeholder="e.g. Anjali Kumar"/></label>}
        <label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} placeholder="you@yourbusiness.in"/></label>
        <label>Password<input required type="password" minLength="8" autoComplete={mode==='login'?'current-password':'new-password'} value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/></label>
        <button className="button button-primary auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode==='login'?'Sign in to workspace':'Create account'}<ArrowRight size={17}/></button>
      </form><div className="auth-switch">{mode==='login'?'New to Kottravai?':'Already have a workspace?'} <button onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Create an account':'Sign in'}</button></div><div className="auth-safe"><ShieldCheck size={15}/> Your workspace data is private and secure.</div></div><div className="auth-footer">© 2025 Kottravai · Made with care for makers</div></div>
    {notice&&<div className={`toast ${notice.kind}`}><span className="toast-icon">{notice.kind==='error'?<XCircle size={17}/>:<Check size={17}/>}</span>{notice.message}<button className="toast-close" onClick={clearNotice} aria-label="Dismiss"><X size={15}/></button></div>}
  </div>;
}

function LandingPage({onGetStarted,onSignIn,notice,clearNotice}) {
  const exampleOrderNumber = `KT-${new Date().getFullYear()}-082`;
  const features=[
    {icon:ShoppingBag,title:'Orders, without the overwhelm',text:'Keep customer details, order updates and delivery promises in one calm, clear place.'},
    {icon:Boxes,title:'Know what’s in the storeroom',text:'Track materials and finished goods. Get a heads-up before stock runs low.'},
    {icon:Users,title:'Made for the people who make',text:'Plan work, record attendance and keep artisan payments transparent and fair.'},
  ];
  const steps=[['01','Customer order'],['02','Raw material'],['03','Production'],['04','Quality check'],['05','Delivery'],['06','Payment']];
  return <div className="landing-page"><header className="landing-nav"><a className="landing-brand" href="#home"><span className="brand-mark"><Leaf size={21}/></span><span className="brand-name">kottravai<span>.</span></span></a><nav><a href="#why-kottravai">Why Kottravai</a><a href="#how-it-works">How it works</a><button className="landing-signin" onClick={onSignIn}>Sign in</button><button className="button button-primary" onClick={onGetStarted}>Get started <ArrowRight size={15}/></button></nav><button className="button button-primary mobile-get-started" onClick={onGetStarted}>Get started</button></header>
    <main id="home"><section className="landing-hero"><div className="hero-copy"><span className="landing-kicker"><span/> BUILT FOR RURAL MAKERS</span><h1>Empowering Rural Manufacturing Through Smart Technology</h1><p>One thoughtful workspace for every order, every artisan and every piece of work your community brings to life.</p><div className="hero-actions"><button className="button button-primary hero-cta" onClick={onGetStarted}>Get started for free <ArrowRight size={17}/></button><a className="hero-secondary" href="#how-it-works"><span className="play-mark">↓</span> See how it works</a></div><div className="hero-trust"><div className="trust-avatars"><span>AK</span><span>LD</span><span>MR</span><span>+</span></div><span>Designed with makers, for makers</span></div></div><div className="hero-art"><div className="hero-image"/><div className="hero-glow"/><div className="hero-note note-top"><span className="note-icon"><PackageCheck size={17}/></span><span><b>Order ready to deliver</b><small>{exampleOrderNumber} · Quality approved</small></span><Check size={16} className="note-check"/></div><div className="hero-note note-bottom"><span className="note-bars"><i/><i/><i/><i/><i/></span><span><small>Artisan payments</small><b>All caught up this week</b></span><span className="note-check"><Check size={15}/></span></div><div className="hero-art-caption"><span/> VILLAGE CRAFT. A BIGGER TOMORROW.</div></div></section>
      <section className="landing-proof"><span>THOUGHTFULLY MADE FOR</span><b><Leaf size={15}/> Weaver collectives</b><i/><b><Package size={15}/> Rural workshops</b><i/><b><Users size={15}/> Artisan clusters</b><i/><b><Factory size={15}/> Small manufacturers</b></section>
      <section className="landing-features" id="why-kottravai"><div className="landing-section-heading"><span className="landing-kicker"><span/> ONE WORKSPACE, LESS WORRY</span><h2>All the moving parts.<br/><em>One simpler way to manage them.</em></h2><p>Spend less time chasing updates and more time doing the work you’re proud of.</p></div><div className="feature-cards">{features.map(({icon:Icon,title,text},index)=><article className="feature-card" key={title}><span className={`feature-icon feature-icon-${index}`}><Icon size={20}/></span><h3>{title}</h3><p>{text}</p><a href="#how-it-works">Explore the workspace <ArrowRight size={14}/></a></article>)}</div></section>
      <section className="workflow-section" id="how-it-works"><div className="workflow-intro"><span className="landing-kicker"><span/> FROM FIRST HELLO TO FINAL PAYMENT</span><h2>Good work has a rhythm.<br/>We help it flow.</h2><p>See every step clearly, so your people can do their best work and your customers know what to expect.</p><button className="button button-primary" onClick={onGetStarted}>Bring your work together <ArrowRight size={15}/></button></div><div className="workflow-steps">{steps.map(([number,label],index)=><div className="workflow-step" key={number}><span className={`step-number ${index===5?'step-final':''}`}>{index===5?<Check size={15}/>:number}</span><strong>{label}</strong>{index<steps.length-1&&<span className="step-arrow"><ArrowRight size={14}/></span>}</div>)}</div></section>
      <section className="landing-ai"><div className="landing-ai-art"><div className="ai-orbit orbit-one"/><div className="ai-orbit orbit-two"/><div className="landing-ai-icon"><BrainCircuit size={25}/></div><div className="forecast-chip"><Sparkles size={14}/> Indigo demand is trending up</div></div><div><span className="landing-kicker"><span/> CLEARER DECISIONS, NOT MORE COMPLEXITY</span><h2>A little intelligence.<br/>A lot more confidence.</h2><p>Kottravai looks at your actual orders, stock and production plans to spot useful patterns — like a material to reorder or a product gaining demand.</p><button className="landing-text-link" onClick={onGetStarted}>See what your records can tell you <ArrowRight size={15}/></button></div></section>
      <section className="landing-cta"><div><span className="landing-kicker"><span/> YOUR WORK DESERVES BETTER TOOLS</span><h2>Let’s make room for what’s next.</h2><p>Bring your team’s work together. Start with one order, and grow at your own pace.</p></div><button className="button button-primary" onClick={onGetStarted}>Create your workspace <ArrowRight size={16}/></button><div className="cta-pattern"/></section>
    </main><footer className="landing-footer"><a className="landing-brand" href="#home"><span className="brand-mark"><Leaf size={18}/></span><span className="brand-name">kottravai<span>.</span></span></a><span>Made with care for the hands that make.</span><span>© 2025 Kottravai</span></footer>
    {notice&&<div className={`toast ${notice.kind}`}><span className="toast-icon">{notice.kind==='error'?<XCircle size={17}/>:<Check size={17}/>}</span>{notice.message}<button className="toast-close" onClick={clearNotice} aria-label="Dismiss"><X size={15}/></button></div>}
  </div>;
}

function Dashboard({onNavigate, notify, apiFetch}) {
  const [dashboard, setDashboard] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [stockMaterials, setStockMaterials] = useState([]);
  const [stockLoaded, setStockLoaded] = useState(false);
  const [dashboardInsight, setDashboardInsight] = useState(null);
  useEffect(() => {
    apiFetch('/dashboard').then(setDashboard).catch((error) => notify(error.message, 'error'));
    apiFetch('/records/orders').then(({records: items}) => setRecentOrders(items.slice(0, 4))).catch((error) => notify(error.message, 'error'));
    apiFetch('/records/materials').then(({records: items}) => { setStockMaterials(items); setStockLoaded(true); }).catch((error) => { setStockLoaded(true); notify(error.message, 'error'); });
    apiFetch('/ai/insights').then((result) => setDashboardInsight(result.insights?.[0] || null)).catch((error) => notify(error.message, 'error'));
  }, [apiFetch, notify]);
  const liveTotals = dashboard?.totals || {};
  const hasWorkspaceData = Boolean(dashboard && Object.values(liveTotals).some((value)=>Number(value)>0));
  const isDemoDashboard = !hasWorkspaceData;
  const demoProduction = demoData.production;
  const demoTotals = {
    orders: demoData.orders.length,
    customers: demoData.customers.length,
    materials: demoData.materials.length,
    inventoryStock: demoData.inventory.reduce((sum,item)=>sum+Number(item.stock||0),0),
    ongoingProduction: demoProduction.filter((item)=>!['Completed','Ready'].includes(item.stage)).length,
    completedProducts: demoProduction.filter((item)=>['Completed','Ready'].includes(item.stage)).reduce((sum,item)=>sum+Number(item.quantity||0),0),
    artisans: demoData.artisans.length,
  };
  const totals = hasWorkspaceData ? liveTotals : demoTotals;
  const stockSource = stockMaterials.length ? stockMaterials : isDemoDashboard ? demoData.materials : [];
  const stockWatch = stockSource.filter((item) => Number(item.stock) <= Number(item.minimum)).slice(0,2);
  const lowStockCount = hasWorkspaceData ? dashboard?.lowStock || 0 : demoData.materials.filter((item)=>Number(item.stock)<=Number(item.minimum)).length;
  const shownOrders = recentOrders.length ? recentOrders.slice(0,4) : isDemoDashboard ? demoData.orders : [];
  const demoMonthlyValues = [22000,30000,28000,40000,37000,46000,48000,51000,44000,62000,70000,78000];
  const demoSalesChart = demoMonthlyValues.map((sales,offset)=>{
    const month=new Date();
    month.setMonth(month.getMonth()-(11-offset),1);
    return {month:month.toLocaleString('en',{month:'short'}),sales};
  });
  const salesChart = hasWorkspaceData ? dashboard?.monthlySales || [] : demoSalesChart;
  const demoYearRevenue = demoMonthlyValues.reduce((sum,sales)=>sum+sales,0);
  const yearRevenue = hasWorkspaceData ? dashboard?.salesYearTotal || 0 : demoYearRevenue;
  const productionChart = hasWorkspaceData ? dashboard?.productionProgress || [] : [
    {name:'Design',fill:'#87a779',value:15},
    {name:'In progress',fill:'#426d4c',value:45},
    {name:'Quality check',fill:'#d8ad67',value:20},
    {name:'Ready',fill:'#d6e0d1',value:20},
  ];
  const shownInsight = isDemoDashboard ? demoInsights[0] : dashboardInsight;
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 17 ? 'Good afternoon' : 'Good evening';
  const metrics = [
    { label:'Total orders', value:totals.orders ?? '—', delta:isDemoDashboard?'Sample':'All time', icon:ShoppingBag, color:'sage', note:'customer commitments' },
    { label:'Active customers', value:totals.customers ?? '—', delta:isDemoDashboard?'Sample':'In workspace', icon:Users, color:'sand', note:'customer relationships' },
    { label:'Raw materials', value:totals.materials ?? '—', delta:isDemoDashboard?'Sample':dashboard ? `${dashboard.lowStock} low` : '—', icon:Leaf, color:'clay', note:'need attention' },
    { label:'Inventory stock', value:totals.inventoryStock ?? '—', delta:isDemoDashboard?'Sample':'Available units', icon:Boxes, color:'blue', note:'finished goods' },
    { label:'Ongoing production', value:totals.ongoingProduction ?? '—', delta:isDemoDashboard?'Sample':'Active plans', icon:Factory, color:'blue', note:'this week' },
    { label:'Completed products', value:totals.completedProducts ?? '—', delta:isDemoDashboard?'Sample':'Ready to ship', icon:PackageCheck, color:'sage', note:'finished this cycle' },
    { label:'Artisans', value:totals.artisans ?? '—', delta:isDemoDashboard?'Sample':'In workspace', icon:UserRound, color:'lavender', note:'craft professionals' },
    { label:'Pending payments', value:isDemoDashboard?`₹${demoData.payments.filter((item)=>item.status==='Pending').reduce((sum,item)=>sum+Number(item.amount||0),0).toLocaleString('en-IN')}`:dashboard ? `₹${Number(dashboard.pendingPaymentValue).toLocaleString('en-IN')}` : '—', delta:isDemoDashboard?'Sample':dashboard ? `${dashboard.pendingPayments} due` : '—', icon:Wallet, color:'rose', note:'payment records' },
  ];
  return <div className="dashboard-page">
    <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> {new Intl.DateTimeFormat('en-IN', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase()}</div><h1>{greeting}, {getFirstName()} <span className="wave">✳</span></h1><p className="page-subtitle">Here’s what’s happening across your workshop today.</p></div><button className="button button-primary" onClick={()=>onNavigate('Orders')}><Plus size={17}/> New order</button></div>
    {isDemoDashboard&&<div className="demo-notice"><Sparkles size={15}/><span><strong>Illustrative demo dashboard</strong> &middot; Sample figures are not saved to your workspace. Add real records to replace them.</span></div>}
    <section className="metric-grid">{metrics.map(({label,value,delta,icon:Icon,color,note})=><div className="metric-card" key={label}><div className="metric-top"><span className={`metric-icon ${color}`}><Icon size={18}/></span><button className="metric-more icon-button" onClick={()=>notify(`${label}: ${value}`)} aria-label={`${label} details`}><MoreHorizontal size={19}/></button></div><div className="metric-label">{label}</div><div className="metric-bottom"><strong>{value}</strong><span className={`metric-trend ${delta.includes('low')||delta.includes('due')?'warning':''}`}>{delta.includes('+')?<ArrowUpRight size={13}/>:null}{delta}</span></div><div className="metric-note">{note}</div></div>)}</section>
    <section className="dashboard-grid primary-grid">
      <div className="panel sales-panel"><div className="panel-heading"><div><h2>Sales overview</h2><p>Revenue across the last 12 months</p></div><div className="chart-legend"><span/><b>{isDemoDashboard ? "Illustrative demo" : "Workspace orders"}</b></div></div><div className="sales-total"><strong>₹{Number(yearRevenue).toLocaleString('en-IN')}</strong><small>{isDemoDashboard ? "sample figures" : "recorded order value"}</small></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={salesChart} margin={{top:8,right:12,left:-18,bottom:0}}><defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#557b56" stopOpacity={0.19}/><stop offset="100%" stopColor="#557b56" stopOpacity={0}/></linearGradient></defs><CartesianGrid vertical={false} stroke="#eeeee8" strokeDasharray="3 4"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize:13,fill:'#94978d'}} dy={9}/><YAxis axisLine={false} tickLine={false} tick={{fontSize:13,fill:'#94978d'}} tickFormatter={(value)=>`₹${Math.round(value/1000)}k`} tickCount={5}/><Tooltip formatter={(value)=>[`₹${Number(value).toLocaleString('en-IN')}`,'Sales']} contentStyle={{border:'1px solid #eeeee8',borderRadius:10,fontSize:13,boxShadow:'0 8px 24px #28352512'}}/><Area type="monotone" dataKey="sales" stroke="#527c55" strokeWidth={2.5} fill="url(#salesFill)" activeDot={{r:5,stroke:'#fff',strokeWidth:3}}/></AreaChart></ResponsiveContainer></div></div>
      <div className="panel production-panel"><div className="panel-heading"><div><h2>Production progress</h2><p>{totals.ongoingProduction??0} active plans</p></div><button className="icon-button" onClick={()=>onNavigate('Production planning')} aria-label="View production"><ArrowRight size={17}/></button></div><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={productionChart} dataKey="value" cx="50%" cy="50%" innerRadius={61} outerRadius={82} startAngle={90} endAngle={-270} paddingAngle={3} stroke="none">{productionChart.map((entry)=><Cell key={entry.name} fill={entry.fill}/>)}</Pie></PieChart></ResponsiveContainer><div className="donut-center"><strong>{isDemoDashboard?demoProduction.length:dashboard?.productionTotal??0}</strong><span>plans</span></div></div><div className="production-legend">{productionChart.map((item)=><div key={item.name}><span style={{background:item.fill}}/><span>{item.name}</span><b>{item.value}%</b></div>)}</div></div>
    </section>
    <section className="dashboard-grid secondary-grid">
      <div className="panel orders-panel"><div className="panel-heading"><div><h2>Recent orders</h2><p>Your latest customer commitments</p></div><button className="text-button" onClick={()=>onNavigate('Orders')}>View all <ArrowRight size={14}/></button></div><div className="table-scroll"><table className="orders-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>PRODUCT</th><th>DUE DATE</th><th>STATUS</th><th/></tr></thead><tbody>{shownOrders.map((order,index)=><tr key={order._id||order.orderNumber||index}><td><button className="order-link" onClick={()=>onNavigate('Orders')}>{order.orderNumber||`Order ${index+1}`}</button></td><td>{order.customer||'—'}</td><td>{order.product||'—'}</td><td>{order.dueDate||'—'}</td><td><StatusPill value={order.status}/></td><td><button className="icon-button tiny" onClick={()=>onNavigate('Orders')} aria-label="Order details"><MoreHorizontal size={17}/></button></td></tr>)}</tbody></table></div></div>
      <div className="side-stack"><div className="panel stock-panel"><div className="panel-heading"><div><h2>Stock watch</h2><p>Materials below minimum</p></div><button className="text-button" onClick={()=>onNavigate('Raw materials')}>See all</button></div>{stockWatch.length ? stockWatch.map((item,index)=>{const level=item.minimum>0?Math.min(100,Math.max(0,Math.round(Number(item.stock)/Number(item.minimum)*100))):0;return <div className="stock-item" key={item._id||item.name}><div className={`stock-product-icon ${index?'thread':'basket'}`}><Package size={17}/></div><div className="stock-info"><strong>{item.name}</strong><span>{item.category||'Material'} · {item.stock} {item.unit||'units'} left</span></div><div className="stock-level"><div><span>{level}%</span><b>of {item.minimum} {item.unit||'units'}</b></div><div className="stock-bar"><i style={{width:`${level}%`}}/></div></div></div>;}) : <div className="stock-empty">{stockLoaded?'No materials are below minimum.':'Checking material levels…'}</div>}<button className="stock-alert" onClick={()=>onNavigate('Raw materials')}><span><span className="alert-dot"/> {lowStockCount} materials need a reorder</span><ArrowRight size={15}/></button></div>
        <div className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest order updates from your workspace</p></div><button className="icon-button" onClick={()=>onNavigate('Orders')} aria-label="View orders"><ArrowRight size={17}/></button></div><div className="activity-list">{shownOrders.length ? shownOrders.slice(0, 3).map((order,index)=><div className="activity-item" key={order._id||order.orderNumber||index}><span className={`activity-icon ${index===0?'green':index===1?'gold':'blue'}`}><ShoppingBag size={15}/></span><div><strong>{order.orderNumber||'Order'} · {order.status||'Updated'}</strong><span>{order.customer||'Customer'} · Due {order.dueDate||'date not set'}</span></div></div>) : <div className="stock-empty">Order updates will appear here.</div>}</div></div></div>
    </section>
    <section className="ai-banner"><div className="ai-emblem"><Sparkles size={21}/></div><div className="ai-copy"><span className="ai-eyebrow">A LITTLE HELP FROM KOTTRAVAI AI</span><h3>{shownInsight?.title||'Make your first business records count.'}</h3><p>{shownInsight?.description||'Add orders, materials and production plans to start receiving practical, data-based recommendations.'}</p></div><button className="button button-light" onClick={()=>onNavigate('AI insights & reports')}>Explore insights <ArrowRight size={15}/></button><div className="ai-decoration ai-decoration-one"/><div className="ai-decoration ai-decoration-two"/></section>
    <div className="dashboard-footer"><span><span className="live-dot"/> All systems are up to date</span><span>Need help? <button onClick={()=>notify('Support: hello@kottravai.in')}>Talk to our team</button></span></div>
  </div>;
}

function ResourcePage({page,resource,rows,loading,query,setQuery,statusFilter,setStatusFilter,canEdit,canDelete,user,canAdd,onAdd,onEdit,onInvoice,onDelete,onKnowledgeVote,aiData,aiLoading,onRefreshAI,onDemoData}) {
  const meta = resourceMeta[resource];
  const Icon = meta.icon;
  const [sort,setSort]=useState({key:meta.fields[0][0],direction:'asc'});
  const [categoryFilter,setCategoryFilter]=useState('All categories');
  const [votedNotes,setVotedNotes]=useState({});
  const isDemoRows = !rows.length && Boolean(demoData[resource]?.length);
  const hasSavedDemoRows = rows.some((row)=>row.demoRecord);
  const displayRows = isDemoRows ? demoData[resource] : rows.map((row)=>row.demoRecord?{...row,_demo:true}:row);
  const visible = useMemo(() => displayRows.filter((row) => {
    const text = Object.values(row).filter((value)=>typeof value==='string'||typeof value==='number').join(' ').toLowerCase();
    return text.includes(query.toLowerCase()) && (statusFilter==='All status'||row.status===statusFilter)
      && (categoryFilter==='All categories'||row.category===categoryFilter);
  }).sort((left,right)=>{
    const a=left[sort.key]??'',b=right[sort.key]??'';
    const comparison=typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:'base'});
    return sort.direction==='asc'?comparison:-comparison;
  }), [displayRows,query,statusFilter,sort,categoryFilter]);
  const isInsights = resource==='insights';
  const categories = [...new Set(displayRows.map((row)=>row.category).filter(Boolean))];
  const vote = async (row) => {
    const key=row._id||row.title;
    if (votedNotes[key]||row.hasVoted) return;
    if (row._demo) {
      setVotedNotes((current)=>({...current,[key]:true}));
      return;
    }
    if (await onKnowledgeVote(row)) setVotedNotes((current)=>({...current,[key]:true}));
  };
  return <div className="resource-page">
    <div className="page-title-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> WORKSPACE / {page.toUpperCase()}</div><h1>{meta.title}</h1><p className="page-subtitle">{meta.subtitle}</p></div><div className="title-actions">{isInsights&&<button className="button button-secondary" onClick={onRefreshAI}><Sparkles size={16}/> Refresh insights</button>}{canAdd&&!['insights','settings'].includes(resource)&&<button className="button button-primary" onClick={onAdd}><Plus size={17}/> Add {meta.singular}</button>}</div></div>
    {(isDemoRows||hasSavedDemoRows)&&<div className="demo-notice"><Sparkles size={15}/><span><strong>Demo data</strong> &middot; Illustrative examples only; not live business records.</span>{isDemoRows&&canEdit&&<button className="button button-secondary" onClick={onDemoData}>Save demo records</button>}</div>}
    {isInsights ? <InsightsContent data={aiData} loading={aiLoading}/> :
      <><div className="resource-summary-row"><div className="resource-summary-card"><span className="summary-icon"><Icon size={18}/></span><div><small>Total {meta.title.toLowerCase()}</small><strong>{displayRows.length}</strong></div><span className="summary-caption">{isDemoRows||hasSavedDemoRows?'demo examples':'in your workspace'}</span></div>{resource==='orders'&&<div className="resource-summary-card"><span className="summary-icon gold"><Clock3 size={18}/></span><div><small>In progress</small><strong>{displayRows.filter((r)=>!['Delivered','Ready'].includes(r.status)).length}</strong></div><span className="summary-caption">need your attention</span></div>}{resource==='materials'&&<div className="resource-summary-card"><span className="summary-icon clay"><Filter size={18}/></span><div><small>Below minimum</small><strong>{displayRows.filter((r)=>r.status==='Low stock'||(Number(r.stock)<=Number(r.minimum))).length}</strong></div><span className="summary-caption">materials to reorder</span></div>}</div>
      <div className="panel resource-table-panel">
        <div className="resource-toolbar"><div className="search-field"><Search size={16}/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder={resource==='knowledge'?'Search technique, artisan, or problem...':`Search ${meta.title.toLowerCase()}...`}/>{query&&<button onClick={()=>setQuery('')} aria-label="Clear search"><X size={14}/></button>}</div><div className="toolbar-right">{resource==='knowledge'&&<select className="filter-select" value={categoryFilter} onChange={(e)=>setCategoryFilter(e.target.value)}><option>All categories</option>{categories.map((category)=><option key={category}>{category}</option>)}</select>}<select className="filter-select" value={statusFilter} onChange={(e)=>setStatusFilter(e.target.value)}><option>All status</option>{meta.statuses.map((status)=><option key={status}>{status}</option>)}</select><button className="button button-secondary export-button" onClick={()=>downloadCsv(meta.title,visible)}><Download size={15}/> Export</button></div></div>
        {resource==='knowledge' ? loading ? <div className="table-state"><span className="spinner"/> Loading knowledge notes...</div> : visible.length ? <div className="knowledge-grid">{visible.map((row)=><article className="knowledge-card" key={row._id||row.title}><div className="knowledge-card-top"><span className="knowledge-category">{row.category}</span>{row._demo&&<span className="demo-tag">Demo note</span>}</div><h3>{row.title}</h3><div className="knowledge-byline"><span className="recognition-avatar">{row.artisan?.split(/\s+/).map((part)=>part[0]).slice(0,2).join('').toUpperCase()}</span><strong>{row.artisan}</strong><time>{row.date}</time></div><div className="knowledge-detail"><strong>Problem faced</strong><p>{row.problem}</p></div><div className="knowledge-detail solution"><strong>Solution & technique</strong><p>{row.solution}</p><small>{row.technique}</small></div><div className="knowledge-card-footer"><span>{row.materials} &middot; {row.timeTaken} min</span><button className={`helpful-button ${votedNotes[row._id||row.title]||row.hasVoted?'voted':''}`} onClick={()=>vote(row)} disabled={Boolean(votedNotes[row._id||row.title]||row.hasVoted)}><Check size={14}/> Helpful &middot; {Number(row.helpfulVotes||0)+(votedNotes[row._id||row.title]&&row._demo?1:0)}</button></div></article>)}</div> : <div className="empty-state"><span className="empty-icon"><BookOpen size={21}/></span><strong>No notes match your search</strong><p>Try another artisan, category, or technique.</p></div> :
        <><div className="table-scroll"><table className="resource-table"><thead><tr>{meta.fields.map(([key,label])=><th key={label}><button className="sort-header" onClick={()=>setSort((current)=>({key,direction:current.key===key&&current.direction==='asc'?'desc':'asc'}))}>{label.toUpperCase()}{sort.key===key&&(sort.direction==='asc'?<ChevronUp size={11}/>:<ChevronDown size={11}/>)}</button></th>)}<th/></tr></thead><tbody>
          {loading ? <tr><td colSpan={meta.fields.length+1}><div className="table-state"><span className="spinner"/> Loading {meta.title.toLowerCase()}...</div></td></tr> : visible.length ? visible.map((row,index)=><tr key={row._id||index} className={row._demo?'demo-row':''}>{meta.fields.map(([key],i)=><td key={key}>{key==='status'||key==='result'||key==='stage'?<StatusPill value={row[key]||'—'}/>:key==='progress'?<div className="progress-cell"><div className="mini-progress"><i style={{width:`${Math.min(Number(row[key])||0,100)}%`}}/></div>{row[key]||0}%</div>:key==='amount'||key==='unitPrice'||key==='rate'?`\u20B9${Number(row[key]||0).toLocaleString('en-IN')}`:key==='stock'?<span className={Number(row.stock)<=Number(row.minimum)?'stock-number low':''}>{row[key]} {row.unit}</span>:<span className={i===0?'primary-cell':''}>{row[key]||'—'}</span>}</td>)}<td><div className="row-actions">{resource==='orders'&&<button className="icon-button tiny" onClick={()=>onInvoice(row)} aria-label="Generate invoice"><FileText size={15}/></button>}{canEdit&&!row._demo&&(user?.role!=='Artisan'||row.artisan===user.name)&&<button className="icon-button tiny" onClick={()=>onEdit(row)} aria-label={user?.role==='Artisan'?'Update task':`Edit ${meta.singular}`}><FileText size={15}/></button>}{canDelete&&!row._demo&&<button className="icon-button tiny delete-action" onClick={()=>onDelete(row._id)} aria-label={`Delete ${meta.singular}`}><X size={15}/></button>}</div></td></tr>) : <tr><td colSpan={meta.fields.length+1}><div className="empty-state"><span className="empty-icon"><Icon size={21}/></span><strong>{query||statusFilter!=='All status'?'No matching records':'Your '+meta.title.toLowerCase()+' will show up here'}</strong><p>{query||statusFilter!=='All status'?'Try changing your search or filters.':canAdd?'Add your first '+meta.singular+' to get started.':'Records added by your manager will show up here.'}</p>{canAdd&&!query&&statusFilter==='All status'&&<button className="button button-primary" onClick={onAdd}><Plus size={16}/> Add {meta.singular}</button>}</div></td></tr>}
        </tbody></table></div><div className="table-footer"><span>Showing <strong>{visible.length}</strong> of <strong>{rows.length}</strong> records</span><div className="pagination"><button disabled aria-label="Previous page"><ChevronLeft size={15}/></button><span>1</span><button disabled aria-label="Next page"><ChevronRight size={15}/></button></div></div></>}
      </div>
      </>}
  </div>;
}

function InsightsContent({data,loading}) {
  const hasWorkspaceInsights = Boolean(data?.insights?.some((item)=>item.category!=='Getting started'));
  const isDemo = !hasWorkspaceInsights;
  const insights = hasWorkspaceInsights ? data.insights : demoInsights;
  return <><div className="ai-insights-hero"><div className="ai-orb"><BrainCircuit size={25}/></div><div><span className="ai-eyebrow">YOUR BUSINESS, WITH A LITTLE MORE CLARITY</span><h2>Small signals. Smarter decisions.</h2><p>{isDemo?'Illustrative examples only. Add workspace records for data-based insights.':'Recommendations are based on the orders, stock and production records in your workspace.'}</p></div><span className="insight-live"><span/> {loading?'Analysing records…':isDemo?'Demo examples':'Updated just now'}</span></div>{loading?<div className="table-state"><span className="spinner"/> Analysing your workspace records…</div>:<><div className="insight-grid">{insights.map((item,index)=><article className="insight-card" key={item.title}><div className="insight-card-top"><span className={`insight-category category-${index%3}`}>{item.category}</span><span className={`priority priority-${String(item.priority).toLowerCase()}`}>{isDemo?'Demo example':`${item.priority} priority`}</span></div><span className="insight-card-icon">{index===0?<TrendingUp size={19}/>:index===1?<Package size={19}/>:<Activity size={19}/>}</span><h3>{item.title}</h3><p>{item.description}</p><div className="insight-card-bottom"><span>{isDemo?'Illustrative only':'Based on your workspace data'}</span><ArrowRight size={15}/></div></article>)}</div><div className="panel insight-note"><Sparkles size={17}/><div><strong>How Kottravai AI works</strong><p>Forecasts use transparent rules and your recorded order, stock, production and quality history. Demo examples are clearly labeled and are not predictions for your workspace.</p></div></div></>}</>;
}

function SettingsContent({apiFetch,notify,user,onWorkspaceChange}) {
  const [settings,setSettings]=useState({name:'',location:'',language:'English',currency:'INR (₹)'});
  const [team,setTeam]=useState([]);
  const [invite,setInvite]=useState({name:'',email:'',password:'',role:'Artisan'});
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    apiFetch('/records/settings').then(({records})=>{if(records[0])setSettings((current)=>({...current,...records[0]}));}).catch((error)=>notify(error.message,'error'));
    if(user.role==='Admin')apiFetch('/team').then(({users})=>setTeam(users)).catch((error)=>notify(error.message,'error'));
  },[apiFetch,notify,user.role]);
  const saveSettings=async()=>{
    setBusy(true);
    try {const {records}=await apiFetch('/records/settings');const payload=settings;
      if(records[0]?._id) await apiFetch(`/records/settings/${records[0]._id}`,{method:'PUT',body:JSON.stringify(payload)});
      else await apiFetch('/records/settings',{method:'POST',body:JSON.stringify(payload)});
      onWorkspaceChange(settings.name || 'Your workspace');
      notify('Workspace settings saved.');
    } catch(error){notify(error.message,'error');} finally{setBusy(false);}
  };
  const inviteMember=async(event)=>{
    event.preventDefault();setBusy(true);
    try{const result=await apiFetch('/team',{method:'POST',body:JSON.stringify(invite)});setTeam((current)=>[...current,result.user]);setInvite({name:'',email:'',password:'',role:'Artisan'});notify('Team member added. Share their temporary password securely.');}
    catch(error){notify(error.message,'error');}finally{setBusy(false);}
  };
  return <div className="settings-layout"><div className="settings-tabs"><button className="settings-tab active" onClick={()=>document.getElementById('workspace-profile')?.scrollIntoView({behavior:'smooth',block:'start'})}><BriefcaseBusiness size={17}/> Workspace profile</button>{user.role==='Admin'&&<button className="settings-tab" onClick={()=>document.getElementById('team-access')?.scrollIntoView({behavior:'smooth',block:'start'})}><Users size={17}/> Team & access</button>}</div><div className="settings-column"><div className="panel settings-panel" id="workspace-profile"><div className="panel-heading"><div><h2>Workspace profile</h2><p>Basic details about your manufacturing cluster.</p></div></div><div className="settings-form">{user.role==='Admin'?<><label>Workspace name<input value={settings.name} onChange={(e)=>setSettings({...settings,name:e.target.value})} placeholder="e.g. Vaanam Artisans"/></label><label>Primary location<input value={settings.location} onChange={(e)=>setSettings({...settings,location:e.target.value})} placeholder="Village, district, state"/></label><label>Preferred language<select value={settings.language} onChange={(e)=>setSettings({...settings,language:e.target.value})}><option>English</option><option>தமிழ்</option></select></label><label>Currency<select value={settings.currency} onChange={(e)=>setSettings({...settings,currency:e.target.value})}><option>INR (₹)</option></select></label><div className="settings-save"><span>Only members of this workspace can view its details.</span><button className="button button-primary" disabled={busy} onClick={saveSettings}>{busy?'Saving…':'Save changes'}</button></div></>:<p className="settings-readonly">{settings.name||'Your workspace'} · {settings.location||'Workspace profile'} — contact an Admin to update these details.</p>}</div></div>
    {user.role==='Admin'&&<div className="panel team-panel" id="team-access"><div className="panel-heading"><div><h2>Team & access</h2><p>Add managers and artisans to your private workspace.</p></div></div><form className="invite-form" onSubmit={inviteMember}><label>Full name<input required value={invite.name} onChange={(e)=>setInvite({...invite,name:e.target.value})}/></label><label>Email address<input required type="email" value={invite.email} onChange={(e)=>setInvite({...invite,email:e.target.value})}/></label><label>Temporary password<input required type="password" autoComplete="new-password" minLength="8" value={invite.password} onChange={(e)=>setInvite({...invite,password:e.target.value})}/></label><label>Role<select value={invite.role} onChange={(e)=>setInvite({...invite,role:e.target.value})}><option>Artisan</option><option>Manager</option></select></label><button className="button button-primary" disabled={busy}><Plus size={15}/> Add team member</button></form><div className="team-list">{team.map((member)=><div className="team-member" key={member.id}><span className="profile-avatar">{member.name.split(' ').map((part)=>part[0]).slice(0,2).join('')}</span><span><strong>{member.name}</strong><small>{member.email}</small></span><StatusPill value={member.role}/></div>)}</div></div>}</div></div>;
}

function RecordModal({meta,record,user,onClose,onSave}) {
  const [form,setForm] = useState(()=>Object.fromEntries(meta.fields.map(([key])=>[key,record?.[key]??(key==='artisan'&&meta.title==='Artisan Knowledge Vault'?user.name:key==='date'&&meta.title==='Artisan Knowledge Vault'?new Date().toISOString().slice(0,10):key==='helpfulVotes'?0:'') ])));
  const [saving,setSaving]=useState(false);
  const artisanWorkflow=user.role==='Artisan'&&meta.title==='Workflow tracking';
  const change=(key,value)=>setForm((prev)=>({...prev,[key]:value}));
  const submit=async(e)=>{e.preventDefault();setSaving(true);await onSave(form);setSaving(false);};
  return <div className="modal-backdrop" onMouseDown={(e)=>e.target===e.currentTarget&&onClose()}><form className="record-modal" onSubmit={submit}><div className="modal-header"><div><span className="modal-kicker">{record?'UPDATE RECORD':'NEW RECORD'}</span><h2>{record?'Edit':'Add'} {meta.singular}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19}/></button></div><div className="modal-body">{artisanWorkflow&&<p className="task-update-context">{record.task} &middot; {record.product} &middot; {record.completedQuantity||0} of {record.assignedQuantity} completed</p>}{meta.fields.filter(([key])=>artisanWorkflow?['stage','completedQuantity'].includes(key):!(meta.title==='Artisan Knowledge Vault'&&key==='helpfulVotes')&&!(meta.title==='Artisan Knowledge Vault'&&user.role==='Artisan'&&key==='artisan')).map(([key,label])=><label key={key}>{label}{key==='status'||key==='result'||key==='stage'?<select value={form[key]} onChange={(e)=>change(key,e.target.value)}><option value="">Select {label.toLowerCase()}</option>{(meta.statuses.length?meta.statuses:['Scheduled','In progress','Completed']).map((item)=><option key={item}>{item}</option>)}</select>:<input required={['name','title','product','customer','orderNumber','task','artisan','amount','problem','solution','technique','category'].includes(key)} type={key.toLowerCase().includes('date')||key==='date'?'date':key==='email'?'email':key==='amount'||key==='quantity'||key==='stock'||key==='minimum'||key==='hours'||key==='rate'||key==='progress'||key==='orders'||key==='timeTaken'?'number':'text'} min={key==='amount'||key==='quantity'||key==='stock'||key==='minimum'||key==='hours'||key==='rate'||key==='progress'||key==='orders'||key==='timeTaken'?'0':undefined} value={form[key]} onChange={(e)=>change(key,e.target.value)} placeholder={`Enter ${label.toLowerCase()}`}/>}</label>)}</div><div className="modal-footer"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving?'Saving…':record?'Save changes':`Add ${meta.singular}`}<ArrowRight size={15}/></button></div></form></div>;
}

function StatusPill({value}) {
  const key=String(value||'').toLowerCase();
  const tone=key.includes('production')||key.includes('progress')||key.includes('present')||key.includes('active')?'green':key.includes('quality')||key.includes('pending')||key.includes('rework')||key.includes('scheduled')?'gold':key.includes('ready')||key.includes('paid')||key.includes('accepted')||key.includes('completed')||key.includes('delivered')?'blue':key.includes('reject')||key.includes('overdue')||key.includes('low')||key.includes('absent')?'red':'neutral';
  return <span className={`status-pill ${tone}`}><i/>{value||'—'}</span>;
}
function getFirstName(){return readStoredUser()?.name?.split(' ')[0]||'there';}
function downloadCsv(title,rows){if(!rows.length)return;const keys=Object.keys(rows[0]).filter((key)=>!key.startsWith('_')&&key!=='demoRecord');const content=[keys.join(','),...rows.map((row)=>keys.map((key)=>`"${String(row[key]??'').replaceAll('"','""')}"`).join(','))].join('\n');const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([content],{type:'text/csv'}));link.download=`kottravai-${title.toLowerCase().replaceAll(' ','-')}.csv`;link.click();URL.revokeObjectURL(link.href);}
function openInvoice(order,notify){const values=[['Invoice',order.orderNumber||'—'],['Customer',order.customer||'—'],['Product',order.product||'—'],['Quantity',order.quantity||'—'],['Due date',order.dueDate||'—'],['Order status',order.status||'—']];const escape=(value)=>String(value).replace(/[&<>"']/g,(char)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));const windowRef=window.open('','_blank');if(!windowRef){notify('Allow pop-ups to view and print the invoice.','error');return;}windowRef.document.write(`<!doctype html><html><head><title>Invoice ${escape(order.orderNumber||'')}</title><style>body{font:15px Arial,sans-serif;color:#29332b;max-width:760px;margin:60px auto;padding:0 28px}header{display:flex;justify-content:space-between;border-bottom:2px solid #456746;padding-bottom:20px}h1{font-size:27px;margin:0}small{color:#71806e}table{width:100%;margin-top:38px;border-collapse:collapse}td{padding:14px 8px;border-bottom:1px solid #e8ece6}td:first-child{color:#687267;width:35%}.total{font-weight:bold;font-size:18px;text-align:right;margin-top:24px}@media print{button{display:none}}</style></head><body><header><div><h1>Kottravai</h1><small>Rural manufacturing</small></div><div><h2>Invoice</h2><small>${escape(order.orderNumber||'')}</small></div></header><table>${values.map(([label,value])=>`<tr><td>${escape(label)}</td><td>${escape(value)}</td></tr>`).join('')}</table><div class="total">Total: ₹${Number(order.amount||0).toLocaleString('en-IN')}</div><p><small>Thank you for supporting rural craft and manufacturing.</small></p><button onclick="window.print()">Print / save as PDF</button></body></html>`);windowRef.document.close();}
async function seedDemoData(resource,apiFetch,loadRecords,notify){const samples=(demoData[resource]||[]).map(({_demo,...record})=>({...record,demoRecord:true}));if(!samples.length){notify('No saved demo records are available for this section.','error');return;}try{for(const record of samples)await apiFetch(`/records/${resource}`,{method:'POST',body:JSON.stringify(record)});notify('Illustrative records saved to your workspace.');loadRecords(resource);}catch(error){notify(error.message,'error');}}

export default App;
