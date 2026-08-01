import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { getVideo, getCourseWithSectionsAndVideos } from '@/lib/courses'
import { createClient } from '@/lib/supabase/server'
import MarkWatchedButton from '@/components/MarkWatchedButton'
import ProgressIndicator from '@/components/ProgressIndicator'
import type { Metadata } from 'next'

type Props = { params: Promise<{ courseId: string; videoId: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { videoId } = await params
  try {
    const video = await getVideo(videoId)
    return { title: `${video.title} — CourseHub` }
  } catch {
    return { title: 'CourseHub' }
  }
}

export default async function VideoPage({ params }: Props) {
  const { courseId, videoId } = await params

  let video
  let course
  try {
    ;[video, course] = await Promise.all([
      getVideo(videoId),
      getCourseWithSectionsAndVideos(courseId),
    ])
  } catch {
    notFound()
  }

  const allVideos = course.sections?.flatMap((s) => s.videos ?? []) ?? []
  const currentIndex = allVideos.findIndex((v) => v.id === videoId)

  // アクセス制御
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const isLoggedIn = !!data?.claims

  if (currentIndex !== 0 && !isLoggedIn) {
    redirect(`/login?redirect=/courses/${courseId}/${videoId}`)
  }

  const prevVideo = currentIndex > 0 ? allVideos[currentIndex - 1] : null
  const nextVideo = currentIndex < allVideos.length - 1 ? allVideos[currentIndex + 1] : null

  return (
    <div className="bg-[#1a1a2e] min-h-[calc(100vh-4rem)]">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* YouTube player */}
          <div className="bg-black">
            <div className="max-w-5xl mx-auto">
              <iframe
                src={`https://www.youtube.com/embed/${video.youtube_id}`}
                className="aspect-video w-full"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            </div>
          </div>

          {/* Video info */}
          <div className="bg-white">
            <div className="max-w-5xl mx-auto px-6 py-6">
              {/* Breadcrumb */}
              <Link
                href={`/courses/${courseId}`}
                className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#a435f0] transition-colors mb-3"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                {course.title}
              </Link>

              <h1 className="text-xl font-bold text-[#1a1a2e] leading-snug">{video.title}</h1>

              {video.description && (
                <p className="mt-3 text-gray-500 text-sm leading-relaxed whitespace-pre-wrap">
                  {video.description}
                </p>
              )}

              {/* Actions */}
              <div className="mt-5 flex items-center gap-4 pt-5 border-t border-gray-100">
                <MarkWatchedButton videoId={videoId} />
              </div>

              {/* Prev / Next */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                {prevVideo ? (
                  <Link
                    href={`/courses/${courseId}/${prevVideo.id}`}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-100 hover:border-[#a435f0]/30 hover:bg-[#a435f0]/5 transition-all group"
                  >
                    <svg className="w-5 h-5 text-gray-300 group-hover:text-[#a435f0] transition-colors flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                    <div className="min-w-0">
                      <div className="text-[10px] text-gray-400 uppercase tracking-wider">前の動画</div>
                      <div className="text-sm text-[#1a1a2e] truncate group-hover:text-[#a435f0] transition-colors">{prevVideo.title}</div>
                    </div>
                  </Link>
                ) : (
                  <div />
                )}
                {nextVideo ? (
                  <Link
                    href={`/courses/${courseId}/${nextVideo.id}`}
                    className="flex items-center justify-end gap-3 px-4 py-3 rounded-xl border border-gray-100 hover:border-[#a435f0]/30 hover:bg-[#a435f0]/5 transition-all group text-right"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] text-gray-400 uppercase tracking-wider">次の動画</div>
                      <div className="text-sm text-[#1a1a2e] truncate group-hover:text-[#a435f0] transition-colors">{nextVideo.title}</div>
                    </div>
                    <svg className="w-5 h-5 text-gray-300 group-hover:text-[#a435f0] transition-colors flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                ) : (
                  <div />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-96 flex-shrink-0 bg-white lg:border-l border-gray-100">
          <div className="sticky top-16">
            <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
              <Link href={`/courses/${courseId}`} className="font-bold text-sm text-[#1a1a2e] hover:text-[#a435f0] transition-colors">
                {course.title}
              </Link>
              <div className="text-xs text-gray-400 mt-1">
                {currentIndex + 1} / {allVideos.length} 本目
              </div>
              {/* Progress bar */}
              <div className="mt-2 h-1 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#a435f0] rounded-full transition-all"
                  style={{ width: `${((currentIndex + 1) / allVideos.length) * 100}%` }}
                />
              </div>
            </div>
            <ul className="max-h-[calc(100vh-12rem)] overflow-y-auto divide-y divide-gray-50">
              {allVideos.map((v, index) => {
                const isCurrent = v.id === videoId
                const isLocked = !isLoggedIn && index > 0

                return (
                  <li key={v.id}>
                    {isLocked ? (
                      <div className="flex items-center gap-3 px-5 py-3 text-gray-400">
                        <span className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                          <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </span>
                        <span className="text-xs truncate flex-1">{v.title}</span>
                      </div>
                    ) : (
                      <Link
                        href={`/courses/${courseId}/${v.id}`}
                        className={`flex items-center gap-3 px-5 py-3 transition-colors ${
                          isCurrent
                            ? 'bg-[#a435f0]/5 border-l-3 border-[#a435f0]'
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                          isCurrent
                            ? 'bg-[#a435f0] text-white'
                            : 'bg-gray-100 text-gray-400'
                        }`}>
                          <svg className="w-2.5 h-2.5 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </span>
                        <span className={`text-xs truncate flex-1 ${
                          isCurrent ? 'font-semibold text-[#a435f0]' : 'text-gray-600'
                        }`}>
                          {v.title}
                        </span>
                        <ProgressIndicator videoId={v.id} />
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
