import { useState, useEffect } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { useSettings } from '../../context/SettingsContext';

export default function Settings() {
  const { settings, setSettings } = useSettings();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaved(false);
    const { data } = await api.put('/settings', form);
    setSettings(data.settings);
    setSaved(true);
  };

  const toggleFacility = (idx) => {
    const next = [...(form.facilities || [])];
    next[idx] = { ...next[idx], enabled: !next[idx].enabled };
    setForm({ ...form, facilities: next });
  };

  return (
    <div>
      <div className="admin-header">
        <h1>Website <span className="gold-text">Settings</span></h1>
      </div>

      {saved && (
        <div className="alert alert-success" style={{ marginBottom: 18 }}>
          <CheckCircle2 size={16} /> Hotel settings saved and applied live across the website.
        </div>
      )}

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)', marginBottom: 16 }}>Brand &amp; Contact Information</h3>
          <div className="grid-2" style={{ gap: 14 }}>
            <div className="form-group"><label className="form-label">Hotel Name</label><input className="form-control" value={form.hotelName || ''} onChange={(e) => setForm({ ...form, hotelName: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Contact Number</label><input className="form-control" value={form.contact || ''} onChange={(e) => setForm({ ...form, contact: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Official WhatsApp Number (with country code)</label><input className="form-control" value={form.whatsapp || ''} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Email Address</label><input className="form-control" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Logo URL</label><input className="form-control" value={form.logo || ''} onChange={(e) => setForm({ ...form, logo: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Business Hours</label><input className="form-control" value={form.businessHours || ''} onChange={(e) => setForm({ ...form, businessHours: e.target.value })} /></div>
          </div>
          <div className="form-group" style={{ marginTop: 12 }}><label className="form-label">Hotel Address</label><textarea className="form-control" rows={2} value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        </div>

        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)', marginBottom: 16 }}>Social Media &amp; Google Links</h3>
          <div className="grid-2" style={{ gap: 14 }}>
            <div className="form-group"><label className="form-label">Instagram</label><input className="form-control" value={form.socialLinks?.instagram || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, instagram: e.target.value } })} /></div>
            <div className="form-group"><label className="form-label">Facebook</label><input className="form-control" value={form.socialLinks?.facebook || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, facebook: e.target.value } })} /></div>
            <div className="form-group"><label className="form-label">YouTube</label><input className="form-control" value={form.socialLinks?.youtube || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, youtube: e.target.value } })} /></div>
            <div className="form-group"><label className="form-label">Google Maps URL</label><input className="form-control" value={form.googleMapsUrl || ''} onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })} /></div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}><label className="form-label">Google Reviews URL</label><input className="form-control" value={form.googleReviewUrl || ''} onChange={(e) => setForm({ ...form, googleReviewUrl: e.target.value })} /></div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)', marginBottom: 16 }}>Tax, Promo &amp; Meal Pricing (Dynamic Backend Config)</h3>
          <div className="grid-3" style={{ gap: 14 }}>
            <div className="form-group"><label className="form-label">GST Rate (%)</label><input type="number" className="form-control" value={form.taxConfiguration?.gstRate ?? 12} onChange={(e) => setForm({ ...form, taxConfiguration: { ...form.taxConfiguration, gstRate: Number(e.target.value) } })} /></div>
            <div className="form-group"><label className="form-label">Active Promo Code</label><input className="form-control" value={form.taxConfiguration?.activePromoCode || ''} onChange={(e) => setForm({ ...form, taxConfiguration: { ...form.taxConfiguration, activePromoCode: e.target.value.toUpperCase() } })} /></div>
            <div className="form-group"><label className="form-label">Promo Discount (%)</label><input type="number" className="form-control" value={form.taxConfiguration?.activePromoDiscountPercent ?? 10} onChange={(e) => setForm({ ...form, taxConfiguration: { ...form.taxConfiguration, activePromoDiscountPercent: Number(e.target.value) } })} /></div>
            <div className="form-group"><label className="form-label">Breakfast / Person / Night (₹)</label><input type="number" className="form-control" value={form.mealPricing?.breakfastPerPersonPerNight ?? 450} onChange={(e) => setForm({ ...form, mealPricing: { ...form.mealPricing, breakfastPerPersonPerNight: Number(e.target.value) } })} /></div>
            <div className="form-group"><label className="form-label">Lunch / Person / Night (₹)</label><input type="number" className="form-control" value={form.mealPricing?.lunchPerPersonPerNight ?? 750} onChange={(e) => setForm({ ...form, mealPricing: { ...form.mealPricing, lunchPerPersonPerNight: Number(e.target.value) } })} /></div>
            <div className="form-group"><label className="form-label">Dinner / Person / Night (₹)</label><input type="number" className="form-control" value={form.mealPricing?.dinnerPerPersonPerNight ?? 900} onChange={(e) => setForm({ ...form, mealPricing: { ...form.mealPricing, dinnerPerPersonPerNight: Number(e.target.value) } })} /></div>
          </div>
        </div>

        {(form.facilities || []).length > 0 && (
          <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-light)', marginBottom: 14 }}>
              Hotel Facilities (Enable / Disable Public Display)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              {form.facilities.map((fac, idx) => (
                <label key={fac.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 10, background: fac.enabled ? 'rgba(212,175,55,0.12)' : 'rgba(255,255,255,0.03)', border: `1px solid ${fac.enabled ? 'var(--border-gold-strong)' : 'var(--border-subtle)'}`, cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(fac.enabled)} onChange={() => toggleFacility(idx)} style={{ accentColor: '#D4AF37' }} />
                  <span style={{ fontSize: '0.86rem' }}>{fac.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div>
          <button type="submit" className="btn btn-gold btn-lg">
            <Save size={17} /> Save All Settings
          </button>
        </div>
      </form>
    </div>
  );
}
