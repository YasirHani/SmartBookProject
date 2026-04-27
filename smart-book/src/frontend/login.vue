<template>
  <div class="sb-page sb-page--center">
    <div class="sb-container">
      <div class="sb-card">
        <div class="sb-logo">
          <h1>SmartBook</h1>
          <p>مرحباً بك مجدداً في نظامك الذكي</p>
        </div>

        <form @submit.prevent="handleLogin">
          <div class="sb-form-group">
            <label class="sb-label">البريد الإلكتروني</label>
            <input 
              v-model="email" 
              type="email" 
              placeholder="example@mail.com" 
              class="sb-input"
              required 
            />
          </div>

          <div class="sb-form-group">
            <label class="sb-label">كلمة المرور</label>
            <input 
              v-model="password" 
              type="password" 
              placeholder="********" 
              class="sb-input"
              required 
            />
          </div>

          <button type="submit" class="sb-btn sb-btn--full" :disabled="loading">
            {{ loading ? 'جاري التحقق...' : 'تسجيل الدخول' }}
          </button>

          <p v-if="errorMsg" class="sb-error">{{ errorMsg }}</p>

          <div class="sb-footer-links">
            <span>ليس لديك حساب؟</span>
            <router-link to="/signup"> إنشاء حساب جديد </router-link>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { loginUser } from "@/backend/module1";

export default {
  data() {
    return {
      email: "",
      password: "",
      loading: false,
      errorMsg: ""
    };
  },
  methods: {
    async handleLogin() {
      this.loading = true;
      this.errorMsg = "";

      try {
        const user = await loginUser(this.email, this.password);

        // التوجيه بناءً على الدور (Role)
        if (user.role === "Admin") {
          this.$router.push("/admin-dashboard");
        } else if (user.role === "ShopOwner") {
          this.$router.push("/shop-dashboard");
        } else {
          this.$router.push("/customer-home");
        }

        console.log("Welcome:", user.fullName);
      } catch (err) {
        this.errorMsg = err.message;
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
@import "@/assets/auth-shared.css";
</style>