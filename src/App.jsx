import React, { useState, useMemo, useEffect, useRef } from 'react';
import { supabase } from './lib/supabaseClient';
import { isNativeApp, startNativeBackgroundTracking, stopNativeBackgroundTracking } from './lib/nativeLocation';
import {
  UserCheck,
  UserX,
  FileText,
  Users,
  DollarSign,
  PlusCircle,
  Stethoscope,
  Activity,
  AlertCircle,
  Trash2,
  UserPlus,
  LogOut,
  LogIn,
  KeyRound,
  Lock,
  Clock,
  LayoutGrid,
  TrendingUp,
  CalendarDays,
  Eye,
  EyeOff,
  Sparkles,
  ClipboardList,
  Menu,
  X as CloseIcon,
  Download,
  MapPin,
  Navigation,
  Radio,
  History
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';

/* ---------------------------------------------------------
   DESIGN TOKENS — "lab report" clinical palette
   paper: report stock, ink: printed text, teal: brand,
   coral: vital / alert, sage: present, navy: lab coat,
   amber: leave / caution
--------------------------------------------------------- */
const C = {
  paper: '#FFFFFF',
  paperDeep: '#F1F3F0',
  ink: '#122B2A',
  inkSoft: '#4B5F5C',
  inkFaint: '#8A9895',
  line: '#E3E7E1',
  lineSoft: '#ECEEE9',
  white: '#FFFFFF',

  teal: '#146B70',
  tealDeep: '#0B4448',
  tealPale: '#DCEBEA',

  coral: '#D9542E',
  coralDeep: '#A63E20',
  coralPale: '#F8E0D4',

  sage: '#3E8F5C',
  sageDeep: '#295E3D',
  sagePale: '#DFEEE2',

  navy: '#2C4570',
  navyDeep: '#1B2C49',
  navyPale: '#E1E6F0',

  amber: '#B97C0A',
  amberDeep: '#7A5207',
  amberPale: '#F3E4C4',
};

/* Clean, modern light canvas — soft off-white with faint accent glows,
   so the report cards read as a crisp modern software shell. */
const CANVAS_BG = `
  radial-gradient(1000px 500px at -5% -10%, rgba(20,107,112,0.06) 0%, rgba(20,107,112,0) 60%),
  radial-gradient(800px 450px at 105% 0%, rgba(44,69,112,0.05) 0%, rgba(44,69,112,0) 55%),
  linear-gradient(180deg, #FBFBF8 0%, #F5F6F3 100%)
`;

const ROLES = {
  system_owner: { label: 'System Owner', fg: C.tealDeep, bg: C.tealPale, dot: C.tealDeep },
  admin: { label: 'Admin', fg: C.teal, bg: C.tealPale, dot: C.teal },
  reception: { label: 'Receptionist', fg: C.sageDeep, bg: C.sagePale, dot: C.sage },
  lab_tech: { label: 'Lab Technician', fg: C.navyDeep, bg: C.navyPale, dot: C.navy },
  marketing: { label: 'Marketing Employee', fg: C.coralDeep, bg: C.coralPale, dot: C.coral }
};

const ASSIGNABLE_ROLES = ['admin', 'reception', 'lab_tech', 'marketing'];

/* Font import + a few motif keyframes/utility classes that
   Tailwind's core set can't express (custom hex, texture, pulse). */
function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

      .font-display { font-family: 'Sora', sans-serif; letter-spacing: -0.01em; }
      .font-body { font-family: 'Inter', sans-serif; }
      .font-data { font-family: 'JetBrains Mono', monospace; }

      .paper-texture {
        background-image:
          linear-gradient(rgba(18,43,42,0.05) 1px, transparent 1px);
        background-size: 100% 28px;
      }

      .specimen-tag {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 10.5px;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        padding: 3px 8px 3px 6px;
        border-radius: 3px;
        border: 1px dashed currentColor;
      }
      .specimen-dot {
        width: 6px;
        height: 6px;
        border-radius: 999px;
        flex-shrink: 0;
      }

      @keyframes pulse-draw {
        0% { stroke-dashoffset: 240; }
        60% { stroke-dashoffset: 0; }
        100% { stroke-dashoffset: 0; }
      }
      .pulse-path {
        stroke-dasharray: 240;
        stroke-dashoffset: 240;
        animation: pulse-draw 2.4s ease-out infinite;
      }

      @keyframes rise-in {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .rise-in { animation: rise-in 0.36s ease-out both; }

      @media (prefers-reduced-motion: reduce) {
        .pulse-path { animation: none; stroke-dashoffset: 0; }
        .rise-in { animation: none; }
      }

      .ticket-card {
        position: relative;
        border: 1px dashed ${C.line};
      }
      .ticket-card::before, .ticket-card::after {
        content: '';
        position: absolute;
        width: 14px;
        height: 14px;
        background: ${C.paperDeep};
        border-radius: 999px;
        top: 50%;
        transform: translateY(-50%);
        border: 1px dashed ${C.line};
      }
      .ticket-card::before { left: -8px; }
      .ticket-card::after { right: -8px; }

      .perforated {
        background-image: repeating-linear-gradient(to bottom, ${C.line} 0, ${C.line} 5px, transparent 5px, transparent 11px);
        width: 1px;
      }

      input:focus-visible, select:focus-visible, button:focus-visible {
        outline: 2px solid ${C.teal};
        outline-offset: 2px;
      }
    `}</style>
  );
}

function PulseDivider({ color = C.teal, opacity = 0.5 }) {
  return (
    <svg viewBox="0 0 400 24" className="w-full h-5" preserveAspectRatio="none" aria-hidden="true">
      <polyline
        className="pulse-path"
        points="0,12 60,12 78,12 88,2 98,22 110,12 400,12"
        fill="none"
        stroke={color}
        strokeOpacity={opacity}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SpecimenTag({ role }) {
  const r = ROLES[role];
  return (
    <span className="specimen-tag" style={{ color: r.fg, backgroundColor: r.bg }}>
      <span className="specimen-dot" style={{ backgroundColor: r.dot }} />
      {r.label}
    </span>
  );
}

function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      <div className="p-3 rounded-full mb-3" style={{ backgroundColor: C.paperDeep, border: `1px dashed ${C.line}` }}>
        <Icon className="w-5 h-5" style={{ color: C.inkFaint }} />
      </div>
      <p className="text-xs font-bold font-display" style={{ color: C.inkSoft }}>{title}</p>
      {subtitle && <p className="text-[11px] mt-1 max-w-xs" style={{ color: C.inkFaint }}>{subtitle}</p>}
    </div>
  );
}

/* Stat card styled like a torn lab ticket, used on the Dashboard. */
function StatTicket({ icon: Icon, label, value, accent, accentPale, suffix }) {
  return (
    <div
      className="ticket-card rise-in rounded-sm p-4 flex flex-col gap-3 shadow-sm relative overflow-hidden"
      style={{ backgroundColor: C.paper }}
    >
      <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: accent }} />
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest font-data" style={{ color: C.inkFaint }}>{label}</span>
        <div className="p-1.5 rounded-sm" style={{ backgroundColor: accentPale }}>
          <Icon className="w-3.5 h-3.5" style={{ color: accent }} />
        </div>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-extrabold font-display" style={{ color: C.ink }}>{value}</span>
        {suffix && <span className="text-[10px] font-data" style={{ color: C.inkFaint }}>{suffix}</span>}
      </div>
    </div>
  );
}

/* Lazily loads Leaflet (JS + CSS) from a CDN the first time a map is
   needed, so the rest of the app has no hard dependency on it. */
function useLeaflet() {
  const [ready, setReady] = useState(
    typeof window !== 'undefined' && !!window.L
  );

  useEffect(() => {
    if (ready || typeof window === 'undefined') return;

    if (!document.getElementById('leaflet-css-cdn')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css-cdn';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const existing = document.querySelector('script[data-leaflet-cdn]');
    if (existing) {
      existing.addEventListener('load', () => setReady(true));
      if (window.L) setReady(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.setAttribute('data-leaflet-cdn', 'true');
    script.onload = () => setReady(true);
    document.body.appendChild(script);
  }, [ready]);

  return ready;
}

/* Renders a route as pins + a connecting line on an OpenStreetMap tile
   layer via Leaflet. Pure vanilla-Leaflet (no react-leaflet) so it has
   no build-time dependency and just needs a container to mount into. */
function RoutePathMap({ points, C }) {
  const leafletReady = useLeaflet();
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    if (!leafletReady || !containerRef.current || typeof window === 'undefined' || !window.L) return;
    const L = window.L;

    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current, { scrollWheelZoom: true });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapRef.current);
    }
    const map = mapRef.current;

    if (layerRef.current) {
      layerRef.current.remove();
      layerRef.current = null;
    }

    if (!points || points.length === 0) {
      map.setView([20.5937, 78.9629], 5);
      return;
    }

    const group = L.layerGroup();
    const latlngs = points.map(p => [p.lat, p.lng]);

    L.polyline(latlngs, { color: C.teal, weight: 3, opacity: 0.85 }).addTo(group);

    points.forEach((p) => {
      const dotColor = p.type === 'check-in' ? C.sage : p.type === 'check-out' ? C.coral : C.navy;
      L.circleMarker([p.lat, p.lng], {
        radius: 6,
        color: dotColor,
        weight: 2,
        fillColor: dotColor,
        fillOpacity: 0.9
      })
        .bindPopup(
          `<b>${p.type}</b><br/>${new Date(p.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}<br/>±${p.accuracy}m accuracy`
        )
        .addTo(group);
    });

    group.addTo(map);
    layerRef.current = group;

    setTimeout(() => map.invalidateSize(), 0);
    if (latlngs.length === 1) {
      map.setView(latlngs[0], 16);
    } else {
      map.fitBounds(L.latLngBounds(latlngs), { padding: [28, 28] });
    }
  }, [leafletReady, points, C]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative">
      <div
        ref={containerRef}
        style={{ width: '100%', height: 320, borderRadius: 4, border: `1px solid ${C.line}`, backgroundColor: C.paperDeep }}
      />
      {!leafletReady && (
        <div
          className="absolute inset-0 flex items-center justify-center rounded-sm text-[11px] font-data"
          style={{ backgroundColor: C.paperDeep, color: C.inkFaint, border: `1px solid ${C.line}` }}
        >
          Loading map…
        </div>
      )}
    </div>
  );
}


function RouteHistoryPage({
  C,
  staffList,
  routeViewStaffId,
  setRouteViewStaffId,
  routeViewDate,
  setRouteViewDate,
  routeViewPoints,
  routeViewLoading,
  routeViewError,
  onLoadRoute,
  haversineKm
}) {
  const marketingStaff = staffList.filter(s => s.role === 'marketing');
  const selectedStaff = staffList.find(s => s.id === Number(routeViewStaffId));

  const totalDistanceKm = useMemo(() => {
    if (!routeViewPoints || routeViewPoints.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < routeViewPoints.length; i++) {
      total += haversineKm(routeViewPoints[i - 1], routeViewPoints[i]);
    }
    return total;
  }, [routeViewPoints, haversineKm]);

  const handleView = () => {
    if (!routeViewStaffId) return;
    onLoadRoute(Number(routeViewStaffId), routeViewDate);
  };

  return (
    <div className="flex flex-col gap-6 rise-in">
      <div className="rounded-sm shadow-sm p-5" style={{ backgroundColor: C.paper, border: `1px solid ${C.navy}` }}>
        <h2 className="text-base font-bold flex items-center gap-2 font-display" style={{ color: C.navyDeep }}>
          <Navigation className="w-5 h-5" style={{ color: C.navy }} /> Marketing Field Route History
        </h2>
        <p className="text-xs mb-4" style={{ color: C.inkFaint }}>
          View GPS pings logged by marketing executives while checked in for the day.
        </p>

        {marketingStaff.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No marketing staff on record"
            subtitle="Add a Marketing Employee from Staff & User Creation to start tracking routes."
          />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wide mb-1 block font-data" style={{ color: C.navyDeep }}>
                  Marketing Employee
                </label>
                <select
                  value={routeViewStaffId || ''}
                  onChange={(e) => setRouteViewStaffId(e.target.value)}
                  style={{ border: `1px solid ${C.line}`, backgroundColor: C.white, color: C.ink }}
                  className="w-full p-2 rounded-sm text-xs outline-none"
                >
                  <option value="">Select employee…</option>
                  {marketingStaff.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wide mb-1 block font-data" style={{ color: C.navyDeep }}>
                  Date
                </label>
                <input
                  type="date"
                  value={routeViewDate}
                  onChange={(e) => setRouteViewDate(e.target.value)}
                  style={{ border: `1px solid ${C.line}`, backgroundColor: C.white, color: C.ink }}
                  className="w-full p-2 rounded-sm text-xs outline-none font-data"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleView}
                  disabled={!routeViewStaffId}
                  style={{ backgroundColor: C.navyDeep }}
                  className="w-full disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-2 rounded-sm text-xs transition-colors shadow-sm flex items-center justify-center gap-1.5 hover:opacity-90 font-display"
                >
                  <History className="w-4 h-4" /> Load Route
                </button>
              </div>
            </div>

            {routeViewLoading && (
              <p className="text-xs font-data" style={{ color: C.inkFaint }}>Loading route pings…</p>
            )}

            {!routeViewLoading && routeViewError && (
              <div
                className="p-3 rounded-sm text-xs flex items-start gap-2 mb-4"
                style={{ backgroundColor: C.amberPale, color: C.amberDeep, border: `1px solid ${C.amber}` }}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{routeViewError}</span>
              </div>
            )}

            {!routeViewLoading && routeViewPoints && routeViewPoints.length > 0 && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  <div className="p-3 rounded-sm" style={{ backgroundColor: C.navyPale }}>
                    <p className="text-[10px] font-data uppercase tracking-wide" style={{ color: C.navyDeep }}>Employee</p>
                    <p className="text-xs font-bold font-display truncate" style={{ color: C.ink }}>{selectedStaff?.name}</p>
                  </div>
                  <div className="p-3 rounded-sm" style={{ backgroundColor: C.sagePale }}>
                    <p className="text-[10px] font-data uppercase tracking-wide" style={{ color: C.sageDeep }}>Pings Logged</p>
                    <p className="text-xs font-bold font-display" style={{ color: C.ink }}>{routeViewPoints.length}</p>
                  </div>
                  <div className="p-3 rounded-sm" style={{ backgroundColor: C.tealPale }}>
                    <p className="text-[10px] font-data uppercase tracking-wide" style={{ color: C.tealDeep }}>Approx. Distance</p>
                    <p className="text-xs font-bold font-display" style={{ color: C.ink }}>{totalDistanceKm.toFixed(2)} km</p>
                  </div>
                  <div className="p-3 rounded-sm" style={{ backgroundColor: C.paperDeep }}>
                    <p className="text-[10px] font-data uppercase tracking-wide" style={{ color: C.inkSoft }}>Date</p>
                    <p className="text-xs font-bold font-display" style={{ color: C.ink }}>{routeViewDate}</p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-2 font-data flex items-center gap-1.5" style={{ color: C.navyDeep }}>
                    <MapPin className="w-3 h-3" /> Route on Map
                  </p>
                  <RoutePathMap points={routeViewPoints} C={C} />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr
                        style={{ backgroundColor: C.navyPale, color: C.navyDeep, borderBottom: `1px solid ${C.line}` }}
                        className="font-data uppercase tracking-wide text-[10px]"
                      >
                        <th className="p-3">#</th>
                        <th className="p-3">Time</th>
                        <th className="p-3">Type</th>
                        <th className="p-3">Latitude</th>
                        <th className="p-3">Longitude</th>
                        <th className="p-3">Accuracy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {routeViewPoints.map((p, idx) => (
                        <tr key={idx} style={{ borderBottom: `1px solid ${C.lineSoft}` }}>
                          <td className="p-3 font-data" style={{ color: C.inkFaint }}>{idx + 1}</td>
                          <td className="p-3 font-data" style={{ color: C.inkSoft }}>
                            {new Date(p.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="p-3">
                            <span
                              className="px-2 py-0.5 rounded-sm font-bold"
                              style={{
                                backgroundColor: p.type === 'check-in' ? C.sagePale : p.type === 'check-out' ? C.coralPale : C.tealPale,
                                color: p.type === 'check-in' ? C.sageDeep : p.type === 'check-out' ? C.coralDeep : C.tealDeep
                              }}
                            >
                              {p.type}
                            </span>
                          </td>
                          <td className="p-3 font-data" style={{ color: C.ink }}>{p.lat}</td>
                          <td className="p-3 font-data" style={{ color: C.ink }}>{p.lng}</td>
                          <td className="p-3 font-data" style={{ color: C.inkFaint }}>±{p.accuracy}m</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {!routeViewLoading && !routeViewError && (!routeViewPoints || routeViewPoints.length === 0) && (
              <EmptyState
                icon={Navigation}
                title="No route loaded"
                subtitle="Select an employee and date above, then press Load Route."
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function BalajiHRMSApp() {
  const mapStaffFromDb = (row) => ({
    id: row.id,
    name: row.name,
    username: row.username,
    password: row.password,
    role: row.role,
    salary: row.salary,
    unapprovedLeaves: row.unapproved_leaves,
    presentToday: row.present_today,
    checkInTime: row.check_in_time,
    checkOutTime: row.check_out_time,
  });

  const mapReportFromDb = (row) => ({
    id: row.id,
    name: row.patient_name,
    phone: row.phone,
    test: row.test_type,
    doctor: row.doctor,
    uploadedBy: row.uploaded_by,
    date: row.report_date,
  });

  const [staffList, setStaffList] = useState([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [staffLoadError, setStaffLoadError] = useState('');

  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [currentUserId, setCurrentUserId] = useState(null);
  const [activePage, setActivePage] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [pdfExportNotice, setPdfExportNotice] = useState(false);

  // --- GPS / field route tracking (marketing role) ---
  const isEmbeddedPreview = useMemo(() => {
    try {
      return typeof window !== 'undefined' && window.self !== window.top;
    } catch (e) {
      return true;
    }
  }, []);
  const [geoStatus, setGeoStatus] = useState('idle'); // idle | requesting | active | denied | unsupported | error
  const [geoError, setGeoError] = useState('');
  const [lastKnownPoint, setLastKnownPoint] = useState(null);
  const [ownRoutePoints, setOwnRoutePoints] = useState([]);
  const [ownDistanceKm, setOwnDistanceKm] = useState(0);
  const trackingIntervalRef = useRef(null);

  const [routeViewStaffId, setRouteViewStaffId] = useState(null);
  const [routeViewDate, setRouteViewDate] = useState(new Date().toISOString().split('T')[0]);
  const [routeViewPoints, setRouteViewPoints] = useState([]);
  const [routeViewLoading, setRouteViewLoading] = useState(false);
  const [routeViewError, setRouteViewError] = useState('');

  const currentUser = staffList.find(s => s.id === currentUserId) || null;
  const currentRole = currentUser?.role;

  const isCheckedIn = !!(currentUser && currentUser.checkInTime && !currentUser.checkOutTime);
  const checkInTime = currentUser?.checkInTime || null;

  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(true);

  // Load staff + reports from Supabase once on startup.
  useEffect(() => {
    (async () => {
      const { data: staffRows, error: staffErr } = await supabase
        .from('staff')
        .select('*')
        .order('id', { ascending: true });
      if (staffErr) {
        setStaffLoadError('Could not load staff from Supabase. Check your VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY and that the "staff" table exists.');
      } else {
        setStaffList((staffRows || []).map(mapStaffFromDb));
      }
      setStaffLoading(false);

      const { data: reportRows } = await supabase
        .from('reports')
        .select('*')
        .order('report_date', { ascending: false })
        .order('id', { ascending: false });
      setReports((reportRows || []).map(mapReportFromDb));
      setReportsLoading(false);
    })();
  }, []);


  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [testType, setTestType] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [reportFormError, setReportFormError] = useState('');

  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffUsername, setNewStaffUsername] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('reception');
  const [newStaffSalary, setNewStaffSalary] = useState('');
  const [staffError, setStaffError] = useState('');

  const isOwner = currentRole === 'system_owner';
  const isAdmin = currentRole === 'admin';
  const canManagePayroll = isOwner || isAdmin;
  const canManageUsers = isOwner;

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    setLoginError('');
    const matchedUser = staffList.find(
      (u) => u.username.toLowerCase() === usernameInput.trim().toLowerCase() && u.password === passwordInput
    );
    if (matchedUser) {
      setCurrentUserId(matchedUser.id);
      setActivePage('dashboard');
      setUsernameInput('');
      setPasswordInput('');
    } else {
      setLoginError('Invalid Username or Password! Contact System Owner.');
    }
  };

  const handleLogout = () => {
    setCurrentUserId(null);
    setMenuOpen(false);
  };

  // Shared by both the web (foreground-only) geolocation path and the
  // native background-tracking path: writes one GPS point to Supabase and
  // updates the live UI state.
  const savePointToSupabase = async (staffId, point) => {
    setLastKnownPoint(point);
    setOwnRoutePoints(prev => [...prev, point]);
    const dateStr = new Date().toISOString().split('T')[0];
    try {
      const { error } = await supabase.from('route_pings').insert({
        staff_id: staffId,
        log_date: dateStr,
        lat: point.lat,
        lng: point.lng,
        accuracy: point.accuracy,
        ping_type: point.type,
        ping_time: point.time,
      });
      if (error) throw error;
      refreshOwnDistanceToday(staffId);
    } catch (storeErr) {
      // insert best-effort; live tracking still works for this session
    }
  };

  const captureRoutePoint = (staffId, type) => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('unsupported');
      setGeoError('Location services are not available on this device/browser.');
      return;
    }
    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      setGeoStatus('unsupported');
      setGeoError('Location access needs a secure (HTTPS) connection. Open this app over HTTPS to enable GPS tracking.');
      return;
    }
    const isInsideEmbeddedPreview = (() => {
      try {
        return typeof window !== 'undefined' && window.self !== window.top;
      } catch (e) {
        return true; // cross-origin frame access throws -> definitely embedded
      }
    })();
    setGeoStatus('requesting');
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          accuracy: Math.round(pos.coords.accuracy || 0),
          time: new Date().toISOString(),
          type,
        };
        setGeoStatus('active');
        setGeoError('');
        savePointToSupabase(staffId, point);
      },
      (err) => {
        if (err.code === 1) {
          setGeoStatus('denied');
          if (isInsideEmbeddedPreview) {
            setGeoError(
              'Location is blocked inside this embedded preview window and cannot be enabled here — this is a restriction of the preview, not your browser. Deploy this app to your own website (HTTPS) and open it directly in a browser tab to enable GPS tracking.'
            );
          } else {
            setGeoError(
              'Location permission is blocked for this site. Tap the lock/site-info icon next to the address bar → Site settings → Location → Allow, then press "Retry Location Access" below.'
            );
          }
        } else if (err.code === 2) {
          setGeoStatus('error');
          setGeoError('Your device could not determine its location right now. Make sure Location/GPS is turned on, then retry.');
        } else {
          setGeoStatus('error');
          setGeoError('Location request timed out. Please retry.');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  // Starts continuous tracking that keeps running when the app is
  // backgrounded / the screen is locked (native Android/iOS app only).
  const startNativeTracking = (staffId) => {
    setGeoStatus('requesting');
    setGeoError('');
    startNativeBackgroundTracking(
      (loc) => {
        setGeoStatus('active');
        setGeoError('');
        const point = {
          lat: Number(loc.latitude.toFixed(6)),
          lng: Number(loc.longitude.toFixed(6)),
          accuracy: Math.round(loc.accuracy || 0),
          time: loc.time,
          type: 'ping',
        };
        savePointToSupabase(staffId, point);
      },
      (message) => {
        setGeoStatus('denied');
        setGeoError(message);
      }
    );
  };

  const handleRetryLocation = () => {
    if (!currentUserId) return;
    captureRoutePoint(currentUserId, isCheckedIn ? 'ping' : 'check-in');
  };

  const handleSelfAttendance = () => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const goingToCheckIn = !isCheckedIn;
    setStaffList(staffList.map(emp => {
      if (emp.id !== currentUserId) return emp;
      if (!isCheckedIn) return { ...emp, presentToday: true, checkInTime: now, checkOutTime: null };
      return { ...emp, checkOutTime: now };
    }));

    const attendanceUpdate = goingToCheckIn
      ? { present_today: true, check_in_time: now, check_out_time: null }
      : { check_out_time: now };
    supabase.from('staff').update(attendanceUpdate).eq('id', currentUserId).then(({ error }) => {
      if (error) console.error('Could not save attendance to the database.', error);
    });

    if (currentRole === 'marketing' && currentUserId) {
      if (goingToCheckIn) {
        captureRoutePoint(currentUserId, 'check-in');
        if (isNativeApp()) {
          startNativeTracking(currentUserId);
        }
      } else {
        captureRoutePoint(currentUserId, 'check-out');
        if (isNativeApp()) {
          stopNativeBackgroundTracking();
        }
        if (trackingIntervalRef.current) {
          clearInterval(trackingIntervalRef.current);
          trackingIntervalRef.current = null;
        }
        setGeoStatus('idle');
      }
    }
  };

  // Keep logging a route point every few minutes while a marketing
  // employee is checked in — this foreground-only fallback is used on the
  // web build (desktop/browser). Inside the native app, startNativeTracking
  // above keeps a continuous watcher running instead, including when the
  // app is backgrounded or the screen is locked.
  useEffect(() => {
    if (isNativeApp()) return undefined;
    if (currentRole === 'marketing' && isCheckedIn && currentUserId) {
      if (!trackingIntervalRef.current) {
        trackingIntervalRef.current = setInterval(() => {
          captureRoutePoint(currentUserId, 'ping');
        }, 3 * 60 * 1000); // every 3 minutes
      }
    } else if (trackingIntervalRef.current) {
      clearInterval(trackingIntervalRef.current);
      trackingIntervalRef.current = null;
    }
    return () => {
      if (trackingIntervalRef.current) {
        clearInterval(trackingIntervalRef.current);
        trackingIntervalRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRole, isCheckedIn, currentUserId]);

  // If a marketing employee re-opens the native app while already checked
  // in (e.g. after force-closing it), resume the background watcher.
  useEffect(() => {
    if (isNativeApp() && currentRole === 'marketing' && isCheckedIn && currentUserId) {
      startNativeTracking(currentUserId);
    }
    return () => {
      if (isNativeApp()) stopNativeBackgroundTracking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);


  // Whenever a marketing employee's session starts (or they change),
  // load how far they've already travelled today from saved pings.
  useEffect(() => {
    if (currentRole === 'marketing' && currentUserId) {
      refreshOwnDistanceToday(currentUserId);
    } else {
      setOwnDistanceKm(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRole, currentUserId]);

  const haversineKm = (a, b) => {
    const R = 6371;
    const dLat = (b.lat - a.lat) * (Math.PI / 180);
    const dLng = (b.lng - a.lng) * (Math.PI / 180);
    const lat1 = a.lat * (Math.PI / 180);
    const lat2 = b.lat * (Math.PI / 180);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  };

  // Recomputes "how far has this employee travelled today" from all pings
  // saved so far, so both the employee and the owner can see the same number.
  const refreshOwnDistanceToday = async (staffId) => {
    if (!staffId) return;
    try {
      const dateStr = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from('route_pings')
        .select('lat, lng, ping_time')
        .eq('staff_id', staffId)
        .eq('log_date', dateStr)
        .order('ping_time', { ascending: true });
      if (error) throw error;
      const points = data || [];
      let total = 0;
      for (let i = 1; i < points.length; i++) {
        total += haversineKm(points[i - 1], points[i]);
      }
      setOwnDistanceKm(total);
    } catch (e) {
      setOwnDistanceKm(0);
    }
  };

  const handleLoadRouteHistory = async (staffId, dateStr) => {
    setRouteViewLoading(true);
    setRouteViewError('');
    setRouteViewPoints([]);
    try {
      const { data, error } = await supabase
        .from('route_pings')
        .select('lat, lng, accuracy, ping_type, ping_time')
        .eq('staff_id', staffId)
        .eq('log_date', dateStr)
        .order('ping_time', { ascending: true });
      if (error) throw error;
      const points = (data || []).map(row => ({
        lat: row.lat,
        lng: row.lng,
        accuracy: row.accuracy,
        type: row.ping_type,
        time: row.ping_time,
      }));
      setRouteViewPoints(points);
      if (points.length === 0) setRouteViewError('No location pings recorded for this date yet.');
    } catch (err) {
      setRouteViewPoints([]);
      setRouteViewError('No location pings recorded for this date yet.');
    } finally {
      setRouteViewLoading(false);
    }
  };

  const handleAddPatient = async (e) => {
    if (e) e.preventDefault();
    setReportFormError('');
    if (!patientName.trim() || !testType.trim()) {
      setReportFormError('Patient name and test type are required.');
      return;
    }
    const payload = {
      patient_name: patientName.trim(),
      phone: patientPhone.trim() || 'N/A',
      test_type: testType.trim(),
      doctor: doctorName.trim() || 'Self',
      uploaded_by: `${currentUser.name} (${ROLES[currentRole]?.label})`,
      report_date: new Date().toISOString().split('T')[0],
    };
    const { data, error } = await supabase.from('reports').insert(payload).select().single();
    if (error) {
      setReportFormError('Could not save report to the database. Please try again.');
      return;
    }
    setReports([mapReportFromDb(data), ...reports]);
    setPatientName('');
    setPatientPhone('');
    setTestType('');
    setDoctorName('');
  };

  const adjustLeaves = (id, delta) => {
    const emp = staffList.find(e => e.id === id);
    if (!emp) return;
    const updatedLeaves = Math.max(0, emp.unapprovedLeaves + delta);
    setStaffList(staffList.map(e => (e.id === id ? { ...e, unapprovedLeaves: updatedLeaves } : e)));
    supabase.from('staff').update({ unapproved_leaves: updatedLeaves }).eq('id', id).then(({ error }) => {
      if (error) setStaffError('Could not save the leave change to the database.');
    });
  };

  const handleAddStaff = async (e) => {
    if (e) e.preventDefault();
    setStaffError('');
    if (!newStaffName.trim() || !newStaffUsername.trim() || !newStaffPassword.trim()) {
      setStaffError('Please fill in all required fields.');
      return;
    }
    if (staffList.some(u => u.username.toLowerCase() === newStaffUsername.trim().toLowerCase())) {
      setStaffError('Username already exists! Please enter a unique username.');
      return;
    }
    const payload = {
      name: newStaffName.trim(),
      username: newStaffUsername.trim(),
      password: newStaffPassword,
      role: newStaffRole,
      salary: newStaffSalary ? Number(newStaffSalary) : 0,
      unapproved_leaves: 0,
      present_today: false,
      check_in_time: null,
      check_out_time: null,
    };
    const { data, error } = await supabase.from('staff').insert(payload).select().single();
    if (error) {
      setStaffError('Could not save the new staff member to the database.');
      return;
    }
    setStaffList([...staffList, mapStaffFromDb(data)]);
    setNewStaffName('');
    setNewStaffUsername('');
    setNewStaffPassword('');
    setNewStaffRole('reception');
    setNewStaffSalary('');
  };

  const handleRoleChange = (id, newRole) => {
    setStaffList(staffList.map(emp => emp.id === id ? { ...emp, role: newRole } : emp));
    supabase.from('staff').update({ role: newRole }).eq('id', id).then(({ error }) => {
      if (error) setStaffError('Could not save the role change to the database.');
    });
  };

  const handleRemoveStaff = (id) => {
    if (id === currentUserId) return;
    setStaffList(staffList.filter(emp => emp.id !== id));
    supabase.from('staff').delete().eq('id', id).then(({ error }) => {
      if (error) setStaffError('Could not remove this staff member from the database.');
    });
  };

  const calculatePayout = (baseSalary, unapprovedLeaves) => {
    if (baseSalary === null || baseSalary === undefined) return 'N/A';
    const perDay = baseSalary / 30;
    const totalDeduction = perDay * unapprovedLeaves;
    const netPayout = Math.max(0, baseSalary - totalDeduction);
    return netPayout.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  };

  /* --- Derived dashboard data --- */
  const presentCount = staffList.filter(e => e.presentToday).length;
  const totalStaffCount = staffList.length;
  const todayStr = new Date().toISOString().split('T')[0];
  const reportsToday = reports.filter(r => r.date === todayStr).length;
  const totalLeaves = staffList.reduce((sum, e) => sum + (e.unapprovedLeaves || 0), 0);

  const testBreakdown = useMemo(() => {
    const counts = reports.reduce((acc, r) => {
      acc[r.test] = (acc[r.test] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts)
      .map(([test, count]) => ({ test: test.length > 14 ? test.slice(0, 13) + '…' : test, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [reports]);

  // Collapses "Dr. Mehta" / "dr mehta" / "Doctor Mehta" / "DR MEHTA" etc.
  // down to the same key, so typing variations don't fragment the count.
  const normalizeDoctorKey = (rawName) => {
    let n = (rawName || '').trim().toLowerCase();
    n = n.replace(/\./g, '');
    n = n.replace(/\s+/g, ' ');
    n = n.replace(/^(dr|doctor)\s+/i, '');
    return n.trim();
  };

  // Builds a clean, consistent display label for a doctor once names are grouped.
  const prettifyDoctorName = (rawName) => {
    const stripped = (rawName || '').trim().replace(/\s+/g, ' ').replace(/^(dr\.?|doctor)\s+/i, '');
    if (!stripped) return 'Unknown';
    const titled = stripped
      .split(' ')
      .map(w => (w.length ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w))
      .join(' ');
    return `Dr. ${titled}`;
  };

  const referralSummary = useMemo(() => {
    const groups = {};
    reports.forEach((r) => {
      const raw = (r.doctor || 'Self').trim() || 'Self';
      const isSelf = raw.toLowerCase() === 'self';
      const key = isSelf ? '__self__' : normalizeDoctorKey(raw);
      if (!groups[key]) {
        groups[key] = {
          display: isSelf ? 'Self' : prettifyDoctorName(raw),
          count: 0,
          variants: new Set()
        };
      }
      groups[key].count += 1;
      if (!isSelf) groups[key].variants.add(raw);
    });
    return Object.values(groups)
      .map(g => ({ ...g, variants: Array.from(g.variants) }))
      .sort((a, b) => b.count - a.count);
  }, [reports]);

  // Distinct, cleanly-formatted doctor names already on record, offered as
  // suggestions when a new report is being entered — picking from this list
  // avoids creating yet another spelling variant of the same doctor.
  const knownDoctorNames = useMemo(() => {
    const set = new Set();
    reports.forEach((r) => {
      const raw = (r.doctor || '').trim();
      if (raw && raw.toLowerCase() !== 'self') set.add(prettifyDoctorName(raw));
    });
    return Array.from(set).sort();
  }, [reports]);

  const chartColors = [C.teal, C.navy, C.sage, C.amber, C.coral, C.tealDeep];

  const inputStyle = {
    fontFamily: "'Inter', sans-serif",
    backgroundColor: C.white,
    border: `1px solid ${C.line}`,
    color: C.ink,
  };

  /* ---------------------------- LOGIN ---------------------------- */
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 font-body relative overflow-hidden" style={{ backgroundImage: CANVAS_BG }}>
        <GlobalStyle />
        <div className="absolute inset-0 paper-texture" />

        <div className="relative w-full max-w-sm">
          <div className="rounded-sm shadow-xl p-8 relative rise-in" style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}>
            <div className="absolute top-0 left-0 right-0 h-1.5" style={{ backgroundColor: C.teal }} />

            <div className="flex flex-col items-center mb-5 pt-1">
              <div className="p-3 rounded-sm shadow-md mb-3" style={{ backgroundColor: C.teal }}>
                <Stethoscope className="w-6 h-6" style={{ color: C.white }} />
              </div>
              <h1 className="text-lg font-bold tracking-tight font-display" style={{ color: C.ink }}>Balaji Diagnostic Centre</h1>
              <p className="text-[11px] font-data uppercase tracking-widest mt-1" style={{ color: C.inkFaint }}>Staff Access Terminal</p>
            </div>

            <PulseDivider />

            {staffLoading && (
              <div className="my-4 p-2.5 rounded-sm text-xs font-semibold flex items-center gap-2" style={{ backgroundColor: C.tealPale, color: C.tealDeep, border: `1px solid ${C.teal}` }}>
                <Activity className="w-4 h-4 shrink-0" />
                <span>Connecting to database…</span>
              </div>
            )}

            {!staffLoading && staffLoadError && (
              <div className="my-4 p-2.5 rounded-sm text-xs font-semibold flex items-center gap-2" style={{ backgroundColor: C.coralPale, color: C.coralDeep, border: `1px solid ${C.coral}` }}>
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{staffLoadError}</span>
              </div>
            )}

            {loginError && (
              <div className="my-4 p-2.5 rounded-sm text-xs font-semibold flex items-center gap-2" style={{ backgroundColor: C.coralPale, color: C.coralDeep, border: `1px solid ${C.coral}` }}>
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div className="flex flex-col gap-3 mt-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest mb-1 block font-data" style={{ color: C.inkSoft }}>Username</label>
                <input
                  type="text"
                  placeholder="Enter username"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleLogin(e); }}
                  style={inputStyle}
                  className="w-full text-xs py-2.5 px-3 rounded-sm shadow-sm outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest mb-1 block font-data" style={{ color: C.inkSoft }}>Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleLogin(e); }}
                    style={inputStyle}
                    className="w-full text-xs py-2.5 px-3 pr-9 rounded-sm shadow-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(s => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-sm hover:opacity-70"
                    style={{ color: C.inkFaint }}
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogin}
                style={{ backgroundColor: C.teal }}
                className="w-full text-white font-bold py-2.5 rounded-sm text-xs transition-colors shadow-sm flex items-center justify-center gap-2 mt-2 hover:opacity-90 font-display"
              >
                <LogIn className="w-4 h-4" /> Secure Login
              </button>
            </div>

            <div className="mt-6 pt-4 relative" style={{ borderTop: `1px dashed ${C.line}` }}>
              <p className="text-[10px] font-bold uppercase tracking-widest mb-2 font-data" style={{ color: C.inkFaint }}>Demo Credentials</p>
              <div className="flex gap-2 flex-wrap">
                <span className="specimen-tag" style={{ color: C.tealDeep, backgroundColor: C.tealPale }}>owner / 123</span>
                <span className="specimen-tag" style={{ color: C.sageDeep, backgroundColor: C.sagePale }}>priya / 123</span>
              </div>
            </div>
          </div>
          <p className="text-center text-[10px] mt-4 font-data tracking-widest" style={{ color: C.inkFaint }}>PATHOLOGY · RADIOLOGY · DIAGNOSTICS</p>
        </div>
      </div>
    );
  }

  /* ---------------------------- APP SHELL ---------------------------- */
  const navTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid, show: true },
    { id: 'attendance', label: 'Attendance', icon: UserCheck, show: true },
    { id: 'reports', label: 'Patient Reports', icon: FileText, show: true },
    { id: 'staff', label: 'Staff & User Creation', icon: Users, show: canManageUsers },
    { id: 'payroll', label: 'Payroll', icon: DollarSign, show: canManagePayroll },
    { id: 'routes', label: 'Route History', icon: Navigation, show: isOwner },
  ].filter(t => t.show);

  const payrollMonthLabel = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const payrollStaff = staffList.filter(emp => emp.role !== 'system_owner');
  const payrollTotal = payrollStaff.reduce((sum, emp) => {
    const net = emp.salary ? Math.max(0, emp.salary - (emp.salary / 30) * emp.unapprovedLeaves) : 0;
    return sum + net;
  }, 0);

  const handleExportPayrollPDF = () => {
    const rowsHtml = payrollStaff.map((emp, idx) => {
      const presentDays = Math.max(0, 30 - emp.unapprovedLeaves);
      return `
        <tr>
          <td>${idx + 1}</td>
          <td style="font-weight:700;">${emp.name}</td>
          <td>${ROLES[emp.role]?.label || ''}</td>
          <td style="text-align:right;">${(emp.salary || 0).toLocaleString('en-IN')}</td>
          <td style="text-align:center;">${presentDays} / 30</td>
          <td style="text-align:center;">${emp.unapprovedLeaves}</td>
          <td style="text-align:right;font-weight:700;">${calculatePayout(emp.salary, emp.unapprovedLeaves)}</td>
        </tr>`;
    }).join('');

    const generatedOn = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Payroll Report - ${payrollMonthLabel}</title>
<style>
  @page { size: A4; margin: 14mm 12mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111; margin: 0; padding: 0; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 10px; margin-bottom: 16px; }
  .company { font-size: 20px; font-weight: 800; }
  .subtitle { font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: #555; margin-top: 2px; }
  .meta { text-align: right; font-size: 11px; color: #555; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  th, td { border: 1px solid #ccc; padding: 7px 8px; }
  th { background: #f0f0f0; text-align: left; }
  tfoot td { background: #f0f0f0; font-weight: 800; }
  .signatures { margin-top: 48px; display: flex; justify-content: space-between; font-size: 11px; }
  .sign-line { border-top: 1px solid #333; width: 170px; padding-top: 4px; }
  .footnote { margin-top: 26px; font-size: 9px; color: #888; text-align: center; }
  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="company">Balaji Diagnostic Centre</div>
      <div class="subtitle">Monthly Payroll Report</div>
    </div>
    <div class="meta">
      <div><b>Period:</b> ${payrollMonthLabel}</div>
      <div><b>Generated:</b> ${generatedOn}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Employee Name</th>
        <th>Role</th>
        <th style="text-align:right;">Base Salary (₹)</th>
        <th style="text-align:center;">Present Days</th>
        <th style="text-align:center;">Unapproved Leaves</th>
        <th style="text-align:right;">Net Payout (₹)</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
    <tfoot>
      <tr>
        <td colspan="6" style="text-align:right;">Total Payout for ${payrollMonthLabel}</td>
        <td style="text-align:right;">₹${payrollTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
      </tr>
    </tfoot>
  </table>

  <div class="signatures">
    <div class="sign-line">Prepared By</div>
    <div class="sign-line">Authorized Signatory</div>
  </div>

  <p class="footnote">Payout calculated on a 30-day basis: Net Payout = Base Salary &minus; (Base Salary &divide; 30 &times; Unapproved Leaves). System-generated report.</p>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Payroll_Report_${payrollMonthLabel.replace(' ', '_')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setPdfExportNotice(true);
  };

  return (
    <div className="min-h-screen font-body p-4 md:p-6" style={{ backgroundImage: CANVAS_BG, color: C.ink }}>
      <GlobalStyle />

      {/* HEADER */}
      <header className="rounded-sm shadow-sm p-4 mb-4 relative overflow-hidden" style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}>
        <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: C.teal }} />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-sm shadow-md" style={{ backgroundColor: C.teal }}>
              <Stethoscope className="w-5 h-5" style={{ color: C.white }} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight font-display" style={{ color: C.ink }}>Balaji Diagnostic Centre</h1>
              <p className="text-[10px] font-data uppercase tracking-widest" style={{ color: C.inkFaint }}>Operations &amp; Staff Register</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 rounded-sm" style={{ backgroundColor: C.paperDeep, border: `1px solid ${C.line}` }}>
              <Activity className="w-3.5 h-3.5" style={{ color: C.teal }} />
              <span className="text-[10px] font-data uppercase tracking-widest" style={{ color: C.inkFaint }}>Signed in:</span>
              <span className="text-xs font-bold font-display" style={{ color: C.ink }}>{currentUser.name}</span>
              <SpecimenTag role={currentRole} />
            </div>
          </div>
        </div>
      </header>

      {/* NAV — hamburger trigger */}
      <div className="rounded-sm shadow-sm mb-6 flex items-center justify-between p-2" style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}>
        <button
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-label="Open menu"
          style={{ color: C.inkSoft, backgroundColor: C.paperDeep }}
          className="flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-bold transition-colors font-display hover:opacity-90"
        >
          <Menu className="w-4 h-4" />
          Menu
        </button>

        <div className="flex items-center gap-2 pr-1">
          {(() => {
            const activeTab = navTabs.find(t => t.id === activePage);
            if (!activeTab) return null;
            const ActiveIcon = activeTab.icon;
            return (
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest font-data" style={{ color: C.teal }}>
                <ActiveIcon className="w-3.5 h-3.5" /> {activeTab.label}
              </span>
            );
          })()}
        </div>
      </div>

      {/* Full-screen backdrop */}
      <div
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
        className="fixed inset-0 z-30 transition-opacity duration-300"
        style={{
          backgroundColor: 'rgba(6, 18, 22, 0.6)',
          backdropFilter: 'blur(2px)',
          opacity: menuOpen ? 1 : 0,
          pointerEvents: menuOpen ? 'auto' : 'none',
        }}
      />

      {/* Full-height sliding sidebar */}
      <aside
        className="fixed inset-y-0 left-0 z-40 w-[82vw] max-w-[320px] flex flex-col shadow-2xl transition-transform duration-300"
        style={{
          backgroundColor: C.paper,
          borderRight: `1px solid ${C.line}`,
          transform: menuOpen ? 'translateX(0)' : 'translateX(-105%)',
        }}
      >
        <div className="flex items-center justify-between p-4" style={{ borderBottom: `1px solid ${C.line}` }}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-sm shadow-md" style={{ backgroundColor: C.teal }}>
              <Stethoscope className="w-4 h-4" style={{ color: C.white }} />
            </div>
            <div>
              <p className="text-xs font-bold font-display leading-tight" style={{ color: C.ink }}>Balaji Diagnostic</p>
              <p className="text-[9px] font-data uppercase tracking-widest" style={{ color: C.inkFaint }}>Navigation</p>
            </div>
          </div>
          <button
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="p-1.5 rounded-sm hover:opacity-70"
            style={{ color: C.inkSoft, backgroundColor: C.paperDeep }}
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-1 p-3 overflow-y-auto">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activePage === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setActivePage(tab.id); setMenuOpen(false); }}
                style={active ? { backgroundColor: C.teal, color: C.white } : { color: C.inkSoft }}
                className="flex items-center gap-3 px-4 py-3 rounded-sm text-xs font-bold transition-colors font-display hover:opacity-90 text-left"
              >
                <Icon className="w-4 h-4" /> {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-auto p-4" style={{ borderTop: `1px dashed ${C.line}` }}>
          <div className="flex items-center gap-2 px-1 mb-3">
            <SpecimenTag role={currentRole} />
          </div>
          <p className="text-[10px] font-data mb-3" style={{ color: C.inkFaint }}>Signed in as {currentUser.name}</p>
          <button
            onClick={handleLogout}
            style={{ color: C.coralDeep, borderColor: C.coral, backgroundColor: C.coralPale }}
            className="w-full border px-3 py-2.5 rounded-sm text-xs font-bold transition-colors flex items-center justify-center gap-1.5 hover:opacity-80 font-display"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </aside>

      {/* PAGE: DASHBOARD */}
      {activePage === 'dashboard' && (
        <div className="flex flex-col gap-6 rise-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: C.teal }} />
            <h2 className="text-sm font-bold font-display" style={{ color: C.ink }}>
              Good to see you, {currentUser.name.split(' ')[0]}
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatTicket icon={UserCheck} label="Present Today" value={presentCount} suffix={`/ ${totalStaffCount} staff`} accent={C.sage} accentPale={C.sagePale} />
            <StatTicket icon={FileText} label="Reports Today" value={reportsToday} suffix={`${reports.length} total`} accent={C.teal} accentPale={C.tealPale} />
            <StatTicket icon={CalendarDays} label="Unapproved Leaves" value={totalLeaves} suffix="this month" accent={C.amber} accentPale={C.amberPale} />
            <StatTicket icon={ClipboardList} label="Test Types Logged" value={testBreakdown.length} suffix="distinct tests" accent={C.navy} accentPale={C.navyPale} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 rounded-sm shadow-sm p-5" style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}>
              <h3 className="text-sm font-bold mb-1 flex items-center gap-2 font-display" style={{ color: C.ink }}>
                <TrendingUp className="w-4 h-4" style={{ color: C.teal }} /> Test Volume by Type
              </h3>
              <p className="text-[11px] mb-4" style={{ color: C.inkFaint }}>Count of reports on record, grouped by diagnostic test.</p>
              {testBreakdown.length === 0 ? (
                <EmptyState icon={FileText} title="No reports yet" subtitle="Once patient reports are logged, this chart fills in automatically." />
              ) : (
                <div style={{ width: '100%', height: 220 }}>
                  <ResponsiveContainer>
                    <BarChart data={testBreakdown} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid stroke={C.lineSoft} vertical={false} />
                      <XAxis dataKey="test" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: C.inkFaint }} axisLine={{ stroke: C.line }} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: C.inkFaint }} axisLine={false} tickLine={false} />
                      <Tooltip
                        cursor={{ fill: C.paperDeep }}
                        contentStyle={{ fontFamily: 'Inter', fontSize: 11, border: `1px solid ${C.line}`, borderRadius: 2, backgroundColor: C.white }}
                      />
                      <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                        {testBreakdown.map((_, i) => (
                          <Cell key={i} fill={chartColors[i % chartColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="lg:col-span-2 rounded-sm shadow-sm p-5" style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}>
              <h3 className="text-sm font-bold mb-1 flex items-center gap-2 font-display" style={{ color: C.ink }}>
                <Clock className="w-4 h-4" style={{ color: C.navy }} /> Recent Activity
              </h3>
              <p className="text-[11px] mb-4" style={{ color: C.inkFaint }}>Latest diagnostic report entries.</p>
              {reports.length === 0 ? (
                <EmptyState icon={ClipboardList} title="Nothing logged yet" subtitle="New report entries will appear here." />
              ) : (
                <div className="flex flex-col">
                  {reports.slice(0, 5).map((r, idx) => (
                    <div key={r.id} className="flex items-start gap-3 py-2.5" style={{ borderTop: idx === 0 ? 'none' : `1px dashed ${C.lineSoft}` }}>
                      <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: C.teal }} />
                      <div className="min-w-0">
                        <p className="text-xs font-bold font-display truncate" style={{ color: C.ink }}>{r.name}</p>
                        <p className="text-[10px] font-data" style={{ color: C.inkFaint }}>{r.test} · {r.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PAGE: ATTENDANCE */}
      {activePage === 'attendance' && (
        <div className="flex flex-col gap-6 rise-in">
          <div className="rounded-sm shadow-sm p-6 max-w-md relative" style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold flex items-center gap-2 font-display" style={{ color: C.ink }}>
                <UserCheck className="w-4 h-4" style={{ color: C.teal }} /> Self Attendance
              </h2>
              <span
                className="text-[10px] px-2 py-0.5 rounded-sm font-bold font-data uppercase tracking-wide"
                style={isCheckedIn ? { backgroundColor: C.sagePale, color: C.sageDeep } : { backgroundColor: C.coralPale, color: C.coralDeep }}
              >
                {isCheckedIn ? 'Checked In' : 'Checked Out'}
              </span>
            </div>
            <p className="text-xs mb-4" style={{ color: C.inkSoft }}>
              Daily check-in / check-out for <b style={{ color: C.ink }}>{currentUser.name}</b>.
            </p>
            {checkInTime && (
              <div className="text-xs font-medium p-2 rounded-sm mb-4 flex justify-between" style={{ backgroundColor: C.paperDeep, color: C.inkSoft }}>
                <span>Check-in Time:</span>
                <span className="font-bold font-data" style={{ color: C.ink }}>{checkInTime}</span>
              </div>
            )}

            {currentRole === 'marketing' && (
              <div className="text-xs p-3 rounded-sm mb-4 flex items-start gap-2" style={{
                backgroundColor: geoStatus === 'active' ? C.sagePale : geoStatus === 'denied' || geoStatus === 'unsupported' || geoStatus === 'error' ? C.coralPale : C.tealPale,
                color: geoStatus === 'active' ? C.sageDeep : geoStatus === 'denied' || geoStatus === 'unsupported' || geoStatus === 'error' ? C.coralDeep : C.tealDeep,
                border: `1px solid ${geoStatus === 'active' ? C.sage : geoStatus === 'denied' || geoStatus === 'unsupported' || geoStatus === 'error' ? C.coral : C.teal}`
              }}>
                <Radio className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold font-display">
                    {geoStatus === 'active' && 'Location sharing is ON'}
                    {geoStatus === 'requesting' && 'Requesting location access…'}
                    {geoStatus === 'denied' && 'Location permission denied'}
                    {geoStatus === 'unsupported' && 'Location not supported on this device'}
                    {geoStatus === 'error' && 'Could not fetch location'}
                    {geoStatus === 'idle' && (isCheckedIn ? 'Location sharing is ON' : 'Location sharing turns on when you check in')}
                  </p>
                  <p className="mt-1 text-[10px] font-data uppercase tracking-wide" style={{ opacity: 0.8 }}>
                    {isNativeApp()
                      ? 'Mode: App — tracks in background, even with screen off'
                      : 'Mode: Browser — only tracks while this tab is open and active'}
                  </p>
                  {geoError && <p className="mt-1">{geoError}</p>}
                  {lastKnownPoint && (
                    <p className="mt-1 font-data">
                      Last ping: {lastKnownPoint.lat}, {lastKnownPoint.lng} · {new Date(lastKnownPoint.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                  {isCheckedIn && geoStatus === 'active' && (
                    <p className="mt-1">Your route is visible to the System Owner while you're checked in.</p>
                  )}
                  <div
                    className="mt-2 flex items-center gap-1.5 px-2 py-1.5 rounded-sm w-max"
                    style={{ backgroundColor: 'rgba(255,255,255,0.6)' }}
                  >
                    <Navigation className="w-3 h-3 shrink-0" />
                    <span className="font-bold font-display">
                      {ownDistanceKm.toFixed(2)} km
                    </span>
                    <span className="font-data">covered today</span>
                  </div>
                  {(geoStatus === 'denied' || geoStatus === 'unsupported' || geoStatus === 'error') && (
                    isEmbeddedPreview ? (
                      <p className="mt-2 text-[10px]" style={{ color: C.coralDeep }}>
                        GPS tracking can't run inside this preview window. It will work once the app is deployed to your own site (HTTPS) and opened directly in a browser tab.
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRetryLocation}
                        style={{ backgroundColor: C.coralDeep }}
                        className="mt-2 text-white font-bold py-1.5 px-3 rounded-sm text-[10px] transition-colors shadow-sm inline-flex items-center gap-1.5 hover:opacity-90 font-display"
                      >
                        <Radio className="w-3 h-3" /> Retry Location Access
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            <button
              onClick={handleSelfAttendance}
              style={{ backgroundColor: isCheckedIn ? C.amber : C.sage }}
              className="w-full py-2.5 px-4 rounded-sm font-bold text-xs text-white transition-all shadow-sm flex items-center justify-center gap-2 hover:opacity-90 font-display"
            >
              {isCheckedIn ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
              {isCheckedIn ? 'Punch Check-Out' : 'Punch Check-In'}
            </button>
          </div>

          {(isOwner || isAdmin) && (
            <div className="rounded-sm shadow-sm p-5" style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold flex items-center gap-2 font-display" style={{ color: C.ink }}>
                  <Clock className="w-4 h-4" style={{ color: C.navy }} /> Today's Attendance Register
                </h2>
                <span className="text-[10px] font-bold font-data uppercase tracking-wide px-2.5 py-1 rounded-sm" style={{ backgroundColor: C.paperDeep, color: C.inkSoft }}>
                  Total Staff: {staffList.length}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr style={{ backgroundColor: C.paperDeep, color: C.inkSoft, borderBottom: `1px solid ${C.line}` }} className="font-data uppercase tracking-wide text-[10px]">
                      <th className="p-3">Employee</th>
                      <th className="p-3">Role</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Check-In</th>
                      <th className="p-3">Check-Out</th>
                      <th className="p-3">Present (Month)</th>
                      <th className="p-3">Absent (Month)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffList.map((emp) => {
                      const monthPresent = Math.max(0, 30 - emp.unapprovedLeaves);
                      const monthAbsent = emp.unapprovedLeaves;
                      return (
                      <tr key={emp.id} style={{ borderBottom: `1px solid ${C.lineSoft}` }} className="hover:opacity-90">
                        <td className="p-3 font-bold font-display" style={{ color: C.ink }}>
                          {emp.name} {emp.id === currentUserId && <span className="text-[10px] font-normal font-data" style={{ color: C.teal }}> (You)</span>}
                        </td>
                        <td className="p-3"><SpecimenTag role={emp.role} /></td>
                        <td className="p-3">
                          {emp.presentToday ? (
                            <span className="px-2 py-0.5 rounded-sm font-bold" style={{ backgroundColor: C.sagePale, color: C.sageDeep }}>Present</span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-sm font-bold" style={{ backgroundColor: C.coralPale, color: C.coralDeep }}>Absent</span>
                          )}
                        </td>
                        <td className="p-3 font-data" style={{ color: C.inkSoft }}>{emp.checkInTime || '--:--'}</td>
                        <td className="p-3 font-data" style={{ color: C.inkSoft }}>{emp.checkOutTime || '--:--'}</td>
                        <td className="p-3 font-data font-bold" style={{ color: C.sageDeep }}>{monthPresent} / 30</td>
                        <td className="p-3 font-data font-bold" style={{ color: C.coralDeep }}>{monthAbsent}</td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PAGE: PATIENT REPORTS */}
      {activePage === 'reports' && (
        <div className="flex flex-col gap-6 rise-in">
          <div className="rounded-sm shadow-sm p-5" style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}>
            <h2 className="text-sm font-bold mb-3 flex items-center gap-2 font-display" style={{ color: C.ink }}>
              <PlusCircle className="w-4 h-4" style={{ color: C.navy }} /> New Diagnostic Report Entry
            </h2>
            {reportFormError && (
              <div className="mb-3 p-2.5 rounded-sm text-xs font-semibold flex items-center gap-2" style={{ backgroundColor: C.coralPale, color: C.coralDeep, border: `1px solid ${C.coral}` }}>
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{reportFormError}</span>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input type="text" placeholder="Patient full name *" value={patientName} onChange={(e) => setPatientName(e.target.value)} style={inputStyle} className="p-2 rounded-sm text-xs outline-none" />
              <input type="text" placeholder="Phone number" value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} style={inputStyle} className="p-2 rounded-sm text-xs outline-none" />
              <input type="text" placeholder="Test type (e.g. Blood Test, MRI) *" value={testType} onChange={(e) => setTestType(e.target.value)} style={inputStyle} className="p-2 rounded-sm text-xs outline-none" />
              <input type="text" list="known-doctor-names" placeholder="Referred doctor name" value={doctorName} onChange={(e) => setDoctorName(e.target.value)} style={inputStyle} className="p-2 rounded-sm text-xs outline-none" />
              <datalist id="known-doctor-names">
                {knownDoctorNames.map((name) => <option key={name} value={name} />)}
              </datalist>
              <button type="button" onClick={handleAddPatient} style={{ backgroundColor: C.navy }} className="md:col-span-2 text-white font-bold py-2 rounded-sm text-xs transition-colors shadow-sm hover:opacity-90 font-display">
                + Submit Report Entry
              </button>
            </div>
          </div>

          <div className="rounded-sm shadow-sm p-5" style={{ backgroundColor: C.paper, border: `1px solid ${C.line}` }}>
            <h2 className="text-sm font-bold mb-4 flex items-center gap-2 font-display" style={{ color: C.ink }}>
              <FileText className="w-4 h-4" style={{ color: C.teal }} /> Recent Diagnostic Reports
            </h2>
            {reports.length === 0 ? (
              <EmptyState icon={FileText} title="No reports logged yet" subtitle="Submit a report above to see it listed here." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr style={{ backgroundColor: C.paperDeep, color: C.inkSoft, borderBottom: `1px solid ${C.line}` }} className="font-data uppercase tracking-wide text-[10px]">
                      <th className="p-3">Patient</th>
                      <th className="p-3">Phone</th>
                      <th className="p-3">Test</th>
                      <th className="p-3">Referred By</th>
                      <th className="p-3">Uploaded By</th>
                      <th className="p-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report) => (
                      <tr key={report.id} style={{ borderBottom: `1px solid ${C.lineSoft}` }}>
                        <td className="p-3 font-bold font-display" style={{ color: C.ink }}>{report.name}</td>
                        <td className="p-3 font-data" style={{ color: C.inkSoft }}>{report.phone}</td>
                        <td className="p-3"><span className="px-2 py-0.5 rounded-sm font-medium" style={{ backgroundColor: C.tealPale, color: C.tealDeep }}>{report.test}</span></td>
                        <td className="p-3" style={{ color: C.inkSoft }}>{report.doctor}</td>
                        <td className="p-3 font-medium" style={{ color: C.ink }}>{report.uploadedBy}</td>
                        <td className="p-3 font-data" style={{ color: C.inkFaint }}>{report.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-sm shadow-sm p-5" style={{ backgroundColor: C.paper, border: `1px solid ${C.navy}` }}>
            <h2 className="text-sm font-bold mb-1 flex items-center gap-2 font-display" style={{ color: C.navyDeep }}>
              <Stethoscope className="w-4 h-4" style={{ color: C.navy }} /> Referring Doctor Summary
            </h2>
            <p className="text-xs mb-4" style={{ color: C.inkFaint }}>
              Total patients referred by each doctor. Spelling/case differences (e.g. "Dr. Mehta", "dr mehta", "Doctor Mehta") are automatically merged into one doctor.
            </p>
            {reports.length === 0 ? (
              <EmptyState icon={Stethoscope} title="No referrals yet" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr style={{ backgroundColor: C.navyPale, color: C.navyDeep, borderBottom: `1px solid ${C.line}` }} className="font-data uppercase tracking-wide text-[10px]">
                      <th className="p-3">Referring Doctor</th>
                      <th className="p-3">Patients Referred</th>
                    </tr>
                  </thead>
                  <tbody>
                    {referralSummary.map((g) => (
                      <tr key={g.display} style={{ borderBottom: `1px solid ${C.lineSoft}` }}>
                        <td className="p-3">
                          <p className="font-bold font-display" style={{ color: C.ink }}>{g.display}</p>
                          {g.variants.length > 1 && (
                            <p className="text-[10px] mt-0.5 font-data" style={{ color: C.inkFaint }}>
                              Merged from: {g.variants.join(', ')}
                            </p>
                          )}
                        </td>
                        <td className="p-3">
                          <span className="font-bold px-2.5 py-1 rounded-sm font-data" style={{ backgroundColor: C.sagePale, color: C.sageDeep }}>
                            {g.count} {g.count === 1 ? 'Patient' : 'Patients'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PAGE: STAFF MANAGEMENT */}
      {activePage === 'staff' && canManageUsers && (
        <div className="rounded-sm shadow-sm p-5 rise-in" style={{ backgroundColor: C.paper, border: `1px solid ${C.teal}` }}>
          <div className="mb-4">
            <h2 className="text-base font-bold flex items-center gap-2 font-display" style={{ color: C.tealDeep }}>
              <KeyRound className="w-5 h-5" style={{ color: C.navy }} /> User Creation &amp; Credentials Management
            </h2>
            <p className="text-xs" style={{ color: C.inkFaint }}>
              Only the <b style={{ color: C.inkSoft }}>System Owner</b> can register employees and generate login credentials.
            </p>
          </div>

          {staffError && (
            <div className="mb-4 p-2.5 rounded-sm text-xs font-semibold flex items-center gap-2" style={{ backgroundColor: C.coralPale, color: C.coralDeep, border: `1px solid ${C.coral}` }}>
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{staffError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6 p-4 rounded-sm" style={{ backgroundColor: C.tealPale, border: `1px dashed ${C.teal}` }}>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wide mb-1 block font-data" style={{ color: C.tealDeep }}>Full Name *</label>
              <input type="text" placeholder="e.g. Ramesh Kumar" value={newStaffName} onChange={(e) => setNewStaffName(e.target.value)} style={inputStyle} className="w-full p-2 rounded-sm text-xs outline-none" />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wide mb-1 block font-data" style={{ color: C.tealDeep }}>Login Username *</label>
              <input type="text" placeholder="e.g. ramesh123" value={newStaffUsername} onChange={(e) => setNewStaffUsername(e.target.value)} style={inputStyle} className="w-full p-2 rounded-sm text-xs outline-none" />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wide mb-1 block font-data" style={{ color: C.tealDeep }}>Login Password *</label>
              <input type="text" placeholder="Set password" value={newStaffPassword} onChange={(e) => setNewStaffPassword(e.target.value)} style={inputStyle} className="w-full p-2 rounded-sm text-xs outline-none font-data" />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wide mb-1 block font-data" style={{ color: C.tealDeep }}>Assign Role *</label>
              <select value={newStaffRole} onChange={(e) => setNewStaffRole(e.target.value)} style={inputStyle} className="w-full p-2 rounded-sm text-xs outline-none font-medium">
                {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>{ROLES[r].label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wide mb-1 block font-data" style={{ color: C.tealDeep }}>Monthly Salary (₹)</label>
              <input type="number" placeholder="e.g. 25000" value={newStaffSalary} onChange={(e) => setNewStaffSalary(e.target.value)} style={inputStyle} className="w-full p-2 rounded-sm text-xs outline-none" />
            </div>
            <div className="flex items-end">
              <button type="button" onClick={handleAddStaff} style={{ backgroundColor: C.tealDeep }} className="w-full text-white font-bold py-2 rounded-sm text-xs transition-colors shadow-sm flex items-center justify-center gap-1.5 hover:opacity-90 font-display">
                <UserPlus className="w-4 h-4" /> Create Credentials
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr style={{ backgroundColor: C.paperDeep, color: C.inkSoft, borderBottom: `1px solid ${C.line}` }} className="font-data uppercase tracking-wide text-[10px]">
                  <th className="p-3">Staff Name</th>
                  <th className="p-3">Username</th>
                  <th className="p-3">Password</th>
                  <th className="p-3">Role</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {staffList.map((emp) => (
                  <tr key={emp.id} style={{ borderBottom: `1px solid ${C.lineSoft}` }}>
                    <td className="p-3 font-bold font-display" style={{ color: C.ink }}>
                      {emp.name} {emp.id === currentUserId && <span className="text-[10px] font-normal font-data" style={{ color: C.teal }}> (You)</span>}
                    </td>
                    <td className="p-3 font-bold font-data" style={{ color: C.tealDeep }}>{emp.username}</td>
                    <td className="p-3 font-data" style={{ color: C.inkFaint }}>
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-sm w-max" style={{ backgroundColor: C.paperDeep }}>
                        <Lock className="w-3 h-3" /> ••••••••
                      </span>
                    </td>
                    <td className="p-3">
                      {emp.role === 'system_owner' ? (
                        <SpecimenTag role={emp.role} />
                      ) : (
                        <select
                          value={emp.role}
                          onChange={(e) => handleRoleChange(emp.id, e.target.value)}
                          className="specimen-tag"
                          style={{ color: ROLES[emp.role].fg, backgroundColor: ROLES[emp.role].bg, borderColor: ROLES[emp.role].fg }}
                        >
                          {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>{ROLES[r].label}</option>)}
                        </select>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      {emp.role !== 'system_owner' && (
                        <button
                          onClick={() => handleRemoveStaff(emp.id)}
                          disabled={emp.id === currentUserId}
                          style={{ color: C.coralDeep, borderColor: C.coral, backgroundColor: C.coralPale }}
                          className="disabled:opacity-40 disabled:cursor-not-allowed border px-2 py-1 rounded-sm text-[10px] font-bold transition-colors inline-flex items-center gap-1 hover:opacity-80"
                        >
                          <Trash2 className="w-3 h-3" /> Remove Access
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PAGE: PAYROLL */}
      {activePage === 'payroll' && canManagePayroll && (
        <div className="rounded-sm shadow-sm p-5 rise-in" style={{ backgroundColor: C.paper, border: `1px solid ${C.navy}` }}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-3">
            <div>
              <h2 className="text-base font-bold flex items-center gap-2 font-display" style={{ color: C.navyDeep }}>
                <DollarSign className="w-5 h-5" style={{ color: C.navy }} /> Payroll &amp; Attendance Calculation
              </h2>
              <p className="text-xs" style={{ color: C.inkFaint }}>Calculated on a 30-day basis (present days = 30 − unapproved leaves)</p>
            </div>
            <button
              onClick={handleExportPayrollPDF}
              style={{ backgroundColor: C.navyDeep }}
              className="text-white font-bold py-2 px-4 rounded-sm text-xs transition-colors shadow-sm flex items-center gap-2 hover:opacity-90 font-display shrink-0"
            >
              <Download className="w-4 h-4" /> Download Payroll Report (A4)
            </button>
          </div>

          {pdfExportNotice && (
            <div className="mb-4 p-3 rounded-sm text-xs flex items-start gap-2" style={{ backgroundColor: C.sagePale, color: C.sageDeep, border: `1px solid ${C.sage}` }}>
              <FileText className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Report file downloaded. Open it from your Downloads folder — it opens in your browser formatted for A4.
                From there press <b>Ctrl+P</b> (or <b>⌘+P</b> on Mac) and choose <b>"Save as PDF"</b> as the destination to get the final PDF.
              </span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr style={{ backgroundColor: C.navyPale, color: C.navyDeep, borderBottom: `1px solid ${C.line}` }} className="font-data uppercase tracking-wide text-[10px]">
                  <th className="p-3">Staff Name</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Base Salary</th>
                  <th className="p-3">Present Days</th>
                  <th className="p-3">Unapproved Leaves</th>
                  <th className="p-3">Calculated Payout</th>
                  <th className="p-3 text-center">Adjust Leaves</th>
                </tr>
              </thead>
              <tbody>
                {staffList.filter(emp => emp.role !== 'system_owner').map((emp) => {
                  const presentDays = Math.max(0, 30 - emp.unapprovedLeaves);
                  return (
                    <tr key={emp.id} style={{ borderBottom: `1px solid ${C.lineSoft}` }}>
                      <td className="p-3 font-bold font-display" style={{ color: C.ink }}>{emp.name}</td>
                      <td className="p-3" style={{ color: C.inkSoft }}>{ROLES[emp.role]?.label}</td>
                      <td className="p-3 font-data" style={{ color: C.inkSoft }}>₹{(emp.salary || 0).toLocaleString('en-IN')}</td>
                      <td className="p-3">
                        <span className="font-bold px-2.5 py-1 rounded-sm font-data" style={{ backgroundColor: C.sagePale, color: C.sageDeep }}>
                          {presentDays} / 30 Days
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="font-bold px-2 py-0.5 rounded-sm font-data" style={{ backgroundColor: C.coralPale, color: C.coralDeep }}>
                          {emp.unapprovedLeaves} Days
                        </span>
                      </td>
                      <td className="p-3 font-bold text-sm font-data" style={{ color: C.sageDeep }}>
                        ₹{calculatePayout(emp.salary, emp.unapprovedLeaves)}
                      </td>
                      <td className="p-3 text-center space-x-1">
                        <button onClick={() => adjustLeaves(emp.id, 1)} style={{ color: C.coralDeep, borderColor: C.coral, backgroundColor: C.coralPale }} className="border px-2 py-1 rounded-sm text-[10px] font-bold transition-colors hover:opacity-80">+ Leave</button>
                        <button onClick={() => adjustLeaves(emp.id, -1)} style={{ color: C.inkSoft, borderColor: C.line, backgroundColor: C.paperDeep }} className="border px-2 py-1 rounded-sm text-[10px] font-bold transition-colors hover:opacity-80">− Leave</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PAGE: ROUTE HISTORY (owner only) */}
      {activePage === 'routes' && isOwner && (
        <RouteHistoryPage
          C={C}
          staffList={staffList}
          routeViewStaffId={routeViewStaffId}
          setRouteViewStaffId={setRouteViewStaffId}
          routeViewDate={routeViewDate}
          setRouteViewDate={setRouteViewDate}
          routeViewPoints={routeViewPoints}
          routeViewLoading={routeViewLoading}
          routeViewError={routeViewError}
          onLoadRoute={handleLoadRouteHistory}
          haversineKm={haversineKm}
        />
      )}
    </div>
  );
}
