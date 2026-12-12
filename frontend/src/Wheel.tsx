import { useEffect, useRef, useState } from "react";
import { line, menu } from "../../shared/catalog";
import { Scene } from "./Scene";
export function Wheel({
  id,
  pick,
  available,
}: {
  id: number;
  available: (i: number) => boolean;
  pick: (id: number) => void;
}) {
  const [angle, A] = useState(-id * 45);
  useEffect(() => {
    A((a) => a + (((-id * 45 - (a % 360) + 900) % 360) - 180));
  }, [id]);
  const [drag, D] = useState(false);
  const prev = useRef(0),
    distance = useRef(0);
  function polar(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return (
      (Math.atan2(
        e.clientY - r.top - r.height / 2,
        e.clientX - r.left - r.width / 2,
      ) *
        180) /
      Math.PI
    );
  }
  return (
    <div
      className={"wheel " + (drag ? "drag" : "")}
      style={{ rotate: angle + "deg" }}
      onPointerDown={(e) => {
        prev.current = polar(e);
        distance.current = 0;
        D(true);
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag) return;
        const next = polar(e),
          delta = ((next - prev.current + 540) % 360) - 180;
        prev.current = next;
        distance.current += Math.abs(delta);
        A((a) => a + delta);
      }}
      onPointerCancel={() => D(false)}
      onPointerUp={() => {
        D(false);
        const target = Math.round(angle / 45);
        A(target * 45);
        const dest = ((-target % 8) + 8) % 8;
        if (distance.current > 4 && available(dest)) pick(dest);
        else if (!available(dest)) A(-id * 45);
      }}
    >
      <div className="hub" style={{ rotate: -angle + "deg" }}>
        <img className="seal" src="/images/identite/logo.webp" alt="Tomasyni" />
      </div>
      {menu.slice(0, 8).map((m, i) =>
        !available(i) ? null : (
          <button
            key={i}
            style={{
              left: 50 - 36 * Math.cos((i * Math.PI) / 4) + "%",
              top: 50 - 36 * Math.sin((i * Math.PI) / 4) + "%",
              rotate: -angle + "deg",
            }}
            aria-label={"Sélectionner " + m.name}
            onClick={(e) => {
              if (e.detail && distance.current > 4) return;
              A((a) => a + (((-i * 45 - (a % 360) + 540) % 360) - 180));
              pick(i);
            }}
          >
            <Scene mini l={line(i)} />
          </button>
        ),
      )}
    </div>
  );
}
