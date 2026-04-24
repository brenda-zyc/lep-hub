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
      this.getLEPers(basicInfo.members)
      wx.hideLoading()
      this.setData({
        userInfo:userInfo,
        basicInfo:basicInfo,
        members:basicInfo.members,
      })
    })
  },
  // 获取会员信息
  getLEPers:function(members){
    var allMembers = []
    var that = this
    wx.cloud.callFunction({
      name:'getLEPMembers',
      success(res){
        var mList = res.result.data
        for(var i in mList){
          for(var j in members){
            if(mList[i]._openid==members[j].openid){
              mList[i].isMem = true
              break
            }
          }
          // console.log(mList[i].lep)
          allMembers[mList[i].lep-1] = mList[i]
        }
        that.setData({
          allMembers:allMembers,
        })
      }
    })
  },
  // 就坐
  sitDown:function(e){
    var userInfo = this.data.userInfo
    var series = parseInt(e.currentTarget.dataset.series)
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
                  that.getLEPers()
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
                    that.getLEPers()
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
  itsme: function (event) {
    // console.log(event)
    var test = event.detail.userInfo
    var cnt = event.target.dataset.value
    var jobTitler = this.data.jobTitler
    var id = this.data.id
    var openid = this.data.openid
    jobTitler[cnt] = test
    jobTitler[cnt]['openid'] = openid
    this.setData({
      jobTitler: jobTitler
    })
    wx.cloud.callFunction({
      name: 'updateUser',
      data: {
        id: id,
        jt: jobTitler
      }
    })
  },
  itsme2: function (event) {
    console.log(event)
    var test = event.detail.userInfo
    var cnt = event.target.dataset.value
    var member = this.data.member
    var id = this.data.id
    var openid = this.data.openid
    member[cnt] = test
    member[cnt]['openid'] = openid
    this.setData({
      member: member
    })
    wx.cloud.callFunction({
      name: 'updateUser2',
      data: {
        id: id,
        mb: member
      }
    })
  },
  changeToMembers:function(e){
    var idx = parseInt(e.currentTarget.dataset.idx)
    var allMembers = this.data.allMembers
    if(allMembers[idx].isMem){
      wx.showToast({
        title: '已经在会员清单中',
      })
    }else{
      wx.showLoading({
        title: '切换中...',
      })
      var members = this.data.members
      var mrX = {'alias':allMembers[idx].nickName,'avatarUrl':allMembers[idx].avatarUrl,'openid':allMembers[idx]._openid,'club':'LEP','title':'TM'}
      members.push(mrX)
      var basicInfo = this.data.basicInfo
      wx.cloud.callFunction({
        name:'updateXBI',
        data:{
          id:basicInfo._id,
          members:members,
        },
        success(res){
          wx.hideLoading()
          wx.showToast({
            title: '切换成功',
          })
        },
        fail(res){
          wx.hideLoading()
          wx.showToast({
            title: '切换失败',
          })
        }
      })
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
    // console.log(idi)
    // console.log(soldier[3].nickName)
    // console.log(index_no[idi])
    // sele.sort(compare(idx))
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