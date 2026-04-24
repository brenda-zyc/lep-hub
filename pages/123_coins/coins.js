// pages/123_coins/coins.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    rankIndex:[0,0,0,0],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    var that = this
    wx.showLoading({
      title: '金币刷新中...',
    })
    wx.cloud.callFunction({
      name:'getLEPMembers',
      success(res){
        var allLEPer = []
        for(var i in res.result.data){
          if(res.result.data[i].lep<50){
            allLEPer.push(res.result.data[i])
          }
        }
        for(var i in allLEPer){
          allLEPer[i].scoreNew = 0
          allLEPer[i].scoreRsn = ''
          allLEPer[i].lockRsn = false
        }
        for(var i in allLEPer){
          if(allLEPer[i].scoreNew==0){
            allLEPer[i].lockRsn = true
            if(allLEPer[i].scoreRsn==''){
              allLEPer[i].scoreRsn='无'
            }
          }
        }
        allLEPer.sort(that.compareInt1('scoreNew'))
        that.setData({
          allLEPer:allLEPer,
        })
        wx.hideLoading()
      }
    })
  },
  // 统计每次结束后的积分情况LEP专属
  showAwardLEP:function(e){
    var that = this
    wx.showModal({
      title: '提示',
      content: '确定要刷新金币归属吗？',
      complete: (res) => {

      }
    })
  },
  // 排序
  indexIt:function(e){
    wx.showLoading({
      title: '排序中...',
    })
    var rankIndex = this.data.rankIndex
    var a = e.currentTarget.dataset.a
    var allLEPer = this.data.allLEPer
    if(a=='score'||a=="scoreNew"){
      if(rankIndex[0]%2==0){
        allLEPer.sort(this.compareInt1(a,2))
      }else{
        allFlag.sort(this.compareInt2(a,2))
      }
      rankIndex[0]+=1
      rankIndex[1]=0
    }else if(a=='_alias'){
      if(rankIndex[1]%2==0){ 
        allFlag.sort(this.compareInt1(a,0))
      }else{
      allFlag.sort(this.compareInt2(a,0))
      }
      rankIndex[1]+=1
      rankIndex[0]=0
    }else if(a=='others'){

    }
    this.setData({
      allLEPer:allLEPer,
      rankIndex:rankIndex,
    },()=>{
      wx.hideLoading()
    })
  },
  // 数字对比1
  compareInt1:function(property){
    return function(a,b){
      var value1 = a[property];
      var value2 = b[property];
      return value2 - value1;
    }
  },
  // 数字对比2
  compareInt2:function(property){
    return function(a,b){
      var value1 = a[property];
      var value2 = b[property];
      return value1 - value2;
    }
  },
  // 增减分数短按+1
  reviseAward:function(event){
    var icon = event.currentTarget.dataset.icon
    var idx = event.currentTarget.dataset.idx
    var allLEPer = this.data.allLEPer
    var sd = this.data.sd
    // console.log(icon)
    if(icon=='minus'){
      allLEPer[idx].scoreNew-=1
      // console.log(idx)
    }else if(icon=='plus'){
      allLEPer[idx].scoreNew+=1
    }
    this.setData({
      allLEPer:allLEPer,
      ifAwardSubmit:false,
    })
  },
  // 增减分数长按+10
  reviseAwardLong:function(event){
    var icon = event.currentTarget.dataset.icon
    var idx = event.currentTarget.dataset.idx
    var allLEPer = this.data.allLEPer
    var sd = this.data.sd
    // console.log(icon)
    if(icon=='minus'){
      allLEPer[idx].scoreNew-=10
      // console.log(idx)
    }else if(icon=='plus'){
      allLEPer[idx].scoreNew+=10
    }
    this.setData({
      allLEPer:allLEPer,
      ifAwardSubmit:false,
    })
  },
  // 提交分数
  submitAward:function(event){
    var sd = this.data.sd
    var that = this
    wx.showModal({
      content: '确认提交？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '上传中...',
          })
          wx.cloud.callFunction({
            name:"updateSeraDisc5",
            data:{
              id:sd._id,
              award:sd.award,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '上传成功！',
                success(res){
                  that.setData({
                    ifAwardSubmit: true,
                  })
                }
              })
            },
            fail(res){
              console.log(res)
              wx.hideLoading()
              wx.showToast({
                title: '上传失败',
              })
            }
          })
        }
      },
    })
  },
  // 输入奖励分的理由
  awardEvent:function(event){
    var idx = event.currentTarget.dataset.idx
    var allLEPer = this.data.allLEPer
    allLEPer[idx].scoreRsn = event.detail.value
    this.setData({
      allLEPer: allLEPer,
    })
  },
  // 确定奖励分的理由
  awardConfirm:function(event){
    var idx = event.currentTarget.dataset.idx
    var allLEPer = this.data.allLEPer
    allLEPer[idx].lockRsn = true
    if(allLEPer[idx].scoreRsn==''){
      allLEPer[idx].scoreRsn='无'
    }
    this.setData({
      allLEPer:allLEPer,
    })
  },
  // 全部确定奖励分的理由
  awardConfirmAll:function(e){
    var allLEPer = this.data.allLEPer
    for(var i in allLEPer){
      allLEPer[i].lockRsn = true
    }
    this.setData({
      allLEPer:allLEPer
    })
  },

  // 删除奖励分的理由
  awardDelete:function(event){
    var idx = event.currentTarget.dataset.idx
    var allLEPer = this.data.allLEPer
    allLEPer[idx].lockRsn=false
    this.setData({
      allLEPer:allLEPer,
    })
  },
  // 上传分数
  coinConfirm:function(e){
    var intro = this.data.intro
    var that = this
    var allLEPer = this.data.allLEPer
    var sd = this.data.sd
    var ifCouldNext = true
    for(var i in allLEPer){
      ifCouldNext*=allLEPer[i].lockRsn
    }
    if(ifCouldNext){
      wx.showModal({
        title: '提示',
        content: '确定提交以上金币数吗？',
        complete: (res) => {
          if (res.confirm) {
            wx.showLoading({
              title: '上传中...',
            })
            var scoreMemor = []
            for(var i in allLEPer){
              console.log(i,allLEPer[i]._alias)
              if(allLEPer[i].scoreRsn!=''&&allLEPer[i].scoreRsn!='无'){
                scoreMemor.push({_alias:allLEPer[i]._alias,score:allLEPer[i].score,scoreRsn:allLEPer[i].scoreRsn,scoreNew:allLEPer[i].scoreNew})
                wx.cloud.callFunction({
                  name:'updateUserInfo',
                  data:{
                    id:allLEPer[i]._id,
                    scoreNew:allLEPer[i].scoreNew,
                    score:allLEPer[i].score+allLEPer[i].scoreNew,
                    scoreRsn:allLEPer[i].scoreRsn,
                  },
                  success(res){
                    wx.showToast({
                      title: allLEPer[i]._alias+'上传完成',
                    })
                  },
                  fail(res){
                    wx.showToast({
                      title: allLEPer[i]._alias+'上传失败！',
                    })
                  }
                })
              }
            }
            wx.cloud.callFunction({
              name:'updateXRM',
              data:{
                id:sd._id,
                scoreMemor:scoreMemor,
              }
            })
            wx.cloud.callFunction({
              name:'updateXBI',
              data:{
                id:intro._id,
                series:series
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '切换下一期成功！',
                })
                that.getCurrentList(series)
                that.setData({
                  allLEPer:[],
                  allRs:{},
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '上传失败！',
                })
              }
            })
          }
        }
      })
    }else{
      wx.showToast({
        title: '还有金币归属待定',
      })
    }
  },
  onPullDownRefresh() {

  },
  onShareAppMessage() {

  }
})