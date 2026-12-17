import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useQuery } from '@/hooks/useQuery'
import { useSeo } from '@/hooks/useSeo'
import { getPublicProfile } from '@/services'
import { Container } from '@/components/common/Container'
import { RandomNoteButton } from '@/components/notes/RandomNoteButton'

export default function NotFoundPage() {
  useSeo({ title: 'Not found', noIndex: true })
  const location = useQuery('profile', getPublicProfile).data?.location
  return (
    <Container className="flex min-h-[70vh] flex-col justify-center py-20">
      <p className="meta-label tabular">Page not found (404)</p>
      <h1 className="type-title mt-5 max-w-3xl">
        You’ve reached a part of the internet I haven’t built yet.
      </h1>
      <p className="mt-6 max-w-md text-sm text-fg-muted">
        The page might have moved, the link might be wrong, or this is a draft that isn’t ready.
        {location ? ` Last known location: ${location}.` : null}
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-6 text-sm">
        <Link to="/" className="inline-flex items-center gap-2 border-b border-fg pb-0.5">
          <ArrowLeft className="size-3.5" /> Back to the index
        </Link>
        <RandomNoteButton withIcon className="text-fg-muted hover:text-fg" label="Or read something random" />
      </div>
    </Container>
  )
}
