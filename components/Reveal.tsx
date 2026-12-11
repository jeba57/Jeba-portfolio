"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";

const TAGS = { div: motion.div, section: motion.section, article: motion.article } as const;

interface RevealProps extends Omit<HTMLMotionProps<"div">, "initial" | "whileInView" | "viewport" | "transition"> {
  as?: keyof typeof TAGS;
  delay?: number;
}

/** Scroll-reveal: fades in and rises 14px over 0.7s (same motion as the original `.rv` CSS). */
export function Reveal({ as = "div", delay = 0, children, ...rest }: RevealProps) {
  const reduce = useReducedMotion();
  const Tag = TAGS[as] as typeof motion.div;
  return (
    <Tag
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1], delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
