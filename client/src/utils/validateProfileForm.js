const DISPLAY_NAME_REGEX = /^[а-яА-ЯёЁa-zA-Z0-9 _#-]+$/
const NAME_REGEX = /^[а-яА-ЯёЁa-zA-Z -]+$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const validateProfileForm = ({
  displayName,
  firstName,
  lastName,
  email,
  newPassword,
  isEmailVisible = true,
}) => {
  const errors = {}

  // 1. Никнейм (обязательное поле)
  const cleanDisplayName = (displayName || '').trim()
  if (!cleanDisplayName) {
    errors.displayName = 'Введите никнейм'
  } else if (
    cleanDisplayName.length < 2 ||
    cleanDisplayName.length > 30
  ) {
    errors.displayName = 'Никнейм должен быть от 2 до 30 символов'
  } else if (!DISPLAY_NAME_REGEX.test(cleanDisplayName)) {
    errors.displayName =
      'Допустимы буквы, цифры, пробел, #, - и _'
  }

  // 2. Имя (необязательное, но если заполнено — проверяем)
  const cleanFirstName = (firstName || '').trim()
  if (cleanFirstName) {
    if (cleanFirstName.length < 2 || cleanFirstName.length > 40) {
      errors.firstName = 'Имя должно быть от 2 до 40 символов'
    } else if (!NAME_REGEX.test(cleanFirstName)) {
      errors.firstName = 'Имя может содержать только буквы, пробел и дефис'
    }
  }

  // 3. Фамилия (необязательное, но если заполнено — проверяем)
  const cleanLastName = (lastName || '').trim()
  if (cleanLastName) {
    if (cleanLastName.length < 2 || cleanLastName.length > 40) {
      errors.lastName = 'Фамилия должна быть от 2 до 40 символов'
    } else if (!NAME_REGEX.test(cleanLastName)) {
      errors.lastName =
        'Фамилия может содержать только буквы, пробел и дефис'
    }
  }

  // 4. Email (проверяем, если блок виден и поле заполнено)
  const cleanEmail = (email || '').trim()
  if (isEmailVisible && cleanEmail) {
    if (!EMAIL_REGEX.test(cleanEmail)) {
      errors.email = 'Введите корректный адрес электронной почты'
    }
  }

  // 5. Новый пароль (проверяем только если пользователь начал ввод)
  if (isEmailVisible && newPassword) {
    if (newPassword.trim() !== newPassword) {
      errors.newPassword =
        'Пароль не должен начинаться или заканчиваться пробелом'
    } else if (newPassword.length < 6) {
      errors.newPassword =
        'Пароль должен содержать минимум 6 символов'
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}
