const db = wx.cloud.database()
Page({
  data: {
  },
  onLoad: function (options) {
    // console.log(options)
    wx.showLoading({
      title: '读取中...',
    })
    var userInfo = JSON.parse(options.userInfo)
    db.collection('speechList').where({
      openid:userInfo._openid
    }).get().then(res=>{
      var suaXtList = res.data
      db.collection('bookList').where({
        _openid:userInfo._openid
      }).get().then(res=>{
        var suaBkList = res.data
        wx.cloud.callFunction({
          name: 'updateUserInfo',
          data:{
            id: userInfo._id,
            xtList: suaXtList,
            bkList: suaBkList,
          },
          success(res){
            wx.showToast({
              title: '后台更新完成',
            })
          },
          fail(res){
            wx.showToast({
              title: '后台更新失败',
              icon:'none'
            })
          }
        })
        this.setData({
          userInfo: userInfo,
          suaXtList: suaXtList,
          suaBkList: suaBkList,
        },()=>{
          wx.hideLoading()
        })
      })
    })
  },
  onShow: function () {

  },
  onPullDownRefresh: function () {

  },
  onShareAppMessage: function () {

  }
})