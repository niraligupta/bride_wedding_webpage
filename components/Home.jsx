import { events, functions, wedding } from "@/lib/wedding";
import Countdown from "./Countdown";
import CoupleSlider from "./CoupleSlider";
import Footer from "./Footer";
import HeroSlider from "./HeroSlider";
import Nav from "./Nav";
import FamilyGrid from "./FamilyGrid";
import Link from "next/link";

const mapLink = (place) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.replace(/,? MP$/, "")}, Madhya Pradesh`)}`;


const days = events.reduce((list, e) => {
  const last = list.at(-1);
  if (last && last.day === e.day) last.items.push(e);
  else list.push({ day: e.day, month: e.month, weekday: e.weekday, items: [e] });
  return list;
}, []);

export default function Home({ scenes, couple }) {
  return (
    <>

      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <clipPath id="jharokha" clipPathUnits="objectBoundingBox">
          <path d="M0 1V.36Q-.02 .22 .11 .2Q.12 .09 .27 .1Q.33 .03 .43 .05Q.48 .045 .5 0Q.52 .045 .57 .05Q.67 .03 .73 .1Q.88 .09 .89 .2Q1.02 .22 1 .36V1Z" />
        </clipPath>
      </svg>
      <Nav />
      <main>
        <HeroSlider scenes={scenes} />

        <section id="about" className="wrap about">
          <div>
            <h2 className="title">About the wedding</h2>
            <p className="say">
              With hearts full of love, we invite you to the wedding of our daughter {wedding.bride} with {wedding.groom}.
              The celebrations begin on 30 January at Veer Singh Garden, Datia, with Haldi in the morning, Mama Bhaat in
              the afternoon and a Sangeet night to end the day. Come join us for all the fun, dance and music.
            </p>
          </div>
          <div>
            <Countdown first={wedding.firstDay} last={wedding.lastDay} />
            <dl>
              <div><dt>When</dt><dd>{wedding.dates}</dd></div>
              <div><dt>Where</dt><dd>{wedding.places}</dd></div>
              <div><dt>Venue on 30 January</dt><dd>Veer Singh Garden, Datia</dd></div>
            </dl>
          </div>
        </section>

        <section id="schedule" className="schedule">
          <div className="wrap">
            <h2 className="title">Wedding schedule</h2>
            <div className="days">
              {days.map((d) => (
                <div key={d.day} className="dayblock">
                  <p className="date"><b>{d.day}</b><span>{d.month}<br />{d.weekday}</span></p>
                  <ol className="slots">
                    {d.items.map((e) => (
                      <li key={e.id} className={`card card-${e.id}`}>
                        <img src={scenes[e.id]} alt="" loading="lazy" />
                        <div>
                          {e.time && <p className="time">{e.time}</p>}
                          <h3>{e.name}</h3>
                          {e.note && <p className="tag">{e.note}</p>}
                          {e.place && (
                            <>
                              <dl><div><dt>Place</dt><dd>{e.place}</dd></div></dl>
                              <a className="button" href={mapLink(e.place)} target="_blank" rel="noreferrer">Open in Maps</a>
                            </>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CoupleSlider slides={couple} />

        <section id="family" className="wrap family">
          <h2 className="title">The bride&rsquo;s family</h2>
          <p>The people waiting to welcome you.</p>
          <FamilyGrid preview />
          <Link className="button solid family-link" href="/family">All family members <span aria-hidden="true">→</span></Link>
        </section>

        <section id="album" className="album">
          <div className="wrap">
            <div className="album-head">
              <div>
                <h2 className="title">Guest and family photos</h2>
                <p>See and download the photos from every function, and add the ones you took.</p>
              </div>
              <a className="button gold" href="/photos">Open all photos</a>
            </div>
            <div className="doors">
              {functions.map((f) => (
                <a key={f.id} href={`/photos?tab=${f.id}`}>
                  <div className="arch"><div className="window"><img src={scenes[f.id]} alt="" loading="lazy" /></div></div>
                  {f.name}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
