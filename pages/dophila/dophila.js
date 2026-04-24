const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
Page({
  data: {
    monthTarget: 1000,
    monthTotal: 720,
    todolist:['吃饭','睡觉','上班','工作','下班','出差','旅行','聚餐']
  },
  onLoad: function (options) {
    var userInfo = wx.getStorageSync('userInfo')
    this.setData({
      userInfo:userInfo,
    })
  },
  onMyEvent:function(e){
    // console.log(e)
    this.setData({
      userInfo:e.detail.userInfo,
    })
  },
  onShow: function () {

  },
  onPullDownRefresh: function () {

  },

  onReachBottom: function () {

  },

  onShareAppMessage: function () {

  }
})