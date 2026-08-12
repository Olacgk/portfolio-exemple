'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import ThemeToggle from '@/components/theme-toggle'
import styles from './Navigation.module.css'

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  const toggleMenu = () => {
    setIsOpen(!isOpen)
  }

  const closeMenu = () => {
    setIsOpen(false)
  }

  return (
    <nav className={styles.nav}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo} onClick={closeMenu}>
          Mon Portfolio
        </Link>

        <div className={styles.navRight}>
          {/* Menu */}
          <ul className={`${styles.menu} ${isOpen ? styles.menuOpen : ''}`}>
            <li>
              <Link
                href="/"
                className={pathname === '/' ? `${styles.link} ${styles.active}` : styles.link}
                onClick={closeMenu}
              >
                Accueil
              </Link>
            </li>
            <li>
              <Link
                href="/projets"
                className={pathname.startsWith('/projets') ? `${styles.link} ${styles.active}` : styles.link}
                onClick={closeMenu}
              >
                Projets
              </Link>
            </li>
            <li>
              <Link
                href="/formation"
                className={pathname.startsWith('/formation') ? `${styles.link} ${styles.active}` : styles.link}
                onClick={closeMenu}
              >
                Formations
              </Link>
            </li>
            <li>
              <Link
                href="/a-propos"
                className={pathname === '/a-propos' ? `${styles.link} ${styles.active}` : styles.link}
                onClick={closeMenu}
              >
                À propos
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className={pathname === '/contact' ? `${styles.link} ${styles.active}` : styles.link}
                onClick={closeMenu}
              >
                Contact
              </Link>
            </li>
          </ul>

          <ThemeToggle className={styles.themeToggle} />

          {/* Bouton burger pour mobile */}
          <button
            type="button"
            className={styles.burger}
            onClick={toggleMenu}
            aria-label="Menu"
          >
            <span className={isOpen ? styles.burgerOpen : ''}></span>
            <span className={isOpen ? styles.burgerOpen : ''}></span>
            <span className={isOpen ? styles.burgerOpen : ''}></span>
          </button>
        </div>
      </div>
    </nav>
  )
}
