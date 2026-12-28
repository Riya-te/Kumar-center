import {
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  Minus,
  Plus,
  Send,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { api, buildWhatsAppLink } from '../lib/api'
import IndustrialBackdrop from './IndustrialBackdrop'
import OrnamentalDivider from './OrnamentalDivider'

export default function BulkEnquirySection({
  settings,
  categories,
  basketItems,
  lang,
  t,
  onUpdateQty,
  onRemoveBasketItem,
  onClearBasket,
}) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    productOrCategory: '',
    quantity: '',
    message: '',
    preferredContact: 'whatsapp',
    website: '',
  })
  const [manualCategory, setManualCategory] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const basketSummary = basketItems
    .map((i) => `${i.name} (x${i.qty || 1})`)
    .join(', ')
  const productOrCategoryValue =
    manualCategory || !basketSummary ? form.productOrCategory : basketSummary

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setFeedback(null)
    try {
      const res = await api.submitEnquiry({
        name: form.name,
        phone: form.phone,
        email: form.email.trim(),
        enquiryType: 'bulk',
        productOrCategory: productOrCategoryValue,
        quantity: form.quantity,
        preferredContact: form.preferredContact,
        message: form.message || `Bulk enquiry for: ${productOrCategoryValue}`,
        website: form.website,
      })
      setFeedback({ type: 'success', text: res.message })
      setForm({
        name: '',
        phone: '',
        email: '',
        productOrCategory: '',
        quantity: '',
        message: '',
        preferredContact: 'whatsapp',
        website: '',
      })
      setManualCategory(false)
      onClearBasket?.()
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  const waMessage = [
    `Hello ${settings.businessName}, I have a Bulk & Project Enquiry:`,
    form.name ? `Name: ${form.name}` : '',
    form.phone ? `Phone: ${form.phone}` : '',
    productOrCategoryValue ? `Items / Category: ${productOrCategoryValue}` : '',
    form.quantity ? `Estimated Quantity: ${form.quantity}` : '',
    form.message ? `Project Details: ${form.message}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const waUrl = buildWhatsAppLink(settings.whatsappNumber, waMessage)

  return (
    <section
      id="bulk"
      className="relative overflow-hidden bg-[#102F68] py-16 text-white sm:py-24"
    >
      <IndustrialBackdrop variant="dark" intensity="subtle" accent="hardware" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#FFC400]/15 blur-3xl"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-5">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC400]/40 bg-[#FFC400]/12 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FFC400]">
            <ClipboardList className="h-3.5 w-3.5" />
            <span>{t.bulk.badge}</span>
          </p>

          <h2 className={`font-display mt-3 text-3xl font-extrabold tracking-[-0.025em] text-white sm:text-4xl ${lang === 'hi' ? 'font-hindi' : ''}`}>
            {t.bulk.title}
          </h2>
          <div className="mt-2.5">
            <OrnamentalDivider light />
          </div>

          <p className={`mt-3 text-sm leading-relaxed text-[#DCE4F0] sm:text-base ${lang === 'hi' ? 'font-hindi' : ''}`}>
            {t.bulk.subtitle}
          </p>

          {/* Active Basket */}
          <div className="mt-6 rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-[#FFC400]">
                {t.bulk.basketTitle} ({basketItems.length})
              </h3>
              {basketItems.length > 0 && (
                <button
                  type="button"
                  onClick={onClearBasket}
                  className="text-xs font-medium text-[#DCE4F0] underline-offset-2 hover:text-white hover:underline"
                >
                  {t.bulk.clearAll}
                </button>
              )}
            </div>

            {basketItems.length === 0 ? (
              <p className="mt-2 text-xs leading-relaxed text-[#DCE4F0]/80">
                {t.bulk.basketTip}
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {basketItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/12 bg-[#0B214B]/60 px-3 py-2 text-xs"
                  >
                    <span className="min-w-0 flex-1 truncate font-semibold text-white">
                      {item.name}
                    </span>
                    <div className="flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/10 p-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQty?.(item.id, Math.max(1, (item.qty || 1) - 1))
                        }
                        aria-label={`Decrease quantity for ${item.name}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded text-white hover:bg-white/15"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <input
                        type="number"
                        min="1"
                        max="9999"
                        value={item.qty || 1}
                        onChange={(e) => onUpdateQty?.(item.id, e.target.value)}
                        aria-label={`Quantity for ${item.name}`}
                        className="h-6 w-10 rounded bg-transparent text-center text-xs font-bold text-[#FFC400] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateQty?.(item.id, (item.qty || 1) + 1)}
                        aria-label={`Increase quantity for ${item.name}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded text-white hover:bg-white/15"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveBasketItem?.(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#DCE4F0]/70 transition hover:text-[#FFC400]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FFC400] px-6 text-sm font-bold text-[#102F68] shadow-lg transition hover:bg-[#FFD02C] sm:w-auto"
          >
            <MessageCircle className="h-4.5 w-4.5" />
            <span>{t.bulk.sendWhatsappBtn}</span>
          </a>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-white/20 bg-white p-5 text-[#172033] shadow-2xl sm:p-7"
          >
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="hidden"
            />

            <h3 className={`font-display text-lg font-extrabold text-[#102F68] sm:text-xl ${lang === 'hi' ? 'font-hindi' : ''}`}>
              {t.bulk.formTitle}
            </h3>
            <p className="mt-1 text-xs text-[#172033]/70">{t.bulk.formSub}</p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#102F68]">
                  {t.bulk.nameLabel}
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={t.bulk.namePlaceholder}
                  className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 text-sm focus:border-[#102F68] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#102F68]">
                  {t.bulk.phoneLabel}
                </label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder={t.bulk.phonePlaceholder}
                  className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 text-sm focus:border-[#102F68] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#102F68]">
                  {t.bulk.prodLabel}
                </label>
                <input
                  required
                  list="kc-category-list"
                  type="text"
                  value={productOrCategoryValue}
                  onChange={(e) => {
                    setManualCategory(true)
                    setForm({ ...form, productOrCategory: e.target.value })
                  }}
                  placeholder={t.bulk.prodPlaceholder}
                  className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 text-sm focus:border-[#102F68] focus:bg-white focus:outline-none"
                />
                <datalist id="kc-category-list">
                  {categories.map((c) => (
                    <option key={c.id} value={c.name} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#102F68]">
                  {t.bulk.qtyLabel}
                </label>
                <input
                  type="text"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  placeholder={t.bulk.qtyPlaceholder}
                  className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 text-sm focus:border-[#102F68] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#102F68]">
                  {t.contact?.emailInputLabel || 'Email (Optional)'}
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 text-sm focus:border-[#102F68] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold text-[#102F68]">
                {t.bulk.prefLabel}
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'whatsapp', label: t.bulk.prefWhatsapp },
                  { id: 'phone', label: t.bulk.prefPhone },
                  { id: 'email', label: t.bulk.prefEmail },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm({ ...form, preferredContact: opt.id })}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      form.preferredContact === opt.id
                        ? 'bg-[#102F68] text-[#FFC400]'
                        : 'border border-[#DCE4F0] bg-[#F4F6FA] text-[#172033]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold text-[#102F68]">
                {t.bulk.descLabel}
              </label>
              <textarea
                required
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder={t.bulk.descPlaceholder}
                className="w-full rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-3.5 text-sm focus:border-[#102F68] focus:bg-white focus:outline-none"
              />
            </div>

            {feedback && (
              <div
                className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  feedback.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {feedback.type === 'success' && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#102F68] px-6 text-sm font-bold text-[#FFC400] transition hover:bg-[#1A428A] disabled:opacity-60 sm:flex-initial"
              >
                <Send className="h-4 w-4" />
                <span>
                  {submitting ? t.bulk.submittingBtn : t.bulk.submitBtn}
                </span>
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-5 text-sm font-bold text-[#102F68] transition hover:border-[#FFC400] hover:bg-[#FFF8DC]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t.bulk.waInsteadBtn}</span>
              </a>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
