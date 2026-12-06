import React, { useState, useEffect } from 'react';
import {
  Droplets,
  Sprout,
  Power,
  Activity,
  BarChart3,
  Cpu,
  Sliders,
  Info,
  Home,
  Bell,
  AlertTriangle,
  CheckCircle2,
  Wifi,
  WifiOff,
  Gauge,
  Clock,
  Play,
  Pause,
  RefreshCw,
  ShieldAlert,
  Thermometer,
  Sun,
  Zap,
  Waves,
  Menu,
  X,
  ChevronRight,
  Database,
  Radio,
  TrendingDown,
  Leaf,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from 'recharts';

// ---------- STATIC ANALYTICS DATA ----------
const WEEKLY_WATER_DATA = [
  { day: 'Mon', iot: 14.2, traditional: 38.0 },
  { day: 'Tue', iot: 12.8, traditional: 36.5 },
  { day: 'Wed', iot: 16.4, traditional: 41.0 },
  { day: 'Thu', iot: 11.5, traditional: 35.0 },
  { day: 'Fri', iot: 15.1, traditional: 39.5 },
  { day: 'Sat', iot: 13.6, traditional: 37.0 },
  { day: 'Sun', iot: 12.9, traditional: 36.0 },
];

const MONTHLY_TREND_DATA = [
  { month: 'Jul', iotLiters: 410, traditionalLiters: 1120, savedLiters: 710 },
  { month: 'Aug', iotLiters: 390, traditionalLiters: 1080, savedLiters: 690 },
  { month: 'Sep', iotLiters: 435, traditionalLiters: 1150, savedLiters: 715 },
  { month: 'Oct', iotLiters: 420, traditionalLiters: 1140, savedLiters: 720 },
  { month: 'Nov', iotLiters: 385, traditionalLiters: 1090, savedLiters: 705 },
  { month: 'Dec', iotLiters: 368, traditionalLiters: 1050, savedLiters: 682 },
];

const getTimeStr = () =>
  new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

const buildInitialHistory = () => {
  const baseValues = [48, 46.5, 45.2, 43.8, 42.1, 40.9, 39.4, 38.2, 37.0, 35.8, 34.5];
  const now = Date.now();
  return baseValues.map((val, idx) => {
    const t = new Date(now - (baseValues.length - idx) * 2000);
    return {
      time: t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      moisture: val,
      pump: 0,
    };
  });
};

// ---------- CIRCULAR SOIL MOISTURE GAUGE ----------
function MoistureGauge({ value, sensorFault, lowThreshold }) {
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const clamped = sensorFault ? 0 : Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;

  const getStatus = () => {
    if (sensorFault) {
      return {
        label: 'Sensor Fault',
        stroke: '#dc2626',
        badge: 'bg-red-100 text-red-700 border-red-200',
        text: 'text-red-600',
      };
    }
    if (clamped < lowThreshold) {
      return {
        label: 'Dry Soil — Water Needed',
        stroke: '#ef4444',
        badge: 'bg-red-100 text-red-700 border-red-200',
        text: 'text-red-600',
      };
    }
    if (clamped < 55) {
      return {
        label: 'Moderate Moisture',
        stroke: '#f59e0b',
        badge: 'bg-amber-100 text-amber-800 border-amber-200',
        text: 'text-amber-600',
      };
    }
    return {
      label: 'Healthy / Wet Soil',
      stroke: '#16a34a',
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      text: 'text-emerald-600',
    };
  };

  const status = getStatus();

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <div className="relative w-52 h-52 flex items-center justify-center">
        <svg className="w-52 h-52 -rotate-90" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="16"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={status.stroke}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-4xl font-extrabold tracking-tight ${status.text}`}>
            {sensorFault ? 'ERR' : `${clamped.toFixed(1)}%`}
          </span>
          <span className="text-xs font-medium text-slate-500 mt-1">
            Volumetric Moisture
          </span>
        </div>
      </div>
      <span
        className={`mt-2 px-3 py-1 rounded-full text-xs font-semibold border ${status.badge}`}
      >
        {status.label}
      </span>
      <div className="w-full grid grid-cols-3 gap-2 mt-4 text-center text-[11px] font-medium">
        <div className="bg-red-50 text-red-700 rounded-lg py-1.5 px-2 border border-red-100">
          Dry &lt;{lowThreshold}%
        </div>
        <div className="bg-amber-50 text-amber-700 rounded-lg py-1.5 px-2 border border-amber-100">
          Moderate {lowThreshold}–54%
        </div>
        <div className="bg-emerald-50 text-emerald-700 rounded-lg py-1.5 px-2 border border-emerald-100">
          Healthy 55%+
        </div>
      </div>
    </div>
  );
}

// ---------- MAIN APPLICATION ----------
export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [alertsDrawerOpen, setAlertsDrawerOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(true);
  const [simSpeed, setSimSpeed] = useState(1);
  const [dataSource, setDataSource] = useState('simulated'); // 'simulated' | 'hardware'

  const [hardwareConfig, setHardwareConfig] = useState({
    protocol: 'MQTT',
    endpoint: 'wss://broker.hivemq.com:8884/mqtt',
    topic: 'campus/nursery/bed01/telemetry',
    deviceId: 'ESP32-GARDEN-NODE-01',
    pollInterval: 2000,
  });

  const [sim, setSim] = useState({
    moisture: 34.5,
    autoMode: true,
    pumpOn: false,
    lowThreshold: 30,
    highThreshold: 60,
    maxRuntimeSec: 25,
    cooldownSec: 8,
    pumpRuntime: 0,
    cooldownRemaining: 0,
    tankLevel: 84,
    sensorFault: false,
    ambientTemp: 28.4,
    sunlightLux: 620,
    dailyWaterLiters: 13.4,
    waterSavedLiters: 24.6,
    lastIrrigation: 'Today, 07:18 AM',
    history: buildInitialHistory(),
    alerts: [
      {
        id: 1,
        type: 'info',
        title: 'System Initialized',
        message: 'Simulated sensor feed active for Campus Nursery Bed #1.',
        time: getTimeStr(),
        read: false,
      },
      {
        id: 2,
        type: 'success',
        title: 'Morning Irrigation Complete',
        message: 'Soil moisture restored to 61.2%. Pump switched OFF automatically.',
        time: '07:18:42 AM',
        read: true,
      },
    ],
  });

  const addAlertToList = (list, type, title, message) => {
    const latest = list[0];
    if (latest && latest.title === title && latest.message === message) {
      return list;
    }
    return [
      {
        id: Date.now() + Math.random(),
        type,
        title,
        message,
        time: getTimeStr(),
        read: false,
      },
      ...list,
    ].slice(0, 25);
  };

  // Closed-loop simulation engine
  useEffect(() => {
    if (!isRunning || dataSource !== 'simulated') return;

    const intervalMs = Math.round(1200 / simSpeed);
    const timer = setInterval(() => {
      setSim((prev) => {
        let {
          moisture,
          pumpOn,
          pumpRuntime,
          cooldownRemaining,
          tankLevel,
          dailyWaterLiters,
          waterSavedLiters,
          lastIrrigation,
          alerts,
          history,
        } = prev;

        const nowLabel = getTimeStr();

        // Fail-safe: Analog sensor disconnect
        if (prev.sensorFault) {
          if (pumpOn) {
            pumpOn = false;
            pumpRuntime = 0;
            alerts = addAlertToList(
              alerts,
              'danger',
              'Sensor Connection Failure',
              'Analog hygrometer offline. 5V submersible pump forced OFF for safety.'
            );
          }
          return {
            ...prev,
            pumpOn,
            pumpRuntime,
            alerts,
          };
        }

        // Cooldown countdown
        if (cooldownRemaining > 0) {
          cooldownRemaining -= 1;
        }

        // Dry-run reservoir safety interlock
        if (pumpOn && tankLevel <= 10) {
          pumpOn = false;
          pumpRuntime = 0;
          alerts = addAlertToList(
            alerts,
            'danger',
            'Low Water Supply Warning',
            'Reservoir fell below 10%. Pump stopped automatically to prevent dry-run damage.'
          );
        }

        // Closed-loop automatic irrigation logic
        if (prev.autoMode) {
          if (!pumpOn && moisture < prev.lowThreshold && cooldownRemaining === 0 && tankLevel > 10) {
            pumpOn = true;
            pumpRuntime = 0;
            lastIrrigation = `Today, ${nowLabel}`;
            alerts = addAlertToList(
              alerts,
              'warning',
              `Soil Moisture Below ${prev.lowThreshold}%`,
              `Moisture dropped to ${moisture.toFixed(1)}%. Triggering closed-loop irrigation.`
            );
            alerts = addAlertToList(
              alerts,
              'info',
              '5V Water Pump Activated',
              'Submersible pump turned ON automatically until target moisture is restored.'
            );
          } else if (pumpOn && moisture >= prev.highThreshold) {
            pumpOn = false;
            pumpRuntime = 0;
            cooldownRemaining = prev.cooldownSec;
            waterSavedLiters = +(waterSavedLiters + 1.65).toFixed(2);
            alerts = addAlertToList(
              alerts,
              'success',
              'Healthy Moisture Restored',
              `Soil reached ${moisture.toFixed(1)}% (target ${prev.highThreshold}%). Pump turned OFF.`
            );
          }
        }

        // Runtime limit safety protection
        if (pumpOn) {
          pumpRuntime += 1;
          if (pumpRuntime >= prev.maxRuntimeSec) {
            pumpOn = false;
            pumpRuntime = 0;
            cooldownRemaining = prev.cooldownSec;
            alerts = addAlertToList(
              alerts,
              'warning',
              'Max Pump Runtime Cutoff',
              `Pump paused after ${prev.maxRuntimeSec}s continuous run. ${prev.cooldownSec}s cooldown active.`
            );
          }
        }

        // Moisture & reservoir physics
        if (pumpOn) {
          moisture = Math.min(95, +(moisture + 3.9 + (Math.random() * 0.8 - 0.3)).toFixed(1));
          dailyWaterLiters = +(dailyWaterLiters + 0.14).toFixed(2);
          tankLevel = Math.max(0, +(tankLevel - 0.8).toFixed(1));
          if (tankLevel <= 18 && prev.tankLevel > 18) {
            alerts = addAlertToList(
              alerts,
              'warning',
              'Low Water Supply Warning',
              `Nursery water tank is at ${tankLevel.toFixed(0)}%. Schedule a refill soon.`
            );
          }
        } else {
          moisture = Math.max(8, +(moisture - (1.1 + Math.random() * 0.45)).toFixed(1));
        }

        const nextHistory = [
          ...history.slice(-23),
          {
            time: nowLabel,
            moisture,
            pump: pumpOn ? 100 : 0,
          },
        ];

        return {
          ...prev,
          moisture,
          pumpOn,
          pumpRuntime,
          cooldownRemaining,
          tankLevel,
          dailyWaterLiters,
          waterSavedLiters,
          lastIrrigation,
          alerts,
          history: nextHistory,
          ambientTemp: +(28.1 + Math.sin(Date.now() / 15000) * 0.8).toFixed(1),
        };
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isRunning, simSpeed, dataSource]);

  // User Actions
  const toggleAutoMode = () => {
    setSim((prev) => {
      const nextAuto = !prev.autoMode;
      return {
        ...prev,
        autoMode: nextAuto,
        alerts: addAlertToList(
          prev.alerts,
          'info',
          nextAuto ? 'Automatic Mode Enabled' : 'Manual Override Enabled',
          nextAuto
            ? `Closed-loop control active (<${prev.lowThreshold}% ON / >=${prev.highThreshold}% OFF).`
            : 'Pump can now be toggled manually for demonstration.'
        ),
      };
    });
  };

  const toggleManualPump = () => {
    setSim((prev) => {
      if (prev.autoMode) return prev;
      if (prev.sensorFault) {
        return {
          ...prev,
          alerts: addAlertToList(
            prev.alerts,
            'danger',
            'Manual Start Blocked',
            'Clear the analog sensor fault before activating the pump.'
          ),
        };
      }
      if (!prev.pumpOn && prev.tankLevel <= 10) {
        return {
          ...prev,
          alerts: addAlertToList(
            prev.alerts,
            'danger',
            'Dry-Run Protection Active',
            'Tank level is below 10%. Refill the reservoir first.'
          ),
        };
      }
      const nextOn = !prev.pumpOn;
      return {
        ...prev,
        pumpOn: nextOn,
        pumpRuntime: 0,
        lastIrrigation: nextOn ? `Manual, ${getTimeStr()}` : prev.lastIrrigation,
        alerts: addAlertToList(
          prev.alerts,
          'info',
          nextOn ? 'Manual Pump Activated' : 'Manual Pump Stopped',
          nextOn
            ? '5V submersible pump turned ON via Manual Control.'
            : '5V submersible pump turned OFF manually.'
        ),
      };
    });
  };

  const triggerDrySpell = () => {
    setSim((prev) => ({
      ...prev,
      moisture: 22.0,
      cooldownRemaining: 0,
      alerts: addAlertToList(
        prev.alerts,
        'warning',
        'Demo: Dry Soil Injected',
        'Simulated soil moisture dropped to 22.0% to demonstrate automatic pump activation.'
      ),
    }));
  };

  const toggleSensorFault = () => {
    setSim((prev) => {
      const nextFault = !prev.sensorFault;
      return {
        ...prev,
        sensorFault: nextFault,
        pumpOn: nextFault ? false : prev.pumpOn,
        pumpRuntime: nextFault ? 0 : prev.pumpRuntime,
        alerts: addAlertToList(
          prev.alerts,
          nextFault ? 'danger' : 'success',
          nextFault ? 'Sensor Connection Failure' : 'Sensor Reconnected',
          nextFault
            ? 'Simulated open-circuit on A0 analog hygrometer pin. Pump safety cutoff engaged.'
            : 'Analog soil hygrometer telemetry restored.'
        ),
      };
    });
  };

  const triggerLowTank = () => {
    setSim((prev) => ({
      ...prev,
      tankLevel: 9,
      pumpOn: false,
      pumpRuntime: 0,
      alerts: addAlertToList(
        prev.alerts,
        'danger',
        'Low Water Supply Warning',
        'Reservoir dropped to 9%. Dry-run interlock disabled pump output.'
      ),
    }));
  };

  const refillTank = () => {
    setSim((prev) => ({
      ...prev,
      tankLevel: 96,
      alerts: addAlertToList(
        prev.alerts,
        'success',
        'Water Tank Refilled',
        'Nursery reservoir restored to 96% capacity.'
      ),
    }));
  };

  const markAllRead = () => {
    setSim((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => ({ ...a, read: true })),
    }));
  };

  const unreadCount = sim.alerts.filter((a) => !a.read).length;

  const soilCategory = sim.sensorFault
    ? { label: 'Fault', color: 'text-red-600', bg: 'bg-red-50 border-red-200' }
    : sim.moisture < sim.lowThreshold
    ? { label: 'Dry', color: 'text-red-600', bg: 'bg-red-50 border-red-200' }
    : sim.moisture < 55
    ? { label: 'Moderate', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' }
    : { label: 'Wet / Healthy', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: Gauge },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'devices', label: 'Device Status', icon: Cpu },
    { id: 'control', label: 'Irrigation Control', icon: Sliders },
    { id: 'about', label: 'About Project', icon: Info },
  ];

  // Raw ADC value simulated from 0-4095 (ESP32 12-bit ADC: drier = higher voltage)
  const simulatedAdc = sim.sensorFault
    ? 4095
    : Math.round(3600 - (sim.moisture / 100) * 2400);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 text-slate-800 flex flex-col">
      {/* TOP UTILITY & NAVIGATION BAR */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-emerald-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div
            onClick={() => setActivePage('home')}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-green-800 flex items-center justify-center text-white shadow-sm">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-slate-900 tracking-tight text-sm sm:text-base">
                VerdantSense <span className="text-emerald-600">IoT</span>
              </div>
              <div className="text-[11px] text-slate-500 hidden sm:block">
                Campus Garden Telemetry
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Simulation Badge, Play/Pause, Alerts */}
          <div className="flex items-center gap-2">
            {/* Data Source Pill */}
            <button
              onClick={() =>
                setDataSource((d) => (d === 'simulated' ? 'hardware' : 'simulated'))
              }
              title="Toggle between Simulated Sensor Feed and Hardware API/MQTT mode"
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                dataSource === 'simulated'
                  ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  dataSource === 'simulated' ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
                }`}
              />
              {dataSource === 'simulated' ? 'Simulated Sensor' : 'Hardware API Ready'}
            </button>

            {/* Sim Play/Pause + Speed */}
            {dataSource === 'simulated' && (
              <div className="hidden md:flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                <button
                  onClick={() => setIsRunning((r) => !r)}
                  className="p-1.5 rounded-md hover:bg-white text-slate-700 cursor-pointer"
                  title={isRunning ? 'Pause Simulation' : 'Resume Simulation'}
                >
                  {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                {[1, 2, 5].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => setSimSpeed(spd)}
                    className={`px-2 py-1 text-[11px] font-bold rounded-md transition cursor-pointer ${
                      simSpeed === spd
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            )}

            {/* Notifications Button */}
            <button
              onClick={() => {
                setAlertsDrawerOpen(true);
                markAllRead();
              }}
              className="relative p-2 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer"
              aria-label="Open Alerts"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileNavOpen((o) => !o)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden bg-white border-t border-emerald-100 px-4 py-3 grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActivePage(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium ${
                    activePage === item.id
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-50 text-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* ACTIVE WARNING BANNER */}
      {(sim.sensorFault || sim.moisture < sim.lowThreshold || sim.tankLevel <= 15) && (
        <div
          className={`px-4 py-2.5 text-sm font-medium flex flex-wrap items-center justify-center gap-2 ${
            sim.sensorFault || sim.tankLevel <= 10
              ? 'bg-red-600 text-white'
              : 'bg-amber-500 text-white'
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {sim.sensorFault ? (
            <span>
              CRITICAL: Analog Soil Hygrometer disconnected (A0 fault). Pump forced OFF.
            </span>
          ) : sim.tankLevel <= 10 ? (
            <span>
              LOW RESERVOIR ({sim.tankLevel.toFixed(0)}%): Pump locked to prevent dry-run damage.
            </span>
          ) : (
            <span>
              LOW MOISTURE ALERT ({sim.moisture.toFixed(1)}% &lt; {sim.lowThreshold}% threshold):{' '}
              {sim.pumpOn
                ? '5V Submersible Pump actively watering Nursery Bed #1.'
                : sim.autoMode
                ? 'Waiting for safety cooldown before pump activation.'
                : 'Manual mode active — switch pump ON from Irrigation Control.'}
            </span>
          )}
        </div>
      )}

      {/* MAIN PAGE CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* ==================== 1. HOME PAGE ==================== */}
        {activePage === 'home' && (
          <div className="space-y-8">
            {/* Hero Section */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-green-900 text-white p-8 sm:p-12 shadow-xl">
              <div className="max-w-3xl relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-emerald-100 text-xs font-semibold mb-5">
                  <Leaf className="w-3.5 h-3.5" />
                  Smart Agriculture & Closed-Loop Campus Irrigation
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                  IoT-Based Soil Moisture Tracking System for Campus Gardens
                </h1>
                <p className="mt-4 text-emerald-100 text-base sm:text-lg leading-relaxed">
                  Real-time telemetry pairing an analog soil hygrometer sensor with a low-power
                  microcontroller node and a 5V submersible pump. Watering activates automatically
                  below <strong>30% soil hydration</strong> and halts at <strong>60%</strong>,
                  eliminating over-watering across open campus nursery beds.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    onClick={() => setActivePage('dashboard')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-emerald-900 font-bold text-sm hover:bg-emerald-50 transition shadow cursor-pointer"
                  >
                    Open Live Dashboard
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActivePage('control')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-700/70 border border-emerald-400/40 text-white font-semibold text-sm hover:bg-emerald-700 transition cursor-pointer"
                  >
                    <Sliders className="w-4 h-4" />
                    Irrigation Controls & Demo
                  </button>
                </div>
              </div>
            </section>

            {/* Quick Live Snapshot Strip */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Live Soil Moisture
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className={`text-3xl font-extrabold ${soilCategory.color}`}>
                    {sim.sensorFault ? 'ERR' : `${sim.moisture.toFixed(1)}%`}
                  </span>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${soilCategory.bg}`}>
                    {soilCategory.label}
                  </span>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  5V Water Pump
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className={`text-3xl font-extrabold ${sim.pumpOn ? 'text-emerald-600' : 'text-slate-700'}`}>
                    {sim.pumpOn ? 'ON' : 'OFF'}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {sim.autoMode ? 'Auto Loop' : 'Manual Mode'}
                  </span>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Water Saved Today
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-3xl font-extrabold text-teal-700">
                    {sim.waterSavedLiters.toFixed(1)} L
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                    ~64% reduction
                  </span>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Telemetry Mode
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-lg font-bold text-slate-800">
                    {dataSource === 'simulated' ? 'Simulated Feed' : 'Hardware API'}
                  </span>
                  <Radio className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
            </section>

            {/* Core Architecture Highlights */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Activity,
                  title: 'Real-Time Hygrometer Tracking',
                  desc: 'Continuous analog moisture sampling with hysteresis thresholds (<30% ON, >=60% OFF) to prevent rapid relay chatter.',
                },
                {
                  icon: ShieldAlert,
                  title: 'Built-In Safety Interlocks',
                  desc: 'Protects the 5V submersible pump with max runtime cutoffs, cooldown timers, reservoir dry-run detection, and sensor fault fail-safes.',
                },
                {
                  icon: Database,
                  title: 'ESP32 / MQTT Ready Architecture',
                  desc: 'Runs a realistic physics simulator for exhibition demos and switches cleanly to live ESP32 REST/MQTT JSON telemetry when hardware is wired.',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm hover:shadow-md transition"
                  >
                    <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-900 text-lg">{card.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {/* ==================== 2. DASHBOARD PAGE ==================== */}
        {activePage === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  Live Nursery Bed Dashboard
                </h1>
                <p className="text-sm text-slate-500">
                  Node: <span className="font-mono font-semibold">{hardwareConfig.deviceId}</span> •
                  Open Campus Nursery Bed #1
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={triggerDrySpell}
                  className="px-3.5 py-2 rounded-xl bg-amber-100 text-amber-900 hover:bg-amber-200 text-xs font-bold transition cursor-pointer"
                >
                  Simulate Dry Soil (22%)
                </button>
                <button
                  onClick={() => setActivePage('control')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 text-xs font-bold transition cursor-pointer"
                >
                  Pump Controls
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Pump Status */}
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase">
                    5V Water Pump
                  </span>
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      sim.pumpOn ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Power className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <span
                    className={`text-2xl font-extrabold ${
                      sim.pumpOn ? 'text-emerald-700' : 'text-slate-700'
                    }`}
                  >
                    {sim.pumpOn ? 'ACTIVE (ON)' : 'STANDBY (OFF)'}
                  </span>
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  {sim.pumpOn
                    ? `Runtime: ${sim.pumpRuntime}s / ${sim.maxRuntimeSec}s max`
                    : sim.cooldownRemaining > 0
                    ? `Cooldown: ${sim.cooldownRemaining}s remaining`
                    : `Mode: ${sim.autoMode ? 'Automatic (<' + sim.lowThreshold + '%)' : 'Manual'}`}
                </div>
              </div>

              {/* Daily Consumption */}
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase">
                    Daily Water Used
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                    <Droplets className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 text-2xl font-extrabold text-slate-900">
                  {sim.dailyWaterLiters.toFixed(2)} L
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  Reservoir Level:{' '}
                  <strong className={sim.tankLevel <= 15 ? 'text-red-600' : 'text-slate-700'}>
                    {sim.tankLevel.toFixed(0)}%
                  </strong>
                </div>
              </div>

              {/* Water Saved */}
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase">
                    Water Saved (IoT)
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <TrendingDown className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 text-2xl font-extrabold text-emerald-700">
                  {sim.waterSavedLiters.toFixed(2)} L
                </div>
                <div className="mt-2 text-xs text-emerald-700 font-medium">
                  vs. 38.0 L traditional timed watering
                </div>
              </div>

              {/* Last Irrigation */}
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase">
                    Last Irrigation
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-3 text-lg font-extrabold text-slate-900">
                  {sim.lastIrrigation}
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  ADC Reading:{' '}
                  <span className="font-mono font-semibold text-slate-700">{simulatedAdc}</span>{' '}
                  (12-bit)
                </div>
              </div>
            </div>

            {/* Gauge + Live Moisture Trend Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="font-bold text-slate-900">Live Soil Moisture</h2>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    Pin A0
                  </span>
                </div>
                <MoistureGauge
                  value={sim.moisture}
                  sensorFault={sim.sensorFault}
                  lowThreshold={sim.lowThreshold}
                />
              </div>

              <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="font-bold text-slate-900">
                      Real-Time Moisture Telemetry (%)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Red dashed line = {sim.lowThreshold}% trigger • Green dashed line ={' '}
                      {sim.highThreshold}% cutoff
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      isRunning
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isRunning ? `Live • ${simSpeed}x` : 'Paused'}
                  </span>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sim.history}>
                      <defs>
                        <linearGradient id="moistureGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#16a34a" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#16a34a" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="#64748b" />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#64748b" unit="%" />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #d1fae5',
                          fontSize: '12px',
                        }}
                      />
                      <ReferenceLine
                        y={sim.lowThreshold}
                        stroke="#ef4444"
                        strokeDasharray="5 5"
                        label={{
                          value: `Pump ON (${sim.lowThreshold}%)`,
                          fill: '#ef4444',
                          fontSize: 11,
                          position: 'insideBottomRight',
                        }}
                      />
                      <ReferenceLine
                        y={sim.highThreshold}
                        stroke="#16a34a"
                        strokeDasharray="5 5"
                        label={{
                          value: `Pump OFF (${sim.highThreshold}%)`,
                          fill: '#15803d',
                          fontSize: 11,
                          position: 'insideTopRight',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="moisture"
                        name="Soil Moisture (%)"
                        stroke="#15803d"
                        strokeWidth={2.5}
                        fill="url(#moistureGrad)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Bottom Strip: Microclimate Readings + Recent Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
                <h2 className="font-bold text-slate-900 mb-4">Live Sensor Readings</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Thermometer className="w-4 h-4 text-emerald-700" /> Ambient Temp
                    </div>
                    <div className="mt-1.5 text-xl font-bold text-slate-900">
                      {sim.ambientTemp} °C
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-100">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Sun className="w-4 h-4 text-amber-600" /> Solar Intensity
                    </div>
                    <div className="mt-1.5 text-xl font-bold text-slate-900">
                      {sim.sunlightLux} lux
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-100">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Waves className="w-4 h-4 text-sky-600" /> Water Reservoir
                    </div>
                    <div className="mt-1.5 text-xl font-bold text-slate-900">
                      {sim.tankLevel.toFixed(0)}%
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Zap className="w-4 h-4 text-emerald-700" /> Node Voltage
                    </div>
                    <div className="mt-1.5 text-xl font-bold text-slate-900">4.96 V</div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-slate-900">Recent System Events</h2>
                  <button
                    onClick={() => setAlertsDrawerOpen(true)}
                    className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    View All ({sim.alerts.length})
                  </button>
                </div>
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {sim.alerts.slice(0, 4).map((alert) => (
                    <div
                      key={alert.id}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div
                        className={`mt-0.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                          alert.type === 'danger'
                            ? 'bg-red-500'
                            : alert.type === 'warning'
                            ? 'bg-amber-500'
                            : alert.type === 'success'
                            ? 'bg-emerald-500'
                            : 'bg-sky-500'
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-800">{alert.title}</span>
                          <span className="text-[11px] text-slate-400 shrink-0">{alert.time}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">{alert.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 3. ANALYTICS PAGE ==================== */}
        {activePage === 'analytics' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Water Usage & Conservation Analytics
              </h1>
              <p className="text-sm text-slate-500">
                Comparing closed-loop IoT soil-triggered watering against traditional campus garden
                schedules.
              </p>
            </div>

            {/* Summary KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Today&apos;s IoT Usage
                </div>
                <div className="mt-2 text-2xl font-extrabold text-slate-900">
                  {sim.dailyWaterLiters.toFixed(1)} L
                </div>
                <div className="text-xs text-slate-500 mt-1">Nursery Bed #1 (Live)</div>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Weekly Total (IoT)
                </div>
                <div className="mt-2 text-2xl font-extrabold text-emerald-700">96.5 L</div>
                <div className="text-xs text-emerald-700 mt-1">vs. 263.0 L traditional</div>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Monthly Water Saved
                </div>
                <div className="mt-2 text-2xl font-extrabold text-teal-700">682 L</div>
                <div className="text-xs text-slate-500 mt-1">64.9% efficiency gain</div>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  6-Month Savings
                </div>
                <div className="mt-2 text-2xl font-extrabold text-emerald-800">4,222 L</div>
                <div className="text-xs text-slate-500 mt-1">Zero over-watering events</div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Weekly Comparison */}
              <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
                <h2 className="font-bold text-slate-900">
                  Weekly Water Usage: Traditional vs. IoT (Litres)
                </h2>
                <p className="text-xs text-slate-500 mb-4">
                  Closed-loop watering eliminates redundant daily hosing cycles
                </p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={WEEKLY_WATER_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#64748b" />
                      <YAxis tick={{ fontSize: 12 }} stroke="#64748b" unit="L" />
                      <Tooltip />
                      <Legend />
                      <Bar
                        dataKey="traditional"
                        name="Traditional Watering (L)"
                        fill="#cbd5e1"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="iot"
                        name="IoT Smart Irrigation (L)"
                        fill="#16a34a"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Monthly Trend */}
              <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
                <h2 className="font-bold text-slate-900">
                  6-Month Consumption & Savings Trend (Litres)
                </h2>
                <p className="text-xs text-slate-500 mb-4">
                  Cumulative monthly water savings across campus garden nursery beds
                </p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={MONTHLY_TREND_DATA}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#64748b" />
                      <YAxis tick={{ fontSize: 12 }} stroke="#64748b" unit="L" />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="traditionalLiters"
                        name="Traditional (L)"
                        stroke="#94a3b8"
                        strokeWidth={2}
                      />
                      <Line
                        type="monotone"
                        dataKey="iotLiters"
                        name="IoT Smart (L)"
                        stroke="#15803d"
                        strokeWidth={3}
                      />
                      <Line
                        type="monotone"
                        dataKey="savedLiters"
                        name="Water Saved (L)"
                        stroke="#0d9488"
                        strokeWidth={2.5}
                        strokeDasharray="5 5"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 4. DEVICE STATUS PAGE ==================== */}
        {activePage === 'devices' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  Hardware & IoT Node Diagnostics
                </h1>
                <p className="text-sm text-slate-500">
                  Live component health and ESP32/Arduino API integration configuration.
                </p>
              </div>
              <button
                onClick={toggleSensorFault}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  sim.sensorFault
                    ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                    : 'bg-red-100 text-red-700 hover:bg-red-200'
                }`}
              >
                {sim.sensorFault ? 'Restore Analog Sensor' : 'Simulate Sensor Failure'}
              </button>
            </div>

            {/* 4 Core Hardware Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Hygrometer */}
              <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        sim.sensorFault
                          ? 'bg-red-100 text-red-600'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">Analog Soil Hygrometer Sensor</h3>
                      <p className="text-xs text-slate-500">Capacitive / YL-69 Probe • Pin A0</p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      sim.sensorFault
                        ? 'bg-red-100 text-red-700'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {sim.sensorFault ? 'DISCONNECTED' : 'ONLINE'}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
                  <div>
                    <div className="text-slate-500">Raw ADC</div>
                    <div className="font-mono font-bold text-slate-800">{simulatedAdc}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Calibrated</div>
                    <div className="font-bold text-slate-800">
                      {sim.sensorFault ? 'N/A' : `${sim.moisture.toFixed(1)}%`}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Supply</div>
                    <div className="font-bold text-slate-800">3.3V DC</div>
                  </div>
                </div>
              </div>

              {/* Microcontroller */}
              <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">Low-Power Microcontroller Node</h3>
                      <p className="text-xs text-slate-500">ESP32-WROOM / Arduino Uno WiFi</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    CONNECTED
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
                  <div>
                    <div className="text-slate-500">Firmware</div>
                    <div className="font-mono font-bold text-slate-800">v2.1.4</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Signal RSSI</div>
                    <div className="font-bold text-slate-800">-61 dBm</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Power Mode</div>
                    <div className="font-bold text-slate-800">Active Low-W</div>
                  </div>
                </div>
              </div>

              {/* 5V Submersible Pump */}
              <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        sim.pumpOn
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Droplets className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">5V Submersible Water Pump</h3>
                      <p className="text-xs text-slate-500">Optocoupler Relay Channel 1 • GPIO 26</p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      sim.pumpOn
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {sim.pumpOn ? 'RUNNING' : 'IDLE'}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
                  <div>
                    <div className="text-slate-500">Flow Rate</div>
                    <div className="font-bold text-slate-800">{sim.pumpOn ? '120 mL/s' : '0 mL/s'}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Current Draw</div>
                    <div className="font-bold text-slate-800">{sim.pumpOn ? '185 mA' : '0 mA'}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Reservoir</div>
                    <div className="font-bold text-slate-800">{sim.tankLevel.toFixed(0)}%</div>
                  </div>
                </div>
              </div>

              {/* IoT Communication */}
              <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                      {dataSource === 'simulated' ? (
                        <Wifi className="w-5 h-5" />
                      ) : (
                        <WifiOff className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">IoT Communication Link</h3>
                      <p className="text-xs text-slate-500">
                        {dataSource === 'simulated'
                          ? 'Simulated Telemetry Bus (Local Browser)'
                          : `${hardwareConfig.protocol} Endpoint Configured`}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                    {dataSource === 'simulated' ? 'SIMULATED' : 'STANDBY'}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
                  <div>
                    <div className="text-slate-500">Protocol</div>
                    <div className="font-bold text-slate-800">{hardwareConfig.protocol}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Latency</div>
                    <div className="font-bold text-slate-800">
                      {dataSource === 'simulated' ? '12 ms' : 'Awaiting HW'}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Format</div>
                    <div className="font-mono font-bold text-slate-800">JSON</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Hardware API / MQTT Integration Panel + Live Payload */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm space-y-4">
                <h2 className="font-bold text-slate-900">
                  Hardware Integration Bridge (ESP32 / Arduino)
                </h2>
                <p className="text-xs text-slate-600">
                  Configure your live MQTT broker or REST endpoint when connecting the physical
                  microcontroller node.
                </p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Protocol
                    </label>
                    <select
                      value={hardwareConfig.protocol}
                      onChange={(e) =>
                        setHardwareConfig({ ...hardwareConfig, protocol: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                    >
                      <option value="MQTT">MQTT (WebSockets)</option>
                      <option value="REST API">HTTP REST API</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Device ID
                    </label>
                    <input
                      type="text"
                      value={hardwareConfig.deviceId}
                      onChange={(e) =>
                        setHardwareConfig({ ...hardwareConfig, deviceId: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Broker / API Endpoint URL
                  </label>
                  <input
                    type="text"
                    value={hardwareConfig.endpoint}
                    onChange={(e) =>
                      setHardwareConfig({ ...hardwareConfig, endpoint: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    MQTT Topic / Route
                  </label>
                  <input
                    type="text"
                    value={hardwareConfig.topic}
                    onChange={(e) =>
                      setHardwareConfig({ ...hardwareConfig, topic: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              {/* Live JSON Telemetry Inspector */}
              <div className="bg-slate-900 text-emerald-300 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Live Telemetry JSON Payload
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                    {dataSource === 'simulated' ? 'SIMULATED' : 'HARDWARE'}
                  </span>
                </div>
                <pre className="text-xs font-mono leading-relaxed overflow-x-auto bg-slate-950/70 p-4 rounded-xl border border-slate-800">
{JSON.stringify(
  {
    device_id: hardwareConfig.deviceId,
    source: dataSource,
    sensor_status: sim.sensorFault ? 'FAULT_OPEN_CIRCUIT' : 'OK',
    adc_raw: simulatedAdc,
    soil_moisture_pct: sim.sensorFault ? null : sim.moisture,
    pump_5v_relay: sim.pumpOn ? 'ON' : 'OFF',
    control_mode: sim.autoMode ? 'AUTO' : 'MANUAL',
    thresholds: {
      on_below: sim.lowThreshold,
      off_at: sim.highThreshold,
    },
    reservoir_pct: sim.tankLevel,
    daily_water_liters: sim.dailyWaterLiters,
    timestamp: new Date().toISOString(),
  },
  null,
  2
)}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5. IRRIGATION CONTROL PAGE ==================== */}
        {activePage === 'control' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Closed-Loop Irrigation Control Center
              </h1>
              <p className="text-sm text-slate-500">
                Switch between Automatic closed-loop mode and Manual override, tune thresholds, or
                trigger exhibition demo scenarios.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Mode & Manual Switch */}
              <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900 text-lg">Operating Mode</h2>
                    <p className="text-xs text-slate-500">
                      Automatic mode follows hysteresis rules; Manual allows direct demonstration.
                    </p>
                  </div>
                  <button
                    onClick={toggleAutoMode}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      sim.autoMode
                        ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                        : 'bg-amber-500 text-white hover:bg-amber-600'
                    }`}
                  >
                    {sim.autoMode ? 'Mode: AUTOMATIC' : 'Mode: MANUAL'}
                  </button>
                </div>

                {/* Big Pump Status & Manual Control Button */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm ${
                        sim.pumpOn
                          ? 'bg-emerald-600 text-white animate-pulse'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      <Power className="w-7 h-7" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-500 uppercase">
                        5V Submersible Pump
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900">
                        {sim.pumpOn ? 'PUMP RUNNING' : 'PUMP STOPPED'}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Soil Moisture: <strong>{sim.sensorFault ? 'ERR' : `${sim.moisture.toFixed(1)}%`}</strong>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={toggleManualPump}
                    disabled={sim.autoMode}
                    className={`px-5 py-3 rounded-xl text-sm font-bold transition ${
                      sim.autoMode
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : sim.pumpOn
                        ? 'bg-red-600 text-white hover:bg-red-700 cursor-pointer'
                        : 'bg-emerald-700 text-white hover:bg-emerald-800 cursor-pointer'
                    }`}
                  >
                    {sim.pumpOn ? 'Turn Pump OFF' : 'Turn Pump ON'}
                  </button>
                </div>

                {sim.autoMode && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                    <strong>Closed-Loop Rule Active:</strong> Pump turns <strong>ON</strong> when
                    soil moisture drops below <strong>{sim.lowThreshold}%</strong> and turns{' '}
                    <strong>OFF</strong> once moisture reaches <strong>{sim.highThreshold}%</strong>
                    . Switch to Manual mode to override the pump directly.
                  </p>
                )}

                {/* Threshold & Safety Sliders */}
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-700">Auto-Start Threshold (Dry Trigger)</span>
                      <span className="text-red-600">{sim.lowThreshold}%</span>
                    </div>
                    <input
                      type="range"
                      min="15"
                      max="45"
                      value={sim.lowThreshold}
                      onChange={(e) =>
                        setSim((p) => ({
                          ...p,
                          lowThreshold: Math.min(Number(e.target.value), p.highThreshold - 10),
                        }))
                      }
                      className="w-full accent-emerald-700"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-700">Auto-Stop Threshold (Healthy Target)</span>
                      <span className="text-emerald-700">{sim.highThreshold}%</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="85"
                      value={sim.highThreshold}
                      onChange={(e) =>
                        setSim((p) => ({
                          ...p,
                          highThreshold: Math.max(Number(e.target.value), p.lowThreshold + 10),
                        }))
                      }
                      className="w-full accent-emerald-700"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-700">Max Pump Runtime</span>
                        <span>{sim.maxRuntimeSec}s</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="60"
                        value={sim.maxRuntimeSec}
                        onChange={(e) =>
                          setSim((p) => ({ ...p, maxRuntimeSec: Number(e.target.value) }))
                        }
                        className="w-full accent-emerald-700"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-700">Cooldown Delay</span>
                        <span>{sim.cooldownSec}s</span>
                      </div>
                      <input
                        type="range"
                        min="4"
                        max="30"
                        value={sim.cooldownSec}
                        onChange={(e) =>
                          setSim((p) => ({ ...p, cooldownSec: Number(e.target.value) }))
                        }
                        className="w-full accent-emerald-700"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Exhibition Demo Simulator */}
              <div className="lg:col-span-6 bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm space-y-5">
                <div>
                  <h2 className="font-bold text-slate-900 text-lg">
                    Exhibition Fault & Scenario Simulator
                  </h2>
                  <p className="text-xs text-slate-500">
                    Use these one-click test scenarios while presenting to judges to prove safety
                    interlocks work in real time.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={triggerDrySpell}
                    className="p-4 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-left transition cursor-pointer"
                  >
                    <div className="font-bold text-sm text-amber-900">1. Trigger Dry Soil</div>
                    <div className="text-xs text-amber-800 mt-1">
                      Drops moisture to 22% so automatic watering starts immediately.
                    </div>
                  </button>

                  <button
                    onClick={toggleSensorFault}
                    className="p-4 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-left transition cursor-pointer"
                  >
                    <div className="font-bold text-sm text-red-900">
                      2. {sim.sensorFault ? 'Restore Sensor' : 'Simulate Sensor Failure'}
                    </div>
                    <div className="text-xs text-red-800 mt-1">
                      Tests fail-safe pump cutoff if the analog hygrometer disconnects.
                    </div>
                  </button>

                  <button
                    onClick={triggerLowTank}
                    className="p-4 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 text-left transition cursor-pointer"
                  >
                    <div className="font-bold text-sm text-orange-900">3. Low Water Tank (9%)</div>
                    <div className="text-xs text-orange-800 mt-1">
                      Demonstrates dry-run protection locking the 5V submersible pump.
                    </div>
                  </button>

                  <button
                    onClick={refillTank}
                    className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-left transition cursor-pointer"
                  >
                    <div className="font-bold text-sm text-emerald-900">4. Refill Water Tank</div>
                    <div className="text-xs text-emerald-800 mt-1">
                      Restores reservoir level to 96% and clears low-water lock.
                    </div>
                  </button>
                </div>

                {/* Active Interlocks Status */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2.5 text-xs">
                  <div className="font-bold text-slate-800 uppercase tracking-wider">
                    Safety Interlock Status
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Runtime Guard ({sim.maxRuntimeSec}s max)</span>
                    <span className="font-bold text-emerald-700">
                      {sim.pumpRuntime}s / {sim.maxRuntimeSec}s
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Cooldown Protection</span>
                    <span className="font-bold text-slate-800">
                      {sim.cooldownRemaining > 0 ? `${sim.cooldownRemaining}s Active` : 'Ready'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Dry-Run Reservoir Lock (&le;10%)</span>
                    <span
                      className={`font-bold ${
                        sim.tankLevel <= 10 ? 'text-red-600' : 'text-emerald-700'
                      }`}
                    >
                      {sim.tankLevel <= 10 ? 'ENGAGED' : `OK (${sim.tankLevel.toFixed(0)}%)`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Sensor Health Watchdog</span>
                    <span
                      className={`font-bold ${
                        sim.sensorFault ? 'text-red-600' : 'text-emerald-700'
                      }`}
                    >
                      {sim.sensorFault ? 'FAULT DETECTED' : 'HEALTHY'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 6. ABOUT PROJECT PAGE ==================== */}
        {activePage === 'about' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-8 border border-emerald-100 shadow-sm">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold mb-3">
                <Sprout className="w-3.5 h-3.5" /> Project Documentation
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                IoT-Based Soil Moisture Tracking System for Campus Gardens
              </h1>
              <p className="mt-3 text-slate-600 leading-relaxed">
                <strong>Problem Statement:</strong> Pair an analog soil hygrometer sensor with a
                low-power microcontroller node deployed in an open campus nursery bed. Program a
                closed-loop watering system that triggers a small 5V submersible water pump only
                when soil hydration values drop below a predefined 30% threshold, cutting down on
                daily water wastage.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm space-y-3">
                <h2 className="font-bold text-slate-900 text-lg">Closed-Loop Working Principle</h2>
                <ol className="list-decimal list-inside space-y-2 text-sm text-slate-600">
                  <li>
                    The <strong>analog soil hygrometer</strong> continuously measures soil moisture
                    voltage and feeds it to the microcontroller ADC pin.
                  </li>
                  <li>
                    The microcontroller converts raw ADC values into calibrated moisture percentage
                    (0–100%) and publishes JSON telemetry via Wi-Fi / MQTT.
                  </li>
                  <li>
                    <strong>Hysteresis Decision Rule:</strong> If moisture falls{' '}
                    <strong>below 30%</strong>, the relay energizes the{' '}
                    <strong>5V submersible pump</strong>.
                  </li>
                  <li>
                    Once soil hydration reaches <strong>60%</strong>, the pump shuts OFF
                    automatically and enters cooldown protection.
                  </li>
                  <li>
                    Safety watchdogs halt the pump immediately on max runtime limits, low water
                    supply, or analog sensor failure.
                  </li>
                </ol>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-sm space-y-3">
                <h2 className="font-bold text-slate-900 text-lg">Hardware & Software Stack</h2>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
                    <div className="font-bold text-emerald-900">Hardware Layer</div>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                      <li>• Analog Soil Hygrometer Sensor</li>
                      <li>• ESP32 / Arduino Microcontroller</li>
                      <li>• 5V Submersible Water Pump</li>
                      <li>• 5V Single-Channel Relay Module</li>
                    </ul>
                  </div>
                  <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-100">
                    <div className="font-bold text-teal-900">Web & Telemetry Stack</div>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                      <li>• React.js + Vite Frontend</li>
                      <li>• Tailwind CSS Modern UI</li>
                      <li>• Recharts Live Telemetry Graphs</li>
                      <li>• MQTT / REST JSON Ready</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* SLIDE-OVER ALERTS DRAWER */}
      {alertsDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-700" />
                <h3 className="font-bold text-slate-900">System Alerts & Logs</h3>
              </div>
              <button
                onClick={() => setAlertsDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {sim.alerts.map((a) => (
                <div
                  key={a.id}
                  className={`p-3.5 rounded-xl border text-xs ${
                    a.type === 'danger'
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : a.type === 'warning'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : a.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-sky-50 border-sky-200 text-sky-900'
                  }`}
                >
                  <div className="flex justify-between font-bold mb-1">
                    <span>{a.title}</span>
                    <span className="opacity-70">{a.time}</span>
                  </div>
                  <p className="opacity-90">{a.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-emerald-100 bg-white/80 py-4 text-center text-xs text-slate-500">
        VerdantSense IoT • Closed-Loop Soil Moisture Tracking System for Campus Gardens •{' '}
        {dataSource === 'simulated' ? 'Running Simulated Sensor Engine' : 'Hardware API Mode'}
      </footer>
    </div>
  );
}