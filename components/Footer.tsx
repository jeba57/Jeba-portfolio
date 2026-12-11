import { SITE } from "@/lib/data/site";

export function Footer() {
  return (
    <footer className="ft">
      <figure id="grp">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/group.webp" alt="Second-year college group photo" width={1100} height={825} loading="lazy" decoding="async" />
        <figcaption>Second year, with my classmates</figcaption>
      </figure>
      <div className="w fl">
        <span>{SITE.name}</span>
        <a className="tt" href="#top">Back to top ↑</a>
        <span>{new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
