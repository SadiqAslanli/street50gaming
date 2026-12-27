"use client";
import Image from "next/image";
import { useRef, useState } from "react";

type Pair = { img: string; name: string; credit: string; link: string };

/** The game on the left, the real place on the right, parted by a line that can be dragged. The buttons change the place. */
export default function Compare({ pairs }: { pairs: Pair[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [which, setWhich] = useState(0), [at, setAt] = useState(52);
  const pair = pairs[which];
  const drag = (x: number) => {
    const r = box.current!.getBoundingClientRect();
    setAt(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100)));
  };

  return (
    <div className="compare-box">
      <div className="picks" role="group" aria-label="Yer seçin">
        {pairs.map((p, i) => <button key={p.img} type="button" aria-pressed={i === which} onClick={() => { setWhich(i); setAt(52); }}>{p.name}</button>)}
      </div>
      <div
        ref={box} className="frame" style={{ "--at": `${at}%` } as React.CSSProperties}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e.clientX); }}
        onPointerMove={(e) => { if (e.buttons || e.pointerType === "touch") drag(e.clientX); }}
      >
        <Image key={"r" + pair.img} src={`/img/real-${pair.img}.jpg`} alt={`${pair.name}, həqiqi fotoşəkil`} fill sizes="(max-width: 1300px) 100vw, 1240px" draggable={false} />
        <div className="game"><Image key={"g" + pair.img} src={`/img/game-${pair.img}.jpg`} alt={`${pair.name}, oyundan görüntü`} fill sizes="(max-width: 1300px) 100vw, 1240px" draggable={false} /></div>
        <span className="tag left">Oyunda</span><span className="tag right">Həyatda</span>
        <input type="range" min={0} max={100} value={Math.round(at)} aria-label="Oyunla fotoşəkil arasındakı xətt" onChange={(e) => setAt(Number(e.target.value))} />
        <span className="line" aria-hidden="true"><i /></span>
      </div>
      <p className="credit"><a href={pair.link}>{pair.credit}</a></p>
    </div>
  );
}
