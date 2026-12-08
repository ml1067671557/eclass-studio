import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { ElLoading } from 'element-plus';
import 'element-plus/theme-chalk/el-message.css';
import 'element-plus/theme-chalk/el-message-box.css';
import App from './App.vue';
import router from './router';
import './styles/app.css';
import { installMinFontGuard } from './styles/min-font';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(ElLoading);
app.mount('#app');
installMinFontGuard();
