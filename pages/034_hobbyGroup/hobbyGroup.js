const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({

  /**
   * 页面的初始数据
   */
  data: {
    ruleSwitch: true,
    playerSwitch: false,
    plusNew: false,
    minusOld: false,
    season:['Q1','Q2','Q3','Q4'],
    rankIndex:[0,0],
  },

  onLoad: function (options) {
    var userInfo = wx.getStorageSync('userInfo')
    var openid = userInfo._openid
    var that = this
    wx.showLoading({
      title: '加载中',
    })
    db.collection('hobbyGroup').doc(options.data).get().then(res=>{
      var myData = res.data
      this.setData({
        myData: myData,
      },()=>{
        wx.hideLoading()
      })
    })
    // db.collection('hobbyGroup').doc('28ee4e3investment').get().then(res=>{
    //   var myData = res.data
    //   this.setData({
    //     myData: myData,
    //   })
    // })
  },
  // 自动排序函数
  autoIndex:function(allFlag){
    allFlag.sort(this.compareInt1('finish',2))
    for(var i in allFlag){
      allFlag[i].myIndex = parseInt(i)+1
    }
    allFlag.sort(this.compareStr2('_id'))
    return allFlag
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
  rs: function(e){
    var ruleSwitch = this.data.ruleSwitch
    this.setData({
      ruleSwitch: !ruleSwitch
    })
  },
  ps: function(e){
    var playerSwitch = this.data.playerSwitch
    this.setData({
      playerSwitch: !playerSwitch
    })
  },
  plusNewOne: function(e){
    var plusNew = this.data.plusNew
    this.setData({
      plusNew: !plusNew
    })
  },
  minusOldOne: function(e){
    var minusOld = this.data.minusOld
    this.setData({
      minusOld: !minusOld
    })
  },
  showFlagIndi:function(e){
    wx.showLoading({
      title: '加载中...',
    })
    var showFlag = this.data.showFlag
    var idx = e.currentTarget.dataset.idx
    showFlag[idx]+=1
    this.setData({
      showFlag:showFlag,
    },()=>{
      wx.hideLoading()
    })
  },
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
  captain: function(e){
    var that = this
    var myData = this.data.myData
    var idx = e.currentTarget.dataset.idx
    wx.showModal({
      content: '确实要选择'+myData.player[idx].nickName+'当组长嘛？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '组长切换中...',
          })
          var captain = myData.player.splice(idx,1)
          myData.player.splice(0,0,captain[0])
          wx.cloud.callFunction({
            name:'updateHobbyGroup',
            data:{
              id:myData._id,
              player:myData.player,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '切换成功！',
                success(res){
                  that.setData({
                    myData:myData
                  })
                }
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '切换失败！',
                icon:'none',
              })
            },
          })
        }
      },

    })
  },
  inputEvent: function (options) {
    var sv = options.detail.value
    if(!sv){
      this.setData({
        playerList:[]
      })
    }else{
      db.collection('members').where(_.or([
        {job: db.RegExp({
            regexp: sv,
            options: 'i'
          })
        },
        {lord: db.RegExp({
            regexp: sv,
            options: 'i'
          })
        },
        {nickName: db.RegExp({
            regexp: sv,
            options: 'i'
          })
        },
        {rank: db.RegExp({
            regexp: sv,
            options: 'i'
          })
        },
      ])).get({
        success: res => {
          this.setData({
            playerList: res.data
          })
        }
      })
    }
  },
  addPlayer:function(e){
    // console.log(e.currentTarget.dataset)
    var myData = this.data.myData
    var userInfo = e.currentTarget.dataset.userinfo
    var needToAdd = true
    var that = this
    for(var i in myData.player){
      if(myData.player[i]._openid==userInfo._openid){
        wx.showToast({
          title: '此人已在组中！',
          icon: 'none',
        })
        needToAdd = false
        break
      }
    }
    // console.log( e.currentTarget.dataset,userInfo)
    if(needToAdd){
      wx.showModal({
        content: '要添加'+userInfo.nickName+'作为组员嘛？',
        showCancel: true,
        title: '提示',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '添加中...',
            })
            myData.player.push({_openid:userInfo._openid,avatarUrl:userInfo.avatarUrl,nickName: userInfo.nickName})
            wx.cloud.callFunction({
              name:'updateHobbyGroup',
              data: {
                id: myData._id,
                player: myData.player
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '添加成功！',
                  success(res){
                    that.setData({
                      myData: myData,
                      plusNew: false,
                    })
                  }
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '添加失败',
                  icon: 'none'
                })
              },
            })
          }
        },
      })
    }
  },
  minusConfirm:function(e){
    var idx = e.currentTarget.dataset.idx
    var myData = this.data.myData
    var that = this
    wx.showModal({
      content: '确实要删除'+myData.player[idx].nickName+'吗？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '删除中...',
          })
          myData.player.splice(idx,1)
          wx.cloud.callFunction({
            name:'updateHobbyGroup',
            data:{
              id: myData._id,
              player: myData.player
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '删除成功',
                success(res){
                  that.setData({
                    myData:myData,
                    minusOld: false
                  })
                }
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '删除失败',
                icon: 'none'
              })
            }
          })
        }
      },
    })
  },
  // 选择等级
  chooseLevel:function(e){
    var myData = this.data.myData
    var level = e.currentTarget.dataset.level
    var sector = e.currentTarget.dataset.sector
    console.log(sector,level,myData[sector][level])
    if(sector == 'syllabus'){
      var mySyllabus = myData[sector][level]
      mySyllabus.level = level
      console.log(mySyllabus)
      this.setData({
        mySyllabus:mySyllabus
      })
    }else if(sector == 'book'){
      var myBook = myData[sector][level]
      console.log(myBook)
      this.setData({
        myBook:myBook,
        myBookLevel:level
      })
    }else if(sector == 'demand'){
      var myDemand = myData[sector][level]
      console.log(myDemand)
      this.setData({
        myDemand:myDemand,
        myDemandLevel:level
      })
    }
  },

  onShow: function () {

  },
  onPullDownRefresh: function () {

  },
})