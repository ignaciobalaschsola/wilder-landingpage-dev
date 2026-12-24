/* The same paper world as the pop-up, drawn all the way to the window edges. */
(() => {
  'use strict';

  const clamp = value => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  const mix = (a, b, t) => a + (b - a) * t;
  const tint = (a, b, t) =>
    `rgb(${a.map((channel, i) => Math.round(mix(channel, b[i], t))).join(',')})`;

  // Each pair is the position of a paper cut and its elevation above the water.
  // The low centre leaves a gap for the mountains on the travel ticket.
  const farCuts = [
    [-.15,.09],[-.045,.13],[.025,.115],[.087,.185],[.119,.168],
    [.185,.245],[.232,.162],[.27,.182],[.324,.108],[.35,.122],
    [.425,.079],[.49,.115],[.55,.07],[.596,.098],[.655,.086],
    [.715,.151],[.751,.135],[.818,.215],[.855,.167],[.929,.194],
    [.987,.138],[1.058,.168],[1.15,.132]
  ];
  const nearCuts = [
    [-.16,.14],[-.058,.112],[.013,.133],[.075,.083],[.135,.094],
    [.204,.057],[.265,.069],[.333,.033],[.39,.037],[.46,.013],
    [.517,.025],[.569,.016],[.643,.036],[.7,.031],[.772,.079],
    [.823,.068],[.898,.118],[.948,.096],[1.041,.152],[1.16,.109]
  ];

  function shape(ctx, points, color) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function ridge(ctx, cuts, width, height, baseline, relief, drift, baseColor, foldColor) {
    const points = cuts.map(([position, elevation]) =>
      [(position + drift) * width, baseline - elevation * relief]);
    shape(ctx, [...points, [points.at(-1)[0], height], [points[0][0], height]], baseColor);
    // Fold only the leeward faces. The intervening paper stays quiet.
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i];
      if (y >= points[i - 1][1] || y >= points[i + 1][1]) continue;
      const next = points[i + 1];
      shape(ctx, [[x, y], next, [next[0] + .019 * width, baseline + 1],
        [x - .009 * width, baseline + 1]], foldColor);
    }
  }

  const shoreCuts = [
    [-.15,.84],[-.04,.85],[.055,.878],[.14,.881],[.236,.908],[.325,.909],
    [.403,.932],[.49,.938],[.584,.927],[.67,.927],[.764,.905],
    [.86,.899],[.947,.868],[1.045,.859],[1.15,.838]
  ];

  function shoreLayer(ctx, width, height, coast, drift, lift, color) {
    const points = shoreCuts.map(([x, y]) =>
      [(x + drift) * width, (y + (1 - coast) * .29 + lift) * height]);
    shape(ctx, [...points, [width * 1.2, height], [-width * .2, height]], color);
  }

  function drawWilderPanorama(canvas, coast = 0, camera = 0) {
    const bounds = canvas.getBoundingClientRect();
    const {width, height} = bounds;
    if (!width || !height) return;
    const density = window.WilderPaper.density(width, height, canvas.wilderMagnification);
    const pixelWidth = Math.max(1, Math.round(width * density));
    const pixelHeight = Math.max(1, Math.round(height * density));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);

    coast = clamp(coast);
    camera = clamp(camera);
    const sea = coast * coast * (3 - 2 * coast);
    const sky = ctx.createLinearGradient(0, height * .2, 0, height * .74);
    // Violet-grey morning above the fjord opens into apricot light over the beach.
    sky.addColorStop(0, tint([202,197,201], [247,211,183], sea));
    sky.addColorStop(.58, tint([236,211,190], [251,224,190], sea));
    sky.addColorStop(1, tint([249,222,184], [240,207,181], sea));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const horizon = height * (.691 - sea * .058 - camera * .012);
    const relief = Math.min(height, width * .93);
    // Small groups of wind-sheared cloud sit on different planes of the sky.
    for (const [cx,cy,span] of [[.11,.36,.15],[.19,.385,.06],[.72,.29,.12],[.82,.31,.065]]) {
      const x = width * (cx + (camera-.5)*.011), y = height*cy, w = width*span;
      ctx.fillStyle = '#fff0d844';
      ctx.beginPath();
      ctx.moveTo(x-w*.5,y);
      ctx.bezierCurveTo(x-w*.32,y-height*.002,x-w*.15,y-height*.017,x+w*.12,y-height*.01);
      ctx.bezierCurveTo(x+w*.29,y-height*.009,x+w*.37,y-height*.002,x+w*.58,y);
      ctx.bezierCurveTo(x+w*.25,y+height*.002,x-w*.09,y+height*.004,x-w*.5,y);
      ctx.fill();
    }
    ridge(ctx, farCuts, width, height, horizon + .007 * height, relief * (1 - sea * .83),
      (camera - .5) * .031, tint([175,166,172],[202,191,178],sea),
      tint([160,157,167],[184,179,174],sea));
    ridge(ctx, nearCuts, width, height, horizon, relief * (1 - sea * .69),
      (camera - .5) * .064, tint([146,164,159],[164,179,166],sea),
      tint([127,149,150],[146,164,159],sea));

    const water = ctx.createLinearGradient(0, horizon, 0, height);
    water.addColorStop(0, tint([164,189,180],[152,192,185],sea));
    water.addColorStop(.56, tint([110,161,157],[101,165,161],sea));
    water.addColorStop(1, tint([87,142,140],[149,202,183],sea));
    ctx.fillStyle = water;
    ctx.fillRect(0, horizon, width, height - horizon);
    // Very thin broken slivers of reflected light follow the camera at water level.
    const spacing = Math.max(200, Math.min(height * .42, 430));
    for (let row = 0; row < 5; row++) {
      const y = horizon + height * (.025 + row * row * .015);
      const offset = (row * .381 + camera * .08) % 1;
      for (let i = -1; i * spacing < width; i++) {
        const x = (i + offset) * spacing;
        const length = spacing * (.12 + ((i + 4 + row) % 3) * .045);
        shape(ctx, [[x,y],[x + length * .72,y - .7],[x + length,y],
          [x + length * .3,y + .7]], row % 2 ? '#ffffff3d' : '#5c897627');
      }
    }

    if (sea > .01) {
      const drift = (camera - .5) * .053;
      shoreLayer(ctx, width, height, sea, drift, -.009, '#e7ead2');
      shoreLayer(ctx, width, height, sea, drift, 0, '#d7c6a6');
      shoreLayer(ctx, width, height, sea, drift, .013, '#ebd9b7');
    }
  }

  window.drawWilderPanorama = drawWilderPanorama;
})();
