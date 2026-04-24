const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({
  data: {
  },
  // 本页小程序是通过onShow进行载入的
  onLoad: function (options) {
    var allPages = getCurrentPages()
    console.log(allPages[allPages.length-2])
    var targetPage = allPages[allPages.length-2]
    this.setData(targetPage.data)
    this.isDigit = targetPage.isDigit
    this.rateSNG = targetPage.rateSNG
    this.flagQtt = targetPage.flagQtt
  },
  // 输入新条目的四要素
  myItemInput:function(e){
    var itemInfo4 = this.data.itemInfo4
    var cont = e.detail.value
    var type = e.currentTarget.dataset.info
    itemInfo4[type]=cont
    // console.log(itemInfo4)
    this.setData({
      itemInfo4:itemInfo4
    })
  },
  // 修改flag条目功能打开
  reviseFlag:function(e){
    var thisMoment = this.data.thisMoment
    var qxStamp = this.data.qxStamp
    if(thisMoment<qxStamp.q1){
      var sidx = e.currentTarget.dataset.sidx
      var myFlag = this.data.myFlag
      var theItem = myFlag.flag[sidx]
      var itemInfo4 = {name:theItem.name,note:theItem.note,unit:theItem.unit,tar:theItem.tar}
      var tbe3 = this.data.tbe3
      tbe3[0][sidx] = !tbe3[0][sidx]
      this.setData({
        tbe3: tbe3,
        itemInfo4: itemInfo4,
      })
    }else{
      wx.showToast({
        title: '修改期已过啦！',
        icon:'error'
      })
    }
  },
  // 修改flag条目
  submitNewCont:function(e){
    var that = this
    var itemInfo4 = this.data.itemInfo4
    var blank = false
    var sidx = e.currentTarget.dataset.sidx
    for(var i in itemInfo4){
      if(itemInfo4[i]==''){
        wx.showToast({
          title: '仍有未填项目',
          icon:'error'
        })
        blank = true
        break
      }
    }
    var specialFont = this.data.specialFont
    for(var i in itemInfo4.unit){
      if(specialFont.indexOf(itemInfo4.unit[i])!=-1){
        wx.showToast({
          title: '单位请重新填写',
        })
        blank=true
        break
      }
    }
    if(!blank){
      if(itemInfo4.name.length>5||itemInfo4.name.length<2){
        wx.showToast({
          title: '名称须填2-5字',
          icon:'error'
        })
        blank = true
      }else if(!this.isDigit(itemInfo4.tar)){
        wx.showToast({
          title: '次数须为数字',
          icon:'error'
        })
        blank = true
      }else if(itemInfo4.tar<4||itemInfo4.tar>90){
        wx.showToast({
          title: '次数须为4-90',
          icon:'error'
        })
        blank = true
      }else if(itemInfo4.unit.length>2){
        wx.showToast({
          title: '单位最多2字符',
          icon:'error'
        })
        blank = true
      }
    }
    if(!blank){
      wx.showModal({
        content: '确实要修改该条目吗？',
        showCancel: true,
        title: '提示',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '提交中...',
            })
            var sidx = e.currentTarget.dataset.sidx
            var myFlag = that.data.myFlag
            var myData = that.data.myData
            myFlag.flag[sidx].name = itemInfo4.name
            myFlag.flag[sidx].note = itemInfo4.note
            myFlag.flag[sidx].tar = itemInfo4.tar
            myFlag.flag[sidx].unit = itemInfo4.unit
            myFlag.finish = that.rateSNG(myFlag,myData.phrase)
            myFlag.qtt = that.flagQtt(myFlag)
            console.log(myFlag.flag)
            // console.log(myFlag.flag)
            wx.cloud.callFunction({
              name:'updateHobbyGroup',
              data:{
                id:myFlag._id,
                flag:myFlag.flag,
                finish:myFlag.finish,
                qtt:myFlag.qtt,
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '提交成功！',
                })
                var tbe3 = that.data.tbe3
                tbe3[0][sidx]=false
                that.setData({
                  myFlag:myFlag,
                  itemInfo4:{name:'',unit:'',tar:'',note:''},
                  tbe3:tbe3,
                })
              },
              fail(res){
                console.log(res)
                wx.hideLoading()
                wx.showToast({
                  title: '提交失败！',
                  icon:'error',
                })
              }
            })
          }
        }
      })
    }
  },
})