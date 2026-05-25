export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export const validatePassword = (password) => {
  return password.length >= 8
}

export const validateUsername = (username) => {
  const re = /^[a-zA-Z0-9_]{3,20}$/
  return re.test(username)
}