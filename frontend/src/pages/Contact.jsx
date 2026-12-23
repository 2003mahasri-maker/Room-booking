import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppUrl } from '../utils/format';

export default function Contact() {
  const { settings } = useSettings();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const { data } = await api.post('/enquiries', form);
      setFeedback({ type: 'success', message: data.message });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const waUrl = buildWhatsAppUrl(settings.whatsapp, {
    hotelName: settings.hotelName,
    message: 'Hello MAHALAKSHMI, I have an enquiry.',
  });

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">24/7 Concierge</span>
          <h1>
            Contact <span className="gold-text">MAHALAKSHMI</span>
          </h1>
          <p>
            Reach our hospitality desk for bespoke bookings, event enquiries, airport transfers, or
            corporate stays.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 36, alignItems: 'start' }}>
            {/* Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="glass-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: 'var(--gold-light)' }}>
                  Hotel Contact Details
                </h2>
                <ContactRow icon={MapPin} label="Address" value={settings.address} />
                <ContactRow icon={Phone} label="Phone" value={settings.contact} href={`tel:${settings.contact}`} />
                <ContactRow icon={Mail} label="Email" value={settings.email} href={`mailto:${settings.email}`} />
                <ContactRow icon={Clock} label="Business Hours" value={settings.businessHours || '24/7 Front Desk & Concierge'} />
                <a href={waUrl} target="_blank" rel="noreferrer" className="btn btn-whatsapp" style={{ width: 'fit-content' }}>
                  <MessageCircle size={16} /> Chat on WhatsApp
                </a>
              </div>

              <div style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid var(--border-gold)', height: 300 }}>
                <iframe
                  title="MAHALAKSHMI Location Map"
                  src={
                    settings.googleMapsEmbed ||
                    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.666910324041!2d80.2606786!3d13.0568989!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52663e0e3a0f7b%3A0x8c2e3a1f7b7a0e0!2sAnna%20Salai%2C%20Chennai!5e0!3m2!1sen!2sin!4v1700000000000'
                  }
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="luxury-card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: 'var(--gold-light)' }}>
                Send an Enquiry
              </h2>
              {feedback && (
                <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                  {feedback.type === 'success' && <CheckCircle2 size={16} />}
                  <span>{feedback.message}</span>
                </div>
              )}
              <div className="grid-2" style={{ gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input type="text" className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>
              <div className="grid-2" style={{ gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input type="tel" className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input type="text" className="form-control" placeholder="Booking, Event, Corporate..." value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Message *</label>
                <textarea className="form-control" rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <button type="submit" disabled={submitting} className="btn btn-gold btn-lg">
                <Send size={16} /> {submitting ? 'Sending…' : 'Submit Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

function ContactRow({ icon: Icon, label, value, href }) {
  const inner = (
    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(212,175,55,0.12)', display: 'grid', placeItems: 'center', color: '#D4AF37', flexShrink: 0 }}>
        <Icon size={18} />
      </div>
      <div>
        <div style={{ fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--sand-muted)' }}>{label}</div>
        <div style={{ color: 'var(--warm-ivory)', fontSize: '0.94rem' }}>{value}</div>
      </div>
    </div>
  );
  return href ? <a href={href}>{inner}</a> : inner;
}
