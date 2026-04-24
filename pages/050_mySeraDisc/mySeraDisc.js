const app = getApp()
const db = wx.cloud.database()
let chageStyle = '--bg-color:red;--border-radius:50%;--wid:30rpx;--hgt:300px;'

//onshow问题需要关注

Page({
  data: {
    cnt: [0, 0, 0, 0, 0],
    idt: '',
    ifPressed: 0,
    chsStatus:false,
    av:'/img/user.png'
  },
  onLoad: function (options) {
    var that = this
    this.getOpenid()
    db.collection('introduction').doc('023ce95560044b5c04c3faa30a1ebe16').get().then(res=>{
      // console.log(res.data)
      var bamboo= res.data.bigEvent
      // var bamboo = ['/img/bamboo01.jpg','/img/bamboo02.jpg','/img/bamboo03.jpg']
      var introPhoto = res.data.introPhoto
      var history = res.data.hisotry.reverse()
      wx.cloud.getTempFileURL({
        fileList: bamboo,
        success(res){
          var bigEvent = ['','','']
          for(var i in res.fileList){
            bigEvent[i]=res.fileList[i].tempFileURL
          }
          // console.log(bigEvent)
          that.setData({
            bigEvent:bigEvent,
            introPhoto:introPhoto,
            history:history,
          })
        }
      })
    })
  },
  // 获取openid，基本上没啥用了
  getOpenid: function (options) {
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
  },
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
  // choose my information
  cma:function(e){
    this.setData({
      av:e.detail.avatarUrl
    })
    // console.log(e)
  },
  // 文字输入我自定义的昵称
  cmn:function(e){
    console.log(e)
    this.setData({
      nm: e.detail.value
    })
  },

  formSubmit:function(e){
    console.log(e)
  },
  submitUIJan23:function(e){
    console.log(e)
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
    // console.log(userInfo.avatarUrl)
    // userInfo.avatarUrl = userInfo.avatarUrl.replace('https://thirdwx.qlogo.cn', 'https://wx.qlogo.cn')
    // console.log(userInfo.avatarUrl)
    wx.getImageInfo({
      src: userInfoN.avatarUrl,
      success(res){
        // console.log(res)
        var a = Math.floor(Math.random()*10000)
        var cloudPath = 'avatarUrl/'+ a + '-' + userInfoN.nickName + '-'  + userInfoN._openid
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
                    that.setData({
                      userInfo: userInfo,
                      ifPressed: 1,
                      chsStatus:false,
                    },()=>{
                      that.onLoad()
                    })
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
        var cloudPath = 'avatarUrl/'+ a + '-' + userInfoN.nickName + '-'  + userInfoN._openid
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
                wx.setStorageSync('userInfo', userInfo)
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
  // 查看个人主页
  itsme:function(event){
    var userInfo = this.data.userInfo
    var tranJSON = JSON.stringify(userInfo)
    wx.navigateTo({
      url: '/pages/052_individual/individual?userInfo='+tranJSON,
    })
  },
  plusone: function (event) {
    // console.log(event)
    var idx = event.currentTarget.dataset.idx
    var cnt = this.data.cnt
    cnt[idx] += 1
    this.setData({
      cnt: cnt
    })
  },
  inputEvent: function (event) {
    var msg = event.detail.value
    this.setData({
      msg: msg
    })
  },
  msgSubmit: function (event) {
    var msg = this.data.msg
    var userInfo = this.data.userInfo
    if (msg == '' || msg == null || msg == ' ') {
      wx.showToast({
        title: '阁下莫非有难言之隐？',
        icon: 'none',
      })
    } else {
      var userInfo = this.data.userInfo
      db.collection('message').add({
        data: {
          nickName: userInfo.nickName,
          avatarUrl: userInfo.avatarUrl,
          msg: msg,
          status: '未读',
          submitTime: db.serverDate()
        }
      }).then(res => {
        this.setData({
          name: '',
          msg: ''
        })
        wx.showToast({
          title: '提交成功',
          duration: 1000,
        })
      })
    }

  },
  myAbility: function (event) {
    wx.showToast({
      title: '本功能尚未开发',
      icon: 'none',
      duration: 1000,
    })
  },
  quitLogin: function (options) {
    var that = this
    wx.showModal({
      title: '提示',
      content: '确认要退出登录嘛？',
      showCancel: true,
      success(res) {
        if (res.confirm) {
          wx.clearStorageSync()
          that.setData({
            userInfo: ''
          })
        }
      }
    })
  },
  //这里的onshow中的doc需要好好看一看，很有问题
  onShow: function (options) {
    var that = this
    var userInfo = wx.getStorageSync('userInfo') 
    var everyone = wx.getStorageSync('everyone')
    // console.log(userInfo)
    if (userInfo.length!=0) {  
      // console.log('if了没')
      db.collection('members').doc(userInfo._id).get().then(res => {
        // console.log(res)
        userInfo = res.data
        wx.setStorageSync('userInfo', userInfo)
        this.setData({
          userInfo:userInfo,
        })
        if (userInfo.rank == "国之干吏") {
          db.collection('members').count().then(res => {
            var newOne = false
            var qtt = 0
            var everyone = wx.getStorageSync('everyone')
            if (res.total > everyone) {
              newOne = true
              qtt = res.total - everyone
            }
            this.setData({
              newOne: newOne,
              qtt: qtt,
            })
          })
        }
      })
    }
  },
  onPullDownRefresh: function () {
    this.onShow()
  },
  onShareAppMessage: function () {

  },
  akotest:function(e){
    db.collection('members').count().then(res=>{
      console.log(res)
    })
  },
  changetonothird:function(e){
    wx.cloud.callFunction({
      name:'getUsersWhere',
      data:{
        rank:'南山豹隐'
      },
      success(res){
        var tbed = res.result.data
        for(var i in tbed){
          var a = tbed[i].avatarUrl.replace('https://thirdwx.qlogo.cn', 'https://wx.qlogo.cn')
          console.log(a)
          wx.cloud.callFunction({
            name:'updateUserInfo',
            data:{
              id:tbed[i]._id,
              avatarUrl:a,
            }
          })
        }
      }
    })
  },
})
