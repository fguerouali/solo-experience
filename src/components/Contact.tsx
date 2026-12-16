import { Clock, Instagram, MapPin, Phone } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

const mapLink = "https://www.google.com/maps/search/?api=1&query=33.588021,-7.628917";

export function Contact() {
  const { lang, t } = useLanguage();
  const hours = [
    [t.days.mon, t.closed],
    [t.days.tueThu, "12:00 – 16:00 · 19:00 – 23:00"],
    [t.days.fri, "12:30 – 16:30 · 19:00 – 23:30"],
    [t.days.sat, "13:30 – 23:30"],
    [t.days.sun, "13:30 – 22:30"],
  ];
  const mapSrc = `https://maps.google.com/maps?q=33.588021,-7.628917&z=16&hl=${lang}&output=embed`;

  return (
    <div className="grid h-full min-h-0 md:grid-cols-[minmax(320px,0.9fr)_1.1fr]">
      <section className="no-scrollbar overflow-y-auto px-6 py-8 md:px-14 md:py-12">
        <p className="text-[11px] tracking-[0.28em] text-white/45 uppercase">Solo</p>
        <h1 className="font-display mt-4 text-[clamp(3.2rem,7vw,6.5rem)] leading-[0.88] font-semibold tracking-[-0.045em] text-white">
          {t.contact}
        </h1>
        <p className="mt-6 max-w-sm text-[15px] leading-relaxed font-light text-ink/70">{t.contactLead}</p>

        <dl className="mt-12 space-y-8">
          <div className="grid grid-cols-[1.25rem_1fr] gap-x-4">
            <MapPin className="mt-0.5 text-white/55" size={18} strokeWidth={1.25} />
            <div>
              <dt className="text-[11px] tracking-[0.18em] text-white/40 uppercase">{t.addressLabel}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-ink">
                <a className="focus-ring hover:text-white" href={mapLink} target="_blank" rel="noreferrer">
                  9 rue Abou Faid El Mesri
                  <br />
                  Gauthier, Casablanca
                </a>
              </dd>
            </div>
          </div>

          <div className="grid grid-cols-[1.25rem_1fr] gap-x-4">
            <Phone className="mt-0.5 text-white/55" size={18} strokeWidth={1.25} />
            <div>
              <dt className="text-[11px] tracking-[0.18em] text-white/40 uppercase">{t.phoneLabel}</dt>
              <dd className="mt-2">
                <a className="focus-ring text-[15px] text-ink hover:text-white" href="tel:+212522267007">
                  05 22 26 70 07
                </a>
              </dd>
            </div>
          </div>

          <div className="grid grid-cols-[1.25rem_1fr] gap-x-4">
            <Instagram className="mt-0.5 text-white/55" size={18} strokeWidth={1.25} />
            <div>
              <dt className="text-[11px] tracking-[0.18em] text-white/40 uppercase">{t.instagramLabel}</dt>
              <dd className="mt-2">
                <a
                  className="focus-ring text-[15px] text-ink hover:text-white"
                  href="https://www.instagram.com/solo_napoletana/"
                  target="_blank"
                  rel="noreferrer"
                >
                  @solo_napoletana
                </a>
              </dd>
            </div>
          </div>

          <div className="grid grid-cols-[1.25rem_1fr] gap-x-4">
            <Clock className="mt-0.5 text-white/55" size={18} strokeWidth={1.25} />
            <div>
              <dt className="text-[11px] tracking-[0.18em] text-white/40 uppercase">{t.hoursLabel}</dt>
              <p className="mt-1 text-[12px] tracking-[0.14em] text-white/45 uppercase">{t.hoursSeason}</p>
              <dd className="mt-3 space-y-2">
                {hours.map(([day, value]) => (
                  <p key={day} className="flex flex-col gap-0.5 text-[14px] sm:flex-row sm:gap-4">
                    <span className="w-40 shrink-0 text-white/45">{day}</span>
                    <span className="text-ink">{value}</span>
                  </p>
                ))}
              </dd>
            </div>
          </div>
        </dl>
        <a href="#bureau" className="focus-ring mt-14 inline-block text-[11px] tracking-[0.2em] text-white/30 uppercase hover:text-white/70">
          Bureau
        </a>
      </section>

      <section className="relative min-h-[38vh] md:min-h-0">
        <iframe
          key={lang}
          title={t.mapTitle}
          src={mapSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full min-h-[38vh] w-full border-0 grayscale contrast-125 md:absolute md:inset-0 md:min-h-0"
        />
      </section>
    </div>
  );
}
