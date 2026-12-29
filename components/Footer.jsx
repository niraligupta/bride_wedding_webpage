import { contact } from "@/lib/wedding";

export default function Footer() {
  const people = contact.people
    .map(({ name, phone }) => ({ name, digits: phone.replace(/\D/g, "").slice(-10) }))
    .filter(({ digits }) => digits.length === 10);

  return (
    <footer id="contact" className="foot">
      <div className="wrap">
        <h2>Looking forward to celebrating together!</h2>
        <div>
          <h3>Our home</h3>
          <address>
            {contact.address && <>{contact.address}<br /></>}
            {contact.town}
          </address>
        </div>
        <div>
          <h3>Call the family</h3>
          {people.length ? (
            <ul>
              {people.map(({ name, digits }) => (
                <li key={digits}>
                  <span>{name}</span>
                  <a href={`tel:+91${digits}`}>{digits.slice(0, 5)} {digits.slice(5)}</a>
                  <a href={`https://wa.me/91${digits}`} target="_blank" rel="noreferrer"
                    aria-label={`Message ${name} on WhatsApp at ${digits}`}>
                    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
                      <circle cx="14" cy="14" r="14" fill="white" />
                      <rect x="4" y="4" width="20" height="20" rx="5" fill="#00c853" />
                      <path d="M7 21l1-3.5a7 7 0 1 1 2.5 2.5Z" fill="none" stroke="white" strokeWidth="1.3" />
                      <path d="M11 10q-2 1.5 1 5t6 2v-1l-2.5-1.3-1 1q-2-1-2.5-2.6l1-1-1-2.1Z" fill="white" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p>soon.</p>
          )}
        </div>
      </div>
    </footer>
  );
}

