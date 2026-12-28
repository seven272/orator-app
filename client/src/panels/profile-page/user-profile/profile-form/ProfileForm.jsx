import React, { useState, useEffect, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { message } from 'antd'
import { FiUser } from 'react-icons/fi'
import { FaRegEdit } from 'react-icons/fa'

import {
  fetchUpdateProfile,
  fetchUploadAvatar,
} from '../../../../redux/slices/authSlice'
import usePreviewImg from '../../../../utils/usePreviewImg'
import { getMediaUrl } from '../../../../utils/getMediaUrl'
import { validateProfileForm } from '../../../../utils/validateProfileForm'

import styles from './ProfileForm.module.css'

const ALLOWED_AVATAR_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]
const MAX_AVATAR_SIZE = 5 * 1024 * 1024 // 5 МБ

const ProfileForm = () => {
  const dispatch = useDispatch()
  const avatarInputRef = useRef(null)

  const { user, isLoading } = useSelector((state) => state.auth)

  const [firstName, setFirstName] = useState(user?.firstName || '')
  const [lastName, setLastName] = useState(user?.lastName || '')
  const [displayName, setDisplayName] = useState(
    user?.displayName || '',
  )
  const [email, setEmail] = useState(user?.email || '')
  const [newPassword, setNewPassword] = useState('')

  const [isProfileSaving, setIsProfileSaving] = useState(false)
  const [isAvatarUploading, setIsAvatarUploading] = useState(false)
  const [formErrors, setFormErrors] = useState({})

  const { handleImageChange, imgUrl, setImgUrl } = usePreviewImg()

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '')
      setLastName(user.lastName || '')
      setDisplayName(user.displayName || '')
      setEmail(user.email || '')
      setImgUrl(user.avatar || '')
    }
  }, [user, setImgUrl])

  const handleUpdateProfile = async (evt) => {
     evt.preventDefault()
    if (isAvatarUploading) return

    const { isValid, errors } = validateProfileForm({
      displayName,
      firstName,
      lastName,
      email,
      newPassword,
      isEmailVisible: isEmailFieldsVisible,
    })

    if (!isValid) {
      setFormErrors(errors)
      return
    }

    setFormErrors({})
    setIsProfileSaving(true)
    try {
      await dispatch(
        fetchUpdateProfile({
          firstName,
          lastName,
          displayName,
          email,
          avatar: user?.avatar || '',
          password: newPassword || undefined,
        }),
      ).unwrap()

      message.success('Профиль успешно обновлен!')
      setNewPassword('')
    } catch (err) {
      message.error(err || 'Не удалось обновить профиль')
    } finally {
      setIsProfileSaving(false)
    }
  }

  const handleAvatarChange = async (evt) => {
    const fileData = evt.target.files?.[0]
    if (!fileData) return

    if (!ALLOWED_AVATAR_TYPES.includes(fileData.type)) {
      evt.target.value = ''
      message.error(
        'Неверный формат изображения. Разрешены JPEG, PNG, WebP и GIF',
      )
      return
    }

    if (fileData.size > MAX_AVATAR_SIZE) {
      evt.target.value = ''
      message.error('Размер изображения не должен превышать 5 МБ')
      return
    }

    // Показываем мгновенное превью до ответа сервера
    handleImageChange(evt)
    evt.target.value = ''

    setIsAvatarUploading(true)
    try {
      const formData = new FormData()
      formData.append('avatar', fileData)

      await dispatch(fetchUploadAvatar(formData)).unwrap()
      message.success('Аватар успешно обновлен')
    } catch (err) {
      setImgUrl(user?.avatar || '')
      message.error(err || 'Ошибка при загрузке изображения')
    } finally {
      setIsAvatarUploading(false)
    }
  }

  const handleResetAvatar = async () => {
    const originalAvatar =
      user?.socialProfilesData?.vk?.avatar ||
      user?.socialProfilesData?.google?.avatar
    if (!originalAvatar) return

    setIsAvatarUploading(true)
    try {
      await dispatch(
        fetchUpdateProfile({ avatar: originalAvatar }),
      ).unwrap()
      message.success('Аватар из соцсети восстановлен')
    } catch (err) {
      message.error(err || 'Не удалось восстановить аватар')
    } finally {
      setIsAvatarUploading(false)
    }
  }

  const clearFieldError = (field) => {
  if (formErrors[field]) {
    setFormErrors((prev) => ({ ...prev, [field]: '' }))
  }
}

  const socialAvatar =
    user?.socialProfilesData?.vk?.avatar ||
    user?.socialProfilesData?.google?.avatar
  const hasSocialAvatar = Boolean(socialAvatar)
  const isAvatarChanged = (user?.avatar || '') !== socialAvatar

  const isEmailFieldsVisible =
    !user?.vkId || (user?.vkId && user?.email)

  const isFormBusy = isProfileSaving || isAvatarUploading

  return (
    <form
      onSubmit={handleUpdateProfile}
      className={styles.form_profile}
    >
      <h5 className={styles.sub_heading}>
        <FaRegEdit className={styles.heading_icon} />
        Редактировать личные данные
      </h5>

      <div className={styles.avatar_edit_section}>
        <div className={styles.preview_box}>
          <label className={styles.input_label_mini}>
            Превью аватара
          </label>
          {imgUrl ? (
            <img
              src={getMediaUrl(imgUrl)}
              alt="Avatar Preview"
              className={styles.avatar_preview_img}
              onError={() => setImgUrl('')}
            />
          ) : (
            <FiUser size={35} className={styles.avatar_icon} />
          )}
        </div>
        <div className={styles.avatar_actions_box}>
          <input
            type="file"
            ref={avatarInputRef}
            onChange={handleAvatarChange}
            accept="image/jpeg,image/png,image/webp,image/gif"
            style={{ display: 'none' }}
            disabled={isFormBusy}
          />
          <button
            type="button"
            className={styles.upload_btn_inline}
            onClick={() => avatarInputRef.current.click()}
            disabled={isFormBusy}
          >
            {isAvatarUploading
              ? 'Загрузка...'
              : 'Выбрать новый файл'}
          </button>

          {hasSocialAvatar && isAvatarChanged && (
            <button
              type="button"
              className={styles.reset_avatar_link}
              onClick={handleResetAvatar}
              disabled={isFormBusy}
            >
              Вернуть из соцсети
            </button>
          )}
        </div>
      </div>

     <div className={styles.input_group}>
        <label>Никнейм</label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => {
            setDisplayName(e.target.value)
            clearFieldError('displayName')
          }}
          placeholder="Ваш никнейм"
          className={formErrors.displayName ? styles.input_error : ''}
          disabled={isProfileSaving}
        />
        {formErrors.displayName && (
          <span className={styles.error_text}>
            {formErrors.displayName}
          </span>
        )}
      </div>

      <div className={styles.input_group}>
        <label>Имя</label>
        <input
          type="text"
          value={firstName}
          onChange={(e) => {
            setFirstName(e.target.value)
            clearFieldError('firstName')
          }}
          placeholder="Имя"
          className={formErrors.firstName ? styles.input_error : ''}
          disabled={isProfileSaving}
        />
        {formErrors.firstName && (
          <span className={styles.error_text}>
            {formErrors.firstName}
          </span>
        )}
      </div>

      <div className={styles.input_group}>
        <label>Фамилия</label>
        <input
          type="text"
          value={lastName}
          onChange={(e) => {
            setLastName(e.target.value)
            clearFieldError('lastName')
          }}
          placeholder="Фамилия"
          className={formErrors.lastName ? styles.input_error : ''}
          disabled={isProfileSaving}
        />
        {formErrors.lastName && (
          <span className={styles.error_text}>
            {formErrors.lastName}
          </span>
        )}
      </div>

      {isEmailFieldsVisible && (
        <>
          <div className={styles.input_group}>
            <label>Email (Почта)</label>
            <input
              type="text"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                clearFieldError('email')
              }}
              placeholder="example@mail.ru"
              className={formErrors.email ? styles.input_error : ''}
              disabled={isProfileSaving}
            />
            {formErrors.email && (
              <span className={styles.error_text}>
                {formErrors.email}
              </span>
            )}
          </div>

          <div className={styles.input_group}>
            <label>Новый пароль (Если хотите изменить)</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value)
                clearFieldError('newPassword')
              }}
              placeholder="Введите новый пароль"
              className={
                formErrors.newPassword ? styles.input_error : ''
              }
              disabled={isProfileSaving}
            />
            {formErrors.newPassword && (
              <span className={styles.error_text}>
                {formErrors.newPassword}
              </span>
            )}
          </div>
        </>
      )}

      <button
        type="submit"
        className={styles.primary_btn}
        disabled={isFormBusy || isLoading}
      >
        {isProfileSaving ? 'Сохранение...' : 'Сохранить изменения'}
      </button>
    </form>
  )
}

export default ProfileForm
