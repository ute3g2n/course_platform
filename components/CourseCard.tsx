import Link from 'next/link'
import Image from 'next/image'

type Props = {
  id: string
  title: string
  description: string | null
  thumbnail_url: string | null
  videoCount: number
}

export default function CourseCard({ id, title, description, thumbnail_url, videoCount }: Props) {
  return (
    <Link
      href={`/courses/${id}`}
      className="group block bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-[#a435f0]/30 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/10 hover:-translate-y-1"
    >
      <div className="relative aspect-video bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
        {thumbnail_url ? (
          <>
            <Image
              src={thumbnail_url}
              alt={title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#a435f0]/10 to-[#a435f0]/5">
            <div className="w-16 h-16 rounded-full bg-[#a435f0]/10 flex items-center justify-center">
              <svg className="w-8 h-8 text-[#a435f0]/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.277A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
              </svg>
            </div>
          </div>
        )}
        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-14 h-14 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg">
            <svg className="w-6 h-6 text-[#a435f0] ml-0.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>
      <div className="p-5">
        <h2 className="font-bold text-[#1a1a2e] group-hover:text-[#a435f0] transition-colors line-clamp-2 leading-snug">
          {title}
        </h2>
        {description && (
          <p className="mt-2 text-sm text-gray-500 line-clamp-2 leading-relaxed">{description}</p>
        )}
        <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-400">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {videoCount} 本の動画
        </div>
      </div>
    </Link>
  )
}
