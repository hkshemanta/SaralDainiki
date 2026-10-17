import React, { useState, useEffect, useCallback } from 'react';
import { Save, Server, Wifi, WifiOff, Plus, Trash2, X, ChevronDown } from 'lucide-react';

const BS_MONTHS = ['Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];
const AD_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const LOCAL_SERVER = 'http://localhost:3002';

interface BsHolidayEntry { title: string; description: string; holiday?: boolean }
interface AdHolidayEntry { title: string; description: string }

type BsHolidaysData = Record<string, Record<string, Record<string, BsHolidayEntry[]>>>;
type AdHolidaysData = Record<string, Record<string, AdHolidayEntry>>;
type TithiData = Record<string, Record<string, string[]>>;

const deepClone = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

const emptyBsHolidays = (year: string): BsHolidaysData => {
  const data: BsHolidaysData = { [year]: {} };
  BS_MONTHS.forEach(m => { data[year][m] = {}; });
  return data;
};

const emptyAdHolidays = (): AdHolidaysData => {
  const data: AdHolidaysData = {};
  for (let i = 1; i <= 12; i++) data[String(i)] = {};
  return data;
};

const emptyTithi = (): TithiData => {
  const data: TithiData = {};
  BS_MONTHS.forEach(m => { data[m] = {}; });
  return data;
};

const CalendarAdmin: React.FC = () => {
  const [serverConnected, setServerConnected] = useState(false);
  const [serverYear, setServerYear] = useState('');
  const [activeTab, setActiveTab] = useState<'bs' | 'ad' | 'tithi'>('bs');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [saving, setSaving] = useState(false);

  // Data states
  const [bsHolidays, setBsHolidays] = useState<BsHolidaysData>({});
  const [adHolidays, setAdHolidays] = useState<AdHolidaysData>(emptyAdHolidays());
  const [tithi, setTithi] = useState<TithiData>(emptyTithi());

  // Selection
  const [selectedBsMonth, setSelectedBsMonth] = useState(0);
  const [selectedAdMonth, setSelectedAdMonth] = useState(0);
  const [selectedTithiMonth, setSelectedTithiMonth] = useState(0);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Server check & load
  useEffect(() => {
    const checkServer = async () => {
      try {
        const res = await fetch(`${LOCAL_SERVER}/api/health`, { signal: AbortSignal.timeout(2000) });
        if (!res.ok) { setServerConnected(false); return; }
        const health = await res.json();
        setServerConnected(true);
        setServerYear(health.year || '');

        const dataRes = await fetch(`${LOCAL_SERVER}/api/data`);
        if (dataRes.ok) {
          const { bsHolidays: bs, adHolidays: ad, tithi: t, year } = await dataRes.json();
          if (bs && Object.keys(bs).length > 0) setBsHolidays(bs);
          else setBsHolidays(emptyBsHolidays(year || '2082'));
          if (ad && Object.keys(ad).length > 0) setAdHolidays(ad);
          else setAdHolidays(emptyAdHolidays());
          if (t && Object.keys(t).length > 0) setTithi(t);
          else setTithi(emptyTithi());
        }
      } catch { setServerConnected(false); }
    };
    checkServer();
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${LOCAL_SERVER}/api/health`, { signal: AbortSignal.timeout(2000) });
        setServerConnected(res.ok);
      } catch { setServerConnected(false); }
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const saveFile = async (type: 'bs-holidays' | 'ad-holidays' | 'tithi') => {
    if (!serverConnected) { showToast('Server not connected', 'error'); return; }
    setSaving(true);
    try {
      const body = type === 'bs-holidays' ? bsHolidays : type === 'ad-holidays' ? adHolidays : tithi;
      const res = await fetch(`${LOCAL_SERVER}/api/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Save failed');
      showToast(`Saved ${type}.json`);
    } catch (e: unknown) { showToast(e instanceof Error ? e.message : 'Error', 'error'); }
    finally { setSaving(false); }
  };

  // ── BS Holiday Handlers ──
  const yearKey = Object.keys(bsHolidays)[0] || serverYear || '2082';
  const bsMonthData = bsHolidays[yearKey]?.[BS_MONTHS[selectedBsMonth]] || {};

  const addBsEntry = (day: string) => {
    setBsHolidays(prev => {
      const updated = deepClone(prev);
      if (!updated[yearKey]) updated[yearKey] = {};
      if (!updated[yearKey][BS_MONTHS[selectedBsMonth]]) updated[yearKey][BS_MONTHS[selectedBsMonth]] = {};
      if (!updated[yearKey][BS_MONTHS[selectedBsMonth]][day]) updated[yearKey][BS_MONTHS[selectedBsMonth]][day] = [];
      updated[yearKey][BS_MONTHS[selectedBsMonth]][day].push({ title: '', description: '', holiday: true });
      return updated;
    });
  };

  const updateBsEntry = (day: string, idx: number, field: string, value: unknown) => {
    setBsHolidays(prev => {
      const updated = deepClone(prev);
      updated[yearKey][BS_MONTHS[selectedBsMonth]][day][idx][field] = value;
      return updated;
    });
  };

  const removeBsEntry = (day: string, idx: number) => {
    setBsHolidays(prev => {
      const updated = deepClone(prev);
      updated[yearKey][BS_MONTHS[selectedBsMonth]][day].splice(idx, 1);
      if (updated[yearKey][BS_MONTHS[selectedBsMonth]][day].length === 0) {
        delete updated[yearKey][BS_MONTHS[selectedBsMonth]][day];
      }
      return updated;
    });
  };

  // ── AD Holiday Handlers ──
  const adMonthKey = String(selectedAdMonth + 1);
  const adMonthData = adHolidays[adMonthKey] || {};

  const addAdEntry = (day: string) => {
    setAdHolidays(prev => {
      const updated = deepClone(prev);
      if (!updated[adMonthKey]) updated[adMonthKey] = {};
      updated[adMonthKey][day] = { title: '', description: '' };
      return updated;
    });
  };

  const updateAdEntry = (day: string, field: string, value: string) => {
    setAdHolidays(prev => {
      const updated = deepClone(prev);
      updated[adMonthKey][day][field] = value;
      return updated;
    });
  };

  const removeAdEntry = (day: string) => {
    setAdHolidays(prev => {
      const updated = deepClone(prev);
      delete updated[adMonthKey][day];
      return updated;
    });
  };

  // ── Tithi Handlers ──
  const tithiMonthData = tithi[BS_MONTHS[selectedTithiMonth]] || {};

  const addTithiEntry = (day: string) => {
    setTithi(prev => {
      const updated = deepClone(prev);
      if (!updated[BS_MONTHS[selectedTithiMonth]]) updated[BS_MONTHS[selectedTithiMonth]] = {};
      if (!updated[BS_MONTHS[selectedTithiMonth]][day]) updated[BS_MONTHS[selectedTithiMonth]][day] = [];
      updated[BS_MONTHS[selectedTithiMonth]][day].push('');
      return updated;
    });
  };

  const updateTithiEntry = (day: string, idx: number, value: string) => {
    setTithi(prev => {
      const updated = deepClone(prev);
      updated[BS_MONTHS[selectedTithiMonth]][day][idx] = value;
      return updated;
    });
  };

  const removeTithiEntry = (day: string, idx: number) => {
    setTithi(prev => {
      const updated = deepClone(prev);
      updated[BS_MONTHS[selectedTithiMonth]][day].splice(idx, 1);
      if (updated[BS_MONTHS[selectedTithiMonth]][day].length === 0) {
        delete updated[BS_MONTHS[selectedTithiMonth]][day];
      }
      return updated;
    });
  };

  // New day input state
  const [newDay, setNewDay] = useState('');

  const containerStyle: React.CSSProperties = { maxWidth: 900, margin: '0 auto', padding: '16px', fontFamily: 'system-ui, sans-serif' };
  const cardStyle: React.CSSProperties = { background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 20, marginBottom: 16 };
  const btnStyle: React.CSSProperties = { padding: '8px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 };
  const inputStyle: React.CSSProperties = { padding: '8px 12px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 14, width: '100%' };
  const tabStyle = (active: boolean): React.CSSProperties => ({ ...btnStyle, background: active ? '#3b82f6' : '#f1f5f9', color: active ? '#fff' : '#334155' });

  return (
    <div style={containerStyle}>
      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999, padding: '12px 20px', borderRadius: 10, color: '#fff', fontWeight: 600, fontSize: 14,
          background: toast.type === 'success' ? '#22c55e' : toast.type === 'error' ? '#ef4444' : '#3b82f6' }}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>📅 Calendar Admin</h1>
            <p style={{ color: '#64748b', fontSize: 13, margin: '4px 0 0' }}>
              {serverYear ? `Year: ${serverYear}` : 'Manage BS/AD holidays & tithi data'}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {serverConnected ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#16a34a', fontSize: 13, fontWeight: 600 }}>
                <Wifi size={16} /> Connected
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#dc2626', fontSize: 13, fontWeight: 600 }}>
                <WifiOff size={16} /> Disconnected
              </span>
            )}
          </div>
        </div>
        {!serverConnected && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: '#fef2f2', borderRadius: 8, fontSize: 13, color: '#991b1b' }}>
            Run <code style={{ background: '#fee2e2', padding: '2px 6px', borderRadius: 4 }}>cd src/data/Calender/{serverYear || '2082'} && node calendar-admin-server.cjs</code> to connect
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button style={tabStyle(activeTab === 'bs')} onClick={() => setActiveTab('bs')}>BS Holidays</button>
        <button style={tabStyle(activeTab === 'ad')} onClick={() => setActiveTab('ad')}>AD Holidays</button>
        <button style={tabStyle(activeTab === 'tithi')} onClick={() => setActiveTab('tithi')}>Tithi</button>
      </div>

      {/* BS Holidays Tab */}
      {activeTab === 'bs' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>BS Holidays — {BS_MONTHS[selectedBsMonth]}</h2>
            <button style={{ ...btnStyle, background: '#3b82f6', color: '#fff' }} onClick={() => saveFile('bs-holidays')} disabled={saving}>
              <Save size={16} /> Save
            </button>
          </div>

          {/* Month selector */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 16 }}>
            {BS_MONTHS.map((m, i) => (
              <button key={m} onClick={() => setSelectedBsMonth(i)}
                style={{ padding: '4px 10px', borderRadius: 6, border: selectedBsMonth === i ? '2px solid #3b82f6' : '1px solid #d1d5db',
                  background: selectedBsMonth === i ? '#eff6ff' : '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                {m}
              </button>
            ))}
          </div>

          {/* Add new day */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <input type="number" placeholder="Day (e.g. 3)" value={newDay} onChange={e => setNewDay(e.target.value)}
              style={{ ...inputStyle, width: 120 }} min={1} max={32} />
            <button style={{ ...btnStyle, background: '#22c55e', color: '#fff' }}
              onClick={() => { if (newDay) { addBsEntry(newDay); setNewDay(''); } }}>
              <Plus size={16} /> Add Day
            </button>
          </div>

          {/* Entries */}
          {Object.keys(bsMonthData).sort((a, b) => Number(a) - Number(b)).map(day => (
            <div key={day} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, marginBottom: 10 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Day {day}</h3>
              {bsMonthData[day].map((entry, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
                  <input style={{ ...inputStyle, flex: 1, minWidth: 150 }} placeholder="Title (Nepali)" value={entry.title}
                    onChange={e => updateBsEntry(day, idx, 'title', e.target.value)} />
                  <input style={{ ...inputStyle, flex: 1, minWidth: 150 }} placeholder="Description (English)" value={entry.description}
                    onChange={e => updateBsEntry(day, idx, 'description', e.target.value)} />
                  <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>
                    <input type="checkbox" checked={entry.holiday !== false}
                      onChange={e => updateBsEntry(day, idx, 'holiday', e.target.checked)} />
                    Holiday
                  </label>
                  <button onClick={() => removeBsEntry(day, idx)} style={{ ...btnStyle, background: '#fee2e2', color: '#dc2626', padding: '6px 8px' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button onClick={() => addBsEntry(day)} style={{ ...btnStyle, background: '#f1f5f9', color: '#334155', fontSize: 12, padding: '4px 10px' }}>
                <Plus size={14} /> Add Entry
              </button>
            </div>
          ))}
        </div>
      )}

      {/* AD Holidays Tab */}
      {activeTab === 'ad' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>AD Holidays — {AD_MONTHS[selectedAdMonth]}</h2>
            <button style={{ ...btnStyle, background: '#3b82f6', color: '#fff' }} onClick={() => saveFile('ad-holidays')} disabled={saving}>
              <Save size={16} /> Save
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 16 }}>
            {AD_MONTHS.map((m, i) => (
              <button key={m} onClick={() => setSelectedAdMonth(i)}
                style={{ padding: '4px 10px', borderRadius: 6, border: selectedAdMonth === i ? '2px solid #3b82f6' : '1px solid #d1d5db',
                  background: selectedAdMonth === i ? '#eff6ff' : '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                {m}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <input type="number" placeholder="Day" value={newDay} onChange={e => setNewDay(e.target.value)}
              style={{ ...inputStyle, width: 120 }} min={1} max={31} />
            <button style={{ ...btnStyle, background: '#22c55e', color: '#fff' }}
              onClick={() => { if (newDay && !adMonthData[newDay]) { addAdEntry(newDay); setNewDay(''); } }}>
              <Plus size={16} /> Add Day
            </button>
          </div>

          {Object.keys(adMonthData).sort((a, b) => Number(a) - Number(b)).map(day => (
            <div key={day} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap',
              border: '1px solid #e2e8f0', borderRadius: 10, padding: 12 }}>
              <span style={{ fontWeight: 700, fontSize: 14, minWidth: 50 }}>Day {day}</span>
              <input style={{ ...inputStyle, flex: 1, minWidth: 150 }} placeholder="Title" value={adMonthData[day]?.title || ''}
                onChange={e => updateAdEntry(day, 'title', e.target.value)} />
              <input style={{ ...inputStyle, flex: 1, minWidth: 150 }} placeholder="Description" value={adMonthData[day]?.description || ''}
                onChange={e => updateAdEntry(day, 'description', e.target.value)} />
              <button onClick={() => removeAdEntry(day)} style={{ ...btnStyle, background: '#fee2e2', color: '#dc2626', padding: '6px 8px' }}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tithi Tab */}
      {activeTab === 'tithi' && (
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Tithi — {BS_MONTHS[selectedTithiMonth]}</h2>
            <button style={{ ...btnStyle, background: '#3b82f6', color: '#fff' }} onClick={() => saveFile('tithi')} disabled={saving}>
              <Save size={16} /> Save
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 16 }}>
            {BS_MONTHS.map((m, i) => (
              <button key={m} onClick={() => setSelectedTithiMonth(i)}
                style={{ padding: '4px 10px', borderRadius: 6, border: selectedTithiMonth === i ? '2px solid #3b82f6' : '1px solid #d1d5db',
                  background: selectedTithiMonth === i ? '#eff6ff' : '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                {m}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <input type="number" placeholder="Day" value={newDay} onChange={e => setNewDay(e.target.value)}
              style={{ ...inputStyle, width: 120 }} min={1} max={32} />
            <button style={{ ...btnStyle, background: '#22c55e', color: '#fff' }}
              onClick={() => { if (newDay) { addTithiEntry(newDay); setNewDay(''); } }}>
              <Plus size={16} /> Add Day
            </button>
          </div>

          {Object.keys(tithiMonthData).sort((a, b) => Number(a) - Number(b)).map(day => (
            <div key={day} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, marginBottom: 10 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Day {day}</h3>
              {tithiMonthData[day].map((t, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                  <input style={{ ...inputStyle, flex: 1 }} placeholder="Tithi (Nepali)" value={t}
                    onChange={e => updateTithiEntry(day, idx, e.target.value)} />
                  <button onClick={() => removeTithiEntry(day, idx)} style={{ ...btnStyle, background: '#fee2e2', color: '#dc2626', padding: '6px 8px' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button onClick={() => addTithiEntry(day)} style={{ ...btnStyle, background: '#f1f5f9', color: '#334155', fontSize: 12, padding: '4px 10px' }}>
                <Plus size={14} /> Add Tithi
              </button>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default CalendarAdmin;
