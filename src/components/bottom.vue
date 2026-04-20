<!--首页底部-->
<template>
  <div id="bottom">
    <ul>
      <router-link to="/index" v-slot="{ navigate, isActive }" custom>
        <li @click="navigate" :class="{ 'nav-item': true, active: isActive || active === 'index' }">
          <div class="index">
            <img src="../assets/index-active.png" v-if="active ==='index'">
            <img src="../assets/index.png" v-else>
          </div>
          <span>首页</span>
        </li>
      </router-link>

      <router-link to="/featured" v-slot="{ navigate, isActive }" custom>
        <li @click="navigate" :class="{ 'nav-item': true, active: isActive || active === 'featured' }">
          <div class="featured">
            <span class="icon-text" :class="{active: active === 'featured'}">★</span>
          </div>
          <span>精选商家</span>
        </li>
      </router-link>

      <router-link to="/order" v-slot="{ navigate, isActive }" custom>
        <li @click="navigate" :class="{ 'nav-item': true, active: isActive || active === 'order' }">
          <div class="order">
            <img src="../assets/order-active.png" v-if="active ==='order'">
            <img src="../assets/order.png" v-else>
          </div>
          <span>订单</span>
        </li>
      </router-link>

      <router-link to="/home" v-slot="{ navigate, isActive }" custom>
        <li @click="navigate" :class="{ 'nav-item': true, active: isActive || active === 'home' }">
          <div class="home">
            <img src="../assets/home-active.png" v-if="active ==='home'">
            <img src="../assets/home.png" v-else>
          </div>
          <span>我的</span>
        </li>
      </router-link>

    </ul>
  </div>
</template>

<script>
  export default {
    data() {
      return {
        active: 'index',
      }
    },
    mounted() {
      const path = this.$route.path.slice(1);
      this.active = path.split('/')[0];
    },
    watch: {
      '$route'(to) {
        const path = to.path.slice(1);
        this.active = path.split('/')[0];
      }
    }
  }
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
  @import "../style/mixin.scss";
  @import "../style/common.scss";

  #bottom {
    width: 100%;
    position: fixed;
    bottom: 0;
    left: 0;
    z-index: 999;
    span {
      font-size: 0.3rem;
    }
    ul {
      display: flex;
      background: rgb(250, 250, 250);
      li {
        display: flex;
        flex-direction: column;
        align-items: center;
        flex: 1;
        line-height: 0.75;
        .index, .home, .order, .featured {
          @include px2rem(width, 60);
          @include px2rem(height, 60);
          margin: 0.1rem auto;
          display: flex;
          align-items: center;
          justify-content: center;
          img {
            width: 100%;
            height: 100%;
          }
          .icon-text {
            font-size: 0.5rem;
            color: #999;
            &.active {
              color: $mtYellow;
            }
          }
        }
        span {
          font-size: 0.2rem;
        }
      }
    }
  }
</style>
