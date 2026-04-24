const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({

  // 代表阶段的值和背景图片一张
  data: {
    phrase:0,
    pokerBack: "cloud://seradisccloud-100-4oka3.7365-seradisccloud-100-4oka3-1300058667/guessNum/弃牌堆.jpg",
  },
  // 上手只算下弃牌堆
  onLoad: function (options) {
    wx.setKeepScreenOn({
      keepScreenOn: true
    })
    db.collection('pokers').where({'used':0}).count().then(res=>{
      var newPoker = res.total
      db.collection('pokers').where({'used':2}).count().then(res=>{
        var oldPoker = res.total
        this.setData({
          newPoker: newPoker,
          oldPoker: oldPoker,
        })
      })
    })
  },
  // 进行到下一步
  nextStep: function(res){
    var phrase = parseInt(res.currentTarget.dataset.phrase)
    phrase+=1
    this.setData({
      phrase:phrase,
    })
  },

  myBoard: function(e){
    var that = this
    wx.showLoading({
      title: '抽牌中...',
    })
    db.collection('pokers').where({'used':0}).count().then(res=>{
      var a = res.total
      var b = Math.floor(Math.random()*a+1)
      // console.log(a,b)
      db.collection('pokers').where({'used':0}).skip(b-1).get().then(res=>{
        var myBoard = res.data[0].board
        var id = res.data[0]._id
        wx.cloud.callFunction({
          name: "playGame",
          data: {
            id: id,
            used: 1,
          },
          success(res){
            wx.hideLoading()
            that.setData({
              myBoard:myBoard,
              id:id,
              newPoker: a-1
            })
          },
          fail(res){
            wx.hideLoading()
            wx.showToast({
              title: '抽牌失败，请重来...',
            })
          }
        })
      })
    })
  },
  changePoker: function(e){
    var that = this
    var myBoard = this.data.myBoard
    var id = this.data.id
    if(!myBoard){
      wx.showToast({
        title: '请先抽一张牌！',
      })
    }else{
      wx.showLoading({
        title: '换牌中...',
      })
      wx.cloud.callFunction({
        name:'playGame',
        data: {
          id: id,
          used: 2
        },
        success(res){
          db.collection('pokers').where({'used':0}).count().then(res=>{
            var a = res.total
            var b = Math.floor(Math.random()*a+1)
            // console.log(a,b)
            db.collection('pokers').where({'used':0}).skip(b-1).get().then(res=>{
              var myBoard = res.data[0].board
              var id = res.data[0]._id
              wx.cloud.callFunction({
                name: "playGame",
                data: {
                  id: id,
                  used: 1,
                },
                success(res){
                  db.collection('pokers').where({'used':2}).count().then(res=>{
                    wx.hideLoading()
                    that.setData({
                      myBoard: myBoard,
                      newPoker: a-1,
                      oldPoker: res.total,
                      id:id,
                    })
                  })
                },
                fail(res){
                  wx.hideLoading()
                  wx.showToast({
                    title: '换牌失败，请重来...',
                  })
                }
              })
            })
          })
        },
        fail(res){
          wx.hideLoading()
          wx.showToast({
            title: '换牌失败，请重来...',
          })
        }
      })
    }
  },
  refresh:function(e){
    var that = this
    wx.showLoading({
      title: '刷新中...',
    })
    db.collection('pokers').where({'used':2}).count().then(res=>{
      var oldPoker = res.total
      db.collection('pokers').where({'used':0}).count().then(res=>{
        var newPoker = res.total
        wx.hideLoading()
        wx.showToast({
          title: '搞定~',
        })
        this.setData({
          oldPoker: oldPoker,
          newPoker: newPoker,
        })
      })
    })
  },
  quitGame:function(e){
    var that = this
    var myBoard = this.data.myBoard
    var id = this.data.id
    if(!myBoard){
      wx.showToast({
        title: '你还没有开始玩！',
      })
    }else{
      wx.showLoading({
        title: '弃牌中...',
      })
      wx.cloud.callFunction({
        name:'playGame',
        data: {
          id: id,
          used: 2
        },
        success(res){
          db.collection('pokers').where({'used':2}).count().then(res=>{
            wx.hideLoading()
            that.setData({
              myBoard: '',
              oldPoker: res.total,
              id:'',
            })
          })
        },
        fail(res){
          wx.hideLoading()
          wx.showToast({
            title: '弃牌失败，请重试',
          })
        }
      })
    }
  },
  reset:function(x){
    var that = this
    for(var i in x){
      wx.cloud.callFunction({
        name: 'playGame',
        data: {
          id: x[i]._id,
          used: 0,
        },
        success(res){
          if(i==x.length-1){
            wx.showToast({
              title: '重置成功',
              success(res){
                that.setData({
                  oldPoker:0,
                  newPoker:54,
                  myBoard: ''
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '重置失败...',
                })
              }
            })
          }
        },
        fail(res){
          wx.hideLoading()
          wx.showToast({
            title: '重置失败...',
          })
        }
      })           
    }
  },
  resetGame:function(e){
    var that = this
    wx.showModal({
      content: '真的要重置游戏嘛？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '重置中...',
          })
          db.collection('pokers').where({'used':_.neq(0)}).get().then(res=>{
            var allBoards = res.data
            if(allBoards.length==20){
              db.collection('pokers').where({'used':_.neq(0)}).skip(20).get().then(res=>{
                allBoards.concat(res.data)
                if(allBoards.length==40){
                  db.collection('pokers').where({'used':_.neq(0)}).skip(40).get().then(res=>{
                    allBoards.concat(res.data)
                    that.reset(allBoards)
                  })
                }else{
                  that.reset(allBoards)
                }
              })
            }else{
              that.reset(allBoards)
            }
          })
        }
      },
      fail(res){
        wx.showToast({
          title: '重置失败...',
        })
      }
    })
  },
  test: function(e){
    var a= Math.floor(Math.random()*13+1)
    console.log(a)
  },
  onShow: function () {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})