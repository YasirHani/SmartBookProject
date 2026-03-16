<template>
  <div class="signup-page auth-bg">
    <div class="card">
      <div class="logo-area">
      <h1>SmartBook</h1>
      </div>
      <h2>إنشاء حساب جديد</h2>
      <p class="subtitle">انضم إلى نظامنا الذكي</p>

      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label>الاسم الكامل</label>
          <input
            v-model="form.fullName"
            type="text"
            placeholder="أدخل اسمك الثلاثي"
            required
          />
        </div>

        <div class="form-group">
          <label>البريد الإلكتروني</label>
          <input
            v-model="form.email"
            type="email"
            placeholder="example@mail.com"
            required
          />
        </div>

        <div class="form-group">
          <label>كلمة المرور</label>
          <input
            v-model="form.password"
            type="password"
            placeholder="********"
            required
          />
        </div>

        <div class="form-group">
          <label>نوع الحساب</label>
          <select v-model="form.role">
            <option value="Customer">زبون (باحث عن خدمة)</option>
            <option value="ShopOwner">صاحب محل (مقدم خدمة)</option>
          </select>
        </div>

        <transition name="fade">
          <div v-if="form.role === 'ShopOwner'" class="shop-section">
            <hr />
            <h3>بيانات المحل التجاري</h3>

            <div class="form-group">
              <label>اسم المحل</label>
              <input
                v-model="shop.name"
                type="text"
                placeholder="مثلاً: صالون الحلاقة الراقي"
                required
              />
            </div>

            <div class="form-group">
              <label>تصنيف النشاط</label>
              <select v-model="shop.activityType" required>
                <option value="" disabled>اختر التصنيف...</option>
                <option
                  v-for="cat in categories"
                  :key="cat.id"
                  :value="cat.name"
                >
                  {{ cat.name }}
                </option>
              </select>
              <small v-if="categories.length === 0"
                >جاري تحميل التصنيفات...</small
              >
            </div>

            <div class="form-group">
              <label>نطاق الحجز المسموح (بالأمتار)</label>
              <input
                v-model.number="shop.distance"
                type="number"
                min="1"
                placeholder="مثلاً: 500"
                required
              />
            </div>

            <div class="form-group">
              <button
                type="button"
                class="btn-location"
                @click="fetchLocation"
                :class="{ success: shop.lat }"
              >
                {{
                  shop.lat ? "✅ تم تحديد الموقع" : "📍 حدد موقع المحل الحالي"
                }}
              </button>
            </div>
          </div>
        </transition>

        <button type="submit" class="btn-submit" :disabled="loading">
          {{ loading ? "جاري إنشاء الحساب..." : "تسجيل الآن" }}
        </button>

        <div class="footer-links">
          <span>هل لديك حساب؟</span>
          <router-link to="/login"> تسجيل الدخول </router-link>
        </div>

        <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>
      </form>
    </div>
  </div>
</template>

<script>
// استيراد الدوال من الموديول الأول (تأكد من صحة المسار لديك)
import { registerUser, getCategories } from "./Module1";

export default {
  data() {
    return {
      loading: false,
      errorMsg: "",
      categories: [],
// سيتم جلبها من الباكيند
      form: {
        fullName: "",
        email: "",
        password: "",
        role: "Customer",
      },
      shop: {
        name: "",
        activityType: "",
        distance: 100, // القيمة الافتراضية
        lat: null,
        lng: null,
      },
    };
  },
  async created() {
    // جلب التصنيفات الديناميكية بمجرد تحميل الصفحة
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
        // فحص إضافي لصاحب المحل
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

.signup-page {
  align-items: flex-start;
}

.card {
  max-width: 520px;
  margin-top: 8px;
}

h2, h3 {
  color: #ede9fe;
  text-align: center;
  font-size: 20px;
  font-weight: 800;
  margin-bottom: 6px;
}

small{
  color:#4b4a6a;
}
.subtitle {
  text-align: center;
  color: #4b4a6a;
  font-size: 14px;
  margin-bottom: 28px;
}

.btn-submit:disabled {
  background: rgba(255,255,255,0.05);
  color: #3d3560;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.btn-location {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  font-family: inherit;
  transition: 0.25s;
  box-shadow: 0 4px 16px rgba(16,185,129,0.35);
  white-space: nowrap;
}

.btn-location:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(16,185,129,0.5);
}

.btn-location.success {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
  box-shadow: 0 4px 16px rgba(5,150,105,0.4);
}

.fade-enter-active,
.fade-leave-active { transition: opacity 0.5s; }

.fade-enter,
.fade-leave-to { opacity: 0; }
</style>