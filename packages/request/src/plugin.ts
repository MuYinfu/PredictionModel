// src/plugin.ts
import { App } from 'vue'
import http, { createRequest } from './index.js'

export default {
  install(app: App) {
    app.config.globalProperties.$http = http
    app.provide('$http', http)
  },
}

export { createRequest }
