import { useState } from "react";
import type { ReactNode } from "react";
import { AlertCircle, Bell, CalendarDays, Check, ChevronRight, Clock3, CreditCard, Home, LogOut, Menu, Plus, Search, Settings, ShoppingBag, Users, Wallet } from "lucide-react";

type Page = "Today" | "Orders" | "Customers" | "More";
const money = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
const orders = [
  { id: "DD-024", customer: "Aarav Mehta", item: "Personalised resin nameplate", due: "Today", total: 2400, paid: 1200, status: "In progress", tone: "violet" },
  { id: "DD-023", customer: "Isha Kapoor", item: "Handmade crochet bouquet", due: "Tomorrow", total: 1800, paid: 1800, status: "Ready", tone: "green" },
  { id: "DD-022", customer: "Meera Singh", item: "Custom charm bracelet", due: "12 Dec", total: 950, paid: 300, status: "New", tone: "blue" },
];

export function DashboardApp({ onSignOut }: { onSignOut: () => void }) {
  const [page, setPage] = useState<Page>("Today");
  const [menu, setMenu] = useState(false);
  const nav = [{ label: "Today" as Page, icon: Home }, { label: "Orders" as Page, icon: ShoppingBag }, { label: "Customers" as Page, icon: Users }, { label: "More" as Page, icon: Menu }];
  return <div className="app-shell">
    <aside className={`sidebar ${menu ? "sidebar-open" : ""}`}>
      <a className="brand" href="#" onClick={() => setPage("Today")}><span className="brand-mark">D</span>DueDesk</a>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">{nav.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${page === label ? "active" : ""}`} onClick={() => { setPage(label); setMenu(false); }}><Icon size={18}/><span>{label}</span>{label === "Orders" && <span className="nav-count">8</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon">?</span><div><strong>Need a hand?</strong><p>Get help using DueDesk.</p></div><ChevronRight size={16}/></div><div className="profile-switch"><span className="avatar">S</span><span><strong>Your workspace</strong><small>Private account</small></span><Settings size={17}/></div></div>
    </aside>
    {menu && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMenu(false)}/>}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={19}/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/><strong>{page}</strong></div><div className="topbar-actions"><span className="today-date"><CalendarDays size={15}/> Thursday, 10 December</span><button className="icon-button notification" aria-label="Notifications"><Bell size={18}/></button><button className="icon-button" onClick={onSignOut} aria-label="Sign out" title="Sign out"><LogOut size={17}/></button></div></header>
      <div className="page-content">
        {page === "Today" ? <Dashboard onOrders={() => setPage("Orders")}/> : page === "Orders" ? <OrdersPage/> : <div className="placeholder"><span className="placeholder-icon">{page === "Customers" ? <Users/> : <Settings/>}</span><div className="eyebrow">NEXT BUILD STAGE</div><h1>{page === "Customers" ? "Customers" : "Workspace settings"}</h1><p>{page === "Customers" ? "Customer records, order history, and outstanding balances will appear here." : "Business profile, preferences, exports, and account settings will be added here."}</p></div>}
      </div>
      <nav className="mobile-nav">{nav.map(({ label, icon: Icon }) => <button key={label} className={page === label ? "mobile-nav-item active" : "mobile-nav-item"} onClick={() => setPage(label)}><Icon size={19}/><span>{label}</span></button>)}</nav>
    </main>
  </div>;
}

function Dashboard({ onOrders }: { onOrders: () => void }) {
  const metrics = [{ title: "Active orders", value: "08", note: "2 need attention", icon: <ShoppingBag/> }, { title: "Due soon", value: "03", note: "1 due today", icon: <Clock3/> }, { title: "Pending payments", value: money(8450), note: "Across 5 orders", icon: <Wallet/> }, { title: "Follow-ups due", value: "02", note: "Both need a reply", icon: <Bell/> }];
  return <>
    <div className="page-heading"><div><div className="eyebrow">THURSDAY, 10 DECEMBER 2026</div><h1>Good evening <span>✦</span></h1><p>Here’s what’s happening with your business today.</p></div><button className="primary-button"><Plus size={17}/> Add new order</button></div>
    <section className="metric-grid">{metrics.map(m => <article className="metric-card" key={m.title}><div className="metric-top"><span>{m.title}</span><span className="metric-icon">{m.icon}</span></div><div className="metric-value">{m.value}</div><div className="metric-note">{m.note}</div></article>)}</section>
    <section className="content-grid">
      <div className="panel"><div className="panel-heading"><div><h2>Needs your attention</h2><p>A short list of things to take care of.</p></div><span className="attention-count">3 items</span></div>
        <Attention icon={<AlertCircle/>} tone="red" title="Order due today" detail="Resin nameplate · Aarav Mehta"/>
        <Attention icon={<CreditCard/>} tone="amber" title="Payment pending" detail="₹1,200 balance · Aarav Mehta"/>
        <Attention icon={<Bell/>} tone="violet" title="Follow-up reminder" detail="Confirm design details · Meera Singh"/>
      </div>
      <div className="panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Jump back into your workflow.</p></div></div>
        <button className="quick-action" onClick={onOrders}><span className="quick-icon lavender"><Plus/></span><span><strong>Create an order</strong><small>Add a new customer request</small></span><ChevronRight/></button>
        <button className="quick-action"><span className="quick-icon peach"><Users/></span><span><strong>Add a customer</strong><small>Save customer details</small></span><ChevronRight/></button>
        <button className="quick-action"><span className="quick-icon mint"><Check/></span><span><strong>View follow-ups</strong><small>See what needs a reply</small></span><ChevronRight/></button>
      </div>
    </section>
    <section className="panel orders-panel"><div className="panel-heading"><div><h2>Upcoming orders</h2><p>Keep an eye on what’s moving next.</p></div><button className="text-button" onClick={onOrders}>View all orders <ChevronRight size={15}/></button></div><OrderTable/></section>
    <p className="demo-note">Preview workspace · Sample records shown for design testing</p>
  </>;
}
function Attention({ icon, tone, title, detail }: { icon: ReactNode; tone: string; title: string; detail: string }) {
  return <div className="attention-item"><span className={`attention-icon ${tone}`}>{icon}</span><span className="attention-copy"><strong>{title}</strong><small>{detail}</small></span><ChevronRight size={15}/></div>;
}
function OrderTable() {
  return <div className="table-wrap"><table><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>DELIVERY</th><th>PAYMENT</th><th>STATUS</th></tr></thead><tbody>{orders.map(o => <tr key={o.id}><td><strong className="order-id">{o.id}</strong><small>{o.item}</small></td><td>{o.customer}</td><td className={o.due === "Today" ? "due-today" : ""}>{o.due}</td><td><strong>{money(o.paid)}</strong><small>of {money(o.total)}</small></td><td><span className={`status-pill ${o.tone}`}>{o.status}</span></td></tr>)}</tbody></table></div>;
}
function OrdersPage() {
  return <><div className="page-heading"><div><div className="eyebrow">YOUR WORKLOAD</div><h1>Orders</h1><p>Every promise to a customer, in one place.</p></div><button className="primary-button"><Plus size={17}/> Add new order</button></div><div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search orders or customers..." aria-label="Search orders"/></div><button className="filter-button">All orders <ChevronRight size={14}/></button></div><section className="panel orders-panel"><div className="panel-heading"><div><h2>All orders</h2><p>3 sample orders</p></div></div><OrderTable/></section><p className="demo-note">Sample records only. Order creation and persistence come in the next build stage.</p></>;
}
