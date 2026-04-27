<template>
  <div class="sb-page sb-page--top">
    <div class="sb-container">
      <div class="sb-card">
        <div class="sb-logo">
          <h1>SmartBook</h1>
        </div>
        
        <h2 class="sb-title">إنشاء حساب جديد</h2>
        <p class="sb-subtitle">انضم إلى نظامنا الذكي</p>

        <form @submit.prevent="handleRegister">
          <div class="sb-form-group">
            <label class="sb-label">الاسم الكامل</label>
            <input
              v-model="form.fullName"
              type="text"
              placeholder="أدخل اسمك الثلاثي"
              class="sb-input"
              required
            />
          </div>

          <div class="sb-form-group">
            <label class="sb-label">البريد الإلكتروني</label>
            <input
              v-model="form.email"
              type="email"
              placeholder="example@mail.com"
              class="sb-input"
              required
            />
          </div>

          <div class="sb-form-group">
            <label class="sb-label">كلمة المرور</label>
            <input
              v-model="form.password"
              type="password"
              placeholder="********"
              class="sb-input"
              required
            />
          </div>

          <div class="sb-form-group">
            <label class="sb-label">نوع الحساب</label>
            <select v-model="form.role" class="sb-select">
              <option value="Customer">زبون (باحث عن خدمة)</option>
              <option value="ShopOwner">صاحب محل (مقدم خدمة)</option>
            </select>
          </div>

          <transition name="fade">
            <div v-if="form.role === 'ShopOwner'" class="sb-mt-2">
              <hr style="border: 0; border-top: 1px solid rgba(124,58,237,0.2); margin-bottom: 24px;" />
              <h3 class="sb-title" style="font-size: 17px; margin-bottom: 20px;">بيانات المحل التجاري</h3>

              <div class="sb-form-group">
                <label class="sb-label">اسم المحل</label>
                <input
                  v-model="shop.name"
                  type="text"
                  placeholder="مثلاً: صالون الحلاقة الراقي"
                  class="sb-input"
                  required
                />
              </div>

              <div class="sb-form-group">
                <label class="sb-label">تصنيف النشاط</label>
                <select v-model="shop.activityType" class="sb-select" required>
                  <option value="" disabled>اختر التصنيف...</option>
                  <option
                    v-for="cat in categories"
                    :key="cat.id"
                    :value="cat.name"
                  >
                    {{ cat.name }}
                  </option>
                </select>
                <p v-if="categories.length === 0" style="color: #4b4a6a; font-size: 12px; margin-top: 5px;">
                  جاري تحميل التصنيفات...
                </p>
              </div>

              <div class="sb-form-group">
                <label class="sb-label">نطاق الحجز المسموح (بالأمتار)</label>
                <input
                  v-model.number="shop.distance"
                  type="number"
                  min="1"
                  placeholder="مثلاً: 500"
                  class="sb-input"
                  required
                />
              </div>

              <div class="sb-form-group">
                <button
                  type="button"
                  class="sb-btn sb-btn--full"
                  :class="{ 'sb-btn--green': shop.lat }"
                  @click="fetchLocation"
                >
                  {{
                    shop.lat ? "✅ تم تحديد الموقع" : "📍 حدد موقع المحل الحالي"
                  }}
                </button>
              </div>
            </div>
          </transition>

          <button type="submit" class="sb-btn sb-btn--full sb-mt" :disabled="loading">
            {{ loading ? "جاري إنشاء الحساب..." : "تسجيل الآن" }}
          </button>

          <div class="sb-footer-links">
            <span>هل لديك حساب؟</span>
            <router-link to="/login"> تسجيل الدخول </router-link>
          </div>

          <p v-if="errorMsg" class="sb-error">{{ errorMsg }}</p>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { registerUser, getCategories } from "@/backend/module1";

export default {
  data() {
    return {
      loading: false,
      errorMsg: "",
      categories: [],
      form: {
        fullName: "",
        email: "",
        password: "",
        role: "Customer",
      },
      shop: {
        name: "",
        activityType: "",
        distance: 100,
        lat: null,
        lng: null,
      },
    };
  },
  async created() {
    try {
      this.categories = await getCategories();
    } catch (err) {
      console.error("فشل جلب التصنيفات", err);
    }
  },
  methods: {
    async fetchLocation() {
      if (!navigator.geolocation) {
        alert("متصفحك لا يدعم تحديد الموقع");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.shop.lat = pos.coords.latitude;
          this.shop.lng = pos.coords.longitude;
        },
        (err) => {
          alert("يرجى تفعيل الـ GPS لتحديد موقع المحل");
        },
      );
    },
    async handleRegister() {
      this.loading = true;
      this.errorMsg = "";

      try {
        if (this.form.role === "ShopOwner" && !this.shop.lat) {
          throw new Error("يجب تحديد موقع المحل الجغرافي أولاً");
        }

        const shopDetails = this.form.role === "ShopOwner" ? this.shop : null;

        await registerUser(
          this.form.email,
          this.form.password,
          this.form.fullName,
          this.form.role,
          shopDetails,
        );

        alert("تم التسجيل بنجاح! سيتم توجيهك لصفحة الدخول");
        this.$router.push("/login");
      } catch (err) {
        this.errorMsg = err.message;
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
@import "@/assets/auth-shared.css";

.sb-btn--location {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  transition: 0.25s;
  box-shadow: 0 4px 16px rgba(16,185,129,0.35);
  white-space: nowrap;
}

.sb-btn--location:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(16,185,129,0.5);
}

.sb-btn--location.success {
  background: linear-gradient(135deg, #059669, #047857);
}
</style>