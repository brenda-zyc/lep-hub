const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command
Page({

  /**
   * 页面的初始数据
   */
  data: {
    switch:{rules:true,player:true,week:false,base:false},
    plusNew: false,
    minusOld: false,
    season:['Q1','Q2','Q3','Q4'],
    rankIndex:[0,0],
    myDebateQ:{title:'',explain:''},
  },
  onLoad(options) {
    // var aa = [{nickName:'国字脸'},{nickName:'印尼山药'},{nickName:'考拉'},{nickName:'Dophila'}]
    // aa.sort(this.compareStr1('nickName'))
    // console.log(aa)
    var userInfo = wx.getStorageSync('userInfo')
    var openid = userInfo._openid
    if(!userInfo||userInfo==undefined||userInfo.length==0){
      wx.showToast({
        title: '请先登录',
        icon: 'error',
        duration:5000,
      })
    }else{
      this.dbMine(userInfo)
    }
    db.collection('hobbyGroup').doc('28ee4e3e604307ac091e3cf526922337').get().then(res=>{
      this.dbCol(res.data,openid)
      this.setData({
        openid:openid,
        userInfo:userInfo,
      })
    })
  },
  // 自动收集辩题
  dbCol:function(myData,openid){
    // console.log('op',openid)
    db.collection('hobbyGroup').where({
      cont:'外语',
      used:false,
    }).get().then(res=>{
      myData.debateList = res.data
      var followedOrNot = this.ifFollow(myData,openid)
      this.setData({
        myData:myData,
        followedOrNot:followedOrNot,
      })
    })
  },
  // 我的出题数量
  dbMine:function(userInfo){
    db.collection('hobbyGroup').where({
      cont:'外语',
      used:false,
      _openid:userInfo._openid
    }).count().then(res=>{
      // console.log(res)
      if(res.total>=3){
        wx.showToast({
          title: '您的出题已满',
        })
      }
      this.setData({
        myItem:res.total
      })
    })
  },
  // 查看是否点赞
  ifFollow:function(myData,openid){
    var followedOrNot = []
    var mdd = myData.debateList
    // console.log(openid,mdd)
    for(var i in mdd){
      if(mdd[i].follow.indexOf(openid)==-1){
        followedOrNot.push(0)
      }else{
        followedOrNot.push(1)
      }
    }
    return followedOrNot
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
  //切换开关
  openOrClose: function(e){
    // console.log(e)
    var cate = e.currentTarget.dataset.cate
    var sw = this.data.switch
    // console.log(cate,sw,sw[cate])
    sw[cate] = !sw[cate]
    this.setData({
      switch: sw
    })
  },
  myDebate: function(e){
    var myDebateQ = this.data.myDebateQ
    var con = e.currentTarget.dataset.con
    var value = e.detail.value
    myDebateQ[con]=value
    this.setData({
      myDebateQ:myDebateQ
    })
  },
  isChn:function(e){
    if(escape(e).indexOf('%u')<0){
      return false
    }else{
      return true
    }
  },
  submitMyDebate:function(e){
    var ifCouldSubmit = true
    var that = this
    var myDebateQ = this.data.myDebateQ
    var userInfo = this.data.userInfo
    var openid = this.data.openid
    for(var i in myDebateQ){
      if(this.isChn(myDebateQ[i])){
        wx.showToast({
          title: '不能有中文',
          icon: 'error'
        })
        ifCouldSubmit = false
        break
      }
    }
    if(ifCouldSubmit){
      wx.showModal({
        content: '辩题：'+myDebateQ.title,
        showCancel: true,
        title: '确定要提交辩题吗？',
        success(res){
          if(res.confirm){
            wx.showLoading()
            db.collection('hobbyGroup').add({
              data:{
                title:myDebateQ.title,
                explain:myDebateQ.explain,
                nickName:userInfo.nickName,
                cont:'外语',
                follow:[],
                used:false,
                weekNO:'',
                submitTime:that.getTime(),
                p:[],
                n:[],
              }
            }).then(res=>{
              wx.hideLoading()
              db.collection('hobbyGroup').doc('28ee4e3e604307ac091e3cf526922337').get().then(res=>{
                that.dbCol(res.data,openid)
              })
              that.setData({
                myDebateQ:{title:'',explain:''},
                name:'',
              },()=>{
                that.dbMine(userInfo)
                wx.showToast({
                  title: '提交成功！',
                })
              })
            })
          }
        }
      })
    }
  },
  // 提交为新的周打卡题目
  weekHomework:function(e){
    var that = this
    var userInfo = this.data.userInfo
    var idx = e.currentTarget.dataset.idx
    var myData = this.data.myData
    var openid = this.data.openid
    myData.week = myData.debateList[idx]
    if(myData.player[0]._openid!=openid){
      wx.showToast({
        title: '你不是组长',
        icon: 'error'
      })
    }else{
      wx.showModal({
        content: myData.weekNO+'的周打卡确定选这个吗？',
        showCancel: true,
        title: '提示',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '切换中...',
            })
            myData.debateList[idx].used = true
            // console.log(myData._id,myData.week)
            wx.cloud.callFunction({
              name:'updateHobbyGroup',
              data:{
                id: myData._id,
                week:myData.week
              },
              success(res){
                wx.showToast({
                  title: '确定论题成功',
                })
                wx.cloud.callFunction({
                  name:'updateHobbyGroup',
                  data:{
                    id: myData.debateList[idx]._id,
                    used:true,
                  },
                  success(res){
                    wx.hideLoading()
                    wx.showToast({
                      title: '更改状态成功',
                    })
                    that.dbMine(userInfo)
                    that.dbCol(myData,openid)
                    that.setData({
                      myData:myData,
                    })
                  },
                  fail(res){
                    wx.hideLoading()
                    wx.showToast({
                      title: '更改状态失败',
                      icon: 'none'
                    })
                  }
                })
              },
              fail(res){
                // console.log(res)
                wx.showToast({
                  title: '确定论题失败',
                  icon: 'none'
                })
              }
            })
          }
        }
      })
    }
  },
  // 点赞与取消点赞
  followItOrNot:function(e){
    // console.log(e.currentTarget.dataset.idxx)
    var idxx = e.currentTarget.dataset.idxx
    var myData = this.data.myData
    var openid = this.data.openid
    var that = this
    var followedOrNot = this.data.followedOrNot
    wx.showLoading({
      title: '切换中...',
    })
    var crtItem = myData.debateList[idxx]
    if(!followedOrNot[idxx]){
      crtItem.follow.push(openid)
    }else{
      var a = crtItem.follow.indexOf(openid)
      crtItem.follow.splice(a,1)
    }    
    wx.cloud.callFunction({
      name:'updateHobbyGroup',
      data:{
        id:crtItem._id,
        follow:crtItem.follow
      },
      success(res){
        wx.hideLoading()
        wx.showToast({
          title: '切换成功！',
        })
        db.collection('hobbyGroup').doc('28ee4e3e604307ac091e3cf526922337').get().then(res=>{
          that.dbCol(res.data,openid)
        })
      },
      fail(res){
        wx.HideLoading()
        wx.showToast({
          title: '切换失败！',
        })
      }
    })


    followedOrNot[idxx] = !followedOrNot[idxx]
    this.setData({
      followedOrNot:followedOrNot,
    })
  },
  // 输入新的周数
  newWKInput:function(e){
    var nwi = e.detail.value
    this.setData({
      nwi:nwi
    })
  },
  // 提交新的周数
  newWKSubmit:function(e){
    var that = this
    var nwi = this.data.nwi
    var myData = this.data.myData
    var openid = this.data.openid
    if(myData.player[0]._openid!=openid){
      wx.showToast({
        title: '你不是组长',
        icon: 'error'
      })
    }else{
      myData.week.title=''
      myData.week.explain=''
      myData.week.p = []
      myData.week.n = []
      myData.weekNO = nwi
      // console.log(nwi)
      if(nwi!=undefined||nwi!=''){
        wx.showModal({
          content: '该操作会清空原有论题',
          showCancel: true,
          title: '提交'+nwi,
          success(res){
            if(res.confirm){
              wx.showLoading({
                title: '提交中',
              })
              wx.cloud.callFunction({
                name:'updateHobbyGroup',
                data:{
                  id: myData._id,
                  weekNO: nwi,
                  week:myData.week
                },
                success(res){
                  wx.hideLoading()
                  wx.showToast({
                    title: '更改成功',
                  })
                  that.setData({
                    myData:myData,
                    name1:'',
                  })
                }
              })
            }
          }
        })
      }else{
        wx.showToast({
          title: '输入有误',
          icon: 'error'
        })
      }
    }
  },
  // 选边
  chooseSide:function(e){
    var cb = {p:'正方',n:'反方'}
    var side = e.currentTarget.dataset.side
    var myData = this.data.myData
    var userInfo = this.data.userInfo
    var that = this
    if(userInfo.length==0||userInfo==undefined){
      wx.showToast({
        title: '请先登录',
      })
    }else{
      var myInfo = [userInfo._openid, userInfo.nickName, userInfo.avatarUrl, this.getTime()]
      // console.log(myData.week,side)
      myData.week[side].push(myInfo)
      wx.showModal({
        content: '按确定键后便无法更改',
        showCancel: true,
        title: '确定选择'+cb[side]+'？',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '选边中...',
            })
            wx.cloud.callFunction({
              name:'updateHobbyGroup',
              data:{
                id:myData._id,
                week:myData.week,
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '选边成功！',
                })
                that.setData({
                  myData:myData,
                })
              },
              fail(res){
                wx.showToast({
                  title: '选边失败！',
                  icon: 'error'
                })
              }
            })
          }
        }
      })
    }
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
  //组长
  captain: function(e){
    var that = this
    var myData = this.data.myData
    var idx = e.currentTarget.dataset.idx
    var openid = this.data.openid
    if(myData.player[0]._openid!=openid){
      wx.showToast({
        title: '你不是组长',
        icon: 'error'
      })
    }else{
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
    }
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
  // 是否是整数
  isDigit:function(e){
    var patrn =/^[0-9]{1,20}$/
    if(!patrn.exec(e)){
      return false
    }else{
      return true
    }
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
  // Flag个人排序
  indexIt:function(e){
    wx.showLoading({
      title: '排序中...',
    })
    var rankIndex = this.data.rankIndex
    var a = e.currentTarget.dataset.a
    var myData = this.data.myData
    var debateList = myData.debateList
    var openid = this.data.openid
    if(a=='ind'){
      if(rankIndex[0]%2==0){
        debateList.sort(this.compareStr1('nickName'))
      }else{
        debateList.sort(this.compareStr2('nickName'))
      }
      rankIndex[0]+=1
    }else if(a=='edt'){
      if(rankIndex[1]%2==0){
        debateList.sort(this.compareIntLen1('follow'))
      }else{
      debateList.sort(this.compareIntLen2('follow'))
      }
      rankIndex[1]+=1
    }
    myData.debateList = debateList
    var followedOrNot = this.ifFollow(myData,openid)
    this.setData({
      rankIndex:rankIndex,
      myData:myData,
      followedOrNot:followedOrNot,
    },()=>{
      wx.hideLoading()
    })
  },
  // 数字对比1
  compareIntLen1:function(property){
    return function(a,b){
      var value1 = a[property].length;
      var value2 = b[property].length;
      return value2 - value1;
    }
  },
  // 数字对比2
  compareIntLen2:function(property){
    return function(a,b){
      var value1 = a[property].length;
      var value2 = b[property].length;
      return value1 - value2;
    }
  },
  // 字符对比1
  compareStr1:function(property){
    return function(a,b){
      return b[property].localeCompare(a[property]);
    }
  },
  // 字符对比2
  compareStr2:function(property){
    return function(a,b){
      return a[property].localeCompare(b[property]);
    }
  },    
  onShareAppMessage() {

  }
})