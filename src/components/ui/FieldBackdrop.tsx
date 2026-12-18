// The sky behind the millet field, and a drawn field for when WebGL is not
// available. The bottom colour matches the scene's fog so the two blend.

export function FieldSky({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`absolute inset-0 ${className}`}
      style={{
        background:
          "radial-gradient(ellipse 60% 40% at 72% 34%, rgb(255 238 204 / 0.85), transparent 70%), linear-gradient(180deg, #fbf7ef 0%, #f7ecd6 26%, #f3e3c2 42%, #f3e3c2 100%)",
      }}
    />
  );
}

function stalkPath(x: number, h: number, lean: number) {
  const top = 400 - h;
  return `M ${x} 400 Q ${x + lean * 0.3} ${400 - h * 0.6} ${x + lean} ${top}`;
}

export function FieldFallback() {
  const stalks = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 97) % 1200;
    const h = 120 + ((i * 53) % 140);
    const lean = ((i * 37) % 60) - 18;
    return { x, h, lean, i };
  });
  return (
    <div className="absolute inset-0" aria-hidden>
      <FieldSky />
      <svg
        viewBox="0 0 1200 400"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-3/5 w-full"
      >
        {stalks.map(({ x, h, lean, i }) => (
          <g key={i}>
            <path d={stalkPath(x, h, lean)} stroke="#7f9550" strokeWidth="2.2" fill="none" />
            {i % 2 === 0 && (
              <ellipse
                cx={x + lean + 4}
                cy={400 - h + 14}
                rx="5"
                ry="17"
                fill="#d2a446"
                transform={`rotate(${20 + (i % 5) * 6} ${x + lean} ${400 - h})`}
              />
            )}
          </g>
        ))}
        <rect y="370" width="1200" height="30" fill="#8b9a56" />
      </svg>
    </div>
  );
}
