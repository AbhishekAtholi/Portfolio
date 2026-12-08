/* ==========================================================================
   LAZY-LOADED 3D LAPTOP ON LOW-POLY ROCK (React Three Fiber + Drei)
   Falls back cleanly to static SVG on mobile, reduced-motion, or WebGL error.
   ========================================================================== */

const mountEl = document.getElementById("laptop3dMount");
const fallbackSvg = document.getElementById("laptopFallbackSvg");
const showcaseEl = document.getElementById("laptopShowcase");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isSmallScreen = window.innerWidth < 900;

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
  } catch {
    return false;
  }
}

if (mountEl && showcaseEl && !reducedMotion && !isSmallScreen && hasWebGL()) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      load3DLaptop().catch((err) => {
        console.warn("3D laptop fallback active:", err);
      });
    },
    { rootMargin: "200px" }
  );
  observer.observe(showcaseEl);
}

async function load3DLaptop() {
  const [React, { createRoot }, THREE, { Canvas, useFrame }, { Float }] = await Promise.all([
    import("react"),
    import("react-dom/client"),
    import("three"),
    import("@react-three/fiber"),
    import("@react-three/drei"),
  ]);

  const h = React.createElement;

  // Create high-DPI canvas texture for the laptop screen
  function createScreenTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#111211";
    ctx.fillRect(0, 0, 512, 320);

    // Subtle grid
    ctx.strokeStyle = "rgba(212, 255, 31, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 320);
      ctx.stroke();
    }

    ctx.font = "800 34px system-ui, sans-serif";
    ctx.fillStyle = "#F2EFE8";
    ctx.fillText("GOOD", 36, 82);
    ctx.fillText("MARKETING", 36, 124);
    ctx.fillText("BUILDS REAL", 36, 166);
    ctx.fillStyle = "#D4FF1F";
    ctx.fillText("OPPORTUNITIES.", 36, 208);

    // Mini wireframe globe accent
    ctx.strokeStyle = "#D4FF1F";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(430, 245, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(430, 245, 16, 34, 0, 0, Math.PI * 2);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function LaptopOnRock() {
    const groupRef = React.useRef(null);
    const screenTex = React.useMemo(() => createScreenTexture(), []);

    // Low-poly rock geometry
    const rockGeo = React.useMemo(() => {
      const geo = new THREE.DodecahedronGeometry(1.75, 1);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const noise = 0.85 + 0.22 * Math.sin(x * 2.1 + z * 1.7);
        pos.setXYZ(i, x * 1.35 * noise, y * 0.42, z * 1.05 * noise);
      }
      geo.computeVertexNormals();
      return geo;
    }, []);

    useFrame(() => {
      if (!groupRef.current) return;
      const scrollRot = (window.scrollY * 0.0012) % (Math.PI * 2);
      groupRef.current.rotation.y = -0.35 + Math.sin(scrollRot) * 0.45;
    });

    return h(
      Float,
      { speed: 1.4, rotationIntensity: 0.12, floatIntensity: 0.25 },
      h(
        "group",
        { ref: groupRef, position: [0, -0.35, 0] },
        // Low-Poly Rock
        h(
          "mesh",
          { geometry: rockGeo, position: [0, -0.55, 0], castShadow: true, receiveShadow: true },
          h("meshStandardMaterial", { color: "#7a756c", roughness: 0.92, flatShading: true })
        ),
        // Laptop Base
        h(
          "mesh",
          { position: [0, 0.14, 0.18], rotation: [0.04, 0, 0] },
          h("boxGeometry", { args: [2.4, 0.1, 1.55] }),
          h("meshStandardMaterial", { color: "#222422", metalness: 0.65, roughness: 0.35 })
        ),
        // Keyboard Deck Accent
        h(
          "mesh",
          { position: [0, 0.2, 0.05] },
          h("boxGeometry", { args: [2.05, 0.02, 0.9] }),
          h("meshStandardMaterial", { color: "#111211", roughness: 0.8 })
        ),
        // Laptop Screen Lid Group
        h(
          "group",
          { position: [0, 0.18, -0.56], rotation: [-0.26, 0, 0] },
          // Outer Shell
          h(
            "mesh",
            { position: [0, 0.78, 0] },
            h("boxGeometry", { args: [2.4, 1.52, 0.08] }),
            h("meshStandardMaterial", { color: "#1a1c1a", metalness: 0.7, roughness: 0.3 })
          ),
          // Glowing Screen Plane
          h(
            "mesh",
            { position: [0, 0.78, 0.045] },
            h("planeGeometry", { args: [2.22, 1.36] }),
            h("meshBasicMaterial", { map: screenTex })
          )
        )
      )
    );
  }

  const container = document.createElement("div");
  container.style.width = "100%";
  container.style.height = "100%";

  const root = createRoot(container);
  root.render(
    h(
      Canvas,
      {
        camera: { position: [0, 1.35, 4.4], fov: 38 },
        gl: { antialias: true, alpha: true },
        dpr: [1, 1.75],
      },
      h("ambientLight", { intensity: 0.95 }),
      h("directionalLight", { position: [4, 6, 5], intensity: 1.4, color: "#fffdf5" }),
      h("pointLight", { position: [-3, 2, 3], intensity: 0.8, color: "#D4FF1F" }),
      h(LaptopOnRock)
    )
  );

  if (fallbackSvg) fallbackSvg.style.display = "none";
  mountEl.appendChild(container);
}
