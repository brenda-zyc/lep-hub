const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command
Page({

  data: {
    showApl: { '嘉宾分享': 0, '即兴演讲': 0, '备稿演讲': 0},
    ysm:'cloud://seradisccloud-100-4oka3.7365-seradisccloud-100-4oka3-1300058667/LEP/封面1-简.jpg'
  },
  onLoad: function (res) {
    this.getCurrentList()
  },
  // 获取最新列表
  getCurrentList:function(){
    db.collection('xBasicInfo').get().then(res => {
    //   console.log(res)
      var list = res.data[4].list
      this.setData({
        list:list,
      })
    })
  },
})