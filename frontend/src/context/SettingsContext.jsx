import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    hotelName: 'MAHALAKSHMI',
    tagline: 'Experience Luxury. Enjoy Comfort. Create Memories.',
    contact: '+91 98765 43210',
    whatsapp: '919876543210',
    email: 'reservations@mahalakshmihotel.com',
    address: 'No. 18, Royal Heritage Avenue, Anna Salai, Chennai, Tamil Nadu 600002, India',
    taxConfiguration: { currencySymbol: '₹', gstRate: 12, highTariffGstRate: 18 },
    facilities: [],
    socialLinks: {},
  });
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const { data } = await api.get('/settings');
      if (data.settings) setSettings(data.settings);
    } catch {
      // Keep graceful defaults if backend starting up
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <SettingsContext.Provider value={{ settings, setSettings, loading, refreshSettings: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
