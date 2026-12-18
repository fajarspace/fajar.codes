import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import { site } from "@/constants/site";
import { facts } from "@/constants/facts";
import { useQuery } from "@/hooks/useQuery";
import { useSeo } from "@/hooks/useSeo";
import {
  getPublicProfile,
  listNotes,
  listNowItems,
  listProjects,
} from "@/services";
import type { NowItem, Profile } from "@/types/content";
import { labels } from "@/utils/format";
import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal, RevealLines } from "@/components/common/Reveal";
import {
  Skeleton,
  SkeletonRows,
  SkeletonText,
} from "@/components/common/Skeleton";
import { EmptyState, ErrorState } from "@/components/common/States";
import { SmartImage } from "@/components/common/SmartImage";
import { NoteList } from "@/components/notes/NoteList";
import { ProjectList } from "@/components/project/ProjectList";

/**
 * The masthead is set as large as the headline allows: short ones fill the width,
 * longer ones step down so they still break into a few lines without a word overflowing.
 */
function mastheadSize(headline: string): string {
  const words = headline
    .replaceAll("==", "")
    .split(/\s+/)
    .filter((word) => word && word !== "/");
  const length = words.join(" ").length;
  const longest = Math.max(0, ...words.map((word) => word.length));
  if (length <= 20 && longest <= 11) return "clamp(3rem, 16vw, 13rem)";
  if (length <= 48 && longest <= 14) return "clamp(2.75rem, 9.5vw, 8rem)";
  return "clamp(2.25rem, 6vw, 5.5rem)";
}

function absoluteUrl(url: string): string {
  return url.startsWith("/") ? `${site.url}${url}` : url;
}

export default function HomePage() {
  const profile = useQuery("profile", getPublicProfile);
  const now = useQuery("now:active", () => listNowItems({ activeOnly: true }));
  const featured = useQuery("projects:featured", () =>
    listProjects({ featuredOnly: true, limit: 4 }),
  );
  const notes = useQuery("notes:latest", () => listNotes({ limit: 6 }));
  const owner = profile.data;

  useSeo({
    description: site.description,
    jsonLd: owner
      ? {
          "@context": "https://schema.org",
          "@type": "Person",
          name: owner.fullName,
          url: site.url,
          ...(owner.email ? { email: owner.email } : {}),
          ...(owner.bio ? { description: owner.bio } : {}),
          ...(owner.avatarUrl ? { image: absoluteUrl(owner.avatarUrl) } : {}),
          ...(owner.location
            ? { homeLocation: { "@type": "Place", name: owner.location } }
            : {}),
          sameAs: site.socials.map((s) => s.href),
        }
      : undefined,
  });

  return (
    <>
      {/* 01 — Hero */}
      {/* The one loud moment: the masthead descends a step, like the way into a cave. */}
      {/* Everything here comes from the profile (admin → Profile). */}
      <section
        id="index"
        className="container-editorial pb-14 pt-12 sm:pb-16 sm:pt-16 lg:pt-20"
      >
        {profile.isLoading ? (
          <HeroSkeleton />
        ) : (
          <>
            <Masthead
              headline={owner?.headline?.trim() || owner?.fullName || site.name}
            />
            {owner ? <Byline profile={owner} /> : null}
          </>
        )}
      </section>

      {/* 02 — Now: only when there is something on the desk. */}
      {now.data && now.data.length > 0 ? (
        <Container as="section" id="now" className="pb-12 sm:pb-14">
          <SectionHeading
            label="Now"
            aside={<span>Updated when things change</span>}
          />
          <NowGrid items={now.data} />
        </Container>
      ) : null}

      {/* 03 — Notes */}
      <Container as="section" id="notes" className="pb-12 sm:pb-14">
        <SectionHeading
          label="Latest notes"
          aside={
            <Link to="/notes" className="link-underline">
              All notes
            </Link>
          }
        />
        {notes.status === "error" ? (
          <ErrorState error={notes.error} onRetry={notes.refetch} />
        ) : notes.isLoading ? (
          <SkeletonRows rows={6} />
        ) : notes.data && notes.data.length > 0 ? (
          <NoteList notes={notes.data} />
        ) : (
          <EmptyState
            title="Nothing written yet."
            description="The notebook is open, though."
          />
        )}
      </Container>

      {/* Featured work: projects marked "Featured" in admin; hidden when there are none. */}
      {featured.isLoading || (featured.data && featured.data.length > 0) ? (
        <Container as="section" id="work" className="pb-12 sm:pb-14">
          <SectionHeading
            label="Featured work"
            aside={
              <Link to="/work" className="link-underline">
                All work
              </Link>
            }
          />
          {featured.data && featured.data.length > 0 ? (
            <ProjectList projects={featured.data} />
          ) : (
            <div className="grid grid-cols-1 gap-4 pt-2 lg:grid-cols-2 lg:gap-5" aria-busy="true">
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-[138px] rounded-[28px] sm:h-[156px]" />
              ))}
            </div>
          )}
        </Container>
      ) : null}

      {/* 04 — Facts */}
      <Container as="section" id="facts" className="pb-12 sm:pb-14">
        <SectionHeading label="Random thoughts" />
        <RandomFacts />
      </Container>

      {/* 05 — Contact: only when the profile has a public email. */}
      {owner?.email ? (
        <Container as="section" id="contact" className="pb-8">
          <ContactBlock email={owner.email} />
        </Container>
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------------------ */

/** The headline, descending: every line after the first steps in, whether it wraps or is split with " / ". */
function Masthead({ headline }: { headline: string }) {
  return (
    <RevealLines
      key={headline}
      as="h1"
      text={headline}
      style={{ fontSize: mastheadSize(headline) }}
      className="type-hero pl-[0.5em] -indent-[0.5em] [&>span]:block [&>span+span]:indent-0"
    />
  );
}

function Byline({ profile }: { profile: Profile }) {
  return (
    <Reveal
      delay={0.3}
      className="mt-10 flex max-w-3xl flex-col gap-6 sm:mt-14 sm:flex-row sm:items-center sm:gap-10"
    >
      {profile.avatarUrl ? (
        <SmartImage
          src={profile.avatarUrl}
          alt={`Portrait of ${profile.fullName}`}
          ratio="1 / 1"
          wrapperClassName="size-28 shrink-0 rounded-full sm:size-40"
          priority
        />
      ) : null}
      <div className="min-w-0">
        <p className="text-xl font-medium leading-tight">{profile.fullName}</p>
        {profile.bio ? (
          <p className="mt-2.5 text-lg leading-snug text-pretty text-fg-muted sm:text-xl">
            {profile.bio}
          </p>
        ) : null}
      </div>
    </Reveal>
  );
}

function HeroSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <Skeleton className="h-[clamp(2.75rem,13vw,10rem)] w-3/5" />
      <Skeleton className="ml-[6%] mt-4 h-[clamp(2.75rem,13vw,10rem)] w-4/5" />
      <div className="mt-10 flex max-w-3xl flex-col gap-6 sm:mt-14 sm:flex-row sm:items-center sm:gap-10">
        <Skeleton className="size-28 shrink-0 rounded-full sm:size-40" />
        <div className="w-full space-y-4">
          <Skeleton className="h-5 w-48" />
          <SkeletonText lines={3} />
        </div>
      </div>
    </div>
  );
}

function NowGrid({ items }: { items: NowItem[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const inner = (
          <>
            <p className="meta-label">{labels.nowType[item.type]}</p>
            <p className="mt-1.5 font-display text-xl leading-snug sm:text-2xl">
              {item.title}
              {item.url ? (
                <ArrowUpRight className="ml-1 inline size-4 align-baseline text-fg-muted" />
              ) : null}
            </p>
            {item.description ? (
              <p className="mt-2 text-sm text-fg-muted">{item.description}</p>
            ) : null}
          </>
        );
        return (
          <li key={item.id}>
            {item.url ? (
              item.url.startsWith("/") ? (
                <Link to={item.url} className="group block">
                  {inner}
                </Link>
              ) : (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group block"
                >
                  {inner}
                </a>
              )
            ) : (
              <div>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function pickThree(seed: number): string[] {
  const shuffled = [...facts];
  let random = seed;
  for (let i = shuffled.length - 1; i > 0; i--) {
    random = (random * 9301 + 49297) % 233280;
    const j = Math.floor((random / 233280) * (i + 1));
    const a = shuffled[i];
    const b = shuffled[j];
    if (a !== undefined && b !== undefined) {
      shuffled[i] = b;
      shuffled[j] = a;
    }
  }
  return shuffled.slice(0, 3);
}

function RandomFacts() {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1000));
  const picked = useMemo(() => pickThree(seed), [seed]);
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
      <ul className="space-y-4">
        {picked.map((fact) => (
          <li
            key={fact}
            className="flex gap-4 text-xl leading-snug sm:text-2xl"
          >
            <span
              className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-accent"
              aria-hidden
            />
            <span>{fact}</span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setSeed((s) => s + 1)}
        className="inline-flex items-center gap-2 text-xs text-fg-muted hover:text-fg"
      >
        <RefreshCw className="size-3.5" /> Three more
      </button>
    </div>
  );
}

function ContactBlock({ email }: { email: string }) {
  return (
    <div className="border-t border-line pt-8">
      <h2 className="type-title max-w-3xl text-balance">
        Have something small and useful in mind? Write to me.
      </h2>
      <a
        href={`mailto:${email}`}
        className="mt-8 inline-flex items-center gap-2 text-lg font-medium underline decoration-accent decoration-2 underline-offset-[0.3em] transition-colors hover:decoration-fg sm:text-xl"
      >
        {email}
        <ArrowUpRight className="size-4" />
      </a>
    </div>
  );
}
