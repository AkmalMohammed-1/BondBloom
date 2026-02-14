import { useEffect, useRef, useState } from 'react';
import { Application, Graphics, Container, Text, TextStyle } from 'pixi.js';

const COLORS = {
  Rainy: 0x4a4a4a,
  Sunny: 0x87ceeb,
  Blooming: 0x90ee90,
};

const TRUNK_COLOR = 0x5d4037;
const LEAF_COLORS = {
  seedling: 0x81c784,
  sprout: 0x66bb6a,
  sapling: 0x43a047,
  bloom: 0xff69b4,
  tree: 0x2e7d32,
};

const lerpColor = (start, end, amount) => {
  const sr = (start >> 16) & 0xff;
  const sg = (start >> 8) & 0xff;
  const sb = start & 0xff;
  const er = (end >> 16) & 0xff;
  const eg = (end >> 8) & 0xff;
  const eb = end & 0xff;
  const r = Math.round(sr + (er - sr) * amount);
  const g = Math.round(sg + (eg - sg) * amount);
  const b = Math.round(sb + (eb - sb) * amount);
  return (r << 16) | (g << 8) | b;
};

function drawSeedling(g, leafColor, trunkColor = TRUNK_COLOR) {
  // Small stem
  g.rect(-2, -20, 4, 20).fill(trunkColor);
  // Two small leaves
  g.ellipse(-8, -22, 8, 5).fill(leafColor);
  g.ellipse(8, -25, 8, 5).fill(leafColor);
}

function drawSprout(g, leafColor, trunkColor = TRUNK_COLOR) {
  // Thin trunk
  g.rect(-3, -35, 6, 35).fill(trunkColor);
  // Small leaf cluster
  g.circle(-10, -38, 10).fill(leafColor);
  g.circle(10, -40, 10).fill(leafColor);
  g.circle(0, -45, 12).fill(leafColor);
}

function drawSapling(g, leafColor, trunkColor = TRUNK_COLOR) {
  // Medium trunk
  g.rect(-5, -55, 10, 55).fill(trunkColor);
  // Triangle canopy (pine shape)
  g.poly([-25, -40, 0, -85, 25, -40]).fill(leafColor);
  g.poly([-20, -60, 0, -95, 20, -60]).fill(leafColor);
}

function drawBloom(g, leafColor, trunkColor = TRUNK_COLOR) {
  // Trunk
  g.rect(-6, -60, 12, 60).fill(trunkColor);
  // Branches
  g.rect(-25, -50, 20, 4).fill(trunkColor);
  g.rect(5, -55, 20, 4).fill(trunkColor);
  // Flowering canopy
  g.circle(0, -70, 22).fill(leafColor);
  g.circle(-18, -55, 14).fill(leafColor);
  g.circle(18, -60, 14).fill(leafColor);
  // Flower dots
  g.circle(-5, -75, 4).fill(0xfff176);
  g.circle(8, -65, 4).fill(0xfff176);
  g.circle(-12, -58, 3).fill(0xfff176);
}

function drawFullTree(g, leafColor, trunkColor = TRUNK_COLOR) {
  // Thick trunk
  g.rect(-8, -80, 16, 80).fill(trunkColor);
  // Branches
  g.rect(-35, -60, 28, 5).fill(trunkColor);
  g.rect(7, -70, 28, 5).fill(trunkColor);
  // Large round canopy
  g.circle(0, -85, 30).fill(leafColor);
  g.circle(-22, -65, 20).fill(leafColor);
  g.circle(22, -72, 20).fill(leafColor);
  g.circle(-10, -100, 18).fill(leafColor);
  g.circle(12, -98, 18).fill(leafColor);
}

const DRAW_FNS = {
  seedling: drawSeedling,
  sprout: drawSprout,
  sapling: drawSapling,
  bloom: drawBloom,
  tree: drawFullTree,
};

const TREE_SCALES = {
  seedling: 0.6,
  sprout: 0.75,
  sapling: 0.9,
  bloom: 1.0,
  tree: 1.1,
};

const POT_STYLES = {
  default: { body: 0x8d6e63, lip: 0x6d4c41, shadow: 0x4e342e },
  'pot-classic': { body: 0x9c7b68, lip: 0x6d4c41, shadow: 0x5d4037 },
  'pot-brutalist': { body: 0x000000, lip: 0x222222, shadow: 0x111111 },
  'pot-glass': { body: 0xb3e5fc, lip: 0x81d4fa, shadow: 0x64b5f6 },
};

function drawPot(g, potId = 'default') {
  const style = POT_STYLES[potId] || POT_STYLES.default;
  const lighten = (color, amt = 0.18) => {
    const r = Math.min(255, ((color >> 16) & 0xff) + 255 * amt);
    const g = Math.min(255, ((color >> 8) & 0xff) + 255 * amt);
    const b = Math.min(255, (color & 0xff) + 255 * amt);
    return (r << 16) | (g << 8) | b;
  };

  const topWidth = 46;
  const bottomWidth = 36;
  const height = 22;
  const lipHeight = 5;

  // Soft shadow under pot
  g.ellipse(0, height + 3, bottomWidth * 0.55, 4).fill(style.shadow).alpha = 0.32;

  // Main pot body (trapezoid)
  g.moveTo(-topWidth / 2, 0)
    .lineTo(topWidth / 2, 0)
    .lineTo(bottomWidth / 2, height)
    .lineTo(-bottomWidth / 2, height)
    .closePath()
    .fill(style.body);

  // Lip / rim
  g.roundRect(-topWidth / 2 - 3, -lipHeight, topWidth + 6, lipHeight, 3).fill(style.lip);
  g.roundRect(-topWidth / 2, -lipHeight - 3, topWidth, 3, 2).fill(lighten(style.lip, 0.14));

  // Subtle front highlight
  g.roundRect(-topWidth / 4, height * 0.25, topWidth / 2, height * 0.55, 4)
    .fill(lighten(style.body, 0.22)).alpha = 0.35;
}

const SKIN_STYLES = {
  'skin-sunrise': { leaf: 0xffc107, trunk: TRUNK_COLOR },
  'skin-neon': { leaf: 0x7e57c2, trunk: 0x311b92 },
  'skin-forest': { leaf: 0x2e7d32, trunk: 0x1b5e20 },
};

// Lightweight noise-ish helper for smooth gusts without extra deps
const windyNoise = (t, offset = 0) => {
  const a = Math.sin(t * 0.7 + offset * 0.3);
  const b = Math.sin(t * 1.3 + offset * 0.17);
  const c = Math.sin(t * 0.23 + offset * 0.61);
  return (a * 0.6 + b * 0.3 + c * 0.1) * 0.7; // Range ~[-0.7, 0.7]
};

const hash = (str = '') => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return Math.abs(h);
};

export default function ForestEcosystem({ climateState = 'Sunny', plants = [] }) {
  const containerRef = useRef(null);
  const appRef = useRef(null);
  const stateRef = useRef(climateState);
  const plantsRef = useRef(plants);
  const [popup, setPopup] = useState(null);

  useEffect(() => {
    stateRef.current = climateState;
  }, [climateState]);

  useEffect(() => {
    plantsRef.current = plants;
  }, [plants]);

  useEffect(() => {
    let destroyed = false;

    const setup = async () => {
      const app = new Application();
      await app.init({
        width: containerRef.current.clientWidth,
        height: 400,
        background: 0x000000,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      });

      if (destroyed) {
        app.destroy(true);
        return;
      }

      containerRef.current.appendChild(app.canvas);
      appRef.current = app;

      const W = app.screen.width;
      const H = app.screen.height;
      const GROUND_Y = H - 80;

      // Parallax layers
      const skyLayer = new Container();
      const midLayer = new Container();
      app.stage.addChild(skyLayer);
      app.stage.addChild(midLayer);

      // --- Background ---
      const bg = new Graphics();
      bg.rect(0, 0, W, H).fill(0x87ceeb);
      skyLayer.addChild(bg);

      // Parallax clouds
      const clouds = [];
      for (let i = 0; i < 6; i++) {
        const cloud = new Graphics();
        const baseX = Math.random() * W;
        const baseY = 40 + Math.random() * 120;
        cloud.circle(0, 0, 26).fill(0xffffff);
        cloud.circle(20, -8, 22).fill(0xffffff);
        cloud.circle(-20, -6, 18).fill(0xffffff);
        cloud.x = baseX;
        cloud.y = baseY;
        cloud.alpha = 0.82;
        skyLayer.addChild(cloud);
        clouds.push({ gfx: cloud, speed: 0.15 + Math.random() * 0.18 });
      }

      // Far hills
      const hills = new Graphics();
      hills.poly([
        0, GROUND_Y,
        W * 0.2, GROUND_Y - 40,
        W * 0.35, GROUND_Y - 20,
        W * 0.5, GROUND_Y - 70,
        W * 0.65, GROUND_Y - 25,
        W * 0.8, GROUND_Y - 55,
        W, GROUND_Y - 10,
        W, H,
        0, H,
      ]).fill(0x7bb16a);
      hills.alpha = 0.7;
      midLayer.addChild(hills);

      // --- Ground ---
      const ground = new Graphics();
      ground.rect(0, GROUND_Y, W, 80).fill(0x3e8e41);
      midLayer.addChild(ground);

      // Dirt layer
      const dirt = new Graphics();
      dirt.rect(0, GROUND_Y, W, 8).fill(0x6d4c2f);
      midLayer.addChild(dirt);

      // --- Sun ---
      const sun = new Graphics();
      sun.circle(0, 0, 45).fill(0xffd700);
      sun.x = W - 100;
      sun.y = 80;
      sun.alpha = 0;
      skyLayer.addChild(sun);

      // --- Trees from plants ---
      const treeContainer = new Container();
      app.stage.addChild(treeContainer);

      const growthTweens = [];

      const buildTrees = () => {
        treeContainer.removeChildren();
        const currentPlants = plantsRef.current;

        if (!currentPlants || currentPlants.length === 0) {
          // Default trees when no plant data
          for (let i = 0; i < 6; i++) {
            const tree = new Container();
            const g = new Graphics();
            drawFullTree(g, LEAF_COLORS.tree);
            tree.addChild(g);
            tree.x = (W / 6) * i + W / 12;
            tree.y = GROUND_Y;
            tree.scale.set(0.8);
            treeContainer.addChild(tree);
          }
          return;
        }

        const count = currentPlants.length;
        const spacing = Math.max(80, W / Math.max(count, 1));

        currentPlants.forEach((p, i) => {
          const stage = p.plant?.type || 'seedling';
          const potId = p.equipped?.pot || 'default';
          const skinId = p.equipped?.skin || 'default';
          const drawFn = DRAW_FNS[stage] || drawSeedling;
          const skinStyle = SKIN_STYLES[skinId];
          const leafColor = skinStyle?.leaf || LEAF_COLORS[stage] || LEAF_COLORS.seedling;
          const trunkColor = skinStyle?.trunk || TRUNK_COLOR;
          const scale = TREE_SCALES[stage] || 0.6;

          const tree = new Container();

          // Pot at base
          const pot = new Graphics();
          drawPot(pot, potId);
          pot.y = 6;
          tree.addChild(pot);

          const g = new Graphics();
          drawFn(g, leafColor, trunkColor);
          tree.addChild(g);

          // Username label
          const labelStyle = new TextStyle({
            fontFamily: 'Roboto Mono, monospace',
            fontSize: 11,
            fill: '#000000',
            fontWeight: 'bold',
          });
          const label = new Text({ text: p.username || 'User', style: labelStyle });
          label.anchor.set(0.5, 0);
          label.y = 6;
          tree.addChild(label);

          const jitterSeed = hash((p.username || 'user') + i);
          const jitterX = (jitterSeed % 17) - 8;
          const jitterY = ((jitterSeed >> 4) % 9) - 4;
          const jitterScale = 1 + (((jitterSeed >> 8) % 9) - 4) * 0.01;

          tree.x = spacing * i + spacing / 2 + jitterX;
          tree.y = GROUND_Y + jitterY;
          const targetScale = scale * jitterScale;
          tree.scale.set(targetScale * 0.85);
          growthTweens.push({ tree, from: targetScale * 0.85, to: targetScale, t: 0 });

          // Shadow
          const shadow = new Graphics();
          shadow.ellipse(0, 0, 26 * scale, 9 * scale).fill(0x000000).alpha = 0.12;
          shadow.y = 8;
          tree.addChildAt(shadow, 0);

          // Make interactive
          tree.eventMode = 'static';
          tree.cursor = 'pointer';
          tree.on('pointerdown', () => {
            const plantData = plantsRef.current[i];
            if (!plantData) return;
            setPopup({
              username: plantData.username || 'Unknown',
              stage: plantData.plant?.type || 'seedling',
              growthPoints: plantData.plant?.growthPoints || 0,
              health: plantData.plant?.health || 0,
              streak: plantData.streak || 0,
              x: tree.x,
            });
          });

          treeContainer.addChild(tree);
        });
      };

      buildTrees();

      // Rebuild trees when plants data changes
      let lastPlantsLen = plantsRef.current?.length || 0;
      const checkPlants = setInterval(() => {
        const newLen = plantsRef.current?.length || 0;
        if (newLen !== lastPlantsLen) {
          lastPlantsLen = newLen;
          buildTrees();
        }
      }, 1000);

      // --- Rain drops ---
      const rainDrops = [];
      for (let i = 0; i < 120; i++) {
        const drop = new Graphics();
        drop.rect(0, 0, 2, 14).fill(0xadd8e6);
        drop.x = Math.random() * W;
        drop.y = Math.random() * H;
        drop.alpha = 0;
        app.stage.addChild(drop);
        rainDrops.push(drop);
      }

      // Splash particles pool
      const splashes = [];
      for (let i = 0; i < 40; i++) {
        const s = new Graphics();
        s.circle(0, 0, 1.5).fill(0xadd8e6);
        s.alpha = 0;
        app.stage.addChild(s);
        splashes.push({ gfx: s, life: 0, vx: 0, vy: 0 });
      }

      // --- Fog overlay ---
      const fog = new Graphics();
      fog.rect(0, 0, W, H).fill(0xffffff);
      fog.alpha = 0;
      app.stage.addChild(fog);

      // --- Butterflies ---
      const butterflies = [];
      for (let i = 0; i < 6; i++) {
        const b = new Graphics();
        b.ellipse(0, 0, 10, 5).fill(0xff69b4);
        b.x = -50;
        b.y = 50 + Math.random() * 250;
        b.alpha = 0;
        app.stage.addChild(b);
        butterflies.push({
          gfx: b,
          speed: 1.2 + Math.random() * 2,
          offset: Math.random() * 100,
        });
      }

      // --- Animation state ---
      let currentColor = 0x87ceeb;
      let swayTime = 0;
      let t0 = performance.now();

      // --- Ticker ---
      app.ticker.add((ticker) => {
        const delta = ticker.deltaTime;
        const state = stateRef.current;
        const targetColor = COLORS[state] || COLORS.Sunny;
        swayTime += delta * 0.02;
        const t = (performance.now() - t0) * 0.001;
        const wind = windyNoise(t, 0) * 0.05; // radians-ish

        // Background color lerp
        if (currentColor !== targetColor) {
          currentColor = lerpColor(currentColor, targetColor, 0.02 * delta);
          bg.clear().rect(0, 0, W, H).fill(currentColor);
        }

        // Parallax clouds
        clouds.forEach((c, i) => {
          c.gfx.x += (c.speed + wind * 20) * delta;
          c.gfx.x = c.gfx.x > W + 80 ? -80 : c.gfx.x;
          c.gfx.y += Math.sin(t * 0.5 + i) * 0.03 * delta;
        });

        // Subtle hill drift for life
        hills.x = Math.sin(t * 0.08) * 4;

        // Rain
        rainDrops.forEach((drop, idx) => {
          if (state === 'Rainy') {
            drop.alpha = Math.min(drop.alpha + 0.06, 0.7);
            const gust = wind * 60 + windyNoise(t, idx) * 4;
            drop.x += gust * delta;
            drop.y += 7 * delta;
            if (drop.y > GROUND_Y - 4) {
              // spawn splash
              const sp = splashes.find((s) => s.life <= 0);
              if (sp) {
                sp.life = 18;
                sp.gfx.alpha = 0.9;
                sp.gfx.x = drop.x;
                sp.gfx.y = GROUND_Y - 6;
                sp.vx = (Math.random() - 0.5) * 1.4 + wind * 30;
                sp.vy = -1.5 - Math.random();
              }
              drop.y = -15;
            }
            if (drop.x > W + 10) drop.x = -10;
            if (drop.x < -10) drop.x = W + 10;
          } else {
            drop.alpha = Math.max(drop.alpha - 0.05, 0);
          }
        });

        // Splash updates
        splashes.forEach((sp) => {
          if (sp.life > 0) {
            sp.life -= delta;
            sp.gfx.x += sp.vx * delta;
            sp.gfx.y += sp.vy * delta;
            sp.vy += 0.08 * delta;
            sp.gfx.alpha = Math.max(0, sp.gfx.alpha - 0.05 * delta);
          } else if (sp.gfx.alpha !== 0) {
            sp.gfx.alpha = 0;
          }
        });

        // Fog
        if (state === 'Rainy') {
          fog.alpha = Math.min(fog.alpha + 0.006 * delta, 0.16);
        } else {
          fog.alpha = Math.max(fog.alpha - 0.01 * delta, 0);
        }

        // Sun
        if (state === 'Sunny' || state === 'Blooming') {
          sun.alpha = Math.min(sun.alpha + 0.02 * delta, 1);
          const pulse = 1 + Math.sin(Date.now() * 0.002) * 0.05;
          const arc = Math.sin(t * 0.07) * 30;
          sun.scale.set(pulse);
          sun.x = W - 120 + arc;
          sun.y = 90 - Math.cos(t * 0.07) * 18;
        } else {
          sun.alpha = Math.max(sun.alpha - 0.02 * delta, 0);
        }

        // Butterflies
        butterflies.forEach((b) => {
          if (state === 'Blooming') {
            b.gfx.alpha = Math.min(b.gfx.alpha + 0.02 * delta, 1);
            b.gfx.x += b.speed * delta;
            b.gfx.y += Math.sin((b.gfx.x + b.offset) * 0.02) * 1.5;
            const flap = 1 + Math.sin(t * 10 + b.offset) * 0.08;
            b.gfx.scale.set(flap, 1);
            if (b.gfx.x > W + 50) b.gfx.x = -50;
          } else {
            b.gfx.alpha = Math.max(b.gfx.alpha - 0.02 * delta, 0);
          }
        });

        // Tree sway
        const children = treeContainer.children;
        for (let i = 0; i < children.length; i++) {
          const tr = children[i];
          const local = windyNoise(t, i * 0.2) * (state === 'Rainy' ? 0.05 : 0.025);
          tr.rotation = wind + local;
        }

        // Growth tweens
        for (let i = growthTweens.length - 1; i >= 0; i--) {
          const tw = growthTweens[i];
          tw.t += delta * 0.05;
          const k = Math.min(1, tw.t);
          const ease = 1 - Math.pow(1 - k, 3);
          const s = tw.from + (tw.to - tw.from) * ease;
          if (tw.tree?.scale) tw.tree.scale.set(s);
          if (k >= 1) growthTweens.splice(i, 1);
        }
      });

      // --- Resize handler ---
      const handleResize = () => {
        if (!containerRef.current || destroyed) return;
        const newW = containerRef.current.clientWidth;
        const newH = 400;
        const newGroundY = newH - 80;
        app.renderer.resize(newW, newH);
        bg.clear().rect(0, 0, newW, newH).fill(currentColor);
        hills.clear().poly([
          0, newGroundY,
          newW * 0.2, newGroundY - 40,
          newW * 0.35, newGroundY - 20,
          newW * 0.5, newGroundY - 70,
          newW * 0.65, newGroundY - 25,
          newW * 0.8, newGroundY - 55,
          newW, newGroundY - 10,
          newW, newH,
          0, newH,
        ]).fill(0x7bb16a);
        ground.clear().rect(0, newGroundY, newW, 80).fill(0x3e8e41);
        dirt.clear().rect(0, newGroundY, newW, 8).fill(0x6d4c2f);
        fog.clear().rect(0, 0, newW, newH).fill(0xffffff);
        fog.alpha = 0;
        sun.x = newW - 120;
        // Clouds reposition softly across new width
        clouds.forEach((c, i) => {
          c.gfx.x = ((i + 1) / clouds.length) * newW * 0.9;
        });
      };

      window.addEventListener('resize', handleResize);
      app._cleanupResize = () => window.removeEventListener('resize', handleResize);
      app._cleanupPlants = () => clearInterval(checkPlants);
    };

    setup();

    return () => {
      destroyed = true;
      if (appRef.current) {
        if (appRef.current._cleanupResize) appRef.current._cleanupResize();
        if (appRef.current._cleanupPlants) appRef.current._cleanupPlants();
        appRef.current.destroy(true, { children: true });
        appRef.current = null;
      }
    };
  }, []);

  return (
    <div style={{ position: 'relative' }}>
      <div
        ref={containerRef}
        onClick={(e) => {
          // Close popup when clicking outside trees (on canvas background)
          if (e.target === containerRef.current?.querySelector('canvas')) {
            // Only close if click wasn't on a tree (pixi handles tree clicks)
          }
        }}
        style={{
          width: '100%',
          height: '400px',
          overflow: 'hidden',
          border: '4px solid #000',
          boxShadow: 'var(--nb-shadow)',
        }}
      />

      {/* User info popup */}
      {popup && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: '#fff',
            border: '4px solid #000',
            boxShadow: '8px 8px 0 #000',
            padding: '20px',
            zIndex: 10,
            minWidth: '220px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '3px solid #000', paddingBottom: '8px' }}>
            <span style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.4rem', color: '#000' }}>
              {popup.username}
            </span>
            <button
              onClick={() => setPopup(null)}
              style={{
                background: '#EF476F',
                color: '#fff',
                border: '3px solid #000',
                width: '28px',
                height: '28px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              X
            </button>
          </div>
          <div style={{ fontFamily: 'Roboto Mono, monospace', fontSize: '0.85rem', color: '#333' }}>
            <p style={{ marginBottom: '6px' }}>
              <strong>Stage:</strong> {popup.stage.charAt(0).toUpperCase() + popup.stage.slice(1)}
            </p>
            <p style={{ marginBottom: '6px' }}>
              <strong>Growth Points:</strong> {popup.growthPoints}
            </p>
            <p style={{ marginBottom: '6px' }}>
              <strong>Health:</strong> {popup.health}%
            </p>
            <p>
              <strong>Streak:</strong> {popup.streak} days
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
