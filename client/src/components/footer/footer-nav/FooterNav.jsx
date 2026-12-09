import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  FaBasketShopping,
  FaPeopleGroup,
  FaDumbbell,
} from 'react-icons/fa6'
import { LuSwords } from 'react-icons/lu'
import { PiStudent } from 'react-icons/pi'

import styles from './FooterNav.module.css'

const FooterNav = () => {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <ul className={styles.btns}>
      <li
        className={`${styles.btn} ${location.pathname.startsWith('/exercises-all') ? styles.active : ''}`}
        onClick={() => navigate('/exercises-all')}
      >
        <FaDumbbell size={22} className={styles.btn_icon} />
        <span className={styles.btn_title}>Упражнения</span>
      </li>

      <li
        className={`${styles.btn} ${
          location.pathname.startsWith('/courses') ||
          location.pathname.startsWith('/course')
            ? styles.active
            : ''
        }`}
        onClick={() => navigate('/courses')}
      >
        <PiStudent size={22} className={styles.btn_icon} />
        <span className={styles.btn_title}>Курсы</span>
      </li>

      <li
        className={`${styles.btn} ${location.pathname.startsWith('/live-duel') ? styles.active : ''}`}
        onClick={() => navigate('/live-duel')}
      >
        <LuSwords size={22} className={styles.btn_icon} />
        <span className={styles.btn_title}>Живые дуэли</span>
      </li>

      <li
        className={`${styles.btn} ${location.pathname.startsWith('/challenges') ? styles.active : ''}`}
        onClick={() => navigate('/challenges')}
      >
        <FaPeopleGroup size={22} className={styles.btn_icon} />
        <span className={styles.btn_title}>Челленджи</span>
      </li>

      <li
        className={`${styles.btn} ${location.pathname.startsWith('/shop') ? styles.active : ''}`}
        onClick={() => navigate('/shop')}
      >
        <FaBasketShopping size={22} className={styles.btn_icon} />
        <span className={styles.btn_title}>Магазин</span>
      </li>
    </ul>
  )
}

export default FooterNav
