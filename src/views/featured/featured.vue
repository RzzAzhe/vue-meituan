<!--精选商家页面-->
<template>
  <div class="featured" ref="scrollWrapper">
    <div class="main-container">
      <v-head title="精选商家" goBack="true"></v-head>
      
      <div class="banner">
        <div class="banner-content">
          <h2>为您精选</h2>
          <p>高评分优质商家</p>
        </div>
      </div>

      <div class="filter-bar">
        <div 
          class="filter-item" 
          :class="{active: activeFilter === 'all'}"
          @click="filterRestaurants('all')"
        >
          全部
        </div>
        <div 
          class="filter-item" 
          :class="{active: activeFilter === 'score'}"
          @click="filterRestaurants('score')"
        >
          评分最高
        </div>
        <div 
          class="filter-item" 
          :class="{active: activeFilter === 'sales'}"
          @click="filterRestaurants('sales')"
        >
          销量最高
        </div>
        <div 
          class="filter-item" 
          :class="{active: activeFilter === 'distance'}"
          @click="filterRestaurants('distance')"
        >
          距离最近
        </div>
      </div>

      <div class="head">
        <span class="line"></span>
        <h2>推荐商家</h2>
        <span class="line"></span>
      </div>

      <article class="restaurant-list">
        <router-link
          v-for="(item) in filteredRestaurants"
          :to="{path:'store',query:{id:item.id}}"
          :key="item.id"
          v-slot="{ navigate }"
          custom
        >
          <section @click="navigate" class="restaurant-card">
            <div class="img-show">
              <img :src="item.pic_url" :alt="item.name">
              <div class="score-badge">
                <span class="star">★</span>
                <span class="score">{{item.wm_poi_score}}</span>
              </div>
            </div>
            <div class="detail">
              <h4>{{item.name}}</h4>
              <div class="shops-message">
                <v-star :score="item.wm_poi_score"></v-star>
                <span class="sell-num">{{item.month_sales_tip}}</span>
                <div class="delivery-info">
                  <span class="deliver-time">{{item.delivery_time_tip}}/</span>
                  <span class="distance">{{item.distance}}</span>
                </div>
              </div>
              <div class="price-message">
                <span>{{item.min_price_tip}} | </span>
                <span>{{item.shipping_fee_tip}} | </span>
                <span>{{item.average_price_tip}}</span>
              </div>
              <div class="active-message" v-if="item.discounts2 && item.discounts2.length > 0">
                <ul>
                  <li v-for="(discount,index) in item.discounts2.slice(0, 2)" :key="index">
                    <div class="discount-left">
                      <img :src="discount.icon_url" class="icon" v-if="discount.icon_url">
                      <span class="info">{{discount.info}}</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </router-link>
      </article>

      <div class="empty-tip" v-if="filteredRestaurants.length === 0">
        <img src="../../assets/nothing.png" alt="暂无数据">
        <p>暂无精选商家</p>
      </div>
    </div>
    <v-bottom></v-bottom>
  </div>
</template>

<script>
  import {featuredRestaurants} from '@/utils/mockData'

  export default {
    data() {
      return {
        restaurants: featuredRestaurants,
        filteredRestaurants: [],
        activeFilter: 'all',
        scrollWrapper: null
      }
    },
    created() {
      this.filteredRestaurants = [...this.restaurants];
    },
    methods: {
      filterRestaurants(type) {
        this.activeFilter = type;
        let list = [...this.restaurants];
        
        switch(type) {
          case 'score':
            list.sort((a, b) => b.wm_poi_score - a.wm_poi_score);
            break;
          case 'sales':
            list.sort((a, b) => {
              const salesA = parseInt(a.month_sales_tip.match(/\d+/) || 0);
              const salesB = parseInt(b.month_sales_tip.match(/\d+/) || 0);
              return salesB - salesA;
            });
            break;
          case 'distance':
            list.sort((a, b) => {
              const distA = parseFloat(a.distance);
              const distB = parseFloat(b.distance);
              return distA - distB;
            });
            break;
          default:
            break;
        }
        
        this.filteredRestaurants = list;
      }
    },
    mounted() {
      this.scrollWrapper = this.$refs.scrollWrapper;
    }
  }
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
  @import "../../style/mixin.scss";
  @import "../../style/common.scss";
  
  .featured {
    height: 100%;
    overflow-y: auto;
    background: #f5f5f5;
  }
  
  .main-container {
    padding-bottom: 1.2rem;
  }
  
  .banner {
    background: linear-gradient(135deg, $mtYellow 0%, #ffb347 100%);
    padding: 0.4rem 0.3rem;
    .banner-content {
      text-align: center;
      color: #333;
      h2 {
        font-size: 0.5rem;
        font-weight: bold;
        margin-bottom: 0.1rem;
      }
      p {
        font-size: 0.35rem;
        opacity: 0.8;
      }
    }
  }
  
  .filter-bar {
    display: flex;
    background: #fff;
    padding: 0.2rem;
    border-bottom: 1px solid $bottomLine;
    
    .filter-item {
      flex: 1;
      text-align: center;
      padding: 0.15rem 0;
      font-size: 0.32rem;
      color: #666;
      border-radius: 0.3rem;
      margin: 0 0.05rem;
      transition: all 0.3s;
      
      &.active {
        background: $mtYellow;
        color: #333;
        font-weight: bold;
      }
      
      &:active {
        opacity: 0.7;
      }
    }
  }
  
  .head {
    text-align: center;
    padding: 0.3rem 0;
    background: #f5f5f5;
    
    .line {
      vertical-align: middle;
      display: inline-block;
      @include px2rem(width, 70);
      height: 0;
      border-bottom: 1px solid #999;
    }
    
    h2 {
      font-size: 0.45rem;
      display: inline-block;
      margin: 0 0.2rem;
      font-weight: bold;
      color: #333;
    }
  }
  
  .restaurant-list {
    background: #f5f5f5;
    
    .restaurant-card {
      display: flex;
      padding: 0.3rem 0.2rem;
      margin: 0 0.2rem 0.2rem;
      background: #fff;
      border-radius: 0.15rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      
      .img-show {
        @include px2rem(width, 170);
        @include px2rem(height, 130);
        margin-right: 0.2rem;
        position: relative;
        border-radius: 0.1rem;
        overflow: hidden;
        
        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .score-badge {
          position: absolute;
          top: 0.1rem;
          right: 0.1rem;
          background: rgba(0,0,0,0.7);
          padding: 0.05rem 0.15rem;
          border-radius: 0.2rem;
          display: flex;
          align-items: center;
          
          .star {
            color: $mtYellow;
            font-size: 0.28rem;
            margin-right: 0.05rem;
          }
          
          .score {
            color: #fff;
            font-size: 0.3rem;
            font-weight: bold;
          }
        }
      }
      
      .detail {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        
        h4 {
          font-size: 0.4rem;
          font-weight: bold;
          color: #333;
          margin-bottom: 0.1rem;
          @include ellipsis;
        }
        
        .shops-message {
          display: flex;
          align-items: center;
          margin-bottom: 0.1rem;
          
          span {
            font-size: 0.28rem;
            color: #666;
          }
          
          .sell-num {
            flex: 1;
            margin-left: 0.1rem;
          }
          
          .delivery-info {
            display: flex;
            align-items: center;
          }
        }
        
        .price-message {
          display: flex;
          align-items: center;
          margin-bottom: 0.1rem;
          
          span {
            font-size: 0.26rem;
            color: #999;
          }
        }
        
        .active-message {
          ul {
            li {
              display: flex;
              align-items: center;
              
              .discount-left {
                display: flex;
                align-items: center;
                
                .icon {
                  @include px2rem(width, 28);
                  @include px2rem(height, 28);
                  margin-right: 0.1rem;
                }
                
                .info {
                  font-size: 0.26rem;
                  color: #ff6b00;
                }
              }
            }
          }
        }
      }
    }
  }
  
  .empty-tip {
    text-align: center;
    padding: 1rem 0;
    
    img {
      width: 2rem;
      height: 2rem;
      opacity: 0.5;
    }
    
    p {
      font-size: 0.35rem;
      color: #999;
      margin-top: 0.2rem;
    }
  }
</style>
