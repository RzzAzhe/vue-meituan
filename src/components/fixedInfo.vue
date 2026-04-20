<template>
  <div class="fixed-info-wrapper">
    <div class="fixed-info" v-if="show" :class="{ minimized: isMinimized }">
      <div class="info-header">
        <span class="title">页面信息</span>
        <span class="close-btn" @click="show = false">×</span>
      </div>
      <div class="info-content" v-if="!isMinimized">
        <div class="info-item">
          <span class="label">当前页面:</span>
          <span class="value">{{ currentPage }}</span>
        </div>
        <div class="info-item">
          <span class="label">路由路径:</span>
          <span class="value">{{ routePath }}</span>
        </div>
        <div class="info-item">
          <span class="label">当前时间:</span>
          <span class="value">{{ currentTime }}</span>
        </div>
        <div class="info-item" v-if="restaurantName">
          <span class="label">{{ restaurantLabel }}:</span>
          <span class="value">{{ restaurantName }}</span>
        </div>
        <div class="info-item" v-if="cartInfo">
          <span class="label">购物车:</span>
          <span class="value">{{ cartInfo }}</span>
        </div>
      </div>
      <div class="toggle-btn" @click="toggleMinimize">
        {{ isMinimized ? '展开' : '收起' }}
      </div>
    </div>
    <div class="float-toggle" v-if="!show" @click="show = true">
      <i class="iconfont">&#xe62e;</i>
      <span>信息</span>
    </div>
  </div>
</template>

<script>
  import {mapGetters} from 'vuex'

  export default {
    data() {
      return {
        show: true,
        isMinimized: false,
        currentTime: ''
      }
    },
    computed: {
      ...mapGetters(['poi_info', 'cartList']),
      currentPage() {
        const path = this.$route.path;
        if (path === '/index') return '首页';
        if (path.startsWith('/store')) return '商家详情';
        if (path === '/cart') return '购物车';
        if (path === '/order') return '我的订单';
        if (path === '/home') return '我的';
        if (path === '/search') return '搜索';
        if (path === '/login') return '登录';
        if (path === '/location') return '定位';
        if (path === '/featured') return '精选商家';
        if (path === '/confirm_order') return '确认订单';
        return '其他页面';
      },
      routePath() {
        return this.$route.fullPath;
      },
      restaurantLabel() {
        if (this.poi_info.name) {
          return '当前商家';
        }
        const cartRestaurants = this.cartRestaurantNames;
        if (cartRestaurants.length > 0) {
          return '购物车商家';
        }
        return '商家';
      },
      restaurantName() {
        if (this.poi_info.name) {
          return this.poi_info.name;
        }
        const cartRestaurants = this.cartRestaurantNames;
        if (cartRestaurants.length > 0) {
          if (cartRestaurants.length === 1) {
            return cartRestaurants[0];
          }
          return `${cartRestaurants[0]} 等${cartRestaurants.length}家`;
        }
        return '';
      },
      cartRestaurantNames() {
        const names = [];
        Object.values(this.cartList).forEach(value => {
          if (value.restaurant_name && !names.includes(value.restaurant_name)) {
            names.push(value.restaurant_name);
          }
        });
        return names;
      },
      cartInfo() {
        let totalNum = 0;
        let totalPrice = 0;
        Object.values(this.cartList).forEach(value => {
          totalNum += value.totalNum || 0;
          totalPrice += parseFloat(value.totalPrice) || 0;
        });
        if (totalNum > 0) {
          return `${totalNum}件商品，共¥${totalPrice.toFixed(2)}`;
        }
        return null;
      }
    },
    created() {
      this.updateTime();
      this.timer = setInterval(() => {
        this.updateTime();
      }, 1000);
    },
    beforeDestroy() {
      if (this.timer) {
        clearInterval(this.timer);
      }
    },
    methods: {
      updateTime() {
        const now = new Date();
        this.currentTime = now.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
      },
      toggleMinimize() {
        this.isMinimized = !this.isMinimized;
      }
    }
  }
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
  @import "../style/mixin.scss";

  .fixed-info-wrapper {
    position: relative;
    z-index: 9999;
  }

  .fixed-info {
    position: fixed;
    top: 0.2rem;
    right: 0.2rem;
    z-index: 9999;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 0.15rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    min-width: 3.5rem;
    max-width: 5rem;
    border: 1px solid $mtYellow;

    .info-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.15rem 0.2rem;
      background: $mtYellow;
      border-radius: 0.15rem 0.15rem 0 0;

      .title {
        font-size: 0.32rem;
        font-weight: bold;
        color: #333;
      }

      .close-btn {
        font-size: 0.4rem;
        color: #666;
        cursor: pointer;
        line-height: 1;
      }
    }

    .info-content {
      padding: 0.15rem 0.2rem;

      .info-item {
        display: flex;
        margin-bottom: 0.1rem;
        font-size: 0.26rem;

        .label {
          color: #666;
          min-width: 1.2rem;
        }

        .value {
          color: #333;
          flex: 1;
          word-break: break-all;
          font-weight: 500;
        }
      }
    }

    .toggle-btn {
      padding: 0.1rem 0.2rem;
      text-align: center;
      font-size: 0.26rem;
      color: $mtYellow;
      border-top: 1px solid #f0f0f0;
      cursor: pointer;
    }

    &.minimized .info-content {
      display: none;
    }
  }

  .float-toggle {
    position: fixed;
    top: 0.2rem;
    right: 0.2rem;
    z-index: 9999;
    background: $mtYellow;
    padding: 0.15rem 0.25rem;
    border-radius: 0.1rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    cursor: pointer;
    display: flex;
    align-items: center;

    .iconfont {
      font-size: 0.35rem;
      margin-right: 0.1rem;
    }

    span {
      font-size: 0.28rem;
      color: #333;
      font-weight: 500;
    }
  }
</style>
