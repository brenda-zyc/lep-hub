const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({
  data: {
  }, 

  // 搜集用户openid，搜集选题书本和往期
  onLoad: function (options) {
    var userInfo = wx.getStorageSync('userInfo')
    var openid = userInfo._openid
    var that = this
    wx.showLoading({ 
      title: '加载中...',
    })
    db.collection('xBasicInfo').where({
      'info':'basicInfo',
    }).get().then(res=>{
      // console.log(res.data)
      var history = res.data[0].history
      var showList = {}
      for(var i in history){
        showList[history[i][0]]=0
      }
      history.sort(this.compareStr1(0))
      wx.hideLoading()
      this.setData({
        history:history,
        showList:showList,
        allHis:{}
      })
    })
  },
  // 获取当前时间
  getTime: function(options){
    // var time = util.formatTime(new Date());
    var time = new Date();
    // console.log(time)
    return time
  },
  // 获取当前的时间标准格式
  getTime2: function(options){
    var time = new Date();
    // console.log(time)
    return time
  },
  // 决定一下哪些分页面展开，哪些关闭
  collapse:function(e){
    var that = this
    var beg = e.currentTarget.dataset.beg
    var end = e.currentTarget.dataset.end
    var name = e.currentTarget.dataset.name
    var showList = this.data.showList
    var allHis = this.data.allHis
    if(showList[name]%2==0){
      wx.showToast({
        title: '读取中...',
        icon: 'loading',
        duration: 1000,
        success(res){
          showList[name] += 1
          db.collection('xRegularM')
          .where({
            h1: _.gte(beg).lte(end)
          })
          .orderBy('h1', 'desc')
          .get().then(res=>{
            console.log(res.data)
            allHis[name]=res.data
            that.setData({
              showList: showList,
              allHis:allHis
            })
          })
        }
      })
    }else{
      showList[name] += 1
      that.setData({
        showList: showList
      })
    }
  },

  indiDes:function(e){
    var openid = e.currentTarget.dataset.openid
    wx.showLoading({
      title: '跳转中...',
    })
    db.collection('members').where({_openid:openid}).get().then(res=>{
      // console.log(res.data)
      var userInfo = JSON.stringify(res.data[0])
      wx.navigateTo({
        url: '/pages/052_individual/individual?userInfo='+userInfo,
        success(res){
          wx.hideLoading()
        }
      })
    })
  },

  t3:function(e){
    db.collection('introduction').get().then(res=>{
      console.log(res.data[0])
      var path = res.data[0].tempLink
      wx.navigateToMiniProgram({
        appId:'wx71b447f4cd52b251',
        path:path,
        extraData:{
          foo:'bar'
        },
        envVersion:'release',
        success(res){
        }
      })
    })

  },
  // 字符对比1
  compareStr1:function(property){
    return function(a,b){
      return b[property].localeCompare(a[property]);
    }
  },
  // 字符对比2
  compareStr2:function(property){
    return function(a,b){
      return a[property].localeCompare(b[property]);
    }
  },

  onPullDownRefresh: function () {
    this.onLoad()
  },
  onShareAppMessage: function () {
  }
})