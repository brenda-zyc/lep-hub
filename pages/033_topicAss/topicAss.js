const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({

  // 代表阶段的值和背景图片一张
  data: {
    phrase:0,
    raiseQST:0,
    questQST:0,
    pokerBack: "cloud://seradisccloud-100-4oka3.7365-seradisccloud-100-4oka3-1300058667/guessNum/弃牌堆.jpg",
  },
  onLoad: function (options) {

  },
  refresh:function(e){
    var phrase = this.data.phrase
    if(phrase==0){
      var catelogue = e.currentTarget.dataset.cate
      this.setData({
        phrase:phrase+=1,
      })
    }else{
      var catelogue = this.data.catelogue
    }
    // console.log(catelogue,phrase)
    if(catelogue == '*'){
      db.collection('topicNew').aggregate().match({
        status: true,
      }).sample({size:12}).end().then(res=>{
        var list = res.list
        for(var i in list){
          list[i].used = 0
        }
        this.setData({
          list:list,
          catelogue:catelogue,
        })
      })  
    }else if(catelogue=='夜话会员'){
      db.collection('topicNew').aggregate().match({
        from: _.neq('露易丝丝').and(_.neq('亚瑟.阿伦')).and(_.neq('BOQ')).and(_.neq('头马即兴')),
        status: true,
      }).sample({size:12}).end().then(res=>{
        var list = res.list
        for(var i in list){
          list[i].used = 0
        }
        this.setData({
          list:list,
          catelogue:catelogue,
        })
      })  
    }else(
      db.collection('topicNew').aggregate().match({
        from:catelogue,
        status:true,
      }).sample({size:12}).end().then(res=>{
        var list = res.list
        for(var i in list){
          list[i].used = 0
        }
        this.setData({
          list:list,
          catelogue:catelogue,
        })
      })  
    )
  },
  // 进行到下一步
  changePoker: function(e){
    var that = this
    wx.showLoading({
      title: '换牌中',
    })
    this.refresh()
    wx.hideLoading()
    wx.showToast({
      title: '换牌成功！',
      duration: 1000,
    })
  },
  myQuestion:function(e){
    var raiseQST = this.data.raiseQST
    raiseQST+=1
    this.setData({
      raiseQST:raiseQST,
    })
  },
  myQST:function(e){
    // console.log(e)
    var myInput = e.detail.value
    this.setData({
      myInput:myInput,
    })
  },
  qstSubmit:function(e){
    var that = this
    var myInput = this.data.myInput
    if(!myInput){
      wx.showToast({
        title: '输入不能为空',
        icon: 'none',
      })
    }else{
      var userInfo = wx.getStorageSync('userInfo')
      wx.showModal({
        content: '你要出的题目是：“'+myInput+'”',
        showCancel: true,
        title: '提示',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '上传中...',
              icom: 'loading',
            })
            db.collection('topicNew').add({
              data:{
                from: userInfo._alias,
                name: myInput,
                status: false,
              },
            }).then(res=>{
              wx.hideLoading()
              wx.showToast({
                title: '上传成功！',
                success(res){
                  that.setData({
                    myInput:'',
                    name:'',
                  })
                }
              })
            })
          }
        }
      })
    }
  },
  request:function(e){
    var idx = e.currentTarget.dataset.idx
    var list = this.data.list
    list[idx].used += 1
    // console.log(myBoard,list,idx)
    this.setData({
      list:list,
      myBoard:list[idx],
      phrase:2
    })
  },
  recover:function(e){
    this.setData({
      phrase:1,
    })
  },
  backToWel:function(e){
    this.setData({
      phrase:0,
    })
  },
  questStatus:function(e){
    var questQST = this.data.questQST
    wx.showToast({
      title: '读取中...',
      icon: 'loading',
    })
    db.collection('topicNew').where({
      status:false
    }).get().then(res=>{
      var questList = res.data
      this.setData({
        questList:questList,
        questQST:1,
      })
      wx.hideToast()
    })

  },
  passItem:function(e){
    var idx = e.currentTarget.dataset.idx
    var questList = this.data.questList
    var that = this
    wx.showModal({
      content: '确认要通过这个问题？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '确认中...',
          })
          var thisItem = questList[idx]
          // console.log(thisItem)
          wx.cloud.callFunction({
            name: 'updateTopic',
            data:{
              id: thisItem._id,
              status: true,
            },
            success(res){
              wx.hideLoading({
                success: (res) => {},
              })
              wx.showToast({
                title: '确认成功',
              })
              that.questStatus()
            },
            fail(res){
              wx.hideLoading({
                success: (res) => {},
              })
              wx.showToast({
                title: '确认失败',
              })
            }
          })
      
        }
      }
    })
  },
  deleItem:function(e){
    var idx = e.currentTarget.dataset.idx
    var questList = this.data.questList
    var that = this
    wx.showModal({
      content: '确认要删除这个问题？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '删除中...',
          })
          var thisItem = questList[idx]
          // console.log(thisItem)
          wx.cloud.callFunction({
            name: 'deleteTopic',
            data:{
              id: thisItem._id,
            },
            success(res){
              wx.hideLoading({
                success: (res) => {},
              })
              wx.showToast({
                title: '删除成功',
              })
              that.questStatus()
            },
            fail(res){
              wx.hideLoading({
                success: (res) => {},
              })
              wx.showToast({
                title: '删除失败',
              })
            }
          })
        }
      }
    })
  },
  test: function(e){
    var a= Math.floor(Math.random()*13+1)
    console.log(a)
  },
})