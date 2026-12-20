// Full-body character art for the two selection stands. Each cell is a 320px square.
window.Lineup = (() => {
  'use strict';
  const sheet = new Image();
  sheet.src = 'assets/lineup.webp';
  const ready = sheet.decode().catch(() => null);
  const { sin, cos, PI } = Math,
    tau = 2 * PI;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Coordinates on each character in the reference 443px design grid.
  const jewels = [
    [223, 66],
    [153, 59],
    [145, 256],
    [308, 294],
    [160, 276],
    [278, 235],
    [261, 64],
    [226, 313],
  ];
  const eyes = [
    null,
    null,
    null,
    null,
    null,
    [
      [268, 137],
      [309, 148],
    ],
    [
      [270, 135],
      [321, 147],
    ],
    [
      [281, 136],
      [325, 148],
    ],
  ];

  function light(c, x, y, r, tint) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, tint + 'cf');
    g.addColorStop(1, tint + '00');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function glint(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4,
        d = j % 2 ? r * 0.24 : r;
      c.lineTo(x + cos(a) * d * 0.78, y + sin(a) * d);
    }
    c.fill();
  }
  function draw(c, hero, side, time) {
    const { id, color } = hero;
    const t = reduced.matches ? 0 : time + side * 1.38 + id * 0.34;
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.save();
    c.scale(0.8, 0.8);
    c.translate(240, 404);
    if (side) c.scale(-1, 1);
    c.globalAlpha = 0.54;
    light(c, 0, -195, 219, color);
    c.globalAlpha = 1;
    // Thin rotating inlay on the pedestal, with a stationary contact shadow.
    c.save();
    c.translate(9, -2);
    c.scale(1, 0.141);
    c.beginPath();
    c.arc(0, 0, 193, 0, tau);
    c.fillStyle = '#08152e';
    c.fill();
    light(c, 0, 0, 195, color);
    c.lineWidth = 6;
    c.strokeStyle = color;
    c.stroke();
    c.lineWidth = 3;
    c.strokeStyle = '#ffe6a1';
    c.beginPath();
    c.arc(0, 0, 167, 0, tau);
    c.stroke();
    c.rotate(0.19 * t);
    for (let j = 0; j < 24; j++) {
      c.rotate(PI / 12);
      c.fillStyle = j % 3 ? '#ead397' : '#fffce3';
      c.fillRect(j % 3 ? 172 : 168, -3, j % 3 ? 10 : 20, 6);
    }
    c.restore();
    c.fillStyle = '#070c20b0';
    c.beginPath();
    c.ellipse(20, -6, 117, 12, 0, 0, tau);
    c.fill();
    for (let j = 0; j < 27; j++) {
      const u = (t * 0.218 + j * 0.618) % 1;
      const x = sin(j * 12.34) * 212 + 6 * cos(u * 3 + j);
      const y = -u * 391;
      c.globalAlpha = sin(PI * u) * 0.94;
      if (j % 4) {
        c.fillStyle = color;
        c.fillRect(x, y, 4, 4);
      } else glint(c, x, y, 6 + 4 * cos(t * 4 + j), '#fff2c1');
    }
    c.globalAlpha = 1;
    if (sheet.naturalWidth) {
      // Sample at native resolution once. CSS fits the complete scene to the device.
      const x = -208.75,
        y = -399;
      c.drawImage(sheet, (id % 4) * 320, (id >> 2) * 320, 320, 320, x, y, 400, 400);
      c.translate(x, y);
      c.scale(400 / 443, 400 / 443);
      c.globalCompositeOperation = 'lighter';
      if (eyes[id]) {
        c.globalAlpha = 0.35 + 0.22 * sin(t * 4.1);
        for (const [a, b] of eyes[id]) light(c, a, b, 23, id === 7 ? '#29ffff' : '#ffb420');
      }
      for (const [j, [a, b]] of [jewels[id], [44, 166]].entries()) {
        const pulse = Math.max(0, sin(t * 2.15 + j * 2)) ** 18;
        if (pulse < 0.01) continue;
        c.globalAlpha = 0.9 * pulse;
        light(c, a, b, 27, '#ffcf75');
        glint(c, a, b, 22, '#fffaf0');
      }
    } else if (sheet.complete) {
      Heroes.draw(c, id, 'idle', (t * 0.95) % 1, 0, -4, 340, 'front');
    }
    c.restore();
  }
  return { ready, draw };
})();
