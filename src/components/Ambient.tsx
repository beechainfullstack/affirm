/**
 * AMBIENT — the Deleuzian flow beneath the clearing.
 * Two slow mineral mists drift for under a minute at a time, a grain of
 * noise keeps the black from going dead, and everything sits behind the app.
 */
export function Ambient() {
  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-void">
        {/* mist I — sage, drifting from the west */}
        <div
          className="anim-drift-a absolute -left-[20%] top-[-15%] h-[70vmax] w-[70vmax] rounded-full opacity-[0.16]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(143,169,139,0.55) 0%, rgba(143,169,139,0.12) 38%, transparent 68%)",
            filter: "blur(60px)",
          }}
        />
        {/* mist II — ember, drifting from the east */}
        <div
          className="anim-drift-b absolute -right-[25%] top-[30%] h-[75vmax] w-[75vmax] rounded-full opacity-[0.12]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(192,91,51,0.5) 0%, rgba(192,91,51,0.1) 40%, transparent 70%)",
            filter: "blur(70px)",
          }}
        />
        {/* the floor falls away */}
        <div
          className="absolute inset-x-0 bottom-0 h-[40vh]"
          style={{
            background: "linear-gradient(to top, rgba(6,8,7,0.9), transparent)",
          }}
        />
      </div>
      {/* film grain over everything */}
      <div className="noise pointer-events-none fixed inset-0 z-[70] opacity-[0.05]" />
    </>
  );
}
