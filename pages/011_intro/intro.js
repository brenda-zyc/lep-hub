Page({

  /**
   * 页面的初始数据
   */
  data: {
    id:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var nmc=options.name
    if(nmc==='1'){
      wx.pageScrollTo({
        scrollTop: 1000,
      })
    }else if(nmc==='2'){
      wx.pageScrollTo({
        scrollTop: 2220,
      })
    } else if (nmc === '3') {
      wx.pageScrollTo({
        scrollTop: 3130,
      })
    } else if (nmc === '4') {
      wx.pageScrollTo({
        scrollTop: 3900,
      })
    } else if (nmc === '5') {
      wx.pageScrollTo({
        scrollTop: 5140,
      })
    } else if (nmc === '6') {
      wx.pageScrollTo({
        scrollTop: 6400,
      })
    } else if (nmc === '7'||nmc==='8') {
      wx.pageScrollTo({
        scrollTop: 7080,
      })
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})