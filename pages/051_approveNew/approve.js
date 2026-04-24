const app = getApp()
const db = wx.cloud.database()

Page({
  data: {
    casArray: ['国之干吏','中流砥柱','南山豹隐','羲皇上人','闲云野鹤'],
    lordArray: ['白身','L1-公士','L2-上造','L3-簪袅','L4-不更'],
    msgExtend: 0,
    n:[1,1,1,1]
  },
  onLoad: function (options) {
    this.classify()
    db.collection('members').count().then(res=>{
      var everyone = res.total
      wx.setStorageSync('everyone', everyone)
    })
  },
  // 读取数据
  classify: async function (options) {
    var rankAll = this.data.casArray
    var allMembers = []
    var that = this
    wx.showLoading({
      title: '读取中...',
    })
    for(let i in rankAll){
      const item = await new Promise((resolve)=>{
        wx.cloud.callFunction({
          name: 'getUsersWhere',
          data: {
            rank: rankAll[i]
          },
          success(res){
            var x = {}
            x.name = rankAll[i]
            x.list = res.result.data
            allMembers.push(x)
            // console.log(res.result.data)
            resolve(res.result.data)
          }
        })
      })
    }
    this.setData({
      allMembers:allMembers
    },()=>{
      wx.hideLoading()
    })
  },
  // showMore: function (event) {
  //   var x = event.currentTarget.dataset.cnt
  //   var n = this.data.n
  //   var that = this
  //   wx.showToast({
  //     title: '加载中...',
  //     icon: 'loading',
  //     duration: 500,
  //     success: function (res) {

  //     }
  //   })
  // },

  
  
  // 身份切换
  rankChange: async function (event) {
    var value = event.detail.value
    var id = event.currentTarget.dataset.id
    var score = event.currentTarget.dataset.score
    var now = event.currentTarget.dataset.now
    var rank = this.data.casArray[value]
    var that = this
    if(now!=rank){
      const x = await new Promise((resolve)=>{
        wx.showModal({
          content: '需要将他的积分清零嘛？',
          showCancel: true,
          title: '提示',
          success(res){
            resolve(res)
            if(res.confirm){
              score = 0
            }
          }
        })  
      })
      wx.showLoading({
        title: '切换中...',
      })
      wx.cloud.callFunction({
        name: 'updateUserInfo',
        data: {
          id: id,
          rank: rank,
          score: score,
        },
        success(res) {
          wx.hideLoading()
          wx.showToast({
            title: '切换成功！',
            success: function (res) {
              setTimeout(()=>{
                that.classify()
              },500) 
            },
          })
        },
        fail(res){
          wx.hideLoading()
          wx.showToast({
            title: '切换失败！',
          })
        }
      })
    }
  },
  // 爵位切换
  lordChange: function (event) {
    var value = event.detail.value
    var id = event.currentTarget.dataset.id
    var lord = this.data.lordArray[value]
    var that = this
    wx.showModal({
      content: '确定要变更爵位吗？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '切换中...',
          })
          wx.cloud.callFunction({
            name: 'updateUserInfo',
            data: {
              id: id,
              lord: lord,
            },
            success(res) {
              wx.hideLoading()
              wx.showToast({
                title: '切换成功！',
                success: function (res) {
                  setTimeout(()=>{
                    that.classify()
                  },500)
                },
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '切换失败！',
              })
            }
          })
        }
      }
    })
  },
  // 个人页面
  indiDes:function(e){
    wx.showLoading({
      title: '跳转中...',
    })
    var info = e.currentTarget.dataset.info
    var userInfo = JSON.stringify(info)
    // console.log(info)
    wx.navigateTo({
      url: '/pages/052_individual/individual?userInfo='+userInfo,
      success(res){
        wx.hideLoading()
      }
    })
  },
  onShow: function () {
  },
  onPullDownRefresh: function () {
    this.classify()
  },
})