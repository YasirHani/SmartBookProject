import { createRouter, createWebHistory } from 'vue-router'

import login from '../frontend/login.vue' 
import signup from '../frontend/signup.vue' 
import admin from '../frontend/admin-dashboard.vue'
import customer from '../frontend/customer-home.vue'
import shopOwner from '../frontend/shop-dashboard.vue' 

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login' 
    },
    {
      path: '/login',
      name: 'login',
      component: login
    },
    {
      path: '/signup',
      name: 'signup',
      component: signup
    },
    {
      path: '/admin-dashboard',
      name: 'admin',
      component: admin
    },
    {
      path: '/customer-home',
      name: 'customer',
      component: customer
    },
    {
      path: '/shop-dashboard', 
      name: 'shopOwner',
      component: shopOwner
    }
  ],
})

export default router
