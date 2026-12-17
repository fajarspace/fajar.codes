import { cn } from "@/utils/cn";

interface WordmarkProps {
  className?: string;
  /** Rendered after the mark, e.g. "/ admin". */
  suffix?: string;
}

/** Typographic wordmark: "fajar" in Google Sans, ".codes" in joined-up script. */
export function Wordmark({ className, suffix }: WordmarkProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-2 font-display text-[1.3rem] leading-none",
        className,
      )}
    >
      <span className="">
        fajar
        {/* <span className="text-[1.15em] text-accent" aria-hidden>
          .
        </span> */}
        {/* <span className="sr-only">.</span> */}
        <span className="font-script text-[1.2em] font-bold tracking-normal">.codes</span>
      </span>
      {suffix ? (
        <span className="font-sans text-xs text-fg-muted">{suffix}</span>
      ) : null}
    </span>
  );
}
