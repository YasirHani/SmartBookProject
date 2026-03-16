<template>
  <div class="login-page auth-bg">
    <div class="card">
      <div class="logo-area">
        <h1>SmartBook</h1>
      </div>

      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label>البريد الإلكتروني</label>
          <input 
            v-model="email" 
            type="email" 
            placeholder="example@mail.com" 
            required 
          />
        </div>

        <div class="form-group">
          <label>كلمة المرور</label>
          <input 
            v-model="password" 
            type="password" 
            placeholder="********" 
            required 
          />
        </div>

        <button type="submit" class="btn-login" :disabled="loading">
          {{ loading ? 'جاري التحقق...' : 'تسجيل الدخول' }}
        </button>

        <p v-if="errorMsg" class="error-box">{{ errorMsg }}</p>

        <div class="footer-links">
          <span>ليس لديك حساب؟</span>
          <router-link to="/signup"> إنشاء حساب جديد </router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { loginUser } from "./Module1";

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
        // استدعاء الباكيند (يرجع الـ UID والـ Role والاسم)
        const user = await loginUser(this.email, this.password);

        // منطق التوجيه الذكي (Smart Routing) بناءً على الصلاحيات
        if (user.role === "Admin") {
          this.$router.push("/admin-dashboard");
        } else if (user.role === "ShopOwner") {
          this.$router.push("/shop-dashboard");
        } else {
          this.$router.push("/customer-home");
        }

        console.log("Welcome:", user.fullName);
      } catch (err) {
        // عرض رسائل الخطأ (مثل: بانتظار موافقة الأدمن، أو كلمة سر خطأ)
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

.login-page {
  align-items: center;
}

.card {
  max-width: 480px;
}
</style>