import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

// https://vitejs.dev/config/

export default defineConfig(({ mode }) => {
  // 根据模式加载对应的环境变量
  const env = loadEnv(mode, process.cwd(), '')

  return {
    base: env.VITE_APP_BASE_PATH || '/',
    plugins: [
      vue(),
      AutoImport({
        resolvers: [ElementPlusResolver()],
      }),
      Components({
        resolvers: [ElementPlusResolver()],
      }),
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    server: {
      port: 8080,
      historyApiFallback: true,
      // proxy: {
      //   // 代理API请求到后端服务器
      //   '/admin': {
      //     target: 'http://10.7.94.44:8081',
      //     changeOrigin: true,
      //     secure: false,
      //     configure: (proxy, _options) => {
      //       proxy.on('error', (err, _req, _res) => {
      //         console.log('proxy error', err)
      //       })
      //       proxy.on('proxyReq', (_proxyReq, req, _res) => {
      //         console.log('Sending Request to the Target:', req.method, req.url)
      //       })
      //       proxy.on('proxyRes', (proxyRes, req, _res) => {
      //         console.log(
      //           'Received Response from the Target:',
      //           proxyRes.statusCode,
      //           req.url
      //         )
      //       })
      //     },
      //   },
      //   '/common': {
      //     target: 'http://10.7.94.44:8081',
      //     changeOrigin: true,
      //     secure: false,
      //     configure: (proxy, _options) => {
      //       proxy.on('error', (err, _req, _res) => {
      //         console.log('proxy error', err)
      //       })
      //       proxy.on('proxyReq', (_proxyReq, req, _res) => {
      //         console.log('Sending Request to the Target:', req.method, req.url)
      //       })
      //       proxy.on('proxyRes', (proxyRes, req, _res) => {
      //         console.log(
      //           'Received Response from the Target:',
      //           proxyRes.statusCode,
      //           req.url
      //         )
      //       })
      //     },
      //   },
      // },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  }
})
// _871cbca
// _9a2f8e4
