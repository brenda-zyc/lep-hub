const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
var util2 = require('../../utils/util2.js')
var util3 = require('../../utils/util3.js')
const _ = db.command

Component({
  options:{
    multipleSlots:true,
  },
  data: {
    ifPressed: 0,
    chsStatus:false,
    av:"/img/user.png",
    // ifNoFi:true,
  },
  lifetimes:{
    attached:function(e){
      var userInfo = wx.getStorageSync('userInfo')
      wx.showLoading({
        title: '加载中...',
      })
      wx.cloud.callFunction({
        name: "login",
        data: {},
        success: res => {
          // console.log(res)
          app.globalData.openid = res.result.openid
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
      this.setData({
        userInfo:userInfo
      })
    },
    detached:function(e){

    }
  },
  methods: {
    // 在个人端登陆，获取userInfo
    showme: function (event) {
      var that = this
      wx.getUserProfile({
        desc: '小程序需要使用您的信息',
        land: 'zh_CN',
        success(res){
          console.log(res)
          var userInfoN = res.userInfo
          that.setData({
            ifPressed: 1,
            userInfoN:userInfoN,
            chsStatus:true,
          })
        }
      })
    },
    // choose my avatarURL
    cma:function(e){
      this.setData({
        av:e.detail.avatarUrl
      })
    },
    // choose my name
    cmn:function(e){
      this.setData({
        nm: e.detail.value
      })
    },
    submitUIJan23:function(e){
      // console.log(e)
      var that = this
      var userInfoN = this.data.userInfoN
      var av = this.data.av
      var nm = e.detail.value.nickName
      var temp = this.data.nm
      var openid = app.globalData.openid
      var ifCouldSubmit = true
      if(temp){
        nm = temp
      }
      if(nm==''||!nm||nm==undefined){
        wx.showToast({
          title: '昵称不能为空',
          icon: 'error'
        })
        ifCouldSubmit = false
      }else if(av == '/img/user.png'){
        wx.showToast({
          title: '头像不能为空',
          icon: 'error'
        })
        ifCouldSubmit = false
      }
      if(ifCouldSubmit){
        userInfoN.nickName = nm
        userInfoN.avatarUrl = av
        wx.showModal({
          content: '确认提交？',
          showCancel: true,
          title: '提示',
          success(res){
            if(res.confirm){
              wx.showLoading({
                title: '连接中...',
              })
              db.collection('members').where({_openid:app.globalData.openid}).get().then(res =>{
                // console.log(app.globalData.openid,res.data)
                if (res.data.length!=0) {
                  console.log('我是老用户')
                  that.oldUser(res.data[0],userInfoN)
                } else {
                  console.log('我是新用户')
                  that.newUser(userInfoN)
                }
              })
            }
            that.setData({
              ifPressed: 0, // 防止没反应多次点击，防一点是一点
              chsStatus:false,
              nm:'',
              av:'/img/user.png',
            })
          }
        })
      }
    },
    // 老用户的操作，更换昵称头像
    oldUser:function(userInfo,userInfoN){
      wx.showLoading({
        title: '登陆中...',
      })
      var that = this
      wx.getImageInfo({
        src: userInfoN.avatarUrl,
        success(res){
          console.log(userInfoN)
          var a = Math.floor(Math.random()*10000)
          var cloudPath = 'avatarUrl/'+ util3.formatTime(new Date()) + '-' + userInfoN.nickName + '-'  + a
          var filePath = res.path
          wx.cloud.uploadFile({
            cloudPath,
            filePath,
            success(res){
              // console.log(res.fileID)
              userInfo.nickName = userInfoN.nickName
              userInfo.avatarUrl = res.fileID
              wx.cloud.callFunction({
                name:'updateUserInfo',
                data:{
                  id:userInfo._id,
                  avatarUrl:res.fileID,
                  nickName:userInfo.nickName
                },
                success(res){
                  wx.setStorageSync('userInfo', userInfo)
                  wx.hideLoading()
                  wx.showToast({
                    title: '登录成功，欢迎回来',
                    icon: 'none',
                    duration: 500,
                    success(res){
                      var data = {
                        userInfo: userInfo,
                        ifPressed: 1,
                        chsStatus:false,
                      }
                      that.triggerEvent('myevent',data)
                    }
                  })
                }
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '登录失败，请重试',
                icon: 'none',
                duration: 500,
              })
            }
          })
        }
      })
    },
    // 新用户的操作，加入必要的属性
    newUser:function(userInfoN){
      var that = this
      wx.showLoading({
        title: '登陆中...',
      })
      var userInfo = userInfoN
      userInfo['rank'] = '闲云野鹤'
      userInfo['score'] = 0
      userInfo['lord'] = '白身'
      userInfo['visit'] = 0
      userInfo['_alias'] = userInfo.nickName
      userInfo['kow'] = []
      userInfo['tmInfo'] = {name:['',''],club:'',title:'',tags:['','']}
      wx.getImageInfo({
        src: userInfoN.avatarUrl,
        success(res){
          // console.log(res)
          var a = Math.floor(Math.random()*10000)
          var cloudPath = 'avatarUrl/'+ util3.formatTime(new Date()) + '-' + userInfoN.nickName + '-'  + a
          var filePath = res.path
          wx.cloud.uploadFile({
            cloudPath,
            filePath,
            success(res){
              // console.log(res.fileID)
              userInfo.avatarUrl = res.fileID
              db.collection('members').add({
                data: userInfo,
                success(res) {
                  // console.log(res)
                  userInfo._openid = app.globalData.openid
                  userInfo._id = res._id
                  wx.StorageSync('userInfo', userInfo)
                  wx.hideLoading()
                  wx.showToast({
                    title: '登录成功',
                    duration: 500,
                    success(res){
                      that.setData({
                        userInfo: userInfo,
                        chsStatus:false,
                      },()=>{
                        that.onLoad()
                      })
                    }
                  })
                },
                fail(res){
                  console.log(res)
                  wx.hideLoading()
                  wx.showToast({
                    title: '登陆失败，请重试',
                    icon: 'none',
                    duration: 500,
                  })
                }
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '登录失败，请重试',
                icon: 'none',
                duration: 500,
              })
            }
          })
        }
      })
    },
  }
})