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

export default function ContactSection({ settings, lang }) {
  const [status, setStatus] = useState(() =>
    getShopOpenStatus(settings.openHour, settings.closeHour),
  )
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    enquiryType: 'general',
    message: '',
    website: '', // honeypot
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
      className="border-t border-[#DCE4F0] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#102F68]">
            <MapPin className="h-3.5 w-3.5 text-[#FFC400]" />
            <span>{lang === 'hi' ? 'संपर्क और पता' : 'Visit or Message Us'}</span>
          </p>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102F68] sm:text-4xl">
            {lang === 'hi' ? 'कुमार सेंटर से जुड़ें' : 'Contact & Location'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#172033]/75 sm:text-base">
            Visit us in Getalsud Bazar or reach out on phone/WhatsApp for quick
            product availability checks.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Cards */}
          <div className="space-y-4 lg:col-span-5">
            {/* Address & Directions */}
            <div className="rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] p-5">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#102F68] text-[#FFC400]">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-extrabold text-[#102F68]">
                    Shop Address
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#172033]/85">
                    {settings.address}
                  </p>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#102F68] shadow-sm transition hover:bg-[#FFC400]"
                  >
                    <span>Google Maps Directions</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Phone, WhatsApp & Email */}
            <div className="rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] p-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#102F68] text-[#FFC400]">
                      <Phone className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                        Phone / WhatsApp
                      </p>
                      <a
                        href={`tel:+91${settings.phone}`}
                        className="font-display text-base font-extrabold text-[#102F68] hover:underline"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </div>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#FFC400] px-3.5 text-xs font-bold text-[#102F68] transition hover:bg-[#FFD02C]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Chat</span>
                  </a>
                </div>

                <div className="flex items-center gap-3 border-t border-[#DCE4F0] pt-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#102F68] border border-[#DCE4F0]">
                    <Mail className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                      Email Address
                    </p>
                    {settings.email ? (
                      <a
                        href={`mailto:${settings.email}`}
                        className="block truncate text-sm font-bold text-[#102F68] hover:underline"
                      >
                        {settings.email}
                      </a>
                    ) : (
                      <p className="truncate text-sm font-medium text-[#172033]/80">
                        Editable placeholder — to be confirmed by owner
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Opening Hours (Live Asia/Kolkata) */}
            <div className="rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#102F68] text-[#FFC400]">
                    <Clock className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-[#102F68]">
                      Opening Hours
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-[#172033]">
                      Monday – Sunday
                    </p>
                    <p className="text-sm text-[#172033]/80">
                      7:00 AM – 8:00 PM (IST)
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
                  {status.label}
                </span>
              </div>
            </div>

            {/* Payment Accepted at Shop */}
            <div className="rounded-2xl border border-[#DCE4F0] bg-[#102F68] p-5 text-white">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFC400]">
                In-Store Payments
              </p>
              <h3 className="font-display mt-1 text-base font-extrabold">
                Cash &amp; Digital Payments Accepted
              </h3>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold">
                  <Banknote className="h-4 w-4 text-[#FFC400]" />
                  Cash at Shop
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold">
                  <Smartphone className="h-4 w-4 text-[#FFC400]" />
                  UPI &amp; Digital Payments
                </span>
              </div>
              <p className="mt-2.5 text-[11px] text-[#DCE4F0]/80">
                Payments are accepted only in person at Kumar Center. This
                website does not process online checkout.
              </p>
            </div>
          </div>

          {/* Right Contact Form */}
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

              <h3 className="font-display text-xl font-extrabold text-[#102F68]">
                Send Us a Message
              </h3>
              <p className="mt-1 text-sm text-[#172033]/70">
                Your message is saved directly to the Kumar Center dashboard for
                follow-up.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#102F68]">
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter your name"
                    className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-white px-3.5 text-sm focus:border-[#102F68] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#102F68]">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Mobile / WhatsApp number"
                    className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-white px-3.5 text-sm focus:border-[#102F68] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#102F68]">
                    Email (Optional)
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
                    Enquiry Type
                  </label>
                  <select
                    value={form.enquiryType}
                    onChange={(e) =>
                      setForm({ ...form, enquiryType: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#DCE4F0] bg-white px-3.5 text-sm font-medium text-[#172033] focus:border-[#102F68] focus:outline-none"
                  >
                    <option value="general">General Enquiry</option>
                    <option value="product">Product Availability</option>
                    <option value="bulk">Bulk / Project Requirement</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1 block text-xs font-bold text-[#102F68]">
                  Message *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can we help you today?"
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
                  <span>{submitting ? 'Sending...' : 'Send Enquiry'}</span>
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#FFC400] px-5 text-sm font-bold text-[#102F68] transition hover:bg-[#FFD02C]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
