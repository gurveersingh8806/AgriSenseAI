import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Bell,
  Check,
  ChevronDown,
  Cloud,
  CloudRain,
  Droplets,
  MapPin,
  Menu,
  Search,
  Settings,
  Sprout,
  Sun,
  Thermometer,
  TriangleAlert,
  Wind,
} from "lucide-react";
import "./style.css";

const seed = [
  { time: "06:00", actual: 39, projected: 39 },
  { time: "08:00", actual: 38, projected: 38 },
  { time: "10:00", actual: 36, projected: 37 },
  { time: "12:00", actual: 34, projected: 36 },
  { time: "14:00", actual: 33, projected: 35 },
  { time: "16:00", actual: 32, projected: 34 },
  { time: "18:00", actual: null, projected: 33 },
  { time: "20:00", actual: null, projected: 32 },
  { time: "22:00", actual: null, projected: 31 },
];
const cropProfiles = [
  { keys: ["rice", "paddy"], name: "Rice", trigger: 45, upper: 50 },
  { keys: ["wheat"], name: "Wheat", trigger: 35, upper: 43 },
  { keys: ["maize", "corn"], name: "Maize", trigger: 38, upper: 46 },
  { keys: ["cotton"], name: "Cotton", trigger: 35, upper: 43 },
  { keys: ["tomato"], name: "Tomato", trigger: 40, upper: 48 },
  { keys: ["sugarcane", "sugar cane"], name: "Sugarcane", trigger: 42, upper: 50 },
  { keys: ["groundnut", "peanut"], name: "Groundnut", trigger: 34, upper: 42 },
  { keys: ["millet", "sorghum", "bajra", "jowar"], name: "Millet / sorghum", trigger: 30, upper: 38 },
];
function getRainOutlook(weather) {
  const times = weather?.hourly?.time;
  const amounts = weather?.hourly?.precipitation;
  const probabilities = weather?.hourly?.precipitation_probability;
  const currentTime = weather?.current?.time;
  if (!times || !amounts || !probabilities || !currentTime) return null;
  const start = times.findIndex((time) => time >= currentTime);
  if (start < 0) return null;
  const nextTimes = times.slice(start, start + 6);
  const nextAmounts = amounts.slice(start, start + 6);
  const nextProbabilities = probabilities.slice(start, start + 6);
  const totalMm = nextAmounts.reduce((sum, value) => sum + (value || 0), 0);
  const chance = Math.max(0, ...nextProbabilities.map((value) => value || 0));
  const firstWet = nextAmounts.findIndex((value) => value >= 0.2);
  return { mm: Math.round(totalMm * 10) / 10, chance, firstWet, firstWetAt: firstWet >= 0 ? nextTimes[firstWet] : null };
}
const stress = [
  { day: "Today", risk: 24 },
  { day: "Tue", risk: 30 },
  { day: "Wed", risk: 42 },
  { day: "Thu", risk: 58 },
  { day: "Fri", risk: 64 },
  { day: "Sat", risk: 48 },
  { day: "Sun", risk: 35 },
];
function App() {
  const [place, setPlace] = useState("Pune, India"),
    [query, setQuery] = useState("Pune, India"),
    [weather, setWeather] = useState(null),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState(""),
    [moisture, setMoisture] = useState(32),
    [crop, setCrop] = useState(""),
    [soil, setSoil] = useState(null),
    [soilBusy, setSoilBusy] = useState(false),
    [soilError, setSoilError] = useState(""),
    [demo, setDemo] = useState(true),
    [fault, setFault] = useState(false),
    [updated, setUpdated] = useState("Just now");
  const cropProfile = cropProfiles.find((profile) => profile.keys.some((key) => crop.trim().toLowerCase().includes(key))) || { name: crop.trim() || "General crop", trigger: 35, upper: 43, generic: true };
  const rainOutlook = getRainOutlook(weather);
  const moistureSeries = useMemo(
    () =>
      seed.map((p, i) => {
        const actual = i < 5 ? p.actual : i === 5 ? moisture : null;
        // Demo scenario: drier starting soil produces a faster projected decline.
        const dryingRate = Math.max(0.6, Math.min(2.8, 0.8 + (42 - moisture) * 0.075));
        const hoursAhead = Math.max(0, i - 5);
        const projected =
          i >= 5
            ? Math.max(8, Math.round(moisture - hoursAhead * dryingRate))
            : null;
        return { ...p, actual, projected };
      }),
    [moisture],
  );
  const stress = useMemo(() => {
    const first = Math.max(
      5,
      Math.min(95, Math.round(22 + (cropProfile.trigger - moisture) * 2)),
    );
    return [
      { day: "Today", risk: first },
      { day: "Tue", risk: Math.min(98, first + 6) },
      { day: "Wed", risk: Math.min(98, first + 15) },
      { day: "Thu", risk: Math.min(98, first + 25) },
      { day: "Fri", risk: Math.min(98, first + 31) },
      { day: "Sat", risk: Math.min(98, first + 19) },
      { day: "Sun", risk: Math.min(98, first + 10) },
    ];
  }, [moisture, cropProfile.trigger]);
  const rainChance = rainOutlook?.chance ?? 0;
  const rainMm = rainOutlook?.mm ?? 0;
  const substantialRain = rainChance >= 60 && rainMm >= 5;
  const usefulRain = rainChance >= 50 && rainMm >= 1;
  const lightRain = rainChance >= 50 && rainMm >= 0.2;
  const firstRainTime = rainOutlook?.firstWetAt?.slice(11) || null;
  const rainPlanText = !rainOutlook
    ? "Hourly rain forecast unavailable."
    : rainMm < 0.2
      ? "No measurable rain forecast in the next 6 hours."
      : substantialRain
        ? `${rainMm.toFixed(1)} mm is forecast over 6 hours (peak hourly chance ${rainChance}%). Hold irrigation and recheck after rain${firstRainTime ? `, first expected around ${firstRainTime} local time` : ""}.`
        : usefulRain
          ? `${rainMm.toFixed(1)} mm is forecast over 6 hours (peak hourly chance ${rainChance}%). Delay watering and recheck after rain${firstRainTime ? `, first expected around ${firstRainTime} local time` : ""}.`
          : lightRain
            ? `${rainMm.toFixed(1)} mm of light rain is forecast over 6 hours (peak hourly chance ${rainChance}%). It may not meet the crop’s water need; recheck soil${firstRainTime ? ` around ${firstRainTime}` : ""}.`
            : `${rainMm.toFixed(1)} mm is forecast, but rain confidence is low (peak hourly chance ${rainChance}%); do not rely on it alone.`;
  const recommend = moisture < cropProfile.trigger
    ? substantialRain ? "Hold irrigation — rain likely" : usefulRain ? "Delay and recheck" : lightRain ? "Light rain — recheck soil" : "Irrigate soon"
    : moisture <= cropProfile.upper ? "Within crop target range" : "Soil moisture is healthy";
  const fetchWeather = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setBusy(true);
    setErr("");
    try {
      const g = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`,
      );
      if (!g.ok) throw Error("Location search failed");
      const gj = await g.json();
      if (!gj.results?.length)
        throw Error("Location not found. Try a nearby city or district.");
      const p = gj.results[0];
      const w = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&hourly=precipitation,precipitation_probability&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`,
      );
      if (!w.ok) throw Error("Weather service unavailable");
      const d = await w.json();
      setWeather({ current: d.current, daily: d.daily, hourly: d.hourly });
      setPlace(`${p.name}${p.admin1 ? `, ${p.admin1}` : ""}, ${p.country}`);
      setUpdated("Updated just now");
      setSoilBusy(true);
      setSoilError("");
      setSoil(null);
      try {
        const soilUrl = new URL("https://pixelgust.com/v1/soil");
        soilUrl.searchParams.set("lon", p.longitude);
        soilUrl.searchParams.set("lat", p.latitude);
        const sr = await fetch(soilUrl);
        if (!sr.ok) throw Error("The soil estimate service is temporarily unavailable.");
        const sd = await sr.json();
        const parts = {
          clay: sd?.soil?.clay?.["0-5cm"],
          sand: sd?.soil?.sand?.["0-5cm"],
          silt: sd?.soil?.silt?.["0-5cm"],
        };
        if (Object.values(parts).some((value) => value == null)) throw Error("No soil estimate was returned for this point.");
        const top = Object.entries(parts).sort((a, b) => b[1] - a[1])[0][0];
        setSoil({ parts, texture: top === "clay" ? "Clay-dominant" : top === "sand" ? "Sand-dominant" : "Silt-dominant", distanceM: sd?.pixel?.distance_m, nearest: sd?.pixel?.nearest, provider: sd?.source?.provider || "ISRIC SoilGrids" });
      } catch (soilEx) {
        setSoilError(soilEx.message || "Soil lookup failed.");
      } finally {
        setSoilBusy(false);
      }
    } catch (ex) {
      setErr(ex.message + " Check your internet connection and try again.");
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    fetchWeather();
  }, []);
  const days = weather?.daily?.time
    ?.slice(0, 5)
    .map((date, i) => ({
      day: new Date(date + "T12:00:00").toLocaleDateString("en", {
        weekday: "short",
      }),
      high: weather.daily.temperature_2m_max[i],
      low: weather.daily.temperature_2m_min[i],
      rain: weather.daily.precipitation_probability_max[i],
    })) || [
    { day: "Mon", high: 29, low: 19, rain: 10 },
    { day: "Tue", high: 30, low: 20, rain: 5 },
    { day: "Wed", high: 28, low: 19, rain: 25 },
    { day: "Thu", high: 27, low: 18, rain: 45 },
    { day: "Fri", high: 29, low: 19, rain: 20 },
  ];
  return (
    <>
      <header className="top">
        <div className="brand">
          <span className="brand-mark">
            <Sprout size={21} />
          </span>
          <span>
            AgriSense<span className="brand-ai"> AI</span>
          </span>
        </div>
        <nav>
          <a className="active">Overview</a>
          <a>Field insights</a>
          <a>Sensor network</a>
        </nav>
        <div className="top-right">
          <span className="live">
            <i /> Demo mode
          </span>
          <button className="icon-btn" aria-label="Notifications">
            <Bell size={18} />
            <b>2</b>
          </button>
          <div className="avatar">F</div>
          <span className="profile">
            Farm dashboard <ChevronDown size={14} />
          </span>
        </div>
      </header>
      <main>
        <section className="welcome">
          <div>
            <div className="eyebrow">
              <span className="pulse" /> SMART FARMING, MADE SIMPLE
            </div>
            <h1>
              Good morning, Farmer <span>👋</span>
            </h1>
            <p>Here’s what’s happening with your field today.</p>
          </div>
          <div className="date-chip">
            MONDAY, 16 NOVEMBER <span>·</span> FIELD 01
          </div>
        </section>
        <section className="searchbar">
          <div className="loc-label">
            <MapPin size={17} />
            <span>FIELD LOCATION</span>
          </div>
          <form onSubmit={fetchWeather}>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter city, district or location"
            />
            <button disabled={busy}>
              <Search size={16} />
              {busy ? "Loading…" : "Update location"}
            </button>
          </form>
          <span className="place">
            <MapPin size={14} />
            {place}
          </span>
          <label className="crop-control">
            <span>CROP</span>
            <input value={crop} onChange={(e) => setCrop(e.target.value)} placeholder="e.g. rice, wheat, maize" />
          </label>
        </section>
        {err && (
          <div className="error">
            <TriangleAlert size={16} />
            {err}
          </div>
        )}
        <section className="metrics">
          <article className="metric weather-main">
            <div className="metric-top">
              <span>LOCAL WEATHER</span>
              <Cloud size={18} />
            </div>
            <div className="weather-row">
              <div>
                <strong>{weather?.current?.temperature_2m ?? "28"}°</strong>
                <small>
                  Feels like{" "}
                  {weather?.current?.temperature_2m
                    ? Math.round(weather.current.temperature_2m + 1)
                    : "30"}
                  °
                </small>
              </div>
              <div className="sun-icon">
                <Sun size={35} />
              </div>
              <div className="condition">
                Partly cloudy
                <br />
                <small>Today’s conditions</small>
              </div>
            </div>
            <div className="metric-bottom">
              <span>
                <Droplets size={14} />
                {weather?.current?.relative_humidity_2m ?? 62}% humidity
              </span>
              <span>
                <CloudRain size={14} />
                {weather?.current?.precipitation ?? 0} mm rain
              </span>
              <span>
                <Wind size={14} />
                {weather?.current?.wind_speed_10m ?? 12} km/h
              </span>
            </div>
          </article>
          <article className="metric">
            <div className="metric-top">
              <span>SOIL MOISTURE</span>
              <Droplets size={18} />
            </div>
            <div className="value-row">
              <strong>
                {moisture}
                <small>%</small>
              </strong>
              <span className={`tag ${moisture < cropProfile.trigger ? "warn" : "pale"}`}>
                {moisture < cropProfile.trigger ? "Below target" : moisture <= cropProfile.upper ? "In target" : "Above target"}
              </span>
            </div>
            <div className="meter">
              <i style={{ width: `${moisture}%` }} />
            </div>
            <div className="metric-note">
              Crop target: {cropProfile.trigger}–{cropProfile.upper}%
            </div>
          </article>
          <article className="metric">
            <div className="metric-top">
              <span>IRRIGATION STATUS</span>
              <Activity size={18} />
            </div>
            <div className="status-line">
              <span className="status-dot" />
              <strong>{recommend}</strong>
            </div>
            <p className="recommend-copy">
              {moisture < cropProfile.trigger
                ? `${cropProfile.name} is below its ${cropProfile.trigger}% demo trigger. ${rainPlanText}`
                : `Using the ${cropProfile.name} demo target and local rain forecast.`}
            </p>
            <div className="tag-line">
              <span className="tag pale">Rule-based estimate</span>
              <span className="metric-note">{updated}</span>
            </div>
          </article>
        </section>
        <section className="grid-main">
          <article className="card chart-card">
            <div className="card-head">
              <div>
                <div className="card-kicker">
                  FIELD 01 <span>•</span> LIVE MONITORING
                </div>
                <h2>Soil moisture</h2>
                <p>Demo readings and a moisture-based projection</p>
              </div>
              <div className="chart-actions">
                <span className="period">
                  Today <ChevronDown size={13} />
                </span>
                <span className="legend">
                  <i className="leg actual" /> Actual{" "}
                  <i className="leg projected" /> Projected
                </span>
              </div>
            </div>
            <div className="soil-chart">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={moistureSeries}
                  margin={{ top: 12, right: 12, bottom: 0, left: -16 }}
                >
                  <defs>
                    <linearGradient
                      id="moistureFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#40916c"
                        stopOpacity={0.22}
                      />
                      <stop offset="100%" stopColor="#40916c" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#edf0ed" vertical={false} />
                  <XAxis
                    dataKey="time"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#89918b", fontSize: 11 }}
                    dy={10}
                  />
                  <YAxis
                    domain={[5, 60]}
                    ticks={[10, 20, 30, 40, 50, 60]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#89918b", fontSize: 11 }}
                    tickFormatter={(x) => `${x}%`}
                  />
                  <ReferenceArea
                    y1={cropProfile.trigger}
                    y2={cropProfile.upper}
                    fill="#eaf4e9"
                    fillOpacity={0.8}
                    ifOverflow="hidden"
                  />
                  <ReferenceLine
                    y={35}
                    stroke="#75a77e"
                    strokeDasharray="3 4"
                    label={{
                      value: `Trigger ${cropProfile.trigger}%`,
                      position: "insideTopRight",
                      fill: "#63856a",
                      fontSize: 9,
                    }}
                  />
                  <Tooltip
                    formatter={(v) =>
                      v == null ? ["—", ""] : [`${v}%`, "Moisture"]
                    }
                  />
                  <Area
                    dataKey="actual"
                    type="monotone"
                    stroke="none"
                    fill="url(#moistureFill)"
                    connectNulls={false}
                  />
                  <Line
                    dataKey="actual"
                    type="monotone"
                    stroke="#28734f"
                    strokeWidth={3}
                    dot={{
                      r: 3,
                      fill: "#fff",
                      stroke: "#28734f",
                      strokeWidth: 2,
                    }}
                    connectNulls={false}
                  />
                  <Line
                    dataKey="projected"
                    type="monotone"
                    stroke="#96a69a"
                    strokeWidth={2}
                    strokeDasharray="5 6"
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-foot">
              <span>
                <span className="foot-dot" /> Simulated demo readings ·
                projection changes with moisture
              </span>
              <button
                onClick={() =>
                  setMoisture(Math.max(10, Math.min(60, moisture - 1)))
                }
              >
                −
              </button>
              <input
                aria-label="Edit demo soil moisture"
                type="range"
                min="10"
                max="60"
                value={moisture}
                onChange={(e) => setMoisture(+e.target.value)}
              />
              <button
                onClick={() =>
                  setMoisture(Math.max(10, Math.min(60, moisture + 1)))
                }
              >
                +
              </button>
              <b>{moisture}%</b>
            </div>
          </article>
          <article className="card recommendation">
            <div className="card-kicker">SMART RECOMMENDATION</div>
            <div className="rec-icon">
              <Droplets size={21} />
            </div>
            <h2>
              {moisture < cropProfile.trigger
                ? substantialRain ? "Hold watering — rain likely" : usefulRain ? "Wait and recheck after rain" : lightRain ? "Light rain — monitor soil" : "Irrigation recommended"
                : moisture <= cropProfile.upper ? "Within crop target range" : "No irrigation needed"}
            </h2>
            <p>
              {cropProfile.generic && crop.trim() ? `No crop profile for “${crop.trim()}”; using a general demo threshold. ` : `${cropProfile.name} profile. `}
              {moisture < cropProfile.trigger
                ? `Moisture is below the ${cropProfile.trigger}% demo trigger. ${rainPlanText}`
                : moisture <= cropProfile.upper
                  ? `Moisture is in the ${cropProfile.trigger}–${cropProfile.upper}% demo target band. Keep monitoring.`
                  : `Moisture is above the ${cropProfile.upper}% demo band. No watering is suggested now.`}
            </p>
            <div className="rec-info">
              <span>Suggested duration</span>
              <b>{moisture < cropProfile.trigger ? substantialRain || usefulRain ? "Recheck after rain" : lightRain ? "Recheck in 2 hours" : "Within 6 hours" : "Recheck in 4 hours"}</b>
            </div>
            <div className="rec-info">
                <span>Rain in next 6 hours</span>
              <b>
                {!rainOutlook
                  ? "Forecast unavailable"
                  : `${rainMm.toFixed(1)} mm · peak ${rainChance}%`}
              </b>
            </div>
            <div className="rec-disclaimer">
              <Activity size={14} /> Demo thresholds · sensor and crop stage not calibrated
            </div>
          </article>
        </section>
        <section className="grid-bottom">
          <article className="card soil-card">
            <div className="card-head compact">
              <div>
                <div className="card-kicker">LOCATION-BASED ESTIMATE</div>
                <h2>Soil texture</h2>
              </div>
              <span className="tag pale">PixelGust · SoilGrids</span>
            </div>
            {soilBusy ? <p className="soil-message">Looking up soil near {place}…</p> : soil ? <>
              <div className="soil-type">{soil.texture}</div>
              <div className="soil-bars">{[["Clay", soil.parts.clay], ["Sand", soil.parts.sand], ["Silt", soil.parts.silt]].map(([name, value]) => <div className="soil-bar-row" key={name}><span>{name}</span><i><b style={{ width: `${value}%` }} /></i><strong>{value}%</strong></div>)}</div>
              <p className="soil-message">Estimated 0–5 cm topsoil · {soil.nearest && soil.distanceM ? `nearest map point ${soil.distanceM >= 1000 ? `${(soil.distanceM / 1000).toFixed(1)} km` : `${Math.round(soil.distanceM)} m`} away · ` : ""}{soil.provider}. Not a field test.</p>
            </> : <>
              <div className="soil-type soil-muted">{soilError ? "Estimate unavailable" : "Enter a location"}</div>
              <p className="soil-message">{soilError || "Soil texture will be looked up when a location is selected."}</p>
            </>}
          </article>
          <article className="card forecast-card">
            <div className="card-head compact">
              <div>
                <div className="card-kicker">NEXT 5 DAYS</div>
                <h2>Weather forecast</h2>
              </div>
              <span className="tag pale">Open-Meteo</span>
            </div>
            <div className="forecast-list">
              {days.map((d, i) => (
                <div className="forecast-day" key={i}>
                  <span>{d.day}</span>
                  {i === 0 ? (
                    <Sun size={18} className="sun-text" />
                  ) : d.rain > 30 ? (
                    <CloudRain size={18} className="rain-text" />
                  ) : (
                    <Cloud size={18} className="cloud-text" />
                  )}
                  <b>
                    {Math.round(d.high)}° <small>{Math.round(d.low)}°</small>
                  </b>
                  <span className="rain-prob">
                    <Droplets size={12} />
                    {d.rain}%
                  </span>
                </div>
              ))}
            </div>
            <div className="forecast-note">
              <Thermometer size={14} /> Live forecast for {place}
            </div>
          </article>
          <article className="card stress-card">
            <div className="card-head compact">
              <div>
                <div className="card-kicker">
                  FIELD 01 <span>•</span> OUTLOOK
                </div>
                <h2>Water stress risk</h2>
              </div>
              <span className="risk-label">
                <i /> Demo estimate
              </span>
            </div>
            <div className="stress-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stress}
                  margin={{ top: 10, right: 8, left: -24, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="#e7b65c"
                        stopOpacity={0.25}
                      />
                      <stop offset="100%" stopColor="#e7b65c" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#edf0ed" vertical={false} />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#89918b", fontSize: 10 }}
                  />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip formatter={(v) => [`${v}%`, "Demo risk"]} />
                  <Area
                    dataKey="risk"
                    type="monotone"
                    stroke="#d7a646"
                    fill="url(#riskFill)"
                    strokeWidth={2}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="stress-caption">
              <span>Outlook responds to demo moisture</span>
              <span>7-day estimate</span>
            </div>
          </article>
          <article className="card sensor-card">
            <div className="card-head compact">
              <div>
                <div className="card-kicker">DEVICE STATUS</div>
                <h2>Sensor health</h2>
              </div>
              <button className="settings" aria-label="Sensor settings">
                <Settings size={16} />
              </button>
            </div>
            <div className="sensor-state">
              <span className={`sensor-check ${fault ? "fault" : ""}`}>
                {fault ? <TriangleAlert size={16} /> : <Check size={16} />}
              </span>
              <div>
                <b>{fault ? "Connection fault" : "Demo sensor active"}</b>
                <small>
                  {fault
                    ? "No signal · example fault"
                    : "Simulated · no hardware connected"}
                </small>
              </div>
            </div>
            <div className="sensor-detail">
              <span>
                Last reading <b>2 min ago</b>
              </span>
              <span>
                Battery <b>—</b>
              </span>
              <span>
                Signal <b>—</b>
              </span>
            </div>
            <button className="fault-btn" onClick={() => setFault(!fault)}>
              {fault ? "Clear example fault" : "Simulate sensor fault"}
            </button>
          </article>
        </section>
        <footer>
          <span>
            © 2026 AgriSense AI <b>·</b> College mini-project demo
          </span>
          <span>
            <i className="footer-dot" /> Weather{" "}
            {weather ? "connected" : "sample view"} <b>·</b> Sensors simulated
          </span>
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
