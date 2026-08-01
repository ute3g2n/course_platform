import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { getCourseWithSectionsAndVideos, getCoursesStatic } from '@/lib/courses'
import { createClient } from '@/lib/supabase/server'
import ProgressIndicator from '@/components/ProgressIndicator'
import CourseProgressBar from '@/components/CourseProgressBar'
import type { Metadata } from 'next'

type Props = { params: Promise<{ courseId: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { courseId } = await params
  try {
    const course = await getCourseWithSectionsAndVideos(courseId)
    return { title: `${course.title} — CourseHub` }
  } catch {
    return { title: 'CourseHub' }
  }
}

export async function generateStaticParams() {
  const courses = await getCoursesStatic()
  return courses.map((c) => ({ courseId: c.id }))
}

export default async function CourseDetailPage({ params }: Props) {
  const { courseId } = await params

  let course
  try {
    course = await getCourseWithSectionsAndVideos(courseId)
  } catch {
    notFound()
  }

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const isLoggedIn = !!data?.claims

  const allVideos = course.sections?.flatMap((s) => s.videos ?? []) ?? []

  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#1a1a2e] via-[#2d1b4e] to-[#1a1a2e] text-white overflow-hidden">
        {course.thumbnail_url && (
          <div className="absolute inset-0 opacity-15">
            <Image
              src={course.thumbnail_url}
              alt=""
              fill
              className="object-cover blur-2xl scale-110"
              unoptimized
            />
          </div>
        )}
        <div className="relative max-w-6xl mx-auto px-6 py-12 sm:py-16 flex flex-col sm:flex-row gap-8 items-start">
          {course.thumbnail_url && (
            <div className="relative w-full sm:w-80 aspect-video flex-shrink-0 rounded-xl overflow-hidden shadow-2xl shadow-black/30 ring-1 ring-white/10">
              <Image
                src={course.thumbnail_url}
                alt={course.title}
                fill
                className="object-cover"
                unoptimized
              />
              {/* Play button overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg">
                  <svg className="w-7 h-7 text-[#a435f0] ml-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              {course.title}
            </h1>
            {course.description && (
              <p className="mt-3 text-gray-300 leading-relaxed">{course.description}</p>
            )}
            <div className="mt-5 flex items-center gap-4 text-sm text-gray-400">
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {allVideos.length} 本の動画
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                {course.sections?.length ?? 0} セクション
              </span>
            </div>
            {allVideos.length > 0 && (
              <Link
                href={`/courses/${courseId}/${allVideos[0].id}`}
                className="mt-6 inline-flex items-center gap-2 bg-[#a435f0] text-white font-semibold px-6 py-3 rounded-lg hover:bg-[#8710d8] transition-all hover:shadow-lg hover:shadow-purple-500/30"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                コースを始める
              </Link>
            )}
            <CourseProgressBar videoIds={allVideos.map((v) => v.id)} />
          </div>
        </div>
      </section>

      {/* Sections & Videos */}
      <section className="bg-[#f8f9fb] max-w-6xl mx-auto px-6 py-10">
        <h2 className="text-lg font-bold text-[#1a1a2e] mb-6">コース内容</h2>
        <div className="space-y-4">
          {course.sections?.map((section, sectionIdx) => (
            <div key={section.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#a435f0]/10 text-[#a435f0] flex items-center justify-center text-xs font-bold">
                  {sectionIdx + 1}
                </span>
                <h3 className="font-semibold text-[#1a1a2e]">{section.title}</h3>
                <span className="ml-auto text-xs text-gray-400">{section.videos?.length ?? 0} 本</span>
              </div>
              <ul>
                {section.videos?.map((video, videoIdx) => {
                  const globalIndex = allVideos.findIndex((v) => v.id === video.id)
                  const isLocked = !isLoggedIn && globalIndex > 0
                  const isFirst = globalIndex === 0

                  return (
                    <li key={video.id} className={videoIdx > 0 ? 'border-t border-gray-50' : ''}>
                      {isLocked ? (
                        <div className="flex items-center gap-4 px-6 py-3.5 text-gray-400">
                          <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                          </span>
                          <span className="text-sm flex-1">{video.title}</span>
                          {video.duration_sec && (
                            <span className="text-xs font-mono">{formatDuration(video.duration_sec)}</span>
                          )}
                        </div>
                      ) : (
                        <Link
                          href={`/courses/${courseId}/${video.id}`}
                          className="flex items-center gap-4 px-6 py-3.5 hover:bg-[#a435f0]/5 transition-colors group"
                        >
                          <span className="w-6 h-6 rounded-full bg-[#a435f0]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[#a435f0]/20 transition-colors">
                            <svg className="w-3 h-3 text-[#a435f0] ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </span>
                          <span className="text-sm text-[#1a1a2e] flex-1 group-hover:text-[#a435f0] transition-colors">
                            {video.title}
                          </span>
                          {isFirst && (
                            <span className="text-[10px] font-bold text-[#a435f0] bg-[#a435f0]/10 px-2 py-0.5 rounded-full">
                              プレビュー
                            </span>
                          )}
                          {video.duration_sec && (
                            <span className="text-xs text-gray-400 font-mono">{formatDuration(video.duration_sec)}</span>
                          )}
                          <ProgressIndicator videoId={video.id} />
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
