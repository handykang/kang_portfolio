import { motion } from "motion/react";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { cn } from "@/lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.25 } },
};

interface SectionLayoutProps {
  id?: string;
  title: string;
  fullWidth?: boolean;
  description: string;
  className?: string;
  children: React.ReactNode;
}

export default function SectionLayout({
  id,
  title,
  description,
  fullWidth = false,
  className,
  children,
}: SectionLayoutProps) {
  return (
    <motion.section
      id={id}
      className={cn("flex scroll-mt-14 flex-col gap-7 pt-10 md:scroll-mt-0")}
      variants={containerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: "some" }}
    >
      <ScrollReveal
        className="container mx-auto flex flex-col gap-1.5"
        amount={0.6}
      >
        <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h2>
        <p className="text-pretty text-sm text-muted-foreground sm:text-base">
          {description}
        </p>
      </ScrollReveal>
      <motion.div
        variants={itemVariants}
        className={cn(
          fullWidth
            ? "container mx-auto max-w-[85vw] md:max-w-[calc(100vw-(var(--sidebar-width)*1.5))] w-full"
            : "container mx-auto",
          className,
        )}
      >
        {children}
      </motion.div>
    </motion.section>
  );
}
