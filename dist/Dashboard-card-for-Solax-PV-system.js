// SolaX karta pro Home Assistant: vše je v jednom SVG, takže se škáluje společně.
const VERSION = '1.0.0';
// obrázek leží vedle tohoto souboru (funguje pro HACS i ruční instalaci do /config/www)
const DEFAULT_IMAGE = new URL('FVE_solax2.png', import.meta.url).pathname;
const DEFAULTS = {
  state: 'sensor.solax_state', sn: 'sensor.solax_inverter_sn', type: 'sensor.solax_type',
  firmware: 'sensor.solax_firmware', mode: 'sensor.solax_mode', ac_power: 'sensor.solax_ac_power',
  temp_inverter: 'sensor.solax_inverter_temperature',
  temp_inner: 'sensor.solax_inverter_temperature_inner',
  room_temp: 'sensor.technicka_mistnost_fve_temperature',
  room_hum: 'sensor.technicka_mistnost_fve_humidity',
  p1: 'sensor.solax_acp1', p2: 'sensor.solax_acp2', p3: 'sensor.solax_acp3',
  u1: 'sensor.solax_acu1', u2: 'sensor.solax_acu2', u3: 'sensor.solax_acu3',
  i1: 'sensor.solax_aci1', i2: 'sensor.solax_aci2', i3: 'sensor.solax_aci3',
  bat_power: 'sensor.solax_battery_power', bat_soc: 'sensor.solax_battery_soc',
  bat_temp: 'sensor.solax_battery_temperature', bat_total: 'sensor.solax_battery_in_total',
  bat_remain: 'sensor.solax_battery_remain',
  smoke: 'binary_sensor.x_sense_kourovy_senzor_fve_kour', fan: 'switch.chlazeni_stridace_solax',
  pv: '', grid: '', load: '', // volitelné: doplňte své entity
};

const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#000" opacity=".62"/>`;
const text = (key, x, y, size = 17, extra = '') =>
  `<text data-k="${key}" x="${x}" y="${y}" font-size="${size}" ${extra}>–</text>`;
// ikony z Material Design Icons (Apache 2.0), stejné jako v Home Assistantu
const ICON_SMOKE = 'M12 4C16.41 4 20 7.59 20 12S16.41 20 12 20 4 16.41 4 12 7.59 4 12 4M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M12 11C11.45 11 11 11.45 11 12S11.45 13 12 13 13 12.55 13 12 12.55 11 12 11M10.72 9.3C11.11 9.11 11.54 9 12 9S12.89 9.11 13.29 9.3L14 8.57C13.43 8.22 12.74 8 12 8S10.58 8.22 10 8.57L10.72 9.3M15 12C15 12.46 14.89 12.89 14.7 13.29L15.43 14C15.79 13.43 16 12.74 16 12S15.79 10.58 15.43 10L14.7 10.72C14.89 11.11 15 11.54 15 12M9 12C9 11.54 9.11 11.11 9.3 10.72L8.57 10C8.22 10.58 8 11.26 8 12S8.22 13.43 8.57 14L9.3 13.29C9.11 12.89 9 12.46 9 12M13.29 14.7C12.89 14.89 12.46 15 12 15S11.11 14.89 10.72 14.7L10 15.43C10.58 15.79 11.26 16 12 16S13.43 15.79 14 15.43L13.29 14.7M16.89 8.53L16.17 9.25C16.69 10.04 17 11 17 12S16.69 13.96 16.17 14.75L16.89 15.47C17.59 14.5 18 13.3 18 12S17.59 9.5 16.89 8.53M9.25 7.83C10.04 7.31 11 7 12 7S13.96 7.31 14.75 7.83L15.47 7.11C14.5 6.42 13.3 6 12 6S9.5 6.42 8.53 7.11L9.25 7.83M14.75 16.17C13.96 16.69 13 17 12 17S10.04 16.69 9.25 16.17L8.53 16.89C9.5 17.59 10.7 18 12 18S14.5 17.59 15.47 16.89L14.75 16.17M7.83 14.75C7.31 13.96 7 13 7 12S7.31 10.04 7.83 9.25L7.11 8.53C6.42 9.5 6 10.7 6 12S6.42 14.5 7.11 15.47L7.83 14.75Z';
const ICON_SMOKE_ALERT = 'M10 4C14.4 4 18 7.6 18 12S14.4 20 10 20 2 16.4 2 12 5.6 4 10 4M10 2C4.5 2 0 6.5 0 12S4.5 22 10 22 20 17.5 20 12 15.5 2 10 2M10 11C9.4 11 9 11.4 9 12S9.4 13 10 13 11 12.6 11 12 10.6 11 10 11M8.7 9.3C9.1 9.1 9.5 9 10 9S10.9 9.1 11.3 9.3L12 8.6C11.4 8.2 10.7 8 10 8S8.6 8.2 8 8.6L8.7 9.3M13 12C13 12.5 12.9 12.9 12.7 13.3L13.4 14C13.8 13.4 14 12.7 14 12S13.8 10.6 13.4 10L12.7 10.7C12.9 11.1 13 11.5 13 12M7 12C7 11.5 7.1 11.1 7.3 10.7L6.6 10C6.2 10.6 6 11.3 6 12S6.2 13.4 6.6 14L7.3 13.3C7.1 12.9 7 12.5 7 12M11.3 14.7C10.9 14.9 10.5 15 10 15S9.1 14.9 8.7 14.7L8 15.4C8.6 15.8 9.3 16 10 16S11.4 15.8 12 15.4L11.3 14.7M14.9 8.5L14.2 9.2C14.7 10 15 11 15 12S14.7 14 14.2 14.8L14.9 15.5C15.6 14.5 16 13.3 16 12S15.6 9.5 14.9 8.5M7.2 7.8C8 7.3 9 7 10 7S12 7.3 12.8 7.8L13.5 7.1C12.5 6.4 11.3 6 10 6S7.5 6.4 6.5 7.1L7.2 7.8M12.8 16.2C12 16.7 11 17 10 17S8 16.7 7.2 16.2L6.5 16.9C7.5 17.6 8.7 18 10 18S12.5 17.6 13.5 16.9L12.8 16.2M5.8 14.8C5.3 14 5 13 5 12S5.3 10 5.8 9.2L5.1 8.5C4.4 9.5 4 10.7 4 12S4.4 14.5 5.1 15.5L5.8 14.8M24 7H22V13H24V8M24 15H22V17H24V15Z';
const ICON_FAN = 'M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12.5,2C17,2 17.11,5.57 14.75,6.75C13.76,7.24 13.32,8.29 13.13,9.22C13.61,9.42 14.03,9.73 14.35,10.13C18.05,8.13 22.03,8.92 22.03,12.5C22.03,17 18.46,17.1 17.28,14.73C16.78,13.74 15.72,13.3 14.79,13.11C14.59,13.59 14.28,14 13.88,14.34C15.87,18.03 15.08,22 11.5,22C7,22 6.91,18.42 9.27,17.24C10.25,16.75 10.69,15.71 10.89,14.79C10.4,14.59 9.97,14.27 9.65,13.87C5.96,15.85 2,15.07 2,11.5C2,7 5.56,6.89 6.74,9.26C7.24,10.25 8.29,10.68 9.22,10.87C9.41,10.39 9.73,9.97 10.14,9.65C8.15,5.96 8.94,2 12.5,2Z';
// zvětšení odznaku kolem jeho středu
const scaleAt = (x, y, s) => `translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`;
const COLORS = { bila: '#fff', zelena: '#4caf50', oranzova: '#ff9800', cervena: '#f44336', modra: '#03a9f4', tyrkysova: '#00dcc8' };
const label = (t, x, y, size = 15, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" ${extra}>${t}</text>`;
// kolečko jako původní state-badge: číslo uvnitř, jednotka ve štítku pod ním
const circle = (key, x, y, color, r = 26) =>
  `<g data-click="${key}" data-size="${x},${y}"><circle data-c="${key}" cx="${x}" cy="${y}" r="${r}" fill="#1c1c28" fill-opacity=".85" stroke="${color}" stroke-width="2.5"/>
   ${text(key, x, y + 4, 18, `data-badge="1" data-click="${key}"`)}
   <rect data-p="${key}" x="${x - 17}" y="${y + r - 8}" width="34" height="15" rx="7.5" fill="${color}"/>
   <text data-unit="${key}" x="${x}" y="${y + r + 3}" font-size="10" font-weight="bold"></text></g>`;

class SolaxCard extends HTMLElement {
  setConfig(config) {
    this.config = { ...config, image: config.image || DEFAULT_IMAGE };
    this.e = { ...DEFAULTS, ...(config.entities || {}) };
    this.shadowRoot || this.attachShadow({ mode: 'open' });
    this.build();
    if (this._hass) this.hass = this._hass;
    this.checkImage();
  }

  // Když vlastní obrázek nejde načíst, použije se přibalené pozadí.
  checkImage() {
    const cfg = this.config;
    if (cfg.image === DEFAULT_IMAGE) return;
    const img = new Image();
    img.onerror = () => {
      if (this.config !== cfg) return;
      console.warn(`SolaX FVE karta: obrázek ${cfg.image} nenalezen, použit výchozí.`);
      this.config = { ...cfg, image: DEFAULT_IMAGE };
      this.build();
      if (this._hass) this.hass = this._hass;
    };
    img.src = cfg.image;
  }

  build() {
    const opt = [['pv', 'Panely'], ['grid', 'Síť'], ['load', 'Dům']].filter(([k]) => this.e[k]);
    const rows = [['ac_power', 'Střídač'], ...opt];
    const cols = [340, 401, 462];
    this.shadowRoot.innerHTML = `
    <style>
      ha-card { overflow: hidden; margin: 0 auto; ${Number(this.config.width) > 0 ? `max-width:${Number(this.config.width)}px;` : ''} }
      svg { display: block; width: 100%; height: auto; }
      text { fill: #fff; text-anchor: middle; font-family: var(--primary-font-family, sans-serif); }
      [data-click] { cursor: pointer; }
      .wrap { position: relative; container-type: inline-size; }
      .icons { position: absolute; inset: 0; pointer-events: none; }
      .icons ha-icon { position: absolute; display: flex; transform: translate(-50%, -50%); filter: drop-shadow(0 0 2px #000); }
      .outline text { stroke: #111; stroke-width: 3px; paint-order: stroke; stroke-linejoin: round; }
      .tip { position: absolute; pointer-events: none; white-space: nowrap; padding: 5px 9px; border-radius: 6px; font: 13px var(--primary-font-family, sans-serif);
        background: rgba(20,20,28,.95); color: #fff; box-shadow: 0 2px 8px #0008; }
      .tip[hidden] { display: none; }
      .spin { animation: spin 2s linear infinite; transform-box: fill-box; transform-origin: center; }
      .alarm { animation: blink .8s linear infinite; }
      .ok { animation: pulse 2.5s ease-in-out infinite; }
      [data-c="smoke"] { filter: drop-shadow(0 0 3px #000); }
      @keyframes pulse { 50% { opacity: .35; } }
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes blink { 50% { opacity: .15; } }
    </style>
    <ha-card><div class="wrap"><svg viewBox="0 0 500 578">
      <!-- nahoře 50 jednotek zrcadlené zdi, aby střídač začínal u spodní hrany boxu teploty -->
      <g transform="translate(0 100) scale(1 -1)">
        <svg x="-36" y="50" width="560" height="50" viewBox="0 0 666 59.45" preserveAspectRatio="none">
          <image href="${this.config.image.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" width="666" height="628"/>
        </svg>
      </g>
      <image href="${this.config.image.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" x="-36" y="50" width="560" height="528"/>

      <g data-g="room">
        ${box(8, 10, 138, 122)}
        ${circle('room_temp', 46, 46, '#ff9800')}${circle('room_hum', 106, 46, '#03a9f4')}
        ${label('Teplota a vlhkost', 77, 99, 13.5, 'opacity=".85"')}
        ${label('v technické místnosti', 77, 116, 13.5, 'opacity=".85"')}
      </g>
      <g data-g="info">
        ${box(327, 13, 165, 98)}
        ${text('sn', 409, 33, 12, 'opacity=".65"')}
        ${text('type', 409, 54, 15.5, 'style="fill:#ff9800" font-weight="bold"')}
        ${text('state', 409, 77, 21, 'font-weight="900" letter-spacing="1.5" style="text-transform:uppercase" data-click="state"')}
        ${text('firmware', 409, 96, 10.5, 'style="fill:#00dcc8"')}
      </g>
      <g transform="translate(0 50)">
      <g data-g="power">
        ${box(10, 150, 146, 50 + (rows.length - 1) * 24)}
        ${text('ac_power', 95, 181, 17, 'data-click="ac_power"')}
        ${rows.slice(1).map(([k, t], n) => label(t, 42, 205 + n * 24, 14, 'style="text-anchor:start"') +
          text(k, 148, 205 + n * 24, 15, `style="text-anchor:end" data-click="${k}"`)).join('')}
        <path d="M24 163L17 177H22L20 187L29 172H23Z" style="fill:#ff9800"/>
      </g>
      <g data-g="phases" transform="translate(0 -38)">
        ${box(312, 128, 182, 122)}
        ${[1, 2, 3].map((n, c) => label('L' + n, [371, 425, 473][c], 157, 15, 'style="fill:#ff9800" font-weight="bold"') +
          text('p' + n, [385, 436, 488][c], 182, 13, 'font-weight="bold" style="text-anchor:end"') +
          text('u' + n, [385, 436, 488][c], 213, 12, 'style="text-anchor:end" opacity=".85"') +
          text('i' + n, [385, 436, 488][c], 242, 12, 'style="text-anchor:end" opacity=".85"')).join('')}
        <path d="M390 166V246M440 166V246" stroke="#fff" opacity=".8"/>
        <path d="M331 168L323 180H328L326 189L336 176H330Z" style="fill:#ff9800"/>
        <path d="M320 209C323 196 328 196 330 209S337 222 340 209" fill="none" stroke="#ff9800" stroke-width="2.5"/>
        <path d="M320 237C323 229 328 229 330 237S337 245 340 237M320 246H340" fill="none" stroke="#ff9800" stroke-width="2"/>
      </g>
      <g data-g="temps">
        ${circle('temp_inverter', 232, 68, '#ff9800')}${circle('temp_inner', 232, 222, '#ff9800')}
      </g>
      <g data-g="smoke" data-click="smoke" transform="translate(0 ${Math.max(0, opt.length * 24 - 20)})">
        <circle cx="84" cy="255" r="26" fill="transparent"/>
        <g data-c="smoke" fill="#999"><path transform="translate(60 231) scale(2)" d="${ICON_SMOKE}"/></g>
      </g>
      <g data-g="fan" data-click="fan">
        <circle cx="232" cy="280" r="26" fill="transparent"/>
        <g data-c="fan" fill="#fff" fill-opacity=".75"><path transform="translate(208 256) scale(2)" d="${ICON_FAN}"/></g>
      </g>
      <g data-g="mode">
        ${box(345, 264, 140, 40)}${text('mode', 415, 289, 15, 'data-click="mode"')}
      </g>
      <g data-g="battery" transform="translate(0 18)">
        ${circle('bat_power', 234, 355, '#ff9800')}
        <g data-size="234,355" data-click="bat_power"><text data-c="arrow" x="234" y="343" font-size="11"></text></g>
        <g data-c="flow" display="none">${box(190, 392, 88, 26)}<text x="234" y="410" font-size="14" font-weight="bold"></text></g>
        ${box(190, 432, 88, 30)}${text('bat_temp', 234, 452, 16, 'data-click="bat_temp"')}
        ${circle('bat_total', 332, 395, '#ff9800')}
        ${circle('bat_soc', 429, 355, '#4caf50')}
        ${box(374, 405, 110, 74)}${text('bat_remain', 429, 430, 18, 'font-weight="bold" data-click="bat_remain"')}
        <g data-c="remain_label">${label('Zbývající', 429, 451, 12, 'style="fill:inherit"')}${label('kapacita baterie', 429, 467, 12, 'style="fill:inherit"')}</g>
      </g>
      </g>
      <g data-g="custom"></g>
    </svg><div class="icons"></div><div class="tip" hidden></div></div></ha-card>`;

    (this.config.hidden || []).forEach(g => this.shadowRoot.querySelector(`[data-g="${g}"]`)?.remove());
    this.buildCustom();

    if (this.config.show_tooltips !== false) this.initTooltip();

    this.shadowRoot.querySelector('svg').addEventListener('click', ev => {
      const own = ev.target.closest('[data-item]');
      if (own) {
        const entityId = this.config.items[own.dataset.item].entity;
        if (entityId) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
        return;
      }
      const key = ev.target.closest('[data-click]')?.dataset.click;
      const id = this.e[key];
      if (!id || !this._hass) return;
      if (key === 'fan') this._hass.callService('homeassistant', 'toggle', { entity_id: id });
      else this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true }));
    });
  }

  // Název položky u kurzoru myši (na dotykových displejích se nezobrazuje).
  initTooltip() {
    const svg = this.shadowRoot.querySelector('svg'), tip = this.shadowRoot.querySelector('.tip');
    svg.addEventListener('pointermove', ev => {
      const own = ev.target.closest('[data-item]');
      const el = ev.target.closest('[data-k], [data-click]');
      let title = '';
      if (own) {
        const it = this.config.items[own.dataset.item];
        title = it.name || this._hass?.states[it.entity]?.attributes.friendly_name || it.entity || '';
      } else if (el) {
        title = ENTITY_LABELS[el.dataset.k || el.dataset.click] || '';
      }
      tip.hidden = !title || ev.pointerType !== 'mouse';
      if (tip.hidden) return;
      tip.textContent = title;
      const box = tip.parentNode.getBoundingClientRect();
      const x = ev.clientX - box.left, y = ev.clientY - box.top;
      // u pravého a dolního okraje se bublina překlopí, aby ji karta neořízla
      tip.style.left = `${x + 14 + tip.offsetWidth > box.width ? Math.max(0, x - tip.offsetWidth - 8) : x + 14}px`;
      tip.style.top = `${y + 18 + tip.offsetHeight > box.height ? y - tip.offsetHeight - 8 : y + 18}px`;
    });
    svg.addEventListener('pointerleave', () => { tip.hidden = true; });
  }

  badgeScale() { return (Number(this.config.badge_size) || 100) / 100; }

  buildCustom() {
    const layer = this.shadowRoot.querySelector('[data-g="custom"]');
    const icons = this.shadowRoot.querySelector('.icons');
    const add = (parent, tag, attrs) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      return parent.appendChild(el);
    };
    (this.config.items || []).forEach((it, n) => {
      const g = add(layer, 'g', { 'data-item': n, 'data-click': 'item' });
      if (it.shape === 'kolecko') add(g, 'circle', { r: 34, fill: '#000', 'fill-opacity': .72, 'stroke-width': 4 });
      else add(g, 'rect', { rx: 12, fill: '#000', opacity: .62 });
      if (it.name) add(g, 'text', { 'font-size': 16, class: 'name' }).textContent = it.name;
      add(g, 'text', { 'font-size': 19, 'font-weight': 'bold', class: 'val' });
      if (it.icon) {
        const icon = icons.appendChild(document.createElement('ha-icon'));
        icon.dataset.n = n;
        icon.setAttribute('icon', it.icon);
      }
    });
  }

  // Rozmístí popisek, hodnotu a ikonu; obdélník se přizpůsobí obsahu.
  layoutCustom(g, it) {
    const x = Number(it.x ?? 72), y = Number(it.y ?? 540);
    const name = g.querySelector('.name'), val = g.querySelector('.val');
    const pos = it.icon ? it.icon_position || 'vlevo' : '';
    const side = pos === 'vlevo' || pos === 'vpravo';
    const size = 26 * (Number(it.icon_size) || 100) / 100, gap = 6;
    const k = (Number(it.text_size) || 100) / 100;
    name?.setAttribute('font-size', 16 * k);
    val.setAttribute('font-size', 19 * k);
    const place = (el, px, py) => { el?.setAttribute('x', px); el?.setAttribute('y', py); };
    let ix = x, iy = y, scale = 1;

    if (it.shape === 'kolecko') {
      scale = this.badgeScale();
      const circle = g.querySelector('circle');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      g.setAttribute('transform', scaleAt(x, y, scale));
      place(val, x, y + 7 * k);
      place(name, x, y + 36 + 16 * k + (pos === 'pod' ? size + 4 : 0));
      const away = 34 + size / 2 + 4;
      if (side) ix = x + (pos === 'vlevo' ? -away : away);
      else iy = y + (pos === 'nad' ? -away : away);
    } else {
      const width = el => el ? el.getComputedTextLength() || el.textContent.length * el.getAttribute('font-size') * .55 : 0;
      const textW = Math.max(width(name), width(val));
      const textH = (name ? 42 : 22) * k;
      const extra = it.icon ? size + gap : 0;
      const w = Math.max(100, side ? textW + extra + 24 : Math.max(textW, size) + 24);
      const h = Math.max(50, side || !it.icon ? Math.max(textH, it.icon ? size : 0) + 16 : textH + extra + 16);
      const rect = g.querySelector('rect');
      Object.entries({ x: x - w / 2, y: y - h / 2, width: w, height: h }).forEach(([k, v]) => rect.setAttribute(k, v));

      let tx = x, ty = y - textH / 2;
      if (side) {
        const left = x - (textW + extra) / 2;
        ix = pos === 'vlevo' ? left + size / 2 : left + textW + gap + size / 2;
        tx = pos === 'vlevo' ? left + extra + textW / 2 : left + textW / 2;
      } else if (it.icon) {
        const top = y - (textH + extra) / 2;
        iy = pos === 'nad' ? top + size / 2 : top + textH + gap + size / 2;
        ty = pos === 'nad' ? top + extra : top;
      }
      place(name, tx, ty + 15 * k);
      place(val, tx, ty + textH - 4 * k);
    }

    const icon = this.shadowRoot.querySelector(`.icons [data-n="${g.dataset.item}"]`);
    if (!icon) return;
    // ikony leží v HTML vrstvě nad obrázkem, pozice a velikost v procentech šířky karty
    const sx = x + (ix - x) * scale, sy = y + (iy - y) * scale;
    icon.style.left = `${sx / 5}%`;
    icon.style.top = `${sy / 578 * 100}%`;
    icon.style.setProperty('--mdc-icon-size', `${size * scale / 5}cqw`);
    icon.style.color = Array.isArray(it.icon_color) ? `rgb(${it.icon_color.join(',')})` : it.icon_color || '#fff';
  }

  format(s) {
    if (!s || ['unknown', 'unavailable'].includes(s.state)) return '–';
    return this._hass.formatEntityState ? this._hass.formatEntityState(s)
      : `${s.state} ${s.attributes.unit_of_measurement || ''}`.trim();
  }

  updateCustom() {
    this.shadowRoot.querySelectorAll('[data-item]').forEach(g => {
      const it = this.config.items[g.dataset.item];
      const s = this._hass.states[it.entity];
      const v = parseFloat(s?.state);
      let color = COLORS[it.color] || '#fff';
      for (const n of [1, 2]) {
        const limit = it['limit' + n];
        if (limit !== undefined && limit !== '' && v >= Number(limit)) color = COLORS[it['color' + n]] || color;
      }
      g.querySelector('.val').textContent = this.format(s);
      g.querySelector('.val').style.fill = color;
      g.querySelector('circle')?.setAttribute('stroke', color);
      this.layoutCustom(g, it);
    });
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.shadowRoot) return;
    const $ = q => this.shadowRoot.querySelector(q);
    const st = k => hass.states[this.e[k]];
    const num = k => parseFloat(st(k)?.state);
    const style = (q, prop, value) => { const el = $(q); if (el) el.style[prop] = value; };

    this.shadowRoot.querySelectorAll('text[data-k]').forEach(el => {
      const k = el.dataset.k;
      let value = this.format(st(k));
      // celkem nabito na celá čísla, v detailu entity zůstává přesná hodnota
      const total = k === 'bat_total' ? parseFloat(st(k)?.state) : NaN;
      if (!isNaN(total)) value = `${Math.round(total).toLocaleString(hass.locale?.language || 'cs')} ${st(k).attributes.unit_of_measurement || ''}`;
      if (el.dataset.badge) {
        const unit = st(k)?.attributes.unit_of_measurement || '';
        value = value.replace(unit, '').trim();
        const tag = $(`[data-unit="${k}"]`);
        tag.textContent = unit;
        el.style.fontSize = value.length > 5 ? '13px' : '';
      }
      el.textContent = ({ sn: 'SN: ', firmware: 'FW: ', ac_power: 'Výkon: ' }[k] || '') + value;
    });

    const state = st('state')?.state || '';
    style('[data-k="state"]', 'fill', /fault|error/i.test(state) ? '#f44336'
      : /^(normal|run|wait mode)/i.test(state) ? '#4caf50' : '#ff9800');

    const mode = st('mode')?.state || '';
    style('[data-k="mode"]', 'fill', /self ?use/i.test(mode) ? '#4caf50'
      : /feed/i.test(mode) ? '#ff9800' : /backup/i.test(mode) ? '#03a9f4' : '#fff');

    // kladný výkon = nabíjení, záporný = vybíjení, nula = klid
    const power = num('bat_power');
    const flow = power > 0 ? { color: '#35c759', arrow: '▼', title: 'Nabíjení' }
      : power < 0 ? { color: '#f44336', arrow: '▲', title: 'Vybíjení' }
      : { color: power === 0 ? '#ff9800' : '#888', arrow: '', title: '' };
    style('[data-c="bat_power"]', 'stroke', flow.color);
    style('[data-p="bat_power"]', 'fill', flow.color);
    const arrow = $('[data-c="arrow"]');
    if (arrow) { arrow.textContent = flow.arrow; arrow.style.fill = flow.color; }
    const flowBox = $('[data-c="flow"]');
    if (flowBox) {
      flowBox.setAttribute('display', flow.title && this.config.show_flow_text !== false ? 'inline' : 'none');
      // střed textu vůči kolečku (234, 355); odstup roste s velikostí odznaků
      const k = this.badgeScale();
      const [cx, cy] = {
        pod: [234, 355 + Math.max(50, 35 * k + 13)], nad: [234, 355 - 28 * k - 15],
        vlevo: [234 - 28 * k - 48, 355], vpravo: [234 + 28 * k + 48, 355],
      }[this.config.flow_position] || [234, 355 + Math.max(50, 35 * k + 13)];
      const dx = cx - 234 + (Number(this.config.flow_dx) || 0), dy = cy - 405 + (Number(this.config.flow_dy) || 0);
      flowBox.setAttribute('transform', `translate(${dx} ${dy})`);
      const bg = this.config.flow_background !== false;
      flowBox.querySelector('rect').setAttribute('display', bg ? 'inline' : 'none');
      // bez pozadí dostane text tmavý obrys, aby byl čitelný na světlé baterii
      flowBox.classList.toggle('outline', !bg);
      const t = flowBox.querySelector('text');
      t.textContent = flow.title;
      t.style.fill = flow.color;
    }

    const soc = num('bat_soc');
    const socColor = isNaN(soc) ? '#888' : soc >= 75 ? '#4caf50' : soc >= 30 ? '#ff9800' : '#f44336';
    style('[data-c="bat_soc"]', 'stroke', socColor);
    style('[data-p="bat_soc"]', 'fill', socColor);
    style('[data-c="remain_label"]', 'fill', socColor);

    this.shadowRoot.querySelectorAll('[data-size]').forEach(el => {
      const [x, y] = el.dataset.size.split(',');
      el.setAttribute('transform', scaleAt(x, y, this.badgeScale()));
    });

    const smoke = $('[data-c="smoke"]');
    if (smoke) {
      // zelená jen při potvrzeném klidu, nedostupný senzor zůstává šedý
      const value = st('smoke')?.state;
      smoke.style.fill = value === 'on' ? '#ff1f1f' : value === 'off' ? '#35e04a' : '#999';
      smoke.classList.toggle('alarm', value === 'on');
      smoke.classList.toggle('ok', value === 'off');
      smoke.firstElementChild.setAttribute('d', value === 'on' ? ICON_SMOKE_ALERT : ICON_SMOKE);
    }

    const fan = $('[data-c="fan"]');
    if (fan) {
      const on = st('fan')?.state === 'on';
      fan.classList.toggle('spin', on);
      fan.style.fill = on ? '#03a9f4' : '#fff';
      fan.style.fillOpacity = on ? '1' : '.75';
    }
    this.updateCustom();
  }

  static getConfigElement() { return document.createElement('solax-card-editor'); }
  static getStubConfig() { return {}; }

  getCardSize() { return 12; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: 'auto' }; }
}
if (!customElements.get('solax-card')) customElements.define('solax-card', SolaxCard);
else console.warn('solax-card je načtena dvakrát, odstraňte starý zdroj v Nastavení → Ovládací panely → Zdroje.');

const opts = o => ({ select: { mode: 'dropdown', options: Object.entries(o).map(([value, label]) => ({ value, label })) } });
const COLOR_NAMES = { bila: 'Bílá', zelena: 'Zelená', oranzova: 'Oranžová', cervena: 'Červená', modra: 'Modrá', tyrkysova: 'Tyrkysová' };
const slider = max => ({ number: { min: 0, max, step: 1, mode: 'slider' } });
const num = { number: { mode: 'box', step: 'any' } };
const ITEM_SCHEMA = [
  { name: 'entity', selector: { entity: {} } },
  { name: 'name', selector: { text: {} } },
  { name: 'shape', selector: opts({ box: 'Obdélník', kolecko: 'Odznak' }) },
  { name: 'x', selector: slider(500) },
  { name: 'y', selector: slider(578) },
  { name: 'text_size', selector: { number: { min: 60, max: 200, step: 5, mode: 'slider' } } },
  { name: 'color', selector: opts(COLOR_NAMES) },
  { name: 'icon', selector: { icon: {} } },
  { name: 'icon_position', selector: opts({ vlevo: 'Vlevo vedle textu', vpravo: 'Vpravo vedle textu', nad: 'Nad textem', pod: 'Pod textem' }) },
  { name: 'icon_size', selector: { number: { min: 50, max: 250, step: 5, mode: 'slider' } } },
  { name: 'icon_color', selector: { color_rgb: {} } },
  { name: 'limit1', selector: num }, { name: 'color1', selector: opts(COLOR_NAMES) },
  { name: 'limit2', selector: num }, { name: 'color2', selector: opts(COLOR_NAMES) },
];
const LABELS = { show_tooltips: 'Zobrazit nápovědu (název po najetí myší)', text_size: 'Velikost textu v %', icon_size: 'Velikost ikony v %', icon: 'Ikona (MDI)', icon_position: 'Umístění ikony', icon_color: 'Barva ikony', entity: 'Entita', name: 'Popisek', shape: 'Tvar', x: 'Vodorovně (X)', y: 'Svisle (Y)', color: 'Základní barva',
  limit1: 'Od hodnoty 1', color1: 'Barva od hodnoty 1', limit2: 'Od hodnoty 2 (vyšší)', color2: 'Barva od hodnoty 2',
  width: 'Největší šířka karty v px (0 = celá dostupná)', badge_size: 'Velikost kulatých odznaků v %', hidden: 'Skrýt části karty', image: 'Obrázek pozadí', show_flow_text: 'Zobrazit text Nabíjení / Vybíjení',
  show_battery: 'Zobrazit baterie', flow_background: 'Text s pozadím', flow_position: 'Umístění textu', flow_dx: 'Doladění vodorovně', flow_dy: 'Doladění svisle' };
const ENTITY_LABELS = {
  state: 'Stav střídače', sn: 'Sériové číslo', type: 'Typ střídače', firmware: 'Firmware', mode: 'Režim', ac_power: 'Výkon střídače',
  temp_inverter: 'Teplota střídače', temp_inner: 'Vnitřní teplota střídače', room_temp: 'Teplota v místnosti', room_hum: 'Vlhkost v místnosti',
  p1: 'Výkon L1', p2: 'Výkon L2', p3: 'Výkon L3', u1: 'Napětí L1', u2: 'Napětí L2', u3: 'Napětí L3', i1: 'Proud L1', i2: 'Proud L2', i3: 'Proud L3',
  bat_power: 'Výkon baterie', bat_soc: 'Nabití baterie (SoC)', bat_temp: 'Teplota baterie', bat_total: 'Celkem nabito', bat_remain: 'Zbývající kapacita',
  smoke: 'Kouřový senzor', fan: 'Chlazení (spínač)', pv: 'Výkon panelů (volitelné)', grid: 'Výkon sítě (volitelné)', load: 'Spotřeba domu (volitelné)',
};
const MAIN_SCHEMA = [
  { name: 'width', selector: { number: { min: 0, max: 1600, step: 10, mode: 'slider' } } },
  { name: 'image', selector: { text: {} } },
  { name: 'badge_size', selector: { number: { min: 70, max: 140, step: 5, mode: 'slider' } } },
  { name: 'show_tooltips', selector: { boolean: {} } },
  { name: 'hidden', selector: { select: { multiple: true, mode: 'list', options: Object.entries({
    room: 'Technická místnost', info: 'Informace o střídači', power: 'Výkon', phases: 'Fáze L1–L3', temps: 'Teploty střídače',
    smoke: 'Kouřový senzor', fan: 'Ventilátor', mode: 'Režim' }).map(([value, label]) => ({ value, label })) } } },
];

const BATTERY_SCHEMA = [
  { name: 'show_battery', selector: { boolean: {} } },
  { name: 'show_flow_text', selector: { boolean: {} } },
  { name: 'flow_background', selector: { boolean: {} } },
  { name: 'flow_position', selector: opts({ pod: 'Pod odznakem', nad: 'Nad odznakem', vlevo: 'Vlevo od odznaku', vpravo: 'Vpravo od odznaku' }) },
  { name: 'flow_dx', selector: { number: { min: -100, max: 100, step: 1, mode: 'slider' } } },
  { name: 'flow_dy', selector: { number: { min: -100, max: 100, step: 1, mode: 'slider' } } },
];

class SolaxCardEditor extends HTMLElement {
  setConfig(config) { this._config = JSON.parse(JSON.stringify(config)); this.render(); }
  set hass(hass) { this._hass = hass; this.shadowRoot?.querySelectorAll('ha-form').forEach(f => { f.hass = hass; }); }

  emit(config) {
    this._config = config;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true }));
    this.render();
  }

  form(parent, schema, data, onChange) {
    const f = document.createElement('ha-form');
    f.hass = this._hass; f.schema = schema; f.data = data;
    f.computeLabel = s => (schema[0].name === 'state' ? ENTITY_LABELS[s.name] : LABELS[s.name]) || s.name;
    f.computeHelper = s => s.name === 'image'
      ? 'Prázdné pole = přibalený obrázek. Cesta pro vlastní obrázek, například /local/moje_pozadi.png (soubor v /config/www/).'
      : undefined;
    f.addEventListener('value-changed', ev => { ev.stopPropagation(); onChange(ev.detail.value); });
    return parent.appendChild(f);
  }

  panel(title) {
    const d = document.createElement('details');
    d.appendChild(document.createElement('summary')).textContent = title;
    return this.shadowRoot.appendChild(d);
  }

  data() {
    const c = this._config;
    return [
      { width: c.width || 0, badge_size: c.badge_size || 100, show_tooltips: c.show_tooltips !== false, image: c.image || '', hidden: (c.hidden || []).filter(h => h !== 'battery') },
      { show_battery: !(c.hidden || []).includes('battery'), show_flow_text: c.show_flow_text !== false,
        flow_background: c.flow_background !== false, flow_position: c.flow_position || 'pod', flow_dx: c.flow_dx || 0, flow_dy: c.flow_dy || 0 },
      { ...DEFAULTS, ...(c.entities || {}) },
      ...(c.items || []).map(it => ({ text_size: 100, icon_size: 100, ...it })),
    ];
  }

  render() {
    this.shadowRoot || this.attachShadow({ mode: 'open' });
    const items = this._config.items || [];
    const data = this.data();
    // Formuláře se vytvářejí jen při změně počtu položek, aby se při psaní neztrácel kurzor.
    if (this._count === items.length) {
      this.shadowRoot.querySelectorAll('ha-form').forEach((f, n) => { f.data = data[n]; });
      this.shadowRoot.querySelectorAll('[data-title]').forEach((el, n) => { el.textContent = items[n].name || items[n].entity || `Položka ${n + 1}`; });
      return;
    }
    const added = this._count !== undefined && items.length > this._count;
    this._count = items.length;
    this.shadowRoot.innerHTML = `<style>details{border:1px solid var(--divider-color,#ccc);border-radius:8px;padding:10px;margin:10px 0}
      summary{cursor:pointer;font-weight:bold;margin-bottom:4px} button{padding:8px 14px;border-radius:8px;border:1px solid var(--divider-color,#ccc);
      background:none;color:inherit;cursor:pointer;margin-top:8px}</style>`;

    this.form(this.shadowRoot, MAIN_SCHEMA, data[0], v => {
      const battery = (this._config.hidden || []).filter(h => h === 'battery');
      const next = { ...this._config, ...v, hidden: [...(v.hidden || []), ...battery] };
      // výchozí obrázek se do konfigurace neukládá, aby fungoval i po přesunu karty
      if (!next.image || next.image === DEFAULT_IMAGE) delete next.image;
      this.emit(next);
    });

    this.form(this.panel('Baterie'), BATTERY_SCHEMA, data[1], v => {
      const { show_battery, ...rest } = v;
      const hidden = (this._config.hidden || []).filter(h => h !== 'battery');
      if (show_battery === false) hidden.push('battery');
      this.emit({ ...this._config, ...rest, hidden });
    });

    const ents = this.panel('Entity vestavěných položek');
    this.form(ents, Object.keys(DEFAULTS).map(name => ({ name, selector: { entity: {} } })), data[2], v => {
      const entities = {};
      for (const k of Object.keys(DEFAULTS)) if ((v[k] || '') !== DEFAULTS[k]) entities[k] = v[k] || '';
      this.emit({ ...this._config, entities });
    });

    items.forEach((it, n) => {
      const p = this.panel('');
      p.querySelector('summary').dataset.title = '1';
      p.querySelector('summary').textContent = it.name || it.entity || `Položka ${n + 1}`;
      p.open = added && n === items.length - 1;
      this.form(p, ITEM_SCHEMA, data[n + 3], v => {
        const next = [...this._config.items]; next[n] = v;
        this.emit({ ...this._config, items: next });
      });
      const del = p.appendChild(document.createElement('button'));
      del.textContent = 'Odstranit položku';
      del.onclick = () => this.emit({ ...this._config, items: this._config.items.filter((_, i) => i !== n) });
    });

    const add = this.shadowRoot.appendChild(document.createElement('button'));
    add.textContent = '+ Přidat položku';
    add.onclick = () => this.emit({ ...this._config, items: [...(this._config.items || []), { shape: 'box', x: 72, y: 540, color: 'bila' }] });
  }
}
if (!customElements.get('solax-card-editor')) customElements.define('solax-card-editor', SolaxCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some(c => c.type === 'solax-card')) window.customCards.push({ type: 'solax-card', name: 'SolaX FVE', description: 'Přehled FVE SolaX' });
console.info(`SolaX FVE karta ${VERSION}`);
