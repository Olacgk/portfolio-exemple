export interface HeroContent {
  greeting: string
  name: string
  role: string
  description: string
  primaryCta: string
  secondaryCta: string
}

export interface ContactContent {
  intro: string
  email: string
  location: string
  responseTime: string
}

export interface SiteContent {
  hero: HeroContent
  contact: ContactContent
}

export interface Project {
  id: string
  slug: string
  title: string
  description: string
  content?: string
  imageUrl?: string
  repoUrl?: string
  demoUrl?: string
  technologies: string[]
  featured: boolean
  startDate?: string
  endDate?: string
}

export interface Skill {
  id: string
  name: string
  category: string
  level?: number
  iconUrl?: string
}

export interface Experience {
  id: string
  company: string
  role: string
  description?: string
  location?: string
  startDate?: string
  endDate?: string
  current: boolean
}

export interface Education {
  id: string
  school: string
  degree: string
  fieldOfStudy?: string
  description?: string
  startDate?: string
  endDate?: string
  current: boolean
}

export interface Testimonial {
  id: string
  authorName: string
  authorRole?: string
  company?: string
  content: string
  avatarUrl?: string
  approved: boolean
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  subject?: string
  message: string
  read: boolean
  createdAt: string
}

export interface ApiErrorPayload {
  message?: string | string[]
}

export interface ApiEnvelope<T> {
  data: T
  timestamp: string
}

export interface ListResponse<T> {
  items: T[]
  total?: number
  page?: number
  limit?: number
}

export interface CvAbout {
  name?: string
  title?: string
  email?: string
  phone?: string
  location?: string
  bio?: string
  githubUrl?: string
  linkedinUrl?: string
  websiteUrl?: string
}

export interface CvExperience {
  role: string
  company?: string
  location?: string
  startDate?: string
  endDate?: string
  current?: boolean
  description?: string
}

export interface CvEducation {
  degree: string
  school?: string
  fieldOfStudy?: string
  startDate?: string
  endDate?: string
  current?: boolean
}

export interface CvSkill {
  name: string
  category?: string
  level?: number
}

export interface CvExtraction {
  about?: CvAbout
  experiences?: CvExperience[]
  education?: CvEducation[]
  skills?: CvSkill[]
}

export type CvExtractionStatus = "completed" | "failed" | "processing"

export interface Cv {
  id: string
  fileName: string
  extractionStatus: CvExtractionStatus
  extraction?: CvExtraction
}

export interface CvApplyResult {
  aboutUpdated: boolean
  experiencesCreated: number
  educationCreated: number
  skillsCreated: number
}
