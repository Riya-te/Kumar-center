import {
  Banknote,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Smartphone,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { api, buildMapsUrl, buildWhatsAppLink } from '../lib/api'
import { getShopOpenStatus } from '../lib/hours'
import CallOwnerButton from './CallOwnerButton'
import LightAmbientBackdrop from './LightAmbientBackdrop'
import OrnamentalDivider from './OrnamentalDivider'

export default function ContactSection({ settings, lang, t }) {
  const [status, setStatus] = useState(() =>
    getShopOpenStatus(settings.openHour, settings.closeHour),
  )
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    enquiryType: 'general',
    message: '',
    website: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    const id = setInterval(
      () => setStatus(getShopOpenStatus(settings.openHour, settings.closeHour)),
      60_000,
    )
    return () => clearInterval(id)
  }, [settings.openHour, settings.closeHour])

  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.businessName}, I would like to get in touch regarding your shop and products.`,
  )
  const mapsUrl = buildMapsUrl(settings.mapsQuery || settings.address)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setFeedback(null)
    try {
      const res = await api.submitEnquiry(form)
      setFeedback({ type: 'success', text: res.message })
      setForm({
        name: '',
        phone: '',
        email: '',
        enquiryType: 'general',
        message: '',
        website: '',
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-[#EAE2D0] bg-[#FBF9F4] py-16 sm:py-24"
    >
      <LightAmbientBackdrop preset="contact" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#102F68]">
            <MapPin className="h-3.5 w-3.5 text-[#FFC400]" />
            <span>{t.contact.badge}</span>
          </p>
          <h2 className={`font-display mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102F68] sm:text-4xl ${lang === 'hi' ? 'font-hindi' : ''}`}>
            {t.contact.title}
          </h2>
          <div className="mt-2.5">
            <OrnamentalDivider />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#172033]/75 sm:text-base">
            {t.contact.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            {/* 3D-Layered Location Beacon Card */}
            <div className="group relative overflow-hidden rounded-2xl border border-[#DCE4F0] bg-gradient-to-br from-[#071B3D] via-[#102F68] to-[#173D78] p-5 text-white shadow-[0_20px_40px_-20px_rgba(11,40,96,0.55)]">
              <div aria-hidden="true" className="architectural-grid pointer-events-none absolute inset-0 opacity-40" />
              <div className="relative z-10 flex items-start gap-4">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                  <span aria-hidden="true" className="absolute inset-0 rounded-full border border-[#FFC400]/35 animate-ping" style={{ animationDuration: '3.2s' }} />
                  <span aria-hidden="true" className="absolute inset-1.5 rounded-full border border-[#FFC400]/50" />
                  <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFC400] text-[#102F68] shadow-lg transition-transform duration-300 group-hover:scale-105">
                    <MapPin className="h-5 w-5" />
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-sm font-extrabold text-[#FFC400]">
                    {t.contact.addressTitle}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#DCE4F0]">
                    {settings.address}
                  </p>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#FFC400] px-3.5 py-1.5 text-xs font-extrabold text-[#102F68] shadow-sm transition hover:bg-[#FFD02C]"
                  >
                    <span>{t.contact.directionsBtn}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] p-5">
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#102F68] text-[#FFC400]">
                      <Phone className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                        {t.contact.phoneLabel}
                      </p>
                      <p className="font-display text-base font-extrabold text-[#102F68]">
                        {settings.phone}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-start gap-2">
                    <CallOwnerButton
                      phone={settings.phone}
                      ownerName={settings.ownerName}
                      variant="light"
                      size="sm"
                    />
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FFC400] px-3.5 text-xs font-bold text-[#102F68] transition hover:bg-[#FFD02C]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{t.contact.chatBtn}</span>
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3 border-t border-[#DCE4F0] pt-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCE4F0] bg-white text-[#102F68]">
                    <Mail className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                      {t.contact.emailLabel}
                    </p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="block truncate text-sm font-bold text-[#102F68] hover:underline"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#102F68] text-[#FFC400]">
                    <Clock className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-[#102F68]">
                      {t.contact.hoursTitle}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-[#172033]">
                      {t.contact.hoursDays}
                    </p>
                    <p className="text-sm text-[#172033]/80">
                      {t.contact.hoursTime}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    status.isOpen
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {status.isOpen ? t.hero.openNow : t.hero.closedNow}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DCE4F0] bg-[#102F68] p-5 text-white">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFC400]">
                {t.contact.payBadge}
              </p>
              <h3 className={`font-display mt-1 text-base font-extrabold ${lang === 'hi' ? 'font-hindi' : ''}`}>
                {t.contact.payHeading}
              </h3>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold">
                  <Banknote className="h-4 w-4 text-[#FFC400]" />
                  {t.contact.cashShop}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold">
                  <Smartphone className="h-4 w-4 text-[#FFC400]" />
                  {t.contact.upiShop}
                </span>
              </div>
              <p className="mt-2.5 text-[11px] text-[#DCE4F0]/80">
                {t.contact.payNote}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-[#DCE4F0] bg-[#F4F6FA] p-6 shadow-sm sm:p-8"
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

              <h3 className={`font-display text-xl font-extrabold text-[#102F68] ${lang === 'hi' ? 'font-hindi' : ''}`}>
                {t.contact.formTitle}
              </h3>
              <p className="mt-1 text-sm text-[#172033]/70">
                {t.contact.formSub}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#102F68]">
                    {t.contact.nameLabel}
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={t.contact.namePlaceholder}
                    className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-white px-3.5 text-sm focus:border-[#102F68] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#102F68]">
                    {t.contact.phoneInputLabel}
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder={t.contact.phonePlaceholder}
                    className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-white px-3.5 text-sm focus:border-[#102F68] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#102F68]">
                    {t.contact.emailInputLabel}
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-white px-3.5 text-sm focus:border-[#102F68] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#102F68]">
                    {t.contact.typeLabel}
                  </label>
                  <select
                    value={form.enquiryType}
                    onChange={(e) =>
                      setForm({ ...form, enquiryType: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-white px-3.5 text-sm font-medium text-[#172033] focus:border-[#102F68] focus:outline-none"
                  >
                    <option value="general">{t.contact.typeGeneral}</option>
                    <option value="product">{t.contact.typeProduct}</option>
                    <option value="bulk">{t.contact.typeBulk}</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1 block text-xs font-bold text-[#102F68]">
                  {t.contact.msgLabel}
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder={t.contact.msgPlaceholder}
                  className="w-full rounded-xl border border-[#DCE4F0] bg-white p-3.5 text-sm focus:border-[#102F68] focus:outline-none"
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

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#102F68] px-6 text-sm font-bold text-[#FFC400] shadow-md transition hover:bg-[#1A428A] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {submitting ? t.contact.sendingBtn : t.contact.submitBtn}
                  </span>
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#FFC400] px-5 text-sm font-bold text-[#102F68] transition hover:bg-[#FFD02C]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.contact.waUsBtn}</span>
                </a>
                <CallOwnerButton
                  phone={settings.phone}
                  ownerName={settings.ownerName}
                  variant="light"
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
