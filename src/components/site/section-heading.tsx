import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./reveal";

export function SectionHeading({
  eyebrow,
  title,
  lead,
  action,
  className,
  titleClassName,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  action?: ReactNode;
  className?: string;
  titleClassName?: string;
  align?: "left" | "center";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between",
        className,
      )}
    >
      <Reveal className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
        <span className="eyebrow">{eyebrow}</span>
        <h2 className={cn("display-md mt-5", titleClassName)}>{title}</h2>
        {lead ? <p className="lead mt-5 max-w-xl">{lead}</p> : null}
      </Reveal>
      {action ? (
        <Reveal delay={1} className="shrink-0">
          {action}
        </Reveal>
      ) : null}
    </div>
  );
}
