import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { BrowserRouter, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  Archive, BarChart3, Bell, Boxes, ChevronDown, ChevronLeft, ChevronRight,
  CircleDollarSign, ClipboardList, Command, Download, LayoutDashboard, Menu,
  Moon, MoreHorizontal, Package, PackagePlus, Search, Settings, ShoppingCart,
  Store, Sun, Truck, UserRound, Users, Warehouse as WarehouseIcon, X,
  ArrowDownRight, ArrowUpRight, CreditCard, ReceiptText, Activity, Bot,
  Plus, SlidersHorizontal, RefreshCw, LogOut, Building2, Undo2
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import { jsPDF } from 'jspdf'
import { useStore } from './store'
import type { Product } from './types'
import './index.css'

const formatINR = (value: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)

const navGroups = [
  { title: 'Overview', items: [['Dashboard', '/dashboard', LayoutDashboard], ['Live Activity', '/activity', Activity]] },
  { title: 'Inventory', items: [['Products', '/products', Package], ['Stock Management', '/inventory', Boxes], ['Stock Movements', '/movements', ClipboardList], ['Warehouses', '/warehouses', WarehouseIcon], ['Stock Transfers', '/transfers', Truck]] },
  { title: 'Purchases', items: [['Purchase Orders', '/purchases', PackagePlus], ['Suppliers', '/suppliers', Building2]] },
  { title: 'Sales', items: [['Sales Orders', '/sales', ShoppingCart], ['Point of Sale', '/pos', Store], ['Customers', '/customers', Users], ['Invoices', '/invoices', ReceiptText], ['Returns', '/returns', Undo2]] },
  { title: 'Finance', items: [['Payments', '/payments', CreditCard], ['Expenses', '/expenses', CircleDollarSign], ['Reports', '/reports', BarChart3]] },
  { title: 'Intelligence', items: [['Inventory Assistant', '/assistant', Bot], ['Analytics', '/analytics', BarChart3]] },
  { title: 'Administration', items: [['Notifications', '/notifications', Bell], ['Settings', '/settings', Settings]] },
] as const

function AppShell() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('stockflow-theme') === 'dark')
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const state = useStore()

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('stockflow-theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase()) {
        if (event.key.toLowerCase() === 'k') {
          event.preventDefault()
          setSearchOpen(true)
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.addEventListener('keydown', handler)
  }, [])

  const pathLabel = location.pathname === '/dashboard' ? 'Dashboard' : location.pathname.slice(1).replace(/(^|-)(\w)/g, (_, _h, c: string) => c.toUpperCase())
  const searchResults = useMemo(() => {
    if (!search.trim()) return []
    const term = search.toLowerCase()
    const products = state.products.filter(p => p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)).slice(0, 5).map(p => ({ label: p.name, sub: p.sku, path: '/products' }))
    const customers = state.customers.filter(c => c.name.toLowerCase().includes(term)).slice(0, 3).map(c => ({ label: c.name, sub: c.company, path: '/customers' }))
    const pages = (navGroups as readonly any[]).flatMap(g => g.items).filter((item: any[]) => item[0].toLowerCase().includes(term)).slice(0, 5).map((item: any[]) => ({ label: item[0], sub: 'Application page', path: item[1] }))
    return [...pages, ...products, ...customers]
  }, [search, state])

  const logout = () => {
    localStorage.removeItem('stockflow-session')
    navigate('/login')
  }

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      {mobileOpen && <button className="drawer-backdrop" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Boxes size={21} /></div>
          {!collapsed && <span>Stock<span>Flow</span></span>}
          <button className="collapse-btn" onClick={() => setCollapsed(v => !v)} aria-label="Collapse sidebar"><ChevronLeft size={16} /></button>
        </div>
        <nav className="nav-scroll">
          {navGroups.map(group => (
            <div className="nav-group" key={group.title}>
              {!collapsed && <div className="nav-title">{group.title}</div>}
              {group.items.map(([label, path, Icon]) => (
                <NavLink key={path} to={path} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title={collapsed ? label : undefined}>
                  <Icon size={18} /><span>{label}</span>
                  {label === 'Notifications' && <b className="nav-badge">4</b>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="usage-row"><span>Storage</span><strong>68%</strong></div>
          <div className="usage-track"><i /></div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <button className="global-search" onClick={() => setSearchOpen(true)}>
            <Search size={17} /><span>Search anything...</span><kbd><Command size={12} /> K</kbd>
          </button>
          <div className="top-actions">
            <button className="icon-button" onClick={() => setDark(v => !v)} aria-label="Toggle theme">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="icon-button notification-button" onClick={() => navigate('/notifications')} aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="profile-wrap">
              <button className="profile-button" onClick={() => setProfileOpen(v => !v)}>
                <div className="avatar">AK</div><div className="profile-copy"><strong>Arjun Kapoor</strong><span>Administrator</span></div><ChevronDown size={15} />
              </button>
              {profileOpen && <div className="profile-menu">
                <button onClick={() => navigate('/settings')}><UserRound size={16} /> Profile settings</button>
                <button onClick={logout}><LogOut size={16} /> Log out</button>
              </div>}
            </div>
          </div>
        </header>
        <div className="breadcrumbs"><span>StockFlow</span><ChevronRight size={13} /><strong>{pathLabel}</strong></div>
        <div className="content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/movements" element={<GenericTable title="Stock Movements" type="movements" />} />
            <Route path="/warehouses" element={<WarehousesPage />} />
            <Route path="/transfers" element={<StockTransfersPage />} />
            <Route path="/purchases" element={<OrdersPage kind="purchases" />} />
            <Route path="/suppliers" element={<GenericTable title="Suppliers" type="suppliers" />} />
            <Route path="/sales" element={<OrdersPage kind="sales" />} />
            <Route path="/pos" element={<PosPage />} />
            <Route path="/customers" element={<GenericTable title="Customers" type="customers" />} />
            <Route path="/invoices" element={<GenericTable title="Invoices" type="invoices" />} />
            <Route path="/returns" element={<GenericTable title="Returns" type="returns" />} />
            <Route path="/payments" element={<GenericTable title="Payments" type="payments" />} />
            <Route path="/expenses" element={<ExpensesPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/analytics" element={<Dashboard analytics />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/activity" element={<GenericTable title="Live Activity" type="activity" />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>
      {searchOpen && <div className="modal-backdrop" onMouseDown={() => setSearchOpen(false)}>
        <div className="command-palette" onMouseDown={e => e.stopPropagation()}>
          <div className="command-input"><Search size={19} /><input autoFocus placeholder="Search products, customers, pages..." value={search} onChange={e => setSearch(e.target.value)} /><button onClick={() => setSearchOpen(false)}><X size={18} /></button></div>
          <div className="command-results">
            {!search && <div className="command-empty">Start typing to search your workspace</div>}
            {searchResults.map((result, i) => <button key={`${result.path}-${i}`} onClick={() => { navigate(result.path); setSearchOpen(false); setSearch('') }}><div className="result-icon"><Search size={15} /></div><div><strong>{result.label}</strong><span>{result.sub}</span></div><ChevronRight size={16} /></button>)}
          </div>
        </div>
      </div>}
    </div>
  )
}

function PageHeader({ title, subtitle, action, onAction }: { title: string; subtitle?: string; action?: string; onAction?: () => void }) {
  return <div className="page-header"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action && <button className="primary-button" onClick={onAction}><Plus size={17} />{action}</button>}</div>
}

function Dashboard({ analytics = false }: { analytics?: boolean }) {
  const s = useStore()
  const [range, setRange] = useState('Last 30 days')
  const stockUnits = s.products.reduce((a, p) => a + p.quantity, 0)
  const valuation = s.products.reduce((a, p) => a + p.quantity * p.purchasePrice, 0)
  const revenue = s.sales.filter(o => o.status !== 'Cancelled').reduce((a, o) => a + o.amount, 0)
  const expenses = 2840000
  const profit = revenue - valuation * 0.42 - expenses
  const kpis = [
    ['Total products', s.products.length.toLocaleString(), '+8.2%', Package, 'text-indigo'],
    ['Stock units', stockUnits.toLocaleString(), '+12.4%', Boxes, 'text-blue'],
    ['Inventory value', formatINR(valuation), '+5.7%', CircleDollarSign, 'text-violet'],
    ['Total revenue', formatINR(revenue), '+18.2%', BarChart3, 'text-emerald'],
    ['Gross profit', formatINR(profit), '+10.6%', ArrowUpRight, 'text-green'],
    ['Low stock', s.products.filter(p => p.status === 'Low Stock').length.toString(), '-3.1%', Archive, 'text-amber'],
  ]
  const monthly = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((month, i) => ({
    month, sales: 380000 + i * 85000 + (i % 3) * 42000, expenses: 210000 + i * 38000,
  }))
  const categoryData = [...new Set(s.products.map(p => p.category))].slice(0, 6).map((category, i) => ({
    name: category, value: s.products.filter(p => p.category === category).reduce((n, p) => n + p.quantity, 0), color: ['#4f46e5','#06b6d4','#10b981','#f59e0b','#ec4899','#8b5cf6'][i],
  }))
  const warehouseData = s.warehouses.map(w => ({ name: w.code, stock: s.products.filter(p => p.warehouse === w.name).reduce((n, p) => n + p.quantity, 0) }))

  return <>
    <PageHeader title={analytics ? 'Analytics' : 'Dashboard'} subtitle={`Here’s what’s happening across your inventory today.`} />
    <div className="dashboard-toolbar">
      <div className="segmented">{['Today','Yesterday','7 days','30 days','This year'].map(v => <button key={v} className={range === (v === '30 days' ? 'Last 30 days' : v) ? 'active' : ''} onClick={() => setRange(v === '30 days' ? 'Last 30 days' : v)}>{v}</button>)}</div>
      <button className="secondary-button" onClick={() => setRange('Custom date')}><SlidersHorizontal size={15} /> Filter</button>
    </div>
    <div className="kpi-grid">
      {kpis.map(([label, value, change, Icon, color]) => <div className="kpi-card" key={label as string}>
        <div className="kpi-top"><div className={`kpi-icon ${color}`}>{Icon && <Icon size={18} />}</div><button><MoreHorizontal size={17} /></button></div>
        <span className="kpi-label">{label as string}</span><strong className="kpi-value">{value as string}</strong>
        <div className="kpi-change"><span className={String(change).startsWith('-') ? 'negative' : ''}>{String(change).startsWith('-') ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}{change as string}</span><small>vs previous period</small></div>
      </div>)}
    </div>
    <div className="chart-grid">
      <div className="panel chart-large">
        <div className="panel-header"><div><h3>Revenue overview</h3><p>Monthly revenue and expenses</p></div><button className="icon-button"><MoreHorizontal size={17} /></button></div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={monthly} margin={{ top: 10, right: 5, left: -15, bottom: 0 }}>
            <defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#635bff" stopOpacity={0.18}/><stop offset="95%" stopColor="#635bff" stopOpacity={0}/></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} tickFormatter={v => `₹${v / 100000}L`} />
            <Tooltip formatter={(v) => formatINR(Number(v || 0))} contentStyle={{ borderRadius: 10, border: '1px solid var(--border)' }} />
            <Area type="monotone" dataKey="sales" stroke="#635bff" strokeWidth={2.5} fill="url(#salesFill)" />
            <Line type="monotone" dataKey="expenses" stroke="#f59e0b" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="panel">
        <div className="panel-header"><div><h3>Stock distribution</h3><p>By product category</p></div></div>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart><Pie data={categoryData} dataKey="value" innerRadius={58} outerRadius={82} paddingAngle={3}>{categoryData.map(d => <Cell key={d.name} fill={d.color}/>)}</Pie><Tooltip /></PieChart>
        </ResponsiveContainer>
        <div className="legend">{categoryData.slice(0, 4).map(d => <span key={d.name}><i style={{ background: d.color }}/>{d.name}</span>)}</div>
      </div>
    </div>
    <div className="bottom-grid">
      <div className="panel">
        <div className="panel-header"><div><h3>Recent sales</h3><p>Latest customer orders</p></div><button className="text-button" onClick={() => location.assign('/sales')}>View all</button></div>
        <div className="simple-table">{s.sales.slice(0, 5).map(order => <div className="simple-row" key={order.id}><div className="order-icon"><ShoppingCart size={16}/></div><div><strong>{order.id}</strong><span>{order.customer}</span></div><span className={`status ${order.status.toLowerCase().replace(' ', '-')}`}>{order.status}</span><strong>{formatINR(order.amount)}</strong></div>)}</div>
      </div>
      <div className="panel">
        <div className="panel-header"><div><h3>Warehouse stock</h3><p>Available units by location</p></div></div>
        <ResponsiveContainer width="100%" height={220}><BarChart data={warehouseData} layout="vertical" margin={{ left: 10 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--chart-grid)"/><XAxis type="number" hide/><YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }}/><Tooltip/><Bar dataKey="stock" fill="#635bff" radius={[0,5,5,0]} barSize={16}/></BarChart></ResponsiveContainer>
      </div>
    </div>
  </>
}

function ProductsPage() {
  const s = useStore()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [view, setView] = useState<'table' | 'grid'>('table')
  const [page, setPage] = useState(1)
  const categories = ['All categories', ...new Set(s.products.map(p => p.category))]
  const filtered = s.products.filter(p => (category === 'All categories' || p.category === category) && (`${p.name} ${p.sku}`.toLowerCase()).includes(query.toLowerCase()))
  const pageSize = 8
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const openEdit = (p: Product) => { setEditing(p); setModal(true) }
  const exportCsv = () => {
    const header = 'Name,SKU,Category,Quantity,Selling Price\n'
    const csv = header + filtered.map(p => `"${p.name}",${p.sku},${p.category},${p.quantity},${p.sellingPrice}`).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a'); a.href = url; a.download = 'stockflow-products.csv'; a.click(); URL.revokeObjectURL(url)
  }
  const saveProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fd = new FormData(event.currentTarget)
    const quantity = Number(fd.get('quantity'))
    const purchasePrice = Number(fd.get('purchasePrice'))
    const sellingPrice = Number(fd.get('sellingPrice'))
    const base = {
      name: String(fd.get('name')), sku: editing?.sku || `SF-${String(Date.now()).slice(-6)}`,
      category: String(fd.get('category')), brand: 'StockFlow', purchasePrice, sellingPrice, gst: 18,
      quantity, reserved: editing?.reserved || 0, warehouse: String(fd.get('warehouse')),
      supplier: editing?.supplier || s.suppliers[0]?.company || '', reorderLevel: Number(fd.get('reorder')),
      status: (quantity === 0 ? 'Out of Stock' : quantity <= Number(fd.get('reorder')) ? 'Low Stock' : 'In Stock') as Product['status'],
      image: editing?.image || `https://picsum.photos/seed/${Date.now()}/120/120`,
    }
    if (editing) s.updateProduct({ ...editing, ...base }); else s.addProduct(base)
    setModal(false); setEditing(null)
  }
  return <>
    <PageHeader title="Products" subtitle={`${s.products.length} products across ${categories.length - 1} categories`} action="Add product" onAction={() => { setEditing(null); setModal(true) }} />
    <div className="panel table-panel">
      <div className="table-toolbar">
        <div className="table-search"><Search size={16}/><input value={query} onChange={e => { setQuery(e.target.value); setPage(1) }} placeholder="Search products or SKU..." /></div>
        <select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select>
        <button className="secondary-button" onClick={exportCsv}><Download size={16}/>Export CSV</button>
        <div className="view-toggle"><button className={view === 'table' ? 'active' : ''} onClick={() => setView('table')}><Menu size={16}/></button><button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')}><Boxes size={16}/></button></div>
      </div>
      {view === 'table' ? <div className="data-table-wrap"><table className="data-table"><thead><tr><th><input type="checkbox" /></th><th>Product</th><th>SKU</th><th>Category</th><th>Stock</th><th>Purchase</th><th>Selling</th><th>Status</th><th /></tr></thead>
        <tbody>{rows.map(p => <tr key={p.id}><td><input type="checkbox"/></td><td><div className="product-cell"><img src={p.image} alt="" onError={e => { e.currentTarget.style.visibility='hidden' }}/><div><strong>{p.name}</strong><span>{p.brand}</span></div></div></td><td><code>{p.sku}</code></td><td>{p.category}</td><td><strong>{p.quantity}</strong> <span className="muted">units</span></td><td>{formatINR(p.purchasePrice)}</td><td>{formatINR(p.sellingPrice)}</td><td><span className={`stock-status ${p.status.toLowerCase().replaceAll(' ', '-')}`}><i/>{p.status}</span></td><td><button className="row-menu" onClick={() => openEdit(p)}><MoreHorizontal size={17}/></button></td></tr>)}</tbody></table></div> :
        <div className="product-grid">{rows.map(p => <div className="product-card" key={p.id}><div className="product-image"><img src={p.image} alt={p.name}/><span className={`stock-status ${p.status.toLowerCase().replaceAll(' ', '-')}`}>{p.status}</span></div><h3>{p.name}</h3><p>{p.sku} · {p.category}</p><div><strong>{formatINR(p.sellingPrice)}</strong><span>{p.quantity} units</span></div><button onClick={() => openEdit(p)}>Edit product</button></div>)}</div>}
      <div className="pagination"><span>Showing {rows.length} of {filtered.length} products</span><div><button disabled={page === 1} onClick={() => setPage(p => p - 1)}><ChevronLeft size={16}/></button><b>{page}</b><button disabled={page * pageSize >= filtered.length} onClick={() => setPage(p => p + 1)}><ChevronRight size={16}/></button></div></div>
    </div>
    {modal && <div className="modal-backdrop" onMouseDown={() => setModal(false)}><form className="modal" onMouseDown={e => e.stopPropagation()} onSubmit={saveProduct}>
      <div className="modal-header"><div><h2>{editing ? 'Edit product' : 'Add new product'}</h2><p>{editing ? 'Update product details' : 'Create a product in your inventory'}</p></div><button type="button" onClick={() => setModal(false)}><X size={18}/></button></div>
      <div className="form-grid">
        <label className="full">Product name<input name="name" required defaultValue={editing?.name}/></label>
        <label>Category<select name="category" defaultValue={editing?.category || 'Electronics'}>{['Electronics','Clothing','Computer Accessories','Furniture','Groceries','Office Supplies','Home Appliances','Personal Care','Sports Equipment','Books','Hardware','Mobile Accessories'].map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Warehouse<select name="warehouse" defaultValue={editing?.warehouse || s.warehouses[0]?.name}>{s.warehouses.map(w => <option key={w.id}>{w.name}</option>)}</select></label>
        <label>Purchase price<input name="purchasePrice" type="number" min="0" required defaultValue={editing?.purchasePrice || 1000}/></label>
        <label>Selling price<input name="sellingPrice" type="number" min="0" required defaultValue={editing?.sellingPrice || 1500}/></label>
        <label>Quantity<input name="quantity" type="number" min="0" required defaultValue={editing?.quantity || 100}/></label>
        <label>Reorder level<input name="reorder" type="number" min="0" required defaultValue={editing?.reorderLevel || 20}/></label>
      </div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" type="submit">{editing ? 'Save changes' : 'Add product'}</button></div>
    </form></div>}
  </>
}

function InventoryPage() {
  const s = useStore()
  const [selected, setSelected] = useState(s.products[0]?.id || '')
  const [operation, setOperation] = useState('Add stock')
  const [quantity, setQuantity] = useState(10)
  const [reason, setReason] = useState('Manual stock adjustment')
  const product = s.products.find(p => p.id === selected)
  const submit = () => {
    if (!product) return
    const change = operation === 'Remove stock' || operation === 'Damaged stock' || operation === 'Expired stock' ? -quantity : quantity
    s.adjustStock(product.id, change, `${operation}: ${reason}`)
  }
  return <>
    <PageHeader title="Stock Management" subtitle="Perform inventory operations and maintain accurate stock levels" />
    <div className="inventory-layout">
      <div className="panel stock-operation">
        <div className="panel-header"><div><h3>Stock operation</h3><p>Update inventory quantities</p></div></div>
        <div className="form-grid">
          <label className="full">Product<select value={selected} onChange={e => setSelected(e.target.value)}>{s.products.map(p => <option value={p.id} key={p.id}>{p.name} — {p.sku}</option>)}</select></label>
          <label className="full">Operation<select value={operation} onChange={e => setOperation(e.target.value)}><option>Add stock</option><option>Remove stock</option><option>Adjust stock</option><option>Damaged stock</option><option>Expired stock</option><option>Reserve stock</option><option>Release reserved stock</option></select></label>
          <label>Quantity<input type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))}/></label>
          <label>Reference number<input defaultValue={`ADJ-${Date.now().toString().slice(-6)}`}/></label>
          <label className="full">Reason<textarea value={reason} onChange={e => setReason(e.target.value)}/></label>
        </div>
        <button className="primary-button full-width" onClick={submit}>Apply stock operation</button>
      </div>
      {product && <div className="panel selected-stock">
        <div className="stock-product"><img src={product.image} alt="" /><div><h3>{product.name}</h3><code>{product.sku}</code></div></div>
        <div className="stock-metrics"><div><span>Physical stock</span><strong>{product.quantity}</strong></div><div><span>Reserved</span><strong>{product.reserved}</strong></div><div><span>Available</span><strong>{product.quantity - product.reserved}</strong></div></div>
        <div className="reorder-info"><span>Reorder level</span><div className="usage-track"><i style={{ width: `${Math.min(100, (product.quantity / (product.reorderLevel * 3)) * 100)}%` }}/></div><strong>{product.reorderLevel} units</strong></div>
      </div>}
    </div>
  </>
}

function WarehousesPage() {
  const s = useStore()
  const [modal, setModal] = useState(false)
  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fd = new FormData(event.currentTarget)
    s.addWarehouse({ name: String(fd.get('name')), code: String(fd.get('code')), location: String(fd.get('location')), manager: String(fd.get('manager')), capacity: 50000, used: 12000, status: 'Operational' })
    setModal(false)
  }
  return <>
    <PageHeader title="Warehouses" subtitle="Manage locations, capacity and inventory distribution" action="Add warehouse" onAction={() => setModal(true)} />
    <div className="warehouse-grid">{s.warehouses.map(w => {
      const units = s.products.filter(p => p.warehouse === w.name).reduce((n,p) => n+p.quantity,0)
      const percent = Math.round((units / w.capacity) * 100)
      return <div className="panel warehouse-card" key={w.id}><div className="warehouse-head"><div className="warehouse-icon"><WarehouseIcon size={20}/></div><span className={`status operational ${w.status === 'Maintenance' ? 'maintenance' : ''}`}>{w.status}</span></div><h3>{w.name}</h3><p>{w.location}</p><code>{w.code}</code><div className="warehouse-stats"><div><span>Inventory units</span><strong>{units.toLocaleString()}</strong></div><div><span>Manager</span><strong>{w.manager}</strong></div></div><div className="capacity-row"><span>Capacity utilization</span><strong>{percent}%</strong></div><div className="usage-track"><i style={{ width: `${percent}%` }}/></div></div>
    })}</div>
    {modal && <div className="modal-backdrop" onMouseDown={() => setModal(false)}><form className="modal" onMouseDown={e => e.stopPropagation()} onSubmit={add}><div className="modal-header"><div><h2>Add warehouse</h2><p>Create a new storage location</p></div><button type="button" onClick={() => setModal(false)}><X size={18}/></button></div><div className="form-grid"><label className="full">Warehouse name<input name="name" required/></label><label>Code<input name="code" required/></label><label>Manager<input name="manager" required/></label><label className="full">Location<input name="location" required/></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button">Add warehouse</button></div></form></div>}
  </>
}

function OrdersPage({ kind }: { kind: 'sales' | 'purchases' }) {
  const s = useStore()
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(false)
  const isSales = kind === 'sales'
  const rows = isSales ? s.sales : s.purchases
  const filtered = rows.filter((r: any) => r.id.toLowerCase().includes(query.toLowerCase()) || (isSales ? r.customer : r.supplier).toLowerCase().includes(query.toLowerCase()))
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fd = new FormData(event.currentTarget)
    const amount = Number(fd.get('amount'))
    if (isSales) s.addSalesOrder({ customer: String(fd.get('party')), amount, status: 'Confirmed', items: Number(fd.get('items')) })
    else s.addPurchaseOrder({ supplier: String(fd.get('party')), amount, status: 'Pending', items: Number(fd.get('items')) })
    setModal(false)
  }
  return <>
    <PageHeader title={isSales ? 'Sales Orders' : 'Purchase Orders'} subtitle={isSales ? 'Process customer orders and fulfilments' : 'Manage supplier orders and receipts'} action={isSales ? 'Create sales order' : 'Create purchase order'} onAction={() => setModal(true)} />
    <div className="panel table-panel">
      <div className="table-toolbar"><div className="table-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={`Search ${isSales ? 'sales' : 'purchase'} orders...`}/></div><button className="secondary-button"><SlidersHorizontal size={16}/>Filter</button></div>
      <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Order</th><th>{isSales ? 'Customer' : 'Supplier'}</th><th>Date</th><th>Items</th><th>Amount</th><th>Status</th><th /></tr></thead><tbody>{filtered.slice(0, 12).map(row => <tr key={row.id}><td><strong>{row.id}</strong></td><td>{isSales ? (row as typeof s.sales[number]).customer : (row as typeof s.purchases[number]).supplier}</td><td>{new Date(row.date).toLocaleDateString('en-IN')}</td><td>{row.items}</td><td><strong>{formatINR(row.amount)}</strong></td><td><span className={`status ${row.status.toLowerCase().replaceAll(' ', '-')}`}>{row.status}</span></td><td><button className="row-menu"><MoreHorizontal size={17}/></button></td></tr>)}</tbody></table></div>
    </div>
    {modal && <div className="modal-backdrop" onMouseDown={() => setModal(false)}><form className="modal" onMouseDown={e => e.stopPropagation()} onSubmit={submit}><div className="modal-header"><div><h2>{isSales ? 'Create sales order' : 'Create purchase order'}</h2><p>Add order details</p></div><button type="button" onClick={() => setModal(false)}><X size={18}/></button></div><div className="form-grid"><label className="full">{isSales ? 'Customer' : 'Supplier'}<select name="party">{(isSales ? s.customers : s.suppliers).slice(0, 20).map(p => <option key={p.id}>{isSales ? (p as typeof s.customers[number]).name : (p as typeof s.suppliers[number]).company}</option>)}</select></label><label>Items<input name="items" type="number" min="1" defaultValue="3"/></label><label>Grand total<input name="amount" type="number" min="0" defaultValue="45000"/></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button">Create order</button></div></form></div>}
  </>
}

function StockTransfersPage() {
  const s = useStore()
  const [source, setSource] = useState(s.warehouses[0]?.name || '')
  const [destination, setDestination] = useState(s.warehouses[1]?.name || '')
  const [productId, setProductId] = useState(s.products[0]?.id || '')
  const [quantity, setQuantity] = useState(5)
  const transfer = () => {
    if (source === destination) return
    s.adjustStock(productId, -quantity, `Transfer ${quantity} units to ${destination}`)
  }
  return <>
    <PageHeader title="Stock Transfers" subtitle="Move inventory between warehouse locations" />
    <div className="inventory-layout"><div className="panel stock-operation"><div className="panel-header"><div><h3>Create transfer</h3><p>Source and destination details</p></div></div><div className="form-grid"><label className="full">Product<select value={productId} onChange={e => setProductId(e.target.value)}>{s.products.slice(0, 100).map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select></label><label>Source warehouse<select value={source} onChange={e => setSource(e.target.value)}>{s.warehouses.map(w => <option key={w.id}>{w.name}</option>)}</select></label><label>Destination warehouse<select value={destination} onChange={e => setDestination(e.target.value)}>{s.warehouses.map(w => <option key={w.id}>{w.name}</option>)}</select></label><label className="full">Quantity<input type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))}/></label></div><button className="primary-button full-width" onClick={transfer}>Initiate transfer</button></div><div className="panel selected-stock"><h3>Recent transfers</h3>{s.movements.filter(m => m.type === 'Transfer').slice(0, 6).map(m => <div className="activity-row" key={m.id}><div className="order-icon"><Truck size={16}/></div><div><strong>{m.product}</strong><span>{m.warehouse}</span></div><strong>{m.change} units</strong></div>)}</div></div>
  </>
}

function GenericTable({ title, type }: { title: string; type: string }) {
  const s = useStore()
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(false)
  const data = type === 'customers' ? s.customers : type === 'suppliers' ? s.suppliers : type === 'movements' ? s.movements : type === 'invoices' ? s.sales.slice(0, 150) : type === 'activity' ? s.movements : type === 'payments' ? s.customers : type === 'returns' ? s.sales.filter(o => o.status === 'Returned') : []
  const filtered = data.filter((row: any) => JSON.stringify(row).toLowerCase().includes(query.toLowerCase()))
  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fd = new FormData(event.currentTarget)
    if (type === 'customers') s.addCustomer({ name: String(fd.get('name')), company: String(fd.get('company') || 'Individual'), email: String(fd.get('email')), phone: '98765 00000', orders: 0, spending: 0, balance: 0, status: 'Active' })
    if (type === 'suppliers') s.addSupplier({ company: String(fd.get('name')), contact: String(fd.get('contact') || fd.get('name')), email: String(fd.get('email')), phone: '98765 00000', address: 'Bengaluru, Karnataka', gstin: '29AAAAA0000A1Z5', orders: 0, purchaseValue: 0, balance: 0, rating: 4, status: 'Active' })
    setModal(false)
  }
  const downloadPdf = (row?: any) => {
    const pdf = new jsPDF()
    pdf.setFontSize(18); pdf.text('StockFlow', 14, 18)
    pdf.setFontSize(10); pdf.text(`Invoice ${row?.id || 'Report'}`, 14, 30)
    pdf.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 14, 38)
    pdf.text(`Customer: ${row?.customer || 'Valued Customer'}`, 14, 46)
    pdf.text(`Amount: ${formatINR(row?.amount || 0)}`, 14, 54)
    pdf.save(`stockflow-${row?.id || type}.pdf`)
  }
  const columns = type === 'customers' ? ['Customer','Company','Orders','Spent','Balance','Status']
    : type === 'suppliers' ? ['Supplier','Contact','Purchase value','Outstanding','Rating','Status']
    : type === 'movements' || type === 'activity' ? ['Transaction','Product','Warehouse','Type','Change','Date']
    : type === 'invoices' ? ['Invoice','Customer','Date','Amount','Status','']
    : type === 'payments' ? ['Customer','Email','Outstanding','Status','']
    : ['Order','Customer','Date','Amount','Status','']
  return <>
    <PageHeader title={title} subtitle={type === 'activity' ? 'Live operations across the workspace' : `Manage ${title.toLowerCase()} records`} action={type === 'customers' ? 'Add customer' : type === 'suppliers' ? 'Add supplier' : undefined} onAction={() => setModal(true)} />
    <div className="panel table-panel">
      <div className="table-toolbar"><div className="table-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={`Search ${title.toLowerCase()}...`}/></div><button className="secondary-button" onClick={() => downloadPdf()}><Download size={16}/>Export</button></div>
      <div className="data-table-wrap"><table className="data-table"><thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead><tbody>
        {filtered.slice(0, 12).map((row: any) => <tr key={row.id}>
          {type === 'customers' && <><td><div className="person-cell"><div className="avatar small">{row.name.split(' ').map((n: string)=>n[0]).slice(0,2).join('')}</div><div><strong>{row.name}</strong><span>{row.email}</span></div></div></td><td>{row.company}</td><td>{row.orders}</td><td>{formatINR(row.spending)}</td><td>{formatINR(row.balance)}</td><td><span className={`status ${row.status.toLowerCase()}`}>{row.status}</span></td></>}
          {type === 'suppliers' && <><td><strong>{row.company}</strong></td><td><div><strong>{row.contact}</strong><span className="muted">{row.email}</span></div></td><td>{formatINR(row.purchaseValue)}</td><td>{formatINR(row.balance)}</td><td>{row.rating} / 5</td><td><span className={`status ${row.status.toLowerCase()}`}>{row.status}</span></td></>}
          {(type === 'movements' || type === 'activity') && <><td><strong>{row.id}</strong></td><td>{row.product}</td><td>{row.warehouse}</td><td><span className="status operational">{row.type}</span></td><td className={row.change >= 0 ? 'positive' : 'negative'}>{row.change > 0 ? '+' : ''}{row.change}</td><td>{new Date(row.date).toLocaleDateString('en-IN')}</td></>}
          {type === 'invoices' && <><td><strong>INV-{row.id.replace('SO-','')}</strong></td><td>{row.customer}</td><td>{new Date(row.date).toLocaleDateString('en-IN')}</td><td><strong>{formatINR(row.amount)}</strong></td><td><span className="status delivered">{row.status === 'Cancelled' ? 'Unpaid' : 'Paid'}</span></td><td><button className="row-menu" onClick={() => downloadPdf(row)}><Download size={16}/></button></td></>}
          {type === 'payments' && <><td><strong>{row.name}</strong></td><td>{row.email}</td><td>{formatINR(row.balance)}</td><td><span className="status operational">Recorded</span></td><td><button className="row-menu"><MoreHorizontal size={16}/></button></td></>}
          {type === 'returns' && <><td><strong>{row.id}</strong></td><td>{row.customer}</td><td>{new Date(row.date).toLocaleDateString('en-IN')}</td><td>{formatINR(row.amount)}</td><td><span className="status cancelled">Returned</span></td><td><button className="row-menu"><MoreHorizontal size={16}/></button></td></>}
        </tr>)}
      </tbody></table></div>
    </div>
    {modal && <div className="modal-backdrop" onMouseDown={() => setModal(false)}><form className="modal" onMouseDown={e => e.stopPropagation()} onSubmit={add}><div className="modal-header"><div><h2>{type === 'customers' ? 'Add customer' : 'Add supplier'}</h2><p>Create a new business record</p></div><button type="button" onClick={() => setModal(false)}><X size={18}/></button></div><div className="form-grid"><label className="full">{type === 'customers' ? 'Customer name' : 'Company name'}<input name="name" required/></label>{type === 'suppliers' && <label className="full">Contact person<input name="contact" required/></label>}<label className="full">Email<input name="email" type="email" required/></label>{type === 'customers' && <label className="full">Company<input name="company"/></label>}</div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button">Save record</button></div></form></div>}
  </>
}

function PosPage() {
  const s = useStore()
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<{ id: string; qty: number }[]>([])
  const [payment, setPayment] = useState('UPI')
  const [customer, setCustomer] = useState(s.customers[0]?.name || '')
  const products = s.products.filter(p => p.quantity > 0 && `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase())).slice(0, 12)
  const add = (id: string) => setCart(c => c.some(x => x.id === id) ? c.map(x => x.id === id ? { ...x, qty: x.qty + 1 } : x) : [...c, { id, qty: 1 }])
  const subtotal = cart.reduce((n, item) => n + (s.products.find(p => p.id === item.id)?.sellingPrice || 0) * item.qty, 0)
  const gst = subtotal * 0.18
  const checkout = () => {
    if (!cart.length) return
    cart.forEach(item => s.adjustStock(item.id, -item.qty, 'Point of sale checkout'))
    s.addSalesOrder({ customer, amount: subtotal + gst, status: 'Delivered', items: cart.length })
    setCart([])
  }
  return <><PageHeader title="Point of Sale" subtitle="Fast in-store checkout and billing" /><div className="pos-layout"><div className="pos-catalog"><div className="table-search pos-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products..."/></div><div className="pos-categories">{['All','Electronics','Clothing','Groceries','Office'].map(c => <button key={c}>{c}</button>)}</div><div className="pos-grid">{products.map(p => <button className="pos-product" key={p.id} onClick={() => add(p.id)}><img src={p.image} alt="" /><strong>{p.name}</strong><span>{formatINR(p.sellingPrice)}</span><small>{p.quantity} in stock</small></button>)}</div></div><div className="panel pos-cart"><div className="panel-header"><div><h3>Current sale</h3><p>{cart.length} items</p></div><button onClick={() => setCart([])}><X size={17}/></button></div><label>Customer<select value={customer} onChange={e => setCustomer(e.target.value)}>{s.customers.slice(0, 30).map(c => <option key={c.id}>{c.name}</option>)}</select></label><div className="cart-items">{cart.map(item => { const p = s.products.find(x => x.id === item.id)!; return <div className="cart-item" key={item.id}><div><strong>{p.name}</strong><span>{formatINR(p.sellingPrice)}</span></div><div className="quantity-control"><button onClick={() => setCart(c => c.map(x => x.id === item.id ? { ...x, qty: Math.max(1,x.qty-1) } : x))}>−</button><b>{item.qty}</b><button onClick={() => setCart(c => c.map(x => x.id === item.id ? { ...x, qty: x.qty+1 } : x))}>+</button></div></div> })}{!cart.length && <div className="cart-empty"><ShoppingCart size={30}/><p>Your cart is empty</p></div>}</div><div className="cart-summary"><div><span>Subtotal</span><strong>{formatINR(subtotal)}</strong></div><div><span>GST (18%)</span><strong>{formatINR(gst)}</strong></div><div className="grand-total"><span>Grand total</span><strong>{formatINR(subtotal + gst)}</strong></div></div><label>Payment method<select value={payment} onChange={e => setPayment(e.target.value)}><option>UPI</option><option>Cash</option><option>Credit card</option><option>Debit card</option><option>Bank transfer</option></select></label><button className="primary-button full-width" onClick={checkout}>Complete checkout</button></div></div></>
}

function ExpensesPage() {
  const [expenses, setExpenses] = useState([
    { id: 'EXP-001', category: 'Warehouse rent', date: '2026-12-18', amount: 450000, vendor: 'Prime Properties' },
    { id: 'EXP-002', category: 'Employee salaries', date: '2026-12-16', amount: 1280000, vendor: 'Payroll' },
    { id: 'EXP-003', category: 'Transportation', date: '2026-12-14', amount: 185000, vendor: 'BlueDart Logistics' },
    { id: 'EXP-004', category: 'Electricity', date: '2026-12-12', amount: 96000, vendor: 'BESCOM' },
  ])
  const [modal, setModal] = useState(false)
  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const fd = new FormData(event.currentTarget)
    setExpenses(v => [{ id: `EXP-${String(v.length+1).padStart(3,'0')}`, category: String(fd.get('category')), date: new Date().toISOString().slice(0,10), amount: Number(fd.get('amount')), vendor: String(fd.get('vendor')) }, ...v])
    setModal(false)
  }
  return <><PageHeader title="Expenses" subtitle="Track operating costs and expenditure" action="Add expense" onAction={() => setModal(true)} /><div className="kpi-grid expense-kpis">{[['This month',formatINR(expenses.reduce((n,e)=>n+e.amount,0))],['Warehouse rent',formatINR(450000)],['Transportation',formatINR(185000)],['Average expense',formatINR(expenses.reduce((n,e)=>n+e.amount,0)/expenses.length)]].map(([l,v]) => <div className="kpi-card" key={l}><span className="kpi-label">{l}</span><strong className="kpi-value">{v}</strong></div>)}</div><div className="panel table-panel"><div className="data-table-wrap"><table className="data-table"><thead><tr><th>Expense</th><th>Category</th><th>Vendor</th><th>Date</th><th>Amount</th><th /></tr></thead><tbody>{expenses.map(e => <tr key={e.id}><td><strong>{e.id}</strong></td><td>{e.category}</td><td>{e.vendor}</td><td>{new Date(e.date).toLocaleDateString('en-IN')}</td><td><strong>{formatINR(e.amount)}</strong></td><td><button className="row-menu"><MoreHorizontal size={16}/></button></td></tr>)}</tbody></table></div></div>{modal && <div className="modal-backdrop" onMouseDown={()=>setModal(false)}><form className="modal" onMouseDown={e=>e.stopPropagation()} onSubmit={add}><div className="modal-header"><div><h2>Add expense</h2><p>Record an operating expense</p></div><button type="button" onClick={()=>setModal(false)}><X size={18}/></button></div><div className="form-grid"><label>Category<select name="category"><option>Transportation</option><option>Warehouse rent</option><option>Electricity</option><option>Employee salaries</option><option>Packaging</option><option>Maintenance</option><option>Marketing</option><option>Miscellaneous</option></select></label><label>Amount<input name="amount" type="number" min="0" required/></label><label className="full">Vendor<input name="vendor" required/></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(false)}>Cancel</button><button className="primary-button">Add expense</button></div></form></div>}</>
}

function ReportsPage() {
  const s = useStore()
  const reportTypes = ['Inventory valuation','Low stock report','Stock movement report','Sales report','Customer sales','Financial summary']
  const downloadReport = (name: string) => {
    const pdf = new jsPDF(); pdf.setFontSize(18); pdf.text('StockFlow - ' + name,14,20); pdf.setFontSize(11)
    pdf.text(`Generated: ${new Date().toLocaleString('en-IN')}`,14,32)
    pdf.text(`Products: ${s.products.length}`,14,42); pdf.text(`Inventory units: ${s.products.reduce((n,p)=>n+p.quantity,0)}`,14,50)
    pdf.save(`stockflow-${name.toLowerCase().replaceAll(' ','-')}.pdf`)
  }
  return <><PageHeader title="Reports" subtitle="Generate operational and financial reports" /><div className="report-grid">{reportTypes.map((name,i) => <div className="panel report-card" key={name}><div className={`kpi-icon ${['text-indigo','text-blue','text-emerald','text-violet','text-amber','text-green'][i]}`}><BarChart3 size={19}/></div><h3>{name}</h3><p>{i < 3 ? 'Inventory performance and stock movement' : 'Revenue, customers and financial performance'}</p><button className="secondary-button" onClick={()=>downloadReport(name)}><Download size={16}/>Download PDF</button></div>)}</div></>
}

function NotificationsPage() {
  const s = useStore()
  const [filter,setFilter] = useState('All')
  const filtered = s.notifications.filter(n => filter === 'All' || n.type === filter)
  return <><PageHeader title="Notifications" subtitle="Stay updated with important inventory events" /><div className="notification-layout"><div className="panel"><div className="table-toolbar"><div className="segmented">{['All','Low stock','Purchase','Sales','Payment'].map(f=><button className={filter===f?'active':''} onClick={()=>setFilter(f)} key={f}>{f}</button>)}</div><button className="text-button">Mark all as read</button></div><div className="notifications-list">{filtered.map(n=><div className={`notification-row ${n.read?'':'unread'}`} key={n.id}><div className="notification-icon"><Bell size={18}/></div><div><strong>{n.title}</strong><p>{n.text}</p><span>{n.time}</span></div><button className="row-menu"><MoreHorizontal size={17}/></button></div>)}</div></div></div></>
}

function AssistantPage() {
  const s = useStore()
  const [messages,setMessages] = useState<{role:'user'|'bot',text:string}[]>([{role:'bot',text:'Hello! I’m your StockFlow inventory assistant. Ask me about stock, revenue, reorders or warehouses.'}])
  const [input,setInput] = useState('')
  const ask = (text: string) => {
    if (!text.trim()) return
    setMessages(v=>[...v,{role:'user',text}])
    setTimeout(()=>{
      const lower=text.toLowerCase()
      let answer=''
      if (lower.includes('low stock')) { const n=s.products.filter(p=>p.status==='Low Stock').slice(0,5); answer=`There are ${s.products.filter(p=>p.status==='Low Stock').length} low-stock products. ${n.map(p=>p.name).join(', ')} need attention.` }
      else if (lower.includes('revenue')) answer=`Your recorded sales revenue is ${formatINR(s.sales.filter(o=>o.status!=='Cancelled').reduce((n,o)=>n+o.amount,0))}.`
      else if (lower.includes('profit')) answer=`Estimated gross profit is approximately ${formatINR(s.sales.reduce((n,o)=>n+o.amount,0)-2840000)}.`
      else if (lower.includes('warehouse') || lower.includes('highest stock')) { const top=[...s.warehouses].sort((a,b)=>b.used-a.used)[0]; answer=`${top.name} has the highest configured utilization at ${Math.round(top.used/top.capacity*100)}%.` }
      else if (lower.includes('pending purchase')) answer=`There are ${s.purchases.filter(p=>p.status==='Pending'||p.status==='Approved'||p.status==='Ordered').length} pending purchase orders.`
      else if (lower.includes('customer') && lower.includes('outstanding')) answer=`${s.customers.filter(c=>c.balance>0).length} customers have outstanding balances.`
      else answer=`I found ${s.products.length} products and ${s.sales.length} sales orders. Try asking about low stock, revenue, profit, warehouses or pending purchase orders.`
      setMessages(v=>[...v,{role:'bot',text:answer}])
    },600)
  }
  return <><PageHeader title="Inventory Assistant" subtitle="Simulated rule-based assistant for local business data" /><div className="assistant-layout"><div className="panel chat-panel"><div className="chat-header"><div className="bot-avatar"><Bot size={20}/></div><div><strong>StockFlow Assistant</strong><span><i/>Simulated intelligence</span></div></div><div className="chat-messages">{messages.map((m,i)=><div className={`chat-message ${m.role}`} key={i}>{m.role==='bot'&&<div className="bot-avatar small"><Bot size={15}/></div>}<p>{m.text}</p></div>)}</div><form className="chat-input" onSubmit={e=>{e.preventDefault();ask(input);setInput('')}}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about your inventory..."/><button><ChevronRight size={18}/></button></form></div><div className="suggestions"><h3>Suggested questions</h3>{['Which products are low in stock?','What is my total revenue?','Which warehouse has the highest stock?','Show pending purchase orders.'].map(q=><button key={q} onClick={()=>ask(q)}>{q}<ChevronRight size={15}/></button>)}</div></div></>
}

function SettingsPage() {
  const s = useStore()
  const [active,setActive] = useState('General')
  const exportData = () => {
    const blob = new Blob([JSON.stringify(localStorage,null,2)],{type:'application/json'})
    const url=URL.createObjectURL(blob); const a=document.createElement('a');a.href=url;a.download='stockflow-data.json';a.click();URL.revokeObjectURL(url)
  }
  const reset = () => { if (confirm('Reset all demo data? This cannot be undone.')) { s.reset(); location.reload() } }
  const clear = () => { if (confirm('Clear all StockFlow local data?')) { localStorage.clear(); location.reload() } }
  return <><PageHeader title="Settings" subtitle="Configure your workspace and demo environment"/><div className="settings-layout"><div className="settings-nav">{['General','Appearance','Inventory','Demo'].map(x=><button className={active===x?'active':''} onClick={()=>setActive(x)} key={x}>{x}</button>)}</div><div className="panel settings-panel"><h3>{active} settings</h3>{active==='General'&&<div className="form-grid"><label>Business name<input defaultValue="StockFlow Technologies Pvt. Ltd."/></label><label>GSTIN<input defaultValue="29AAACS1234B1Z5"/></label><label className="full">Business address<textarea defaultValue="Koramangala, Bengaluru, Karnataka 560034"/></label><label>Email<input defaultValue="admin@stockflow.demo"/></label><label>Phone<input defaultValue="+91 98765 43210"/></label></div>}{active==='Appearance'&&<div className="form-grid"><label>Theme<select><option>Light</option><option>Dark</option><option>System</option></select></label><label>Accent color<select><option>Indigo</option><option>Blue</option><option>Emerald</option></select></label><label className="full toggle-row"><span>Compact sidebar</span><input type="checkbox"/></label></div>}{active==='Inventory'&&<div className="form-grid"><label>Default reorder level<input type="number" defaultValue="20"/></label><label>Default GST percentage<select><option>18%</option><option>5%</option><option>12%</option><option>28%</option></select></label><label>Default warehouse<select>{s.warehouses.map(w=><option key={w.id}>{w.name}</option>)}</select></label><label className="full toggle-row"><span>Low-stock notifications</span><input type="checkbox" defaultChecked/></label></div>}{active==='Demo'&&<div className="demo-actions"><div><strong>Export application data</strong><p>Download all local data as JSON</p><button className="secondary-button" onClick={exportData}><Download size={16}/>Export JSON</button></div><div><strong>Reset demo data</strong><p>Restore reproducible sample records</p><button className="secondary-button" onClick={reset}><RefreshCw size={16}/>Reset demo data</button></div><div className="danger"><strong>Clear local data</strong><p>Remove all StockFlow data from this browser</p><button className="danger-button" onClick={clear}>Clear all data</button></div></div>}<div className="settings-save"><button className="primary-button" onClick={()=>alert('Settings saved successfully')}>Save changes</button></div></div></div></>
}

function LoginPage() {
  const navigate=useNavigate()
  const [email,setEmail]=useState('admin@stockflow.demo')
  const [password,setPassword]=useState('Admin@123')
  const [error,setError]=useState('')
  const login=(event:FormEvent)=>{event.preventDefault();const valid=(email==='admin@stockflow.demo'&&password==='Admin@123')||(email==='manager@stockflow.demo'&&password==='Manager@123')||(email==='staff@stockflow.demo'&&password==='Staff@123');if(valid){localStorage.setItem('stockflow-session',email);navigate('/dashboard')}else setError('Invalid demo credentials')}
  return <div className="login-page"><div className="login-brand"><div className="brand-mark"><Boxes size={23}/></div><strong>Stock<span>Flow</span></strong></div><div className="login-card"><div className="login-heading"><h1>Welcome back</h1><p>Sign in to your inventory workspace</p></div>{error&&<div className="login-error">{error}</div>}<form onSubmit={login}><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<div className="password-input"><input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/><button type="button"><Archive size={16}/></button></div></label><div className="login-options"><label><input type="checkbox" defaultChecked/>Remember me</label><button type="button">Forgot password?</button></div><button className="primary-button full-width" type="submit">Sign in</button></form><div className="demo-accounts"><span>Quick demo login</span><button onClick={()=>{setEmail('admin@stockflow.demo');setPassword('Admin@123')}}>Administrator</button><button onClick={()=>{setEmail('manager@stockflow.demo');setPassword('Manager@123')}}>Manager</button></div><small>This is a frontend demo. Authentication is simulated and not production-secure.</small></div></div>
}

function ProtectedApp() {
  if (!localStorage.getItem('stockflow-session')) return <Navigate to="/login" replace/>
  return <AppShell/>
}

export default function App() {
  return <BrowserRouter><Routes><Route path="/login" element={<LoginPage/>}/><Route path="/*" element={<ProtectedApp/>}/></Routes></BrowserRouter>
}
