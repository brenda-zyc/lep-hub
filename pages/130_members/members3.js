const db = wx.cloud.database()
const app = getApp()
const _ = db.command
Page({
  data: {
    ifPressed: 0,
    chsStatus:false,
  },
  onLoad: function (options) {
    wx.showLoading({
      title: '加载中...',
    })
    var userInfo = wx.getStorageSync('userInfo')
    db.collection('xBasicInfo').get().then(res=>{
      var basicInfo = res.data[0]
      wx.hideLoading()
      var otherTM = []
      var guest = []
      var x = basicInfo.friends
      for(var i in x){
        if(x[i].club=='Guest'||x[i].club=='guest'||x[i].club=='来宾'||x[i].club=='无'||x[i].club=='访客'||x[i].club=='暂无'||x[i].club=='NA'||x[i].club=='xxx'||x[i].club=='XXX'||x[i].club=='目前没有'||x[i].club=='LEP'||x[i].club=='Lep来宾'){
          guest.push(x[i])
        }else{
          otherTM.push(x[i])
        }
      }
      console.log(guest,otherTM)
      guest.sort(this.compareStr1('club'))
      otherTM.sort(this.compareStr1('club'))
      basicInfo.otherTM = otherTM
      basicInfo.guest = guest
      this.setData({
        userInfo:userInfo,
        basicInfo:basicInfo,
        openid:userInfo._openid
      })
    })
  },
  // 开启切换按钮
  changeToFriOrMem:function(e){
    var idx = e.currentTarget.dataset.idx
    var idy = e.currentTarget.dataset.idy
    var idz = e.currentTarget.dataset.idz
    // console.log(idx,idy,idz)
    var that = this
    wx.showModal({
      title: '提示',
      content: '确定要切换吗？',
      complete: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '切换中...',
          })
          var basicInfo = this.data.basicInfo
          // console.log(basicInfo[idx][idz])
          basicInfo[idy].push(basicInfo[idx][idz])
          basicInfo[idx].splice(idz,1)
          // console.log(basicInfo[idy])
          // console.log(basicInfo[idx])
          wx.cloud.callFunction({
            name:'updateXBI',
            data:{
              id:basicInfo._id,
              friends:basicInfo.friends,
              members:basicInfo.members,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '切换成功！',
              }),
              that.setData({
                basicInfo:basicInfo,
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '切换失败！',
                icon:"error"
              })
            }
          })
        }
      }
    })
    

  
  },
  // 确认切换
  confirmSitDown:function(e){
    var userInfo = this.data.userInfo
    var series = parseInt(e.currentTarget.dataset.series)+100
    var that = this
    wx.showModal({
      title: '提示',
      content: '决定落座'+(series+1)+'号位吗？',
      complete: (res) => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'getLEPMembers',
            success(res){
              wx.showLoading({
                title: '落座中...',
              })
              var mList = res.result.data
              var couldSit = true
              for(var i in mList){
                if(mList[i].lep==series+1){
                  wx.showToast({
                    title: '此座位已经被占，请重新挑选',
                  })
                  that.getLEPGuests()
                  couldSit = false
                  wx.hideLoading()
                  break
                }
              }
              if(couldSit){
                wx.cloud.callFunction({
                  name:'updateUserInfo',
                  data:{
                    id:userInfo._id,
                    lep:series+1,
                  },
                  success(res){
                    wx.hideLoading()
                    wx.showToast({
                      title: '落座成功',
                    })
                    that.getLEPGuests()
                  },
                  fail(res){
                    wx.hideLoading()
                    wx.showToast({
                      title: '落座失败',
                    })
                  }
                })
              }
            }  
          })
        }
      }
    })
  },
  // 字符对比1
  compareStr1:function(property){
    return function(a,b){
      return b[property].localeCompare(a[property]);
    }
  },
  // 登录后组件更新
  onMyEvent:function(e){
    // console.log(e)
    this.setData({
      userInfo:e.detail.userInfo,
    })
  },
  // 对全体会员的各个参数进行排序
  indexit:function(event){
    wx.showLoading({
      title: '排序中...',
    })
    var idi = event.currentTarget.dataset.idi
    var soldier = this.data.soldier
    var index_no = this.data.index_no
    var idy = this.data.idy
    function stc1(a, b) {
      return b[idi] - a[idi]
    }
    function stc2(a, b) {
      return a[idi] - b[idi]
    }
    function stc3(a,b){
      return b[idi].localeCompare(a[idi], 'zh-CN')
    }
    function stc4(a,b){
      return a[idi].localeCompare(b[idi], 'zh-CN')
    }
    function stc5(a, b) {
      return b[idi].length - a[idi].length
    }
    function stc6(a, b) { 
      return a[idi].length - b[idi].length
    }
    function compare(property) {
      return function (a, b) {
        var value1 = a[property]
        var value2 = b[property]
        return value2 - value1
      }
    }
    if(idi == 'score' || idi == 'scoreNew' || idi == 'visit'){
      if(index_no[idi]%2==0){
        soldier.sort(stc1)
      }else{
        soldier.sort(stc2)
      }
    }else if(idi == 'xtList' || idi == 'bkList'){
      if(index_no[idi]%2==0){
        soldier.sort(stc5)
      }else{
        soldier.sort(stc6)
      }
    }else{
      if(index_no[idi]%2==0){
        soldier.sort(stc3)
      }else{
        soldier.sort(stc4)
      }
    }

    if(idi!=idy){
      index_no = {'nickName':0,'score':0,'scoreNew':0,'awdReason':0,'xtList':0,'bkList':0,'lord':0,'visit':0},
      index_no[idi]+=1
      idy = idi
    }else{
      index_no[idi]+=1
    }
    // console.log(soldier[3].nickName)
    this.setData({
      soldier:soldier,
      index_no:index_no,
      idy:idy,
    },()=>{
      wx.hideLoading()
    })
  },
  onShareAppMessage: function () {
  }
})