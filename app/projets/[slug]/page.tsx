import { notFound } from 'next/navigation'
import styles from './page.module.css'
import { apiGet, ApiError } from '@/lib/api'
import type { Project } from '@/lib/types'

export const dynamic = "force-dynamic"

export default async function ProjectDetail({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  let project: Project
  try {
    project = await apiGet<Project>(`/projects/slug/${slug}`)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound()
    }
    // Pour les autres erreurs (ex: API indisponible), on affiche une page d'erreur au lieu de crash
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Erreur d&apos;accès</h1>
          <p className={styles.description}>
            Impossible de charger le projet demandé. Vérifiez que l&apos;API est accessible.
          </p>
        </div>
      </div>
    )
  }

  return (
      <div className={styles.container}>
          <div className={styles.header}>
              <h1 className={styles.title}>{project.title}</h1>
              <p className={styles.description}>
                  {project.content || project.description}
              </p>
          </div>

          <div className={styles.content}>
              <div className={styles.imageWrapper}>
                  {project.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                          src={project.imageUrl}
                          alt={project.title}
                          className={styles.image}
                      />
                  ) : (
                      <div className={styles.imagePlaceholder}>
                          Image du projet
                      </div>
                  )}
              </div>

              <div className={styles.details}>
                  <h2>Technologies utilisées</h2>
                  <div className={styles.technologies}>
                      {project.technologies.map((tech) => (
                          <span key={tech} className={styles.tech}>
                              {tech}
                          </span>
                      ))}
                  </div>

                  {(project.repoUrl || project.demoUrl) && (
                      <div className={styles.links}>
                          {project.repoUrl && (
                              <a
                                  href={project.repoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={styles.link}
                              >
                                  Voir le code →
                              </a>
                          )}
                          {project.demoUrl && (
                              <a
                                  href={project.demoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`${styles.link} ${styles.linkPrimary}`}
                              >
                                  Voir la démo →
                              </a>
                          )}
                      </div>
                  )}
              </div>
          </div>
      </div>
  )
}
