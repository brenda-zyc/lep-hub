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
      var friends = basicInfo.friends
      this.getLEPGuests(friends)
      wx.hideLoading()
      this.setData({
        userInfo:userInfo,
        basicInfo:basicInfo,
        friends:friends,
        openid:userInfo._openid
      })
    })
  },
  // 获取会员信息
  getLEPGuests:function(friends){
    // console.log(friends)
    var allGuests = []
    var that = this
    wx.cloud.callFunction({
      name:'getLEPMembers',
      success(res){
        var mList = res.result.data
        // console.log(mList)
        // mList.sort(that.compareInt2('lep'))
        for(var i in mList){
          console.log(mList[i].nickName,mList[i].lep)
        }
        for(var i in mList){
          if(mList[i].lep>50){
            for(var j in friends){
              // console.log(friends[j].alias)
              // console.log(mList[i]._openid==friends[j].openid)
              if(mList[i]._openid==friends[j].openid){
                mList[i].isFri = true
                break
              }
            }
            // console.log(mList[i].lep)
            allGuests[mList[i].lep-1] = mList[i]
          }
        }
        that.setData({
          allGuests:allGuests,
        })
      }
    })
  },
  // 加减五个数
  changeFive:function(e){
    console.log(e.currentTarget.dataset.drt)
    var drt = e.currentTarget.dataset.drt
    var that = this
    wx.showModal({
      title: '提示',
      content: '确定要'+drt+'五个位子吗？',
      complete: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '移动中...',
          })
          var allGuests = that.data.allGuests
          console.log(allGuests.length)
          for(var i in allGuests){
            console.log(i)
            if(allGuests[i].lep>50){
              if(drt == '上移'){
                allGuests[i].lep-=5
              }else{
                allGuests[i].lep+=5
              }
              wx.cloud.callFunction({
                name:'updateUserInfo',
                data:{
                  id:allGuests[i]._id,
                  lep:allGuests[i].lep
                },
                success(res){
                  wx.showToast({
                    title: allGuests[i].lep+'号位确定',
                  })
                },
                fail(res){
                  wx.showToast({
                    title: '移动失败',
                  })
                }
              })
            }
            if(i==allGuests.length-1){
              console.log(i==allGuests.length-1)
              wx.hideLoading()
              var friends = that.data.friends
              that.getLEPGuests(friends)
            }
          }
        }
      }
    })
  },
  // 就坐
  sitDown:function(e){
    var userInfo = this.data.userInfo
    var series = parseInt(e.currentTarget.dataset.series)+100
    var that = this
    if(userInfo.lep<=30){
      wx.showModal({
        title: '这里是访客落座区',
        content: '确定要放弃会员资格？',
        complete: (res) => {
          if (res.confirm) {
            that.setData({
              shouldChange:true
            })
          }
        }
      })
    }else if(userInfo.lep>100){
      wx.showModal({
        title: '提示',
        content: '你之前已落座，要重填信息吗？',
        complete: (res) => {
          if (res.confirm) {
            that.setData({
              shouldChange:true
            })
          }
        }
      })
    }else{
      that.setData({
        shouldChange:true
      })
    }
    this.setData({
      series:series,
    })
  },

  // 开启切换按钮
  changeToFriends:function(e){
    var idx = parseInt(e.currentTarget.dataset.idx)
    var allGuests = this.data.allGuests
    var userInfo = this.data.userInfo
    var basicInfo = this.data.basicInfo
    var that = this
    if(userInfo._openid!=basicInfo.officer&&userInfo._openid!='oEsN75XzWjhqdxK1ynlXtToFv4s8'){
      wx.showToast({
        title: '这个座位有人啦',
      })
    }else if(allGuests[idx+100].isFri){
      wx.showToast({
        title: '已经在友人清单中',
      })
    }else{
      wx.showLoading({
        title: '切换中...',
      })
      var friends = this.data.friends
      var info = allGuests[idx+100]
      var mrX = {'alias':info.tmInfo.name[0],'avatarUrl':info.avatarUrl,'openid':info._openid,'club':info.tmInfo.club,'title':info.tmInfo.title}
      friends.push(mrX)
      // console.log(friends)
      var basicInfo = this.data.basicInfo
      wx.cloud.callFunction({
        name:'updateXBI',
        data:{
          id:basicInfo._id,
          friends:friends,
        },
        success(res){
          wx.hideLoading()
          wx.showToast({
            title: '切换成功',
          })
          allGuests[idx+100].isFri = true
          that.setData({
            allGuests:allGuests,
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
    // 更改信息
  changeInfo:function(e){
    var that = this
    wx.showModal({
      content: '确定更改/Sure to edit？',
      showCancel: true,
      title: '提示/Attention',
      success(res){
        if(res.confirm){
          var ite = e.currentTarget.dataset.ite
          var userInfo = that.data.userInfo
          if(ite=='name'||ite=='tags'){
            userInfo.tmInfo[ite]=['','']
          }else{
            userInfo.tmInfo[ite]=''
          }
          that.setData({
            userInfo:userInfo,
            ics:0,
          })
        }
      },
    })
  },
  infoInput: function(e){
    var ipt = e.currentTarget.dataset.ipt
    var content = e.detail.value
    var userInfo = this.data.userInfo
    var dataInput = userInfo.tmInfo
    // console.log(content,ipt,dataInput)
    // console.log(dataInput,ipt,ipti)
    if(ipt=='name'||ipt=='tags'){
      var ipti = parseInt(e.currentTarget.dataset.ipti)
      dataInput[ipt][ipti] = content
      dataInput[ipt][ipti+1] = 'TMers'
    }else{
      dataInput[ipt] = content
    }
    this.setData({
      dataInput:dataInput
    })
  },
  // 提交input的内容，但是并不是上传
  infoSubmit:function(e){
    var ipt = e.currentTarget.dataset.ipt
    var userInfo = this.data.userInfo
    var dataInput = this.data.dataInput
    if(ipt=='name'||ipt=='tags'){
      if(dataInput[ipt][0].length==0||dataInput[ipt][1].length==0){
        wx.showToast({
          title: '有项目尚未输入',
        })
      }else{
        userInfo.tmInfo[ipt]=dataInput[ipt]
        this.setData({
          userInfo:userInfo,
          ics: this.ifCouldSubmit(userInfo.tmInfo)
        })
      }
    }else{
      if(dataInput[ipt].length==0){
        wx.showToast({
          title: '有项目尚未输入',
        })
      }else{
        userInfo.tmInfo[ipt]=dataInput[ipt]
        this.setData({
          userInfo:userInfo,
          ics: this.ifCouldSubmit(userInfo.tmInfo)
        })
      }
    }
  },
  // 查看是否都填了
  ifCouldSubmit:function(e){
    var ics = 1
    for(var i in e){
      if(i=='name'){
        if(e[i][0].length==0){
          ics = 0
          break
        }
      }else{
        if(e[i].length==0){
          ics = 0
          break
        }
      }
    }
    return ics
  },
  // 提交报名
  allSubmit:function(e){
    var ics = this.data.ics
    var series = parseInt(this.data.series)
    var that = this
    if(!ics){
      wx.showToast({
        title: '尚有未填写项',
      })
    }else{
      var userInfo = that.data.userInfo
      var tmInfo = userInfo.tmInfo
      userInfo.lep = series+1
      wx.showModal({
        content: '确定提交',
        showCancel: true,
        title: '提示/Attention',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '上传中/Uploading...',
            })
            wx.cloud.callFunction({
              name:'updateUserInfo',
              data:{
                id:userInfo._id,
                tmInfo:tmInfo,
                lep:series+1
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '占座成功',
                })
                that.setData({
                  userInfo:userInfo,
                  shouldChange:false,
                  ics:0,
                })
                wx.setStorageSync('userInfo', userInfo)
                that.onLoad()
              },  
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '占座失败',
                  icon:'none',
                })
              }
            })
          }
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
  // 数字对比1
  compareInt1:function(property,n){
    if(property=='zEdit'){
      return function(a,b){
        var value1 = a[property][n][0];
        var value2 = b[property][n][0];
        return value2 - value1;
      }
    }else{
      return function(a,b){
        var value1 = a[property][n];
        var value2 = b[property][n];
        return value2 - value1;
      }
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
  onShareAppMessage: function () {
  }
})