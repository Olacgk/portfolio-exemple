import styles from './page.module.css'
import { getContent } from '@/lib/content'

export default async function Home() {
  const { hero } = await getContent()

  return (
    <div className={styles.hero}>
      <div className={styles.heroContent}>
        <h1 className={styles.heroTitle}>
          {hero.greeting} <span className={styles.highlight}>{hero.name}</span>
        </h1>
        <p className={styles.heroSubtitle}>
          {hero.role}
        </p>
        <p className={styles.heroDescription}>
          {hero.description}
        </p>
        <div className={styles.heroButtons}>
          <a href="/projets" className={`${styles.btn} ${styles.btnPrimary}`}>
            {hero.primaryCta}
          </a>
          <a href="/contact" className={`${styles.btn} ${styles.btnSecondary}`}>
            {hero.secondaryCta}
          </a>
        </div>
      </div>
    </div>
  )
}
