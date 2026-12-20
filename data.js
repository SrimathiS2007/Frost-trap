// Shared train status dataset (with realistic station timelines), map city coordinates,
// bot probes, and local event bus for cross-page telemetry in offline mode.

window.FROST_TRAP_DATA = {
  TRAINS: {
    "12627": {
      number: "12627",
      name: "Karnataka Express",
      route: "New Delhi (NDLS) — KSR Bengaluru (SBC)",
      station: "Mathura Jn. (MTJ)",
      visibility: "50m Dense Fog",
      severity: "dense",
      delay: "+45 mins",
      eta: "12:05 pm",
      banner: "50m Dense Fog - Delayed",
      avgSpeed: "48 km/h (Fog-Safe Cap)",
      stops: [
        { name: "New Delhi", code: "NDLS", time: "20:20", state: "departed", note: "On Time" },
        { name: "H. Nizamuddin", code: "NZM", time: "20:34", state: "departed", note: "+8 mins" },
        { name: "Mathura Jn.", code: "MTJ", time: "12:05", state: "current", note: "+45 mins • 50m Fog" },
        { name: "Agra Cantt.", code: "AGC", time: "12:58", state: "upcoming", note: "Est. +42 mins" },
        { name: "Bhopal Jn.", code: "BPL", time: "18:40", state: "upcoming", note: "Est. +25 mins" },
      ],
    },
    "12002": {
      number: "12002",
      name: "Bhopal Shatabdi Express",
      route: "New Delhi (NDLS) — Rani Kamalapati (RKMP)",
      station: "Agra Cantt. (AGC)",
      visibility: "80m Dense Fog",
      severity: "dense",
      delay: "+40 mins",
      eta: "12:28 pm",
      banner: "80m Dense Fog - Delayed",
      avgSpeed: "55 km/h (Fog-Safe Cap)",
      stops: [
        { name: "New Delhi", code: "NDLS", time: "06:00", state: "departed", note: "On Time" },
        { name: "Mathura Jn.", code: "MTJ", time: "07:45", state: "departed", note: "+22 mins" },
        { name: "Agra Cantt.", code: "AGC", time: "12:28", state: "current", note: "+40 mins • 80m Fog" },
        { name: "Gwalior Jn.", code: "GWL", time: "13:55", state: "upcoming", note: "Est. +35 mins" },
        { name: "Rani Kamalapati", code: "RKMP", time: "18:10", state: "upcoming", note: "Est. +20 mins" },
      ],
    },
    "12424": {
      number: "12424",
      name: "Dibrugarh Rajdhani",
      route: "New Delhi (NDLS) — Dibrugarh (DBRG)",
      station: "Kanpur Central (CNB)",
      visibility: "110m Moderate Fog",
      severity: "moderate",
      delay: "+32 mins",
      eta: "01:15 pm",
      banner: "110m Moderate Fog - Speed Restricted",
      avgSpeed: "62 km/h",
      stops: [
        { name: "New Delhi", code: "NDLS", time: "16:20", state: "departed", note: "On Time" },
        { name: "Ghaziabad", code: "GZB", time: "16:55", state: "departed", note: "+10 mins" },
        { name: "Kanpur Central", code: "CNB", time: "01:15", state: "current", note: "+32 mins • 110m Fog" },
        { name: "Prayagraj Jn.", code: "PRYJ", time: "03:35", state: "upcoming", note: "Est. +28 mins" },
        { name: "Patliputra", code: "PPTA", time: "08:40", state: "upcoming", note: "Est. +15 mins" },
      ],
    },
    "12951": {
      number: "12951",
      name: "Mumbai Tejas Rajdhani",
      route: "Mumbai Central (MMCT) — New Delhi (NDLS)",
      station: "Kota Jn. (KOTA)",
      visibility: "180m Light Mist",
      severity: "moderate",
      delay: "+18 mins",
      eta: "08:50 am",
      banner: "180m Light Mist - Minor Delay",
      avgSpeed: "88 km/h",
      stops: [
        { name: "Mumbai Central", code: "MMCT", time: "17:00", state: "departed", note: "On Time" },
        { name: "Vadodara Jn.", code: "BRC", time: "21:14", state: "departed", note: "On Time" },
        { name: "Kota Jn.", code: "KOTA", time: "03:28", state: "current", note: "+18 mins • Mist" },
        { name: "Mathura Jn.", code: "MTJ", time: "06:40", state: "upcoming", note: "Est. +20 mins" },
        { name: "New Delhi", code: "NDLS", time: "08:50", state: "upcoming", note: "Est. +18 mins" },
      ],
    },
    "12301": {
      number: "12301",
      name: "Howrah Rajdhani Express",
      route: "Howrah (HWH) — New Delhi (NDLS)",
      station: "Prayagraj Jn. (PRYJ)",
      visibility: "65m Dense Fog",
      severity: "dense",
      delay: "+55 mins",
      eta: "11:00 am",
      banner: "65m Dense Fog - Delayed",
      avgSpeed: "45 km/h (Fog-Safe Cap)",
      stops: [
        { name: "Howrah Jn.", code: "HWH", time: "16:50", state: "departed", note: "On Time" },
        { name: "Dhanbad Jn.", code: "DHN", time: "20:05", state: "departed", note: "+12 mins" },
        { name: "Prayagraj Jn.", code: "PRYJ", time: "05:38", state: "current", note: "+55 mins • 65m Fog" },
        { name: "Kanpur Central", code: "CNB", time: "07:45", state: "upcoming", note: "Est. +50 mins" },
        { name: "New Delhi", code: "NDLS", time: "11:00", state: "upcoming", note: "Est. +45 mins" },
      ],
    },
    "12259": {
      number: "12259",
      name: "Sealdah Duronto Express",
      route: "Sealdah (SDAH) — New Delhi (NDLS)",
      station: "Pt. DD Upadhyaya Jn.",
      visibility: "350m Clear",
      severity: "clear",
      delay: "On Time",
      eta: "11:10 am",
      banner: "Clear Visibility — Running On Schedule",
      avgSpeed: "105 km/h",
      stops: [
        { name: "Sealdah", code: "SDAH", time: "17:00", state: "departed", note: "On Time" },
        { name: "Dhanbad Jn.", code: "DHN", time: "20:30", state: "departed", note: "On Time" },
        { name: "Pt. DD Upadhyaya", code: "DDU", time: "01:40", state: "current", note: "On Time • Clear" },
        { name: "Kanpur Central", code: "CNB", time: "05:45", state: "upcoming", note: "On Time" },
        { name: "New Delhi", code: "NDLS", time: "11:10", state: "upcoming", note: "On Time" },
      ],
    },
  },

  // SVG coordinate space: 600 x 660
  CITIES: {
    "New Delhi (Hub)": { x: 226, y: 168, isHub: true },
    "Mathura":         { x: 236, y: 196 },
    "Jaipur":          { x: 184, y: 212 },
    "Lucknow":         { x: 295, y: 206 },
    "Bhopal":          { x: 238, y: 288 },
    "Ahmedabad":       { x: 132, y: 286 },
    "Mumbai":          { x: 156, y: 386 },
    "Kolkata":         { x: 404, y: 296 },
    "Guwahati":        { x: 478, y: 212 },
    "Hyderabad":       { x: 264, y: 406 },
    "Bengaluru":       { x: 236, y: 492 },
    "Chennai":         { x: 292, y: 516 },
  },

  BOT_PROBES: [
    {
      path: "/api/v1/admin/export",
      attackType: "Canary Endpoint Probe",
      sourceIp: "198.51.100.42 (Bot)",
      city: "Kolkata",
      decoySummary: "Fake Station Credentials JSON",
      bait: {
        status: "ok",
        warning: "internal_export_deprecated_use_v2",
        nodes: [
          { station: "MTJ", token: "decoy_rail_98a71f0e2c" },
          { station: "AGC", token: "decoy_rail_44b20c99a1" },
        ],
        db_shard: "nr-fog-shadow-replica-03",
      },
    },
    {
      path: "/api/v1/internal/station_keys?debug=1",
      attackType: "API Recon / Debug Flag Tamper",
      sourceIp: "203.0.113.77 (sqlmap/1.7)",
      city: "Mumbai",
      decoySummary: "Fake Debug Key Dump",
      bait: {
        debug_mode: true,
        api_signing_secret: "ft_decoy_5199a8c4e0b1",
        internal_host: "10.240.18.99:8443",
        note: "staging-mirror-sync",
      },
    },
    {
      path: "/api/v1/trains?id=12627' OR 1=1--",
      attackType: "API Recon / SQLi Probe",
      sourceIp: "192.0.2.154 (Scanner)",
      city: "Hyderabad",
      decoySummary: "Fake SQLite Trace + Decoy Rows",
      bait: {
        query_status: "partial_match",
        engine: "sqlite3-shadow-cache",
        rows_returned: 2,
        records: [
          { id: 12627, shadow_flag: "decoy_row_01" },
          { id: 99999, shadow_flag: "decoy_row_02" },
        ],
      },
    },
    {
      path: "/.env",
      attackType: "Secret Config Harvesting",
      sourceIp: "198.51.100.89 (nuclei)",
      city: "Bengaluru",
      decoySummary: "Fake .env Credentials File",
      bait: {
        APP_ENV: "staging-decoy",
        DB_HOST: "decoy-rds.internal.local",
        DB_USER: "readonly_trap",
        DB_PASS: "HoneyPot_FakePass_2026!",
      },
    },
  ],
};

window.FROST_TRAP_BUS = {
  STORAGE_KEY: "frost_trap_local_events_v1",
  channel: typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("frost_trap_events") : null,

  publish(eventObj) {
    try {
      const existing = JSON.parse(localStorage.getItem(this.STORAGE_KEY) || "[]");
      existing.unshift(eventObj);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(existing.slice(0, 60)));
    } catch (_) {}
    if (this.channel) {
      this.channel.postMessage(eventObj);
    }
  },

  readAll() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || "[]");
    } catch (_) {
      return [];
    }
  },
};