<!--附近商家组件-->
<template>
  <div class="nearby-shops">
    <nav ref="nav">
      <ul>
        <li @click="sortBy('default')" :class="{active: currentSort === 'default'}">综合排序 <i class="iconfont icon-sort">&#xe601;</i></li>
        <li @click="sortBy('sales')" :class="{active: currentSort === 'sales'}">销量最高</li>
        <li @click="sortBy('distance')" :class="{active: currentSort === 'distance'}">距离最近</li>
        <li @click="toggleFilter" :class="{active: currentSort === 'filter'}">筛选</li>
      </ul>
    </nav>
    <div class="filter-panel" v-show="showFilterPanel">
      <div class="filter-header">
        <span>筛选条件</span>
        <span class="close-filter" @click="toggleFilter">×</span>
      </div>
      <div class="filter-options">
        <div class="filter-group">
          <h4>优惠活动</h4>
          <div class="options">
            <span @click="toggleFilterOption('discount')" :class="{selected: filterOptions.discount}">首单立减</span>
            <span @click="toggleFilterOption('full')" :class="{selected: filterOptions.full}">满减优惠</span>
            <span @click="toggleFilterOption('delivery')" :class="{selected: filterOptions.delivery}">免费配送</span>
          </div>
        </div>
        <div class="filter-group">
          <h4>配送方式</h4>
          <div class="options">
            <span @click="toggleFilterOption('fast')" :class="{selected: filterOptions.fast}">超时赔付</span>
            <span @click="toggleFilterOption('shop')" :class="{selected: filterOptions.shop}">商家配送</span>
          </div>
        </div>
      </div>
      <div class="filter-actions">
        <button class="reset-btn" @click="resetFilter">重置</button>
        <button class="confirm-btn" @click="confirmFilter">确定</button>
      </div>
    </div>
    <!--商家列表-->
    <article>
      <router-link
        v-for="(item) in shopLists"
        :to="{path:'store',query:{id:item.id}}"
        :key="item.id"
        v-slot="{ navigate }"
        custom>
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

    <!--加载更多-->
    <div class="loading-wrap" ref="loading">
      <span class="loading" v-show="loading && !noMore">正在努力加载中…</span>
      <span class="no-more" v-show="noMore">已经到底了</span>
    </div>
  </div>
</template>

<script>
  import BScroll from 'better-scroll'
  import {getRestaurants} from '@/api/restaurant'
  import {featuredRestaurants} from '@/utils/mockData'
  import {mapGetters} from 'vuex'

  export default {
    data() {
      return {
        shopLists: [],         //商家列表
        originalShopLists: [], //原始商家列表（用于排序和筛选）
        useMockData: false,    //是否使用mock数据
        showSort: false,      //显示选择排序列表
        BScrollEvent: null,   //better-scroll实例
        loading: false,       //加载更多
        page: 1,               //当前餐馆列表加载到第几页
        limit: 4,              //每次拉去的餐馆数量
        noMore: false,        //没有更多数据了
        preventRepeat: false,   //避免重复请求
        currentSort: 'default', //当前排序方式
        showFilterPanel: false,  //显示筛选面板
        filterOptions: {        //筛选选项
          discount: false,
          full: false,
          delivery: false,
          fast: false,
          shop: false
        }
      }
    },
    computed: {
      ...mapGetters(['address'])
    },
    props: ['scrollWrapper'], //进行better-scroll的DOM对象 餐馆类型 是否地位好准备开始拉去餐馆数据
    methods: {
      //监听better-scroll滚动事件  判断是否滑动到底部 加载更多
      listenScroll() {
        let _this = this;
        _this.BScrollEvent.on('scroll', function (obj) {
          //如果到达底部  请求加载更多数据
          if (Math.abs(obj.y) + _this.scrollWrapper.clientHeight >= _this.scrollWrapper.childNodes[0].clientHeight - 30) {
            if (!_this.loading) {   //避免加载过程中 重复请求
              _this.loading = true;
              //请求加载更多
              _this.getRestaurants(_this.page, _this.limit, function (data) {
                _this.page++;
                data.forEach((el) => {
                  _this.shopLists.push(el);
                });
                //DOM重新渲染完毕后 重新计算better-scroll
                _this.$nextTick(() => {
                  _this.loading = false;
                  _this.BScrollEvent.refresh();
                })
              })
            }
          }
        })
      },
      useMockRestaurants() { //使用mock数据
        this.useMockData = true;
        this.noMore = true;
        this.shopLists = [...featuredRestaurants];
        this.originalShopLists = [...featuredRestaurants];
        this.$nextTick(() => {
          if (this.scrollWrapper) {
            this.BScrollEvent = new BScroll(this.scrollWrapper, {click: true, probeType: 2});
            this.listenScroll();
          }
        });
      },
      getRestaurants(page, limit, callback) { //获取餐馆列表
        if (this.noMore || this.preventRepeat)
          return;
        this.preventRepeat = true;
        let offset = (page - 1) * limit;
        let {lat, lng} = this.address;
        getRestaurants({offset, limit, lng, lat}).then((response) => {
          let data = response.data.data;
          this.preventRepeat = false;
          this.noMore = data.length < this.limit;
          callback(data);
        }).catch(() => {
          // API调用失败时使用mock数据
          this.useMockRestaurants();
        });
      },
      firstFetch() {
        let _this = this;
        //获取餐馆列表
        this.page = 1;
        this.getRestaurants(this.page, this.limit, function (data) {
          _this.page++;
          _this.shopLists = data;
          _this.originalShopLists = [...data];
          _this.$nextTick(() => {
            //dom渲染完成 初始化better-scroll
            _this.BScrollEvent = new BScroll(_this.scrollWrapper, {click: true, probeType: 2});
            //监听scroll事件
            _this.listenScroll();
          })
        })
      },
      sortBy(type) {
        if (type === 'filter') {
          this.toggleFilter();
          return;
        }
        this.currentSort = type;
        let sortedList = [...this.originalShopLists];
        
        switch (type) {
          case 'sales':
            sortedList.sort((a, b) => {
              const salesA = this.extractSalesNum(a.month_sales_tip);
              const salesB = this.extractSalesNum(b.month_sales_tip);
              return salesB - salesA;
            });
            break;
          case 'distance':
            sortedList.sort((a, b) => {
              const distA = this.extractDistance(a.distance);
              const distB = this.extractDistance(b.distance);
              return distA - distB;
            });
            break;
          default:
            sortedList = [...this.originalShopLists];
        }
        
        this.shopLists = sortedList;
      },
      extractSalesNum(tip) {
        if (!tip) return 0;
        const match = tip.match(/(\d+)/);
        return match ? parseInt(match[1]) : 0;
      },
      extractDistance(distance) {
        if (!distance) return 9999;
        const match = distance.match(/([\d.]+)/);
        if (!match) return 9999;
        const num = parseFloat(match[1]);
        if (distance.includes('km')) {
          return num * 1000;
        }
        return num;
      },
      toggleFilter() {
        this.showFilterPanel = !this.showFilterPanel;
        if (this.showFilterPanel) {
          this.currentSort = 'filter';
        }
      },
      toggleFilterOption(option) {
        this.filterOptions[option] = !this.filterOptions[option];
      },
      resetFilter() {
        this.filterOptions = {
          discount: false,
          full: false,
          delivery: false,
          fast: false,
          shop: false
        };
      },
      confirmFilter() {
        this.showFilterPanel = false;
        const hasFilter = Object.values(this.filterOptions).some(v => v);
        if (hasFilter) {
          let filtered = [...this.originalShopLists];
          if (this.filterOptions.discount) {
            filtered = filtered.filter(item => 
              item.discounts2 && item.discounts2.some(d => 
                d.info.includes('首单') || d.info.includes('立减')
              )
            );
          }
          if (this.filterOptions.full) {
            filtered = filtered.filter(item => 
              item.discounts2 && item.discounts2.some(d => 
                d.info.includes('满')
              )
            );
          }
          this.shopLists = filtered;
        } else {
          this.shopLists = [...this.originalShopLists];
          this.currentSort = 'default';
        }
      }
    },
    created() {
      let {lat, lng} = this.address;
      if (lat && lng) {
        this.shopLists = [];
        this.firstFetch();
      } else {
        // 没有定位时直接使用mock数据
        this.useMockRestaurants();
      }
    },
    watch: {
      address(value) {    //地址发生变化，重新获取商家
        this.noMore = false;
        this.preventRepeat = false;
        let {lat, lng} = value;
        if (lat && lng) {
          this.shopLists = [];
          this.firstFetch();
        }
      }
    },
  }
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
  @import "../../style/mixin.scss";
  /*附近商家*/
  .nearby-shops {
    margin: 0.1rem 0;
    /*选择排序功能样式*/
    nav {
      border-bottom: 1px solid $bottomLine;
      position: relative;
      @include px2rem(line-height, 80);
      background: #fff;
      ul {
        display: flex;
        li {
          font-size: 0.4rem;
          text-align: center;
          padding: 0 0.1rem;
          flex: 1;
          color: #666;
          transition: color 0.3s;
          &.active {
            color: $mtYellow;
            font-weight: bold;
          }
          .icon-sort {
            display: inline-block;
            @include px2rem(width, 20);
            font-size: 0.3rem;
          }
        }
      }
    }
    /*筛选面板*/
    .filter-panel {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 2rem;
      background: rgba(0, 0, 0, 0.5);
      z-index: 100;
      .filter-header {
        background: #fff;
        padding: 0.3rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid $bottomLine;
        span:first-child {
          font-size: 0.4rem;
          font-weight: bold;
        }
        .close-filter {
          font-size: 0.6rem;
          color: #999;
          cursor: pointer;
        }
      }
      .filter-options {
        background: #fff;
        padding: 0.3rem;
        .filter-group {
          margin-bottom: 0.3rem;
          h4 {
            font-size: 0.35rem;
            margin-bottom: 0.2rem;
            color: #333;
          }
          .options {
            display: flex;
            flex-wrap: wrap;
            span {
              padding: 0.15rem 0.3rem;
              margin-right: 0.2rem;
              margin-bottom: 0.2rem;
              background: #f5f5f5;
              border-radius: 0.1rem;
              font-size: 0.3rem;
              color: #666;
              &.selected {
                background: $mtYellow;
                color: #333;
              }
            }
          }
        }
      }
      .filter-actions {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        display: flex;
        background: #fff;
        border-top: 1px solid $bottomLine;
        button {
          flex: 1;
          @include px2rem(height, 90);
          font-size: 0.4rem;
          border: none;
          &.reset-btn {
            background: #f5f5f5;
            color: #666;
          }
          &.confirm-btn {
            background: $mtYellow;
            color: #333;
          }
        }
      }
    }
    article {
      position: relative;
      background: #fff;
      margin: 0 0.1rem;
      border-radius: 0 0 0.15rem 0.15rem;
      section {
        display: flex;
        padding: 0.3rem 0.2rem;
        margin: 0 0.2rem;
        border-bottom: 1px solid #f0f0f0;
        background: #fff;
        border-radius: 0.1rem;
        margin-bottom: 0.15rem;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        transition: transform 0.2s, box-shadow 0.2s;
        &:last-child {
          border-bottom: none;
        }
        .img-show {
          @include px2rem(width, 170);
          @include px2rem(height, 130);
          margin-right: 0.25rem;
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
            font-size: 0.42rem;
            font-weight: bold;
            color: #333;
            @include ellipsis;
          }
          .shops-message {
            display: flex;
            margin-top: 0.15rem;
            align-items: center;
            span {
              display: inline-block;
              vertical-align: bottom;
              font-size: 0.28rem;
              color: #666;
            }
            .sell-num {
              flex: 1;
              color: #999;
            }
            .delivery-info {
              display: flex;
              align-items: center;
              color: #999;
            }
          }
          .price-message {
            margin: 0.15rem 0;
            display: flex;
            align-items: center;
            span {
              font-size: 0.26rem;
              color: #999;
            }
          }

          .active-message {
            ul {
              li {
                display: flex;
                justify-content: space-between;
                align-items: center;
                .discount-left {
                  display: flex;
                  margin: 0.05rem 0;
                  align-items: center;
                  .info {
                    color: #666;
                    font-size: 0.28rem;
                    display: inline-block;
                    @include px2rem(width, 360);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                  }
                  .icon {
                    margin-right: 0.12rem;
                    display: inline-block;
                    @include px2rem(width, 30);
                    @include px2rem(height, 30);
                  }
                }
                .icon-entry {
                  font-size: 0.28rem;
                  float: right;
                  margin-right: 0.2rem;
                  color: #999;
                }
              }
            }
          }
        }
      }
      .shade {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        background: rgba(47, 43, 43, 0.8);
      }
    }

    /*loading部分*/
    .loading-wrap {
      @include loading;
    }
  }

  .fade-enter-active, .fade-leave-active {
    transition: opacity 0.5s;
  }

  .fade-enter, .fade-leave {
    opacity: 0
  }
</style>
