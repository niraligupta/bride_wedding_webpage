"use client";
import { events, wedding } from "@/lib/wedding";
import { useSlider } from "@/lib/use-slider";

export default function HeroSlider({ scenes }) {
  const { index, go, playing, toggle, area } = useSlider(events.length, 4.5);
  const now = events[index];
  return (
    <section id="home" className="hero" aria-label="Wedding functions">
      <div className="skyline" aria-hidden="true" />
      <div className="hero-inner">
        <div>
          <p className="kicker">With hearts full of love</p>
          <h1><span>{wedding.brideFirst}</span> <span className="weds">&amp;</span> <span>{wedding.groomFirst}</span></h1>
          <p className="lead">{wedding.dates}</p>
          <div className="now" aria-live={playing ? "off" : "polite"}>
            <h2>{now.name}</h2>
            {now.note && <p className="note2">{now.note}</p>}
            <p><b>{now.weekday}, {now.day} {now.month}</b>{now.time && ` ? ${now.time}`}</p>
            {now.place && <p>{now.place}</p>}
          </div>
          <div className="row">
            <a className="button gold" href="/#schedule">View schedule</a>
            <a className="button line" href="/photos">Photos</a>
          </div>
        </div>
        <div className="arch" {...area}>
          <div className="window">
            <div className="track" style={{ transform: `translateX(-${index * 100}%)` }}>
              {events.map((e) => <img key={e.id} src={scenes[e.id]} alt="" />)}
            </div>
          </div>
        </div>
        <div className="stops" role="group" aria-label="Choose a function">
          {events.map((e, i) => (
            <button key={e.id} aria-current={i === index} onClick={() => go(i)}>
              <span>{e.day} {e.month.slice(0, 3)}{e.time ? `, ${e.time.replace(" onwards", "")}` : ""}</span>{e.name}
            </button>
          ))}
          <button className="pause" onClick={toggle}>{playing ? "Pause" : "Play"}</button>
        </div>
      </div>
    </section>
  );
}
