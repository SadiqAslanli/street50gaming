"use client";
import Image from "next/image";
import { useState } from "react";

type Sky = { img: string; name: string; text: string };

/** The same town under four skies; the buttons change the weather. */
export default function Weather({ skies }: { skies: Sky[] }) {
  const [on, setOn] = useState(0);
  return (
    <section className="weather" id="hava" data-limit="50">
      {skies.map((s, i) => <Image key={s.img} src={`/img/${s.img}.jpg`} alt={i === on ? `${s.name}, oyundan görüntü` : ""} fill sizes="100vw" className={i === on ? "on" : ""} loading={i ? "lazy" : "eager"} />)}
      <div className="weather-text">
        <h2>Hava dəyişir, yol da dəyişir</h2>
        <div className="picks" role="group" aria-label="Hava seçin">
          {skies.map((s, i) => <button key={s.img} type="button" aria-pressed={i === on} onClick={() => setOn(i)}>{s.name}</button>)}
        </div>
        <p aria-live="polite">{skies[on].text}</p>
      </div>
    </section>
  );
}
