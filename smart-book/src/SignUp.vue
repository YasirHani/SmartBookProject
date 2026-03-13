<template>
  <div class="signup-page">
    <div class="card">
      <h2>إنشاء حساب جديد</h2>
      <p class="subtitle">انضم إلى نظام الطوابير الذكي</p>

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
.signup-page {
  display: flex;
  justify-content: center;
  padding: 40px 20px;
  direction: rtl;
  font-family: "Arial", sans-serif;
}
.card {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 500px;
}
h2 {
  color: #2c3e50;
  text-align: center;
  margin-bottom: 5px;
}
.subtitle {
  text-align: center;
  color: #7f8c8d;
  margin-bottom: 25px;
}
.form-group {
  margin-bottom: 15px;
  display: flex;
  flex-direction: column;
}
label {
  font-weight: bold;
  margin-bottom: 5px;
  color: #34495e;
}
input,
select {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
}
.btn-submit {
  background: #3498db;
  color: white;
  border: none;
  padding: 15px;
  border-radius: 8px;
  width: 100%;
  font-size: 18px;
  cursor: pointer;
  margin-top: 10px;
  transition: 0.3s;
}
.btn-submit:hover {
  background: #2980b9;
}
.btn-submit:disabled {
  background: #bdc3c7;
}
.btn-location {
  background: #f39c12;
  color: white;
  border: none;
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
}
.btn-location.success {
  background: #27ae60;
}
.error-msg {
  color: #e74c3c;
  text-align: center;
  margin-top: 15px;
  font-weight: bold;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter,
.fade-leave-to {
  opacity: 0;
}
</style>
