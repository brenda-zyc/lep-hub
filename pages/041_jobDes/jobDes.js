const db = wx.cloud.database()
const app = getApp()
const _ = db.command


Page({
  data: {

  },
  onLoad: function (options) {
    // console.log(options.job)
    var info = JSON.parse(options.tranInfo)
    var dept = info.job.substring(0,2)
    db.collection('introduction').get().then(res=>{
      var a = res.data[0].jobDes[dept].main
      var b = res.data[0].jobDes[dept].detail
      this.setData({
        a:a,
        b:b,
        info:info,
        dept:dept,
        cabSym: res.data[0].cabSym,
        cabinet: res.data[0].cabinet,
      })
    })
  },
  individual:function(e){
    wx.showLoading({
      title: '跳转中...',
    })
    var info = e.currentTarget.dataset.info
    var userInfo = JSON.stringify(info)
    wx.navigateTo({
      url: '/pages/052_individual/individual?userInfo='+userInfo,
      success(res){
        wx.hideLoading()
      }
    })
  },
  onShow: function () {

  },
  onPullDownRefresh: function () {

  },

  onShareAppMessage: function () {

  }
})