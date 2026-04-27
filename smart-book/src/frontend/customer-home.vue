<template>
  <div class="sb-page sb-page--top">

    <transition name="fade">
      <div v-if="turnAlertActive" class="turn-banner" @click="turnAlertActive = false">
        <div class="turn-banner-content">
          <span class="bell-icon">🔔</span>
          <div>
            <strong>جاء دورك الآن!</strong>
            <p>رقمك: {{ myBookingNumber }} — توجّه للمحل</p>
          </div>
          <button class="close-btn">✕</button>
        </div>
      </div>
    </transition>

    <div class="sb-container">

      <div class="sb-header-nav" style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h2 style="color: white; font-weight: bold; margin: 0;">مرحباً بك 👋</h2>
          <p style="color: #a78bfa; font-size: 14px; margin: 4px 0 0;">
            اختر المتجر واحجز دورك وأنت في مكانك
          </p>
        </div>
        <button @click="handleLogout" class="sb-btn sb-mt-2">
          تسجيل خروج
        </button>
      </div>

      <div class="categories-scroll">
        <button class="cat-pill" :class="{ active: selectedCategory === 'الكل' }" @click="selectedCategory = 'الكل'">
          الكل 🌐
        </button>
        <button v-for="cat in categories" :key="cat.id" class="cat-pill"
          :class="{ active: selectedCategory === cat.name }" @click="selectedCategory = cat.name">
          {{ getCategoryIcon(cat.name) }} {{ cat.name }}
        </button>
      </div>

      <div class="sb-shops-list">
        <div v-if="loading" class="sb-loader-wrap">
          <div class="sb-loader"></div>
          <p style="color: #a78bfa;">جاري تحميل المتاجر...</p>
        </div>

        <div v-else-if="filteredShops.length === 0" class="sb-empty">
          <p>لا توجد متاجر في هذا التصنيف حالياً.</p>
        </div>

        <div v-else v-for="shop in filteredShops" :key="shop.id"
          class="sb-card shop-card" :class="{'is-expanded': expandedShopId === shop.id}">

          <div class="shop-header" @click="toggleExpand(shop)">
            <div class="shop-info">
              <h3 style="margin: 0; color: white; font-size: 16px;">{{ shop.shop_name }}</h3>
              <span class="sb-badge sb-badge--purple" style="margin-top: 8px; display: inline-block;">
                {{ getCategoryIcon(shop.activity_type) }} {{ shop.activity_type || 'عام' }}
              </span>
            </div>
            <div class="shop-status-col">
              <span :class="shop.is_open ? 'status-open' : 'status-closed'">
                {{ shop.is_open ? 'مفتوح' : 'مغلق' }}
              </span>
              <span class="expand-arrow">{{ expandedShopId === shop.id ? '▲' : '▼' }}</span>
            </div>
          </div>

          <transition name="expand">
            <div v-if="expandedShopId === shop.id" class="shop-body">
              <hr style="border: 0; border-top: 1px solid rgba(124,58,237,0.2); margin: 15px 0;" />

              <div class="queue-stats">
                <div class="stat-box">
                  <span class="stat-label">الزبون الحالي</span>
                  <span class="stat-value" style="color: #10b981;">
                    {{ currentServingNumber > 0 ? '#' + currentServingNumber : '—' }}
                  </span>
                </div>

                <div class="stat-box" v-if="myBookingNumber">
                  <span class="stat-label">أمامك</span>
                  <span class="stat-value" style="color: #fbbf24;">{{ peopleAhead }}</span>
                </div>
                <div class="stat-box" v-else>
                  <span class="stat-label">في الطابور</span>
                  <span class="stat-value" style="color: #a78bfa;">{{ waitingQueue.length }}</span>
                </div>
              </div>

              <div v-if="!userLocation" style="color: #ef4444; font-size: 12px; text-align: center; margin-top: 10px;">
                ⚠️ يرجى السماح للمتصفح بمعرفة موقعك لتتمكن من الحجز
              </div>

              <button
                class="sb-btn sb-btn--full sb-mt-2"
                :disabled="!shop.is_open || !userLocation || isBooking || !!myBookingNumber"
                @click="handleBooking(shop)"
              >
                <template v-if="myBookingNumber">
                  ✅ أنت محجوز برقم {{ myBookingNumber }}
                </template>
                <template v-else>
                  {{ isBooking ? 'جاري تأكيد الحجز...' : 'احجز دورك الآن' }}
                </template>
              </button>
            </div>
          </transition>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getCategories, getApprovedShops, logout } from "@/backend/module1";
import { requestBooking, listenToQueue, listenToShop } from "@/backend/module2";

export default {
  data() {
    return {
      shops: [],
      categories: [],
      selectedCategory: 'الكل',
      loading: true,
      expandedShopId: null,
      waitingQueue: [],
      currentServingNumber: 0,
      myBookingNumber: null,
      notifiedTurn: false,
      turnAlertActive: false,
      unsubscribeQueue: null,
      unsubscribeShop: null,
      userLocation: null,
      isBooking: false,
      userId: "USER_" + Math.floor(Math.random() * 1000)
    }
  },

  computed: {
    filteredShops() {
      if (this.selectedCategory === 'الكل') return this.shops;
      return this.shops.filter(s => s.activity_type === this.selectedCategory);
    },
    peopleAhead() {
      if (!this.myBookingNumber) return 0;
      return this.waitingQueue.filter(b => b.queue_number < this.myBookingNumber).length;
    }
  },

  async created() {
    await this.fetchData();
    this.getUserLocation();

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  },

  methods: {
    async fetchData() {
      this.loading = true;
      try {
        this.categories = await getCategories();
        this.shops = await getApprovedShops();
      } catch (e) {
        console.error("فشل جلب البيانات", e);
      } finally {
        this.loading = false;
      }
    },

    getUserLocation() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => { this.userLocation = { lat: pos.coords.latitude, lon: pos.coords.longitude }; },
          () => { console.warn("تم رفض الوصول للموقع"); }
        );
      }
    },

    toggleExpand(shop) {
      if (this.expandedShopId === shop.id) {
        this.expandedShopId = null;
        this.cleanupListeners();
        this.resetShopState();
        return;
      }

      this.expandedShopId = shop.id;
      this.cleanupListeners();
      this.resetShopState();
      this.currentServingNumber = shop.current_serving_number || 0;

      this.unsubscribeQueue = listenToQueue(shop.id,
        (queueData) => {
          this.waitingQueue = queueData;
          const mine = queueData.find(b => b.user_id === this.userId);
          if (mine) this.myBookingNumber = mine.queue_number;
        },
        () => {
          this.waitingQueue = [];
          alert("تعذر تحميل الطابور — يحتاج فهرس في Firebase");
        }
      );

      this.unsubscribeShop = listenToShop(shop.id, (shopData) => {
        this.currentServingNumber = shopData.current_serving_number || 0;

        if (
          this.myBookingNumber &&
          this.currentServingNumber === this.myBookingNumber &&
          !this.notifiedTurn
        ) {
          this.notifiedTurn = true;
          this.turnAlertActive = true;
          this.notifyTurn(shop.shop_name);
        }

        if (
          this.myBookingNumber &&
          this.currentServingNumber > this.myBookingNumber
        ) {
          this.myBookingNumber = null;
          this.notifiedTurn = false;
          this.turnAlertActive = false;
        }
      });
    },

    notifyTurn(shopName) {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("🔔 جاء دورك!", {
          body: `محل: ${shopName} — رقمك: ${this.myBookingNumber}`,
          icon: "/favicon.ico"
        });
      }

      try {
        const audio = new Audio("data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=");
        audio.play().catch(() => {});
      } catch (e) {}
    },

    cleanupListeners() {
      if (this.unsubscribeQueue) { this.unsubscribeQueue(); this.unsubscribeQueue = null; }
      if (this.unsubscribeShop)  { this.unsubscribeShop();  this.unsubscribeShop  = null; }
    },

    resetShopState() {
      this.waitingQueue = [];
      this.currentServingNumber = 0;
      this.myBookingNumber = null;
      this.notifiedTurn = false;
      this.turnAlertActive = false;
    },

    async handleBooking(shop) {
      if (!this.userLocation) {
        alert("يجب تفعيل خدمة الموقع (GPS) أولاً!");
        this.getUserLocation();
        return;
      }

      this.isBooking = true;
      try {
        const queueNumber = await requestBooking(
          shop.id, this.userId,
          this.userLocation.lat, this.userLocation.lon
        );
        alert(`تم الحجز بنجاح! رقمك في الطابور: ${queueNumber}`);
        this.myBookingNumber = queueNumber;
      } catch (err) {
        alert(err.message);
      } finally {
        this.isBooking = false;
      }
    },

    async handleLogout() {
      try {
        this.cleanupListeners();
        await logout();
        this.$router.push("/login");
      } catch (e) {
        console.error(e);
      }
    },

    getCategoryIcon(catName) {
      if (!catName) return '🏷️';
      if (catName.includes('حلاق') || catName.includes('صالون')) return '✂️';
      if (catName.includes('مغسلة سيارات')) return '🚘';
      return '📌';
    }
  },

  beforeUnmount() {
    this.cleanupListeners();
  }
}
</script>

<style scoped>
@import "@/assets/auth-shared.css";


.turn-banner {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  width: 90%;
  max-width: 420px;
  cursor: pointer;
  animation: pulse 1.5s ease-in-out infinite;
}

.turn-banner-content {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  padding: 16px 20px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 10px 40px rgba(16,185,129,0.5),
              0 0 0 4px rgba(16,185,129,0.2);
}

.turn-banner-content strong { font-size: 16px; display: block; }
.turn-banner-content p { margin: 4px 0 0; font-size: 13px; opacity: 0.95; }

.bell-icon { font-size: 28px; animation: ring 0.8s ease-in-out infinite; }

.close-btn {
  background: rgba(255,255,255,0.2);
  border: none;
  color: white;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  cursor: pointer;
  margin-right: auto;
  font-size: 14px;
}

@keyframes pulse {
  0%, 100% { transform: translateX(-50%) scale(1); }
  50%      { transform: translateX(-50%) scale(1.03); }
}

@keyframes ring {
  0%, 100% { transform: rotate(0); }
  25%      { transform: rotate(-15deg); }
  75%      { transform: rotate(15deg); }
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }



.categories-scroll {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 10px;
  margin-bottom: 20px;
  scrollbar-width: none;
}
.categories-scroll::-webkit-scrollbar { display: none; }

.cat-pill {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  white-space: nowrap;
  font-size: 14px;
  cursor: pointer;
  transition: 0.3s ease;
}
.cat-pill.active {
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  border-color: transparent;
  font-weight: bold;
}



.shop-card { padding: 16px; margin-bottom: 15px; transition: all 0.3s ease; }
.shop-card.is-expanded {
  border: 1px solid rgba(124,58,237,0.4);
  box-shadow: 0 4px 20px rgba(124,58,237,0.15);
}

.shop-header { display: flex; justify-content: space-between; align-items: center; cursor: pointer; }
.shop-status-col { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }

.status-open  { color: #10b981; font-size: 12px; font-weight: bold; }
.status-closed { color: #ef4444; font-size: 12px; font-weight: bold; }
.expand-arrow { color: #4b4a6a; font-size: 10px; }



.queue-stats {
  display: flex;
  justify-content: space-around;
  background: rgba(0,0,0,0.2);
  padding: 12px;
  border-radius: 10px;
}
.stat-box { display: flex; flex-direction: column; align-items: center; }
.stat-label { font-size: 11px; color: #8b8a9e; margin-bottom: 4px; }
.stat-value { font-size: 18px; font-weight: bold; }



.expand-enter-active, .expand-leave-active {
  transition: all 0.3s ease-in-out;
  max-height: 250px;
  opacity: 1;
  overflow: hidden;
}
.expand-enter-from, .expand-leave-to { max-height: 0; opacity: 0; }
</style>