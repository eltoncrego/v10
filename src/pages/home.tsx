import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { WonkyCircle } from "@/components/wonky-circle";

const work = [
  { start: "2025", end: "Now", company: "Frigade", role: "Senior software engineer", href: "https://frigade.com" },
  { start: "2020", end: "2025", company: "LinkedIn", role: "Senior software engineer", href: "https://linkedin.com" },
  { start: "2020", end: "2020", company: "Gantri", role: "Software engineer", href: "https://gantri.com" },
  { start: "2018", end: "2020", company: "Veeva", role: "Software engineer", href: "https://veeva.com" },
  { start: "2017", end: "2018", company: "Revi Technologies", role: "Founder" },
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

const workOrder = 1 + bio.length;
const footerOrder = workOrder + 1 + work.length;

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

const davisTime = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Los_Angeles",
});

function useDavisTime() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  return davisTime.format(now).replace(/\s/g, "").toLowerCase();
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
  const time = useDavisTime();
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="flex flex-col gap-16"
      initial={reduceMotion ? false : "hidden"}
      animate="shown"
    >
      <motion.header variants={rise} custom={0} className="flex items-center gap-4.5">
        <WonkyCircle size={18} className="text-accent" />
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
        <motion.h2
          variants={rise}
          custom={workOrder}
          className="font-serif text-[26px] leading-tight [-webkit-text-stroke:0.4px_currentColor]"
        >
          Work
        </motion.h2>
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
                <Row
                  href={job.href}
                  className="grid grid-cols-[5.5rem_minmax(0,1fr)_auto] gap-x-3 border-t border-line py-2.5 transition-opacity duration-160 group-hover:opacity-40 hover:opacity-100 focus-visible:opacity-100"
                >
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

      <motion.footer variants={rise} custom={footerOrder} className="flex flex-col gap-8">
        <div className="w-12 border-t border-line" />
        <p className="flex items-center gap-2 text-muted">
          {time} in Davis, California
          <WonkyCircle size={9} className="text-accent" />
        </p>
      </motion.footer>
    </motion.div>
  );
}
