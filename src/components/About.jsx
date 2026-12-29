import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { homeAbout, roles, values } from "../data/content";
import FadeUp from "./FadeUp";
import TeamGlobe from "./TeamGlobe";
import ValueCard from "./ValueCard";
import { shouldReveal } from "../lib/motion";

gsap.registerPlugin(ScrollTrigger);

const accentColors = [
  "var(--color-green)",
  "var(--color-accent)",
  "#f59e0b",
  "#ec4899",
];

export default function About() {
  const gridRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    if (!shouldReveal(gridRef.current)) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(cardsRef.current, {
          y: 50,
          opacity: 0,
          duration: 0.7,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        });
      });
    }, gridRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    // overflow-anchor: none, because with the globe's labels out of the flow
    // Chrome anchored scrolling here and, when a link left the page, jumped to
    // the bottom of the next one before scrolling to its top
    <section className="section-alt py-24 [overflow-anchor:none] md:py-16" id="about">
      <div className="section-container">
        {/* From 1024px the role labels sit in a ring around the globe, to the
            right of the text; smaller screens put the globe under the text */}
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:items-center lg:gap-12">
          <FadeUp>
            <div className="section-label">{homeAbout.label}</div>
            <h2 className="section-title">
              {homeAbout.titleLines[0]}
              <br />
              {homeAbout.titleLines[1]}
            </h2>
            <p className="section-sub">{homeAbout.desc}</p>
          </FadeUp>

          <TeamGlobe roles={roles} />
        </div>

        <div
          ref={gridRef}
          className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4"
        >
          {values.map((val, i) => (
            <ValueCard
              key={val.title}
              icon={val.icon}
              title={val.title}
              desc={val.desc}
              accentColor={accentColors[i % accentColors.length]}
              cardRef={(el) => (cardsRef.current[i] = el)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
