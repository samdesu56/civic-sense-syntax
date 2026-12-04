import streetAboutPhoto from '../assets/urban-street-about.jpg';

function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-b border-white/10 bg-[#111318] py-14 sm:py-16"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-6">
          <figure className="overflow-hidden rounded-md border border-white/10 bg-[#191E27]">
            <img
              src={streetAboutPhoto}
              alt="Clean Indian city avenue with paved footpaths, galvanized streetlights, stormwater kerb drains, and avenue trees"
              loading="lazy"
              className="aspect-[16/10] w-full object-cover"
            />
            <figcaption className="border-t border-white/10 px-4 py-2.5 text-xs text-[#98A3B3]">
              Maintained neighborhood corridors — footpaths, streetlights, and drainage systems.
            </figcaption>
          </figure>
        </div>

        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#67B5AE]">
            About CivicSense
          </p>
          <h2
            id="about-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-[#EEF1F5] sm:text-3xl [text-wrap:balance]"
          >
            Built for Structured Civic Reporting and Transparent Review.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#98A3B3] sm:text-base [text-wrap:pretty]">
            CivicSense helps bridge everyday citizens and local public works departments by
            collecting clear, categorized infrastructure reports—covering potholes, streetlights,
            sanitation bins, and water leaks.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#98A3B3] sm:text-base [text-wrap:pretty]">
            Each submission starts in <strong className="text-[#EEF1F5]">Pending</strong> status and
            is structured around a clean record schema (<code className="text-xs text-[#CBD3DF]">id</code>,{' '}
            <code className="text-xs text-[#CBD3DF]">category</code>,{' '}
            <code className="text-xs text-[#CBD3DF]">location</code>,{' '}
            <code className="text-xs text-[#CBD3DF]">description</code>,{' '}
            <code className="text-xs text-[#CBD3DF]">status</code>,{' '}
            <code className="text-xs text-[#CBD3DF]">createdAt</code>) ready for future Supabase
            database and administrator integration.
          </p>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
