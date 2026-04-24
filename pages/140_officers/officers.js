const db = wx.cloud.database()
const app = getApp()
const _ = db.command
Page({
  data: {

  },
  onLoad: function (options) {
    db.collection('xBasicInfo').get().then(res=>{
      var officer = res.data[2].officer
      var current = res.data[0].curOff
      var offTitle = []
      for(var i in officer){
        offTitle.push(i)
      }
      offTitle.reverse()
      this.setData({
        officer:officer,
        current:current,
        offTitle:offTitle,
      })
    })
  },
})