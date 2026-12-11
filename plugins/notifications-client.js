import Notifications from 'vue-notification'
import Vue from 'vue'
import { translateValue } from './ui-i18n-extended.client'

Vue.use(Notifications)
const notify = Vue.notify

export default ({ app }) => {
  const translate = value => translateValue(value, app.i18n?.locale)
  const localized = input => {
    if (typeof input === 'string') return notify(translate(input))
    if (!input || typeof input !== 'object') return notify(input)
    const options = { ...input }
    for (const field of ['title', 'text']) {
      if (typeof options[field] === 'string') options[field] = translate(options[field])
    }
    return notify(options)
  }
  localized.close = notify.close
  Vue.notify = localized
  Vue.prototype.$notify = localized
}
