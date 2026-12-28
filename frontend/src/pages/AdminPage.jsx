import {
  Award,
  Camera,
  CheckCircle2,
  ClipboardList,
  Copy,
  ExternalLink,
  ImagePlus,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Package,
  PackageCheck,
  Pencil,
  Phone,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MEDIA_MAP, MEDIA_OPTIONS, resolveImageSrc } from '../data/media'
import { api, formatProductPrice, normalizeAvailability } from '../lib/api'
import {
  CALL_HOURS_MESSAGE,
  ENQUIRY_EMAIL_SUBJECT,
  buildCustomerEmailBody,
  buildCustomerEnquiryReplyMessage,
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppReplyUrl,
  copyTextSafely,
  isCallWindowOpenIST,
  isMobileDevice,
  isValidCustomerEmail,
  normalizeIndianPhone,
} from '../lib/phone'

const AdminOverview3D = lazy(() => import('../components/AdminOverview3D'))

const TABS = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'products', label: 'Products', Icon: Package },
  { id: 'availability', label: 'Availability', Icon: PackageCheck },
  { id: 'categories', label: 'Categories', Icon: Layers },
  { id: 'brands', label: 'Brands', Icon: Award },
  { id: 'gallery', label: 'Gallery', Icon: Camera },
  { id: 'enquiries', label: 'Enquiries', Icon: ClipboardList },
  { id: 'settings', label: 'Store Settings', Icon: Settings },
  { id: 'security', label: 'Security', Icon: ShieldCheck },
]

const AVAIL_BADGES = {
  in_stock: { label: 'In Stock', cls: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  confirm: { label: 'Confirm', cls: 'border-[#FFC400]/50 bg-[#FFF8DC] text-[#7A5900]' },
  out_of_stock: { label: 'Unavailable', cls: 'border-slate-300 bg-slate-100 text-slate-700' },
}

const INPUT_CLS =
  'h-10 w-full rounded-xl border border-[#E6DEC9] bg-[#FCFBF7] px-3 text-sm text-[#172033] transition focus:border-[#102F68] focus:bg-white focus:outline-none'

function ImagePickerField({
  imageKey,
  imageUrl,
  onChangeKey,
  onChangeUrl,
  onToast,
  suggestedName = 'product',
  onImportErrorChange,
  imageFit = 'contain',
}) {
  const [uploading, setUploading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [urlError, setUrlError] = useState('')
  const [previewFailed, setPreviewFailed] = useState(false)
  const [storageNotice, setStorageNotice] = useState('')

  const effectivePreview = imageUrl?.trim()
    ? imageUrl.trim()
    : imageKey && MEDIA_MAP[imageKey]
      ? MEDIA_MAP[imageKey]
      : null

  const updateUrlError = (msg) => {
    setUrlError(msg)
    onImportErrorChange?.(Boolean(msg))
  }

  const handleImportUrl = async () => {
    const raw = (imageUrl || '').trim()
    if (!raw) {
      updateUrlError('Please paste a direct image URL (https://...) first.')
      return
    }
    if (raw.startsWith('/uploads/')) {
      updateUrlError('')
      setPreviewFailed(false)
      onToast?.('success', 'This image is already stored securely on the server.')
      return
    }
    setImporting(true)
    updateUrlError('')
    setPreviewFailed(false)
    setStorageNotice('')
    try {
      const res = await api.importImage(raw, suggestedName)
      onChangeUrl(res.url)
      setPreviewFailed(false)
      setStorageNotice(
        res.storage === 'cloudinary'
          ? 'Saved to Cloudinary persistent storage.'
          : 'Imported & verified. Configure CLOUDINARY_* env vars in production for persistent cloud storage.',
      )
      onToast?.('success', 'Image validated, imported, and ready to save.')
    } catch (err) {
      updateUrlError(err.message || 'Could not validate or import that image URL.')
      onToast?.('error', err.message || 'Image import failed.')
    } finally {
      setImporting(false)
    }
  }

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 3 * 1024 * 1024) {
      updateUrlError('Image must be smaller than 3 MB.')
      onToast?.('error', 'Image must be smaller than 3 MB.')
      return
    }
    setUploading(true)
    updateUrlError('')
    setPreviewFailed(false)
    setStorageNotice('')
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('Could not read file.'))
        reader.readAsDataURL(file)
      })
      const res = await api.uploadImage(file.name, dataUrl)
      onChangeUrl(res.url)
      setStorageNotice(
        res.storage === 'cloudinary'
          ? 'Uploaded to Cloudinary persistent storage.'
          : 'Uploaded & verified (local dev storage).',
      )
      onToast?.('success', 'Image uploaded securely.')
    } catch (err) {
      updateUrlError(err.message)
      onToast?.('error', err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="space-y-2.5 rounded-xl border border-[#EAE2D0] bg-[#FAF7F0] p-3">
      <p className="text-[11px] font-bold uppercase tracking-wider text-[#102F68]">
        Product Image (Direct URL or Upload)
      </p>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          placeholder="Paste direct image URL (https://... .jpg/.png/.webp)"
          value={imageUrl || ''}
          onChange={(e) => {
            onChangeUrl(e.target.value)
            updateUrlError('')
            setPreviewFailed(false)
            setStorageNotice('')
          }}
          className={`${INPUT_CLS} flex-1`}
        />
        <button
          type="button"
          onClick={handleImportUrl}
          disabled={importing || !(imageUrl || '').trim()}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[#102F68] px-3.5 text-xs font-bold text-[#FFC400] transition hover:bg-[#1A428A] disabled:opacity-50"
        >
          {importing ? 'Verifying…' : 'Verify & Import'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <select
          value={imageKey || ''}
          onChange={(e) => {
            onChangeKey(e.target.value)
            setPreviewFailed(false)
          }}
          className="h-10 rounded-xl border border-[#E6DEC9] bg-white px-3 text-xs font-medium text-[#172033] focus:border-[#102F68] focus:outline-none"
        >
          <option value="">Select built-in photo...</option>
          {MEDIA_OPTIONS.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}
            </option>
          ))}
        </select>
        <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#102F68]/40 bg-white px-3 text-xs font-bold text-[#102F68] transition hover:border-[#FFC400]">
          <ImagePlus className="h-4 w-4 text-[#D4A017]" />
          <span>{uploading ? 'Uploading…' : 'Upload File'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFile}
            className="hidden"
          />
        </label>
      </div>

      {urlError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">
          {urlError}
        </p>
      )}
      {storageNotice && !urlError && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-800">
          {storageNotice}
        </p>
      )}

      {/* Live preview before saving */}
      {effectivePreview && (
        <div className="flex items-center gap-3 rounded-xl border border-[#E6DEC9] bg-white p-2">
          <div className={`flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EAE2D0] ${imageFit === 'contain' ? 'bg-white p-1' : 'bg-[#FAF7F0]'}`}>
            {previewFailed ? (
              <div className="flex h-full w-full items-center justify-center px-1 text-center text-[10px] font-bold text-red-600">
                Broken URL
              </div>
            ) : (
              <img
                src={effectivePreview}
                alt="Preview"
                onError={() => {
                  setPreviewFailed(true)
                  updateUrlError('Image preview failed to load. Click "Verify & Import" or upload the image file instead.')
                }}
                onLoad={() => setPreviewFailed(false)}
                className={`h-full w-full object-center ${imageFit === 'contain' ? 'object-contain' : 'object-cover'}`}
              />
            )}
          </div>
          <div className="min-w-0 flex-1 text-[11px]">
            <p className="font-bold text-[#102F68]">
              {previewFailed ? 'Preview Error' : 'Live Image Preview'}
            </p>
            <p className="truncate text-[#172033]/65">
              {imageUrl?.trim() || `Built-in: ${imageKey}`}
            </p>
            {imageUrl && (
              <button
                type="button"
                onClick={() => {
                  onChangeUrl('')
                  updateUrlError('')
                  setPreviewFailed(false)
                  setStorageNotice('')
                }}
                className="mt-0.5 font-bold text-red-600 underline"
              >
                Clear URL
              </button>
            )}
          </div>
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
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [data, setData] = useState(null)
  const [loadingData, setLoadingData] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [toast, setToast] = useState(null)

  const showToast = useCallback((type, text) => {
    setToast({ type, text })
    setTimeout(() => setToast(null), 3600)
  }, [])

  const refresh = useCallback(async () => {
    setLoadingData(true)
    setLoadError('')
    try {
      const overview = await api.getAdminOverview()
      setData(overview)
    } catch (err) {
      if (err.message.toLowerCase().includes('auth')) {
        setAuthState('unauth')
      } else {
        setLoadError(err.message)
        showToast('error', err.message)
      }
    } finally {
      setLoadingData(false)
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
    } catch {
      // Always clear local UI state even if session already expired server-side
    } finally {
      setAdminUser(null)
      setData(null)
      setTab('overview')
      setAuthState('unauth')
    }
  }

  const selectTab = (nextTab) => {
    setTab(nextTab)
    setSidebarOpen(false)
  }

  if (authState === 'checking') {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#FAF7F0] text-sm font-semibold text-[#102F68]">
        Verifying secure admin session…
      </div>
    )
  }

  if (authState === 'unauth') {
    return (
      <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B214B] via-[#102F68] to-[#081736] p-4">
        <div
          aria-hidden="true"
          className="architectural-grid pointer-events-none absolute inset-0 opacity-45"
        />
        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-[#FFC400]/25 bg-[#FFFEFB] shadow-[0_32px_72px_-20px_rgba(3,10,24,0.85)]">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#102F68] via-[#FFC400] to-[#102F68]" />
          <div className="p-7 sm:p-8">
            <div className="mb-6 flex items-center gap-3.5">
              <img
                src={MEDIA_MAP.logo}
                alt="Kumar Center"
                className="h-14 w-14 rounded-full bg-white p-0.5 ring-2 ring-[#FFC400]"
              />
              <div>
                <h1 className="font-display text-xl font-extrabold text-[#102F68]">
                  Kumar Center Admin
                </h1>
                <p className="font-hindi text-xs font-semibold text-[#9A7200]">
                  कुमार सेंटर · Private Owner Portal
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#102F68]">
                  Administrator Email
                </label>
                <input
                  required
                  type="email"
                  autoComplete="username"
                  value={loginForm.email}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, email: e.target.value })
                  }
                  placeholder="Enter admin email"
                  className="h-11 w-full rounded-xl border border-[#E6DEC9] bg-[#FAF7F0] px-3.5 text-sm text-[#172033] focus:border-[#102F68] focus:bg-white focus:outline-none"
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
                  placeholder="Enter password"
                  className="h-11 w-full rounded-xl border border-[#E6DEC9] bg-[#FAF7F0] px-3.5 text-sm text-[#172033] focus:border-[#102F68] focus:bg-white focus:outline-none"
                />
              </div>

              {loginError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                >
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#102F68] text-sm font-bold text-[#FFC400] shadow-md transition hover:bg-[#1A428A] disabled:opacity-60"
              >
                <Lock className="h-4 w-4" />
                <span>{loggingIn ? 'Authenticating…' : 'Sign In Securely'}</span>
              </button>
            </form>

            <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#172033]/65">
              <ShieldCheck className="h-3.5 w-3.5 text-[#102F68]" />
              <span>HttpOnly Session · CSRF Protected · No Public Signup</span>
            </p>

            <div className="mt-4 border-t border-[#EAE2D0] pt-4 text-center">
              <Link
                to="/"
                className="text-xs font-bold text-[#102F68] underline underline-offset-4 hover:text-[#1A428A]"
              >
                ← Back to Kumar Center Website
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const activeTabMeta = TABS.find((t) => t.id === tab) || TABS[0]

  return (
    <div className="flex min-h-svh bg-[#FAF7F0] text-[#172033]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0B214B]/70 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col bg-gradient-to-b from-[#0B214B] to-[#102F68] text-white shadow-xl transition-transform duration-200 lg:sticky lg:top-0 lg:h-svh lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/12 px-5 py-4">
          <div className="flex items-center gap-3">
            <img
              src={MEDIA_MAP.logo}
              alt="Kumar Center"
              className="h-10 w-10 rounded-full bg-white p-0.5 ring-2 ring-[#FFC400]"
            />
            <div className="min-w-0 leading-tight">
              <p className="font-display truncate text-sm font-extrabold">
                Kumar Center
              </p>
              <p className="font-hindi text-[11px] font-semibold text-[#FFC400]">
                कुमार सेंटर · Admin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav
          aria-label="Admin Navigation"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        >
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id
            const newCount =
              id === 'enquiries' ? data?.stats?.pendingEnquiries || 0 : 0
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectTab(id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                  active
                    ? 'bg-[#FFC400] text-[#102F68] shadow-sm'
                    : 'text-[#DCE4F0] hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {newCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active ? 'bg-[#102F68] text-[#FFC400]' : 'bg-[#FFC400] text-[#102F68]'
                    }`}
                  >
                    {newCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-white/12 p-4">
          <div className="mb-3 rounded-xl bg-white/[0.08] px-3 py-2 text-[11px] leading-snug text-[#DCE4F0]">
            <p className="truncate font-bold text-white">{adminUser?.email}</p>
            <p className="mt-0.5">
              Store:{' '}
              <span className="font-bold text-[#FFC400]">
                {data?.storageMode === 'mongo' ? 'MongoDB' : 'Local JSON'}
              </span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/"
              className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-white/20 bg-white/10 text-[11px] font-bold text-white hover:bg-white/20"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#FFC400]" />
              <span>Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-[#FFC400] text-[11px] font-extrabold text-[#102F68] hover:bg-[#FFD02C]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Warm Cream Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#EAE2D0] bg-[#FAF7F0]/95 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E6DEC9] bg-white text-[#102F68] lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display truncate text-base font-extrabold text-[#102F68] sm:text-lg">
                {activeTabMeta.label}
              </h1>
              <p className="hidden text-[11px] text-[#172033]/60 sm:block">
                Kumar Center · Getalsud Bazar, Angara, Ranchi
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800 sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secured Session
            </span>
            <button
              type="button"
              onClick={refresh}
              disabled={loadingData}
              className="h-9 rounded-xl border border-[#E6DEC9] bg-white px-3 text-xs font-bold text-[#102F68] hover:border-[#FFC400]"
            >
              {loadingData ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </header>

        {/* Toast */}
        {toast && (
          <div
            role="status"
            className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border border-[#E6DEC9] bg-white px-4 py-3 text-xs font-bold shadow-xl"
          >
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

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
          {loadError && !data ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-semibold text-red-700">
              {loadError}
            </div>
          ) : !data ? (
            <div className="py-16 text-center text-sm font-medium text-[#102F68]">
              Loading dashboard data…
            </div>
          ) : (
            <>
              {tab === 'overview' && <OverviewTab data={data} setTab={selectTab} />}
              {tab === 'products' && (
                <ProductsTab data={data} onRefresh={refresh} onToast={showToast} />
              )}
              {tab === 'availability' && (
                <AvailabilityTab data={data} onRefresh={refresh} onToast={showToast} />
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
              {tab === 'security' && (
                <SecurityTab data={data} adminUser={adminUser} onToast={showToast} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}

function OverviewTab({ data, setTab }) {
  const s = data.stats
  const analytics = data.analytics || {
    byType: { general: 0, product: 0, bulk: 0 },
    last7Days: [],
  }
  const maxDay = Math.max(1, ...(analytics.last7Days || []).map((d) => d.count))

  const cards = [
    { label: 'Total Products', value: s.totalProducts, tab: 'products' },
    { label: 'Available', value: s.availableProducts ?? 0, tab: 'availability' },
    { label: 'Unavailable', value: s.unavailableProducts ?? 0, tab: 'availability' },
    { label: 'Categories', value: s.totalCategories, tab: 'categories' },
    { label: 'Brands', value: s.totalBrands, tab: 'brands' },
    { label: 'New Enquiries', value: s.pendingEnquiries, tab: 'enquiries', accent: true },
  ]

  return (
    <div className="space-y-6">
      {/* Tasteful Navy & Gold Overview Banner with Single Lightweight 3D Accent */}
      <div className="relative flex flex-col items-start justify-between gap-4 overflow-hidden rounded-3xl border border-[#FFC400]/30 bg-gradient-to-r from-[#0B214B] via-[#102F68] to-[#173D78] p-6 text-white shadow-lg sm:flex-row sm:items-center">
        <div
          aria-hidden="true"
          className="architectural-grid pointer-events-none absolute inset-0 opacity-35"
        />
        <div className="relative z-10 max-w-xl">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC400]/40 bg-[#FFC400]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FFC400]">
            Serving Getalsud Since 2000
          </p>
          <h2 className="font-display mt-2.5 text-xl font-extrabold sm:text-2xl">
            Store Control Overview
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#DCE4F0] sm:text-sm">
            Manage products, fixed or enquiry pricing, availability, brands, real shop
            gallery photos, and customer enquiries from one secure workspace.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('products')}
              className="rounded-xl bg-[#FFC400] px-4 py-2 text-xs font-extrabold text-[#102F68] hover:bg-[#FFD02C]"
            >
              Manage Products
            </button>
            <button
              type="button"
              onClick={() => setTab('enquiries')}
              className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              View Enquiries ({s.totalEnquiries})
            </button>
          </div>
        </div>

        <div className="relative z-10 self-end sm:self-center">
          <Suspense
            fallback={
              <div className="h-24 w-24 rounded-full border-2 border-[#FFC400]/40 sm:h-28 sm:w-28" />
            }
          >
            <AdminOverview3D />
          </Suspense>
        </div>
      </div>

      {/* Gold-Accented Statistics Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => setTab(c.tab)}
            className="group relative overflow-hidden rounded-2xl border border-[#E6DEC9] bg-white p-4 text-left shadow-xs transition hover:border-[#FFC400] hover:shadow-md"
          >
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FFC400] to-[#E6C265] opacity-80" />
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

      {/* Analytics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs lg:col-span-7">
          <h3 className="font-display text-base font-extrabold text-[#102F68]">
            Enquiry Trend (Last 7 Days)
          </h3>
          <p className="mt-0.5 text-xs text-[#172033]/60">
            Live count from saved customer &amp; bulk enquiries.
          </p>
          <div className="mt-5 flex h-36 items-end justify-between gap-2">
            {(analytics.last7Days || []).map((day) => {
              const pct = Math.max(8, Math.round((day.count / maxDay) * 100))
              return (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-[#102F68]">
                    {day.count}
                  </span>
                  <div className="flex h-24 w-full items-end rounded-lg bg-[#FAF7F0] p-1">
                    <div
                      style={{ height: `${day.count > 0 ? pct : 6}%` }}
                      className={`w-full rounded-md transition-all ${
                        day.count > 0 ? 'bg-[#102F68]' : 'bg-[#EAE2D0]'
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

        <div className="rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs lg:col-span-5">
          <h3 className="font-display text-base font-extrabold text-[#102F68]">
            Enquiries by Type
          </h3>
          <div className="mt-4 space-y-3">
            {[
              { label: 'General', value: analytics.byType?.general || 0, color: 'bg-[#102F68]' },
              { label: 'Product', value: analytics.byType?.product || 0, color: 'bg-[#1A428A]' },
              { label: 'Bulk Quotation', value: analytics.byType?.bulk || 0, color: 'bg-[#FFC400]' },
            ].map((row) => {
              const total = Math.max(1, s.totalEnquiries || 0)
              const width = s.totalEnquiries > 0 ? Math.round((row.value / total) * 100) : 0
              return (
                <div key={row.label}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <span>{row.label}</span>
                    <span className="font-bold text-[#102F68]">{row.value}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FAF7F0]">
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

      {/* Recent Enquiries + Admin Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-[#102F68]">
              Recent Enquiries
            </h3>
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
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#EAE2D0] bg-[#FCFBF7] p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#102F68]">
                      {e.name} · {e.phone}
                    </p>
                    <p className="mt-0.5 truncate text-[#172033]/75">{e.message}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#FFF8DC] px-2 py-0.5 text-[10px] font-bold uppercase text-[#7A5900]">
                    {e.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs">
          <h3 className="font-display mb-3 text-base font-extrabold text-[#102F68]">
            Recent Admin Activity
          </h3>
          {(data.activityLog || []).length === 0 ? (
            <p className="py-6 text-center text-xs text-[#172033]/60">
              Admin actions will appear here automatically.
            </p>
          ) : (
            <ul className="space-y-2">
              {data.activityLog.slice(0, 7).map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[#FCFBF7] px-3 py-2 text-xs"
                >
                  <span className="truncate">
                    <strong className="text-[#102F68]">{a.action}:</strong> {a.detail}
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
  const emptyForm = useMemo(
    () => ({
      id: null,
      name: '',
      categorySlug: data.categories[0]?.slug || '',
      subcategory: '',
      brand: '',
      description: '',
      specifications: '',
      priceType: 'enquiry',
      price: '',
      availability: 'confirm',
      active: true,
      featured: false,
      imageKey: 'electricalShowcase',
      imageUrl: '',
      isIllustrative: false,
    }),
    [data.categories],
  )
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [hasImageError, setHasImageError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const PAGE_SIZE = 20
  const selectedCatObj = data.categories.find((c) => c.slug === form.categorySlug)
  const availableSubs = selectedCatObj?.subcategories || []
  const catNameMap = useMemo(() => {
    const map = {}
    data.categories.forEach((c) => {
      map[c.slug] = c.name
    })
    return map
  }, [data.categories])

  const filtered = useMemo(
    () =>
      data.products.filter((p) => {
        const matchCat = catFilter === 'all' || p.categorySlug === catFilter
        const q = search.trim().toLowerCase()
        const matchQ =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q) ||
          (p.subcategory || '').toLowerCase().includes(q)
        const matchStatus =
          statusFilter === 'all'
            ? true
            : statusFilter === 'featured'
              ? Boolean(p.featured)
              : statusFilter === 'active'
                ? p.active !== false
                : statusFilter === 'inactive'
                  ? p.active === false
                  : statusFilter === 'in_stock'
                    ? p.active !== false && normalizeAvailability(p.availability) === 'in_stock'
                    : normalizeAvailability(p.availability) === 'out_of_stock'
        return matchCat && matchQ && matchStatus
      }),
    [data.products, catFilter, search, statusFilter],
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedProducts = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const handleQuickToggle = async (id, patch, msg) => {
    setBusyId(id)
    try {
      await api.quickUpdateProduct(id, patch)
      onToast('success', msg)
      await onRefresh()
    } catch (err) {
      onToast('error', err.message)
    } finally {
      setBusyId(null)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (form.priceType === 'fixed' && (!form.price || Number(form.price) <= 0)) {
      onToast('error', 'Enter a valid positive fixed price.')
      return
    }
    if (hasImageError) {
      onToast('error', 'Please fix or clear the invalid product image before saving.')
      return
    }
    setSaving(true)
    try {
      const payload = {
        name: form.name,
        categorySlug: form.categorySlug,
        subcategory: form.subcategory,
        brand: form.brand,
        description: form.description,
        specifications: form.specifications,
        priceType: form.priceType,
        price: form.priceType === 'fixed' ? Number(form.price) : null,
        availability: form.availability,
        active: Boolean(form.active),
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
    if (!window.confirm('Delete this product permanently?')) return
    try {
      await api.deleteProduct(id)
      onToast('success', 'Product deleted.')
      await onRefresh()
    } catch (err) {
      onToast('error', err.message)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="space-y-3 rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs xl:col-span-5"
      >
        <h2 className="font-display text-base font-extrabold text-[#102F68]">
          {form.id ? 'Edit Product' : 'Add New Product'}
        </h2>
        <input
          required
          placeholder="Product name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={INPUT_CLS}
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <select
            required
            value={form.categorySlug}
            onChange={(e) => setForm({ ...form, categorySlug: e.target.value, subcategory: '' })}
            className={INPUT_CLS}
          >
            {data.categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            list="subcat-suggestions"
            placeholder="Subcategory (optional)"
            value={form.subcategory}
            onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
            className={INPUT_CLS}
          />
          <datalist id="subcat-suggestions">
            {availableSubs.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>

        <input
          placeholder="Brand (optional)"
          value={form.brand}
          onChange={(e) => setForm({ ...form, brand: e.target.value })}
          className={INPUT_CLS}
        />

        {/* Pricing Control */}
        <div className="rounded-xl border border-[#EAE2D0] bg-[#FAF7F0] p-3">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#102F68]">
            Pricing Mode
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setForm({ ...form, priceType: 'enquiry', price: '' })}
              className={`h-9 rounded-lg text-xs font-bold transition ${
                form.priceType === 'enquiry'
                  ? 'bg-[#102F68] text-[#FFC400]'
                  : 'border border-[#E6DEC9] bg-white text-[#172033]'
              }`}
            >
              Price on Enquiry
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, priceType: 'fixed' })}
              className={`h-9 rounded-lg text-xs font-bold transition ${
                form.priceType === 'fixed'
                  ? 'bg-[#102F68] text-[#FFC400]'
                  : 'border border-[#E6DEC9] bg-white text-[#172033]'
              }`}
            >
              Fixed Price (₹)
            </button>
          </div>
          {form.priceType === 'fixed' && (
            <input
              required
              type="number"
              min="1"
              step="any"
              placeholder="Enter fixed price in INR (e.g. 450)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className={`${INPUT_CLS} mt-2`}
            />
          )}
        </div>

        <textarea
          rows={2}
          placeholder="Short description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-[#E6DEC9] bg-[#FCFBF7] p-3 text-sm focus:border-[#102F68] focus:bg-white focus:outline-none"
        />
        <textarea
          rows={2}
          placeholder="Specifications (verified details only)"
          value={form.specifications}
          onChange={(e) => setForm({ ...form, specifications: e.target.value })}
          className="w-full rounded-xl border border-[#E6DEC9] bg-[#FCFBF7] p-3 text-sm focus:border-[#102F68] focus:bg-white focus:outline-none"
        />

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <select
            value={form.availability}
            onChange={(e) => setForm({ ...form, availability: e.target.value })}
            className="h-10 rounded-xl border border-[#E6DEC9] bg-[#FCFBF7] px-2.5 text-xs font-semibold"
          >
            <option value="confirm">Confirm</option>
            <option value="in_stock">In Stock</option>
            <option value="out_of_stock">Unavailable</option>
          </select>
          <label className="flex h-10 items-center gap-2 rounded-xl border border-[#E6DEC9] bg-[#FCFBF7] px-3 text-xs font-semibold">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
            />
            Active
          </label>
          <label className="flex h-10 items-center gap-2 rounded-xl border border-[#E6DEC9] bg-[#FCFBF7] px-3 text-xs font-semibold">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            Featured
          </label>
        </div>

        <ImagePickerField
          imageKey={form.imageKey}
          imageUrl={form.imageUrl}
          suggestedName={form.name || 'product'}
          onChangeKey={(val) => setForm({ ...form, imageKey: val })}
          onChangeUrl={(val) => setForm({ ...form, imageUrl: val })}
          onImportErrorChange={setHasImageError}
          onToast={onToast}
        />

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#102F68] text-xs font-bold text-[#FFC400] hover:bg-[#1A428A] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Saving…' : form.id ? 'Update Product' : 'Add Product'}
          </button>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(emptyForm)}
              className="h-10 rounded-xl border border-[#E6DEC9] px-4 text-xs font-bold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Scalable Product Table (supports 100–500 products with filters & pagination) */}
      <div className="space-y-3 rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs xl:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-extrabold text-[#102F68]">
            Products ({filtered.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#102F68]/50" />
              <input
                type="search"
                placeholder="Search name/brand..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                className="h-9 rounded-lg border border-[#E6DEC9] bg-[#FCFBF7] pl-8 pr-2.5 text-xs focus:border-[#102F68] focus:outline-none"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => {
                setCatFilter(e.target.value)
                setPage(1)
              }}
              className="h-9 rounded-lg border border-[#E6DEC9] bg-[#FCFBF7] px-2.5 text-xs font-semibold"
            >
              <option value="all">All Categories</option>
              {data.categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              className="h-9 rounded-lg border border-[#E6DEC9] bg-[#FCFBF7] px-2.5 text-xs font-semibold"
            >
              <option value="all">All Status</option>
              <option value="featured">Featured Only</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="in_stock">In Stock</option>
              <option value="out_of_stock">Unavailable</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#EAE2D0]">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="bg-[#FAF7F0] text-[10px] font-bold uppercase tracking-wider text-[#102F68]">
              <tr>
                <th className="px-3 py-2.5">Product</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5">Brand</th>
                <th className="px-3 py-2.5">Price</th>
                <th className="px-3 py-2.5">Availability</th>
                <th className="px-3 py-2.5">Active</th>
                <th className="px-3 py-2.5">Featured</th>
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE2D0]">
              {pagedProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-[#172033]/60">
                    No matching products found.
                  </td>
                </tr>
              ) : (
                pagedProducts.map((p) => {
                  const thumb = resolveImageSrc(p)
                  const badge = AVAIL_BADGES[normalizeAvailability(p.availability)] || AVAIL_BADGES.confirm
                  const isBusy = busyId === p.id
                  return (
                    <tr key={p.id} className={p.active === false ? 'bg-slate-50/80 opacity-75' : 'bg-white'}>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EAE2D0] bg-white p-0.5">
                            {thumb && (
                              <img src={thumb} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain object-center" />
                            )}
                          </div>
                          <div className="min-w-0 max-w-[160px]">
                            <p className="truncate font-bold text-[#102F68]">{p.name}</p>
                            {p.subcategory && (
                              <p className="truncate text-[10px] text-[#172033]/60">{p.subcategory}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[130px] truncate px-3 py-2.5 text-[#172033]/80">
                        {catNameMap[p.categorySlug] || p.categorySlug}
                      </td>
                      <td className="max-w-[100px] truncate px-3 py-2.5 text-[#172033]/75">
                        {p.brand || '—'}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-bold text-[#102F68]">
                        {formatProductPrice(p, 'en')}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleQuickToggle(
                              p.id,
                              { active: p.active === false },
                              p.active === false ? 'Product activated.' : 'Product hidden.',
                            )
                          }
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                            p.active === false
                              ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                              : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          }`}
                        >
                          {p.active === false ? 'Inactive' : 'Active'}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleQuickToggle(
                              p.id,
                              { featured: !p.featured },
                              !p.featured ? 'Marked as Featured.' : 'Removed from Featured.',
                            )
                          }
                          aria-label={p.featured ? `Unfeature ${p.name}` : `Feature ${p.name}`}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold transition ${
                            p.featured
                              ? 'border-[#FFC400] bg-[#FFC400] text-[#102F68]'
                              : 'border-[#E6DEC9] bg-[#FAF7F0] text-[#172033]/65 hover:border-[#FFC400]'
                          }`}
                        >
                          <Star className={`h-3 w-3 ${p.featured ? 'fill-current' : ''}`} />
                          <span>{p.featured ? 'Yes' : 'No'}</span>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setForm({
                                ...emptyForm,
                                ...p,
                                id: p.id,
                                availability: normalizeAvailability(p.availability),
                                price: p.priceType === 'fixed' && p.price ? String(p.price) : '',
                                active: p.active !== false,
                              })
                            }
                            aria-label={`Edit ${p.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6DEC9] bg-white text-[#102F68] hover:border-[#FFC400]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id)}
                            aria-label={`Delete ${p.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between gap-2 pt-1 text-xs">
            <span className="text-[#172033]/65">
              Page <strong className="text-[#102F68]">{safePage}</strong> of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 rounded-lg border border-[#E6DEC9] bg-white px-3 font-bold text-[#102F68] disabled:opacity-45"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 rounded-lg border border-[#E6DEC9] bg-white px-3 font-bold text-[#102F68] disabled:opacity-45"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function AvailabilityTab({ data, onRefresh, onToast }) {
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)

  const items = data.products.filter((p) => {
    if (filter === 'all') return true
    if (filter === 'inactive') return p.active === false
    return p.active !== false && normalizeAvailability(p.availability) === filter
  })

  const updateQuick = async (id, patch) => {
    setBusyId(id)
    try {
      await api.quickUpdateProduct(id, patch)
      onToast('success', 'Availability updated.')
      await onRefresh()
    } catch (err) {
      onToast('error', err.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-extrabold text-[#102F68]">
            Quick Availability &amp; Visibility Manager
          </h2>
          <p className="text-xs text-[#172033]/65">
            Changes sync instantly to the public product catalogue.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'in_stock', label: 'In Stock' },
            { id: 'confirm', label: 'Confirm' },
            { id: 'out_of_stock', label: 'Unavailable' },
            { id: 'inactive', label: 'Inactive' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                filter === f.id
                  ? 'bg-[#102F68] text-[#FFC400]'
                  : 'border border-[#E6DEC9] bg-[#FAF7F0] text-[#172033]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {items.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAE2D0] bg-[#FCFBF7] p-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-[#102F68]">{p.name}</p>
              <p className="truncate text-[11px] text-[#172033]/65">
                {formatProductPrice(p, 'en')} · {p.categorySlug}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                disabled={busyId === p.id}
                value={normalizeAvailability(p.availability)}
                onChange={(e) => updateQuick(p.id, { availability: e.target.value })}
                className="h-8 rounded-lg border border-[#E6DEC9] bg-white px-2 text-xs font-bold text-[#102F68]"
              >
                <option value="in_stock">In Stock</option>
                <option value="confirm">Confirm</option>
                <option value="out_of_stock">Unavailable</option>
              </select>
              <button
                type="button"
                disabled={busyId === p.id}
                onClick={() => updateQuick(p.id, { active: p.active === false })}
                className={`h-8 rounded-lg px-2.5 text-[11px] font-bold transition ${
                  p.active === false
                    ? 'border border-slate-300 bg-slate-200 text-slate-700'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {p.active === false ? 'Hidden' : 'Live'}
              </button>
            </div>
          </div>
        ))}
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
    subcategories: '',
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
        subcategories: form.subcategories
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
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
        className="space-y-3 rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs lg:col-span-5"
      >
        <h2 className="font-display text-base font-extrabold text-[#102F68]">
          {form.id ? 'Edit Category' : 'Add Category'}
        </h2>
        <input
          required
          placeholder="Category name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={INPUT_CLS}
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            placeholder="Hindi name"
            value={form.hindiName}
            onChange={(e) => setForm({ ...form, hindiName: e.target.value })}
            className={INPUT_CLS}
          />
          <input
            type="number"
            min="1"
            placeholder="Order"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
        <input
          placeholder="Subcategories (comma separated, e.g. Switches, Sockets, Wires)"
          value={form.subcategories}
          onChange={(e) => setForm({ ...form, subcategories: e.target.value })}
          className={INPUT_CLS}
        />
        <textarea
          rows={2}
          placeholder="Short description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-[#E6DEC9] bg-[#FCFBF7] p-3 text-sm"
        />
        <ImagePickerField
          imageKey={form.imageKey}
          imageUrl={form.imageUrl}
          suggestedName={form.name || 'category'}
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
              className="h-10 rounded-xl border border-[#E6DEC9] px-4 text-xs font-bold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="max-h-[560px] space-y-2 overflow-y-auto rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs lg:col-span-7">
        {[...data.categories]
          .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
          .map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#EAE2D0] bg-[#FCFBF7] px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#102F68]">
                  #{c.order} {c.name}{' '}
                  {!c.visible && <span className="text-red-500">(Hidden)</span>}
                </p>
                <p className="truncate text-[11px] text-[#172033]/65">
                  {c.hindiName} · {c.slug}
                  {(c.subcategories || []).length > 0 && ` · Subs: ${c.subcategories.join(', ')}`}
                </p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...emptyForm,
                      ...c,
                      id: c.id,
                      subcategories: (c.subcategories || []).join(', '),
                    })
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6DEC9] bg-white text-[#102F68]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Delete category?')) return
                    try {
                      await api.deleteCategory(c.id)
                      onToast('success', 'Category deleted.')
                      await onRefresh()
                    } catch (err) {
                      onToast('error', err.message)
                    }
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
  const emptyForm = { id: null, name: '', categories: '', logoUrl: '', note: '', visible: true }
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
        logoUrl: form.logoUrl,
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
        className="space-y-3 rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs lg:col-span-5"
      >
        <h2 className="font-display text-base font-extrabold text-[#102F68]">
          {form.id ? 'Edit Brand' : 'Add Brand'}
        </h2>
        <input
          required
          placeholder="Brand name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={INPUT_CLS}
        />
        <input
          placeholder="Categories (comma separated)"
          value={form.categories}
          onChange={(e) => setForm({ ...form, categories: e.target.value })}
          className={INPUT_CLS}
        />
        <input
          placeholder="Logo URL (optional, https://...)"
          value={form.logoUrl}
          onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
          className={INPUT_CLS}
        />
        <input
          placeholder="Short note (e.g. Seen on shop shelf)"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
          className={INPUT_CLS}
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
              className="h-10 rounded-xl border border-[#E6DEC9] px-4 text-xs font-bold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="max-h-[560px] space-y-2 overflow-y-auto rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs lg:col-span-7">
        {data.brands.map((b) => (
          <div
            key={b.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-[#EAE2D0] bg-[#FCFBF7] px-3.5 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#102F68]">
                {b.name} {!b.visible && <span className="text-red-500">(Hidden)</span>}
              </p>
              <p className="truncate text-[11px] text-[#172033]/65">
                {(b.categories || []).join(', ') || b.note}
              </p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    id: b.id,
                    name: b.name,
                    categories: (b.categories || []).join(', '),
                    logoUrl: b.logoUrl || '',
                    note: b.note || '',
                    visible: b.visible !== false,
                  })
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6DEC9] bg-white text-[#102F68]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm('Delete brand?')) return
                  try {
                    await api.deleteBrand(b.id)
                    onToast('success', 'Brand deleted.')
                    await onRefresh()
                  } catch (err) {
                    onToast('error', err.message)
                  }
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
        className="space-y-3 rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs lg:col-span-5"
      >
        <h2 className="font-display text-base font-extrabold text-[#102F68]">
          {form.id ? 'Edit Photo' : 'Add Gallery Photo'}
        </h2>
        <input
          required
          placeholder="Photo title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className={INPUT_CLS}
        />
        <textarea
          rows={2}
          placeholder="Caption"
          value={form.caption}
          onChange={(e) => setForm({ ...form, caption: e.target.value })}
          className="w-full rounded-xl border border-[#E6DEC9] bg-[#FCFBF7] p-3 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={form.group}
            onChange={(e) => setForm({ ...form, group: e.target.value })}
            className="h-10 rounded-xl border border-[#E6DEC9] bg-[#FCFBF7] px-3 text-xs font-semibold"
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
            className="h-10 rounded-xl border border-[#E6DEC9] bg-[#FCFBF7] px-3 text-xs"
          />
        </div>
        <ImagePickerField
          imageKey={form.imageKey}
          imageUrl={form.imageUrl}
          suggestedName={form.title || 'gallery'}
          imageFit="cover"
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
              className="h-10 rounded-xl border border-[#E6DEC9] px-4 text-xs font-bold"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs sm:grid-cols-2 lg:col-span-7">
        {[...data.gallery]
          .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
          .map((g) => (
            <div
              key={g.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#EAE2D0] bg-[#FCFBF7]"
            >
              <img
                src={resolveImageSrc(g)}
                alt={g.title}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="flex items-center justify-between gap-2 p-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#102F68]">{g.title}</p>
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
                      try {
                        await api.deleteGallery(g.id)
                        onToast('success', 'Photo deleted.')
                        await onRefresh()
                      } catch (err) {
                        onToast('error', err.message)
                      }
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
  const [callDialog, setCallDialog] = useState(null) // { name, phoneDisplay, phoneE164, telUrl }
  const [callWindow, setCallWindow] = useState(() => isCallWindowOpenIST())

  // Recheck Asia/Kolkata (IST) calling hours periodically and when the tab regains focus
  useEffect(() => {
    const refreshHours = () => setCallWindow(isCallWindowOpenIST())
    const timer = window.setInterval(refreshHours, 30_000)
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refreshHours()
    }
    window.addEventListener('focus', refreshHours)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refreshHours)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const items = data.enquiries.filter((e) =>
    filter === 'all' ? true : e.status === filter || e.enquiryType === filter,
  )

  const handleCopy = async (text, label) => {
    const ok = await copyTextSafely(text)
    if (ok) onToast('success', `${label} copied: ${text}`)
    else onToast('error', `Could not copy ${label.toLowerCase()}. Please copy it manually.`)
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-extrabold text-[#102F68]">
            Customer &amp; Bulk Enquiries ({items.length})
          </h2>
          <p className="mt-0.5 text-[11px] text-[#172033]/65">
            WhatsApp and Email remain available anytime. Phone calls are enabled only from 7:00 AM to 8:00 PM IST. Contact actions never auto-send or change enquiry status — update status manually after contacting the customer.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['all', 'new', 'contacted', 'resolved', 'bulk'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                filter === f
                  ? 'bg-[#102F68] text-[#FFC400]'
                  : 'border border-[#E6DEC9] bg-[#FAF7F0] text-[#172033]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {!callWindow.open && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
          <Phone className="h-3.5 w-3.5 shrink-0 text-amber-700" />
          <span>{CALL_HOURS_MESSAGE} WhatsApp and Email remain available.</span>
        </div>
      )}

      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#172033]/65">
          No enquiries in this view yet.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((enq) => {
            const phoneInfo = normalizeIndianPhone(enq.phone)
            const replyMessage = buildCustomerEnquiryReplyMessage(enq)
            const waUrl = phoneInfo.valid ? buildWhatsAppReplyUrl(enq.phone, replyMessage) : null
            const telUrl = phoneInfo.valid ? buildTelUrl(enq.phone) : null
            const hasEmail = isValidCustomerEmail(enq.email)
            const mailtoUrl = hasEmail
              ? buildMailtoUrl(
                  enq.email,
                  ENQUIRY_EMAIL_SUBJECT,
                  buildCustomerEmailBody(enq),
                )
              : null
            const canCallNow = phoneInfo.valid && callWindow.open

            return (
              <div
                key={enq.id}
                className="rounded-xl border border-[#EAE2D0] bg-[#FCFBF7] p-4"
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-extrabold text-[#102F68]">
                      {enq.name}{' '}
                      <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#102F68] ring-1 ring-[#EAE2D0]">
                        {enq.enquiryType}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#172033]/80">
                      Contact:{' '}
                      <strong>{phoneInfo.valid ? phoneInfo.display : enq.phone || 'Not provided'}</strong>
                      {hasEmail ? ` · ${enq.email.trim()}` : ''} ·{' '}
                      {new Date(enq.createdAt).toLocaleString('en-IN')}
                    </p>
                    {!phoneInfo.valid && (
                      <p className="mt-1 inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                        {phoneInfo.reason} Contact actions require a valid 10-digit Indian mobile number.
                      </p>
                    )}
                    {enq.productOrCategory && (
                      <p className="mt-1 text-xs font-semibold text-[#102F68]">
                        Product/Category: {enq.productOrCategory}{' '}
                        {enq.quantity ? `· Qty: ${enq.quantity}` : ''}
                      </p>
                    )}
                    <p className="mt-1.5 text-sm text-[#172033]">{enq.message}</p>
                  </div>

                  {/* Manual status control & delete */}
                  <div className="flex shrink-0 items-center gap-2">
                    <select
                      aria-label={`Status for ${enq.name}`}
                      value={enq.status}
                      onChange={async (e) => {
                        try {
                          await api.updateEnquiryStatus(enq.id, e.target.value)
                          onToast('success', 'Enquiry status updated.')
                          await onRefresh()
                        } catch (err) {
                          onToast('error', err.message)
                        }
                      }}
                      className="h-9 rounded-lg border border-[#E6DEC9] bg-white px-2.5 text-xs font-bold text-[#102F68]"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    <button
                      type="button"
                      aria-label={`Delete enquiry from ${enq.name}`}
                      onClick={async () => {
                        if (!window.confirm('Delete enquiry?')) return
                        try {
                          await api.deleteEnquiry(enq.id)
                          onToast('success', 'Enquiry deleted.')
                          await onRefresh()
                        } catch (err) {
                          onToast('error', err.message)
                        }
                      }}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Customer Contact Action Bar */}
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#EAE2D0]/80 pt-3">
                  {phoneInfo.valid ? (
                    <>
                      {/* WhatsApp Reply — always available */}
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Opens WhatsApp if registered on this number; does not auto-send."
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#FFC400] px-3 text-xs font-bold text-[#102F68] shadow-xs transition hover:bg-[#FFD02C]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>WhatsApp Reply</span>
                      </a>

                      {/* Call Customer — enabled strictly 7:00 AM to 8:00 PM IST */}
                      {canCallNow ? (
                        isMobileDevice() ? (
                          <a
                            href={telUrl}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#102F68] px-3 text-xs font-bold text-white transition hover:bg-[#1A428A]"
                          >
                            <Phone className="h-3.5 w-3.5 text-[#FFC400]" />
                            <span>Call Customer</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              // Re-verify IST boundary right on click before opening call dialog
                              const latest = isCallWindowOpenIST()
                              setCallWindow(latest)
                              if (!latest.open) {
                                onToast('error', CALL_HOURS_MESSAGE)
                                return
                              }
                              setCallDialog({
                                name: enq.name,
                                phoneDisplay: phoneInfo.display,
                                phoneE164: phoneInfo.e164,
                                telUrl,
                              })
                            }}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#102F68] px-3 text-xs font-bold text-white transition hover:bg-[#1A428A]"
                          >
                            <Phone className="h-3.5 w-3.5 text-[#FFC400]" />
                            <span>Call Customer</span>
                          </button>
                        )
                      ) : (
                        <button
                          type="button"
                          disabled
                          title={CALL_HOURS_MESSAGE}
                          className="inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-lg bg-[#EAE2D0]/70 px-3 text-xs font-bold text-[#172033]/50"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>Call Customer</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleCopy(phoneInfo.e164, 'Phone number')}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E6DEC9] bg-white px-3 text-xs font-bold text-[#172033] transition hover:border-[#102F68]/40 hover:bg-[#FAF7F0]"
                      >
                        <Copy className="h-3.5 w-3.5 text-[#102F68]" />
                        <span>Copy Number</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-lg bg-[#EAE2D0]/60 px-3 text-xs font-bold text-[#172033]/45">
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp Reply
                      </span>
                      <span className="inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-lg bg-[#EAE2D0]/60 px-3 text-xs font-bold text-[#172033]/45">
                        <Phone className="h-3.5 w-3.5" />
                        Call Customer
                      </span>
                      {enq.phone && (
                        <button
                          type="button"
                          onClick={() => handleCopy(enq.phone, 'Raw number')}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E6DEC9] bg-white px-3 text-xs font-bold text-[#172033] transition hover:bg-[#FAF7F0]"
                        >
                          <Copy className="h-3.5 w-3.5 text-[#102F68]" />
                          Copy Number
                        </button>
                      )}
                    </>
                  )}

                  {/* Email Customer — shown when valid email exists, clear note when missing */}
                  {hasEmail && mailtoUrl ? (
                    <a
                      href={mailtoUrl}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-[#F4F6FA] px-3 text-xs font-bold text-[#102F68] transition hover:border-[#102F68]/40 hover:bg-white"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email Customer</span>
                    </a>
                  ) : (
                    <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-[#E6DEC9] bg-white/70 px-3 text-xs font-medium text-[#172033]/55">
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email not provided</span>
                    </span>
                  )}

                  {phoneInfo.valid && !callWindow.open && (
                    <span className="text-[11px] font-semibold text-amber-800">
                      {CALL_HOURS_MESSAGE}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Desktop Phone Call Dialog (only opened during 7:00 AM – 8:00 PM IST) */}
      {callDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="call-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B214B]/55 p-4 backdrop-blur-[2px]"
          onClick={() => setCallDialog(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E6DEC9] bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="call-dialog-title"
                  className="font-display text-base font-extrabold text-[#102F68]"
                >
                  Call Customer — {callDialog.name}
                </h3>
                <p className="mt-1 text-xs text-[#172033]/75">
                  You can call this customer from a mobile phone using the number below. Clicking Call does not automatically mark the enquiry as Contacted.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close call dialog"
                onClick={() => setCallDialog(null)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E6DEC9] text-[#102F68] hover:bg-[#FAF7F0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-[#EAE2D0] bg-[#FAF7F0] p-4 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#102F68]/70">
                Customer Mobile Number
              </p>
              <p className="mt-1 font-display text-xl font-extrabold tracking-wide text-[#102F68]">
                {callDialog.phoneDisplay}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[#172033]/60">
                {callDialog.phoneE164}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleCopy(callDialog.phoneE164, 'Phone number')}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#102F68] px-4 text-xs font-bold text-[#FFC400] hover:bg-[#1A428A]"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Number
              </button>
              <a
                href={callDialog.telUrl}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FFC400] px-4 text-xs font-bold text-[#102F68] hover:bg-[#FFD02C]"
              >
                <Phone className="h-3.5 w-3.5" />
                Open Dialer
              </a>
            </div>
          </div>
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
      onToast('success', 'Store settings saved.')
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
      className="space-y-6 rounded-2xl border border-[#E6DEC9] bg-white p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-extrabold text-[#102F68]">
          Store &amp; Founder Settings
        </h2>
        <button
          type="submit"
          disabled={saving}
          className="h-10 rounded-xl bg-[#102F68] px-5 text-xs font-bold text-[#FFC400]"
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Phone Number" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
        <Field label="WhatsApp Number (with 91)" value={form.whatsappNumber} onChange={(v) => setForm({ ...form, whatsappNumber: v })} />
        <Field label="Business Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
        <Field label="Opening Hours Label" value={form.openingHoursLabel} onChange={(v) => setForm({ ...form, openingHoursLabel: v })} />
        <div className="sm:col-span-2">
          <Field label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
        </div>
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
            className="w-full rounded-xl border border-[#E6DEC9] bg-[#FCFBF7] p-3 text-sm"
          />
        </div>
      </div>

      <div className="border-t border-[#EAE2D0] pt-5">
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
                  { id: `tl-${Date.now()}`, year: '', title: '', description: '', isPlaceholder: false },
                ],
              })
            }
            className="rounded-lg bg-[#FAF7F0] px-3 py-1.5 text-xs font-bold text-[#102F68] ring-1 ring-[#E6DEC9]"
          >
            + Add Milestone
          </button>
        </div>

        <div className="space-y-3">
          {(form.ownerTimeline || []).map((item, idx) => (
            <div
              key={item.id}
              className="grid grid-cols-1 gap-2 rounded-xl border border-[#EAE2D0] bg-[#FCFBF7] p-3 sm:grid-cols-12"
            >
              <input
                placeholder="Year"
                value={item.year}
                onChange={(e) => updateTimelineItem(idx, 'year', e.target.value)}
                className="h-9 rounded-lg border border-[#E6DEC9] bg-white px-2.5 text-xs sm:col-span-2"
              />
              <input
                placeholder="Title"
                value={item.title}
                onChange={(e) => updateTimelineItem(idx, 'title', e.target.value)}
                className="h-9 rounded-lg border border-[#E6DEC9] bg-white px-2.5 text-xs sm:col-span-4"
              />
              <input
                placeholder="Verified milestone description"
                value={item.description}
                onChange={(e) => updateTimelineItem(idx, 'description', e.target.value)}
                className="h-9 rounded-lg border border-[#E6DEC9] bg-white px-2.5 text-xs sm:col-span-5"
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

function SecurityTab({ data, adminUser, onToast }) {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const checks = [
    { ok: form.newPassword.length >= 10, label: 'At least 10 characters' },
    { ok: /[A-Z]/.test(form.newPassword) && /[a-z]/.test(form.newPassword), label: 'Upper & lowercase letters' },
    { ok: /[0-9]/.test(form.newPassword) || /[^A-Za-z0-9]/.test(form.newPassword), label: 'Number or symbol' },
    { ok: form.newPassword.length > 0 && form.newPassword === form.confirmPassword, label: 'Passwords match' },
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.newPassword !== form.confirmPassword) {
      setError('New password and confirmation do not match.')
      return
    }
    setSaving(true)
    try {
      const res = await api.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      })
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      onToast('success', res.message || 'Password updated securely.')
    } catch (err) {
      setError(err.message)
      onToast('error', err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#E6DEC9] bg-white p-6 shadow-xs lg:col-span-7"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102F68] text-[#FFC400]">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-base font-extrabold text-[#102F68]">
              Change Admin Password
            </h2>
            <p className="text-xs text-[#172033]/65">
              Updating your password revokes all other active sessions immediately.
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#102F68]">
            Current Password
          </label>
          <input
            required
            type="password"
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#102F68]">
            New Password
          </label>
          <input
            required
            type="password"
            autoComplete="new-password"
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#102F68]">
            Confirm New Password
          </label>
          <input
            required
            type="password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            className={INPUT_CLS}
          />
        </div>

        <ul className="grid grid-cols-1 gap-1.5 rounded-xl bg-[#FAF7F0] p-3 text-xs sm:grid-cols-2">
          {checks.map((c) => (
            <li
              key={c.label}
              className={`flex items-center gap-1.5 font-semibold ${
                c.ok ? 'text-emerald-700' : 'text-[#172033]/55'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>{c.label}</span>
            </li>
          ))}
        </ul>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#102F68] text-sm font-bold text-[#FFC400] hover:bg-[#1A428A] disabled:opacity-60"
        >
          <Lock className="h-4 w-4" />
          <span>{saving ? 'Updating Password…' : 'Update Password'}</span>
        </button>
      </form>

      <div className="space-y-4 rounded-2xl border border-[#E6DEC9] bg-white p-6 shadow-xs lg:col-span-5">
        <h3 className="font-display text-base font-extrabold text-[#102F68]">
          Active Security Posture
        </h3>
        <dl className="space-y-2.5 text-xs">
          {[
            ['Signed-in Account', adminUser?.email || '—'],
            ['Password Hashing', 'scrypt (N=16384, r=8, p=1)'],
            ['Session Storage', 'Server-side SHA-256 opaque ID'],
            ['Cookie Flags', 'HttpOnly · SameSite=Strict/Lax · Secure (prod)'],
            ['CSRF Protection', 'Double-verified X-CSRF-Token + Origin check'],
            ['Lockout Policy', data.security?.lockoutPolicy || '5 attempts / 15 min'],
            ['Active Sessions', String(data.security?.activeSessions ?? 1)],
            [
              'Last Password Change',
              data.security?.passwordChangedAt
                ? new Date(data.security.passwordChangedAt).toLocaleString('en-IN')
                : 'Initial environment hash',
            ],
          ].map(([k, v]) => (
            <div
              key={k}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FCFBF7] px-3 py-2"
            >
              <dt className="font-semibold text-[#172033]/70">{k}</dt>
              <dd className="font-bold text-[#102F68]">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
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
        className={INPUT_CLS}
      />
    </div>
  )
}
