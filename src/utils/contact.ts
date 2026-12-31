import { resumeData } from '@/data/resume'
import type { Locale } from '@/types'

/** "0986685827" → "tel:+84986685827" (Vietnamese mobile number, leading 0 → +84). */
export const telHref = (phone: string = resumeData.personalInfo.phone): string =>
  `tel:${phone.replace(/^0/, '+84')}`

/** Suggested file name when the browser downloads the CV PDF. */
export const cvFileName = (locale: Locale): string =>
  locale === 'vi' ? 'LeQuangTu_CV_VI.pdf' : 'LeQuangTu_CV_EN.pdf'

/** Direct static PDF CV path (generated into `public/cv/` by `npm run cv:pdf`). */
export const cvHref = (locale: Locale): string => `${import.meta.env.BASE_URL}cv/${cvFileName(locale)}`
