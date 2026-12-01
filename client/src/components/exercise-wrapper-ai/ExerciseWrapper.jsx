import { useState } from 'react'
import { IoInformationCircleOutline } from 'react-icons/io5'
import Modal from '../../UI/modal/Modal'
import TheoryContent from '../theory-content/TheoryContent'
import styles from './ExerciseWrapper.module.css'

const ExerciseWrapper = ({
  title,
  description,
  alias,
  showTheoryBtn = true,
  children,
}) => {
  const [showModal, setShowModal] = useState(false)

  return (
    <div className={styles.wrapper}>
      <div className={styles.top_header}>
        <h2 className={styles.title}>{title}</h2>
        {description && <p className={styles.descr}>{description}</p>}

        {alias && showTheoryBtn && (
          <button
            type="button"
            className={styles.btn_theory}
            onClick={() => setShowModal(true)}
          >
            <IoInformationCircleOutline size={18} />
            <span>Ознакомиться с теорией</span>
          </button>
        )}
      </div>

      <div className={styles.screen}>{children}</div>

      {alias && (
        <Modal active={showModal} onClose={() => setShowModal(false)}>
          <TheoryContent
            alias={alias}
            onClose={() => setShowModal(false)}
          />
        </Modal>
      )}
    </div>
  )
}

export default ExerciseWrapper
