import * as THREE from 'three';

// Deterministic pseudo-random generator so textures never flicker
function createRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface PizzaTextureSet {
  crustRawMap: THREE.CanvasTexture;
  crustBakedMap: THREE.CanvasTexture;
  crustBumpMap: THREE.CanvasTexture;
  crustRoughnessMap: THREE.CanvasTexture;
  sauceMap: THREE.CanvasTexture;
  sauceBumpMap: THREE.CanvasTexture;
  cheeseMap: THREE.CanvasTexture;
  cheeseBumpMap: THREE.CanvasTexture;
  pepperoniMap: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBumpMap: THREE.CanvasTexture;
  marbleMap: THREE.CanvasTexture;
}

let cachedTextures: PizzaTextureSet | null = null;

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function toTexture(
  canvas: HTMLCanvasElement,
  repeat = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function getPizzaTextures(): PizzaTextureSet {
  if (cachedTextures) return cachedTextures;

  const size = 512;

  // 1. Raw flour-dusted dough map
  const [rawC, rawCtx] = makeCanvas(size);
  {
    const rng = createRng(101);
    rawCtx.fillStyle = '#f1e4cf';
    rawCtx.fillRect(0, 0, size, size);

    // Subtle organic dough warmth blotches
    for (let i = 0; i < 180; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 12 + rng() * 44;
      const grad = rawCtx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, rng() > 0.5 ? 'rgba(255,250,242,0.35)' : 'rgba(222,199,166,0.28)');
      grad.addColorStop(1, 'rgba(241,228,207,0)');
      rawCtx.fillStyle = grad;
      rawCtx.beginPath();
      rawCtx.arc(x, y, r, 0, Math.PI * 2);
      rawCtx.fill();
    }

    // Semolina flour speckling
    for (let i = 0; i < 650; i++) {
      rawCtx.fillStyle = `rgba(255, 252, 245, ${0.15 + rng() * 0.4})`;
      rawCtx.beginPath();
      rawCtx.arc(rng() * size, rng() * size, 0.7 + rng() * 1.8, 0, Math.PI * 2);
      rawCtx.fill();
    }
  }

  // 2. Wood-fired blistered Neapolitan crust map
  const [bakedC, bakedCtx] = makeCanvas(size);
  {
    const rng = createRng(202);
    bakedCtx.fillStyle = '#d99e57';
    bakedCtx.fillRect(0, 0, size, size);

    // Toasted golden wheat variation
    for (let i = 0; i < 240; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 10 + rng() * 40;
      const grad = bakedCtx.createRadialGradient(x, y, 0, x, y, r);
      const tone = rng();
      if (tone < 0.45) {
        grad.addColorStop(0, 'rgba(237, 198, 134, 0.45)');
      } else if (tone < 0.8) {
        grad.addColorStop(0, 'rgba(182, 112, 46, 0.35)');
      } else {
        grad.addColorStop(0, 'rgba(130, 68, 22, 0.35)');
      }
      grad.addColorStop(1, 'rgba(217, 158, 87, 0)');
      bakedCtx.fillStyle = grad;
      bakedCtx.beginPath();
      bakedCtx.arc(x, y, r, 0, Math.PI * 2);
      bakedCtx.fill();
    }

    // Authentic Neapolitan leopard spots (charred blisters)
    for (let i = 0; i < 95; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const rx = 3 + rng() * 11;
      const ry = 2 + rng() * 9;
      const rot = rng() * Math.PI;
      bakedCtx.save();
      bakedCtx.translate(x, y);
      bakedCtx.rotate(rot);
      const grad = bakedCtx.createRadialGradient(0, 0, 0, 0, 0, Math.max(rx, ry));
      grad.addColorStop(0, 'rgba(34, 18, 10, 0.85)');
      grad.addColorStop(0.55, 'rgba(72, 34, 14, 0.55)');
      grad.addColorStop(1, 'rgba(140, 74, 24, 0)');
      bakedCtx.fillStyle = grad;
      bakedCtx.beginPath();
      bakedCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      bakedCtx.fill();
      bakedCtx.restore();
    }

    // Subtle flour dusting on blister rims
    for (let i = 0; i < 320; i++) {
      bakedCtx.fillStyle = `rgba(255, 246, 228, ${0.12 + rng() * 0.25})`;
      bakedCtx.beginPath();
      bakedCtx.arc(rng() * size, rng() * size, 0.6 + rng() * 1.4, 0, Math.PI * 2);
      bakedCtx.fill();
    }
  }

  // 3. Crust Bump + Roughness Maps
  const [crustBumpC, crustBumpCtx] = makeCanvas(size);
  const [crustRoughC, crustRoughCtx] = makeCanvas(size);
  {
    const rng = createRng(303);
    crustBumpCtx.fillStyle = '#808080';
    crustBumpCtx.fillRect(0, 0, size, size);
    crustRoughCtx.fillStyle = '#b8b8b8';
    crustRoughCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 350; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 4 + rng() * 24;
      const bGrad = crustBumpCtx.createRadialGradient(x, y, 0, x, y, r);
      const bright = rng() > 0.38;
      bGrad.addColorStop(0, bright ? 'rgba(235,235,235,0.45)' : 'rgba(55,55,55,0.35)');
      bGrad.addColorStop(1, 'rgba(128,128,128,0)');
      crustBumpCtx.fillStyle = bGrad;
      crustBumpCtx.beginPath();
      crustBumpCtx.arc(x, y, r, 0, Math.PI * 2);
      crustBumpCtx.fill();

      const rGrad = crustRoughCtx.createRadialGradient(x, y, 0, x, y, r);
      rGrad.addColorStop(0, bright ? 'rgba(230,230,230,0.35)' : 'rgba(130,130,130,0.35)');
      rGrad.addColorStop(1, 'rgba(184,184,184,0)');
      crustRoughCtx.fillStyle = rGrad;
      crustRoughCtx.beginPath();
      crustRoughCtx.arc(x, y, r, 0, Math.PI * 2);
      crustRoughCtx.fill();
    }
  }

  // 4. San Marzano Sauce Map & Bump (neutral tonal variation so material color tints it per pizza!)
  const [sauceC, sauceCtx] = makeCanvas(size);
  const [sauceBumpC, sauceBumpCtx] = makeCanvas(size);
  {
    const rng = createRng(404);
    sauceCtx.fillStyle = '#ebebeb';
    sauceCtx.fillRect(0, 0, size, size);
    sauceBumpCtx.fillStyle = '#808080';
    sauceBumpCtx.fillRect(0, 0, size, size);

    // Rich crushed tomato texture blotches
    for (let i = 0; i < 260; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 6 + rng() * 26;
      const grad = sauceCtx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, rng() > 0.4 ? 'rgba(255,255,255,0.35)' : 'rgba(155,155,155,0.38)');
      grad.addColorStop(1, 'rgba(235,235,235,0)');
      sauceCtx.fillStyle = grad;
      sauceCtx.beginPath();
      sauceCtx.arc(x, y, r, 0, Math.PI * 2);
      sauceCtx.fill();

      const bGrad = sauceBumpCtx.createRadialGradient(x, y, 0, x, y, r * 0.85);
      bGrad.addColorStop(0, 'rgba(220,220,220,0.4)');
      bGrad.addColorStop(1, 'rgba(128,128,128,0)');
      sauceBumpCtx.fillStyle = bGrad;
      sauceBumpCtx.beginPath();
      sauceBumpCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      sauceBumpCtx.fill();
    }

    // Crushed herb flecks (oregano/basil dots)
    for (let i = 0; i < 190; i++) {
      sauceCtx.fillStyle = `rgba(38, 52, 24, ${0.4 + rng() * 0.45})`;
      sauceCtx.save();
      sauceCtx.translate(rng() * size, rng() * size);
      sauceCtx.rotate(rng() * Math.PI);
      sauceCtx.fillRect(-1.5, -0.7, 3 + rng() * 2, 1.4);
      sauceCtx.restore();
    }
  }

  // 5. Melted Cheese Map & Bump (caramelized spots + creamy sheen)
  const [cheeseC, cheeseCtx] = makeCanvas(size);
  const [cheeseBumpC, cheeseBumpCtx] = makeCanvas(size);
  {
    const rng = createRng(505);
    cheeseCtx.fillStyle = '#fbf6ec';
    cheeseCtx.fillRect(0, 0, size, size);
    cheeseBumpCtx.fillStyle = '#828282';
    cheeseBumpCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 180; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 8 + rng() * 34;
      const g = cheeseCtx.createRadialGradient(x, y, 0, x, y, r);
      const roll = rng();
      if (roll < 0.65) {
        g.addColorStop(0, 'rgba(255, 250, 238, 0.6)');
      } else if (roll < 0.88) {
        g.addColorStop(0, 'rgba(235, 198, 126, 0.48)');
      } else {
        // Golden Maillard cheese blister
        g.addColorStop(0, 'rgba(176, 108, 36, 0.52)');
      }
      g.addColorStop(1, 'rgba(251,246,236,0)');
      cheeseCtx.fillStyle = g;
      cheeseCtx.beginPath();
      cheeseCtx.arc(x, y, r, 0, Math.PI * 2);
      cheeseCtx.fill();

      const bg = cheeseBumpCtx.createRadialGradient(x, y, 0, x, y, r * 0.8);
      bg.addColorStop(0, roll > 0.5 ? 'rgba(210,210,210,0.45)' : 'rgba(95,95,95,0.3)');
      bg.addColorStop(1, 'rgba(130,130,130,0)');
      cheeseBumpCtx.fillStyle = bg;
      cheeseBumpCtx.beginPath();
      cheeseBumpCtx.arc(x, y, r * 0.8, 0, Math.PI * 2);
      cheeseBumpCtx.fill();
    }
  }

  // 6. Cured Pepperoni Marbling Map
  const [pepC, pepCtx] = makeCanvas(256);
  {
    const rng = createRng(606);
    const rGrad = pepCtx.createRadialGradient(128, 128, 15, 128, 128, 128);
    rGrad.addColorStop(0, '#b5281c');
    rGrad.addColorStop(0.75, '#981d14');
    rGrad.addColorStop(1, '#580d09');
    pepCtx.fillStyle = rGrad;
    pepCtx.fillRect(0, 0, 256, 256);

    // Fat marbling dots
    for (let i = 0; i < 110; i++) {
      pepCtx.fillStyle = `rgba(250, 224, 200, ${0.4 + rng() * 0.45})`;
      pepCtx.beginPath();
      pepCtx.ellipse(
        rng() * 256,
        rng() * 256,
        1.5 + rng() * 4.5,
        1.2 + rng() * 3.5,
        rng() * Math.PI,
        0,
        Math.PI * 2
      );
      pepCtx.fill();
    }
  }

  // 7. Rich Walnut Wood Peel / Board Map & Bump
  const [woodC, woodCtx] = makeCanvas(size);
  const [woodBumpC, woodBumpCtx] = makeCanvas(size);
  {
    const rng = createRng(707);
    woodCtx.fillStyle = '#3d2516';
    woodCtx.fillRect(0, 0, size, size);
    woodBumpCtx.fillStyle = '#808080';
    woodBumpCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 2) {
      const wave = Math.sin(y * 0.05) * 14 + (rng() - 0.5) * 6;
      const shade = Math.floor(38 + Math.sin(y * 0.09 + wave * 0.05) * 14 + rng() * 10);
      woodCtx.fillStyle = `rgb(${shade + 22}, ${shade}, ${Math.max(12, shade - 14)})`;
      woodCtx.fillRect(0, y, size, 2);

      const bVal = Math.floor(110 + Math.sin(y * 0.14) * 28 + rng() * 14);
      woodBumpCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      woodBumpCtx.fillRect(0, y, size, 2);
    }

    // Subtle longitudinal grain streaks
    for (let i = 0; i < 80; i++) {
      const y = rng() * size;
      woodCtx.fillStyle = `rgba(24, 12, 6, ${0.18 + rng() * 0.25})`;
      woodCtx.fillRect(0, y, size, 1 + rng() * 3);
    }
  }

  // 8. Dark Travertine / Marble Prep Bench
  const [marbleC, marbleCtx] = makeCanvas(size);
  {
    const rng = createRng(808);
    marbleCtx.fillStyle = '#1b1817';
    marbleCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 18; i++) {
      marbleCtx.strokeStyle = `rgba(218, 204, 186, ${0.06 + rng() * 0.1})`;
      marbleCtx.lineWidth = 0.8 + rng() * 2.2;
      marbleCtx.beginPath();
      let x = rng() * size;
      let y = 0;
      marbleCtx.moveTo(x, y);
      for (let step = 0; step < 12; step++) {
        x += (rng() - 0.5) * 90;
        y += size / 12;
        marbleCtx.lineTo(x, y);
      }
      marbleCtx.stroke();
    }

    // Light flour dust near center prep spot
    const centerFlour = marbleCtx.createRadialGradient(256, 256, 30, 256, 256, 210);
    centerFlour.addColorStop(0, 'rgba(248, 240, 224, 0.14)');
    centerFlour.addColorStop(1, 'rgba(248, 240, 224, 0)');
    marbleCtx.fillStyle = centerFlour;
    marbleCtx.fillRect(0, 0, size, size);
  }

  cachedTextures = {
    crustRawMap: toTexture(rawC, 2, true),
    crustBakedMap: toTexture(bakedC, 2, true),
    crustBumpMap: toTexture(crustBumpC, 2, false),
    crustRoughnessMap: toTexture(crustRoughC, 2, false),
    sauceMap: toTexture(sauceC, 1, true),
    sauceBumpMap: toTexture(sauceBumpC, 1, false),
    cheeseMap: toTexture(cheeseC, 1, true),
    cheeseBumpMap: toTexture(cheeseBumpC, 1, false),
    pepperoniMap: toTexture(pepC, 1, true),
    woodMap: toTexture(woodC, 1, true),
    woodBumpMap: toTexture(woodBumpC, 1, false),
    marbleMap: toTexture(marbleC, 1, true),
  };

  return cachedTextures;
}
