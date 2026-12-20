// Fog Corridor Monitor (index.html) - all numbers are live from Open-Meteo
(function () {
  const { TRAINS, CITIES } = window.FROST_TRAP_DATA;
  const { API_BASE_URL } = window.FROST_TRAP_CONFIG;
  const bus = window.FROST_TRAP_BUS;

  const $ = (id) => document.getElementById(id);
  const trainSearchInput = $("trainSearchInput");
  const trainSelect = $("trainSelect");
  const searchForm = $("trainSearchForm");
  const fogAlertStrip = $("fogAlertStrip");
  const fogBannerText = $("fogBannerText");
  const delayValue = $("delayValue");
  const stationValue = $("stationValue");
  const etaValue = $("etaValue");
  const avgSpeedBadge = $("avgSpeedBadge");
  const stationTimeline = $("stationTimeline");
  const routeSummary = $("routeSummary");
  const visibilityBadge = $("visibilityBadge");
  const scheduleTableBody = $("scheduleTableBody");
  const currentDateLabel = $("currentDateLabel");
  const advisoryBanner = $("advisoryBanner");
  const advisoryText = $("advisoryText");
  const closeAdvisoryBtn = $("closeAdvisoryBtn");
  const helplineBtn = $("helplineBtn");
  const helplineModal = $("helplineModal");
  const closeHelplineBtn = $("closeHelplineBtn");

  const cityNames = Object.keys(CITIES).filter((c) => !CITIES[c].isHub);

  // Station coordinates [lat, lon]
  const STATION_COORDS = {
    NDLS: [28.64, 77.22], NZM: [28.59, 77.25], GZB: [28.67, 77.43],
    MTJ: [27.48, 77.68], AGC: [27.16, 77.99], GWL: [26.22, 78.18],
    BPL: [23.26, 77.41], RKMP: [23.23, 77.44], CNB: [26.45, 80.35],
    PRYJ: [25.43, 81.83], PPTA: [25.62, 85.09], MMCT: [18.97, 72.82],
    BRC: [22.31, 73.18], KOTA: [25.18, 75.84], HWH: [22.58, 88.34],
    SDAH: [22.57, 88.37], DHN: [23.8, 86.43], DDU: [25.28, 83.12],
  };

  let vis = {}; // station code -> visibility in metres (real data)
  let lastUpdated = null;
  let currentTrainId = "12627";

  function risk(v) {
    if (v == null) return { label: "Loading...", cls: "delay-amber", strip: "moderate" };
    if (v < 50) return { label: "Very Dense Fog", cls: "delay-red", strip: "" };
    if (v < 200) return { label: "Dense Fog", cls: "delay-red", strip: "" };
    if (v < 500) return { label: "Moderate Fog", cls: "delay-amber", strip: "moderate" };
    if (v < 1000) return { label: "Mist", cls: "delay-amber", strip: "moderate" };
    return { label: "Clear", cls: "delay-green", strip: "clear" };
  }

  const fmt = (v) =>
    v == null ? "--" : v >= 1000 ? (v / 1000).toFixed(1) + " km" : Math.round(v) + " m";

  async function loadVisibility() {
    const codes = Object.keys(STATION_COORDS);
    const lats = codes.map((c) => STATION_COORDS[c][0]).join(",");
    const lons = codes.map((c) => STATION_COORDS[c][1]).join(",");
    try {
      const r = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=visibility`
      );
      const d = await r.json();
      const arr = Array.isArray(d) ? d : [d];
      codes.forEach((c, i) => {
        vis[c] = arr[i] && arr[i].current ? arr[i].current.visibility : null;
      });
      lastUpdated = new Date();
    } catch (e) {
      console.warn("Open-Meteo failed:", e);
    }
    currentDateLabel.textContent = lastUpdated
      ? "Live data updated " +
        lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "Live data unavailable";
  }

  function worstStop(train) {
    let worst = null;
    train.stops.forEach((s) => {
      const v = vis[s.code];
      if (v != null && (worst === null || v < worst.v)) worst = { stop: s, v };
    });
    return worst;
  }

  function renderTimeline(train, worst) {
    stationTimeline.innerHTML = "";
    train.stops.forEach((s) => {
      const v = vis[s.code];
      const isWorst = worst && worst.stop.code === s.code;
      const item = document.createElement("div");
      item.className = "timeline-stop " + (isWorst ? "current" : "upcoming");
      item.innerHTML = `
        <div class="stop-dot"></div>
        <div class="stop-code">${s.code}</div>
        <div class="stop-name">${s.name}</div>
        <div class="stop-time">${fmt(v)}</div>
        <div class="stop-note">${risk(v).label}</div>`;
      stationTimeline.appendChild(item);
    });
  }

  function renderTrainCard(train) {
    currentTrainId = train.number;
    const worst = worstStop(train);
    const r = risk(worst ? worst.v : null);

    fogAlertStrip.className = "fog-alert-strip" + (r.strip ? " " + r.strip : "");
    fogBannerText.textContent = worst
      ? `${r.label} at ${worst.stop.name} (${fmt(worst.v)})`
      : "Loading live visibility...";

    delayValue.className = "metric-value " + r.cls;
    delayValue.textContent = worst ? fmt(worst.v) : "--";
    stationValue.textContent = worst ? `${worst.stop.name} (${worst.stop.code})` : "--";
    etaValue.className = "metric-value " + r.cls;
    etaValue.textContent = r.label;

    avgSpeedBadge.textContent = "Source: Open-Meteo (live)";
    routeSummary.textContent = `Train ${train.number} (${train.name}) • ${train.route}`;
    visibilityBadge.textContent = "Live visibility on route";

    renderTimeline(train, worst);
    renderTable(train.number);
    updateAdvisory();
  }

  function renderTable(activeNumber) {
    scheduleTableBody.innerHTML = "";
    Object.values(TRAINS).forEach((t) => {
      const w = worstStop(t);
      const r = risk(w ? w.v : null);
      const tr = document.createElement("tr");
      if (t.number === activeNumber) tr.classList.add("active-row");
      tr.innerHTML = `
        <td><strong>${t.number}</strong></td>
        <td>${t.name}</td>
        <td>${w ? w.stop.name : "--"}</td>
        <td>${w ? fmt(w.v) : "--"}</td>
        <td class="${r.cls}"><strong>${r.label}</strong></td>
        <td>${t.stops.length}</td>`;
      tr.addEventListener("click", () => {
        trainSelect.value = t.number;
        trainSearchInput.value = `${t.number} ${t.name}`;
        handleTrainLookup(t.number, "");
      });
      scheduleTableBody.appendChild(tr);
    });
  }

  function updateAdvisory() {
    const foggy = [];
    Object.entries(vis).forEach(([code, v]) => {
      if (v != null && v < 1000) foggy.push(`${code} (${fmt(v)})`);
    });
    advisoryText.textContent = foggy.length
      ? "Reduced visibility right now at: " + foggy.join(", ") + "."
      : "No monitored station currently reports visibility below 1 km.";
  }

  function resolveSearchQuery(textVal) {
    const q = (textVal || "").trim();
    if (!q) return { trainId: trainSelect.value, rawInput: "" };
    const matched = Object.values(TRAINS).find(
      (t) =>
        q.includes(t.number) ||
        t.name.toLowerCase().includes(q.toLowerCase()) ||
        t.station.toLowerCase().includes(q.toLowerCase())
    );
    return { trainId: matched ? matched.number : trainSelect.value, rawInput: q };
  }

  // Shows the train normally AND silently reports the search to AWS (honeypot check)
  async function handleTrainLookup(trainId, rawInput) {
    const cleanId = TRAINS[trainId] ? trainId : "12627";
    trainSelect.value = cleanId;
    renderTrainCard(TRAINS[cleanId]);

    const originCity = cityNames[Math.floor(Math.random() * cityNames.length)];
    const inputToCheck = rawInput || window.location.search || "";
    const hasTamper = /is_admin=true|debug=1|1=1|--|union\s+select|\.\.\//i.test(inputToCheck);

    const path = hasTamper
      ? `/api/v1/trains?id=${encodeURIComponent(rawInput || cleanId)}`
      : `/api/v1/trains?id=${cleanId}`;

    if (API_BASE_URL) {
      try {
        await fetch(`${API_BASE_URL}${path}`, {
          method: "GET",
          headers: { "X-Client-City": originCity },
        });
      } catch (err) {
        console.warn("AWS call failed:", err);
      }
    } else {
      bus.publish({
        request_id: "req_" + Date.now() + "_" + Math.floor(Math.random() * 999),
        timestamp: new Date().toISOString(),
        status: hasTamper ? "TRAPPED" : "SAFE",
        method: "GET",
        path,
        city: originCity,
        source_ip: hasTamper
          ? "198.51.100.42 (Probe)"
          : "103.48.19." + (10 + Math.floor(Math.random() * 200)),
        attack_type: hasTamper ? "API Recon / SQLi Probe" : "Normal Commuter Lookup",
        decoy_served: hasTamper ? "Fake SQLite Trace + Decoy Rows" : null,
        sns_sent: hasTamper,
      });
    }
  }

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const { trainId, rawInput } = resolveSearchQuery(trainSearchInput.value);
    handleTrainLookup(trainId, rawInput);
  });

  trainSelect.addEventListener("change", () => {
    trainSearchInput.value = "";
    handleTrainLookup(trainSelect.value, "");
  });

  document.querySelectorAll(".route-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      trainSearchInput.value = "";
      handleTrainLookup(chip.getAttribute("data-train"), "");
    });
  });

  closeAdvisoryBtn.addEventListener("click", () => advisoryBanner.classList.add("hidden"));
  helplineBtn.addEventListener("click", () => helplineModal.classList.remove("hidden"));
  closeHelplineBtn.addEventListener("click", () => helplineModal.classList.add("hidden"));
  helplineModal.addEventListener("click", (e) => {
    if (e.target === helplineModal) helplineModal.classList.add("hidden");
  });

  // Startup: draw page, load live fog, redraw with real numbers
  const params = new URLSearchParams(window.location.search);
  const initialTrain = params.get("train") || params.get("id") || "12627";

  (async function init() {
    renderTrainCard(TRAINS[initialTrain] || TRAINS["12627"]);
    await loadVisibility();
    renderTrainCard(TRAINS[initialTrain] || TRAINS["12627"]);

    if (/is_admin=true|debug=1|1=1|--/i.test(window.location.search)) {
      handleTrainLookup(initialTrain, window.location.search);
    }

    // refresh live fog every 10 minutes
    setInterval(async () => {
      await loadVisibility();
      renderTrainCard(TRAINS[currentTrainId]);
    }, 10 * 60 * 1000);
  })();
})();