import React from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './FooterLegal.module.css'

const FooterLegal = () => {
  const navigate = useNavigate()
  const currentYear = new Date().getUTCFullYear()

  return (
    <div className={styles.legal_block}>
      <span className={styles.copyright}>© {currentYear} GovoriX</span>
      <span className={styles.divider}>|</span>
      <span
        className={styles.legal_link}
        onClick={() => navigate('/offer')}
      >
        оферта
      </span>
    </div>
  )
}

export default FooterLegal
