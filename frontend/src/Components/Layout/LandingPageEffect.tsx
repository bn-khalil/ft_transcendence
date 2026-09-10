import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim";
import type { Engine } from "tsparticles-engine";

export default function LandingPageEffect({
  children,
}: {
  children?: React.ReactNode;
}) {
  const particlesInit = async (engine: Engine) => {
    await loadSlim(engine);
  };

  return (
    <div className="relative h-[70vh] w-full bg-black overflow-hidden">
      <Particles
        id="tsparticles"
        init={particlesInit}
        className="absolute inset-0 z-0"
        options={{
          fullScreen: { enable: false },
          fpsLimit: 120,
          interactivity: {
            events: {
              onClick: { enable: true, mode: "push" },
              onHover: { enable: true, mode: "grab" },
            },
            modes: {
              grab: {
                distance: 180,
                links: { opacity: 1, color: "#f97416" },
              },
              push: { quantity: 4 },
            },
          },
          particles: {
            color: {  value: "#f97316/20" },
            links: {
              color: "#f97416",
              distance: 400,
              enable: true,
              opacity: 0.20,
              width: 2,
            },
            move: {
              enable: true,
              speed: 0.5,
              outModes: { default: "bounce" },
            },
            number: {
              density: { enable: true },
              value: 65,
            },
            opacity: { value: 0.6 },
            size: { value: { min: 3.5, max: 10 } },
          },
          detectRetina: true,
        }}
      />
      <div className="relative z-10 w-full min-h-screen pointer-events-none [&_*]:pointer-events-auto">
        {children}
      </div>
    </div>
  );
}