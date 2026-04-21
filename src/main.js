import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import App from './App.vue'
import router from './router'
import './assets/main.css'
import './styles/common.css'
import './styles/components.css'
import { db, initializeSeedData } from './db'

// 初始化数据库和种子数据
db.open().then(() => {
  initializeSeedData(db).catch(err => {
    console.error('数据库初始化失败:', err)
  })
}).catch(err => {
  console.error('数据库连接失败:', err)
})

const app = createApp(App)

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(ElementPlus)
app.use(router)
app.mount('#app')
