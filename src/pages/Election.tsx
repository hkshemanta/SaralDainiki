import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Vote, MapPin, Users, Trophy, Clock, CheckCircle2, AlertCircle, User,
  BarChart3, List, Search, ArrowUp, Building2, ChevronDown, RefreshCw, Loader2, ChevronRight, X
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { type Constituency, type Candidate } from '@/data/election/2082';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import politicalParties, { independentCandidates } from '../data/election/2082/politicalparties';
import { provinces as localProvinces } from '@/data/election/2082';
import localMeta from '@/data/election/2082/election-2082.json';
import localPR from '@/data/election/2082/pr.json';

/* ─── Helpers ─── */
const nepaliDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
const toNepaliNumber = (num: number): string =>
  num.toLocaleString().split('').map(ch => { const d = parseInt(ch); return isNaN(d) ? ch : nepaliDigits[d]; }).join('');
const localizeNumber = (num: number, lang: 'en' | 'np'): string =>
  lang === 'np' ? toNepaliNumber(num) : num.toLocaleString();

const countingStatusConfig = {
  not_started: { label: { en: 'Not Started', np: 'सुरु भएको छैन' }, icon: <AlertCircle className="w-3 h-3" />, cls: 'bg-muted text-muted-foreground' },
  counting: { label: { en: 'Live Counting', np: 'मतगणना जारी' }, icon: <Clock className="w-3 h-3" />, cls: 'bg-warning/15 text-warning-foreground' },
  completed: { label: { en: 'Completed', np: 'सम्पन्न' }, icon: <CheckCircle2 className="w-3 h-3" />, cls: 'bg-green-100 text-green-700' },
};

const getStatusStyle = (status: string) => {
  const s = status.toLowerCase();
  if (s.includes('completed')) return { icon: <CheckCircle2 className="w-3 h-3" />, cls: 'bg-accent/10 text-accent', label: 'Completed' };
  if (s.includes('started') || s.includes('progress') || (s.includes('counting') && !s.includes('not started'))) return { icon: <Clock className="w-3 h-3" />, cls: 'bg-warning/10 text-warning-foreground', label: status };
  return { icon: <AlertCircle className="w-3 h-3" />, cls: 'bg-muted text-muted-foreground', label: status };
};

/* ─── Hooks ─── */

const useGlobalStats = (provinces: any[]) => useMemo(() => {
  let totalConstituencies = 0, totalCandidates = 0, totalElectorate = 0;
  provinces.forEach(p => {
    totalConstituencies += p.totalConstituencies;
    p.districts.forEach(d => d.constituencies.forEach(c => {
      totalCandidates += c.candidates.length;
      totalElectorate += c.electorate;
    }));
  });
  return { totalConstituencies, totalCandidates, totalElectorate };
}, [provinces]);

/* ─── Auto-detect seats won per party from province data ─── */
interface WinnerInfo {
  candidateName: { en: string; np: string };
  votes: number;
  partyName: { en: string; np: string };
  constituencyName: { en: string; np: string };
  districtName: { en: string; np: string };
  provinceName: { en: string; np: string };
}

const usePartySeats = (provinces: any[]) => useMemo(() => {
  const partyWins = new Map<string, { party: { en: string; np: string }; seats: number; winners: WinnerInfo[] }>();
  
  provinces.forEach(prov => {
    prov.districts.forEach(dist => {
      dist.constituencies.forEach(con => {
        con.candidates.forEach(c => {
          if (c.isWinner) {
            const key = c.party?.en || 'Independent';
            if (!partyWins.has(key)) {
              partyWins.set(key, {
                party: c.party || { en: 'Independent', np: 'स्वतन्त्र' },
                seats: 0,
                winners: []
              });
            }
            const entry = partyWins.get(key)!;
            entry.seats++;
            entry.winners.push({
              candidateName: c.name,
              votes: c.votes,
              partyName: c.party || { en: 'Independent', np: 'स्वतन्त्र' },
              constituencyName: con.name,
              districtName: dist.name,
              provinceName: prov.province,
            });
          }
        });
      });
    });
  });
  
  return Array.from(partyWins.values()).sort((a, b) => b.seats - a.seats);
}, [provinces]);

/* ─── Section Header ─── */
function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3 px-0.5">
      <h2 className="text-[13px] font-bold text-foreground tracking-wide uppercase opacity-60">{title}</h2>
    </div>
  );
}

/* ─── Candidate Row ─── */
const CandidateRow: React.FC<{
  candidate: Candidate; index: number; maxVotes: number; isCompleted: boolean; lang: 'en' | 'np'; partyLogoMap?: Map<string, string>;
}> = ({ candidate, index, maxVotes, isCompleted, lang, partyLogoMap }) => {
  const isWinner = candidate.isWinner;
  const partyKey = candidate.party?.en || '';
  const logoUrl = partyLogoMap?.get(partyKey) || '';
  return (
    <div className={`flex items-center gap-3 py-3 ${index > 0 ? 'border-t border-border/30' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden ${
        isCompleted && isWinner
          ? 'ring-2 ring-green-500 bg-green-500/10'
          : 'bg-muted'
      }`}>
        {logoUrl ? (
          <img src={logoUrl} alt={partyKey} className="w-5 h-5 object-contain" />
        ) : isCompleted && isWinner ? (
          <Trophy className="w-4 h-4 text-green-600" />
        ) : (
          <User className="w-4 h-4 text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate ${isCompleted && isWinner ? 'text-green-700 dark:text-green-400' : 'text-foreground'}`}>{candidate.name[lang]}</p>
        <p className="text-[11px] text-primary truncate mt-0.5">{candidate.party?.[lang] || candidate.party?.en || (lang === 'en' ? 'Independent' : 'स्वतन्त्र')}</p>
      </div>
      <div className="text-right flex-shrink-0 pl-2">
        <p className="text-sm font-bold text-foreground tabular-nums">{localizeNumber(candidate.votes, lang)}</p>
        {isCompleted && isWinner && (
          <p className="text-[10px] font-semibold text-green-600">🏆 {lang === 'en' ? 'Winner' : 'विजेता'}</p>
        )}
      </div>
    </div>
  );
};

/* ─── Constituency Card ─── */
const ConstituencyCard: React.FC<{
  constituency: Constituency; provinceName: string; districtName: string; lang: 'en' | 'np'; searchQuery?: string; partyLogoMap?: Map<string, string>;
}> = ({ constituency, provinceName, districtName, lang, searchQuery = '', partyLogoMap }) => {
  const [expanded, setExpanded] = useState(false);
  const sorted = useMemo(() => [...constituency.candidates].sort((a, b) => b.votes - a.votes), [constituency.candidates]);
  const maxV = useMemo(() => Math.max(...sorted.map(c => c.votes), 0), [sorted]);
  const isCompleted = constituency.status.toLowerCase().includes('completed');
  const style = getStatusStyle(constituency.status);

  const searchMatchesBeyondTop = useMemo(() => {
    if (!searchQuery.trim()) return false;
    const q = searchQuery.toLowerCase();
    return sorted.slice(4).some(c => c.name.en.toLowerCase().includes(q) || c.name.np.includes(q));
  }, [sorted, searchQuery]);

  const shown = (expanded || searchMatchesBeyondTop) ? sorted : sorted.slice(0, 4);

  return (
    <div className="bg-card rounded-2xl border border-border/40 overflow-hidden shadow-card">
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
            <h3 className="text-sm font-bold text-foreground truncate">{constituency.name[lang]}</h3>
          </div>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0 ${style.cls}`}>
            {style.icon}
            <span>{constituency.status}</span>
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground ml-6">{districtName} · {provinceName}</p>
        <div className="flex items-center gap-2 mt-2 text-[11px] text-muted-foreground ml-6">
          <span>{localizeNumber(sorted.length, lang)} {lang === 'en' ? 'candidates' : 'उम्मेदवार'}</span>
        </div>
      </div>
      <div className="px-4 pb-3">
        {shown.map((c, i) => (
          <CandidateRow key={i} candidate={c} index={i} maxVotes={maxV} isCompleted={isCompleted} lang={lang} partyLogoMap={partyLogoMap} />
        ))}
      </div>
      {sorted.length > 4 && (
        <button onClick={() => setExpanded(!expanded)}
          className="w-full py-2.5 text-[12px] font-medium text-primary border-t border-border/40 active:bg-primary/5 transition-colors"
        >
          {expanded ? (lang === 'en' ? 'Show less' : 'कम देखाउनुहोस्') : `${lang === 'en' ? 'Show all' : 'सबै देखाउनुहोस्'} ${localizeNumber(sorted.length, lang)}`}
        </button>
      )}
    </div>
  );
};

/* ─── Party-wise View ─── */
const PartyWiseView: React.FC<{ constituencies: Constituency[]; lang: 'en' | 'np' }> = ({ constituencies, lang }) => {
  const partyData = useMemo(() => {
    const map = new Map<string, { party: { en: string; np: string }; candidates: number; totalVotes: number }>();
    constituencies.forEach(con => con.candidates.forEach(c => {
      const key = c.party?.en || 'Independent';
      if (!map.has(key)) map.set(key, { party: c.party || { en: 'Independent', np: 'स्वतन्त्र' }, candidates: 0, totalVotes: 0 });
      const entry = map.get(key)!;
      entry.candidates++;
      entry.totalVotes += c.votes;
    }));
    return Array.from(map.values()).sort((a, b) => b.candidates - a.candidates);
  }, [constituencies]);
  const maxCand = useMemo(() => Math.max(...partyData.map(p => p.candidates), 1), [partyData]);

  return (
    <div className="bg-card rounded-2xl border border-border/40 shadow-card divide-y divide-border/40">
      {partyData.map((p) => (
        <div key={p.party.en} className="px-4 py-3">
          <div className="flex items-center justify-between gap-3 mb-1.5">
            <p className="text-sm font-semibold text-foreground truncate flex-1">{p.party[lang] || p.party.en}</p>
            <div className="flex items-center gap-3 flex-shrink-0 text-[11px] text-muted-foreground">
              <span>{localizeNumber(p.candidates, lang)} {lang === 'en' ? 'cand.' : 'उम्मे.'}</span>
              <span className="font-bold text-foreground tabular-nums">{localizeNumber(p.totalVotes, lang)}</span>
            </div>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(p.candidates / maxCand) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
};

/* ─── Party Winners Modal ─── */
const PartyWinnersSheet: React.FC<{
  partyName: string;
  winners: WinnerInfo[];
  lang: 'en' | 'np';
  onClose: () => void;
}> = ({ partyName, winners, lang, onClose }) => (
  <motion.div
    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center"
    onClick={onClose}
  >
    <motion.div
      initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      className="w-full max-w-lg bg-card rounded-t-3xl border-t border-border/40 max-h-[80vh] flex flex-col"
      onClick={e => e.stopPropagation()}
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/40">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-foreground truncate">{partyName}</h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {localizeNumber(winners.length, lang)} {lang === 'en' ? 'seats won' : 'सिट जित'}
          </p>
        </div>
        <button onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
      <div className="overflow-y-auto flex-1 px-5 py-3">
        {winners.map((w, i) => (
          <div key={i} className={`py-3 ${i > 0 ? 'border-t border-border/30' : ''}`}>
            <div className="flex items-center gap-2 mb-1">
              <Trophy className="w-3.5 h-3.5 text-accent flex-shrink-0" />
              <p className="text-sm font-semibold text-foreground truncate">{w.candidateName[lang]}</p>
            </div>
            <div className="ml-5.5 space-y-0.5">
              <p className="text-[11px] text-primary">{w.partyName[lang]}</p>
              <p className="text-[11px] text-muted-foreground">
                {w.constituencyName[lang]} · {w.districtName[lang]}
              </p>
              <p className="text-[12px] font-bold text-foreground tabular-nums">
                {localizeNumber(w.votes, lang)} {lang === 'en' ? 'votes' : 'मत'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  </motion.div>
);

/* ─── PR Seat Allocation Logic ─── */
const TOTAL_PR_SEATS = 110;
const THRESHOLD_PERCENT = 3;

interface PRPartyWithSeats {
  name: { en: string; np: string };
  votes: number;
  logo?: string;
  percentage: number;
  seats: number;
  eligible: boolean;
}

const calculatePRSeats = (parties: any[], totalVotes: number): PRPartyWithSeats[] => {
  const threshold = totalVotes * (THRESHOLD_PERCENT / 100);
  
  // Mark eligibility and calculate percentages
  const partiesWithEligibility = parties.map(p => ({
    ...p,
    percentage: (p.votes / totalVotes) * 100,
    eligible: p.votes >= threshold,
    seats: 0,
  }));

  // Sum of votes from eligible parties only
  const eligibleVotes = partiesWithEligibility
    .filter(p => p.eligible)
    .reduce((sum, p) => sum + p.votes, 0);

  if (eligibleVotes === 0) return partiesWithEligibility;

  // Votes per seat based on eligible votes
  const votesPerSeat = eligibleVotes / TOTAL_PR_SEATS;

  // Calculate seats using largest remainder method
  const eligibleParties = partiesWithEligibility.filter(p => p.eligible);
  
  // First pass: allocate whole seats
  let allocatedSeats = 0;
  eligibleParties.forEach(p => {
    const exactSeats = p.votes / votesPerSeat;
    p.seats = Math.floor(exactSeats);
    allocatedSeats += p.seats;
  });

  // Second pass: distribute remaining seats by largest remainder
  const remainingSeats = TOTAL_PR_SEATS - allocatedSeats;
  if (remainingSeats > 0) {
    const remainders = eligibleParties.map(p => ({
      party: p,
      remainder: (p.votes / votesPerSeat) - Math.floor(p.votes / votesPerSeat)
    })).sort((a, b) => b.remainder - a.remainder);

    for (let i = 0; i < remainingSeats && i < remainders.length; i++) {
      remainders[i].party.seats++;
    }
  }

  // Sort by votes descending
  return partiesWithEligibility.sort((a, b) => b.votes - a.votes);
};

/* ─── PR View ─── */
const PRView: React.FC<{ lang: 'en' | 'np'; prData: any }> = ({ lang, prData }) => {
  const totalVotes = prData?.totalVotes || 0;
  const partiesWithSeats = useMemo(() => 
    prData ? calculatePRSeats(prData.parties, totalVotes) : [], 
    [prData, totalVotes]
  );
  
  const votesPerSeat = useMemo(() => {
    const eligibleVotes = partiesWithSeats.filter(p => p.eligible).reduce((sum, p) => sum + p.votes, 0);
    return eligibleVotes > 0 ? eligibleVotes / TOTAL_PR_SEATS : 0;
  }, [partiesWithSeats]);

  const eligibleCount = partiesWithSeats.filter(p => p.eligible).length;

  if (!prData) {
    return (
      <div className="text-center py-16">
        <p className="text-sm text-muted-foreground">{lang === 'en' ? 'PR data not available' : 'समानुपातिक डाटा उपलब्ध छैन'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Card */}
      <div className="bg-card rounded-2xl border border-border/40 p-4 shadow-card">
        <h2 className="text-sm font-bold text-foreground mb-3">{prData.title[lang]}</h2>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-muted/50 rounded-xl p-3 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{lang === 'en' ? 'Total Votes' : 'जम्मा मत'}</p>
            <p className="text-lg font-bold text-foreground">{localizeNumber(totalVotes, lang)}</p>
          </div>
          <div className="bg-muted/50 rounded-xl p-3 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{lang === 'en' ? 'PR Seats' : 'समानुपातिक सिट'}</p>
            <p className="text-lg font-bold text-foreground">{localizeNumber(TOTAL_PR_SEATS, lang)}</p>
          </div>
          <div className="bg-muted/50 rounded-xl p-3 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{lang === 'en' ? 'Votes/Seat' : 'मत/सिट'}</p>
            <p className="text-lg font-bold text-foreground">{localizeNumber(Math.round(votesPerSeat), lang)}</p>
          </div>
          <div className="bg-muted/50 rounded-xl p-3 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{lang === 'en' ? 'Eligible Parties' : 'योग्य दलहरू'}</p>
            <p className="text-lg font-bold text-foreground">{localizeNumber(eligibleCount, lang)}</p>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground text-center">
          {lang === 'en' 
            ? `Parties must cross ${THRESHOLD_PERCENT}% threshold to be eligible for seats`
            : `सिट पाउन ${THRESHOLD_PERCENT}% सीमा पार गर्नुपर्छ`}
        </p>
      </div>

      {/* Parties with Seats */}
      <div className="bg-card rounded-2xl border border-border/40 shadow-card overflow-hidden">
        <div className="px-4 py-3 border-b border-border/40 bg-muted/30">
          <h3 className="text-[12px] font-bold text-foreground uppercase tracking-wide">
            {lang === 'en' ? 'Seat Allocation' : 'सिट बाँडफाँट'}
          </h3>
        </div>
        <div className="divide-y divide-border/40">
          {partiesWithSeats.map((p, i) => (
            <div key={i} className={`px-4 py-3 ${!p.eligible ? 'opacity-50' : ''}`}>
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {p.logo ? (
                    <img src={p.logo} alt={p.name.en} className="w-5 h-5 object-contain" />
                  ) : (
                    <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-foreground truncate">{p.name[lang]}</p>
                  {!p.eligible && (
                    <p className="text-[9px] text-destructive">{lang === 'en' ? 'Below 3% threshold' : '३% सीमा भन्दा कम'}</p>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="text-right">
                    <span className="text-[11px] font-medium text-muted-foreground tabular-nums">{p.percentage.toFixed(2)}%</span>
                    <p className="text-[10px] text-muted-foreground tabular-nums">{localizeNumber(p.votes, lang)}</p>
                  </div>
                  {p.eligible && p.seats > 0 ? (
                    <div className="bg-primary/10 text-primary px-2.5 py-1 rounded-lg min-w-[52px] text-center">
                      <span className="text-[14px] font-bold tabular-nums">{localizeNumber(p.seats, lang)}</span>
                      <span className="text-[9px] ml-0.5">{lang === 'en' ? 'seats' : 'सिट'}</span>
                    </div>
                  ) : (
                    <div className="bg-muted text-muted-foreground px-2.5 py-1 rounded-lg min-w-[52px] text-center">
                      <span className="text-[12px] font-medium">—</span>
                    </div>
                  )}
                </div>
              </div>
              {p.eligible && (
                <div className="h-1.5 bg-muted rounded-full overflow-hidden ml-9">
                  <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(p.seats / TOTAL_PR_SEATS) * 100}%` }} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="text-center text-[10px] text-muted-foreground/50 px-4">
        {lang === 'en'
          ? '* Seat allocation uses largest remainder method. Official results may vary.'
          : '* सिट बाँडफाँट largest remainder विधिमा आधारित। आधिकारिक नतिजा फरक हुन सक्छ।'}
      </div>
    </div>
  );
};

/* ─── Scroll to Top ─── */
const ScrollToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);
  React.useEffect(() => {
    const handler = () => setVisible(window.scrollY > 500);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);
  if (!visible) return null;
  return (
    <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-20 right-4 z-40 w-10 h-10 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center active:scale-90 transition-transform"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
};

/* ─── Select Dropdown ─── */
const NativeSelect: React.FC<{
  value: string; onChange: (val: string) => void; placeholder: string;
  options: { value: string; label: string }[]; disabled?: boolean; icon?: React.ReactNode;
}> = ({ value, onChange, placeholder, options, disabled, icon }) => (
  <div className="relative">
    {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</div>}
    <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}
      className={`w-full h-11 rounded-xl border border-border/50 bg-surface text-sm text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${icon ? 'pl-9 pr-9' : 'pl-3.5 pr-9'}`}
    >
      <option value="">{placeholder}</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
  </div>
);

/* ═══════════════════════════════════
   ─── Main Election Page ───
   ═══════════════════════════════════ */
export default function Election() {
  const { language } = useApp();
  const lang = language as 'en' | 'np';
  const provinces = localProvinces;
  const meta = localMeta;
  const prData = localPR;
  const isLoading = false;
  const refetch = async () => {};

  const LAST_UPDATED = meta.lastUpdated;
  const COUNTING_STATUS = meta.countingStatus as 'not_started' | 'counting' | 'completed';

  const [electionType, setElectionType] = useState<'fptp' | 'pr'>('fptp');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedConstituency, setSelectedConstituency] = useState('');
  const [viewMode, setViewMode] = useState<'candidates' | 'partywise'>('candidates');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPartyForWinners, setSelectedPartyForWinners] = useState<string | null>(null);

  const globalStats = useGlobalStats(provinces);
  
  const partySeats = usePartySeats(provinces);

  const selectedPartyWinData = useMemo(() => {
    if (!selectedPartyForWinners) return null;
    // Try exact match first, then fuzzy match by checking if party name contains the search term
    const exact = partySeats.find(p => p.party.en === selectedPartyForWinners);
    if (exact) return exact;
    // Fallback: check if any party key includes or is included in the selected name
    const fuzzy = partySeats.find(p => 
      p.party.en.toLowerCase().includes(selectedPartyForWinners.toLowerCase()) ||
      selectedPartyForWinners.toLowerCase().includes(p.party.en.toLowerCase())
    );
    return fuzzy || null;
  }, [selectedPartyForWinners, partySeats]);

  const provinceData = useMemo(() => provinces.find(p => p.province.en === selectedProvince), [selectedProvince, provinces]);
  const districtData = useMemo(() => provinceData?.districts.find(d => d.name.en === selectedDistrict), [provinceData, selectedDistrict]);
  const constituencyData = useMemo(() => districtData?.constituencies.find(c => c.name.en === selectedConstituency), [districtData, selectedConstituency]);

  const activeConstituencies = useMemo(() => {
    if (constituencyData) return [constituencyData];
    if (districtData) return districtData.constituencies;
    if (provinceData) return provinceData.districts.flatMap(d => d.constituencies);
    return [];
  }, [constituencyData, districtData, provinceData]);

  const filteredConstituencies = useMemo(() => {
    if (!searchQuery.trim()) return activeConstituencies;
    const q = searchQuery.toLowerCase();
    return activeConstituencies.filter(c =>
      c.name.en.toLowerCase().includes(q) || c.name.np.includes(q) ||
      c.candidates.some(cd => cd.name.en.toLowerCase().includes(q) || cd.name.np.includes(q))
    );
  }, [activeConstituencies, searchQuery]);

  const handleProvinceChange = (v: string) => { setSelectedProvince(v); setSelectedDistrict(''); setSelectedConstituency(''); setSearchQuery(''); };
  const handleDistrictChange = (v: string) => { setSelectedDistrict(v); setSelectedConstituency(''); setSearchQuery(''); };

  const sortedCandidates = useMemo(() => constituencyData ? [...constituencyData.candidates].sort((a, b) => b.votes - a.votes) : [], [constituencyData]);
  const maxVotes = useMemo(() => Math.max(...sortedCandidates.map(c => c.votes), 0), [sortedCandidates]);
  const countingInfo = countingStatusConfig[COUNTING_STATUS] || countingStatusConfig['completed'];

  // Build a map of party seats for quick lookup in the party list
  const partySeatMap = useMemo(() => {
    const map = new Map<string, number>();
    partySeats.forEach(p => map.set(p.party.en, p.seats));
    return map;
  }, [partySeats]);

  // Build a map of party logos from PR data for use in FPTP candidate rows
  const partyLogoMap = useMemo(() => {
    const map = new Map<string, string>();
    if (prData?.parties) {
      prData.parties.forEach((p: any) => {
        if (p.logo) map.set(p.name.en, p.logo);
      });
    }
    // Also add logos from local politicalParties data as fallback
    politicalParties.forEach(p => {
      if (p.logo && !map.has(p.name.en)) map.set(p.name.en, p.logo);
    });
    return map;
  }, [prData]);

  return (
    <div className="px-4 py-5 animate-page-enter">

      {/* ── Hero Card ── */}
      <section className="mb-6">
        <div className="bg-card rounded-2xl border border-border/40 p-4 shadow-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-[14px] bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Vote className="w-5.5 h-5.5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-base font-bold text-foreground leading-tight">
                {lang === 'en' ? 'Nepal Election' : 'नेपाल निर्वाचन'} <span className="text-primary">{lang === 'np' ? '२०८२' : '2082'}</span>
              </h1>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {lang === 'en' ? 'House of Representatives' : 'प्रतिनिधि सभा'}
              </p>
            </div>
            <button onClick={refetch} disabled={isLoading} className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center active:scale-90 transition-all disabled:opacity-50">
              {isLoading ? <Loader2 className="w-4 h-4 text-primary animate-spin" /> : <RefreshCw className="w-4 h-4 text-primary" />}
            </button>
          </div>

          {/* Status */}
          <div className="flex items-center justify-center mb-4">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold ${countingInfo.cls}`}>
              {countingInfo.icon}
              {countingInfo.label[lang]}
            </span>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { v: globalStats.totalConstituencies, l: lang === 'en' ? 'Seats' : 'सिट' },
              { v: globalStats.totalCandidates, l: lang === 'en' ? 'Candidates' : 'उम्मेदवार' },
              { v: politicalParties.length, l: lang === 'en' ? 'Parties' : 'दल' },
            ].map((s, i) => (
              <div key={i} className="bg-background rounded-xl py-2.5 px-2 text-center">
                <p className="text-base font-bold text-foreground tabular-nums">{localizeNumber(s.v, lang)}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>

          <p className="text-[10px] text-muted-foreground/50 text-center mt-3">
            {lang === 'en' ? 'Updated' : 'अपडेट'}: {LAST_UPDATED}
          </p>
        </div>
      </section>

      {/* ── FPTP / PR Toggle ── */}
      <section className="mb-6">
        <div className="bg-card rounded-2xl border border-border/40 shadow-card p-1.5">
          <div className="grid grid-cols-2 gap-1">
            <button
              onClick={() => setElectionType('fptp')}
              className={`py-2.5 rounded-xl text-center text-[12px] font-semibold transition-all ${
                electionType === 'fptp'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {lang === 'en' ? 'FPTP (Direct)' : 'प्रत्यक्ष (FPTP)'}
            </button>
            <button
              onClick={() => setElectionType('pr')}
              className={`py-2.5 rounded-xl text-center text-[12px] font-semibold transition-all ${
                electionType === 'pr'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {lang === 'en' ? 'Proportional (PR)' : 'समानुपातिक (PR)'}
            </button>
          </div>
        </div>
      </section>

      {electionType === 'pr' ? (
        /* ── PR View ── */
        <PRView lang={lang} prData={prData} />
      ) : (
        <>
          {/* ── Province Quick Select ── */}
          <section className="mb-6">
            <SectionHeader title={lang === 'en' ? 'Quick Select Province' : 'प्रदेश छिटो छान्नुहोस्'} />
            <div className="bg-card rounded-2xl border border-border/40 shadow-card p-3">
              <div className="grid grid-cols-4 gap-2">
                {provinces.map((p) => (
                  <button key={p.province.en} onClick={() => handleProvinceChange(p.province.en === selectedProvince ? '' : p.province.en)}
                    className={`rounded-xl py-3 px-1 text-center transition-all active:scale-95 ${
                      selectedProvince === p.province.en
                        ? 'bg-primary/10 ring-1.5 ring-primary shadow-sm'
                        : 'bg-background hover:bg-muted/50'
                    }`}
                  >
                    <p className={`text-lg font-bold tabular-nums leading-none ${selectedProvince === p.province.en ? 'text-primary' : 'text-foreground'}`}>
                      {localizeNumber(p.totalConstituencies, lang)}
                    </p>
                    <p className="text-[9px] text-muted-foreground mt-1.5 leading-normal line-clamp-2 px-0.5">{p.province[lang]}</p>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* ── Filter Dropdowns ── */}
          <section className="mb-6">
            <SectionHeader title={lang === 'en' ? 'Browse Results' : 'नतिजा हेर्नुहोस्'} />
            <div className="bg-card rounded-2xl border border-border/40 p-4 shadow-card space-y-3">
              <NativeSelect value={selectedProvince} onChange={handleProvinceChange}
                placeholder={lang === 'en' ? 'Select Province' : 'प्रदेश छान्नुहोस्'}
                options={provinces.map(p => ({ value: p.province.en, label: `${p.province[lang]} (${localizeNumber(p.totalConstituencies, lang)})` }))}
                icon={<MapPin className="w-4 h-4" />}
              />
              <NativeSelect value={selectedDistrict} onChange={handleDistrictChange}
                placeholder={lang === 'en' ? 'Select District' : 'जिल्ला छान्नुहोस्'}
                options={provinceData?.districts.map(d => ({ value: d.name.en, label: d.name[lang] })) || []}
                disabled={!selectedProvince} icon={<Building2 className="w-4 h-4" />}
              />
              <NativeSelect value={selectedConstituency} onChange={(v) => setSelectedConstituency(v)}
                placeholder={lang === 'en' ? 'Select Constituency' : 'क्षेत्र छान्नुहोस्'}
                options={districtData?.constituencies.map(c => ({ value: c.name.en, label: c.name[lang] })) || []}
                disabled={!selectedDistrict} icon={<Users className="w-4 h-4" />}
              />
              {activeConstituencies.length > 0 && (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input type="text" placeholder={lang === 'en' ? 'Search candidate or area...' : 'उम्मेदवार वा क्षेत्र खोज्नुहोस्...'}
                    value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-11 rounded-xl border border-border/50 bg-surface pl-9 pr-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                  />
                </div>
              )}
            </div>
          </section>

          {/* ── Results ── */}
          <section className="mb-6">
            {selectedProvince ? (
              <AnimatePresence mode="wait">
                {filteredConstituencies.length > 0 ? (
                  <motion.div key={`${selectedProvince}-${selectedDistrict}-${selectedConstituency}-${searchQuery}`}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                  >
                    <SectionHeader title={`${lang === 'en' ? 'Results' : 'नतिजा'} (${localizeNumber(filteredConstituencies.length, lang)})`} />
                    <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as any)} className="mb-3">
                      <TabsList className="w-full bg-muted/50 border border-border/40 h-10">
                        <TabsTrigger value="candidates" className="flex-1 gap-1.5 text-[12px] h-8">
                          <List className="w-3.5 h-3.5" />{lang === 'en' ? 'Constituency' : 'क्षेत्र'}
                        </TabsTrigger>
                        <TabsTrigger value="partywise" className="flex-1 gap-1.5 text-[12px] h-8">
                          <BarChart3 className="w-3.5 h-3.5" />{lang === 'en' ? 'Party' : 'दल'}
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent value="candidates" className="mt-3 space-y-3">
                        {constituencyData ? (
                          <div className="bg-card rounded-2xl border border-border/40 shadow-card overflow-hidden">
                            <div className="px-4 pt-4 pb-3">
                              <div className="flex items-start justify-between gap-2 mb-1.5">
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                                  <h2 className="text-sm font-bold text-foreground truncate">{constituencyData.name[lang]}</h2>
                                </div>
                                {(() => { const st = getStatusStyle(constituencyData.status); return (
                                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0 ${st.cls}`}>
                                    {st.icon}<span>{constituencyData.status}</span>
                                  </span>
                                ); })()}
                              </div>
                              <p className="text-[11px] text-muted-foreground ml-6">{districtData?.name[lang]} · {provinceData?.province[lang]}</p>
                            </div>
                            <div className="px-4 pb-3">
                                {sortedCandidates.map((c, i) => (
                                <CandidateRow key={i} candidate={c} index={i} maxVotes={maxVotes}
                                  isCompleted={constituencyData.status.toLowerCase().includes('completed')} lang={lang} partyLogoMap={partyLogoMap}
                                />
                              ))}
                            </div>
                          </div>
                        ) : (
                          filteredConstituencies.map(con => {
                            let distName = districtData?.name[lang] || '';
                            if (!distName && provinceData) {
                              const fd = provinceData.districts.find(d => d.constituencies.some(c => c.name.en === con.name.en));
                              distName = fd?.name[lang] || '';
                            }
                            return <ConstituencyCard key={con.name.en} constituency={con}
                              provinceName={provinceData?.province[lang] || ''} districtName={distName} lang={lang} searchQuery={searchQuery} partyLogoMap={partyLogoMap} />;
                          })
                        )}
                      </TabsContent>
                      <TabsContent value="partywise" className="mt-3">
                        <PartyWiseView constituencies={filteredConstituencies} lang={lang} />
                      </TabsContent>
                    </Tabs>
                  </motion.div>
                ) : searchQuery ? (
                  <div className="text-center py-16">
                    <Search className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">{lang === 'en' ? 'No results found' : 'कुनै नतिजा भेटिएन'}</p>
                  </div>
                ) : null}
              </AnimatePresence>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-3">
                  <Vote className="w-7 h-7 text-muted-foreground/40" />
                </div>
                <p className="text-sm text-muted-foreground">{lang === 'en' ? 'Select a province to view results' : 'नतिजा हेर्न प्रदेश छान्नुहोस्'}</p>
              </div>
            )}
          </section>

          {/* ── Political Parties ── */}
          <section className="mb-6">
            <SectionHeader title={lang === 'en' ? 'Political Parties' : 'राजनीतिक दलहरू'} />
            <div className="bg-card rounded-2xl border border-border/40 shadow-card divide-y divide-border/40">
              {politicalParties.filter(p => p.totalCandidates > 0).map((p) => {
                const seatsWon = partySeatMap.get(p.name.en) || 0;
                const logoFromPr = partyLogoMap.get(p.name.en) || '';
                const displayLogo = logoFromPr || p.logo;
                const hasSeats = seatsWon > 0;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      if (hasSeats) setSelectedPartyForWinners(p.name.en);
                    }}
                    role={hasSeats ? "button" : undefined}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left ${hasSeats ? 'active:bg-muted/50 transition-colors cursor-pointer' : ''}`}
                  >
                    <div className="w-10 h-10 rounded-[12px] bg-primary/10 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {displayLogo ? <img src={displayLogo} alt={p.name.en} className="w-6 h-6 object-contain" /> : <Building2 className="w-4 h-4 text-primary" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{p.name[lang]}</p>
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">{lang === 'en' ? p.name.np : p.name.en}</p>
                    </div>
                    <div className="text-right flex-shrink-0 pl-2 flex items-center gap-2">
                      <div>
                        <p className="text-sm font-bold text-foreground tabular-nums">{localizeNumber(p.totalCandidates, lang)}</p>
                        <p className="text-[10px] text-muted-foreground">{lang === 'en' ? 'candidates' : 'उम्मेदवार'}</p>
                        {hasSeats && (
                          <p className="text-[10px] font-semibold text-accent mt-0.5">
                            🏆 {localizeNumber(seatsWon, lang)} {lang === 'en' ? 'won' : 'जित'}
                          </p>
                        )}
                      </div>
                      {hasSeats && <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ── Independent ── */}
          <section className="mb-6">
            <SectionHeader title={lang === 'en' ? 'Independent' : 'स्वतन्त्र'} />
            <div className="bg-card rounded-2xl border border-border/40 p-4 shadow-card flex items-center gap-3">
              <div className="w-11 h-11 rounded-[14px] bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">{independentCandidates.name[lang]}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{lang === 'en' ? independentCandidates.name.np : independentCandidates.name.en}</p>
              </div>
              <div className="text-right flex-shrink-0 pl-2">
                <p className="text-xl font-bold text-foreground tabular-nums">{localizeNumber(independentCandidates.totalCandidates, lang)}</p>
                <p className="text-[10px] text-muted-foreground">{lang === 'en' ? 'candidates' : 'उम्मेदवार'}</p>
                {(partySeatMap.get('Independent') || 0) > 0 && (
                  <p className="text-[10px] font-semibold text-accent mt-0.5">
                    {localizeNumber(partySeatMap.get('Independent')!, lang)} {lang === 'en' ? 'won' : 'जित'}
                  </p>
                )}
              </div>
            </div>
          </section>

        </>
      )}

      {/* ── Source ── */}
      <section className="mb-6">
        <div className="text-center text-[11px] text-muted-foreground/60">
          <p>{lang === 'en' ? 'Source' : 'स्रोत'}: {lang === 'en' ? 'Nepal Election Commission' : 'नेपाल निर्वाचन आयोग'}</p>
          <a href="https://election.gov.np/" target="_blank" rel="noopener noreferrer" className="text-primary underline">https://election.gov.np/</a>
        </div>
      </section>

      <div className="h-4" />
      <ScrollToTopButton />

      {/* ── Party Winners Sheet (Portal to body) ── */}
      {createPortal(
        <AnimatePresence>
          {selectedPartyWinData && (
            <PartyWinnersSheet
              partyName={selectedPartyWinData.party[lang]}
              winners={selectedPartyWinData.winners}
              lang={lang}
              onClose={() => setSelectedPartyForWinners(null)}
            />
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
