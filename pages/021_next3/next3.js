const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command
Page({

  data: {
    vt: [0, 0], //赞与丢
    myChs: [0,0], //我的选择
    expand: 0,  //是否展开点评
    showApl: { '自由演讲': 0, '演讲训练': 0, '选题演讲': 0, '阔步高谈': 0, '材料演讲': 0, '其他项目': 0, '指点江山': 0, '后台操作':0,},
    modeChoice: ['模式一-即性训练', '模式二-反复训练','模式三-盲讲PPT'],
    speechTitle: '请选择',
    refs: true,
    ifSubmit: false,
    ifRefresh: true,
    ifAwardSubmit: true,
    awdReason : [],
    addWho: '请选择要添加的人',
    seatChs: ['正方一辩','正方二辩','正方三辩','反方一辩','反方二辩','反方三辩'],
    ssStatus: false,
  },

  //每次进入页面前需要更改一下个人状态！！！
  onLoad: function (res) {
    wx.showLoading({
      title: '加载中...',
    })
    var that = this
    wx.cloud.callFunction({
      name: "login",
      data: {},
      success: res => {
        app.globalData.openid = res.result.openid
        var openid = res.result.openid
        db.collection('introduction').get().then(res => {
          var intro = res.data[0]
          var slidingPhoto = res.data[1].slidingPhoto
          app.globalData.series = intro.series
          if(openid == intro.officer){
            var ifNotOfficer = false
          }else{
            var ifNotOfficer = true
          }
          db.collection('seradisc4').get().then(res => {
            // for(var i in res.data){
            //   if(res.data[i].h1==intro.series){
            //     var sd = res.data[i]
            //     console.log('找到对应关系')
            //     var already = that.ifPTCP(sd,openid)
            //   }
            // }
            // if(!sd){
            //   var sd = res.data[0]
            //   console.log('没有找到对应关系')
            // }
            var sd = res.data.reverse()[0]
            var already = that.ifPTCP(sd,openid)
            var pos1 = []
            var pos2 = []
            for(var i in sd.roles){
              if (Object.keys(sd.roles[i]).length==0){
                pos1.push(i)
              }
            }
            for(var i in sd.dbtRoles){
              if (Object.keys(sd.dbtRoles[i]).length == 0){
                pos2.push(i)
              }
            }
            var allTime = that.wholeTime(sd)
            sd.allTime = allTime
            var realList = that.rList(sd['参与人员'])
            sd.realList = realList
            pos1 = that.moreThan16(pos1,sd.realList,sd['旁听人员'])
            that.setData({
              sd: sd,
              pos1:pos1,
              pos2:pos2,
              intro: intro,
              openid: openid,
              already: already,
              ifNotOfficer: ifNotOfficer,
              pic: slidingPhoto,
            },()=>{
              wx.hideLoading()
            })
          })
        })
      }
    })
    wx.cloud.getTempFileURL({
      fileList: ['cloud://seradisccloud-100-4oka3.7365-seradisccloud-100-4oka3-1300058667/header02.png'],
      success: res => {
        this.setData({
          bkurl: res.fileList[0].tempFileURL
        })
      }
    })
    this.getTime()
    this.getAllUsers()
  },
  // 
  getAllUsers: function(){
    db.collection('members').where(_.or([{
      'rank':'国之干吏'},{'rank': '中流砥柱'}])).get().then(res=>{
      var x=res.data
      db.collection('members').where(_.or([{'rank':'国之干吏'},{  'rank': '中流砥柱'}])).skip(20).get().then(res=>{
        var allUsers = x.concat(res.data)
        var allUserNames = []
        for(var i in allUsers){
          allUserNames.push(allUsers[i].nickName)
        }
        this.setData({
          allUsers: allUsers,
          allUserNames: allUserNames,
        })
      })
    })
  },
  // 计算活动总时间
  wholeTime:function(sd){
    var other = 50
    var zyTime = sd['自由演讲'].length*8
    if(zyTime>48){
      zyTime = 48
    }
    var xlTime = sd['演讲训练'].length*8
    if(xlTime > 48){
      xlTime = 48
    }
    var xtTime = sd['选题演讲'].length*8
    if(xtTime > 24){
      xtTime = 24
    }
    var clTime = sd['材料演讲'].length*8
    if(clTime > 24){
      clTime = 24
    }
    var kbTime = sd['阔步高谈'].length*15
    if(kbTime>30){
      kbTime = 30
    }
    var blTime = 0
    var pyTime = 0
    if(sd.moduleSet.辩论%2==1){
      blTime = 40
    }
    if(sd.moduleSet.其他%2==1){
      pyTime = 15
    }
    // console.log(blTime,pyTime)
    var allTime = zyTime+xtTime+clTime+kbTime+blTime+pyTime+other
    return allTime
  },
  // 获取当前时间
  getTime: function(options){
    var time = util.formatTime(new Date());
    // console.log(time)
    return time
  },
  // 获取当前的时间标准格式
  getTime2: function(options){
    var time = new Date();
    // console.log(time)
    return time
  },
  // 开放哪些模块
  moduleRelease:function(event){
    console.log(event)
    var sd = this.data.sd
    var idx = event.currentTarget.dataset.idx
    console.log(idx,sd.moduleSet,sd.moduleSet[idx])
    sd.moduleSet[idx] += 1
    var allTime = this.wholeTime(sd)
    sd.allTime = allTime
    var that = this
    wx.showLoading({
      title: '模块调整中...',
    })
    wx.cloud.callFunction({
      name:'updateSeraDisc',
      data:{
        id:sd._id,
        moduleSet:sd.moduleSet,
      },
      success(res){
        wx.hideLoading()
        wx.showToast({
          title: '模块调整成功！',
          success(res){
            that.setData({
              sd: sd,
            })
          }
        })
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '模块调整失败！',
          icon: 'none',
        })
      }
    })
  },
  // MRxxx
  mrxxx:function(e){
    console.log('我试试')
  },
  // 活动期数输入
  headInput:function(event){
    // console.log(event)
    var head = event.detail.value
    this.setData({
      head:head,
    })
  },
  // 活动期数提交
  headSubmit:function (options) {
    var intro = this.data.intro
    var head = this.data.head
    var that = this
    intro.series = head
    wx.showLoading({
      title: '上传中...',
    })
    wx.cloud.callFunction({
      name: "updateIntro",
      data: {
        id: intro._id,
        series: intro.series,
      },
      success(res) {
        wx.hideLoading()
        wx.showToast({
          title: '上传成功！',
          success(res){
            that.onLoad()
            that.setData({
              name: "",
            })
          }
        })
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '上传失败！',
          icon: 'none',
        })
      }
    })
  },
  // 活动期数删除
  headDelete:function(options){
    var intro = this.data.intro
    var that = this
    intro.series = ""
    wx.showLoading({
      title: '删除中...',
    })
    wx.cloud.callFunction({
      name:"updateIntro",
      data:{
        id:intro._id,
        series:intro.series,
      },
      success(res){
        wx.hideLoading()
        wx.showToast({
          title: '删除成功！',
          success(res){
            that.setData({
              intro:intro,
            })
          }
        })
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '删除失败',
          icon: 'none',
        })
      }
    })
  },
  // 活动日期输入
  dateInput:function(event){
    var date = event.detail.value
    this.setData({
      date:date
    })
  },
  // 本期话题输入
  topicInput: function (event) {
    var topic = event.detail.value
    this.setData({
      topic: topic
    })
  },
  // 本期辩题输入
  debateInput: function (event) {
    var debate = event.detail.value
    this.setData({
      debate: debate
    })
  },
  // 提交基本信息
  basicInfoSubmit:function(event){
    var value = event.currentTarget.dataset.value
    var that = this
    var sd = this.data.sd
    if(value=='date'){
      var date = this.data.date
      if(date==''||date==undefined||date==null){
        wx.showToast({
          title: '请认真填写',
          icon:'none',
        })
      }else{
        sd.date = date
        wx.showLoading({
          title: '上传中...',
        })
        wx.cloud.callFunction({
          name: "updateSeraDisc",
          data: {
            id: sd._id,
            date: sd.date,
          },
          success(res) {
            wx.hideLoading()
            wx.showToast({
              title: '提交成功',
              success(res) {
                that.setData({
                  sd: sd,
                  date: '',
                  name: '',
                })
              }
            })
          },
          fail(res){
            wx.hideLoading()
            wx.showToast({
              title: '上传失败！',
              icon: 'none',
            })
          }
        })
      }
    } else if (value == 'topic') {
      var topic = this.data.topic
      if (topic == '' || topic == undefined || topic == null) {
        wx.showToast({
          title: '请认真填写',
          icon: 'none',
        })
      } else {
        sd.topic = topic
        wx.cloud.callFunction({
          name: "updateSeraDisc",
          data: {
            id: sd._id,
            topic: sd.topic,
          },
          success(res) {
            wx.showToast({
              title: '提交成功',
              success(res) {
                that.setData({
                  sd: sd,
                  topic: '',
                  name: '',
                })
              }
            })
          }
        })
      }
    } else if (value == 'debate') {
      var debate = this.data.debate
      if (debate == '' || debate == undefined || debate == null) {
        wx.showToast({
          title: '请认真填写',
          icon: 'none',
        })
      } else {
        sd.debate = debate
        wx.cloud.callFunction({
          name: "updateSeraDisc",
          data: {
            id: sd._id,
            debate: sd.debate
          },
          success(res) {
            wx.showToast({
              title: '提交成功',
              success(res) {
                that.setData({
                  sd: sd,
                  debate: '',
                  name: '',
                })
              }
            })
          }
        })
      }
    }  

  },
  // 删除基本信息
  basicInfoDelete: function (event) {
    var value = event.currentTarget.dataset.value
    var that = this
    var sd = this.data.sd
    wx.showModal({
      title: '提示',
      content: '真的要删除嘛？',
      showCancel:true,
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '删除中...',
          })
          if (value == 'date') {
            sd.date = ''
          } else if (value == 'topic') {
            sd.topic = ''
          } else if (value == 'debate') {
            sd.debate = ''
          }
          wx.cloud.callFunction({
            name: "updateSeraDisc",
            data: {
              id: sd._id,
              date: sd.date,
              topic:sd.topic,
              debate:sd.debate,
            },
            success(res) {
              wx.hideLoading()
              wx.showToast({
                title: '删除成功',
                success(res){
                  that.setData({
                    sd:sd,
                  })
                }
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '删除失败！',
                icon: 'none',
              })
            }
          })
        }
      }
    })
  },
  // 强迫登录按钮（老版
  letslogin: function (event) {
    var openid = this.data.openid
    var that = this
    wx.showLoading({
      title: '读取中...',
    })
    db.collection('members').where({'_openid':openid }).get().then(res=>{
      if (res.data.length != 0) {
        var userInfo = res.data[0]
        wx.hideLoading()
        wx.showToast({
          title: '登录成功，欢迎回来',
          icon: 'none',
          duration: 1000,
          success(res){
            wx.setStorageSync('userInfo', userInfo)
            that.setData({
              userInfo: userInfo
            })
          }
        })
      } else {
        var userInfo = event.detail.userInfo
        userInfo['rank'] = '闲云野鹤'
        userInfo['score'] = 0
        userInfo['lord'] = '白身'
        userInfo['visit'] = 0
        userInfo['_alias'] = userInfo.nickName
        db.collection('members').add({  
          data: userInfo,
          success(res) {
            wx.hideLoading()
            wx.showToast({
              title: '登录成功',
              duration: 1000,
              success(res){
                wx.setStorageSync('userInfo', userInfo)
                that.setData({
                  userInfo: userInfo
                })
              }
            })
          },
          fail(res){
            wx.hideLoading()
            wx.showToast({
              title: '登陆失败！',
            })
          }
        })
      }
    })
  },
  // 强迫登录按钮，已停用）
  letsloginNotUsing: function (event) {
    var that = this
    console.log('我被调用了')
    wx.getUserProfile({
      desc: '小程序需要使用您的信息',
      land: 'zh_CN',
      success(res){
        console.log(res.userInfo)
        var userInfoN = res.userInfo
        db.collection('members').where({_openid:app.globalData.openid}).get().then(res =>{
          if (res.data.length!=0) {
            console.log('我是老用户')
            that.oldUser(res.data[0],userInfoN)
          } else {
            console.log('我是新用户')
            that.newUser(userInfoN)
          }
        })
      }   
    })
  },
  // 老用户的操作，更换昵称头像
  oldUser:function(userInfo,userInfoN){
    wx.showLoading({
      title: '登陆中...',
    })
    var that = this
    userInfo.nickName = userInfoN.nickName
    userInfo.avatarUrl = userInfoN.avatarUrl
    wx.cloud.callFunction({ 
      name: 'updateUserInfo',
      data:{
        id:userInfo._id,
        nickName:userInfo.nickName,
        avatarUrl:userInfo.avatarUrl,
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
            },()=>{
              that.onLoad()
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
    db.collection('members').add({
      data: userInfo,
      success(res) {
        console.log(res)
        wx.setStorageSync('userInfo', userInfo)
        wx.hideLoading()
        wx.showToast({
          title: '登录成功',
          duration: 500,
          success(res){
            that.setData({
              userInfo: userInfo,
            },()=>{
              that.onLoad()
            })
          }
        })
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '登陆失败，请重试',
          icon: 'none',
          duration: 500,
        })
      }
    })
  },
  // 旁听申请
  applyForPT: function(event){
    var userInfo = this.data.userInfo
    var that = this
    if(!userInfo){
      wx.showToast({
        title: '请登录后重新操作',
        icon:'none',
        duration: 1000,
        success(res){
          setTimeout(() => {
            that.letslogin()
          }, 1000);
        }
      })
    }else{
      var sd = this.data.sd
      wx.showModal({
        title: '提示',
        content: '确定要旁听活动吗？',
        showCancel: true,
        success (res) {
          if (res.confirm) {
            wx.showLoading({
              title: '报名中...',
            })
            sd['旁听人员'].push({_alias:userInfo._alias,_openid:userInfo._openid,avatarUrl:userInfo.avatarUrl,time:that.getTime()})
            wx.cloud.callFunction({
              name:'updateSeraDisc',
              data:{
                id:sd._id,
                '旁听人员': sd['旁听人员'],
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '报名成功',
                  success(res){
                    that.setData({
                      sd: sd,
                      already: 2,
                    })
                  }
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '报名失败！',
                })
              }
            })
          }
        }
      })
    }
  },
  // 取消旁听
  cancelPT: function(event){
    var openid = this.data.openid
    var sd = this.data.sd
    var that = this
    wx.showModal({
      title: '提示',
      content: '是否退出旁听？',
      showCancel: true,
      success (res) {
        if (res.confirm) {
          wx.showLoading({
            title: '取消旁听中...',
          })
          for(var i in sd['旁听人员']){
            if(sd['旁听人员'][i]._openid==openid){
              sd['旁听人员'].splice(i,1)
              // console.log(sd)
              wx.cloud.callFunction({
                name:'updateSeraDisc',
                data:{
                  id:sd._id,
                  '旁听人员': sd['旁听人员'],
                },
                success(res){
                  wx.hideLoading()
                  wx.showToast({
                    title: '取消成功',
                    success(res){
                      that.setData({
                        sd: sd,
                        already: 0,
                      })
                    }
                  })
                },
                fail(res){
                  wx.hideLoading()
                  wx.showToast({
                    title: '取消失败！',
                  })
                }
              })
            }
          }
        }
      }
    })
  },
  // 进入个人页面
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
  // 判断是否参与或者旁听
  ifPTCP:function(sd,id){
    var cy = sd['参与人员']
    var pt = sd['旁听人员']
    var already = 0
    // console.log(cy,pt)
    for(var i in cy){
      // console.log(cy[i])
      if(id == cy[i]._openid){
        already = 1
        break
      }
    }
    for(var i in pt){
      // console.log(pt[i])
      if(id == pt[i]._openid){
        already = 2
        break
      }
    }
    return already
  },
  // 出具省略重复的名单
  rList:function(list){
    var openids = []
    var realList = []
    for(var i in list){
      if(openids.indexOf(list[i]._openid)==-1){
        openids.push(list[i]._openid)
        realList.push(list[i])
      }
    }
    return realList
  },
  // 判断是否超过16人
  moreThan16:function(list,a,b){
    var realNO = a.length+b.length
    if(realNO<=16){
      for(var i in list){
        if(list[i].length==4){
          list.splice(i,1)
        }
      }
    }
    return list
  },
  // 现场职位和辩论板块报名
  applyForIt:function(event){
    var userInfo = this.data.userInfo
    var sno = this.data.sd.h1
    var part = event.currentTarget.dataset.a
    var that = this
    if(!userInfo){
      wx.showToast({
        title: '请登录后重新操作',
        icon:'none',
        duration:1000,
        success(res){
          setTimeout(() => {
            that.letslogin()
          }, 500);
        }
      })
    }else{
      db.collection('seradisc4').where({'h1':sno}).get().then(res=>{
        // console.log(res.data)
        var idx = event.detail.value
        var sd = res.data[0]
        var pos1 = this.data.pos1
        var pos2 = this.data.pos2
        if(part=='dbtRoles'){
          var myPst = pos2[idx]
        }else if(part=='roles'){
          var myPst = pos1[idx]
        }
        var openid = this.data.openid
        if(sd[part][myPst].length!=0){
          wx.showToast({
            title: '此职位已经有人报名',
            icon: 'none',
            success(res){
              that.setData({
                sd:sd,
              })
            }
          })
        }else{
          wx.showModal({
            title:'提示',
            content: '确定要担当'+myPst+'吗？',
            showCancel: true,
            success(res){
              if(res.confirm){
                wx.showLoading({
                  title: '报名中...',
                })
                for (var i in sd[part]) {
                  if (i == myPst) {
                    sd[part][i] = [userInfo.nickName,userInfo._openid]
                  }
                }
                if(part=='dbtRoles'){
                  for(var i in pos2){
                    if(pos2[i]==myPst){
                      pos2.splice(i,1)
                    }
                  }
                }else if(part=='roles'){
                  for(var i in pos1){
                    if(pos1[i]==myPst){
                      pos1.splice(i,1)
                    }
                  }
                }
                sd['参与人员'].push(userInfo)
                for(var i in sd['旁听人员']){
                  if(sd['旁听人员'][i]._openid==openid){
                    sd['旁听人员'].splice(i,1)
                    break
                  }
                }
                wx.cloud.callFunction({
                  name:"updateSeraDisc",
                  data:{
                    id:sd._id,
                    roles:sd.roles,
                    dbtRoles:sd.dbtRoles,
                    '参与人员': sd['参与人员'],
                    '旁听人员': sd['旁听人员'],
                  },
                  success(res){
                    wx.hideLoading()
                    wx.showToast({
                      title: '报名成功',
                      success(res){
                        var realList = that.rList(sd['参与人员'])
                        sd.realList = realList
                        // console.log(realList)
                        that.setData({
                          sd: sd,
                          pos1:pos1,
                          pos2:pos2,
                          already: 1,
                        })
                      }
                    })
                  },
                  fail(res){
                    wx.hideLoading()
                    wx.showToast({
                      title: '报名失败',
                      icon: 'none',
                    })
                  }
                })
              }
            }
          })
        }
      })
    }
  },
  // 现场职位和辩论模块删除
  itemDel: function (options) {
    var idx = options.currentTarget.dataset.value
    var part = options.currentTarget.dataset.b
    var userInfo = this.data.userInfo
    var sno = this.data.sd.h1
    var pos1 = this.data.pos1
    var pos2 = this.data.pos2
    var that = this
    var openid = userInfo._openid
    wx.showModal({
      title: '提示',
      content: '确定不再担当这个职务？',
      showCancel:true,
      success(res){
        if(res.confirm){
          wx.showLoading({
            title:'删除中...',
          })
          db.collection('seradisc4').where({
            h1:sno
          }).get().then(res=>{
            var sd = res.data[0]
            for (var i in sd[part]) {
              if (i == idx) {
                sd[part][i] = []
                if(part=='dbtRoles'){
                  pos2.push(i)
                }else if(part=='roles'){
                  pos1.push(i)
                }
              }
            }
            for(var i in sd['参与人员']){
              if(sd['参与人员'][i]._openid==openid){
                sd['参与人员'].splice(i,1)
                break
              }
            }
            wx.cloud.callFunction({
              name: "updateSeraDisc",
              data: {
                id: sd._id,
                roles: sd.roles,
                dbtRoles: sd.dbtRoles,
                '参与人员':sd['参与人员'],
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '删除成功',
                  success(res){
                    var already = that.ifPTCP(sd,openid)
                    var realList = that.rList(sd['参与人员'])
                    sd.realList = realList
                    that.setData({
                      sd: sd,
                      pos1:pos1,
                      pos2:pos2,
                      already: already,
                    })
                  }
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '删除失败！',
                  icon: 'none',
                })
              }
            })
          })
        }
      }
    })
  },
  // 点击展开演讲报名
  showSpeechApl:function(event){
    var userInfo = this.data.userInfo
    var sd = this.data.sd
    var showApl = this.data.showApl
    var spc = event.currentTarget.dataset.spc
    var that = this
    if(!userInfo){
      wx.showToast({
        title: '请登录后重新操作',
        icon:'none',
        duration:1000,
        success(res){
          setTimeout(() => {
            that.letslogin()
          }, 500);
        }
      })
    }else if(userInfo.rank=='南山豹隐'||userInfo.rank=='闲云野鹤'){
      if(spc!='自由演讲'&&spc!='指点江山'){
        wx.showToast({
          title: '您还不是会员，只能参与自由演讲和辩论',
          icon: 'none'
        })
      }else{
        showApl[spc]+=1
        this.setData({
          showApl:showApl,
        })
      }
    }else if(spc=='选题演讲'&&userInfo.xtList.length<2){
      wx.showToast({
        title: '出过至少两题的会员方可报名选题演讲，请出题后重新启动本页面',
        icon: 'none',
        duration: 3000,
      })
    }else{
      showApl[spc] +=1
      if(spc=='选题演讲'){
        wx.cloud.callFunction({
          name:'getSpeechList',
          success(res){
            var now = that.getTime2().getTime()
            var xuanti = res.result.data
            var xuantiList = []
            for(var i in xuanti){
              var tTime = new Date(xuanti[i].submitTime)
              if(now-tTime>1000*60*60*24*7){
                var a = [xuanti[i].title+' from '+xuanti[i].name+' ('+xuanti[i].min+'-'+xuanti[i].max+')',xuanti[i]]
                xuantiList.push(a)
              }
            }
            that.setData({
              xuantiList:xuantiList,
            })
          }
        })
      }else if(spc=='指点江山'){
        db.collection('seradisc4').where({h1:sd.h1}).get().then(res=>{
          var dbtlist = res.data[0].dbtlist
          var x = sd.dbtRoles
          for(let i in x){
            for(let j in dbtlist){
              // console.log(x[i][2],dbtlist[j][0])
              if(x[i][2]==dbtlist[j][0]){
                dbtlist[j][2]=x[i][0]
                break
              }
            }
          }
          this.setData({
            spclist:res.data[0].spclist,
            dbtlist:dbtlist,
          })
        })
        db.collection('dianping').where({openid:userInfo._openid}).get().then(res=>{
          if(res.data.length==0){
            this.setData({
              haveFollowed: false,
            })
          }else{
            this.setData({
              haveFollowed:true,
            })
          }
        })
        db.collection('dianping').where({DBTopenid:userInfo._openid}).get().then(res=>{
          if(res.data.length==0){
            this.setData({
              haveFollowed2: false,
            })
          }else{
            this.setData({
              haveFollowed2:true,
            })
          }
        })
      }
      this.setData({
        showApl:showApl,
      })
    }
  },
  // 演讲题目输入
  spcTitleEvent1:function(event){
    // console.log(event)
    var speechTitle = event.detail.value
    this.setData({
      speechTitle:speechTitle,
    })
  },
  // 演讲训练模式选择
  modeSLT:function(event){
    var idx = event.detail.value
    var modeChoice = this.data.modeChoice
    var trainingMode = modeChoice[idx]
    this.setData({
      speechTitle: trainingMode,
    })
  },
  // 选题演讲选题目
  xuantiChs:function(e){
    // console.log(e)
    var idx = e.detail.value
    var xuantiList = this.data.xuantiList
    var title = xuantiList[idx]
    this.setData({
      speechTitle:title[0],
      xuantiDetail: xuantiList[idx][1],
    })
  },
  // 演讲报名
  applyForSpeech:function(event){
    var userInfo = this.data.userInfo
    var sd = this.data.sd
    var spc = event.currentTarget.dataset.spc
    var openid = this.data.openid
    if(spc!='材料演讲'){
      var speechTitle = this.data.speechTitle
    }else{
      var speechTitle = '材料演讲'
    }
    if(speechTitle=='请选择'){
      wx.showToast({
        title: '请选择具体项目',
        icon: 'none',
      })
    }else{
      this.setData({
        ifSubmit: true,
      })
      var showApl = this.data.showApl
      var that = this
      // console.log(sd[spc])
      wx.showLoading({
        title: '报名中...',
      })
      db.collection('seradisc4').where({
        _id: sd._id
      }).get().then(res=>{
        sd = res.data[0]
        if(spc!='选题演讲'){
          sd[spc].push([speechTitle,userInfo.nickName,this.getTime(),userInfo._openid,[]])
        }else{
          var xuantiID = this.data.xuantiDetail._id
          sd[spc].push([speechTitle,userInfo.nickName,this.getTime(),userInfo._openid,[],xuantiID])
        }
        var allTime = this.wholeTime(sd)
        sd.allTime = allTime
        sd['参与人员'].push(userInfo)
        for(var i in sd['旁听人员']){
          if(sd['旁听人员'][i]._openid==openid){
            sd['旁听人员'].splice(i,1)
            break
          }
        }
        var spclist = []
        for (var i in sd['自由演讲']){
          spclist.push(sd['自由演讲'][i])
        }
        for (var i in sd['材料演讲']) {
          spclist.push(sd['材料演讲'][i])
        }
        for (var i in sd['选题演讲']) {
          spclist.push(sd['选题演讲'][i])
        }
        for (var i in sd['阔步高谈']) {
          spclist.push(sd['阔步高谈'][i])
        }
        // for(var i in spclist){
        //   if(spclist.length<=4){
        //     spclist[i].push([])
        //   }
        // }
        sd.spclist = spclist
        wx.cloud.callFunction({
          name:'updateSeraDisc',
          data:{
            id:sd._id,
            spclist:spclist,
            '参与人员': sd['参与人员'],
            '旁听人员': sd['旁听人员'],
            '自由演讲': sd['自由演讲'], 
            '演讲训练': sd['演讲训练'], 
            '选题演讲': sd['选题演讲'], 
            '阔步高谈': sd['阔步高谈'], 
            '材料演讲': sd['材料演讲'], 
            '其他项目': sd['其他项目'],
          },
          success(res){
            wx.hideLoading()
            wx.showToast({
              title: '报名成功',
              success(res){
                if(spc=='选题演讲'){
                  var xuantiDetail = that.data.xuantiDetail
                  wx.cloud.callFunction({
                    name:'updateSpeechList',
                    data:{
                      id: xuantiID,
                      selected: xuantiDetail.selected+1
                    },
                    success(res){
                      wx.showToast({
                        title: '后台更新成功',
                      })
                    },
                    fail(res){
                      wx.showToast({
                        title: '后台更新失败',
                        icon: 'none',
                      })
                    },
                  })
                }
                showApl[spc]=0
                var realList = that.rList(sd['参与人员'])
                sd.realList = realList
                that.setData({
                  sd: sd,
                  showApl:showApl,
                  name: '',
                  speechTitle:'请选择',
                  already: 1,
                  ifSubmit:false,
                })
              }
            })
          },
          fail(res){
            wx.hideLoading()
            wx.showToast({
              title: '报名失败',
              icon: 'none',
              success(res){
                that.setData({
                  ifSubmit:false,
                })
              }
            })
          }
        })
      })

    }
  },
  // 演讲删除
  spcDel:function(event){
    var sd = this.data.sd
    var idx = event.currentTarget.dataset.idx
    var spc = event.currentTarget.dataset.spc
    var that = this
    var openid = sd[spc][idx][3]
    db.collection('seradisc4').where({
      _id: sd._id
    }).get().then(res=>{
      sd = res.data[0]
      wx.showModal({
        title: '提示',
        content: '你要删除的是“'+sd[spc][idx][0]+"”？",
        showCancel:true,
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '删除中...',
            })
            var deletedSPC = sd[spc][idx]
            sd[spc].splice(idx, 1)
            var allTime = that.wholeTime(sd)
            sd.allTime = allTime
            for(var i in sd['参与人员']){
              if(sd['参与人员'][i]._openid==openid){
                sd['参与人员'].splice(i,1)
                break
              }
            }
            var spclist = []
            for (var i in sd['自由演讲']){
              spclist.push(sd['自由演讲'][i])
            }
            for (var i in sd['材料演讲']) {
              spclist.push(sd['材料演讲'][i])
            }
            for (var i in sd['选题演讲']) {
              spclist.push(sd['选题演讲'][i])
            }
            for (var i in sd['阔步高谈']) {
              spclist.push(sd['阔步高谈'][i])
            } 
            sd.spclist = spclist
            wx.cloud.callFunction({
              name: 'updateSeraDisc',
              data: {
                id: sd._id,
                spclist: sd.spclist,
                '参与人员': sd['参与人员'],
                '自由演讲': sd['自由演讲'],
                '演讲训练': sd['演讲训练'],
                '选题演讲': sd['选题演讲'],
                '阔步高谈': sd['阔步高谈'],
                '材料演讲': sd['材料演讲'],
                '其他项目': sd['其他项目'],
              },
              success(res) {
                wx.hideLoading()
                wx.showToast({
                  title: '删除成功',
                  success(res){
                    if(spc=='选题演讲'){
                      var xuantiID = deletedSPC[5]
                      db.collection('speechList').doc(xuantiID).get().then(res=>{
                        var mySpc = res.data
                        // console.log(mySpc)
                        wx.cloud.callFunction({
                          name:'updateSpeechList',
                          data:{
                            id:mySpc._id,
                            selected: mySpc.selected-1
                          },
                          success(res){
                            wx.showToast({
                              title: '后台更新成功',
                            })
                          },
                          fail(res){
                            wx.showToast({
                              title: '后台更新失败',
                              icon: 'none',
                            })
                          },
                        })
                      })
                    }
                    var realList = that.rList(sd['参与人员'])
                    sd.realList = realList
                    that.setData({
                      sd:sd
                    })
                  }
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '删除失败',
                  icon: 'none',
                })
              }
            })
          }
        }
      })
    })
  },
  startSeatSet:function(e){
    var ssStatus = this.data.ssStatus
    if(ssStatus==false){
      ssStatus=true
    }else{
      ssStatus=false
    }
    this.setData({
      ssStatus: ssStatus
    })
  },
  seatSet:function(e){
    var that = this
    var sd = this.data.sd
    var idx = e.currentTarget.dataset.idx
    var userInfo = this.data.userInfo
    var seatChs = this.data.seatChs
    var chs = e.detail.value
    var myChs = seatChs[chs]
    db.collection('seradisc4').doc(sd._id).get().then(res=>{
      var dbtRoles = res.data.dbtRoles
      if(dbtRoles[idx].length==0){
        wx.showToast({
          title: '这个席位还空着，请先报名',
          icon: 'none',
          duration: 1000,
        })
      }else if(userInfo._openid!=dbtRoles[idx][1]){
        wx.showToast({
          title: '这不是你的席位',
          icon: 'none',
          duration: 1000,
        })
      }else{
        dbtRoles[idx][2]=myChs
        wx.cloud.callFunction({
          name: 'updateSeraDisc',
          data:{
            id: sd._id,
            dbtRoles:dbtRoles,
          },
          success(res){
            sd.dbtRoles = dbtRoles
            that.setData({
              sd:sd,
              ssStatus: false,
            })  
          }
        })
      }
    })


  },
  // 新指点江山刷新点赞结果
  refreshFollowed:function(e){
    // console.log('haha')
    var what = e.currentTarget.dataset.what
    var that = this
    var userInfo = this.data.userInfo
    var sd = this.data.sd
    var spclist = this.data.spclist
    var dbtlist = this.data.dbtlist
    wx.showLoading({
      title: '读取点赞结果...',
      success(res){
        if(what=='演讲'){
          for(let i in spclist){
            var title = spclist[i][1]+'/'+spclist[i][0]
            db.collection('dianping').where({
              best: title
            }).get().then(res=>{
              spclist[i][4]=res.data
              if(i==spclist.length-1){
                wx.hideLoading()
                that.setData({
                  spclist:spclist,
                })
              }
            })
          }
        }else if(what=='辩论'){
          for(let i in dbtlist){
            var title = dbtlist[i][0]
            db.collection('dianping').where({
              bestDebater: title
            }).get().then(res=>{
              dbtlist[i][1]=res.data
              if(i==dbtlist.length-1){
                // console.log(dbtlist)
                wx.hideLoading()
                that.setData({
                  dbtlist:dbtlist,
                })
              }
            })
          }
        }
      }
    })
  },
  // 点赞喜欢的演讲
  followIt:function(e){
    var that = this
    var userInfo = this.data.userInfo
    var title = e.currentTarget.dataset.title
    var name = e.currentTarget.dataset.name
    var best = name+'/'+title
    var sd = this.data.sd
    var spclist = this.data.spclist
    wx.showModal({
      content: '你要为《'+best+'》点赞嘛？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '点赞中...',
          })
          db.collection('dianping').add({
            data:{
              'name': userInfo.nickName,
              'openid':userInfo._openid,
              'avatarUrl':userInfo.avatarUrl,
              'best': best,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '提交成功',
                icon: 'none',
                duration: 1000,
                success(res){
                  for(let i in spclist){
                    // var title = spclist[i][1]+'/'+spclist[i][0]
                    db.collection('dianping').where({
                      best: best
                    }).get().then(res=>{
                      spclist[i][4]=res.data
                      if(i==spclist.length-1){
                        that.setData({
                          spclist:spclist,
                          haveFollowed:true,
                        })
                      }
                    })
                  }
                }
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '提交失败',
                icon: 'none',
              })
            }
          })
        }
      } 
    })
  },
  // 点赞喜欢的辩手
  followIt2:function(e){
    var that = this
    var userInfo = this.data.userInfo
    var bestDebater = e.currentTarget.dataset.value
    console.log(bestDebater)
    var sd = this.data.sd
    var dbtlist = this.data.dbtlist
    wx.showModal({
      content: '你要为“'+bestDebater+'”点赞嘛？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '点赞中...',
          })
          db.collection('dianping').add({
            data:{
              'name': userInfo.nickName,
              'DBTopenid':userInfo._openid,
              'avatarUrl':userInfo.avatarUrl,
              'bestDebater': bestDebater,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '提交成功',
                icon: 'none',
                duration: 1000,
                success(res){
                  for(let i in dbtlist){
                    var title = dbtlist[i][0]
                    console.log(title)
                    db.collection('dianping').where({
                      bestDebater: title
                    }).get().then(res=>{
                      console.log(res.data)
                      dbtlist[i][1]=res.data
                      if(i==dbtlist.length-1){
                        that.setData({
                          dbtlist:dbtlist,
                          haveFollowed2:true,
                        })
                      }
                    })
                  }
                }
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '提交失败',
                icon: 'none',
              })
            }
          })
        }
      },
    })
  },
  // 统计每次结束后的积分情况
  showAward:function(){
    var a = this.data.sd.realList
    var b = this.data.sd['旁听人员']
    var award = a.concat(b)
    var sd = this.data.sd
    var that = this
    for(var i in award){
      award[i].scoreNew = 0
    }
    wx.showLoading({
      title: '生成中...',
    })
    wx.cloud.callFunction({
      name:'updateSeraDisc',
      data:{
        id:sd._id,
        award:award,
      },
      success(res){
        wx.hideLoading()
        wx.showToast({
          title: '生成成功！',
        })
        sd.award = award
        that.setData({
          sd:sd,
        })
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '生成失败！',
          icon: 'none',
        })

      }
    })
    // console.log(awardList)

  },
  // 增减分数
  reviseAward:function(event){
    var icon = event.currentTarget.dataset.icon
    var idx = event.currentTarget.dataset.idx
    var award = this.data.sd.award
    var sd = this.data.sd
    // console.log(icon)
    if(icon=='minus'){
      award[idx].scoreNew-=1
      // console.log(idx)
    }else if(icon=='plus'){
      award[idx].scoreNew+=1
    }
    sd.award = award
    this.setData({
      sd:sd,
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
            name:"updateSeraDisc",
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
    var awdReason = this.data.awdReason
    awdReason[idx] = event.detail.value
    this.setData({
      awdReason: awdReason,
    })
  },
  // 确定奖励分的理由
  awardConfirm:function(event){
    var awdReason = this.data.awdReason
    var idx = event.currentTarget.dataset.idx
    var sd = this.data.sd
    sd.award[idx].awdReason = awdReason[idx]
    awdReason[idx]=null
    this.setData({
      sd:sd,
      awdReason:awdReason,
      ifAwardSubmit:false,
    })
  },
  // 删除奖励分的理由
  awardDelete:function(event){
    var idx = event.currentTarget.dataset.idx
    var sd = this.data.sd
    sd.award[idx].awdReason = null
    this.setData({
      sd:sd,
    })
  },
  // 增加需要添加分数的会员
  addName:function(event){
    var idx = event.detail.value
    var allUsers = this.data.allUsers
    var allUserNames = this.data.allUserNames
    var sd = this.data.sd
    var that = this
    allUsers[idx].scoreNew = 0
    allUsers[idx].awdReason = ''
    wx.showModal({
      content: '添加后不可删除',
      showCancel: true,
      title: '确实要添加'+allUserNames[idx]+'吗？',
      success(res){
        if(res.confirm){
          function stc3(a,b){
            return b['nickName'].localeCompare(a['nickName'], 'zh-CN')
          }
          sd.award.push(allUsers[idx])
          sd.award.sort(stc3)
          that.setData({
            sd:sd,
          })
        }
      },
    })
  },
  // 每次显示页面时从存储中更新userInfo
  onShow: function (res) {
    var userInfo = wx.getStorageSync('userInfo')
    if(userInfo){
      var id = userInfo._id
      db.collection('members').doc(id).get().then(res=>{
        wx.setStorageSync('userInfo', res.data)
        this.setData({
          userInfo: res.data,
        })
      })
    }else{
      this.setData({
        userInfo: null,
      })
    }
  },
  onShareAppMessage: function () {
  },
  onPullDownRefresh:function(){
    this.onLoad()
    this.onShow()
  },
  // 锁定本次活动
  lock:function(e){
    var sd = this.data.sd
    var that = this
    wx.showModal({
      content: '确定要锁定本话活动吗？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '锁定中...',
          })
          var a = sd.dbtRoles
          var b = sd.dbtlist
          for(var i in b){
            for(var j in a){
              if(a[j][2]==b[i][0]){
                b[i][2]=a[j][0]
                break
              }
            }
          }
          wx.cloud.callFunction({
            name:'updateSeraDisc',
            data:{
              id:sd._id,
              lock:true,
              dbtlist: b,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '锁定成功！',
                success(res){
                  sd.lock = true
                  that.setData({
                    sd:sd,
                  })
                }
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '锁定失败',
                icon: 'none',
              })
            }
          })
        }
      },
    })
  },
  // 结束本次活动
  stat:function(){
    var sd = this.data.sd
    var spclist = this.data.sd.spclist
    var dbtlist = this.data.sd.dbtlist
    var intro = this.data.intro
    var allUsers = this.data.allUsers
    var award_rvs = sd.award.concat()
    var that = this
    var allAttender = sd.realList.concat(sd['旁听人员'])
    var awardFinal = []
    for(var i in sd.award){
      if(i==0){
        awardFinal.push(sd.award[i])
      }else{
        for(var j in awardFinal){
          if(awardFinal[j]._openid==sd.award[i]._openid){
            var x = sd.award[i].scoreNew
            awardFinal[j].scoreNew += x
            var y = '+' +sd.award[i].awdReason
            awardFinal[j].awdReason += y
          }else if(j==awardFinal.length-1){
            awardFinal.push(sd.award[i])
          }
        }
      }
    }
    sd.award=award_rvs
    wx.showModal({
      content: '确实要结束本话吗？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '上传中...',
            icon: 'none',
            success(res){
              intro.series = parseInt(intro.series)+1
              wx.cloud.callFunction({
                name: 'updateIntro',
                data: {
                  id: intro._id,
                  series: intro.series
                },
                success(res){
                  new Promise((resolve,reject)=>{
                    for(let i in spclist){
                      var title = spclist[i][1]+'/'+spclist[i][0]
                      db.collection('dianping').where({
                        best: title
                      }).get().then(res=>{
                        spclist[i][4]=res.data
                        if(i==spclist.length-1){
                          sd.spclist = spclist
                          resolve(spclist)
                        }
                      })
                    }
                  }).then(res=>{
                    console.log('演讲列表登记成功')
                    new Promise((resolve,reject)=>{
                      for(let i in dbtlist){
                        console.log(i)
                        var title = dbtlist[i][0]
                        db.collection('dianping').where({
                          bestDebater: title
                        }).get().then(res=>{
                          dbtlist[i][1]=res.data
                          if(i==dbtlist.length-1){
                            sd.dbtlist = dbtlist
                            resolve(dbtlist)
                          }
                        })
                      }
                    }).then(res=>{
                      console.log(res)
                      console.log('常规操作')
                      wx.cloud.callFunction({
                        name:'updateSeraDisc',
                        data: {
                          id: sd._id,
                          award: sd.award,
                          awardFinal: awardFinal,
                          site: intro.attention[1],
                          time: intro.attention[0],
                          realList:sd.realList,
                          allTime: sd.allTime,
                          spclist: sd.spclist,
                          dbtlist: sd.dbtlist,
                        },
                        success(res){
                          console.log('常规操作完成')
                          console.log(allAttender)
                          new Promise((resolve,reject)=>{
                            for(var i in allAttender){
                              allAttender[i].visit+=1
                              wx.cloud.callFunction({
                                name: 'updateUserInfo',
                                data: {
                                  id: allAttender[i]._id,
                                  visit: allAttender[i].visit
                                },
                                success(res){
                                  console.log('加一成功')
                                  if(i==allAttender.length-1){
                                    console.log('访问记录刷新成功')
                                    resolve('访问记录刷新成功')
                                  }
                                }
                              })
                            }
                          }).then(res=>{
                            console.log('加一后继续',res)
                            for(var i in awardFinal){
                              for(var j in allUsers){
                                if(awardFinal[i]._openid==allUsers[j]._openid){
                                  allUsers[j].score += awardFinal[i].scoreNew
                                  wx.cloud.callFunction({
                                    name: 'updateUserInfo',
                                    data:{
                                      id:allUsers[j]._id,
                                      score:allUsers[j].score,
                                    },
                                    success(res){
                                      if(i==awardFinal.length-1){
                                        console.log('所有数据已上传')
                                        wx.cloud.callFunction({
                                          name:'deleteFollow',
                                          success(res){
                                            wx.showToast({
                                              title: '更新成功！',
                                            })
                                            that.setData({
                                              intro:intro,
                                            })
                                            that.onLoad()
                                          }
                                        })

                                      }
                                    }
                                  })
                                }
                              }
                            }
                          })
                        },
                        fail(res){
                          wx.showToast({
                            title: '更新失败',
                          })
                        }
                      })
                    })
                  })
                },
                fail(res){
                  wx.showToast({
                    title: '更新失败',
                    icon: 'none'
                  })
                }
              })
            }
          })
        }
      },
    })
  },
  redirect:function(e){
    var spidx = e.currentTarget.dataset.spidx
    console.log(e,spidx)
    if(spidx==1){
      wx.switchTab({
        url: '/pages/030_award/award',
      })
    }else if(spidx == 2){
      wx.navigateTo({
        url: '/pages/035_kingOfWord/kingOfWord',
      })
    }
  },
  // 测试用，增加某些字段
  test:function(){
    wx.cloud.callFunction({
      name:'getUsers',
      success(res){
        var users = res.result.data
        var a = 0
        // console.log(res.result.data)
        for(var i in users){
          if(users.hasOwnProperty('xtList')){
            a+=1
          }
        }
        console.log(a)
      }
    })
  },
})