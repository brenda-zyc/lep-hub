// pages/121_history/history.js
Page({

  /**
   * 页面的初始数据
   */
  data: {

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(e) {
    var userInfo = wx.getStorageSync('userInfo')
    var allPage = getCurrentPages()
    console.log(e,allPage)    
    var idx = e.idx
    var name = e.name
    var allAct = allPage[allPage.length-2].data.allHis[name]
    // console.log(allAct,idx)
    for(var i in allAct){
      if(allAct[i].h1==idx){
        var sd = allAct[i]
      }
    }
    this.setData({
      sd:sd,
      userInfo:userInfo,
    })
  },
})