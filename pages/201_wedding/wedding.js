const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command
Page({

  /**
   * 页面的初始数据
   */
  data: {
    thisTest:[],
    myAnswer:[],
    photono:2,
    man: '几'
  },
  onLoad(options) {
    this.getOpenid()
    db.collection('test').get().then(res=>{
      var allTest = res.data[0].photeList
      var confirmQ = []
      for(var i in allTest){
        confirmQ.push(0)
      }
      var crtPage = res.data[0].crtPage
      var id = res.data[0]._id
      var adminOpenid = res.data[0].adminOpenid
      this.setData({
        allTest:allTest,
        crtPage:crtPage,
        id:id,
        adminOpenid:adminOpenid,
        confirmQ:confirmQ,
        crtOrNot:[0],
      })
    })
  },
  // 获取openid，基本上没啥用了
  getOpenid: function (options) {
    var that = this
    wx.showLoading({
      title: '加载中...',
    })
    wx.cloud.callFunction({
      name: "login",
      data: {},
      success: res => {
        // console.log(res)
        app.globalData.openid = res.result.openid
        that.setData({
          openid:res.result.openid,
        })
        wx.hideLoading()
        wx.showToast({
          title: '加载成功！',
        })
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '加载失败！',
          icon: 'none',
        })
      }
    })
  },  
  // 答题
  choosePhoto:function(e){
    var crtPage = this.data.crtPage
    var confirmQ = this.data.confirmQ
    if(!confirmQ[crtPage]){
      wx.showLoading({
        title: '选择中...',
      })
      var photono = e.currentTarget.dataset.photono
      this.setData({
        photono:photono,
      })
      wx.hideLoading()
    }else{
      wx.showToast({
        title: '请勿重复选择',
        icon: 'error'
      })
    }


  },
  // 刷新题目
  refreshQ:function(e){
    var crtPage = this.data.crtPage
    var that = this
    var allTest = this.data.allTest
    // console.log(allTest.length,crtPage==allTest.length)
    db.collection('test').get().then(res=>{
      var cp = res.data[0].crtPage
      if(cp==crtPage){
        wx.showToast({
          title: '请等待指令',
          icon: 'none',
        })
      }else{
        if(crtPage==allTest.length-1){
          var crtOrNot = this.data.crtOrNot
          var x = 0
          for(var i in crtOrNot){
            x+=crtOrNot[i]
          }
          that.setData({
            x:x,
          })
        }
        that.setData({
          crtPage:cp,
          man: '几'
        })
      }
    })
  },
  // 提交答案
  answerSubmit:function(e){
    var myAnswer = this.data.myAnswer
    var allTest = this.data.allTest
    var confirmQ = this.data.confirmQ
    var crtPage = this.data.crtPage
    var photono = this.data.photono
    var crtOrNot = this.data.crtOrNot
    var that = this
    if(photono==2){
      wx.showToast({
        title: '请先选择照片',
      })
    }else{
      if(allTest[crtPage][2]==photono){
        var xx = 1
        crtOrNot.push(xx)
      }else{
        var xx = 0
        crtOrNot.push(xx)
      }
      console.log(crtOrNot)
      if(!confirmQ[crtPage]){
        wx.showLoading({
          title: '提交中...',
        })
        db.collection('test').add({
          data:{
            qstnNo: crtPage,
            hisAns: xx,
          },
          success(res){
            confirmQ[crtPage]=1
            that.setData({
              confirmQ:confirmQ,
              crtOrNot:crtOrNot,
              photono:2,
            })
            wx.hideLoading()
            wx.showToast({
              title: '提交成功',
            })
          },
          fail(res){
            wx.hideLoading()
            wx.showToast({
              title: '提交失败',
              icon: 'none'
            })
          }
        })
      }else{
        wx.showToast({
          title: '请勿反复提交',
          icon: 'error'
        })
      }
    }
  },
  // 推进到下一题
  nextTest:function(e){
    var crtPage = this.data.crtPage
    var id = this.data.id
    var that = this
    wx.showModal({
      title: '提示',
      content: '确实要进入下一题吗？',
      complete: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '推进中...',
          })
          wx.cloud.callFunction({
            name:'updateWedd',
            data:{
              id:id,
              crtPage:crtPage+1,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '推进成功！',
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '推进失败！',
                icon: 'error'
              })
            }
          })
        }
      }
    })
  },
  // 归零
  allToZero:function(e){
    var id = this.data.id
    var that = this
    wx.showModal({
      title: '提示',
      content: '确实要归零吗？',
      complete: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '归零中...',
          })
          wx.cloud.callFunction({
            name:'updateWedd',
            data:{
              id:id,
              crtPage:0,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '归零成功！',
              })
              that.setData({
                crtPage:0,
                crtOrNot:[0],
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '归零失败！',
                icon: 'error'
              })
            }
          })
        }
      }
    })
  },
  // 计算本页
  calculate:function(e){
    var crtPage = this.data.crtPage
    db.collection('test').where({
      qstnNo:crtPage,
      hisAns:1
    }).count().then(res=>{
      this.setData({
        man:res.total
      })
    })
  },

  // 获取当前时间
  getTime: function(options){
    var time = util.formatTime(new Date());
    // var time = new Date();
    // console.log(time)
    return time
  },
  // 获取当前的时间标准格式
  getTime2: function(options){
    var time = new Date();
    // console.log(time)
    return time
  },
  // 获取当前时间的时间戳
  getTime3:function(e){
    var time = Date.now()
    return time
  },
  //切换开关

  onShareAppMessage() {

  }
})