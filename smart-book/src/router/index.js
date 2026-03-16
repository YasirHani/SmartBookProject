import { createRouter, createWebHistory } from 'vue-router'
import login from '../login.vue' 
import signup from '../signup.vue'
import admin from '../admin-dashboard.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: login
    },
    {
      path: '/signup', // هنا التعديل: يجب أن يكون له مسار خاص ومختلف
      name: 'signup',
      component: signup
    },
    {
      path: '/admin-dashboard',
      name: 'admin',
      component: admin
    }
  ],
})

export default router
