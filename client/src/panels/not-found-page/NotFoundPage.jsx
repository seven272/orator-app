import { useNavigate, Navigate } from 'react-router-dom'
import styles from './NotFoundPage.module.css'
// Импортируем сгенерированную картинку
import errorImage from '../../assets/images/other/404_bird.jpeg'

const NotFoundPage = () => {
  const navigate = useNavigate()

  // Перехватываем стартовый хэш Telegram (#tgWebAppData=...), чтобы не показывать 404
  const isTgLaunch =
    window.location.hash.includes('tgWebApp') ||
    Boolean(window.Telegram?.WebApp?.initData)

  if (isTgLaunch) {
    return <Navigate to="/" replace />
  }

  return (
    <main className={styles.container}>
      <div className={styles.content_card}>
        {/* Иллюстрация */}
        <div className={styles.image_wrapper}>
          <img
            src={errorImage}
            alt="Ошибка 404: Мысль потерялась"
            className={styles.image}
          />
        </div>

        {/* Текстовый блок */}
        <h1 className={styles.title}>Мысль потерялась...</h1>
        <p className={styles.description}>
          Похоже, оратор сбился с темы или этой страницы никогда не
          существовало. Давай вернемся на главную и продолжим прокачку
          речи!
        </p>

        {/* Кнопка действия */}
        <button
          className={styles.home_btn}
          onClick={() => navigate('/')}
        >
          Вернуться на главную
        </button>
      </div>
    </main>
  )
}

export default NotFoundPage

