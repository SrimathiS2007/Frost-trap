// Frost Trap SOC Command Center (soc.html)
(function () {
  const { CITIES, BOT_PROBES, TRAINS } = window.FROST_TRAP_DATA;
  const { API_BASE_URL, POLL_INTERVAL_MS, BASE_OFFSETS } = window.FROST_TRAP_CONFIG;
  const bus = window.FROST_TRAP_BUS;

  const kpiTotal = document.getElementById("kpiTotalRequests");
  const kpiTrapped = document.getElementById("kpiTrappedThreats");
  const kpiSns = document.getElementById("kpiSnsAlerts");
  const modePill = document.getElementById("connectionModePill");
  const terminalFeed = document.getElementById("terminalFeed");
  const mapContainer = document.getElementById("mapContainer");
  const indiaSvg = document.querySelector(".india-svg");
  const canvas = document.getElementById("threatMapCanvas");
  const ctx = canvas.getContext("2d");
  const nodeLabelsWrap = document.getElementById("mapNodeLabels");

  const tiAttackType = document.getElementById("tiAttackType");
  const tiSource = document.getElementById("tiSource");
  const tiTarget = document.getElementById("tiTarget");
  const tiDecoy = document.getElementById("tiDecoy");
  const tiSnsStatus = document.getElementById("tiSnsStatus");

  const btnRush = document.getElementById("btnSimulateRush");
  const btnBot = document.getElementById("btnSimulateBot");
  const viewBaitBtn = document.getElementById("viewBaitBtn");
  const baitModal = document.getElementById("baitModal");
  const closeBaitModal = document.getElementById("closeBaitModal");
  const baitJsonPreview = document.getElementById("baitJsonPreview");

  const nonHubCities = Object.keys(CITIES).filter((c) => !CITIES[c].isHub);
  const trainIds = Object.keys(TRAINS);

  let totalRequests = BASE_OFFSETS.totalRequests;
  let trappedThreats = BASE_OFFSETS.trappedThreats;
  let snsAlerts = BASE_OFFSETS.snsAlerts;
  let seenEventIds = new Set();
  let activeArcs = [];
  let activePulses = [];
  // In live mode there is no bait until a real trap response is captured
  let latestBaitPayload = API_BASE_URL ? null : BOT_PROBES[0].bait;

  if (API_BASE_URL) {
    modePill.textContent = "MODE: LIVE AWS";
    modePill.classList.add("live-aws");
  } else {
    modePill.textContent = "MODE: LOCAL DEMO";
  }

  function updateKpis() {
    kpiTotal.textContent = totalRequests.toLocaleString();
    kpiTrapped.textContent = trappedThreats.toLocaleString();
    kpiSns.textContent = snsAlerts.toLocaleString();
  }

  function svgToCanvasPoint(svgX, svgY) {
    const containerRect = mapContainer.getBoundingClientRect();
    const svgRect = indiaSvg.getBoundingClientRect();
    const scaleX = svgRect.width / 600;
    const scaleY = svgRect.height / 660;
    const offsetX = svgRect.left - containerRect.left;
    const offsetY = svgRect.top - containerRect.top;
    return {
      x: offsetX + svgX * scaleX,
      y: offsetY + svgY * scaleY,
    };
  }

  function resizeCanvasAndLabels() {
    const rect = mapContainer.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    nodeLabelsWrap.innerHTML = "";
    Object.entries(CITIES).forEach(([name, coords]) => {
      const pt = svgToCanvasPoint(coords.x, coords.y);
      const el = document.createElement("span");
      el.className = "city-label" + (coords.isHub ? " hub" : "");
      el.style.left = pt.x + "px";
      el.style.top = pt.y + "px";
      el.textContent = name;
      nodeLabelsWrap.appendChild(el);
    });
  }

  function spawnArc(cityName, isTrapped) {
    const sourceCity = CITIES[cityName] ? cityName : nonHubCities[Math.floor(Math.random() * nonHubCities.length)];
    const hubCity = "New Delhi (Hub)";
    activeArcs.push({
      fromName: sourceCity,
      toName: hubCity,
      isTrapped,
      progress: 0,
      speed: isTrapped ? 0.026 : 0.019,
      alpha: 1,
    });
    activePulses.push({
      cityName: sourceCity,
      isTrapped,
      radius: 3,
      alpha: 0.95,
    });
  }

  function appendLogLine(evt) {
    const isTrapped = evt.status === "TRAPPED";
    const row = document.createElement("div");
    row.className = "log-line " + (isTrapped ? "trapped" : "safe");

    const timeStr = new Date(evt.timestamp || Date.now()).toLocaleTimeString([], {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const tag = isTrapped
      ? `<span class="log-tag-trapped">[TRAP]</span>`
      : `<span class="log-tag-safe">[SAFE]</span>`;

    const extra = isTrapped
      ? `${evt.attack_type || "Trap Hit"} • ${evt.sns_sent ? "Email Sent" : "Cooldown"}`
      : `Passenger (${evt.city || "India"}) • 0 Emails`;

    row.innerHTML = `
      ${tag} ${evt.method || "GET"} ${evt.path || "/api/v1/trains"}
      <span class="log-meta">${timeStr} • ${extra}</span>
    `;

    terminalFeed.prepend(row);
    while (terminalFeed.children.length > 30) {
      terminalFeed.removeChild(terminalFeed.lastChild);
    }
  }

  function updateThreatCard(evt) {
    tiAttackType.textContent = evt.attack_type || "Trap Hit";
    tiSource.textContent = evt.source_ip || "--";
    tiTarget.textContent = evt.path || "--";
    tiDecoy.textContent = evt.decoy_served || "--";
    tiSnsStatus.textContent = evt.sns_sent
      ? "Email Sent (0 False Alarms)"
      : "Cooldown Active (No Spam)";

    if (evt.bait) latestBaitPayload = evt.bait;
  }

  function processEvent(evt, countInKpis = true) {
    if (evt.request_id && seenEventIds.has(evt.request_id)) return;
    if (evt.request_id) seenEventIds.add(evt.request_id);

    const isTrapped = evt.status === "TRAPPED";
    if (countInKpis) {
      totalRequests += 1;
      if (isTrapped) trappedThreats += 1;
      if (isTrapped && evt.sns_sent) snsAlerts += 1;
      updateKpis();
    }

    appendLogLine(evt);
    spawnArc(evt.city || nonHubCities[Math.floor(Math.random() * nonHubCities.length)], isTrapped);

    if (isTrapped) {
      updateThreatCard(evt);
    }
  }

  function renderFrame() {
    const rect = mapContainer.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);

    Object.entries(CITIES).forEach(([, coords]) => {
      const pt = svgToCanvasPoint(coords.x, coords.y);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, coords.isHub ? 5.5 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = coords.isHub ? "#34D399" : "#38BDF8";
      ctx.shadowColor = coords.isHub ? "#10B981" : "#22D3EE";
      ctx.shadowBlur = coords.isHub ? 14 : 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    for (let i = activePulses.length - 1; i >= 0; i--) {
      const p = activePulses[i];
      const pt = svgToCanvasPoint(CITIES[p.cityName].x, CITIES[p.cityName].y);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, p.radius, 0, Math.PI * 2);
      ctx.strokeStyle = p.isTrapped
        ? `rgba(244, 63, 94, ${p.alpha})`
        : `rgba(34, 211, 238, ${p.alpha})`;
      ctx.lineWidth = p.isTrapped ? 2 : 1.4;
      ctx.stroke();
      p.radius += 0.55;
      p.alpha -= 0.02;
      if (p.alpha <= 0) activePulses.splice(i, 1);
    }

    for (let i = activeArcs.length - 1; i >= 0; i--) {
      const arc = activeArcs[i];
      const start = svgToCanvasPoint(CITIES[arc.fromName].x, CITIES[arc.fromName].y);
      const end = svgToCanvasPoint(CITIES[arc.toName].x, CITIES[arc.toName].y);
      const ctrlX = (start.x + end.x) / 2 + (start.y > end.y ? 35 : -35);
      const ctrlY = Math.min(start.y, end.y) - 55;

      const t = Math.min(1, arc.progress);
      const curX = (1 - t) * (1 - t) * start.x + 2 * (1 - t) * t * ctrlX + t * t * end.x;
      const curY = (1 - t) * (1 - t) * start.y + 2 * (1 - t) * t * ctrlY + t * t * end.y;

      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, curX, curY);
      ctx.strokeStyle = arc.isTrapped
        ? `rgba(244, 63, 94, ${arc.alpha})`
        : `rgba(34, 211, 238, ${arc.alpha})`;
      ctx.lineWidth = arc.isTrapped ? 2.4 : 1.6;
      ctx.shadowColor = arc.isTrapped ? "#F43F5E" : "#22D3EE";
      ctx.shadowBlur = arc.isTrapped ? 14 : 9;
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (arc.progress < 1) {
        ctx.beginPath();
        ctx.arc(curX, curY, arc.isTrapped ? 4 : 2.8, 0, Math.PI * 2);
        ctx.fillStyle = arc.isTrapped ? "#FFE4E6" : "#E0F2FE";
        ctx.fill();
        arc.progress += arc.speed;
      } else {
        if (arc.alpha === 1) {
          activePulses.push({
            cityName: arc.toName,
            isTrapped: arc.isTrapped,
            radius: 4,
            alpha: 0.9,
          });
        }
        arc.alpha -= 0.015;
        if (arc.alpha <= 0) activeArcs.splice(i, 1);
      }
    }

    requestAnimationFrame(renderFrame);
  }

  async function simulatePassengerRush() {
    for (let i = 0; i < 8; i++) {
      setTimeout(async () => {
        const trainId = trainIds[Math.floor(Math.random() * trainIds.length)];
        const city = nonHubCities[Math.floor(Math.random() * nonHubCities.length)];
        const path = `/api/v1/trains?id=${trainId}`;

        if (API_BASE_URL) {
          try {
            await fetch(`${API_BASE_URL}${path}`, {
              headers: { "X-Client-City": city },
            });
          } catch (err) {
            console.warn("Live rush request failed:", err);
          }
        } else {
          processEvent({
            request_id: "rush_" + Date.now() + "_" + i + "_" + Math.random(),
            timestamp: new Date().toISOString(),
            status: "SAFE",
            method: "GET",
            path,
            city,
            source_ip: "103.21.58." + (20 + i * 7),
            sns_sent: false,
          });
        }
      }, i * 160);
    }
    if (API_BASE_URL) setTimeout(pollLiveAwsLogs, 900);
  }

  async function simulateBotRecon() {
    for (let i = 0; i < 3; i++) {
      setTimeout(async () => {
        const probe = BOT_PROBES[(Math.floor(Math.random() * BOT_PROBES.length) + i) % BOT_PROBES.length];

        if (API_BASE_URL) {
          try {
            const res = await fetch(`${API_BASE_URL}${probe.path}`, {
              headers: {
                "X-Client-City": probe.city,
                "X-FrostTrap-Sim": "bot",
              },
            });
            const data = await res.json().catch(() => null);
            if (data) latestBaitPayload = data;
          } catch (err) {
            console.warn("Live bot recon call failed:", err);
          }
        } else {
          processEvent({
            request_id: "bot_" + Date.now() + "_" + i + "_" + Math.random(),
            timestamp: new Date().toISOString(),
            status: "TRAPPED",
            method: "GET",
            path: probe.path,
            city: probe.city,
            source_ip: probe.sourceIp,
            attack_type: probe.attackType,
            decoy_served: probe.decoySummary,
            bait: probe.bait,
            sns_sent: i === 0,
          });
        }
      }, i * 260);
    }
    if (API_BASE_URL) setTimeout(pollLiveAwsLogs, 1100);
  }

  async function pollLiveAwsLogs() {
    if (!API_BASE_URL) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/logs`);
      if (!res.ok) return;
      const payload = await res.json();

      if (payload.counts) {
        totalRequests = BASE_OFFSETS.totalRequests + (payload.counts.total_requests || 0);
        trappedThreats = BASE_OFFSETS.trappedThreats + (payload.counts.trapped_threats || 0);
        snsAlerts = BASE_OFFSETS.snsAlerts + (payload.counts.sns_alerts_sent || 0);
        updateKpis();
      }

      const items = (payload.logs || []).slice().reverse();
      items.forEach((item) => processEvent(item, false));
    } catch (err) {
      console.warn("Polling AWS logs failed:", err);
    }
  }

  if (bus.channel) {
    bus.channel.onmessage = (msg) => {
      if (!API_BASE_URL && msg.data) processEvent(msg.data, true);
    };
  }

  window.addEventListener("storage", (e) => {
    if (!API_BASE_URL && e.key === bus.STORAGE_KEY && e.newValue) {
      try {
        const list = JSON.parse(e.newValue);
        if (list[0]) processEvent(list[0], true);
      } catch (_) {}
    }
  });

  viewBaitBtn.addEventListener("click", () => {
    baitJsonPreview.textContent = latestBaitPayload
      ? JSON.stringify(latestBaitPayload, null, 2)
      : "No fake data captured yet.\nClick SIMULATE BOT RECON (or open /.env on the API URL) and try again.";
    baitModal.classList.remove("hidden");
  });
  closeBaitModal.addEventListener("click", () => baitModal.classList.add("hidden"));
  baitModal.addEventListener("click", (e) => {
    if (e.target === baitModal) baitModal.classList.add("hidden");
  });

  btnRush.addEventListener("click", simulatePassengerRush);
  btnBot.addEventListener("click", simulateBotRecon);

  function seedInitialFeed() {
    if (API_BASE_URL) return; // live mode: show only real events
    const stored = bus.readAll().slice(0, 6).reverse();
    stored.forEach((evt) => processEvent(evt, false));
  }

  window.addEventListener("resize", resizeCanvasAndLabels);
  updateKpis();
  resizeCanvasAndLabels();
  seedInitialFeed();
  renderFrame();

  if (API_BASE_URL) {
    pollLiveAwsLogs();
    setInterval(pollLiveAwsLogs, POLL_INTERVAL_MS);
  }
})();