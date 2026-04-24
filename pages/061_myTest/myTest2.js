const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command
Page({
  data: {
    q3:['是','否'],
    toBeEdit:{'singleQ':-1,'multiQ':-1,'tfQ':-1},
    chosenQtt: 0,
    chooseAll: [false,true,true,true],
    showMore:{allTest:0,allReply:0,myReply:0,question:0},
    cq00: true,
    cq08: false,
  },

  onLoad: function (options) {
    var id = this.data.id
    if(id==undefined||id.length==0||!id){
      db.collection('informationOEM').doc(options.id).get().then(res=>{
        // console.log(res)
        this.setData({
          myPaper:res.data,
          id:options.id,
        })
      })
    }else{
      db.collection('informationOEM').doc(id).get().then(res=>{
        // console.log(res)
        this.setData({
          myPaper:res.data,
        })
      })
    }
    db.collection('informationOEM').where({index:true}).get().then(res=>{
      var cq3 = []
      for(var i in res.data[0].designIn){
        cq3.push(res.data[0].designIn[i])
      }
      this.setData({
        qstRange:res.data[0].qstRange,
        cq0:[],
        cq1:res.data[0].qstType, 
        cq2:res.data[0].qstDiff,
        cq3:cq3,
        qstType:res.data[0].qstType,
        qstDiff:res.data[0].qstDiff, 
        designIn:res.data[0].designIn,
      })
    })
  },
  // 获取当前的时间标准格式
  getTime2: function(options){
    var time = new Date();
    // console.log(time)
    return time
  },
  // 进入换题界面
  changeQst:function(e){
    var qst = e.currentTarget.dataset.qst
    var cls = e.currentTarget.dataset.cls
    var toBeEdit = {'singleQ':-1,'multiQ':-1,'tfQ':-1}
    toBeEdit[cls]=qst
    this.setData({
      toBeEdit:toBeEdit,
      cls:cls,
      qst:qst,
    })
  },
  // 组件中的信息传到myTest2中
  onMyEvent:function(e){
    // console.log(e.detail)
    this.setData({
      myPaper:e.detail.myPaper,
      toBeEdit:e.detail.toBeEdit,
    })
  },
  // 封卷
  lockPaper:function(e){
    var myPaper = this.data.myPaper
    wx.showModal({
      content: '封卷后不可再更改！',
      showCancel: true,
      title: '确定要封卷嘛？',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '封卷中...',
          })
          wx.cloud.callFunction({
            name:'updatePaper',
            data:{
              id: myPaper._id,
              locked: true,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '封卷成功！',
              })
              wx.navigateBack()
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '封卷失败！',
                icon: 'none'
              })
            }
          })
        }
      },
    })
  },
  onPullDownRefresh:function(){
    this.onLoad()
  }
})