import { notFound } from 'next/navigation'

// Sends every unknown address to not-found.tsx, so it keeps the site's header and footer.
export default function UnknownPage() {
  notFound()
}
