const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command
Page({

  /**
   * 页面的初始数据
   */
  data: {

  },

  onLoad: function (options) {
    // console.log(options)
    var that = this
    wx.showLoading({
      title: '加载中...',
    })
    var data = getCurrentPages()[0].data.allAct
    // var sd = data[options.idx]
    // var realList = that.rList(sd['参与人员'])
    // wx.cloud.callFunction({
    //   name:'updateSeraDisc',
    //   data:{
    //     id:sd._id,
    //     realList:realList,
    //   },
    //   success(res){
    //     console.log('成功！')
    //   },
    //   fail(res){
    //     console.log('失败')
    //   } 
    // })
    // console.log(realList)
    wx.cloud.getTempFileURL({
      fileList: ['cloud://seradisccloud-100-4oka3.7365-seradisccloud-100-4oka3-1300058667/header02.png'],
      success: res => {
        this.setData({
          bkurl: res.fileList[0].tempFileURL,
          sd:data[options.idx]
        },()=>{
          wx.hideLoading()
        })
      },
      fail(res){
        wx.hideLoading()
      }
    })
  },
  rList:function(list){
    var openids = []
    var realList = []
    for(var i in list){
      if(openids.indexOf(list[i]._openid)==-1){
        openids.push(list[i]._openid)
        realList.push(list[i])
      }
    }
    return realList
  },
  // 进入个人页面
  indiDes:function(e){
    var openid = e.currentTarget.dataset.openid
    wx.showLoading({
      title: '跳转中...',
    })
    db.collection('members').where({_openid:openid}).get().then(res=>{
      // console.log(res.data)
      var userInfo = JSON.stringify(res.data[0])
      wx.navigateTo({
        url: '/pages/052_individual/individual?userInfo='+userInfo,
        success(res){
          wx.hideLoading()
        }
      })
    })
  },
  showInfoPhoto:function(e){
    var path= this.data.sd.album
    if(!path||path.length==0||path==undefined){
      wx.showToast({
        title: '尚未上传照片！',
        icon:'none'
      })
    }else{
      wx.navigateToMiniProgram({
        appId:'wxdcd3d073e47d1742',
        path:path,
        extraData:{
          foo:'bar'
        },
        envVersion:'release',
        success(res){
        }
      })
    }
  },
  showInfoConcl:function(e){
    var path= this.data.sd.officialAccount
    if(!path||path.length==0||path==undefined){
      wx.showToast({
        title: '尚未上传总结！',
        icon:'none'
      })
    }else{
      wx.navigateTo({
        url: '/pages/063_offAcc/offAcc',
      })
    }
  },
})