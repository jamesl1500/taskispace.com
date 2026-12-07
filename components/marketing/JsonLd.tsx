import { serializeJsonLd, type JsonLd as JsonLdData } from '@/lib/marketing/seo'

/** Renders schema.org structured data. Safe against `</script>` injection. */
export default function JsonLd({ data }: { data: JsonLdData | JsonLdData[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  )
}
