// pages/122_rules/rules.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    label:{frame:0,coins:0,respon:0,admin:0,beton:0,manager:0}
  },

  onLoad(options) {

  },
  selectGroup:function(e){
    console.log(e)
    var label = e.currentTarget.dataset.label
    console.log(label)
  },
  onShareAppMessage() {

  }
})