export default function ({ $axios, app, req }) {
  const readLocale = () => {
    const fromI18n = app.i18n?.locale
    const fromCookie = process.server
      ? (req?.headers?.cookie || '').match(
          /(?:^|;\s*)i18n_redirected=([^;]+)/
        )?.[1]
      : app.$cookies
      ? app.$cookies.get('i18n_redirected')
      : null
    const loc = String(fromI18n || fromCookie || 'hy').toLowerCase().split('-')[0]
    return ['hy', 'ru', 'en'].includes(loc) ? loc : 'hy'
  }

  $axios.setHeader('X-Locale', readLocale())
  $axios.onRequest((config) => {
    config.headers = config.headers || {}
    config.headers['X-Locale'] = readLocale()
    return config
  })
}
