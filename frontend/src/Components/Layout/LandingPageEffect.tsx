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
    <div className="relative h-[100vh] 2xl:h-[82vh] w-full bg-black overflow-hidden">
      <Particles
        id="tsparticles"
        init={particlesInit}
        className="absolute inset-0 z-0"
        options={{
          fullScreen: { enable: false },
          fpsLimit: 10,
          interactivity: {
            events: {
              // onClick: { enable: true, mode: "push" },
              onHover: { enable: true, mode: "grab" },
            },
            modes: {
              grab: {
                distance: 80,
                links: { opacity: 1, color: "#f97316" },
              },
              // push: { quantity: 4 },
            },
          },
          particles: {
            color: {  value: "#000" },
            links: {
              color: "#f97316",
              distance: 400,
              enable: true,
              opacity: 0.30,
              width: 2,
            },
            move: {
              enable: true,
              speed: 0.5,
              outModes: { default: "bounce" },
            },
            number: {
              density: { enable: true },
              value: 20,
            },
            opacity: { value: 0.6 },
            size: { value: { min: 3.5, max: 10 } },
          },
          detectRetina: true,
        }}
      />
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
}