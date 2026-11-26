// charts.js — small canvas charts drawn with plain 2D canvas calls, no library.
// Two kinds: horizontal bars for spending by category, and a donut for the
// spending share. Both size themselves to their canvas and redraw on demand.

function setupCanvas(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

function niceMax(value) {
  if (value <= 0) return 100;
  const step = Math.pow(10, Math.floor(Math.log10(value)));
  return Math.ceil(value / step) * step;
}

// Horizontal bar chart: rows of { label, value, color, budget? }.
// A thin marker line shows the budget limit when one is given.
export function drawBarChart(canvas, rows, formatValue) {
  const rowHeight = 34;
  const height = Math.max(120, rows.length * rowHeight + 18);
  const { ctx, width } = setupCanvas(canvas, height);
  const max = niceMax(Math.max(...rows.map((r) => Math.max(r.value, r.budget || 0)), 1));
  const labelW = 118;
  const valueW = 64;
  const barX = labelW;
  const barW = width - labelW - valueW - 8;
  const font = '12px system-ui, -apple-system, sans-serif';

  ctx.clearRect(0, 0, width, height);
  ctx.font = font;
  rows.forEach((row, i) => {
    const y = 10 + i * rowHeight;
    const barH = 18;
    ctx.fillStyle = '#33413a';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.label, labelW - 10, y + barH / 2);
    // Track
    ctx.fillStyle = '#e9efe9';
    roundRect(ctx, barX, y, barW, barH, 5);
    ctx.fill();
    // Value bar
    const w = Math.max(3, (row.value / max) * barW);
    ctx.fillStyle = row.color;
    roundRect(ctx, barX, y, w, barH, 5);
    ctx.fill();
    // Budget marker
    if (row.budget) {
      const bx = barX + (row.budget / max) * barW;
      ctx.fillStyle = '#1f2a25';
      ctx.fillRect(bx - 1, y - 3, 2, barH + 6);
    }
    // Value label: start it past the budget tick when one is drawn, so the
    // dark tick never hides the first digit (both are the same dark colour).
    let vx = barX + w + 6;
    if (row.budget) vx = Math.max(vx, barX + (row.budget / max) * barW + 6);
    ctx.fillStyle = '#1f2a25';
    ctx.textAlign = 'left';
    ctx.fillText(formatValue(row.value), vx, y + barH / 2);
  });
}

// Donut chart: slices of { label, value, color }. Labels sit beside the ring.
export function drawDonut(canvas, slices, formatValue) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const probeWidth = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  const narrow = probeWidth < 480;
  const shown = slices.filter((s) => s.value > 0);
  const height = narrow ? 260 + shown.length * 24 + 24 : 260;
  const { ctx, width } = setupCanvas(canvas, height);
  const cx = narrow ? width / 2 : 120;
  const cy = 130;
  const outer = 92;
  const inner = 58;
  const font = '12px system-ui, -apple-system, sans-serif';

  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.fillStyle = '#8a8f98';
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet this month', width / 2, height / 2);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.arc(cx, cy, inner, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.fillStyle = '#1f2a25';
  ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(formatValue(total), cx, cy - 2);
  ctx.font = font;
  ctx.fillStyle = '#5c665f';
  ctx.fillText('spent', cx, cy + 16);

  // Legend: beside the ring on wide canvases, below it on narrow ones
  // (a phone-width canvas has no room for a side legend).
  const lx = narrow ? 12 : 250;
  let ly = narrow ? cy + outer + 16 : 18;
  ctx.textAlign = 'left';
  for (const s of shown) {
    ctx.fillStyle = s.color;
    ctx.fillRect(lx, ly, 12, 12);
    ctx.fillStyle = '#33413a';
    ctx.font = font;
    const pct = Math.round((s.value / total) * 100);
    ctx.fillText(`${s.label} — ${formatValue(s.value)} (${pct}%)`, lx + 20, ly + 10);
    ly += 24;
  }
}

// Monthly trend: simple vertical bars for a list of { label, income, spent }.
export function drawTrendChart(canvas, months, formatValue) {
  const height = 240;
  const { ctx, width } = setupCanvas(canvas, height);
  const max = niceMax(Math.max(...months.flatMap((m) => [m.income, m.spent]), 1));
  const padTop = 26;
  const padBottom = 26;
  const plotH = height - padTop - padBottom;
  const slot = width / months.length;
  const barW = Math.min(26, slot / 3.4);
  const font = '12px system-ui, -apple-system, sans-serif';

  ctx.clearRect(0, 0, width, height);
  ctx.font = font;
  ctx.strokeStyle = '#dfe6df';
  ctx.fillStyle = '#8a8f98';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 4; g += 1) {
    const v = (max / 4) * g;
    const y = padTop + plotH - (v / max) * plotH;
    ctx.beginPath();
    ctx.moveTo(44, y);
    ctx.lineTo(width - 8, y);
    ctx.stroke();
    ctx.fillText(formatValue(v), 38, y + 4);
  }
  months.forEach((m, i) => {
    const cx = slot * i + slot / 2;
    const incomeH = (m.income / max) * plotH;
    const spentH = (m.spent / max) * plotH;
    ctx.fillStyle = '#4a9b6d';
    ctx.fillRect(cx - barW - 2, padTop + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#b34a6b';
    ctx.fillRect(cx + 2, padTop + plotH - spentH, barW, spentH);
    ctx.fillStyle = '#33413a';
    ctx.textAlign = 'center';
    ctx.fillText(m.label, cx, height - 8);
  });
  // Legend
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4a9b6d';
  ctx.fillRect(width - 150, 6, 12, 12);
  ctx.fillStyle = '#33413a';
  ctx.fillText('Income', width - 132, 16);
  ctx.fillStyle = '#b34a6b';
  ctx.fillRect(width - 78, 6, 12, 12);
  ctx.fillStyle = '#33413a';
  ctx.fillText('Spent', width - 60, 16);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
