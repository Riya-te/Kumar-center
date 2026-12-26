import {
  Award,
  Camera,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  ImagePlus,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Settings,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MEDIA_MAP, MEDIA_OPTIONS, resolveImageSrc } from '../data/media'
import { api, buildWhatsAppLink } from '../lib/api'

const TABS = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'products', label: 'Products', Icon: Package },
  { id: 'categories', label: 'Categories', Icon: Layers },
  { id: 'brands', label: 'Brands', Icon: Award },
  { id: 'gallery', label: 'Gallery', Icon: Camera },
  { id: 'enquiries', label: 'Enquiries', Icon: ClipboardList },
  { id: 'settings', label: 'Website', Icon: Settings },
]

function ImagePickerField({ imageKey, imageUrl, onChangeKey, onChangeUrl, onToast }) {
  const [uploading, setUploading] = useState(false)

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 3 * 1024 * 1024) {
      onToast?.('error', 'Image must be smaller than 3 MB.')
      return
    }
    setUploading(true)
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('Could not read file.'))
        reader.readAsDataURL(file)
      })
      const res = await api.uploadImage(file.name, dataUrl)
      onChangeUrl(res.url)
      onToast?.('success', 'Image uploaded successfully.')
    } catch (err) {
      onToast?.('error', err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <select
          value={imageKey || ''}
          onChange={(e) => onChangeKey(e.target.value)}
          className="h-10 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-xs font-medium text-[#172033]"
        >
          <option value="">Select built-in photo...</option>
          {MEDIA_OPTIONS.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}
            </option>
          ))}
        </select>
        <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#102F68]/40 bg-[#F4F6FA] px-3 text-xs font-bold text-[#102F68] hover:bg-white">
          <ImagePlus className="h-4 w-4 text-[#FFC400]" />
          <span>{uploading ? 'Uploading...' : 'Upload New Photo'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFile}
            className="hidden"
          />
        </label>
      </div>
      {imageUrl && (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-[#F4F6FA] px-3 py-1.5 text-[11px] text-[#102F68]">
          <span className="truncate">Uploaded: {imageUrl}</span>
          <button
            type="button"
            onClick={() => onChangeUrl('')}
            className="font-bold text-red-600"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  )
}

export default function AdminPage() {
  const [authState, setAuthState] = useState('checking') // checking | unauth | auth
  const [adminUser, setAdminUser] = useState(null)
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const [tab, setTab] = useState('overview')
  const [data, setData] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((type, text) => {
    setToast({ type, text })
    setTimeout(() => setToast(null), 3500)
  }, [])

  const refresh = useCallback(async () => {
    try {
      const overview = await api.getAdminOverview()
      setData(overview)
    } catch (err) {
      if (err.message.toLowerCase().includes('auth')) {
        setAuthState('unauth')
      } else {
        showToast('error', err.message)
      }
    }
  }, [showToast])

  useEffect(() => {
    api
      .checkAuth()
      .then((res) => {
        if (res?.authenticated) {
          setAdminUser(res.admin)
          setAuthState('auth')
          refresh()
        } else {
          setAuthState('unauth')
        }
      })
      .catch(() => setAuthState('unauth'))
  }, [refresh])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoggingIn(true)
    setLoginError('')
    try {
      const res = await api.login(loginForm)
      setAdminUser(res.admin)
      setAuthState('auth')
      setLoginForm({ email: '', password: '' })
      await refresh()
    } catch (err) {
      setLoginError(err.message)
    } finally {
      setLoggingIn(false)
    }
  }

  const handleLogout = async () => {
    try {
      await api.logout()
    } finally {
      setAdminUser(null)
      setData(null)
      setAuthState('unauth')
    }
  }

  if (authState === 'checking') {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#F4F6FA] text-sm font-semibold text-[#102F68]">
        Checking admin session...
      </div>
    )
  }

  if (authState === 'unauth') {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center bg-[#102F68] p-4">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-white shadow-2xl">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#102F68] via-[#FFC400] to-[#102F68]" />
          <div className="p-7">
            <div className="mb-6 flex items-center gap-3.5">
              <img
                src={MEDIA_MAP.logo}
                alt="Kumar Center"
                className="h-14 w-14 rounded-full bg-white p-0.5 ring-2 ring-[#FFC400]"
              />
              <div>
                <h1 className="font-display text-xl font-extrabold text-[#102F68]">
                  Owner Admin Portal
                </h1>
                <p className="text-xs font-medium text-[#172033]/65">
                  Kumar Center · Private Access Only
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#102F68]">
                  Admin Email
                </label>
                <input
                  required
                  type="email"
                  autoComplete="username"
                  value={loginForm.email}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, email: e.target.value })
                  }
                  placeholder="admin@kumarcenter.local"
                  className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 text-sm focus:border-[#102F68] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#102F68]">
                  Password
                </label>
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={loginForm.password}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, password: e.target.value })
                  }
                  placeholder="Enter owner password"
                  className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 text-sm focus:border-[#102F68] focus:bg-white focus:outline-none"
                />
              </div>

              {loginError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#102F68] text-sm font-bold text-[#FFC400] transition hover:bg-[#1A428A] disabled:opacity-60"
              >
                <Lock className="h-4 w-4" />
                <span>{loggingIn ? 'Signing in...' : 'Sign In securely'}</span>
              </button>
            </form>

            <p className="mt-5 text-center text-[11px] leading-relaxed text-[#172033]/60">
              No public registration. Configure <code>ADMIN_EMAIL</code>,{' '}
              <code>ADMIN_PASSWORD</code>, and <code>SESSION_SECRET</code> in{' '}
              <code>backend/.env</code>.
            </p>

            <div className="mt-4 text-center">
              <Link
                to="/"
                className="text-xs font-bold text-[#102F68] underline underline-offset-4"
              >
                ← Back to Kumar Center Website
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-[#F4F6FA] text-[#172033]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#DCE4F0] bg-[#102F68] text-white shadow-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src={MEDIA_MAP.logo}
              alt="Kumar Center"
              className="h-10 w-10 rounded-full bg-white p-0.5 ring-2 ring-[#FFC400]"
            />
            <div className="leading-tight">
              <p className="font-display text-base font-extrabold">
                Kumar Center Admin
              </p>
              <p className="text-[11px] text-[#DCE4F0]">
                {adminUser?.email} · Storage:{' '}
                <span className="font-bold text-[#FFC400]">
                  {data?.storageMode === 'mongo' ? 'MongoDB' : 'Local JSON'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#FFC400]" />
              <span className="hidden sm:inline">View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#FFC400] px-3 text-xs font-bold text-[#102F68] hover:bg-[#FFD02C]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                tab === id
                  ? 'bg-[#FFC400] text-[#102F68]'
                  : 'text-[#DCE4F0] hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              {id === 'enquiries' && (data?.stats?.pendingEnquiries || 0) > 0 && (
                <span className="ml-0.5 rounded-full bg-red-500 px-1.5 text-[10px] text-white">
                  {data.stats.pendingEnquiries}
                </span>
              )}
            </button>
          ))}
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-xs font-bold shadow-xl">
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          ) : (
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
          )}
          <span className={toast.type === 'success' ? 'text-[#102F68]' : 'text-red-700'}>
            {toast.text}
          </span>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {!data ? (
          <div className="py-12 text-center text-sm text-[#102F68]">
            Loading dashboard data...
          </div>
        ) : (
          <>
            {tab === 'overview' && <OverviewTab data={data} setTab={setTab} />}
            {tab === 'products' && (
              <ProductsTab data={data} onRefresh={refresh} onToast={showToast} />
            )}
            {tab === 'categories' && (
              <CategoriesTab data={data} onRefresh={refresh} onToast={showToast} />
            )}
            {tab === 'brands' && (
              <BrandsTab data={data} onRefresh={refresh} onToast={showToast} />
            )}
            {tab === 'gallery' && (
              <GalleryTab data={data} onRefresh={refresh} onToast={showToast} />
            )}
            {tab === 'enquiries' && (
              <EnquiriesTab data={data} onRefresh={refresh} onToast={showToast} />
            )}
            {tab === 'settings' && (
              <SettingsTab data={data} onRefresh={refresh} onToast={showToast} />
            )}
          </>
        )}
      </main>
    </div>
  )
}

function OverviewTab({ data, setTab }) {
  const s = data.stats
  const analytics = data.analytics || {
    byType: { general: 0, product: 0, bulk: 0 },
    last7Days: [],
  }
  const maxDay = Math.max(
    1,
    ...(analytics.last7Days || []).map((d) => d.count),
  )

  const cards = [
    { label: 'Total Products', value: s.totalProducts, tab: 'products' },
    { label: 'Total Categories', value: s.totalCategories, tab: 'categories' },
    { label: 'Total Brands', value: s.totalBrands, tab: 'brands' },
    { label: 'Pending Enquiries', value: s.pendingEnquiries, tab: 'enquiries', accent: true },
    { label: 'Resolved Enquiries', value: s.resolvedEnquiries, tab: 'enquiries' },
    { label: 'Gallery Photos', value: s.totalGallery, tab: 'gallery' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => setTab(c.tab)}
            className="rounded-2xl border border-[#DCE4F0] bg-white p-4 text-left shadow-sm transition hover:border-[#102F68]/40"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#172033]/60">
              {c.label}
            </p>
            <p
              className={`font-display mt-2 text-2xl font-extrabold ${
                c.accent && c.value > 0 ? 'text-amber-600' : 'text-[#102F68]'
              }`}
            >
              {c.value}
            </p>
          </button>
        ))}
      </div>

      {/* Real Calculated Enquiry Analytics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm lg:col-span-7">
          <h2 className="font-display text-base font-extrabold text-[#102F68]">
            Enquiry Trend (Last 7 Days)
          </h2>
          <p className="mt-0.5 text-xs text-[#172033]/65">
            Calculated live from stored customer &amp; bulk enquiries.
          </p>
          <div className="mt-5 flex h-36 items-end justify-between gap-2">
            {(analytics.last7Days || []).map((day) => {
              const pct = Math.max(8, Math.round((day.count / maxDay) * 100))
              return (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-[#102F68]">
                    {day.count}
                  </span>
                  <div className="flex h-24 w-full items-end rounded-lg bg-[#F4F6FA] p-1">
                    <div
                      style={{ height: `${day.count > 0 ? pct : 6}%` }}
                      className={`w-full rounded-md transition-all ${
                        day.count > 0 ? 'bg-[#102F68]' : 'bg-[#DCE4F0]'
                      }`}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-[#172033]/65">
                    {day.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm lg:col-span-5">
          <h2 className="font-display text-base font-extrabold text-[#102F68]">
            Enquiries by Type
          </h2>
          <div className="mt-4 space-y-3">
            {[
              { label: 'General Enquiries', value: analytics.byType?.general || 0, color: 'bg-[#102F68]' },
              { label: 'Product Enquiries', value: analytics.byType?.product || 0, color: 'bg-[#1A428A]' },
              { label: 'Bulk Quotations', value: analytics.byType?.bulk || 0, color: 'bg-[#FFC400]' },
            ].map((row) => {
              const total = Math.max(1, s.totalEnquiries || 0)
              const width = s.totalEnquiries > 0 ? Math.round((row.value / total) * 100) : 0
              return (
                <div key={row.label}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#172033]">{row.label}</span>
                    <span className="font-bold text-[#102F68]">{row.value}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4F6FA]">
                    <div
                      style={{ width: `${width}%` }}
                      className={`h-full rounded-full ${row.color}`}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-[#102F68]">
              Recent Enquiries
            </h2>
            <button
              type="button"
              onClick={() => setTab('enquiries')}
              className="text-xs font-bold text-[#102F68] underline"
            >
              View All
            </button>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#172033]/60">
              No enquiries submitted yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {data.recentEnquiries.map((e) => (
                <li
                  key={e.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#102F68]">
                      {e.name} · {e.phone}
                    </p>
                    <p className="mt-0.5 truncate text-[#172033]/75">{e.message}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#102F68]">
                    {e.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm">
          <h2 className="font-display mb-3 text-base font-extrabold text-[#102F68]">
            Recent Admin Activity
          </h2>
          {(data.activityLog || []).length === 0 ? (
            <p className="py-6 text-center text-xs text-[#172033]/60">
              Admin actions will appear here as you manage the website.
            </p>
          ) : (
            <ul className="space-y-2">
              {data.activityLog.slice(0, 8).map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[#F4F6FA] px-3 py-2 text-xs"
                >
                  <span className="truncate">
                    <strong className="text-[#102F68]">{a.action}:</strong>{' '}
                    {a.detail}
                  </span>
                  <span className="shrink-0 text-[10px] text-[#172033]/55">
                    {new Date(a.timestamp).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

function ProductsTab({ data, onRefresh, onToast }) {
  const emptyForm = {
    id: null,
    name: '',
    categorySlug: data.categories[0]?.slug || '',
    brand: '',
    description: '',
    specifications: '',
    availability: 'confirm',
    featured: false,
    imageKey: 'electricalShowcase',
    imageUrl: '',
    isIllustrative: false,
  }
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)

  const filtered = data.products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.brand || '').toLowerCase().includes(search.toLowerCase()),
  )

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        name: form.name,
        categorySlug: form.categorySlug,
        brand: form.brand,
        description: form.description,
        specifications: form.specifications,
        availability: form.availability,
        featured: Boolean(form.featured),
        imageKey: form.imageKey,
        imageUrl: form.imageUrl,
        isIllustrative:
          Boolean(form.isIllustrative) ||
          (!form.imageUrl && form.imageKey.startsWith('illus-')),
      }
      if (form.id) {
        await api.updateProduct(form.id, payload)
        onToast('success', 'Product updated.')
      } else {
        await api.createProduct(payload)
        onToast('success', 'Product added.')
      }
      setForm(emptyForm)
      await onRefresh()
    } catch (err) {
      onToast('error', err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return
    try {
      await api.deleteProduct(id)
      onToast('success', 'Product deleted.')
      await onRefresh()
    } catch (err) {
      onToast('error', err.message)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-3 rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm lg:col-span-5"
      >
        <h2 className="font-display text-base font-extrabold text-[#102F68]">
          {form.id ? 'Edit Product' : 'Add New Product'}
        </h2>
        <input
          required
          placeholder="Product name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm"
        />
        <select
          required
          value={form.categorySlug}
          onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm"
        >
          {data.categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Brand (optional)"
          value={form.brand}
          onChange={(e) => setForm({ ...form, brand: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm"
        />
        <textarea
          rows={2}
          placeholder="Short description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-3 text-sm"
        />
        <textarea
          rows={2}
          placeholder="Specifications (optional — only verified details)"
          value={form.specifications}
          onChange={(e) => setForm({ ...form, specifications: e.target.value })}
          className="w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-3 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={form.availability}
            onChange={(e) => setForm({ ...form, availability: e.target.value })}
            className="h-10 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-xs font-semibold"
          >
            <option value="confirm">Confirm Availability</option>
            <option value="in_stock">In Stock</option>
            <option value="out_of_stock">Currently Unavailable</option>
          </select>
          <label className="flex h-10 items-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-xs font-semibold">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            Featured Item
          </label>
        </div>

        <ImagePickerField
          imageKey={form.imageKey}
          imageUrl={form.imageUrl}
          onChangeKey={(val) => setForm({ ...form, imageKey: val })}
          onChangeUrl={(val) => setForm({ ...form, imageUrl: val })}
          onToast={onToast}
        />

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#102F68] text-xs font-bold text-[#FFC400]"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Saving...' : form.id ? 'Update Product' : 'Add Product'}
          </button>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(emptyForm)}
              className="h-10 rounded-xl border border-[#DCE4F0] px-4 text-xs font-bold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3 rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-extrabold text-[#102F68]">
            Products ({filtered.length})
          </h2>
          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 rounded-lg border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-xs"
          />
        </div>
        <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
          {filtered.map((p) => {
            const thumb = resolveImageSrc(p)
            return (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#102F68]/10">
                    {thumb ? (
                      <img src={thumb} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#102F68]">
                      {p.name}{' '}
                      {p.featured && (
                        <span className="ml-1 rounded bg-[#FFC400] px-1.5 py-0.5 text-[9px] text-[#102F68]">
                          Featured
                        </span>
                      )}
                    </p>
                    <p className="truncate text-[11px] text-[#172033]/65">
                      {p.categorySlug} {p.brand ? `· ${p.brand}` : ''} · {p.availability}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setForm({ ...emptyForm, ...p, id: p.id })}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE4F0] bg-white text-[#102F68]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function CategoriesTab({ data, onRefresh, onToast }) {
  const emptyForm = {
    id: null,
    name: '',
    hindiName: '',
    slug: '',
    description: '',
    imageKey: 'illus-locks',
    imageUrl: '',
    order: data.categories.length + 1,
    visible: true,
  }
  const [form, setForm] = useState(emptyForm)

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      const slug =
        form.slug.trim() ||
        form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      const payload = {
        name: form.name,
        hindiName: form.hindiName,
        slug,
        description: form.description,
        imageKey: form.imageKey,
        imageUrl: form.imageUrl,
        isIllustrative: !form.imageUrl && form.imageKey.startsWith('illus-'),
        order: Number(form.order) || 1,
        visible: Boolean(form.visible),
      }
      if (form.id) {
        await api.updateCategory(form.id, payload)
        onToast('success', 'Category updated.')
      } else {
        await api.createCategory(payload)
        onToast('success', 'Category added.')
      }
      setForm(emptyForm)
      await onRefresh()
    } catch (err) {
      onToast('error', err.message)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-3 rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm lg:col-span-5"
      >
        <h2 className="font-display text-base font-extrabold text-[#102F68]">
          {form.id ? 'Edit Category' : 'Add Category'}
        </h2>
        <input
          required
          placeholder="Category name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            placeholder="Hindi name"
            value={form.hindiName}
            onChange={(e) => setForm({ ...form, hindiName: e.target.value })}
            className="h-10 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm"
          />
          <input
            type="number"
            min="1"
            placeholder="Order"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: e.target.value })}
            className="h-10 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Short description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-3 text-sm"
        />
        <ImagePickerField
          imageKey={form.imageKey}
          imageUrl={form.imageUrl}
          onChangeKey={(val) => setForm({ ...form, imageKey: val })}
          onChangeUrl={(val) => setForm({ ...form, imageUrl: val })}
          onToast={onToast}
        />
        <label className="flex items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={form.visible}
            onChange={(e) => setForm({ ...form, visible: e.target.checked })}
          />
          Visible on website
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            className="h-10 flex-1 rounded-xl bg-[#102F68] text-xs font-bold text-[#FFC400]"
          >
            {form.id ? 'Update Category' : 'Add Category'}
          </button>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(emptyForm)}
              className="h-10 rounded-xl border border-[#DCE4F0] px-4 text-xs font-bold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="max-h-[540px] space-y-2 overflow-y-auto rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm lg:col-span-7">
        {[...data.categories]
          .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
          .map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#102F68]">
                  #{c.order} {c.name}{' '}
                  {!c.visible && <span className="text-red-500">(Hidden)</span>}
                </p>
                <p className="truncate text-[11px] text-[#172033]/65">
                  {c.hindiName} · {c.slug}
                </p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  onClick={() => setForm({ ...emptyForm, ...c, id: c.id })}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE4F0] bg-white text-[#102F68]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Delete category?')) return
                    await api.deleteCategory(c.id)
                    onToast('success', 'Category deleted.')
                    await onRefresh()
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}

function BrandsTab({ data, onRefresh, onToast }) {
  const emptyForm = { id: null, name: '', categories: '', note: '', visible: true }
  const [form, setForm] = useState(emptyForm)

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        name: form.name,
        categories: form.categories
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        note: form.note,
        visible: Boolean(form.visible),
      }
      if (form.id) {
        await api.updateBrand(form.id, payload)
        onToast('success', 'Brand updated.')
      } else {
        await api.createBrand(payload)
        onToast('success', 'Brand added.')
      }
      setForm(emptyForm)
      await onRefresh()
    } catch (err) {
      onToast('error', err.message)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-3 rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm lg:col-span-5"
      >
        <h2 className="font-display text-base font-extrabold text-[#102F68]">
          {form.id ? 'Edit Brand' : 'Add Brand'}
        </h2>
        <input
          required
          placeholder="Brand name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm"
        />
        <input
          placeholder="Categories (comma separated)"
          value={form.categories}
          onChange={(e) => setForm({ ...form, categories: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm"
        />
        <input
          placeholder="Short note (e.g. Seen on shop shelf)"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm"
        />
        <label className="flex items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={form.visible}
            onChange={(e) => setForm({ ...form, visible: e.target.checked })}
          />
          Visible on website
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            className="h-10 flex-1 rounded-xl bg-[#102F68] text-xs font-bold text-[#FFC400]"
          >
            {form.id ? 'Update Brand' : 'Add Brand'}
          </button>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(emptyForm)}
              className="h-10 rounded-xl border border-[#DCE4F0] px-4 text-xs font-bold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-2 rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm lg:col-span-7">
        {data.brands.map((b) => (
          <div
            key={b.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 py-2.5"
          >
            <div>
              <p className="text-xs font-bold text-[#102F68]">
                {b.name}{' '}
                {!b.visible && <span className="text-red-500">(Hidden)</span>}
              </p>
              <p className="text-[11px] text-[#172033]/65">
                {(b.categories || []).join(', ') || b.note}
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    id: b.id,
                    name: b.name,
                    categories: (b.categories || []).join(', '),
                    note: b.note || '',
                    visible: b.visible !== false,
                  })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE4F0] bg-white text-[#102F68]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm('Delete brand?')) return
                  await api.deleteBrand(b.id)
                  onToast('success', 'Brand deleted.')
                  await onRefresh()
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function GalleryTab({ data, onRefresh, onToast }) {
  const emptyForm = {
    id: null,
    title: '',
    caption: '',
    group: 'Shop Views',
    imageKey: 'interiorShop',
    imageUrl: '',
    order: data.gallery.length + 1,
    visible: true,
  }
  const [form, setForm] = useState(emptyForm)

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        title: form.title,
        caption: form.caption,
        group: form.group,
        imageKey: form.imageKey,
        imageUrl: form.imageUrl,
        order: Number(form.order) || 1,
        visible: Boolean(form.visible),
      }
      if (form.id) {
        await api.updateGallery(form.id, payload)
        onToast('success', 'Gallery photo updated.')
      } else {
        await api.createGallery(payload)
        onToast('success', 'Gallery photo added.')
      }
      setForm(emptyForm)
      await onRefresh()
    } catch (err) {
      onToast('error', err.message)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-3 rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm lg:col-span-5"
      >
        <h2 className="font-display text-base font-extrabold text-[#102F68]">
          {form.id ? 'Edit Photo' : 'Add Gallery Photo'}
        </h2>
        <input
          required
          placeholder="Photo title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm"
        />
        <textarea
          rows={2}
          placeholder="Caption"
          value={form.caption}
          onChange={(e) => setForm({ ...form, caption: e.target.value })}
          className="w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-3 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={form.group}
            onChange={(e) => setForm({ ...form, group: e.target.value })}
            className="h-10 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-xs font-semibold"
          >
            <option>Shop Views</option>
            <option>Electrical</option>
            <option>Hardware</option>
            <option>Paints</option>
            <option>Plumbing</option>
          </select>
          <input
            type="number"
            min="1"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: e.target.value })}
            className="h-10 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-xs"
          />
        </div>
        <ImagePickerField
          imageKey={form.imageKey}
          imageUrl={form.imageUrl}
          onChangeKey={(val) => setForm({ ...form, imageKey: val })}
          onChangeUrl={(val) => setForm({ ...form, imageUrl: val })}
          onToast={onToast}
        />
        <label className="flex items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={form.visible}
            onChange={(e) => setForm({ ...form, visible: e.target.checked })}
          />
          Visible on website
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            className="h-10 flex-1 rounded-xl bg-[#102F68] text-xs font-bold text-[#FFC400]"
          >
            {form.id ? 'Update Photo' : 'Add Photo'}
          </button>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(emptyForm)}
              className="h-10 rounded-xl border border-[#DCE4F0] px-4 text-xs font-bold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm sm:grid-cols-2 lg:col-span-7">
        {[...data.gallery]
          .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
          .map((g) => (
            <div
              key={g.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#DCE4F0] bg-[#F4F6FA]"
            >
              <img
                src={resolveImageSrc(g)}
                alt={g.title}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="flex items-center justify-between gap-2 p-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#102F68]">
                    {g.title}
                  </p>
                  <p className="text-[10px] text-[#172033]/65">
                    #{g.order} · {g.group} {!g.visible ? '(Hidden)' : ''}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => setForm({ ...emptyForm, ...g, id: g.id })}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border bg-white text-[#102F68]"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm('Delete photo?')) return
                      await api.deleteGallery(g.id)
                      onToast('success', 'Photo deleted.')
                      await onRefresh()
                    }}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}

function EnquiriesTab({ data, onRefresh, onToast }) {
  const [filter, setFilter] = useState('all')
  const items = data.enquiries.filter((e) =>
    filter === 'all' ? true : e.status === filter || e.enquiryType === filter,
  )

  return (
    <div className="space-y-4 rounded-2xl border border-[#DCE4F0] bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-extrabold text-[#102F68]">
          Customer &amp; Bulk Enquiries ({items.length})
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {['all', 'pending', 'contacted', 'resolved', 'bulk'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                filter === f
                  ? 'bg-[#102F68] text-[#FFC400]'
                  : 'border border-[#DCE4F0] bg-[#F4F6FA] text-[#172033]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#172033]/65">
          No enquiries in this view yet.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((enq) => (
            <div
              key={enq.id}
              className="rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-sm font-extrabold text-[#102F68]">
                    {enq.name}{' '}
                    <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#102F68]">
                      {enq.enquiryType}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#172033]/80">
                    Phone: <strong>{enq.phone}</strong>
                    {enq.email ? ` · ${enq.email}` : ''} ·{' '}
                    {new Date(enq.createdAt).toLocaleString('en-IN')}
                  </p>
                  {enq.productOrCategory && (
                    <p className="mt-1 text-xs font-semibold text-[#102F68]">
                      Item/Category: {enq.productOrCategory}{' '}
                      {enq.quantity ? `(${enq.quantity})` : ''}
                    </p>
                  )}
                  <p className="mt-1.5 text-sm text-[#172033]">{enq.message}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={enq.status}
                    onChange={async (e) => {
                      await api.updateEnquiryStatus(enq.id, e.target.value)
                      onToast('success', 'Enquiry status updated.')
                      await onRefresh()
                    }}
                    className="h-9 rounded-lg border border-[#DCE4F0] bg-white px-2.5 text-xs font-bold text-[#102F68]"
                  >
                    <option value="pending">Pending</option>
                    <option value="contacted">Contacted</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <a
                    href={buildWhatsAppLink(
                      enq.phone,
                      `Hello ${enq.name}, this is Kumar Center responding to your enquiry.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#FFC400] px-3 text-xs font-bold text-[#102F68]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Reply
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm('Delete enquiry?')) return
                      await api.deleteEnquiry(enq.id)
                      onToast('success', 'Enquiry deleted.')
                      await onRefresh()
                    }}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function SettingsTab({ data, onRefresh, onToast }) {
  const [form, setForm] = useState(data.settings)
  const [saving, setSaving] = useState(false)

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.updateSettings({
        ...form,
        openHour: Number(form.openHour),
        closeHour: Number(form.closeHour),
      })
      onToast('success', 'Website settings saved.')
      await onRefresh()
    } catch (err) {
      onToast('error', err.message)
    } finally {
      setSaving(false)
    }
  }

  const updateTimelineItem = (idx, field, value) => {
    const next = [...(form.ownerTimeline || [])]
    next[idx] = { ...next[idx], [field]: value }
    setForm({ ...form, ownerTimeline: next })
  }

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 rounded-2xl border border-[#DCE4F0] bg-white p-6 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-extrabold text-[#102F68]">
          Website &amp; Founder Settings
        </h2>
        <button
          type="submit"
          disabled={saving}
          className="h-10 rounded-xl bg-[#102F68] px-5 text-xs font-bold text-[#FFC400]"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Phone Number" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
        <Field label="WhatsApp Number (with 91)" value={form.whatsappNumber} onChange={(v) => setForm({ ...form, whatsappNumber: v })} />
        <Field label="Business Email (editable placeholder)" value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="Leave blank until confirmed" />
        <Field label="Opening Hours Label" value={form.openingHoursLabel} onChange={(v) => setForm({ ...form, openingHoursLabel: v })} />
        <Field label="Open Hour (0-23 IST)" type="number" value={form.openHour} onChange={(v) => setForm({ ...form, openHour: v })} />
        <Field label="Close Hour (1-24 IST)" type="number" value={form.closeHour} onChange={(v) => setForm({ ...form, closeHour: v })} />
        <div className="sm:col-span-2">
          <Field label="Hero Headline" value={form.heroHeadline} onChange={(v) => setForm({ ...form, heroHeadline: v })} />
        </div>
        <div className="sm:col-span-2">
          <Field label="Hindi Banner Line" value={form.hindiBanner} onChange={(v) => setForm({ ...form, hindiBanner: v })} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold text-[#102F68]">
            Founder Biography ({form.ownerName})
          </label>
          <textarea
            rows={3}
            value={form.ownerBio}
            onChange={(e) => setForm({ ...form, ownerBio: e.target.value })}
            className="w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-3 text-sm"
          />
        </div>
      </div>

      <div className="border-t border-[#DCE4F0] pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-sm font-extrabold text-[#102F68]">
            Editable Business Timeline
          </h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                ownerTimeline: [
                  ...(form.ownerTimeline || []),
                  {
                    id: `tl-${Date.now()}`,
                    year: '',
                    title: '',
                    description: '',
                    isPlaceholder: false,
                  },
                ],
              })
            }
            className="rounded-lg bg-[#F4F6FA] px-3 py-1.5 text-xs font-bold text-[#102F68]"
          >
            + Add Milestone
          </button>
        </div>

        <div className="space-y-3">
          {(form.ownerTimeline || []).map((item, idx) => (
            <div
              key={item.id}
              className="grid grid-cols-1 gap-2 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-3 sm:grid-cols-12"
            >
              <input
                placeholder="Year"
                value={item.year}
                onChange={(e) => updateTimelineItem(idx, 'year', e.target.value)}
                className="h-9 rounded-lg border bg-white px-2.5 text-xs sm:col-span-2"
              />
              <input
                placeholder="Title"
                value={item.title}
                onChange={(e) => updateTimelineItem(idx, 'title', e.target.value)}
                className="h-9 rounded-lg border bg-white px-2.5 text-xs sm:col-span-4"
              />
              <input
                placeholder="Verified milestone description"
                value={item.description}
                onChange={(e) => updateTimelineItem(idx, 'description', e.target.value)}
                className="h-9 rounded-lg border bg-white px-2.5 text-xs sm:col-span-5"
              />
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    ownerTimeline: form.ownerTimeline.filter((_, i) => i !== idx),
                  })
                }
                className="inline-flex h-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 sm:col-span-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  )
}

function Field({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-bold text-[#102F68]">
        {label}
      </label>
      <input
        type={type}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-sm"
      />
    </div>
  )
}
