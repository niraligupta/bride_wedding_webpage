import { family } from "@/lib/wedding";
import { localPhotos } from "@/lib/local-photos";

const framing = {
  "father.jpeg": { width: "185%", objectPosition: "50% 34%" },
  "mother.jpeg": { width: "145%", objectPosition: "50% 18%" },
  "sister.jpeg": { width: "165%", objectPosition: "50% 34%" },
  "younger-sister.jpeg": { width: "425%", objectPosition: "50% 66%", translate: "-3.5% 0" },
  "elder-brother.jpeg": { width: "135%" },
  "brother.jpeg": { width: "140%" },
};

export default function FamilyGrid({ preview = false }) {
  const members = preview
    ? family.filter((m) => ["father", "mother", "sister"].includes(m.photo))
    : family;
  const Heading = preview ? "h3" : "h2";
  return (
    <ul className="people">
      {members.map((m) => {
        const photo = localPhotos("family", m.photo)[0];
        return (
          <li key={m.photo}>
            <div className="ring">
              {photo ? (
                <a href={photo} target="_blank" rel="noopener noreferrer"
                  aria-label={`Open full photo of ${m.name || m.relation} in a new tab`}>
                  <img src={photo} style={framing[photo.split("/").pop()]} alt="" loading="lazy" />
                </a>
              ) : (
                <img src={`/art/${m.art}.svg`} alt="" loading="lazy" />
              )}
            </div>
            <Heading>{m.name || m.relation}</Heading>
            {m.name && <p>{m.relation}</p>}
          </li>
        );
      })}
    </ul>
  );
}
