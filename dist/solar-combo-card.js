/* Solar Combo Card 0.18.1 - https://github.com/deltamike66/solar-combo-card - MIT */
const VERSION = "0.18.1";

const ENTITA = {
  pv1_power: "sensor.{p}_{inv}_pv1_power",
  pv1_voltage: "sensor.{p}_{inv}_pv1_voltage",
  pv1_current: "sensor.{p}_{inv}_pv1_current",
  pv2_power: "sensor.{p}_{inv}_pv2_power",
  pv2_voltage: "sensor.{p}_{inv}_pv2_voltage",
  pv2_current: "sensor.{p}_{inv}_pv2_current",
  pv_power: "sensor.{p}_{inv}_pv1_2_power",
  inverter_mode: "sensor.{p}_{inv}_operation_mode",
  inverter_temp: "sensor.{p}_{inv}_temperature",
  room_temp: "sensor.{p}_temperatura_locale_inverter",
  load_power: "sensor.{p}_{inv}_output_active_power",
  load_voltage: "sensor.{p}_{inv}_output_effective_voltage",
  battery_soc: "sensor.{p}_bms_state_of_charge",
  battery_power: "sensor.{p}_bms_potenza",
  battery_voltage: "sensor.{p}_bms_tensione_totale",
  battery_current: "sensor.{p}_bms_corrente",
  cell_min: "sensor.{p}_bms_cella_minima",
  cell_max: "sensor.{p}_bms_cella_massima",
  cell_delta: "sensor.{p}_bms_delta_celle",
  bms_alarms: "sensor.{p}_bms_allarmi",
  inverter_fault: "sensor.{p}_{inv}_fault",
  inverter_warning: "sensor.{p}_{inv}_warning",
  charger_power: "sensor.{p}_r4850g2_output_power",
  charger_voltage: "sensor.{p}_r4850g2_output_voltage",
  charger_current: "sensor.{p}_r4850g2_output_current",
  charger_switch: "switch.{p}_caricabatteria",
  charger_standby: "switch.{p}_r4850g2_standby",
  charge_auto: "switch.{p}_gestione_automatica_carica",
  charge_state: "sensor.{p}_stato_gestione_carica",
  grid_power: "sensor.{p}_r4850g2_input_power",
  grid_voltage: "sensor.{p}_r4850g2_input_voltage",
  inverter_grid_power: "sensor.{p}_{inv}_mains_power",
  inverter_grid_voltage: "sensor.{p}_{inv}_ac_mains_voltage",
  charger_temp_in: "sensor.{p}_r4850g2_input_temperature",
  charger_temp_out: "sensor.{p}_r4850g2_output_temperature",
  charge_start: "number.{p}_carica_avvio_sotto_cella_min",
  charge_stop: "number.{p}_carica_stop_sopra_cella_min",
  charge_confirm: "number.{p}_carica_conferma_avvio",
  charge_min_ah: "number.{p}_carica_ah_minimi",
  charge_voltage: "number.{p}_carica_tensione_caricabatteria",
  charge_voltage_r48: "number.{p}_carica_tensione_r4850g2",
  charge_current: "number.{p}_carica_corrente_r4850g2",
  charge_margin: "number.{p}_carica_margine_sul_consumo",
  full_charge_days: "number.{p}_carica_completa_ogni_giorni",
  charged_ah: "sensor.{p}_carica_ah_caricati",
  charge_current_req: "sensor.{p}_carica_corrente_richiesta",
  cell_max_charge: "sensor.{p}_soglia_cella_max_carica",
  cell_max_protection: "sensor.{p}_soglia_cella_max_protezione",
  days_since_full: "sensor.{p}_giorni_dall_ultima_carica_completa",
  inverter_battery_power: null,
  exhaust_fan: null,
  energy_pv: "sensor.{p}_fv_giorno",
  energy_load: "sensor.{p}_casa_giorno",
  energy_grid: "sensor.{p}_rete_giorno",
  energy_battery_in: "sensor.{p}_batteria_carica_giorno",
};

const OGGI = [
  ["Prodotta FV", "energy_pv", "var(--scc-solare)"],
  ["In casa", "energy_load", "var(--scc-casa)"],
  ["Dalla rete", "energy_grid", "var(--scc-rete)"],
  ["In batteria", "energy_battery_in", "var(--scc-batteria)"],
];

const SOGLIA_W = 10;

const TENSIONE_RETE_V = 100;

const DUR_BASE = 1.5;
const FONDO_SCALA_W = 500;
const VELOCITA_MAX = 6;

const L = 60;
const NODI = {
  pv1: { x: 70, y: 90, disegno: "pannello" },
  pv2: { x: 190, y: 90, disegno: "pannello" },
  inverter: { x: 130, y: 200, disegno: "inverter" },
  casa: { x: 340, y: 200, disegno: "casa" },
  batteria: { x: 130, y: 310, disegno: "batteria" },
  r4850: { x: 270, y: 310, disegno: "raddrizzatore" },
  rete: { x: 390, y: 310, disegno: "traliccio" },
};

const ESTRATTORE = { x: 84, y: 258 };
const DISEGNO_ESTRATTORE = `
  <rect class="cornice" x="-12" y="-12" width="24" height="24" rx="5"></rect>
  <g class="pale">
    <ellipse cx="0" cy="-5.2" rx="2.7" ry="4.8"></ellipse>
    <ellipse cx="0" cy="-5.2" rx="2.7" ry="4.8" transform="rotate(120)"></ellipse>
    <ellipse cx="0" cy="-5.2" rx="2.7" ry="4.8" transform="rotate(240)"></ellipse>
  </g>
  <circle class="mozzo" r="2"></circle>`;

const FV_BOX = { x: 96, y: 129, w: 68, h: 22 };

const FLUSSI = {
  pv1: { d: "M 70 116 C 70 134, 80 140, 96 140", colore: "var(--scc-solare)" },
  pv2: { d: "M 190 116 C 190 134, 180 140, 164 140", colore: "var(--scc-solare)" },
  fv: { d: "M 130 151 L 130 175", colore: "var(--scc-solare)" },
  casa: { d: "M 149 200 L 318 200", colore: "var(--scc-casa)" },
  batteria: { d: "M 130 225 L 130 288", colore: "var(--scc-batteria)" },
  r4850: { d: "M 245 310 L 152 310", colore: "var(--scc-caricatore)" },
  rete: { d: "M 381 310 L 295 310", colore: "var(--scc-rete)" },
  inv_rete: { d: "M 410 297 L 430 297 L 430 146 L 300 146 L 300 186 L 151 186", colore: "var(--scc-rete)" },
};

const DISEGNI = {
  pannello: `
    <g class="sole">
      <circle cx="51" cy="9" r="5" fill="#ffc107"/>
      <path d="M51 1v2.5M51 15v2.5M43 9h2.5M56.5 9H59M45.3 3.3l1.8 1.8M54.9 12.9l1.8 1.8M45.3 14.7l1.8-1.8M54.9 5.1l1.8-1.8"
            stroke="#ffc107" stroke-width="1.6" stroke-linecap="round"/>
    </g>
    <path d="M30 44v11M21 56h18" stroke="#78909c" stroke-width="3" stroke-linecap="round"/>
    <polygon points="9,16 47,16 55,44 3,44" fill="#1e5aa8" stroke="#0d3b75" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M18.5 16L16 44M28 16L29 44M37.5 16L42 44M6 25.3h44.7M4.5 34.7h47.8"
          stroke="#8fb8ec" stroke-width="0.9"/>
    <polygon points="11,18 22,18 12,30 7,30" fill="#fff" opacity=".18"/>`,
  inverter: `
    <rect x="11" y="5" width="38" height="50" rx="4" fill="#eceff1" stroke="#607d8b" stroke-width="1.8"/>
    <rect x="16" y="11" width="28" height="17" rx="2" fill="#263238"/>
    <path d="M18 19.5c2.5-7 5-7 7.5 0s5 7 7.5 0 5-7 7.5 0" fill="none" stroke="#4fc3f7" stroke-width="1.6"/>
    <circle cx="20" cy="35" r="2.2" fill="#66bb6a"/>
    <circle cx="27" cy="35" r="2.2" fill="#ffca28"/>
    <circle cx="34" cy="35" r="2.2" fill="#ef5350"/>
    <path d="M17 44h26M17 48h26" stroke="#b0bec5" stroke-width="1.6" stroke-linecap="round"/>`,
  casa: `
    <g class="sole-casa">
      <path d="M47 1.5v3.5M47 25v3.5M33.5 15H37M57 15h2.5M37.5 5.5l2.5 2.5M54 22l2.5 2.5M37.5 24.5L40 22M54 8l2.5-2.5"
            stroke="#ffb300" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="47" cy="15" r="8" fill="#ffc107"/>
      <circle cx="44.6" cy="12.6" r="3.2" fill="#ffe082" opacity=".7"/>
    </g>
    <g class="rete-casa">
      <path d="M6.5 0.8L1.8 27M6.5 0.8L11.2 27M0.8 5.2h11.4M1.8 10.4h9.4M3.6 5.2l5.8 5.2M9.4 5.2l-5.8 5.2M2.9 17h7.2M2.4 17l7.6 8M10.6 17l-7.6 8"
            fill="none" stroke="#607d8b" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="0.9" cy="6.3" r="0.9" fill="#78909c"/><circle cx="12.1" cy="6.3" r="0.9" fill="#78909c"/>
    </g>
    <g class="batt-casa">
      <rect x="6.5" y="4" width="5" height="2.6" rx="0.8" fill="#2e7d32"/>
      <rect x="3" y="6.3" width="12" height="19" rx="2.2" fill="#43a047" stroke="#2e7d32" stroke-width="1.2"/>
      <rect x="5.2" y="8.6" width="7.6" height="3.4" rx="0.8" fill="#a5d6a7"/>
      <rect x="5.2" y="13.2" width="7.6" height="3.4" rx="0.8" fill="#a5d6a7"/>
      <path d="M10 17.6l-3 4.4h2.4l-0.8 3.2 3.2-4.6h-2.4z" fill="#fff"/>
    </g>
    <path d="M3 55.5h54" stroke="#90a4ae" stroke-width="1.5" stroke-linecap="round"/>
    <rect x="38" y="35" width="16" height="20.5" fill="#dfe4e7" stroke="#607d8b" stroke-width="1.3"/>
    <rect x="36" y="31.5" width="20" height="4" rx="0.8" fill="#455a64"/>
    <rect x="41" y="40" width="10" height="15.5" fill="#b0bec5" stroke="#78909c" stroke-width="0.8"/>
    <path d="M41 43.8h10M41 47.6h10M41 51.4h10" stroke="#90a4ae" stroke-width="0.8"/>
    <rect x="8" y="24" width="30" height="31.5" fill="#eceff1" stroke="#607d8b" stroke-width="1.5"/>
    <polygon points="4.5,26 23,10.5 41.5,26" fill="#455a64" stroke="#37474f" stroke-width="1" stroke-linejoin="round"/>
    <rect class="finestra" x="12" y="31" width="9" height="8" stroke="#546e7a" stroke-width="1"/>
    <rect class="finestra" x="25" y="31" width="9" height="8" stroke="#546e7a" stroke-width="1"/>
    <rect class="finestra" x="12" y="44" width="9" height="7" stroke="#546e7a" stroke-width="1"/>
    <rect x="26" y="43" width="7" height="12.5" fill="#607d8b"/>
    <circle cx="31.4" cy="49.5" r="0.7" fill="#cfd8dc"/>
    <g fill="#558b2f">
      <circle cx="3.6" cy="52.2" r="3.6"/><circle cx="8.2" cy="50.8" r="4.6"/><circle cx="12.8" cy="53" r="3"/>
      <circle cx="56.2" cy="52.6" r="3.2"/><circle cx="53.4" cy="54" r="2.2"/>
    </g>
    <g fill="#7cb342">
      <circle cx="2.8" cy="50.8" r="1.6"/><circle cx="7" cy="48.6" r="2"/><circle cx="55.4" cy="51.2" r="1.4"/>
    </g>`,
  batteria: `
    <rect x="16" y="8" width="8" height="6" rx="1" fill="#455a64"/>
    <rect x="36" y="8" width="8" height="6" rx="1" fill="#455a64"/>
    <rect x="8" y="13" width="44" height="42" rx="4" fill="#eceff1" stroke="#455a64" stroke-width="2"/>
    <rect class="livello" x="12" y="17" width="36" height="34" rx="2" fill="#66bb6a"/>
    <path d="M17 21h6M20 18v6M37 21h6" stroke="#455a64" stroke-width="1.6" stroke-linecap="round"/>
    <path class="fulmine" d="M32 24l-8 12h6l-2 10 8-12h-6z" fill="#fff" stroke="#37474f" stroke-width="1.2" stroke-linejoin="round"/>`,
  raddrizzatore: `
    <rect x="5" y="15" width="50" height="32" rx="3" fill="#cfd8dc" stroke="#546e7a" stroke-width="1.8"/>
    <circle cx="19" cy="31" r="10" fill="#90a4ae" stroke="#546e7a" stroke-width="1.2"/>
    <path d="M19 21.5v19M9.5 31h19M12.3 24.3l13.4 13.4M12.3 37.7l13.4-13.4" stroke="#546e7a" stroke-width="1"/>
    <circle cx="19" cy="31" r="2.5" fill="#546e7a"/>
    <circle class="alone" cx="37" cy="22" r="6.5"/>
    <circle class="led" cx="37" cy="22" r="3.4" stroke="#37474f" stroke-width="0.8"/>
    <circle cx="45" cy="22" r="2" fill="#90a4ae"/>
    <path d="M33 30h17M33 34h17M33 38h17" stroke="#90a4ae" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M49 21l-3 5h2.5l-1 4 3.5-5.5h-2.5z" fill="#ffca28"/>
    <!-- corrente d'aria sotto il R4850G2: entra fredda a sinistra, esce calda a destra -->
    <defs>
      <linearGradient id="scc-aria" gradientUnits="userSpaceOnUse" x1="2" y1="0" x2="58" y2="0">
        <stop offset="0" stop-color="#29b6f6"/><stop offset="1" stop-color="#ff7043"/>
      </linearGradient>
    </defs>
    <g class="aria" fill="none" stroke="url(#scc-aria)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path class="soffio" d="M2 51.5q3.5-2.2 7 0t7 0t7 0t7 0t7 0t7 0t6 0"/>
      <path class="soffio" d="M6 56.5q3.5-2.2 7 0t7 0t7 0t7 0t7 0t6 0"/>
      <path d="M53.5 48.5l4 3-4 3"/>
    </g>`,
  caricatore: `
    <rect x="5" y="12" width="50" height="38" rx="4" fill="#cfd8dc" stroke="#546e7a" stroke-width="1.8"/>
    <rect x="10" y="17" width="28" height="28" rx="2" fill="#eceff1" stroke="#78909c" stroke-width="1"/>
    <path d="M10 45L38 17" stroke="#78909c" stroke-width="1"/>
    <path d="M13 27c1.5-4 3-4 4.5 0s3 4 4.5 0" fill="none" stroke="#546e7a" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M25 37h10" stroke="#546e7a" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M25 41h2.5M29 41h2.5M33 41h2" stroke="#546e7a" stroke-width="1.5" stroke-linecap="round"/>
    <circle class="alone" cx="47" cy="21" r="6.5"/>
    <circle class="led" cx="47" cy="21" r="3.4" stroke="#37474f" stroke-width="0.8"/>
    <path d="M43 31h8M43 35h8M43 39h8M43 43h8" stroke="#90a4ae" stroke-width="1.4" stroke-linecap="round"/>`,
  traliccio: `
    <g class="scintilla"><path d="M53 3l-4 7h3l-1.5 6 5-8h-3z" fill="#ffc107"/></g>
    <path d="M30 4L17 56M30 4l13 52M10 15h40M14 27h32M23 15l14 12M37 15L23 27M21.5 37h17M20 37l19 12M40 37L19 49M15 56h30"
          fill="none" stroke="#78909c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="10" cy="17" r="1.8" fill="#78909c"/><circle cx="50" cy="17" r="1.8" fill="#78909c"/>
    <circle cx="14" cy="29" r="1.8" fill="#78909c"/><circle cx="46" cy="29" r="1.8" fill="#78909c"/>`,
};

const CLIC = {
  pv1: "pv1_power", pv2: "pv2_power", inverter: "inverter_mode", casa: "load_power",
  batteria: "battery_soc", r4850: "charger_power", rete: "grid_power",
};

const DETTAGLI = {
  pv1: "pv1_power", pv2: "pv2_power", fv_tot: "pv_power",
  inv_modo: "inverter_mode", inv_temp: "inverter_temp", locale_temp: "room_temp",
  casa: "load_power", casa_sub: "load_voltage",
  inv_batt: "inverter_battery_power",
  soc: "battery_soc", batt_p: "battery_power",
  r48: "charger_power",
  r48_t_in: "charger_temp_in", r48_t_out: "charger_temp_out",
  rete: "grid_power", rete_sub: "grid_voltage",
  inv_rete: "inverter_grid_power",
  allarmi: "bms_alarms",
  auto: "charge_auto", c_stato: "charge_state", c_rich: "charge_current_req",
  et_c_stato: "charge_state", et_c_avvio: "charge_start", et_c_stop: "charge_stop",
  et_c_ah: "charged_ah", et_c_r48: "charge_voltage", et_c_rich: "charge_current_req",
  et_c_cmax: "cell_max_charge", et_c_completa: "full_charge_days",
  energy_pv: "energy_pv", energy_load: "energy_load", energy_grid: "energy_grid",
  energy_battery_in: "energy_battery_in",
  estrattore: "exhaust_fan",
  rele: "charger_relay", car_stato: "charger_relay", car: "charger_power",
};

function entitaDa(tabella, prefisso, inverter, sostituzioni) {
  const ent = {};
  for (const [k, v] of Object.entries(tabella)) {
    ent[k] = v ? v.replace("{p}", prefisso).replace("{inv}", inverter) : null;
  }
  return Object.assign(ent, sostituzioni || {});
}

const NS_SVG = "http://www.w3.org/2000/svg";

class SccBase extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
    this._aggiorna();
  }

  _stato(k) {
    const id = this._ent[k];
    return id && this._hass ? this._hass.states[id] : undefined;
  }

  _num(k) {
    const s = this._stato(k);
    if (!s) return NaN;
    const v = parseFloat(s.state);
    return Number.isFinite(v) ? v : NaN;
  }

  _acceso(k) {
    const s = this._stato(k);
    return s && s.state === "on" ? true : s && s.state === "off" ? false : null;
  }

  _primaEsistente(...chiavi) {
    return chiavi.find((k) => this._stato(k)) || chiavi[0];
  }

  _caricatore(kAcceso, kStandby) {
    const k = this._primaEsistente(kAcceso, kStandby);
    const a = this._acceso(k);
    return { k, acceso: a === null ? null : k === kAcceso ? a : !a };
  }

  _fmt(v, dec = 0) {
    if (!Number.isFinite(v)) return "—";
    const lingua = (this._hass && this._hass.locale && this._hass.locale.language) || "it";
    return v.toLocaleString(lingua, { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  _potenza(w) {
    if (!Number.isFinite(w)) return "— W";
    return Math.abs(w) >= 1000 ? `${this._fmt(w / 1000, 2)} kW` : `${this._fmt(w)} W`;
  }

  _piuInfo(entityId) {
    if (!entityId) return;
    const ev = new Event("hass-more-info", { bubbles: true, composed: true });
    ev.detail = { entityId };
    this.dispatchEvent(ev);
  }

  _chiaveDettaglio(k, tabella) {
    return tabella[k];
  }

  _clicValore(e, el, k, tabella) {
    const parte = e.target.closest("[data-e]");
    let id;
    if (parte && el.contains(parte)) id = this._ent[parte.dataset.e];
    else if (tabella[k]) id = this._ent[this._chiaveDettaglio(k, tabella)];
    else return;
    e.stopPropagation();
    this._piuInfo(id);
  }

  _testo(k, s) {
    const el = this.shadowRoot.querySelector(`[data-t="${k}"]`);
    if (!el) return;
    if (el._firma) {
      el._firma = null;
      el.textContent = s;
    } else if (el.textContent !== s) {
      el.textContent = s;
    }
  }

  _testoParti(k, parti) {
    const el = this.shadowRoot.querySelector(`[data-t="${k}"]`);
    if (!el) return;
    const firma = JSON.stringify(parti);
    if (el._firma === firma) return;
    el._firma = firma;
    el.textContent = "";
    const svg = el.namespaceURI === NS_SVG;
    for (const p of parti) {
      if (typeof p === "string") {
        if (p) el.appendChild(document.createTextNode(p));
        continue;
      }
      const s = svg ? document.createElementNS(NS_SVG, "tspan") : document.createElement("span");
      s.textContent = p[0];
      s.dataset.e = p[1];
      s.classList.add("cliccabile");
      el.appendChild(s);
    }
  }
}

class SolarComboCard extends SccBase {
  static getStubConfig() {
    return { prefix: "solar_combo" };
  }

  setConfig(config) {
    if (!config) throw new Error("Configurazione mancante");
    const prefisso = config.prefix || "solar_combo";
    const inverter = config.inverter || "smg_ii";
    const ent = entitaDa(this._entitaTab(), prefisso, inverter, config.entities);
    const soglia = Number(config.threshold);
    this._soglia = config.threshold !== undefined && Number.isFinite(soglia) && soglia >= 0 ? soglia : SOGLIA_W;
    const positivo = (v, def, min) => {
      const n = Number(v);
      return v !== undefined && Number.isFinite(n) && n >= min ? n : def;
    };
    this._fondoScala = positivo(config.flow_scale, FONDO_SCALA_W, 1);
    this._durMin = DUR_BASE / positivo(config.flow_max_speed, VELOCITA_MAX, 1);
    this._config = config;
    this._ent = ent;
    this._costruita = false;
    if (this._hass) this._aggiorna();
  }

  getCardSize() {
    return 8;
  }

  _costruisci() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const nodi = Object.entries(this._nodiTab()).map(([k, n]) => `
      <g class="nodo" data-nodo="${k}" transform="translate(${n.x - L / 2} ${n.y - L / 2})">
        <rect class="area" width="${L}" height="${L}"></rect>
        ${DISEGNI[n.disegno]}
      </g>`).join("");
    const flussi = Object.entries(FLUSSI).map(([k, f]) => `
      <g data-flusso="${k}"${k === "inv_rete" ? ' class="rete-inv"' : ""} style="--c:${f.colore}">
        <path class="linea" d="${f.d}"></path>
        <path class="punti" d="${f.d}"></path>
      </g>`).join("");
    const titolo = this._config.title
      ? `<div class="titolo">${this._config.title}</div>` : "";
    this.shadowRoot.innerHTML = `
      <style>${STILE}</style>
      <ha-card>
        ${titolo}
        <svg viewBox="0 0 440 380" role="img" aria-label="Flusso di energia solar-combo">
          ${flussi}
          <!-- totale FV: somma delle due stringhe -->
          <g class="fv-totale">
            <rect x="${FV_BOX.x}" y="${FV_BOX.y}" width="${FV_BOX.w}" height="${FV_BOX.h}" rx="6"></rect>
            <text class="tot" x="${FV_BOX.x + FV_BOX.w / 2}" y="${FV_BOX.y + 15}" data-t="fv_tot"></text>
          </g>
          ${nodi}
          <!-- stringhe FV: testi sopra i cerchi -->
          <text class="tit" x="70" y="24">PV1</text>
          <text class="val" x="70" y="42" data-t="pv1"></text>
          <text class="sub" x="70" y="56" data-t="pv1_sub"></text>
          <text class="tit" x="190" y="24">PV2</text>
          <text class="val" x="190" y="42" data-t="pv2"></text>
          <text class="sub" x="190" y="56" data-t="pv2_sub"></text>
          <!-- inverter: testi a sinistra -->
          <text class="tit fine" x="96" y="190">Inverter</text>
          <text class="sub fine" x="96" y="205" data-t="inv_modo"></text>
          <text class="sub fine" x="96" y="219" data-t="inv_temp"></text>
          <text class="sub fine" x="96" y="233" data-t="locale_temp"></text>
          <!-- estrattore d'aria del locale (solo con exhaust_fan configurata) -->
          <g class="estrattore">
            <g class="ventola" transform="translate(${ESTRATTORE.x} ${ESTRATTORE.y})">${DISEGNO_ESTRATTORE}</g>
            <text class="sub fine" x="${ESTRATTORE.x - 16}" y="${ESTRATTORE.y + 3.5}" data-t="estrattore"></text>
          </g>
          <!-- casa -->
          <text class="tit" x="340" y="164">Casa</text>
          <text class="val" x="340" y="244" data-t="casa"></text>
          <text class="sub" x="340" y="258" data-t="casa_sub"></text>
          <!-- inverter <-> batteria: valore accanto alla linea -->
          <text class="sub inizio" x="140" y="259" data-t="inv_batt"></text>
          <!-- batteria: testi a sinistra e celle sotto -->
          <text class="tit fine" x="96" y="292">Batteria</text>
          <text class="val fine" x="96" y="310" data-t="soc"></text>
          <text class="sub fine" x="96" y="324" data-t="batt_p"></text>
          <text class="sub fine" x="96" y="338" data-t="batt_v"></text>
          <text class="sub" x="130" y="356" data-t="celle"></text>
          ${this._svgCaricatore()}
          <!-- rete del gestore -->
          <text class="tit" x="390" y="266">Rete</text>
          <text class="val" x="390" y="354" data-t="rete"></text>
          <text class="sub" x="390" y="368" data-t="rete_sub"></text>
          <!-- rete all'ingresso AC dell'inverter: valore sopra la linea -->
          <text class="sub rete-inv" x="365" y="140" data-t="inv_rete"></text>
        </svg>
        ${this._config.show_daily === false ? "" : `
        <div class="oggi">
          <div class="oggi-tit">Oggi</div>
          ${OGGI.map(([et, k, c]) => `
          <div class="riquadro" data-req="${k}" style="--c:${c}">
            <div class="et">${et}</div><div class="kwh" data-t="${k}"></div>
          </div>`).join("")}
        </div>`}
        ${this._conPannello() ? PANNELLO_CARICA : ""}
        <div class="piede">
          <div class="allarme" data-t="allarmi_inv"></div>
          <div class="allarme" data-t="allarmi"></div>
        </div>
      </ha-card>`;
    this.shadowRoot.querySelectorAll(".nodo").forEach((g) => {
      g.addEventListener("click", () => this._piuInfo(this._ent[this._clicTab()[g.dataset.nodo]]));
    });
    this.shadowRoot.querySelector(".ventola").addEventListener("click", () => this._piuInfo(this._ent.exhaust_fan));
    this._dopoCostruzione();
    this.shadowRoot.querySelectorAll("[data-t], [data-s]").forEach((el) => {
      const k = el.dataset.s || el.dataset.t;
      if (DETTAGLI[k]) el.classList.add("cliccabile");
      el.addEventListener("click", (e) => this._clicValore(e, el, k, DETTAGLI));
    });
    this._costruita = true;
  }

  _entitaTab() {
    return ENTITA;
  }

  _nodiTab() {
    return NODI;
  }

  _clicTab() {
    return CLIC;
  }

  _conPannello() {
    return this._config.show_charge !== false;
  }

  _dopoCostruzione() {}

  _svgCaricatore() {
    return `
          <!-- R4850G2 -->
          <text class="tit" x="270" y="266">R4850G2</text>
          <text class="stato" x="270" y="279" data-t="r48_stato"></text>
          <text class="val" x="270" y="354" data-t="r48"></text>
          <text class="sub" x="270" y="368" data-t="r48_sub"></text>
          <!-- temperature dell'aria in ingresso (a sinistra) e in uscita (a destra) -->
          <text class="sub fine aria-in" x="238" y="339" data-t="r48_t_in"></text>
          <text class="sub inizio aria-out" x="302" y="339" data-t="r48_t_out"></text>`;
  }

  _aggiornaCaricatore() {
    let pR48 = this._num("charger_power");
    const vR48 = this._num("charger_voltage"), iR48 = this._num("charger_current");
    if (!(pR48 > 0) && Number.isFinite(vR48) && Number.isFinite(iR48) && vR48 * iR48 > 0) pR48 = vR48 * iR48;
    const car = this._caricatore("charger_switch", "charger_standby");
    const auto = this._acceso("charge_auto");
    const statoR48 = car.acceso === null ? "—" : car.acceso ? "ACCESO" : "SPENTO";
    const modoR48 = !this._stato("charge_auto") ? "" : auto === null ? "—" : auto ? "AUTO" : "MANUALE";
    this._testoParti("r48_stato", modoR48
      ? [[statoR48, car.k], " · ", [modoR48, "charge_auto"]]
      : [[statoR48, car.k]]);
    this._testo("r48", this._potenza(pR48));
    this._testoParti("r48_sub", [[`${this._fmt(this._num("charger_voltage"), 1)} V`, "charger_voltage"], " · ",
      [`${this._fmt(this._num("charger_current"), 1)} A`, "charger_current"]]);
    this._caricaAttiva = car.acceso === true;
    const pFlusso = this._potenzaFlusso(pR48);
    this._flusso("r4850", pFlusso);
    this._nodo("r4850", "acceso", car.acceso === true);
    this._testo("r48_t_in", `${this._fmt(this._num("charger_temp_in"), 1)} °C`);
    this._testo("r48_t_out", `${this._fmt(this._num("charger_temp_out"), 1)} °C`);
    const pRete = this._num("grid_power");
    this._testo("rete", this._potenza(pRete));
    this._testo("rete_sub", `${this._fmt(this._num("grid_voltage"))} V`);
    const pFlussoRete = Number.isFinite(pRete) ? pRete : pFlusso;
    this._flusso("rete", pFlussoRete);
    this._nodo("rete", "attivo", pFlussoRete >= this._soglia);
    return pR48;
  }

  _fv() {
    const pvInv = this._num("pv_power");
    if (Number.isFinite(pvInv)) return pvInv;
    const stringhe = ["pv1_power", "pv2_power"].map((k) => this._num(k)).filter(Number.isFinite);
    return stringhe.length ? stringhe.reduce((a, b) => a + b, 0) : NaN;
  }

  _invStimato() {
    const fv = this._fv(), casa = this._num("load_power");
    return Number.isFinite(fv) && Number.isFinite(casa) ? fv - casa : NaN;
  }

  _potenzaFlusso(pCar) {
    if (!this._caricaAttiva) return Number.isFinite(pCar) ? pCar : NaN;
    if (Number.isFinite(pCar) && pCar > 0) return pCar;
    const stima = this._num("battery_power") - this._invStimato();
    return stima >= this._soglia ? stima : this._soglia || 1;
  }

  _aggiornaReteInverter() {
    const p = this._num("inverter_grid_power");
    const v = this._num("inverter_grid_voltage");
    const visibile = !!this._ent.inverter_grid_power && (v >= TENSIONE_RETE_V || Math.abs(p) >= this._soglia);
    this.shadowRoot.querySelectorAll(".rete-inv").forEach((el) => el.classList.toggle("nascosto", !visibile));
    if (!visibile) return 0;
    this._testo("inv_rete", `dalla rete ${this._potenza(p)}`);
    this._flusso("inv_rete", p);
    const pCar = this._num("grid_power");
    const tot = (Number.isFinite(pCar) ? pCar : 0) + (Number.isFinite(p) ? p : 0);
    this._testo("rete", this._potenza(tot));
    if (!Number.isFinite(this._num("grid_voltage")) && Number.isFinite(v)) this._testo("rete_sub", `${this._fmt(v)} V`);
    if (tot >= this._soglia) this._nodo("rete", "attivo", true);
    return Number.isFinite(p) ? p : 0;
  }

  _caricaDaRete(pCar) {
    return pCar >= this._soglia || (!!this._caricaAttiva && !Number.isFinite(pCar));
  }

  _invBatteria(pBatt, pCar) {
    if (this._caricaAttiva && !Number.isFinite(pCar)) return this._invStimato();
    return pBatt - (Number.isFinite(pCar) ? pCar : 0);
  }

  _chiaveDettaglio(k, tabella) {
    if (k === "rete") return Number.isFinite(this._num("grid_power")) ? "grid_power" : "inverter_grid_power";
    if (k === "rete_sub") return Number.isFinite(this._num("grid_voltage")) ? "grid_voltage" : "inverter_grid_voltage";
    if (k === "inv_batt") return this._ent.inverter_battery_power ? "inverter_battery_power" : "battery_power";
    if (k === "et_c_r48") return this._primaEsistente("charge_voltage", "charge_voltage_r48");
    return tabella[k];
  }

  _flusso(k, w) {
    const g = this.shadowRoot.querySelector(`[data-flusso="${k}"]`);
    const attivo = Number.isFinite(w) && Math.abs(w) >= this._soglia;
    g.classList.toggle("attivo", attivo);
    if (!attivo) return;
    const dur = Math.max(this._durMin, DUR_BASE / (1 + Math.abs(w) / this._fondoScala));
    const durTxt = `${(Math.round(dur * 20) / 20).toFixed(2)}s`;
    const punti = g.querySelector(".punti");
    if (punti.style.animationDuration !== durTxt) punti.style.animationDuration = durTxt;
    punti.style.animationDirection = w < 0 ? "reverse" : "normal";
  }

  _nodo(k, classe, si) {
    this.shadowRoot.querySelector(`[data-nodo="${k}"]`).classList.toggle(classe, !!si);
  }

  _livelloBatteria(soc) {
    const r = this.shadowRoot.querySelector('[data-nodo="batteria"] .livello');
    const f = Number.isFinite(soc) ? Math.max(0, Math.min(100, soc)) / 100 : 0;
    const h = 34 * f;
    r.setAttribute("y", (17 + 34 - h).toFixed(1));
    r.setAttribute("height", h.toFixed(1));
    r.setAttribute("fill", soc < 20 ? "#ef5350" : soc < 40 ? "#ffa726" : "#66bb6a");
  }

  _aggiornaCarica(cmin) {
    const auto = this._acceso("charge_auto");
    const badge = this.shadowRoot.querySelector(".badge");
    badge.classList.toggle("spenta", !auto);
    this._testo("auto", auto === null ? "—" : auto ? "ATTIVA" : "DISATTIVATA");
    const stato = this._stato("charge_state");
    this._testo("c_stato", stato ? stato.state : "—");
    const n = (k, dec) => this._fmt(this._num(k), dec);
    const conf = this._num("charge_confirm");
    this._testoParti("c_avvio", ["cella min < ", [`${n("charge_start", 2)} V`, "charge_start"], " ",
      ...(conf === 0 ? [["subito", "charge_confirm"]] : ["per ", [`${n("charge_confirm")} s`, "charge_confirm"]])]);
    this._testoParti("c_stop", ["cella min > ", [`${n("charge_stop", 2)} V`, "charge_stop"], " e almeno ",
      [`${n("charge_min_ah")} Ah`, "charge_min_ah"]]);
    this._testoParti("c_ah", [[`${n("charged_ah", 1)} Ah`, "charged_ah"], " · cella min ora ",
      [`${this._fmt(cmin, 3)} V`, "cell_min"]]);
    const kV = this._primaEsistente("charge_voltage", "charge_voltage_r48");
    this._testoParti("c_r48", [[`${n(kV, 1)} V`, kV],
      ...(this._stato("charge_current") ? [" · ", [`${n("charge_current", 1)} A`, "charge_current"], " (+ ",
        [`${n("charge_margin", 1)} A`, "charge_margin"], " sul consumo)"] : [])]);
    this._testo("c_rich", `${n("charge_current_req", 1)} A`);
    for (const [riga, chiave] of [["c_rich", "charge_current_req"], ["c_completa", "full_charge_days"]]) {
      const manca = !this._stato(chiave);
      this.shadowRoot.querySelector(`[data-t="${riga}"]`).classList.toggle("nascosto", manca);
      this.shadowRoot.querySelector(`[data-s="et_${riga}"]`).classList.toggle("nascosto", manca);
    }
    this._testoParti("c_cmax", ["stop ", [`${n("cell_max_charge", 3)} V`, "cell_max_charge"], " · protezione ",
      [`${n("cell_max_protection", 3)} V`, "cell_max_protection"]]);
    const giorni = this._num("full_charge_days");
    this._testoParti("c_completa", giorni === 0 ? [["disattivata", "full_charge_days"]]
      : ["ogni ", [`${n("full_charge_days")} giorni`, "full_charge_days"], " · ultima ",
        [`${n("days_since_full", 1)} giorni`, "days_since_full"], " fa"]);
  }

  _aggiorna() {
    if (!this._config || !this._hass) return;
    if (!this._costruita) this._costruisci();

    let pvTot = 0, pvLetti = 0;
    for (const n of ["pv1", "pv2"]) {
      const p = this._num(`${n}_power`);
      this._testo(n, this._potenza(p));
      this._testoParti(`${n}_sub`, [[`${this._fmt(this._num(`${n}_voltage`))} V`, `${n}_voltage`], " · ",
        [`${this._fmt(this._num(`${n}_current`), 1)} A`, `${n}_current`]]);
      this._flusso(n, p);
      this._nodo(n, "attivo", p >= this._soglia);
      if (Number.isFinite(p)) { pvTot += p; pvLetti++; }
    }
    const pvInv = this._num("pv_power");
    const fvTot = Number.isFinite(pvInv) ? pvInv : pvLetti ? pvTot : NaN;
    this._testo("fv_tot", `FV ${this._potenza(fvTot)}`);
    this._flusso("fv", fvTot);
    this.shadowRoot.querySelector(".fv-totale").classList.toggle("attivo", fvTot >= this._soglia);

    const modo = this._stato("inverter_mode");
    this._testo("inv_modo", modo ? modo.state : "—");
    this._testo("inv_temp", `${this._fmt(this._num("inverter_temp"))} °C`);
    this._testo("locale_temp", `locale ${this._fmt(this._num("room_temp"), 1)} °C`);
    const estr = this.shadowRoot.querySelector(".estrattore");
    estr.classList.toggle("nascosto", !this._ent.exhaust_fan);
    const fan = this._stato("exhaust_fan");
    const fanOn = !!fan && fan.state === "on";
    const fanOff = !!fan && fan.state === "off";
    estr.classList.toggle("acceso", fanOn);
    this._testo("estrattore", `estrattore ${fanOn ? "ON" : fanOff ? "OFF" : "—"}`);
    const casa = this._num("load_power");
    this._testo("casa", this._potenza(casa));
    this._testo("casa_sub", `${this._fmt(this._num("load_voltage"))} V`);
    this._flusso("casa", casa);
    this._nodo("casa", "attivo", casa >= this._soglia);

    const soc = this._num("battery_soc");
    const pBatt = this._num("battery_power");
    this._testo("soc", `${this._fmt(soc)} %`);
    this._testo("batt_p", this._potenza(pBatt));
    this._testoParti("batt_v", [[`${this._fmt(this._num("battery_voltage"), 1)} V`, "battery_voltage"], " · ",
      [`${this._fmt(this._num("battery_current"), 1)} A`, "battery_current"]]);
    const cmin = this._num("cell_min"), cmax = this._num("cell_max"), delta = this._num("cell_delta");
    this._testoParti("celle", ["celle ", [this._fmt(cmin, 3), "cell_min"], "–", [`${this._fmt(cmax, 3)} V`, "cell_max"], " · ",
      [`Δ ${this._fmt(delta)} mV`, "cell_delta"]]);
    this._livelloBatteria(soc);
    this._nodo("batteria", "in-carica", pBatt >= this._soglia);

    const pR48 = this._aggiornaCaricatore();
    const pInvRete = this._aggiornaReteInverter();

    let pInvBatt = this._num("inverter_battery_power");
    if (!Number.isFinite(pInvBatt)) pInvBatt = this._invBatteria(pBatt, pR48);
    this._testo("inv_batt", Number.isFinite(pInvBatt) && Math.abs(pInvBatt) >= this._soglia
      ? `${pInvBatt > 0 ? "↓" : "↑"} ${this._potenza(Math.abs(pInvBatt))}` : "");
    this._flusso("batteria", pInvBatt);

    const consuma = casa >= this._soglia;
    this._nodo("casa", "da-solare", consuma && fvTot >= this._soglia);
    const daBatteria = consuma && pInvBatt <= -this._soglia;
    this._nodo("casa", "da-batteria", daBatteria);
    this._nodo("casa", "da-rete", (daBatteria && this._caricaDaRete(pR48)) || (consuma && pInvRete >= this._soglia));

    if (this._config.show_daily !== false) {
      let presenti = 0;
      for (const [, k] of OGGI) {
        const c = this.shadowRoot.querySelector(`.riquadro[data-req="${k}"]`);
        const esiste = !!this._stato(k);
        c.classList.toggle("nascosto", !esiste);
        if (esiste) presenti++;
        const kwh = this._num(k);
        this._testo(k, `${this._fmt(kwh, Math.abs(kwh) < 10 ? 2 : 1)} kWh`);
      }
      this.shadowRoot.querySelector(".oggi").classList.toggle("nascosto", !presenti);
    }

    if (this._conPannello()) this._aggiornaCarica(cmin);

    const txt = (k) => {
      const e = this._stato(k);
      return e && !["", "unknown", "unavailable"].includes(e.state) ? e.state : "";
    };
    const guasto = txt("inverter_fault"), avviso = txt("inverter_warning");
    const inv = [];
    if (guasto) inv.push([guasto, "inverter_fault"]);
    if (avviso) inv.push([avviso, "inverter_warning"]);
    this._testoParti("allarmi_inv", inv.length ? ["Allarmi inverter: ", ...(inv.length > 1 ? [inv[0], "; ", inv[1]] : inv)] : []);
    const a = txt("bms_alarms");
    this._testo("allarmi", a ? `Allarmi BMS: ${a}` : "");
  }
}

const SOLO_R4850 = [
  "charger_switch", "charger_standby", "charge_auto", "charge_state", "charger_temp_in", "charger_temp_out",
  "charge_start", "charge_stop", "charge_confirm", "charge_min_ah", "charge_voltage", "charge_voltage_r48",
  "charge_current", "charge_margin", "full_charge_days", "charged_ah", "charge_current_req",
  "cell_max_charge", "cell_max_protection", "days_since_full",
];
const GEN_ENTITA = Object.assign(
  Object.fromEntries(Object.entries(ENTITA).filter(([k]) => !SOLO_R4850.includes(k))),
  {
    charger_relay: "switch.{p}_caricabatteria",
    charger_power: null,
    charger_voltage: null,
    charger_current: null,
    grid_power: null,
    grid_voltage: null,
  });

const GEN_NODI = Object.assign({}, NODI, { r4850: { x: 270, y: 310, disegno: "caricatore" } });
const GEN_CLIC = Object.assign({}, CLIC, { r4850: "charger_relay" });

const RELE = { x1: 329, x2: 347, y: 310 };

class SolarComboGenericCard extends SolarComboCard {
  static getStubConfig() {
    return { prefix: "solar_combo" };
  }

  getCardSize() {
    return 6;
  }

  _entitaTab() {
    return GEN_ENTITA;
  }

  _nodiTab() {
    return GEN_NODI;
  }

  _clicTab() {
    return GEN_CLIC;
  }

  _conPannello() {
    return false;
  }

  _svgCaricatore() {
    const { x1, x2, y } = RELE;
    const xm = (x1 + x2) / 2;
    return `
          <!-- relè sulla linea della rete: interrompe la linea, leva sul perno -->
          <g class="rele">
            <rect class="taglio" x="${x1 + 2}" y="${y - 4}" width="${x2 - x1 - 4}" height="8"></rect>
            <line class="leva" x1="${x1}" y1="${y}" x2="${x2 + 1}" y2="${y}"></line>
            <circle class="morsetto" cx="${x1}" cy="${y}" r="2.6"></circle>
            <circle class="morsetto" cx="${x2}" cy="${y}" r="2.6"></circle>
            <rect class="area" x="${x1 - 8}" y="${y - 24}" width="${x2 - x1 + 16}" height="36"></rect>
          </g>
          <text class="sub" x="${xm}" y="${y - 21}">Relè</text>
          <text class="stato" x="${xm}" y="${y + 18}" data-t="rele"></text>
          <!-- caricabatterie generico -->
          <text class="tit" x="270" y="266">Caricabatterie</text>
          <text class="stato" x="270" y="279" data-t="car_stato"></text>
          <text class="val" x="270" y="354" data-t="car"></text>
          <text class="sub" x="270" y="368" data-t="car_sub"></text>`;
  }

  _dopoCostruzione() {
    this.shadowRoot.querySelector(".rele").addEventListener("click", () => this._piuInfo(this._ent.charger_relay));
  }

  _aggiornaCaricatore() {
    const rele = this._stato("charger_relay");
    const acceso = !!rele && rele.state === "on";
    const spento = !!rele && rele.state === "off";
    const stato = acceso ? "ON" : spento ? "OFF" : "—";
    this._testo("rele", stato);
    this._testo("car_stato", acceso ? "ACCESO" : spento ? "SPENTO" : "—");
    this.shadowRoot.querySelector(".rele").classList.toggle("chiuso", acceso);

    let pCar = this._num("charger_power");
    const vCar = this._num("charger_voltage"), iCar = this._num("charger_current");
    if (!Number.isFinite(pCar) && Number.isFinite(vCar) && Number.isFinite(iCar)) pCar = vCar * iCar;
    const pRete = this._num("grid_power");
    const testoP = (w, conf) => (conf ? this._potenza(w) : "");
    this._testo("car", testoP(pCar, this._ent.charger_power || (this._ent.charger_voltage && this._ent.charger_current)));
    const vA = [];
    if (this._ent.charger_voltage) vA.push([`${this._fmt(vCar, 1)} V`, "charger_voltage"]);
    if (this._ent.charger_current) vA.push([`${this._fmt(iCar, 1)} A`, "charger_current"]);
    this._testoParti("car_sub", vA.length > 1 ? [vA[0], " · ", vA[1]] : vA);
    this._testo("rete", testoP(pRete, this._ent.grid_power));
    this._testo("rete_sub", this._ent.grid_voltage ? `${this._fmt(this._num("grid_voltage"))} V` : "");

    this._caricaAttiva = acceso;
    const pFlussoCar = acceso ? (Number.isFinite(pCar) ? pCar : Number.isFinite(pRete) ? pRete : this._potenzaFlusso(NaN)) : NaN;
    const pFlussoRete = acceso ? (Number.isFinite(pRete) ? pRete : pFlussoCar) : NaN;
    this._flusso("r4850", pFlussoCar);
    this._flusso("rete", pFlussoRete);
    this._nodo("r4850", "acceso", acceso);
    this._nodo("rete", "attivo", acceso && pFlussoRete >= this._soglia);
    return acceso ? pCar : 0;
  }
}

const RIGHE_CARICA = [
  ["Stato", "c_stato"],
  ["Avvio", "c_avvio"],
  ["Stop", "c_stop"],
  ["Caricati", "c_ah"],
  ["Caricabatteria", "c_r48"],
  ["Corrente richiesta", "c_rich"],
  ["Cella max", "c_cmax"],
  ["Carica completa", "c_completa"],
];
const PANNELLO_CARICA = `
  <div class="carica">
    <div class="testata" data-s="auto">
      <span>Gestione automatica carica</span>
      <span class="badge" data-t="auto"></span>
    </div>
    <div class="griglia">
      ${RIGHE_CARICA.map(([et, k]) =>
        `<div class="et" data-s="et_${k}">${et}</div><div class="v" data-t="${k}"></div>`).join("")}
    </div>
  </div>`;

const STILE = `
  :host {
    --scc-solare: var(--energy-solar-color, #ff9800);
    --scc-inverter: var(--primary-color, #03a9f4);
    --scc-casa: var(--energy-non-fossil-color, #0f9d58);
    --scc-batteria: var(--energy-battery-in-color, #f06292);
    --scc-caricatore: #26a69a;
    --scc-rete: var(--energy-grid-consumption-color, #488fc2);
  }
  ha-card { padding: 8px 12px 12px; }
  .titolo { font-size: 1.2em; font-weight: 500; padding: 4px 4px 0; color: var(--primary-text-color); }
  svg { width: 100%; height: auto; display: block; }
  text { fill: var(--primary-text-color); text-anchor: middle; font-family: inherit; }
  text.fine { text-anchor: end; }
  text.inizio { text-anchor: start; }
  .tit { font-size: 12px; font-weight: 600; }
  .val { font-size: 13px; font-weight: 700; }
  .sub { font-size: 10px; fill: var(--secondary-text-color); }
  .stato { font-size: 9px; font-weight: 600; fill: var(--scc-caricatore); letter-spacing: .04em; }
  .nodo { cursor: pointer; }
  .nodo .area { fill: transparent; }
  .nodo .sole, .nodo .scintilla, .nodo .fulmine { opacity: 0; transition: opacity .4s; }
  .nodo.attivo .sole, .nodo.attivo .scintilla, .nodo.in-carica .fulmine { opacity: 1; }
  .nodo .sole-casa, .nodo .batt-casa, .nodo .rete-casa { opacity: 0; transition: opacity .6s; }
  .nodo.da-solare .sole-casa, .nodo.da-batteria .batt-casa, .nodo.da-rete .rete-casa { opacity: 1; }
  .nodo .batt-casa { transition: opacity .6s, transform .6s; }
  .nodo.da-rete .batt-casa { transform: translateX(8px); }
  .nodo .finestra { fill: #78909c; transition: fill .4s; }
  .nodo.attivo .finestra { fill: #ffd54f; }
  .nodo .led { fill: #78909c; }
  .nodo .alone { fill: #00e676; opacity: 0; }
  .nodo.acceso .led { fill: #00e676; }
  .nodo.acceso .alone { animation: scc-led 1.6s ease-in-out infinite; }
  @keyframes scc-led { 0%, 100% { opacity: .15; } 50% { opacity: .6; } }
  .nodo .aria { opacity: .45; transition: opacity .4s; }
  .nodo .soffio { stroke-dasharray: 5 3; }
  .nodo.acceso .aria { opacity: 1; }
  .nodo.acceso .soffio { animation: scc-aria 0.8s linear infinite; }
  @keyframes scc-aria { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -8; } }
  .estrattore .ventola { cursor: pointer; }
  .estrattore .cornice { fill: var(--card-background-color, #fff); stroke: #90a4ae; stroke-width: 1.5;
                         transition: stroke .4s; }
  .estrattore .pale { fill: #90a4ae; transform-box: view-box; transform-origin: 0 0; transition: fill .4s; }
  .estrattore .mozzo { fill: #607d8b; }
  .estrattore.acceso .cornice { stroke: #29b6f6; }
  .estrattore.acceso .pale { fill: #29b6f6; animation: scc-ventola 0.9s linear infinite; }
  @keyframes scc-ventola { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .rele { cursor: pointer; }
  .rele .area { fill: transparent; }
  .rele .taglio { fill: var(--card-background-color, #fff); }
  .rele .morsetto { fill: var(--card-background-color, #fff); stroke: #607d8b; stroke-width: 1.5; }
  .rele .leva { stroke: #90a4ae; stroke-width: 2.4; stroke-linecap: round;
                transform-box: view-box; transform-origin: ${RELE.x1}px ${RELE.y}px;
                transform: rotate(-32deg); transition: transform .4s, stroke .4s; }
  .rele.chiuso .leva { stroke: var(--scc-rete); transform: rotate(0deg); }
  .aria-in { fill: #29b6f6; }
  .aria-out { fill: #ff7043; }
  .nodo .livello { transition: y .6s, height .6s, fill .6s; }
  .fv-totale rect { fill: var(--card-background-color, #fff); stroke: var(--scc-solare);
                    stroke-width: 1.5; stroke-opacity: .4; transition: stroke-opacity .4s; }
  .fv-totale.attivo rect { stroke-opacity: 1; }
  .tot { font-size: 11px; font-weight: 700; }
  .linea { fill: none; stroke: var(--c); stroke-width: 2; opacity: .25; }
  .punti { fill: none; stroke: var(--c); stroke-width: 3.5; stroke-linecap: round;
           stroke-dasharray: 0.1 14; opacity: 0; }
  .attivo .linea { opacity: .55; }
  .attivo .punti { opacity: 1; animation: scc-flusso 1s linear infinite; }
  @keyframes scc-flusso { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -28.2; } }
  .oggi { display: grid; grid-template-columns: auto repeat(4, 1fr); gap: 6px; align-items: stretch;
          margin: 2px 4px 6px; }
  .oggi-tit { writing-mode: vertical-rl; transform: rotate(180deg); text-align: center;
              font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase;
              color: var(--secondary-text-color); }
  .riquadro { border-radius: 8px; padding: 5px 6px 6px; text-align: center;
              display: flex; flex-direction: column; justify-content: space-between;
              background: var(--secondary-background-color, #f3f3f3); border-top: 3px solid var(--c); }
  .riquadro .et { font-size: 10px; line-height: 1.2; color: var(--secondary-text-color); }
  .riquadro .kwh { font-size: 13px; font-weight: 700; color: var(--primary-text-color); margin-top: 2px;
                   white-space: nowrap; }
  .nascosto { display: none !important; }
  .carica { margin: 4px 4px 0; padding: 8px 10px; border-radius: 10px;
            background: var(--secondary-background-color, #f3f3f3); font-size: 12px; }
  .testata { display: flex; justify-content: space-between; align-items: center;
             font-weight: 600; margin-bottom: 6px; cursor: pointer; color: var(--primary-text-color); }
  .badge { font-size: 10px; letter-spacing: .05em; padding: 2px 8px; border-radius: 10px;
           background: var(--scc-caricatore); color: #fff; }
  .badge.spenta { background: var(--disabled-text-color, #9e9e9e); }
  .griglia { display: grid; grid-template-columns: max-content 1fr; gap: 3px 12px; }
  .griglia .et { color: var(--secondary-text-color); }
  .griglia .v { color: var(--primary-text-color); }
  .cliccabile { cursor: pointer; }
  .cliccabile:hover { text-decoration: underline; }
  .piede { font-size: 12px; color: var(--secondary-text-color); padding: 4px 4px 0; }
  .allarme { color: var(--error-color, #db4437); font-weight: 600; }
`;

const BMS_ENTITA = {
  soc: "sensor.{p}_bms_state_of_charge",
  voltage: "sensor.{p}_bms_tensione_totale",
  current: "sensor.{p}_bms_corrente",
  power: "sensor.{p}_bms_potenza",
  capacity_total: "sensor.{p}_bms_capacita_totale",
  capacity_remaining: "sensor.{p}_bms_capacita_residua",
  cell_min: "sensor.{p}_bms_cella_minima",
  cell_max: "sensor.{p}_bms_cella_massima",
  cell_avg: "sensor.{p}_bms_media_celle",
  cell_delta: "sensor.{p}_bms_delta_celle",
  temp_mos: "sensor.{p}_bms_temperatura_mos",
  temp_1: "sensor.{p}_bms_temperatura_1",
  temp_2: "sensor.{p}_bms_temperatura_2",
  temp_3: "sensor.{p}_bms_temperatura_3",
  temp_4: "sensor.{p}_bms_temperatura_4",
  balancing: "binary_sensor.{p}_bms_bilanciamento_attivo",
  balancing_current: "sensor.{p}_bms_corrente_bilanciamento",
  charge_mos: "binary_sensor.{p}_bms_mos_carica_attivo",
  discharge_mos: "binary_sensor.{p}_bms_mos_scarica_attivo",
  cycles: "sensor.{p}_bms_cicli_di_carica",
  alarms: "sensor.{p}_bms_allarmi",
  cell_count: "number.{p}_bms_numero_celle",
};
const BMS_CELLA = "sensor.{p}_bms_cella_{n}";
const BMS_CELLE_DEF = 16;
const BMS_CELLE_MAX = 32;

const BMS_SOGLIA_A = 0.5;

const BMS_DETTAGLI = {
  v: "voltage", i: "current", soc: "soc",
  cap_tot: "capacity_total", cap_res: "capacity_remaining",
  cmax: "cell_max", cmin: "cell_min", delta: "cell_delta",
  pwr: "power", cicli: "cycles", allarme: "alarms",
  chg: "charge_mos", dch: "discharge_mos",
  media: "cell_avg", allarmi_txt: "alarms",
};

const BMS_VOCI = [
  ["Cella max", "cmax", "cell_max"],
  ["Temp (°C)", "temp", "temp_1,temp_2,temp_3,temp_4"],
  ["Allarmi", "allarme", "alarms"],
  ["Cella min", "cmin", "cell_min"],
  ["Potenza (kW)", "pwr", "power"],
  ["CHG", "chg", "charge_mos"],
  ["Δ celle", "delta", "cell_delta"],
  ["Cicli", "cicli", "cycles"],
  ["DCH", "dch", "discharge_mos"],
];

class SolarComboBmsCard extends SccBase {
  static getStubConfig() {
    return { prefix: "solar_combo" };
  }

  setConfig(config) {
    if (!config) throw new Error("Configurazione mancante");
    this._prefisso = config.prefix || "solar_combo";
    this._ent = entitaDa(BMS_ENTITA, this._prefisso, "", config.entities);
    const soglia = Number(config.threshold);
    this._soglia = config.threshold !== undefined && Number.isFinite(soglia) && soglia >= 0 ? soglia : BMS_SOGLIA_A;
    const colonne = Number(config.cell_columns);
    this._colonne = Number.isInteger(colonne) && colonne >= 1 && colonne <= 8 ? colonne : 4;
    this._config = config;
    this._costruita = false;
    if (this._hass) this._aggiorna();
  }

  getCardSize() {
    return 9;
  }

  _numeroCelle() {
    const n = Number(this._config.cells !== undefined ? this._config.cells : this._num("cell_count"));
    return Number.isInteger(n) && n >= 1 && n <= BMS_CELLE_MAX ? n : BMS_CELLE_DEF;
  }

  _idCella(n) {
    const sost = this._config.entities && this._config.entities[`cell_${n}`];
    return sost || BMS_CELLA.replace("{p}", this._prefisso).replace("{n}", n);
  }

  _numCella(n) {
    const s = this._hass.states[this._idCella(n)];
    const v = s ? parseFloat(s.state) : NaN;
    return Number.isFinite(v) ? v : NaN;
  }

  _esiste(chiavi) {
    return chiavi.split(",").some((k) => this._stato(k));
  }

  _costruisci(nCelle) {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const titolo = this._config.title !== undefined ? this._config.title : "JK-BMS";
    const voci = BMS_VOCI.map(([et, k, req]) => `
      <div class="voce" data-req="${req}"><span class="et">${et}:</span><span class="v" data-t="${k}"></span></div>`).join("");
    const celle = Array.from({ length: nCelle }, (_, i) => `
      <div class="cella" data-cella="${i + 1}"><span class="n">${i + 1}</span><span class="cv"></span></div>`).join("");
    this.shadowRoot.innerHTML = `
      <style>${BMS_STILE}</style>
      <ha-card>
        <div class="schermo">
          <div class="testa">
            <span class="nome">${titolo}</span>
            <span class="frecce"><i>›</i><i>›</i><i>›</i><i>›</i></span>
            <span class="verso" data-t="verso"></span>
          </div>
          <div class="misure">
            <div class="misura"><span class="icona">V</span><span class="et">Tensione</span><span class="grande" data-t="v"></span></div>
            <div class="misura"><span class="icona">A</span><span class="et">Corrente</span><span class="grande" data-t="i"></span></div>
          </div>
          <div class="centro">
            <div class="anello">
              <svg viewBox="0 0 100 100">
                <circle class="pista" cx="50" cy="50" r="40"></circle>
                <circle class="arco" cx="50" cy="50" r="40" pathLength="100" transform="rotate(-90 50 50)"></circle>
                <g class="giro"><circle cx="50" cy="50" r="40" pathLength="100" transform="rotate(-90 50 50)"></circle></g>
                <circle class="dentro" cx="50" cy="50" r="29"></circle>
              </svg>
              <span class="soc" data-t="soc"></span>
            </div>
            <div class="cap" data-req="capacity_total"><div class="num" data-t="cap_tot"></div><div class="et">Capacità totale (Ah)</div></div>
            <div class="cap" data-req="capacity_remaining"><div class="num" data-t="cap_res"></div><div class="et">Capacità residua (Ah)</div></div>
          </div>
          <div class="voci">${voci}</div>
          ${this._config.show_cells === false ? "" : `
          <div class="pannello">
            <div class="titolo-celle">Tensione celle</div>
            <div class="info">
              <span data-t="media" data-req="cell_avg"></span>
              <span data-t="bil" data-req="balancing,balancing_current"></span>
              <span data-t="temps" data-req="temp_mos,temp_1,temp_2,temp_3,temp_4"></span>
            </div>
            <div class="celle" style="grid-template-columns: repeat(${this._colonne}, 1fr)">${celle}</div>
          </div>`}
          <div class="allarmi-testo" data-t="allarmi_txt"></div>
        </div>
      </ha-card>`;
    this.shadowRoot.querySelector(".anello").addEventListener("click", () => this._piuInfo(this._ent.soc));
    this.shadowRoot.querySelectorAll("[data-t]").forEach((el) => {
      const k = el.dataset.t;
      if (BMS_DETTAGLI[k]) el.classList.add("cliccabile");
      el.addEventListener("click", (e) => this._clicValore(e, el, k, BMS_DETTAGLI));
    });
    this.shadowRoot.querySelectorAll("[data-cella]").forEach((el) => {
      el.addEventListener("click", () => this._piuInfo(this._idCella(Number(el.dataset.cella))));
    });
    this._nCelle = nCelle;
    this._costruita = true;
  }

  _aggiorna() {
    if (!this._config || !this._hass) return;
    const nCelle = this._numeroCelle();
    if (!this._costruita || nCelle !== this._nCelle) this._costruisci(nCelle);
    const r = this.shadowRoot;

    r.querySelectorAll("[data-req]").forEach((el) => {
      el.classList.toggle("nascosto", !this._esiste(el.dataset.req));
    });

    const i = this._num("current");
    this._testo("v", `${this._fmt(this._num("voltage"), 2)} V`);
    this._testo("i", `${this._fmt(i, 1)} A`);
    const verso = !Number.isFinite(i) ? "" : i >= this._soglia ? "carica" : i <= -this._soglia ? "scarica" : "riposo";
    const schermo = r.querySelector(".schermo");
    for (const v of ["carica", "scarica", "riposo"]) schermo.classList.toggle(v, verso === v);
    this._testo("verso", { carica: "IN CARICA", scarica: "IN SCARICA", riposo: "A RIPOSO" }[verso] || "");

    const soc = this._num("soc");
    const f = Number.isFinite(soc) ? Math.max(0, Math.min(100, soc)) : 0;
    const arco = r.querySelector(".arco");
    arco.style.strokeDasharray = `${f} 100`;
    arco.style.stroke = soc < 20 ? "var(--bms-rosso)" : soc < 40 ? "var(--bms-arancio)" : "var(--bms-verde)";
    this._testo("soc", `${this._fmt(soc)}%`);
    this._testo("cap_tot", this._fmt(this._num("capacity_total"), 1));
    this._testo("cap_res", this._fmt(this._num("capacity_remaining"), 1));

    const valori = [];
    for (let n = 1; n <= nCelle; n++) valori.push(this._numCella(n));
    const letti = valori.filter(Number.isFinite);
    const vMax = letti.length ? Math.max(...letti) : NaN;
    const vMin = letti.length ? Math.min(...letti) : NaN;
    const nMax = letti.length > 1 && vMax > vMin ? valori.indexOf(vMax) + 1 : 0;
    const nMin = letti.length > 1 && vMax > vMin ? valori.indexOf(vMin) + 1 : 0;
    const cmax = this._num("cell_max"), cmin = this._num("cell_min");
    this._testo("cmax", `${this._fmt(cmax, 3)} V` + (nMax ? ` (${nMax})` : ""));
    this._testo("cmin", `${this._fmt(cmin, 3)} V` + (nMin ? ` (${nMin})` : ""));
    this._testo("delta", `${this._fmt(this._num("cell_delta"))} mV`);

    const sonde = ["temp_1", "temp_2", "temp_3", "temp_4"].map((k) => this._num(k)).filter(Number.isFinite);
    const sondaMax = ["temp_1", "temp_2", "temp_3", "temp_4"].find((k) => this._num(k) === Math.max(...sonde));
    if (sonde.length) this._testoParti("temp", [[this._fmt(Math.max(...sonde)), sondaMax]]);
    else this._testo("temp", "—");
    const p = this._num("power");
    this._testo("pwr", this._fmt(p / 1000, 2));
    this._testo("cicli", this._fmt(this._num("cycles")));

    const a = this._stato("alarms");
    const allarme = !!a && !["", "unknown", "unavailable"].includes(a.state);
    this._testo("allarme", allarme ? "Allarme" : "Nessuno");
    r.querySelector('[data-t="allarme"]').classList.toggle("rosso", allarme);
    this._testo("allarmi_txt", allarme ? `Allarmi BMS: ${a.state}` : "");
    for (const [k, ent] of [["chg", "charge_mos"], ["dch", "discharge_mos"]]) {
      const s = this._stato(ent);
      const on = !!s && s.state === "on";
      this._testo(k, s ? (on ? "ON" : "OFF") : "—");
      r.querySelector(`[data-t="${k}"]`).classList.toggle("rosso", !!s && !on);
    }

    if (this._config.show_cells === false) return;

    this._testo("media", `Media ${this._fmt(this._num("cell_avg"), 3)} V`);
    const bil = this._stato("balancing");
    const bilOn = !!bil && bil.state === "on";
    const ib = this._num("balancing_current");
    this._testoParti("bil", ["Bilanciamento ", [bil ? (bilOn ? "ON" : "OFF") : "—", "balancing"],
      ...(Number.isFinite(ib) && (bilOn || Math.abs(ib) > 0) ? [" ", [`${this._fmt(ib, 2)} A`, "balancing_current"]] : [])]);
    r.querySelector('[data-t="bil"]').classList.toggle("acceso", bilOn);
    const temps = [["temp_mos", "MOS"], ["temp_1", "T1"], ["temp_2", "T2"], ["temp_3", "T3"], ["temp_4", "T4"]]
      .filter(([k]) => this._stato(k))
      .map(([k, et]) => [`${et} ${this._fmt(this._num(k))}`, k]);
    const partiTemps = [];
    temps.forEach((t, n) => partiTemps.push(...(n ? [" · ", t] : [t])));
    this._testoParti("temps", temps.length ? [...partiTemps, " °C"] : []);

    r.querySelectorAll("[data-cella]").forEach((el) => {
      const n = Number(el.dataset.cella);
      const v = valori[n - 1];
      const t = `${this._fmt(v, 3)}V`;
      const cv = el.querySelector(".cv");
      if (cv.textContent !== t) cv.textContent = t;
      el.classList.toggle("max", n === nMax);
      el.classList.toggle("min", n === nMin);
      el.classList.toggle("assente", !Number.isFinite(v));
    });
  }
}

const BMS_STILE = `
  :host {
    --bms-sfondo: #0d0f12;
    --bms-riquadro: #1a1e23;
    --bms-bordo: #3a4048;
    --bms-testo: #e8eaed;
    --bms-etichetta: #c3c8ce;
    --bms-verde: #3ee65c;
    --bms-azzurro: #4fc3f7;
    --bms-rosso: #ff4d4d;
    --bms-arancio: #ffa726;
  }
  ha-card { overflow: hidden; }
  .schermo { background: var(--bms-sfondo); color: var(--bms-testo); padding: 10px 14px 12px;
             font-family: inherit; }
  .testa { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; }
  .nome { font-weight: 600; font-size: 1.05em; }
  .verso { justify-self: end; font-size: 11px; font-weight: 600; letter-spacing: .06em;
           color: var(--bms-etichetta); }
  .carica .verso { color: var(--bms-verde); }
  .scarica .verso { color: var(--bms-arancio); }
  .frecce { display: flex; gap: 1px; font-size: 22px; line-height: 1; font-weight: 700;
            color: var(--bms-azzurro); }
  .frecce i { font-style: normal; opacity: .25; }
  .scarica .frecce { flex-direction: row-reverse; color: var(--bms-arancio); }
  .scarica .frecce i { transform: scaleX(-1); }
  .carica .frecce i, .scarica .frecce i { animation: bms-freccia 1.2s linear infinite; }
  .frecce i:nth-child(2) { animation-delay: .3s !important; }
  .frecce i:nth-child(3) { animation-delay: .6s !important; }
  .frecce i:nth-child(4) { animation-delay: .9s !important; }
  @keyframes bms-freccia { 0%, 100% { opacity: .25; } 25% { opacity: 1; } }
  .misure { display: grid; grid-template-columns: 1fr 1fr; margin: 6px 0 2px; }
  .misura { display: flex; align-items: baseline; gap: 6px; white-space: nowrap; }
  .icona { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px;
           border: 1.5px solid var(--bms-verde); border-radius: 50%; font-size: 11px; font-weight: 700;
           color: var(--bms-verde); align-self: center; }
  .misura .et { color: var(--bms-etichetta); font-size: 14px; }
  .grande { color: var(--bms-verde); font-size: 26px; font-weight: 600; }
  .centro { display: grid; grid-template-columns: 34% 1fr 1fr; align-items: center; margin: 4px 0 6px; }
  .anello { position: relative; cursor: pointer; }
  .anello svg { width: 100%; display: block; }
  .anello circle { fill: none; stroke-width: 12; }
  .anello .pista { stroke: #2a3036; }
  .anello .arco { transition: stroke-dasharray .6s, stroke .6s; }
  .anello .dentro { fill: var(--bms-sfondo); stroke: #2f353c; stroke-width: 1.5; }
  .anello .giro { opacity: 0; transform-origin: 50px 50px; }
  .anello .giro circle { stroke: var(--bms-azzurro); stroke-dasharray: 14 86; }
  .carica .anello .giro { opacity: .9; animation: bms-giro 3s linear infinite; }
  .scarica .anello .giro { opacity: .9; animation: bms-giro 3s linear infinite reverse; }
  .scarica .anello .giro circle { stroke: var(--bms-arancio); }
  @keyframes bms-giro { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .soc { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
         font-size: 20px; font-weight: 700; }
  .cap { text-align: center; }
  .cap .num { color: var(--bms-verde); font-size: 34px; font-weight: 600; line-height: 1.1; }
  .cap .et { font-size: 11px; font-weight: 600; }
  .voci { display: grid; grid-template-columns: 1.15fr 1fr 1fr; gap: 4px 10px; font-size: 13px; }
  .voce { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .voce .et { color: var(--bms-etichetta); margin-right: 5px; }
  .v { color: var(--bms-verde); font-weight: 600; }
  .v.rosso { color: var(--bms-rosso); }
  .pannello { margin-top: 10px; border: 1px solid var(--bms-bordo); border-radius: 6px;
              background: var(--bms-riquadro); padding: 6px 8px 8px; }
  .titolo-celle { text-align: center; font-size: 11px; color: var(--bms-etichetta); margin-bottom: 4px; }
  .info { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px 14px; font-size: 11px;
          color: var(--bms-etichetta); margin-bottom: 6px; }
  .info .acceso { color: var(--bms-azzurro); }
  .celle { display: grid; gap: 4px 10px; font-size: 13px; }
  .cella { display: flex; gap: 6px; align-items: baseline; cursor: pointer; white-space: nowrap; }
  .cella .n { color: var(--bms-etichetta); font-size: 11px; min-width: 1.4em; text-align: right; }
  .cella .cv { color: var(--bms-verde); font-weight: 600; }
  .cella.max .cv { color: var(--bms-azzurro); }
  .cella.min .cv { color: var(--bms-rosso); }
  .cella.assente .cv { color: var(--bms-etichetta); }
  .cella:hover .cv { text-decoration: underline; }
  .allarmi-testo { color: var(--bms-rosso); font-size: 12px; font-weight: 600; margin-top: 6px; }
  .allarmi-testo:empty { display: none; }
  .nascosto { display: none !important; }
  .cliccabile { cursor: pointer; }
  .cliccabile:hover { text-decoration: underline; }
`;

const R48_ENTITA = {
  output_voltage: "sensor.{p}_r4850g2_output_voltage",
  output_current: "sensor.{p}_r4850g2_output_current",
  output_power: "sensor.{p}_r4850g2_output_power",
  input_voltage: "sensor.{p}_r4850g2_input_voltage",
  input_current: "sensor.{p}_r4850g2_input_current",
  input_power: "sensor.{p}_r4850g2_input_power",
  input_frequency: "sensor.{p}_r4850g2_input_frequency",
  efficiency: "sensor.{p}_r4850g2_efficiency",
  temp_in: "sensor.{p}_r4850g2_input_temperature",
  temp_out: "sensor.{p}_r4850g2_output_temperature",
  last_message: "sensor.{p}_r4850g2_ultimo_messaggio",
  charger_switch: "switch.{p}_caricabatteria",
  standby: "switch.{p}_r4850g2_standby",
  fan_max: "switch.{p}_r4850g2_ventola_al_massimo",
  set_voltage: "number.{p}_r4850g2_set_output_voltage",
  set_current: "number.{p}_r4850g2_current_limit",
  default_voltage: "number.{p}_r4850g2_default_output_voltage",
  default_current: "number.{p}_r4850g2_default_current_limit",
  charge_auto: "switch.{p}_gestione_automatica_carica",
  charge_state: "sensor.{p}_stato_gestione_carica",
  temp_reduction: "binary_sensor.{p}_carica_riduzione_per_temperatura",
  temp_limit: "number.{p}_carica_temperatura_riduzione",
  fan_speed: null,
};

const R48_SOGLIA_A = 0.5;
const R48_CORRENTE_MAX = 50;

const R48_TIMEOUT_S = 30;

const R48_TEMP_LIMITE = 50;
const R48_TEMP_FONDO = 80;

const R48_GIRI_FONDO = 15000;

const R48_DETTAGLI = {
  stato: "standby", auto: "charge_auto",
  fan: "fan_max", modo: "fan_max", giri: "fan_speed",
  t_in: "temp_in", t_out: "temp_out",
  p_in: "input_power", p_out: "output_power", eff: "efficiency",
  lim_i: "set_current", lim_t: "temp_limit",
  v_set: "set_voltage", i_set: "set_current",
  ultimo: "last_message", c_stato: "charge_state",
};

const R48_VOCI = [
  ["Tensione impostata", "v_set", "set_voltage", ""],
  ["Limite corrente", "i_set", "set_current", ""],
  ["Riserva", "riserva", "default_voltage,default_current", ""],
  ["Ultimo messaggio", "ultimo", "last_message", ""],
  ["Gestione carica", "c_stato", "charge_state", "intera"],
];

const R48_ARIA_FREDDA = [79, 195, 247];
const R48_ARIA_TIEPIDA = [255, 167, 38];
const R48_ARIA_CALDA = [255, 77, 77];

function r48Mescola(a, b, f) {
  const k = Math.max(0, Math.min(1, f));
  return a.map((v, i) => Math.round(v + (b[i] - v) * k));
}

function r48ColoreAria(t, limite) {
  const lim = Number.isFinite(limite) ? limite : R48_TEMP_LIMITE;
  const t0 = 25;
  const t1 = Math.max(t0 + 5, lim - 10);
  const t2 = Math.max(t1 + 1, lim);
  let c = R48_ARIA_FREDDA;
  if (Number.isFinite(t)) {
    if (t <= t0) c = R48_ARIA_FREDDA;
    else if (t <= t1) c = r48Mescola(R48_ARIA_FREDDA, R48_ARIA_TIEPIDA, (t - t0) / (t1 - t0));
    else c = r48Mescola(R48_ARIA_TIEPIDA, R48_ARIA_CALDA, (t - t1) / (t2 - t1));
  }
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function r48ColoreMezzo(t, limite) {
  const m = r48Mescola(R48_ARIA_FREDDA, r48ColoreAria(t, limite).slice(4, -1).split(",").map(Number), 0.5);
  const d = m.reduce((a, v, i) => a + Math.abs(v - R48_ARIA_FREDDA[i]), 0) / 765;
  const c = r48Mescola(m, [255, 255, 255], Math.min(0.35, d));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function r48Scena() {
  const pale = Array.from({ length: 7 }, (_, i) =>
    `<path d="M9 -4C14 -17 27 -22 37 -13C35 -3 24 4 10 6Z" transform="rotate(${(i * 360 / 7).toFixed(2)})"/>`).join("");
  const alette = (y) => Array.from({ length: 25 }, (_, i) =>
    `<rect x="${146 + i * 8}" y="${y}" width="4" height="12" rx="1"/>`).join("");
  const feritoie = (y) => Array.from({ length: 11 }, (_, i) =>
    `<rect x="${150 + i * 18}" y="${y}" width="10" height="3" rx="1.5"/>`).join("");
  const righe = [70, 78, 86, 94, 102, 110];
  const aria = righe.map((y, i) => {
    const d = i % 2 ? 2 : -2;
    return `<path class="soffio" d="M2 ${y}C70 ${y + d} 140 ${y - d} 220 ${y}S380 ${y + d} 438 ${y}"/>`;
  }).join("");
  const viti = [[142, 58], [348, 58], [142, 122], [348, 122]].map(([x, y]) =>
    `<circle class="vite" cx="${x}" cy="${y}" r="2.6"/><path class="taglio" d="M${x - 1.6} ${y + 1.6}L${x + 1.6} ${y - 1.6}"/>`).join("");
  const condensatori = [232, 252, 272].map((x) => `
        <rect class="cond" x="${x}" y="98" width="14" height="18" rx="3"/>
        <rect class="cond-fascia" x="${x}" y="102" width="14" height="3"/>
        <rect class="cond-luce" x="${x + 3}" y="99" width="2.4" height="16" rx="1.2"/>`).join("");
  const avvolgimenti = Array.from({ length: 9 }, (_, i) =>
    `<path d="M${164 + i * 4.6} 70V82"/>`).join("");
  return `
    <svg class="scena-svg" viewBox="0 0 440 178" role="img">
      <defs>
        <linearGradient id="r48-aria" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="440" y2="0">
          <stop offset="0" stop-color="rgb(79,195,247)"/>
          <stop offset="0.3" stop-color="rgb(79,195,247)"/>
          <stop class="s-mid" offset="0.56" stop-color="rgb(79,195,247)"/>
          <stop class="s-out" offset="0.82" stop-color="rgb(79,195,247)"/>
          <stop class="s-out" offset="1" stop-color="rgb(79,195,247)"/>
        </linearGradient>
        <linearGradient id="r48-metallo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#c3ccd4"/>
          <stop offset="0.35" stop-color="#8d99a4"/>
          <stop offset="1" stop-color="#4c555e"/>
        </linearGradient>
        <linearGradient id="r48-aletta" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#a9b4be"/>
          <stop offset="0.5" stop-color="#6f7a85"/>
          <stop offset="1" stop-color="#454d55"/>
        </linearGradient>
        <linearGradient id="r48-cornice" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#8996a2"/>
          <stop offset="0.5" stop-color="#5a6570"/>
          <stop offset="1" stop-color="#3a424a"/>
        </linearGradient>
        <linearGradient id="r48-pala" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#b7c3ce"/>
          <stop offset="1" stop-color="#5b6874"/>
        </linearGradient>
        <radialGradient id="r48-mozzo" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#cfd8df"/>
          <stop offset="1" stop-color="#4a545d"/>
        </radialGradient>
        <linearGradient id="r48-trafo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#c58a4d"/>
          <stop offset="1" stop-color="#6e4120"/>
        </linearGradient>
        <linearGradient id="r48-cond" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#1f5d8f"/>
          <stop offset="0.45" stop-color="#3f8bc4"/>
          <stop offset="1" stop-color="#143b5c"/>
        </linearGradient>
      </defs>

      <text class="num" data-t="t_in" x="6" y="22"></text>
      <text class="et-svg" x="6" y="36">ingresso</text>
      <text class="num t-out" data-t="t_out" x="434" y="22" text-anchor="end"></text>
      <text class="et-svg" x="434" y="36" text-anchor="end">uscita</text>
      <text class="dt num" data-t="dt" x="245" y="26" text-anchor="middle"></text>

      <circle class="vano" cx="78" cy="90" r="41"/>
      <rect class="vano" x="134" y="64" width="222" height="52"/>
      <g class="aria">${aria}</g>

      <g class="ventola cliccabile" data-t="fan">
        <path class="cornice" fill-rule="evenodd" d="M44 42H112a14 14 0 0 1 14 14V124a14 14 0 0 1-14 14H44a14 14 0 0 1-14-14V56a14 14 0 0 1 14-14ZM78 49a41 41 0 1 0 0 82a41 41 0 1 0 0-82Z"/>
        <circle class="anello-vano" cx="78" cy="90" r="41"/>
        <circle class="vite" cx="40" cy="52" r="2.6"/><circle class="vite" cx="116" cy="52" r="2.6"/>
        <circle class="vite" cx="40" cy="128" r="2.6"/><circle class="vite" cx="116" cy="128" r="2.6"/>
        <g transform="translate(78 90)">
          <g class="pale">${pale}</g>
          <circle class="mozzo" r="10"/>
          <circle class="mozzo-centro" r="3.6"/>
        </g>
      </g>

      <g class="corpo">
        <g class="alette">${alette(40)}${alette(128)}</g>
        <rect class="piastra" x="134" y="52" width="222" height="12" rx="3"/>
        <rect class="piastra" x="134" y="116" width="222" height="12" rx="3"/>
        <g class="feritoie">${feritoie(56.5)}${feritoie(120.5)}</g>
        ${viti}
        <rect class="nucleo" x="158" y="64" width="50" height="5" rx="1.5"/>
        <rect class="trafo" x="162" y="69" width="42" height="13" rx="2"/>
        <g class="avvolgimenti">${avvolgimenti}</g>
        ${condensatori}
        <circle class="toro" cx="316" cy="80" r="10"/>
        <circle class="toro-foro" cx="316" cy="80" r="4"/>
        <rect class="chip" x="300" y="103" width="28" height="13" rx="2"/>
        <circle class="alone-led" cx="330" cy="58" r="6"/>
        <circle class="led" cx="330" cy="58" r="3.2"/>
      </g>

      <text class="modo" data-t="modo" x="78" y="159" text-anchor="middle"></text>
      <text class="et-svg giri" data-t="giri" x="78" y="173" text-anchor="middle"></text>
    </svg>`;
}

class SolarComboR4850Card extends SccBase {
  static getStubConfig() {
    return { prefix: "solar_combo" };
  }

  setConfig(config) {
    if (!config) throw new Error("Configurazione mancante");
    this._prefisso = config.prefix || "solar_combo";
    this._ent = entitaDa(R48_ENTITA, this._prefisso, "", config.entities);
    const soglia = Number(config.threshold);
    this._soglia = config.threshold !== undefined && Number.isFinite(soglia) && soglia >= 0 ? soglia : R48_SOGLIA_A;
    const massima = Number(config.max_current);
    this._massima = config.max_current !== undefined && Number.isFinite(massima) && massima > 0 ? massima : R48_CORRENTE_MAX;
    this._config = config;
    this._costruita = false;
    if (this._hass) this._aggiorna();
  }

  getCardSize() {
    return 8;
  }

  _esiste(chiavi) {
    return chiavi.split(",").every((k) => this._stato(k));
  }

  _chiaveDettaglio(k, tabella) {
    if (k === "giri" && !this._ent.fan_speed) return "fan_max";
    if (k === "stato") return this._primaEsistente("charger_switch", "standby");
    return tabella[k];
  }

  _costruisci() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const titolo = this._config.title !== undefined ? this._config.title : "R4850G2";
    const voci = R48_VOCI.map(([et, k, req, cl]) => `
      <div class="voce ${cl}" data-req="${req}"><span class="et">${et}:</span><span class="v" data-t="${k}"></span></div>`).join("");
    const frecce = `<span class="frecce"><i>›</i><i>›</i><i>›</i></span>`;
    this.shadowRoot.innerHTML = `
      <style>${R48_STILE}</style>
      <ha-card>
        <div class="schermo">
          <div class="testa">
            <span class="nome">${titolo}</span>
            <span class="pillole">
              <span class="pill auto" data-t="auto" data-req="charge_auto"></span>
              <span class="pill stato" data-t="stato"></span>
            </span>
          </div>
          <div class="scena">${r48Scena()}</div>
          <div class="flusso">
            <div class="col">
              <div class="intest">RETE</div>
              <div class="gr dato" data-t="p_in"></div>
              <div class="sub dato" data-t="in_sub"></div>
            </div>
            <div class="mezzo">
              <span class="frecce-sx">${frecce}</span>
              <div class="anello">
                <svg viewBox="0 0 100 100">
                  <circle class="pista" cx="50" cy="50" r="40"></circle>
                  <circle class="arco" cx="50" cy="50" r="40" pathLength="100" transform="rotate(-90 50 50)"></circle>
                  <g class="giro"><circle cx="50" cy="50" r="40" pathLength="100" transform="rotate(-90 50 50)"></circle></g>
                  <circle class="dentro" cx="50" cy="50" r="29"></circle>
                </svg>
                <span class="eff dato" data-t="eff"></span>
              </div>
              <span class="frecce-dx">${frecce}</span>
              <div class="perdite dato" data-t="perdite"></div>
            </div>
            <div class="col">
              <div class="intest">BATTERIA</div>
              <div class="gr dato" data-t="p_out"></div>
              <div class="sub dato" data-t="out_sub"></div>
            </div>
          </div>
          <div class="barre">
            <div class="barra">
              <div class="riga"><span class="et">Corrente d'uscita</span><span class="val dato" data-t="b_i"></span></div>
              <div class="pista-barra"><div class="riempi" data-r="i"></div><div class="tacca" data-r="tacca_i"></div></div>
              <div class="tacca-txt" data-r="txt_i"><span data-t="lim_i"></span></div>
            </div>
            <div class="barra">
              <div class="riga"><span class="et">Aria in uscita</span><span class="val dato" data-t="b_t"></span></div>
              <div class="pista-barra"><div class="riempi" data-r="t"></div><div class="tacca" data-r="tacca_t"></div></div>
              <div class="tacca-txt" data-r="txt_t"><span data-t="lim_t"></span></div>
            </div>
          </div>
          <div class="voci">${voci}</div>
          <div class="avviso arancio nascosto" data-av="caldo">Corrente ridotta per temperatura</div>
          <div class="avviso rosso nascosto" data-av="muto"><span data-t="av_muto"></span></div>
        </div>
      </ha-card>`;
    this.shadowRoot.querySelector(".anello").addEventListener("click", () => this._piuInfo(this._ent.efficiency));
    this.shadowRoot.querySelectorAll("[data-t]").forEach((el) => {
      const k = el.dataset.t;
      if (R48_DETTAGLI[k]) el.classList.add("cliccabile");
      el.addEventListener("click", (e) => this._clicValore(e, el, k, R48_DETTAGLI));
    });
    this._cache = {};
    this._costruita = true;
  }

  _imposta(chiave, valore, applica) {
    if (this._cache[chiave] === valore) return;
    this._cache[chiave] = valore;
    applica(valore);
  }

  _tacca(nome, frazione) {
    const r = this.shadowRoot;
    const tacca = r.querySelector(`[data-r="tacca_${nome}"]`);
    const testo = r.querySelector(`[data-r="txt_${nome}"]`);
    const visibile = Number.isFinite(frazione);
    const pos = visibile ? Math.max(0, Math.min(1, frazione)) * 100 : 0;
    this._imposta(`tacca_${nome}`, `${visibile}|${pos.toFixed(1)}`, () => {
      tacca.classList.toggle("nascosto", !visibile);
      testo.classList.toggle("nascosto", !visibile);
      tacca.style.left = `${pos.toFixed(1)}%`;
      testo.querySelector("span").style.left = `${pos.toFixed(1)}%`;
      testo.classList.toggle("inizio", pos < 14);
      testo.classList.toggle("fine", pos > 76);
    });
  }

  _aggiorna() {
    if (!this._config || !this._hass) return;
    if (!this._costruita) this._costruisci();
    const r = this.shadowRoot;

    r.querySelectorAll("[data-req]").forEach((el) => {
      el.classList.toggle("nascosto", !this._esiste(el.dataset.req));
    });

    const nd = (s) => !s || ["unknown", "unavailable"].includes(s.state);
    const car = this._caricatore("charger_switch", "standby");
    const sStandby = this._stato(car.k);
    const senzaCan = car.k === "charger_switch" && !this._stato("output_voltage");
    const lm = this._num("last_message");
    const muto = nd(sStandby) || (!senzaCan && (nd(this._stato("output_voltage")) || (Number.isFinite(lm) && lm > R48_TIMEOUT_S)));
    const standby = !muto && car.acceso === false;
    const iOut = this._num("output_current");
    const inCarica = !muto && !standby && Number.isFinite(iOut) && iOut >= this._soglia;
    const stato = muto ? "muto" : standby ? "standby" : inCarica ? "in-carica" : "acceso";
    const schermo = r.querySelector(".schermo");
    for (const c of ["muto", "standby", "in-carica", "acceso"]) schermo.classList.toggle(c, c === stato);
    this._testo("stato", { muto: "NON RISPONDE", standby: "SPENTO", "in-carica": "IN CARICA", acceso: "ACCESO" }[stato]);

    const auto = this._acceso("charge_auto");
    this._testo("auto", auto === null ? "—" : auto ? "AUTO" : "MANUALE");
    r.querySelector('[data-t="auto"]').classList.toggle("manuale", auto === false);
    r.querySelector('[data-t="auto"]').classList.toggle("ignota", auto === null);

    const tIn = this._num("temp_in"), tOut = this._num("temp_out");
    const tLim = this._num("temp_limit");
    const limite = Number.isFinite(tLim) ? tLim : R48_TEMP_LIMITE;
    this._testo("t_in", `${this._fmt(tIn, 1)} °C`);
    this._testo("t_out", `${this._fmt(tOut, 1)} °C`);
    const dt = tOut - tIn;
    this._testo("dt", Number.isFinite(dt) ? `ΔT ${dt >= 0 ? "+" : ""}${this._fmt(dt, 1)} °C` : "ΔT —");
    const colore = r48ColoreAria(tOut, limite);
    this._imposta("colore", colore, () => {
      r.querySelectorAll(".s-out").forEach((s) => s.setAttribute("stop-color", colore));
      r.querySelector(".s-mid").setAttribute("stop-color", r48ColoreMezzo(tOut, limite));
      schermo.style.setProperty("--r48-aria-colore", colore);
    });

    const fanMax = this._stato("fan_max");
    const massima = !muto && !standby && !!fanMax && fanMax.state === "on";
    schermo.classList.toggle("fan-max", massima);
    this._testo("modo", muto || nd(fanMax) ? "—" : massima ? "MASSIMA" : "AUTOMATICA");
    const rpm = this._num("fan_speed");
    const giri = !muto && Number.isFinite(rpm);
    schermo.classList.toggle("fan-ferma", giri && rpm <= 0);
    this._testo("giri", giri ? `${this._fmt(rpm)} giri/min` : "ventola");
    const giro = giri && rpm > 0 ? 2.2 - 1.7 * Math.min(1, rpm / R48_GIRI_FONDO) : massima ? 0.5 : 1.6;
    this._imposta("durate", giro.toFixed(2), (d) => {
      schermo.style.setProperty("--r48-giro", `${d}s`);
      schermo.style.setProperty("--r48-soffio", `${(giro * 1.2).toFixed(2)}s`);
    });

    const pIn = this._num("input_power"), pOut = this._num("output_power");
    const num = (v, dec = 0) => this._fmt(v, dec);
    this._testo("p_in", `${this._fmt(pIn)} W`);
    this._testo("p_out", `${this._fmt(pOut)} W`);
    const hz = this._stato("input_frequency");
    this._testoParti("in_sub", [[`${num(this._num("input_voltage"))} V`, "input_voltage"], " · ",
      [`${num(this._num("input_current"), 1)} A`, "input_current"],
      ...(hz ? [" · ", [`${num(this._num("input_frequency"), 1)} Hz`, "input_frequency"]] : [])]);
    this._testoParti("out_sub", [[`${num(this._num("output_voltage"), 1)} V`, "output_voltage"], " · ",
      [`${num(iOut, 1)} A`, "output_current"]]);
    let eff = this._num("efficiency");
    if (!Number.isFinite(eff) && pIn > 0 && Number.isFinite(pOut)) eff = pOut / pIn * 100;
    const effOk = inCarica && Number.isFinite(eff) && eff > 0;
    const f = effOk ? Math.max(0, Math.min(100, eff)) : 0;
    const arco = r.querySelector(".arco");
    arco.style.strokeDasharray = `${f.toFixed(1)} 100`;
    arco.style.stroke = !effOk ? "var(--r48-verde)" : eff < 85 ? "var(--r48-rosso)" : eff < 90 ? "var(--r48-arancio)" : "var(--r48-verde)";
    this._testo("eff", effOk ? `${this._fmt(eff, 1)}%` : "—");
    const perdite = inCarica && Number.isFinite(pIn) && Number.isFinite(pOut) ? Math.max(0, pIn - pOut) : NaN;
    this._testo("perdite", Number.isFinite(perdite) ? `perdite ${this._fmt(perdite)} W` : "perdite —");

    const limA = this._num("set_current");
    const fi = Number.isFinite(iOut) ? Math.max(0, Math.min(1, iOut / this._massima)) : 0;
    const riempiI = r.querySelector('[data-r="i"]');
    riempiI.style.width = `${(fi * 100).toFixed(1)}%`;
    const sRid = this._stato("temp_reduction");
    const ridotta = !muto && !!sRid && sRid.state === "on";
    riempiI.classList.toggle("ridotta", ridotta);
    const decA = (v) => this._fmt(v, Number.isInteger(v) ? 0 : 1);
    this._testoParti("b_i", [[`${this._fmt(iOut, 1)} A`, "output_current"]]);
    this._tacca("i", Number.isFinite(limA) ? limA / this._massima : NaN);
    this._testo("lim_i", Number.isFinite(limA) ? `limite ${decA(limA)} A` : "");

    const ft = Number.isFinite(tOut) ? Math.max(0, Math.min(1, tOut / R48_TEMP_FONDO)) : 0;
    const riempiT = r.querySelector('[data-r="t"]');
    riempiT.style.width = `${(ft * 100).toFixed(1)}%`;
    riempiT.style.background = colore;
    this._testoParti("b_t", [[`${this._fmt(tOut, 1)} °C`, "temp_out"]]);
    this._tacca("t", Number.isFinite(limite) ? limite / R48_TEMP_FONDO : NaN);
    this._testo("lim_t", `riduzione ${decA(limite)} °C`);

    this._testo("v_set", `${this._fmt(this._num("set_voltage"), 2)} V`);
    this._testo("i_set", `${this._fmt(limA, 1)} A`);
    this._testoParti("riserva", [[`${this._fmt(this._num("default_voltage"), 2)} V`, "default_voltage"], " · ",
      [`${this._fmt(this._num("default_current"), 1)} A`, "default_current"]]);
    this._testo("ultimo", Number.isFinite(lm) ? `${this._fmt(lm)} s` : "—");
    r.querySelector('[data-t="ultimo"]').classList.toggle("rosso", Number.isFinite(lm) && lm > R48_TIMEOUT_S);
    const cs = this._stato("charge_state");
    const testoCarica = nd(cs) ? "—" : cs.state;
    this._testo("c_stato", testoCarica);
    const elCarica = r.querySelector('[data-t="c_stato"]');
    if (elCarica.title !== testoCarica) elCarica.title = testoCarica;

    r.querySelector('[data-av="caldo"]').classList.toggle("nascosto", !ridotta);
    this._testo("av_muto", nd(sStandby) ? "Dati del R4850G2 non disponibili" : "Nessuna risposta dal R4850G2 sul CAN");
    r.querySelector('[data-av="muto"]').classList.toggle("nascosto", !muto);
  }
}

const R48_STILE = `
  :host {
    --r48-sfondo: #0d0f12;
    --r48-riquadro: #1a1e23;
    --r48-bordo: #3a4048;
    --r48-testo: #e8eaed;
    --r48-etichetta: #c3c8ce;
    --r48-grigio: #8b929a;
    --r48-verde: #3ee65c;
    --r48-azzurro: #4fc3f7;
    --r48-rosso: #ff4d4d;
    --r48-arancio: #ffa726;
  }
  ha-card { overflow: hidden; }
  .schermo { background: var(--r48-sfondo); color: var(--r48-testo); padding: 10px 14px 12px;
             font-family: inherit; container-type: inline-size;
             --r48-giro: 1.6s; --r48-soffio: 1.9s; --r48-aria-colore: #4fc3f7; }
  .nascosto { display: none !important; }
  .cliccabile { cursor: pointer; }
  .cliccabile:hover { text-decoration: underline; }
  .testa { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .nome { font-weight: 600; font-size: 1.05em; }
  .pillole { display: flex; align-items: center; gap: 6px; }
  .pill { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px; border-radius: 999px;
          border: 1px solid currentColor; font-size: 11px; font-weight: 700; letter-spacing: .06em;
          white-space: nowrap; background: rgba(255, 255, 255, .04); color: var(--r48-grigio); }
  .pill.cliccabile:hover { text-decoration: none; background: rgba(255, 255, 255, .1); }
  .stato::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
  .acceso .stato { color: var(--r48-azzurro); }
  .in-carica .stato { color: var(--r48-verde); }
  .in-carica .stato::before { box-shadow: 0 0 6px currentColor; animation: r48-led 1.6s ease-in-out infinite; }
  .muto .stato { color: var(--r48-rosso); }
  .auto { color: var(--r48-azzurro); }
  .auto.manuale { color: var(--r48-arancio); }
  .auto.ignota { color: var(--r48-grigio); }
  @keyframes r48-led { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }

  .scena { margin: 4px 0 8px; }
  .scena-svg { width: 100%; display: block; }
  .scena-svg text { font-family: inherit; }
  .scena-svg .num { fill: var(--r48-testo); font-size: 22px; font-weight: 600; }
  .scena-svg .t-out { fill: var(--r48-aria-colore); }
  .scena-svg .dt { font-size: 14px; fill: var(--r48-etichetta); font-weight: 600; }
  .scena-svg .et-svg { fill: var(--r48-etichetta); font-size: 13px; }
  .scena-svg .modo { fill: var(--r48-etichetta); font-size: 15px; font-weight: 700; letter-spacing: .04em; }
  .fan-max .scena-svg .modo { fill: var(--r48-azzurro); }
  .standby .scena-svg .modo { opacity: .55; }
  .scena-svg .vano { fill: #11151a; }
  .scena-svg .aria path { fill: none; stroke: url(#r48-aria); stroke-width: 2.2; stroke-linecap: round;
                           opacity: .9; transition: opacity .4s; }
  .scena-svg .soffio { animation: r48-aria var(--r48-soffio) linear infinite; }
  .scena-svg .soffio:nth-child(1) { stroke-dasharray: 16 8; }
  .scena-svg .soffio:nth-child(2) { stroke-dasharray: 6 18; }
  .scena-svg .soffio:nth-child(3) { stroke-dasharray: 12 12; }
  .scena-svg .soffio:nth-child(4) { stroke-dasharray: 20 4; }
  .scena-svg .soffio:nth-child(5) { stroke-dasharray: 9 15; }
  .scena-svg .soffio:nth-child(6) { stroke-dasharray: 14 10; }
  @keyframes r48-aria { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -24; } }
  .standby .scena-svg .aria path { opacity: .12; animation-play-state: paused; }
  .muto .scena-svg .aria path { opacity: .1; animation-play-state: paused; }
  .scena-svg .cornice { fill: url(#r48-cornice); stroke: #262c32; stroke-width: 1; }
  .scena-svg .anello-vano { fill: none; stroke: #20262c; stroke-width: 2.4; }
  .scena-svg .vite { fill: #aeb8c1; stroke: #2b3239; stroke-width: .8; }
  .scena-svg .taglio { stroke: #2b3239; stroke-width: .9; fill: none; }
  .scena-svg .pale path { fill: url(#r48-pala); stroke: #2b343c; stroke-width: .7; stroke-linejoin: round; }
  .scena-svg .pale { transform-box: view-box; transform-origin: 0 0;
                     animation: r48-giro var(--r48-giro) linear infinite; }
  @keyframes r48-giro { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .standby .scena-svg .pale, .muto .scena-svg .pale,
  .fan-ferma .scena-svg .pale, .fan-ferma .scena-svg .aria path { animation-play-state: paused; }
  .scena-svg .mozzo { fill: url(#r48-mozzo); stroke: #2b343c; stroke-width: .8; }
  .scena-svg .mozzo-centro { fill: #2b343c; }
  .scena-svg .piastra { fill: url(#r48-metallo); stroke: #2a3036; stroke-width: .8; }
  .scena-svg .alette rect { fill: url(#r48-aletta); }
  .scena-svg .feritoie rect { fill: #1b2025; }
  .scena-svg .nucleo { fill: #98a3ad; stroke: #2b3239; stroke-width: .6; }
  .scena-svg .trafo { fill: url(#r48-trafo); stroke: #3d2412; stroke-width: .6; }
  .scena-svg .avvolgimenti path { stroke: #3d2412; stroke-width: 1; opacity: .55; }
  .scena-svg .cond { fill: url(#r48-cond); stroke: #0f2a40; stroke-width: .7; }
  .scena-svg .cond-fascia { fill: #c9d3dc; opacity: .75; }
  .scena-svg .cond-luce { fill: #ffffff; opacity: .28; }
  .scena-svg .toro { fill: none; stroke: #b9793d; stroke-width: 6; }
  .scena-svg .toro-foro { fill: var(--r48-sfondo); }
  .scena-svg .chip { fill: #20262c; stroke: #3a4048; stroke-width: .8; }
  .scena-svg .led { fill: #596068; }
  .scena-svg .alone-led { fill: #596068; opacity: 0; }
  .acceso .scena-svg .led { fill: var(--r48-azzurro); }
  .acceso .scena-svg .alone-led { fill: var(--r48-azzurro); opacity: .35; }
  .in-carica .scena-svg .led { fill: var(--r48-verde); }
  .in-carica .scena-svg .alone-led { fill: var(--r48-verde); animation: r48-alone 1.6s ease-in-out infinite; }
  .muto .scena-svg .led { fill: var(--r48-rosso); }
  @keyframes r48-alone { 0%, 100% { opacity: .15; } 50% { opacity: .6; } }

  .flusso { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: start;
            gap: 4px 6px; margin: 4px 0 10px; }
  .col { padding-top: 14px; }
  .col { min-width: 0; }
  .col:first-child { text-align: left; }
  .col:last-child { text-align: right; }
  .intest { font-size: 11px; font-weight: 700; letter-spacing: .1em; color: var(--r48-etichetta); }
  .gr { color: var(--r48-verde); font-size: 24px; font-weight: 600; line-height: 1.15; white-space: nowrap; }
  .sub { color: var(--r48-etichetta); font-size: 12px; line-height: 1.35; }
  .mezzo { display: grid; grid-template-columns: auto auto auto; align-items: center; justify-items: center; gap: 0 2px; }
  .anello { position: relative; width: 92px; cursor: pointer; }
  .anello svg { width: 100%; display: block; }
  .anello circle { fill: none; stroke-width: 11; }
  .anello .pista { stroke: #2a3036; }
  .anello .arco { transition: stroke-dasharray .6s, stroke .6s; }
  .anello .dentro { fill: var(--r48-sfondo); stroke: #2f353c; stroke-width: 1.5; }
  .anello .giro { opacity: 0; transform-origin: 50px 50px; }
  .anello .giro circle { stroke: var(--r48-azzurro); stroke-dasharray: 14 86; }
  .in-carica .anello .giro { opacity: .9; animation: r48-ruota 3s linear infinite; }
  @keyframes r48-ruota { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .eff { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
         font-size: 16px; font-weight: 700; }
  .perdite { grid-column: 1 / -1; margin-top: 2px; font-size: 12px; color: var(--r48-etichetta); white-space: nowrap; }
  .frecce-sx, .frecce-dx { display: flex; }
  .frecce { display: flex; gap: 0; font-size: 20px; line-height: 1; font-weight: 700; color: var(--r48-azzurro); }
  .frecce i { font-style: normal; opacity: .22; }
  .in-carica .frecce i { animation: r48-freccia 1.2s linear infinite; }
  .frecce i:nth-child(2) { animation-delay: .25s !important; }
  .frecce i:nth-child(3) { animation-delay: .5s !important; }
  @keyframes r48-freccia { 0%, 100% { opacity: .22; } 25% { opacity: 1; } }

  .barre { display: grid; gap: 8px; margin-bottom: 10px; }
  .riga { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-size: 13px; }
  .riga .et { color: var(--r48-etichetta); }
  .riga .val { color: var(--r48-verde); font-weight: 600; }
  .pista-barra { position: relative; height: 10px; margin-top: 3px; border-radius: 5px; background: #2a3036; }
  .riempi { height: 100%; border-radius: 5px; background: var(--r48-verde); transition: width .6s, background .6s; }
  .riempi.ridotta { background: var(--r48-arancio); }
  .tacca { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; border-radius: 1px;
           background: var(--r48-testo); }
  .tacca-txt { position: relative; height: 15px; font-size: 11px; color: var(--r48-etichetta); }
  .tacca-txt span { position: absolute; top: 2px; white-space: nowrap; transform: translateX(-50%); }
  .tacca-txt.inizio span { transform: none; }
  .tacca-txt.fine span { transform: translateX(-100%); }

  .voci { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; font-size: 13px;
          border-top: 1px solid var(--r48-bordo); padding-top: 8px; }
  .voce { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .voce.intera { grid-column: 1 / -1; }
  .voce .et { color: var(--r48-etichetta); margin-right: 5px; }
  .v { color: var(--r48-verde); font-weight: 600; }
  .v.rosso { color: var(--r48-rosso); }
  .avviso { margin-top: 8px; padding: 6px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; }
  .avviso.arancio { color: var(--r48-arancio); background: rgba(255, 167, 38, .12); border: 1px solid rgba(255, 167, 38, .5); }
  .avviso.rosso { color: var(--r48-rosso); background: rgba(255, 77, 77, .12); border: 1px solid rgba(255, 77, 77, .5); }

  .muto .dato, .muto .scena-svg .num, .muto .riga .val, .muto .v:not(.rosso), .muto .riempi, .muto .arco {
    opacity: .4; }
  .muto .scena-svg .pale, .muto .scena-svg .cornice { opacity: .8; }

  @container (max-width: 400px) {
    .gr { font-size: 18px; }
    .sub { font-size: 11px; }
    .anello { width: 78px; }
    .eff { font-size: 14px; }
    .frecce { font-size: 16px; }
    .frecce i:nth-child(3) { display: none; }
    .voci { grid-template-columns: 1fr; }
  }
  @media (prefers-reduced-motion: reduce) {
    .schermo *, .schermo *::before { animation: none !important; transition: none !important; }
  }
`;

customElements.define("solar-combo-card", SolarComboCard);
customElements.define("solar-combo-bms-card", SolarComboBmsCard);
customElements.define("solar-combo-generic-card", SolarComboGenericCard);
customElements.define("solar-combo-r4850-card", SolarComboR4850Card);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "solar-combo-card",
  name: "Solar Combo Card",
  description: "Flusso di energia dell'impianto solar-combo: FV, inverter SMG II, JK-BMS, R4850G2, casa e rete",
  preview: true,
}, {
  type: "solar-combo-bms-card",
  name: "Solar Combo BMS Card",
  description: "Pacco batterie con JK-BMS: tensione, corrente, SOC, capacità, temperature e tensione di ogni cella",
  preview: true,
}, {
  type: "solar-combo-generic-card",
  name: "Solar Combo Generic Card",
  description: "Flusso di energia come la Solar Combo Card, con un caricabatterie generico acceso da un relè al posto del R4850G2",
  preview: true,
}, {
  type: "solar-combo-r4850-card",
  name: "Solar Combo R4850 Card",
  description: "Caricabatterie Huawei R4850G2: ventola e aria in sezione, flusso di potenza, rendimento, corrente e temperatura",
  preview: true,
});

console.info(`%c SOLAR-COMBO-CARD %c ${VERSION} `,
  "color:#fff;background:#ff9800;font-weight:700", "color:#ff9800;background:#fff");
