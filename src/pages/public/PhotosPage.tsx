import { useState } from "react";
import { useQuery } from "@/hooks/useQuery";
import { useSeo } from "@/hooks/useSeo";
import { listPhotos } from "@/services";
import type { GalleryPhoto } from "@/types/content";
import { formatDate } from "@/utils/format";
import { Container } from "@/components/common/Container";
import { EmptyState, ErrorState } from "@/components/common/States";
import { PhotoGrid, PhotoGridSkeleton } from "@/components/common/PhotoGrid";
import { Lightbox } from "@/components/common/Lightbox";

/** "12 Jul 2023 – 30 Aug 2026", or a single date when every photo is from the same day. */
function dateRange(photos: GalleryPhoto[]): string | null {
  const dates = photos.flatMap((p) => (p.takenAt ? [p.takenAt] : [])).sort();
  const first = dates[0];
  const last = dates.at(-1);
  if (!first || !last) return null;
  return first === last
    ? formatDate(first)
    : `${formatDate(first)} – ${formatDate(last)}`;
}

export default function PhotosPage() {
  useSeo({
    title: "Photos",
    description:
      "Photos from around the work — carts, trains, desks and the occasional rain on Sudirman.",
    canonicalPath: "/photos",
  });

  const photos = useQuery("gallery:public", () => listPhotos());
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <Container
        as="section"
        id="photos-index"
        className="pb-10 pt-14 text-center sm:pt-20"
      >
        <p className="label-caps">Photos</p>
        <h1 className="mt-8 font-serif text-4xl leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          Only for a <mark>moment</mark>
        </h1>
        <p className="tabular mt-8 min-h-6 text-sm text-fg-muted">
          {photos.data ? dateRange(photos.data) : null}
        </p>
      </Container>

      <Container as="section" className="pb-8">
        {photos.status === "error" ? (
          <ErrorState error={photos.error} onRetry={photos.refetch} />
        ) : photos.isLoading ? (
          <PhotoGridSkeleton />
        ) : photos.data && photos.data.length > 0 ? (
          <>
            <PhotoGrid photos={photos.data} onOpen={setOpen} />
            <Lightbox photos={photos.data} index={open} onChange={setOpen} />
          </>
        ) : (
          <EmptyState
            title="No photos yet."
            description="The camera roll is full; the gallery is not. Soon."
          />
        )}
      </Container>
    </>
  );
}
