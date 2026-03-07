import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export const HeroSection = () => {
  const canvasRef = useRef(null);
  const modelRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userInteracted, setUserInteracted] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 1024);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    const w = canvas.clientWidth || 500;
    const h = canvas.clientHeight || 600;

    const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
    camera.position.z = 1;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    const light = new THREE.DirectionalLight(0xffffff, 1.2);
    light.position.set(5, 5, 5);
    scene.add(light);

    const rimLight1 = new THREE.DirectionalLight(0xffffff, 1.5);
    rimLight1.position.set(-5, 0, -5);
    scene.add(rimLight1);

    const rimLight2 = new THREE.DirectionalLight(0xffffff, 1.0);
    rimLight2.position.set(5, -3, -5);
    scene.add(rimLight2);

    const backLight = new THREE.DirectionalLight(0xffffff, 1.8);
    backLight.position.set(0, 0, -10);
    scene.add(backLight);

    const accent = new THREE.DirectionalLight(0x8b5cf6, 0.3);
    accent.position.set(-5, -5, -5);
    scene.add(accent);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;

    const onInteract = () => setUserInteracted(true);
    renderer.domElement.addEventListener("pointerdown", onInteract);
    renderer.domElement.addEventListener("wheel", onInteract);

    const loader = new GLTFLoader();
    loader.load(
      "/models/3d.glb",
      (gltf) => {
        const model = gltf.scene;
        model.scale.set(1.2, 1.2, 1.2);
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);
        const modelLight = new THREE.PointLight(0xffffff, 2, 10);
        modelLight.position.set(0, 1, 2);
        model.add(modelLight);
        scene.add(model);
        modelRef.current = model;
        setIsLoading(false);
      },
      undefined,
      (error) => {
        console.error("GLTF error:", error);
        setIsLoading(false);
      },
    );

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (modelRef.current && !userInteracted) {
        modelRef.current.rotation.y += 0.005;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!canvas) return;
      const nw = canvas.clientWidth;
      const nh = canvas.clientHeight;
      if (!nw || !nh) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onInteract);
      renderer.domElement.removeEventListener("wheel", onInteract);
      controls.dispose();
      renderer.dispose();
      modelRef.current = null;
    };
  }, [userInteracted, isMobile]); // re-init when layout switches so canvas gets correct size

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:ital,wght@0,300;0,400;1,300&display=swap');
        #hero { font-family: 'Syne', sans-serif; }
        .hero-mono { font-family: 'DM Mono', monospace; }
      `}</style>

      <section
        id="hero"
        className="relative w-full min-h-screen flex items-center"
      >
        {/* ── MOBILE (< 1024px) ─────────────────────────────
            Canvas fills the whole section as a background.
            Text is centered on top via z-10.
        ──────────────────────────────────────────────────── */}
        {isMobile && (
          <>
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full"
              style={{ opacity: 0.6 }}
            />
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            <div className="relative z-10 w-full flex flex-col items-center justify-center min-h-screen text-center px-6 space-y-6">
              <div className="space-y-2">
                <p className="hero-mono text-foreground/60 text-xs tracking-[0.22em] uppercase">
                  Hi, I'm
                </p>
                <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-foreground leading-none">
                  John Patrick Yadao
                </h1>
              </div>
              <div className="space-y-1">
                <p className="text-foreground/80 text-lg font-semibold">
                  Computer Engineering Graduate
                </p>
                <p className="hero-mono text-foreground/50 text-xs tracking-wide">
                  Focused on IT &amp; Systems
                </p>
              </div>
              <div className="flex gap-3 flex-wrap justify-center pt-2">
                <a
                  href="#projects"
                  className="px-7 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs tracking-widest uppercase rounded-sm transition-colors duration-300"
                >
                  View Projects
                </a>
                <a
                  href="#contact"
                  className="px-7 py-3 bg-foreground/10 hover:bg-foreground/20 text-foreground font-bold text-xs tracking-widest uppercase rounded-sm transition-colors duration-300 border border-foreground/20"
                >
                  Contact Me
                </a>
              </div>
            </div>
          </>
        )}

        {/* ── DESKTOP (≥ 1024px) ────────────────────────────
            Exactly the original layout — untouched.
        ──────────────────────────────────────────────────── */}
        {!isMobile && (
          <div className="container mx-auto px-4 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              {/* Left Content */}
              <div className="space-y-6 z-10">
                <div className="space-y-2">
                  <p className="hero-mono text-foreground/60 text-xs tracking-[0.2em] uppercase">
                    Hi, I'm
                  </p>
                  <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground leading-none">
                    John Patrick Yadao
                  </h1>
                </div>
                <div className="space-y-1">
                  <p className="text-foreground/80 text-xl font-semibold">
                    Computer Engineering Graduate
                  </p>
                  <p className="hero-mono text-foreground/50 text-sm tracking-wide">
                    Focused on IT &amp; Systems
                  </p>
                </div>
                <div className="flex gap-4 pt-4">
                  <a
                    href="#projects"
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm tracking-widest uppercase rounded-sm transition-colors duration-300"
                  >
                    View Projects
                  </a>
                  <a
                    href="#contact"
                    className="px-8 py-3 bg-foreground/10 hover:bg-foreground/20 text-foreground font-bold text-sm tracking-widest uppercase rounded-sm transition-colors duration-300 border border-foreground/20"
                  >
                    Contact Me
                  </a>
                </div>
              </div>

              {/* Right 3D Model */}
              <div className="relative h-[500px] lg:h-[600px]">
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
                <canvas
                  ref={canvasRef}
                  className="w-full h-full cursor-grab active:cursor-grabbing"
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
};
