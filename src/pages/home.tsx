import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { SparksMark } from "@/components/sparks-mark";

const work = [
  { start: "2025", end: "Now", company: "Frigade", role: "Senior software engineer", href: "https://frigade.com" },
  { start: "2020", end: "2025", company: "LinkedIn", role: "Senior software engineer", href: "https://linkedin.com" },
  { start: "2020", end: "2020", company: "Gantri", role: "Software engineer", href: "https://gantri.com" },
  { start: "2018", end: "2020", company: "Veeva", role: "Software engineer", href: "https://veeva.com" },
  { start: "2017", end: "2018", company: "Revi Technologies", role: "Founder" },
];

const writing = [
  { date: "2026-11-17", title: "How we designed an assistant that gets out of your way", href: "https://frigade.com/blog/assistant-that-gets-out-of-your-way" },
  { date: "2026-08-25", title: "Less is more: Designing an AI assistant for mobile web", href: "https://frigade.com/blog/ai-assistant-mobile-web-design" },
  { date: "2026-08-21", title: "We replaced our massive Grafana stack with a single Claude Code skill", href: "https://frigade.com/blog/we-replaced-grafana-with-a-claude-code-skill" },
  { date: "2026-06-29", title: "A good animation disappears", href: "https://frigade.com/blog/a-good-animation-disappears" },
  { date: "2026-05-28", title: "The help center was always a stopgap", href: "https://frigade.com/blog/the-help-center-was-a-stopgap" },
  { date: "2026-05-13", title: "Why I took a physics class as a software engineer", href: "https://frigade.com/blog/why-i-took-a-physics-class-as-a-software-engineer" },
  { date: "2026-05-05", title: "Two easing curves and no animation library", href: "https://frigade.com/blog/two-easing-curves-no-animation-library" },
];

const bio: ReactNode[] = [
  "I'm based in Davis, California.",
  <>
    I currently work at <TextLink href="https://frigade.com">Frigade</TextLink>{" "}
    as a senior software engineer, building the AI assistant platform and the
    dashboard that runs it. It's a startup, so I also do product, design,
    infrastructure, and talk to customers.
  </>,
  <>
    Before that I spent almost five years at{" "}
    <TextLink href="https://linkedin.com">LinkedIn</TextLink> building the Jobs
    and Skills products, and worked at{" "}
    <TextLink href="https://gantri.com">Gantri</TextLink> and{" "}
    <TextLink href="https://veeva.com">Veeva</TextLink>. I studied computer
    science and business at UC Santa Cruz.
  </>,
  "I've also spent the last three years restoring a 1987 Porsche 911 Carrera 3.2 Targa, and I drive it to San Francisco for work.",
  <>
    You can find me on{" "}
    <TextLink href="https://github.com/eltoncrego">GitHub</TextLink> and{" "}
    <TextLink href="https://linkedin.com/in/eltoncrego">LinkedIn</TextLink>.
  </>,
];

const writingOrder = 1 + bio.length;
const workOrder = writingOrder + 1 + writing.length;

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const rowClass =
  "grid grid-cols-[5.5rem_minmax(0,1fr)_auto] gap-x-3 border-t border-line py-2.5 transition-opacity duration-160 group-hover:opacity-40 hover:opacity-100 focus-visible:opacity-100";

// Each element passes its position down the page as `custom`, so the cascade runs strictly top to bottom.
const rise: Variants = {
  hidden: { opacity: 0, transform: "translateY(8px)", filter: "blur(6px)" },
  shown: (order: number) => ({
    opacity: 1,
    transform: "translateY(0px)",
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: order * 0.06 },
  }),
};

function SectionHeading({ order, children }: { order: number; children: ReactNode }) {
  return (
    <motion.h2
      variants={rise}
      custom={order}
      className="font-serif text-[26px] leading-tight [-webkit-text-stroke:0.4px_currentColor]"
    >
      {children}
    </motion.h2>
  );
}

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="underline decoration-accent decoration-1 underline-offset-3"
    >
      {children}
    </a>
  );
}

export default function Home() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="flex flex-col gap-16"
      initial={reduceMotion ? false : "hidden"}
      animate="shown"
    >
      <motion.header variants={rise} custom={0} className="flex items-center gap-3.5">
        <SparksMark />
        <h1 className="font-serif text-[52px] leading-[1.25] tracking-[-0.015em] text-balance [-webkit-text-stroke:0.7px_currentColor]">
          Elton Lai-Rego
        </h1>
      </motion.header>

      <section className="flex flex-col gap-3.5">
        {bio.map((paragraph, i) => (
          <motion.p key={i} variants={rise} custom={1 + i}>
            {paragraph}
          </motion.p>
        ))}
      </section>

      <section className="flex flex-col gap-2.5">
        <SectionHeading order={writingOrder}>Writing</SectionHeading>
        <ul className="group">
          {writing.map((post, i) => {
            const date = new Date(post.date);
            const year = post.date.slice(0, 4);
            const isFirstOfYear = year !== writing[i - 1]?.date.slice(0, 4);
            return (
              <motion.li
                key={post.href}
                variants={rise}
                custom={writingOrder + 1 + i}
                className="last:border-b last:border-line"
              >
                <a href={post.href} className={rowClass}>
                  <span className="text-muted">{isFirstOfYear && year}</span>
                  <span className="flex flex-col">
                    <span className="font-medium">{post.title}</span>
                    {new URL(post.href).hostname === "frigade.com" && <span className="text-muted">Frigade</span>}
                  </span>
                  <time dateTime={post.date} className="text-muted whitespace-nowrap">
                    {shortDate.format(date)}
                  </time>
                </a>
              </motion.li>
            );
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-2.5">
        <SectionHeading order={workOrder}>Work</SectionHeading>
        <ul className="group">
          {work.map((job, i) => {
            const Row = job.href ? "a" : "div";
            return (
              <motion.li
                key={job.company}
                variants={rise}
                custom={workOrder + 1 + i}
                className="last:border-b last:border-line"
              >
                <Row href={job.href} className={rowClass}>
                  <span className="text-muted">{job.start}</span>
                  <span className="flex flex-wrap gap-x-2.5">
                    <span className="font-medium">{job.company}</span>
                    <span className="text-muted">{job.role}</span>
                  </span>
                  <span className="text-muted">{job.end}</span>
                </Row>
              </motion.li>
            );
          })}
        </ul>
      </section>
    </motion.div>
  );
}
