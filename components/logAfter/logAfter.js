const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
var util2 = require('../../utils/util2.js')
var util3 = require('../../utils/util3.js')
const _ = db.command

Component({
  options:{
    multipleSlots:true,
  },
  properties: {
  },
  data: {
    // ifNoFi:true,
  },
  lifetimes:{
    attached:function(e){
      var userInfo = wx.getStorageSync('userInfo')
      this.setData({
        userInfo:userInfo
      })
    }
  },
  methods: {
    // 查看个人主页
    itsme:function(event){
      var userInfo = this.data.userInfo
      var tranJSON = JSON.stringify(userInfo)
      wx.navigateTo({
        url: '/pages/052_individual/individual?userInfo='+tranJSON,
      })
    },
  }
})