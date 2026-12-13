import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Bell, CalendarDays, ChevronRight, Clock3, Home, LogOut, Menu, Plus, Search, Settings, ShoppingBag, Users, Wallet, Pencil, Trash2, X } from "lucide-react";

type Page = "Today" | "Orders" | "Customers" | "More";
type Customer = { id: string; name: string; phone: string | null; instagram_handle: string | null; notes: string | null; created_at: string };
type CustomerDraft = { name: string; phone: string; instagram_handle: string; notes: string };
const emptyDraft: CustomerDraft = { name: "", phone: "", instagram_handle: "", notes: "" };

export function DashboardApp({ onSignOut, client, businessId, businessName }: { onSignOut: () => void; client: SupabaseClient; businessId: string; businessName: string }) {
  const [page, setPage] = useState<Page>("Today");
  const [menu, setMenu] = useState(false);
  const nav = [{ label: "Today" as Page, icon: Home }, { label: "Orders" as Page, icon: ShoppingBag }, { label: "Customers" as Page, icon: Users }, { label: "More" as Page, icon: Menu }];
  return <div className="app-shell">
    <aside className={`sidebar ${menu ? "sidebar-open" : ""}`}>
      <a className="brand" href="#" onClick={e => { e.preventDefault(); setPage("Today"); }}><span className="brand-mark">D</span>DueDesk</a>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">{nav.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${page === label ? "active" : ""}`} onClick={() => { setPage(label); setMenu(false); }}><Icon size={18}/><span>{label}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon">?</span><div><strong>Need a hand?</strong><p>Get help using DueDesk.</p></div><ChevronRight size={16}/></div><div className="profile-switch"><span className="avatar">{businessName.slice(0,1).toUpperCase()}</span><span><strong>{businessName}</strong><small>Private workspace</small></span><Settings size={17}/></div></div>
    </aside>
    {menu && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMenu(false)}/>}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={19}/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/><strong>{page}</strong></div><div className="topbar-actions"><span className="today-date"><CalendarDays size={15}/>{new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(new Date())}</span><button className="icon-button notification" aria-label="Notifications"><Bell size={18}/></button><button className="icon-button" onClick={onSignOut} aria-label="Sign out" title="Sign out"><LogOut size={17}/></button></div></header>
      <div className="page-content">
        {page === "Today" ? <Dashboard onCustomers={() => setPage("Customers")} onOrders={() => setPage("Orders")} businessName={businessName}/> : page === "Orders" ? <OrdersPage client={client} businessId={businessId}/> : page === "Customers" ? <CustomersPage client={client} businessId={businessId}/> : <div className="placeholder"><span className="placeholder-icon"><Settings/></span><div className="eyebrow">COMING NEXT</div><h1>Workspace settings</h1><p>Business profile, preferences, exports, and account settings will be added here.</p></div>}
      </div>
      <nav className="mobile-nav">{nav.map(({ label, icon: Icon }) => <button key={label} className={page === label ? "mobile-nav-item active" : "mobile-nav-item"} onClick={() => setPage(label)}><Icon size={19}/><span>{label}</span></button>)}</nav>
    </main>
  </div>;
}

function Dashboard({ onCustomers, onOrders, businessName }: { onCustomers: () => void; onOrders: () => void; businessName: string }) {
  const metrics = [{ title: "Active orders", value: "—", note: "Live order data coming next", icon: <ShoppingBag/> }, { title: "Due soon", value: "—", note: "Based on delivery dates", icon: <Clock3/> }, { title: "Pending payments", value: "—", note: "Calculated from payments", icon: <Wallet/> }, { title: "Follow-ups due", value: "—", note: "Your pending reminders", icon: <Bell/> }];
  return <>
    <div className="page-heading"><div><div className="eyebrow">YOUR WORKSPACE</div><h1>Welcome to <span>{businessName}</span></h1><p>Your business workspace is ready. Add your first real customer to get started.</p></div><button className="primary-button" onClick={onCustomers}><Plus size={17}/> Add customer</button></div>
    <section className="metric-grid">{metrics.map(m => <article className="metric-card" key={m.title}><div className="metric-top"><span>{m.title}</span><span className="metric-icon">{m.icon}</span></div><div className="metric-value">{m.value}</div><div className="metric-note">{m.note}</div></article>)}</section>
    <section className="content-grid">
      <div className="panel"><div className="panel-heading"><div><h2>Your workspace is ready</h2><p>Start with the people who place orders.</p></div><span className="attention-count">Getting started</span></div>
        <div className="attention-item"><span className="attention-icon violet"><Users size={17}/></span><span className="attention-copy"><strong>Add your first customer</strong><small>Save their contact details once, then link orders to them.</small></span><ChevronRight size={15}/></div>
        <div className="attention-item"><span className="attention-icon amber"><ShoppingBag size={17}/></span><span className="attention-copy"><strong>Record an order</strong><small>Order creation will be the next build stage.</small></span><ChevronRight size={15}/></div>
      </div>
      <div className="panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Start managing your customer records.</p></div></div>
        <button className="quick-action" onClick={onCustomers}><span className="quick-icon lavender"><Plus/></span><span><strong>Add a customer</strong><small>Save a new customer record</small></span><ChevronRight/></button>
        <button className="quick-action" onClick={onCustomers}><span className="quick-icon peach"><Users/></span><span><strong>View customers</strong><small>Search and manage your contacts</small></span><ChevronRight/></button>
        <button className="quick-action" onClick={onOrders}><span className="quick-icon mint"><ShoppingBag/></span><span><strong>View orders</strong><small>Order management is next</small></span><ChevronRight/></button>
      </div>
    </section>
    <section className="panel orders-panel"><div className="panel-heading"><div><h2>Orders</h2><p>No live orders yet.</p></div><button className="text-button" onClick={onOrders}>Open orders <ChevronRight size={15}/></button></div><div className="empty-state"><ShoppingBag size={23}/><strong>Your real orders will appear here.</strong><span>We’ll connect order creation after customers.</span></div></section>
  </>;
}

function CustomersPage({ client, businessId }: { client: SupabaseClient; businessId: string }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [draft, setDraft] = useState<CustomerDraft>(emptyDraft);

  async function loadCustomers() {
    setLoading(true);
    setError("");
    const { data, error: queryError } = await client.from("customers").select("id,name,phone,instagram_handle,notes,created_at").eq("business_id", businessId).order("created_at", { ascending: false });
    if (queryError) setError(queryError.message);
    else setCustomers((data ?? []) as Customer[]);
    setLoading(false);
  }
  useEffect(() => { void loadCustomers(); }, [businessId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(c => [c.name, c.phone ?? "", c.instagram_handle ?? ""].some(v => v.toLowerCase().includes(q)));
  }, [customers, search]);

  function openAdd() { setEditing(null); setDraft(emptyDraft); setError(""); setNotice(""); setModalOpen(true); }
  function openEdit(customer: Customer) {
    setEditing(customer);
    setDraft({ name: customer.name, phone: customer.phone ?? "", instagram_handle: customer.instagram_handle ?? "", notes: customer.notes ?? "" });
    setError(""); setNotice(""); setModalOpen(true);
  }
  async function saveCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) { setError("Customer name is required."); return; }
    setSaving(true); setError("");
    const payload = { name, phone: draft.phone.trim() || null, instagram_handle: draft.instagram_handle.trim().replace(/^@/, "") || null, notes: draft.notes.trim() || null };
    const result = editing
      ? await client.from("customers").update(payload).eq("id", editing.id).eq("business_id", businessId)
      : await client.from("customers").insert({ ...payload, business_id: businessId });
    if (result.error) setError(result.error.message);
    else {
      setModalOpen(false);
      setNotice(editing ? "Customer updated." : "Customer added.");
      await loadCustomers();
    }
    setSaving(false);
  }
  async function deleteCustomer(customer: Customer) {
    if (!window.confirm(`Delete ${customer.name}? This cannot be undone.`)) return;
    setError(""); setNotice("");
    const { error: deleteError } = await client.from("customers").delete().eq("id", customer.id).eq("business_id", businessId);
    if (deleteError) setError(deleteError.message);
    else { setNotice("Customer deleted."); await loadCustomers(); }
  }

  return <>
    <div className="page-heading"><div><div className="eyebrow">YOUR CONTACTS</div><h1>Customers</h1><p>Keep customer details together, ready for their next order.</p></div><button className="primary-button" onClick={openAdd}><Plus size={17}/> Add customer</button></div>
    <div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, phone or Instagram..." aria-label="Search customers"/></div><span className="customer-total">{customers.length} {customers.length === 1 ? "customer" : "customers"}</span></div>
    {error && <p className="inline-error" role="alert">{error}</p>}
    {notice && <p className="inline-success" role="status">{notice}</p>}
    <section className="panel customer-panel">
      <div className="panel-heading"><div><h2>All customers</h2><p>{loading ? "Loading your customer records…" : `${filtered.length} shown · Saved to your private workspace`}</p></div></div>
      {loading ? <div className="empty-state">Loading customers…</div> : filtered.length === 0 ? <div className="empty-state"><Users size={24}/><strong>{search ? "No matching customers" : "No customers yet"}</strong><span>{search ? "Try another name or contact detail." : "Add your first customer. Their details will be saved to your account."}</span>{!search && <button className="primary-button" onClick={openAdd}><Plus size={16}/> Add first customer</button>}</div> :
        <div className="customer-list">{filtered.map(customer => <article className="customer-row" key={customer.id}><span className="customer-avatar">{customer.name.trim().slice(0,1).toUpperCase()}</span><div className="customer-main"><strong>{customer.name}</strong><small>{[customer.phone, customer.instagram_handle ? "@" + customer.instagram_handle : null].filter(Boolean).join(" · ") || "No contact details added"}</small>{customer.notes && <p>{customer.notes}</p>}</div><div className="customer-actions"><button className="icon-button" onClick={() => openEdit(customer)} aria-label={`Edit ${customer.name}`} title="Edit"><Pencil size={15}/></button><button className="icon-button danger-action" onClick={() => void deleteCustomer(customer)} aria-label={`Delete ${customer.name}`} title="Delete"><Trash2 size={15}/></button></div></article>)}</div>}
    </section>
    {modalOpen && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setModalOpen(false); }}><section className="customer-modal" role="dialog" aria-modal="true" aria-labelledby="customer-modal-title"><div className="modal-heading"><div><div className="eyebrow">{editing ? "UPDATE CONTACT" : "NEW CONTACT"}</div><h2 id="customer-modal-title">{editing ? "Edit customer" : "Add customer"}</h2></div><button className="icon-button" onClick={() => setModalOpen(false)} aria-label="Close"><X size={18}/></button></div><form className="customer-form" onSubmit={saveCustomer}><label>Customer name *<input autoFocus value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Priya Sharma" maxLength={120} required/></label><label>Phone number<input type="tel" value={draft.phone} onChange={e => setDraft({ ...draft, phone: e.target.value })} placeholder="e.g. 98765 43210" maxLength={30}/></label><label>Instagram username<input value={draft.instagram_handle} onChange={e => setDraft({ ...draft, instagram_handle: e.target.value })} placeholder="@username" maxLength={80}/></label><label>Notes <span className="optional-label">Optional</span><textarea value={draft.notes} onChange={e => setDraft({ ...draft, notes: e.target.value })} placeholder="Any useful details about this customer…" rows={3} maxLength={1000}/></label>{error && <p className="auth-error" role="alert">{error}</p>}<div className="modal-actions"><button type="button" className="filter-button" onClick={() => setModalOpen(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Save customer"}</button></div></form></section></div>}
  </>;
}

type OrderRow = { id: string; order_number: string; customer_id: string; product_name: string; description: string | null; specifications: string | null; status: "new_enquiry" | "confirmed" | "in_progress" | "ready" | "delivered" | "cancelled"; delivery_date: string | null; total_amount: number | string; created_at: string };
type OrderDraft = { customer_id: string; product_name: string; description: string; specifications: string; delivery_date: string; total_amount: string; advance_amount: string; payment_method: string };
const emptyOrderDraft: OrderDraft = { customer_id: "", product_name: "", description: "", specifications: "", delivery_date: "", total_amount: "", advance_amount: "", payment_method: "upi" };
const orderStatuses: OrderRow["status"][] = ["new_enquiry", "confirmed", "in_progress", "ready", "delivered", "cancelled"];
const statusLabels: Record<OrderRow["status"], string> = { new_enquiry: "New enquiry", confirmed: "Confirmed", in_progress: "In progress", ready: "Ready", delivered: "Delivered", cancelled: "Cancelled" };
type OrderCustomer = { id: string; name: string };

function OrdersPage({ client, businessId }: { client: SupabaseClient; businessId: string }) {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [customers, setCustomers] = useState<OrderCustomer[]>([]);
  const [payments, setPayments] = useState<Record<string, number>>({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<OrderDraft>(emptyOrderDraft);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadOrders() {
    setLoading(true); setError("");
    const [orderResult, customerResult, paymentResult] = await Promise.all([
      client.from("orders").select("id,order_number,customer_id,product_name,description,specifications,status,delivery_date,total_amount,created_at").eq("business_id", businessId).order("created_at", { ascending: false }),
      client.from("customers").select("id,name").eq("business_id", businessId).order("name", { ascending: true }),
      client.from("payments").select("order_id,amount").eq("business_id", businessId)
    ]);
    if (orderResult.error) setError(orderResult.error.message); else setOrders((orderResult.data ?? []) as OrderRow[]);
    if (customerResult.error) setError(customerResult.error.message); else setCustomers((customerResult.data ?? []) as OrderCustomer[]);
    if (paymentResult.error) setError(paymentResult.error.message);
    else {
      const totals: Record<string, number> = {};
      for (const payment of paymentResult.data ?? []) totals[payment.order_id] = (totals[payment.order_id] ?? 0) + Number(payment.amount);
      setPayments(totals);
    }
    setLoading(false);
  }
  useEffect(() => { void loadOrders(); }, [businessId]);
  const customerNames = useMemo(() => Object.fromEntries(customers.map(c => [c.id, c.name])) as Record<string, string>, [customers]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter(order => (filter === "all" || order.status === filter) && (!q || [order.order_number, order.product_name, customerNames[order.customer_id] ?? ""].some(v => v.toLowerCase().includes(q))));
  }, [orders, filter, search, customerNames]);

  function openAdd() { setDraft({ ...emptyOrderDraft, customer_id: customers[0]?.id ?? "" }); setError(""); setNotice(""); setModalOpen(true); }
  async function saveOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const total = Number(draft.total_amount);
    const advance = draft.advance_amount.trim() ? Number(draft.advance_amount) : 0;
    if (!draft.customer_id) { setError("Choose a customer first."); return; }
    if (!draft.product_name.trim()) { setError("Product or order name is required."); return; }
    if (!Number.isFinite(total) || total < 0) { setError("Enter a valid total amount."); return; }
    if (!Number.isFinite(advance) || advance < 0 || advance > total) { setError("Advance must be between zero and the total amount."); return; }
    setSaving(true); setError("");
    const orderNumber = "DD-" + new Date().toISOString().slice(2,10).replaceAll("-","") + "-" + Math.random().toString(36).slice(2,6).toUpperCase();
    const { data: created, error: insertError } = await client.from("orders").insert({
      business_id: businessId, customer_id: draft.customer_id, order_number: orderNumber,
      product_name: draft.product_name.trim(), description: draft.description.trim() || null,
      specifications: draft.specifications.trim() || null, delivery_date: draft.delivery_date || null,
      total_amount: total, status: "confirmed"
    }).select("id").single();
    if (insertError || !created) { setError(insertError?.message ?? "Could not create the order."); setSaving(false); return; }
    if (advance > 0) {
      const { error: paymentError } = await client.from("payments").insert({ business_id: businessId, order_id: created.id, amount: advance, payment_method: draft.payment_method, note: "Initial advance" });
      if (paymentError) {
        await client.from("orders").delete().eq("id", created.id).eq("business_id", businessId);
        setError("The order could not be completed because its advance payment was not saved. Please try again. " + paymentError.message);
        setSaving(false); return;
      }
    }
    setModalOpen(false); setNotice("Order created and saved."); setSaving(false); await loadOrders();
  }
  async function changeStatus(order: OrderRow, status: OrderRow["status"]) {
    setError(""); setNotice("");
    const { error: updateError } = await client.from("orders").update({ status }).eq("id", order.id).eq("business_id", businessId);
    if (updateError) setError(updateError.message); else { setNotice("Order status updated."); await loadOrders(); }
  }
  async function deleteOrder(order: OrderRow) {
    if (!window.confirm("Delete order " + order.order_number + "? Its payment records and attachments will also be deleted.")) return;
    const { error: deleteError } = await client.from("orders").delete().eq("id", order.id).eq("business_id", businessId);
    if (deleteError) setError(deleteError.message); else { setNotice("Order deleted."); await loadOrders(); }
  }

  return <>
    <div className="page-heading"><div><div className="eyebrow">YOUR WORKLOAD</div><h1>Orders</h1><p>Every promise to a customer, in one place.</p></div><button className="primary-button" onClick={openAdd} disabled={customers.length === 0}><Plus size={17}/> Add order</button></div>
    {customers.length === 0 && !loading && <p className="inline-error">Add a customer before creating an order.</p>}
    <div className="toolbar order-toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order, product or customer..." aria-label="Search orders"/></div><select className="filter-button" value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter orders"><option value="all">All statuses</option>{orderStatuses.map(s => <option key={s} value={s}>{statusLabels[s]}</option>)}</select></div>
    {error && <p className="inline-error" role="alert">{error}</p>}{notice && <p className="inline-success" role="status">{notice}</p>}
    <section className="panel orders-panel"><div className="panel-heading"><div><h2>All orders</h2><p>{loading ? "Loading your orders…" : filtered.length + " shown · " + orders.length + " total"}</p></div></div>
      {loading ? <div className="empty-state">Loading orders…</div> : filtered.length === 0 ? <div className="empty-state"><ShoppingBag size={24}/><strong>{search || filter !== "all" ? "No matching orders" : "No orders yet"}</strong><span>{search || filter !== "all" ? "Try a different search or status." : "Create an order and it will appear here."}</span>{orders.length === 0 && customers.length > 0 && <button className="primary-button" onClick={openAdd}><Plus size={16}/> Add first order</button>}</div> :
      <div className="order-list">{filtered.map(order => {
        const paid = payments[order.id] ?? 0; const total = Number(order.total_amount); const balance = Math.max(0, total - paid);
        const statusClass = order.status === "delivered" ? "green" : order.status === "cancelled" ? "neutral" : order.status === "ready" ? "blue" : "violet";
        return <article className="order-card" key={order.id}>
          <div className="order-card-main"><div><span className="order-id">{order.order_number}</span><h3>{order.product_name}</h3><p>{customerNames[order.customer_id] ?? "Customer"}{order.delivery_date ? " · Due " + new Date(order.delivery_date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""}</p></div><span className={"status-pill " + statusClass}>{statusLabels[order.status]}</span></div>
          <div className="order-card-bottom"><div className="order-money"><span>Total <strong>₹{total.toLocaleString("en-IN")}</strong></span><span>Paid <strong>₹{paid.toLocaleString("en-IN")}</strong></span><span>Due <strong className={balance > 0 ? "money-due" : ""}>₹{balance.toLocaleString("en-IN")}</strong></span></div><div className="order-controls"><label className="status-control">Status<select value={order.status} onChange={e => void changeStatus(order, e.target.value as OrderRow["status"])}>{orderStatuses.map(s => <option key={s} value={s}>{statusLabels[s]}</option>)}</select></label><button className="icon-button danger-action" onClick={() => void deleteOrder(order)} aria-label={"Delete " + order.order_number} title="Delete order"><Trash2 size={15}/></button></div></div>
          {order.description && <p className="order-description">{order.description}</p>}
        </article>;
      })}</div>}
    </section>
    {modalOpen && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setModalOpen(false); }}><section className="customer-modal order-modal" role="dialog" aria-modal="true" aria-labelledby="order-modal-title"><div className="modal-heading"><div><div className="eyebrow">NEW WORK</div><h2 id="order-modal-title">Create order</h2></div><button className="icon-button" onClick={() => setModalOpen(false)} aria-label="Close"><X size={18}/></button></div>
      <form className="customer-form" onSubmit={saveOrder}>
        <label>Customer *<select required value={draft.customer_id} onChange={e => setDraft({ ...draft, customer_id: e.target.value })}><option value="">Choose customer</option>{customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Product / order name *<input autoFocus required maxLength={180} value={draft.product_name} onChange={e => setDraft({ ...draft, product_name: e.target.value })} placeholder="e.g. Custom crochet bouquet"/></label>
        <label>Order description <span className="optional-label">Optional</span><textarea rows={2} maxLength={2000} value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} placeholder="What has the customer ordered?"/></label>
        <label>Specifications <span className="optional-label">Optional</span><textarea rows={2} maxLength={3000} value={draft.specifications} onChange={e => setDraft({ ...draft, specifications: e.target.value })} placeholder="Colour, size, design, custom details…"/></label>
        <div className="order-form-grid"><label>Total amount (₹) *<input required type="number" min="0" step="0.01" value={draft.total_amount} onChange={e => setDraft({ ...draft, total_amount: e.target.value })} placeholder="0.00"/></label><label>Advance received (₹)<input type="number" min="0" step="0.01" value={draft.advance_amount} onChange={e => setDraft({ ...draft, advance_amount: e.target.value })} placeholder="0.00"/></label></div>
        {Number(draft.advance_amount) > 0 && <label>Advance payment method<select value={draft.payment_method} onChange={e => setDraft({ ...draft, payment_method: e.target.value })}><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="other">Other</option></select></label>}
        <label>Delivery date <span className="optional-label">Optional</span><input type="date" value={draft.delivery_date} onChange={e => setDraft({ ...draft, delivery_date: e.target.value })}/></label>
        <p className="order-form-note">The order starts as Confirmed. Any advance entered here is saved as a payment record, so the remaining amount is calculated automatically.</p>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <div className="modal-actions"><button type="button" className="filter-button" onClick={() => setModalOpen(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? "Saving…" : "Create order"}</button></div>
      </form></section></div>}
  </>;
}
