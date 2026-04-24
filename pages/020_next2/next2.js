const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command
Page({
  data: {
    vt: [0, 0], //赞与丢
    myChs: [0,0], //我的选择
    expand: 0,  //是否展开点评
    positive: ['正方一辩', '正方二辩', '正方三辩', '正方四辩'],
    negative: ['反方一辩', '反方二辩', '反方三辩', '反方四辩'],
    showApl: { '自由演讲': 0, '演讲训练': 0, '选题演讲': 0, '阔步高谈': 0, '材料演讲': 0, '配音游戏': 0, '指点江山': 0, '后台操作':0,},
    modeChoice: ['模式一-即性训练', '模式二-反复训练','模式三-盲讲PPT'],
    speechTitle: '请选择',
    refs: true,
    ifSubmit: false,
    ifRefresh: true,
    ifAwardSubmit: true,
    awdReason : [],
    addWho: '请选择要添加的人',
  },
  //每次进入页面前需要更改一下个人状态！！！
  onLoad: function (res) {
    var that = this
    wx.cloud.callFunction({
      name: "login",
      data: {},
      success: res => {
        app.globalData.openid = res.result.openid
        var openid = res.result.openid
        db.collection('introduction').get().then(res => {
          var intro = res.data[0]
          app.globalData.series = intro.series
          db.collection('seradisc2').get().then(res => {
            for(var i in res.data){
              if(res.data[i].h1==parseInt(intro.series)+1){
                var sd = res.data[i]
                console.log('找到对应关系')
                var already = that.ifPTCP(sd,openid)
              }
            }
            if(!sd){
              var sd = res.data[0]
              console.log('没有找到对应关系')
            }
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
            var realList = that.rList(sd['参与人员'])
            pos1 = that.moreThan16(pos1,realList,sd['旁听人员'])
            that.setData({
              sd: sd,
              next1: parseInt(intro.series)+1,
              pos1:pos1,
              pos2:pos2,
              allTime:allTime,
              intro: intro,
              openid: openid,
              already: already,
              realList: realList,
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
    if(sd.moduleSet.配音%2==1){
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
  // 开放哪些模块
  moduleRelease:function(event){
    // console.log(event)
    var sd = this.data.sd
    var idx = event.currentTarget.dataset.idx
    // console.log(idx,sd.moduleSet,sd.moduleSet[idx])
    sd.moduleSet[idx] += 1
    var allTime = this.wholeTime(sd)
    var that = this
    wx.cloud.callFunction({
      name:'updateSeraDisc',
      data:{
        id:sd._id,
        moduleSet:sd.moduleSet,
      },
      success(res){
        that.setData({
          sd: sd,
          allTime:allTime,
        })
      }
    })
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
    wx.cloud.callFunction({
      name: "updateIntro",
      data: {
        id: intro._id,
        series: intro.series,
      },
      success(res) {
        that.onLoad()
        that.setData({
          name: "",
        })
      }
    })

  },
  // 活动期数删除
  headDelete:function(options){
    var intro = this.data.intro
    var that = this
    intro.series = ""
    wx.cloud.callFunction({
      name:"updateIntro",
      data:{
        id:intro._id,
        series:intro.series,
      },
      success(res){
        that.setData({
          intro:intro,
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
        wx.cloud.callFunction({
          name: "updateSeraDisc",
          data: {
            id: sd._id,
            date: sd.date,
          },
          success(res) {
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
              wx.showToast({
                title: '删除成功',
                success(res){
                  that.setData({
                    sd:sd,
                  })
                }
              })
            }
          })
        }
      }
    })
  },
  // 强迫登录按钮
  letslogin: function (event) {
    var openid = this.data.openid
    var that = this
    db.collection('members').where({'_openid':openid }).get().then(res=>{
      if (res.data.length != 0) {
        var userInfo = res.data[0]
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
        db.collection('members').add({
          data: userInfo,
          success(res) {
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
          }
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
            sd['旁听人员'].push(userInfo)
            wx.cloud.callFunction({
              name:'updateSeraDisc',
              data:{
                id:sd._id,
                '旁听人员': sd['旁听人员'],
              },
              success(res){
                wx.showToast({
                  title: '报名成功',
                  success(res){
                    that.setData({
                      sd: sd,
                      already: 2,
                    })
                  }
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
                  wx.showToast({
                    title: '取消成功',
                    success(res){
                      that.setData({
                        sd: sd,
                        already: 0,
                      })
                    }
                  })
                }
              })
            }
          }
        }
      }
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
    var rList = []
    for(var i in list){
      if(openids.indexOf(list[i]._openid)==-1){
        openids.push(list[i]._openid)
        rList.push(list[i])
      }
    }
    return rList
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
  // 现场职位报名
  applyForIt:function(event){
    var userInfo = this.data.userInfo
    var that = this
    if(!userInfo){
      wx.showToast({
        title: '请登录后重新操作',
        icon:'none',
        duration:1000,
        success(res){
          setTimeout(() => {
            that.letslogin()
          }, 1000);
        }
      })
    }else{
      var idx = event.detail.value
      var sd = this.data.sd
      var pos1 = this.data.pos1
      var myPst = pos1[idx]
      var openid = this.data.openid
      wx.showModal({
        title:'提示',
        content: '确定要担当'+myPst+'吗？',
        showCancel: true,
        success(res){
          if(res.confirm){
            for (var i in sd.roles) {
              if (i == myPst) {
                sd.roles[i] = [userInfo.nickName,userInfo._openid]
              }
            }
            for(var i in pos1){
              if(pos1[i]==myPst){
                pos1.splice(i,1)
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
                '参与人员': sd['参与人员'],
                '旁听人员': sd['旁听人员'],
              },
              success(res){
                wx.showToast({
                  title: '报名成功',
                  success(res){
                    var realList = that.rList(sd['参与人员'])
                    // console.log(realList)
                    that.setData({
                      sd: sd,
                      pos1:pos1,
                      already: 1,
                      realList: realList,
                    })
                  }
                })
              }
            })
          }
        }
      })

    }
  },
  // 现场职位删除
  itemDel: function (options) {
    var idx = options.currentTarget.dataset.value
    var sd = this.data.sd
    var pos1 = this.data.pos1
    var that = this
    var openid = this.data.openid
    wx.showModal({
      title: '提示',
      content: '确定不再担当这个职务？',
      showCancel:true,
      success(res){
        if(res.confirm){
          for (var i in sd.roles) {
            if (i == idx) {
              sd.roles[i] = []
              pos1.push(i)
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
              '参与人员':sd['参与人员'],
            },
            success(res){
              wx.showToast({
                title: '删除成功',
                success(res){
                  var already = that.ifPTCP(sd,openid)
                  var realList = that.rList(sd['参与人员'])
                  that.setData({
                    sd: sd,
                    pos1:pos1,
                    already: already,
                    realList: realList,
                  })
                }
              })
            }
          })
        }
      }
    })
  },
  // 辩论职位报名
  applyForIt2: function (event) {
    var userInfo = this.data.userInfo
    var that = this
    if (!userInfo) {
      wx.showToast({
        title: '请登录后重新操作',
        icon:'none',
        duration:1000,
        success(res){
          setTimeout(() => {
            that.letslogin()
          }, 1000);
        }
      })
    } else {
      var idx = event.detail.value
      var sd = this.data.sd
      var pos2 = this.data.pos2
      var myPst = pos2[idx]
      var openid = this.data.openid
      wx.showModal({
        title:'提示',
        content: '确定要担当'+myPst+'吗？',
        showCancel: true,
        success(res){
          if(res.confirm){
            for (var i in sd.dbtRoles) {
              if (i == myPst) {
                sd.dbtRoles[i] = [userInfo.nickName, userInfo._openid]
              }
            }
            for (var i in pos2) {
              if (pos2[i] == myPst) {
                pos2.splice(i, 1)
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
              name: "updateSeraDisc",
              data: {
                id: sd._id,
                dbtRoles: sd.dbtRoles,
                '参与人员': sd['参与人员'],
                '旁听人员': sd['旁听人员'],
              },
              success(res) {
                wx.showToast({
                  title: '报名成功',
                  success(res) {                    
                    var realList = that.rList(sd['参与人员'])
                    that.setData({
                      sd: sd,
                      pos2: pos2,
                      already:1,
                      realList:realList,
                    })
                  }
                })
              }
            })
          }
        }
      })
    }
  },
  // 辩论职位删除
  itemDel2: function (options) {
    var idx = options.currentTarget.dataset.value
    var sd = this.data.sd
    var pos2 = this.data.pos2
    var that = this
    var openid = this.data.openid
    wx.showModal({
      title: '提示',
      content: '确定不再担当这个职务？',
      showCancel: true,
      success(res) {
        if (res.confirm) {
          for (var i in sd.dbtRoles) {
            if (i == idx) {
              sd.dbtRoles[i] = []
              pos2.push(i)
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
              dbtRoles: sd.dbtRoles,
              '参与人员': sd['参与人员']
            },
            success(res) {
              // console.log(res)
              wx.showToast({
                title: '删除成功',
                success(res) {
                  var already = that.ifPTCP(sd,openid)
                  var realList = that.rList(sd['参与人员'])
                  that.setData({
                    sd: sd,
                    pos2: pos2,
                    already: already,
                    realList: realList,
                  })
                }
              })
            }
          })
        }
      }
    })
  },
  // 点击展开演讲报名
  showSpeechApl:function(event){
    var userInfo = this.data.userInfo
    var that = this
    if(!userInfo){
      wx.showToast({
        title: '请登录后重新操作',
        icon:'none',
        duration:1000,
        success(res){
          setTimeout(() => {
            that.letslogin()
          }, 1000);
        }
      })
    }else{
      var showApl = this.data.showApl
      var spc = event.currentTarget.dataset.spc
      showApl[spc] +=1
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
    var showApl = this.data.showApl
    var that = this
    // console.log(sd[spc])
    sd[spc].push([speechTitle,userInfo.nickName,this.getTime(),userInfo._openid])
    var allTime = this.wholeTime(sd)
    sd['参与人员'].push(userInfo)
    for(var i in sd['旁听人员']){
      if(sd['旁听人员'][i]._openid==openid){
        sd['旁听人员'].splice(i,1)
        break
      }
    }
    wx.cloud.callFunction({
      name:'updateSeraDisc',
      data:{
        id:sd._id,
        '参与人员': sd['参与人员'],
        '旁听人员': sd['旁听人员'],
        '自由演讲': sd['自由演讲'], 
        '演讲训练': sd['演讲训练'], 
        '选题演讲': sd['选题演讲'], 
        '阔步高谈': sd['阔步高谈'], 
        '材料演讲': sd['材料演讲'], 
        '配音游戏': sd['配音游戏'],
      },
      success(res){
        wx.showToast({
          title: '报名成功',
          success(res){
            showApl[spc]=0            
            var realList = that.rList(sd['参与人员'])
            that.setData({
              sd: sd,
              showApl:showApl,
              name: '',
              speechTitle:'请选择',
              allTime:allTime,
              already: 1,
              realList:realList,
            })
          }
        })
      }
    })
  },
  // 演讲删除
  spcDel:function(event){
    var sd = this.data.sd
    var idx = event.currentTarget.dataset.idx
    var spc = event.currentTarget.dataset.spc
    var that = this
    var openid = this.data.openid
    wx.showModal({
      title: '提示',
      content: '真的要删除报名嘛？',
      showCancel:true,
      success(res){
        if(res.confirm){
          sd[spc].splice(idx, 1)
          var allTime = that.wholeTime(sd)
          for(var i in sd['参与人员']){
            if(sd['参与人员'][i]._openid==openid){
              sd['参与人员'].splice(i,1)
              break
            }
          }
          wx.cloud.callFunction({
            name: 'updateSeraDisc',
            data: {
              id: sd._id,
              '参与人员': sd['参与人员'],
              '自由演讲': sd['自由演讲'],
              '演讲训练': sd['演讲训练'],
              '选题演讲': sd['选题演讲'],
              '阔步高谈': sd['阔步高谈'],
              '材料演讲': sd['材料演讲'],
              '配音游戏': sd['配音游戏'],
            },
            success(res) {
              wx.showToast({
                title: '删除成功',
                success(res){
                  var realList = that.rList(sd['参与人员'])
                  that.setData({
                    sd: sd,
                    allTime:allTime,
                    realList:realList,
                  })
                }
              })
            }
          })
        }
      }
    })
  },
  // 大故事点评展开与收起
  addone: function (options) {
    var userInfo = this.data.userInfo
    var that = this
    if(!userInfo){
      wx.showToast({
        title: '请登录后重新操作',
        icon:'none',
        duration:1000,
        success(res){
          setTimeout(() => {
            that.letslogin()
          }, 1000);
        }
      })
    }else{
      var expand = this.data.expand
      expand += 1
      this.setData({
        expand: expand
      })
    }
  },
  // 点击赞字按钮
  applyForAgg: function (event) {
    var vt = this.data.vt
    var myChs = this.data.myChs
    var userInfo = this.userInfo
    var that = this
    vt[0] += 1
    myChs[0] +=1
    wx.showLoading({
      title: '你选择了继续听',
    })
    db.collection('dianping').add({
      data: {
        altitude: 'agg',
        userInfo: userInfo,
      },
      success(res){
        wx.hideLoading()
        that.setData({
          vt: vt,
          myChs: myChs,
          refs: false,
        })
      }
    })
  },
  // 点击踩字按钮
  applyForDis: function (event) {
    var vt = this.data.vt
    var myChs = this.data.myChs
    var userInfo = this.data.userInfo
    var that = this
    vt[1] += 1
    myChs[1] += 1
    wx.showLoading({
      title: '你选择了拒绝听',
    })
    db.collection('dianping').add({
      data: {
        altitude: 'dis',
        userInfo: userInfo,
      },
      success(res) {
        wx.hideLoading()
        that.setData({
          vt: vt,
          myChs: myChs,
          refs: false,
        })
      }
    })
  },
  // 刷新查看所有人评论结果
  applyForRefresh: function (options) {
    var vt = this.data.vt
    var that = this
    wx.showLoading({
      title: '刷新中...',
      success(res){
        that.setData({
          refs: true,
        })
      }
    })
    db.collection('dianping').where({'altitude':'agg'}).count().then(res =>{
      // console.log(res)
      var myagg = res.total
      db.collection('dianping').where({'altitude':'dis'}).count().then(res=>{
        var mydis = res.total
        var vt = [myagg, mydis]
        wx.hideLoading()
        this.setData({
          vt: vt,
        },()=>{
          setTimeout(() => {
            this.setData({
              refs: false,
            })
          }, 5000);
        })
      })
    })
    

  },
  // 将意愿数字清零
  applyForRestore: function (event) {
    this.setData({
      vt:[0,0],
      myChs:[0,0],
      refs:true,
    })
  },
  applyForClearAll: function (event) {
    var that = this
    wx.cloud.callFunction({
      name: 'deleteData',
      success(res) {
        db.collection('dianping').where({ 'altitude':'agg'}).count().then(res=>{
          // console.log(res)
          var myagg = res.total
          db.collection('dianping').where({ 'altitude': 'dis' }).count().then(res => {
            var mydis = res.total
            var vt = [myagg, mydis]
            wx.showToast({
              title: '清零成功',
              success(res){
                that.setData({
                  vt: vt
                })
              }
            })
          })
        })
      }
    })
  },
  // 输入喜欢的演讲编号
  inputEvent1: function (event) {
    this.setData({
      tempNum1: event.detail.value
    })
  },
  // 输入喜欢的辩手编号
  inputEvent2: function (event) {
    this.setData({
      tempNum2: event.detail.value
    })
  },
  // 提交喜欢的演讲和辩手
  submitNumber: function (event) {
    var that = this 
    var t1 = parseInt(this.data.tempNum1)
    var t2 = parseInt(this.data.tempNum2)
    if (Math.round(t1) != t1 || Math.round(t2) != t2 || t1>14 ||t1<1 || t2>8 || t2<1) {
      wx.showToast({
        title: '请正确填写',
        icon: 'none',
        duration: 2000,
      })
    }else{
      wx.showModal({
        content: '确定要提交嘛？',
        showCancel: true,
        title: '提示',
        success(res){
          if(res.confirm){
            db.collection('dianping').add({
              data:{
                'best': [t1, t2]
              },
              success(res){
                wx.showToast({
                  title: '提交成功',
                  icon: 'none',
                  duration: 1000,
                  success(res){
                    that.setData({
                      tempNum1: '',
                      tempNum2: '',
                      name: '',
                      favor: [t1, t2],
                      ifSubmit: true,
                      ifRefresh: false,
                    })
                  }
                })
              }
            })
          }
        } 
      })
    }
  },
  // 刷新查看他人共识
  refreshNumber: function (event) {
    wx.showLoading({
      title: '刷新中。。。',
    })
    db.collection('dianping').where({'best':_.exists(true)}).get().then(res => {
      var result = res.data
      console.log(result)
      var temp = [[],[]]
      var tempA = [[],[]]
      var tempB = [[],[]]
      var bestSPC = []
      var bestDBT = []
      for(var i in result){
        temp[0].push(result[i].best[0])
        temp[1].push(result[i].best[1])
      }
      for(var i in result){
        var x = tempA[0].indexOf(result[i].best[0])
        if(x==-1){
          tempA[0].push(result[i].best[0])
          tempA[1].push(1)
        }else{
          tempA[1][x]+=1
        }
        var y = tempB[0].indexOf(result[i].best[1])
        if(y==-1){
          tempB[0].push(result[i].best[1])
          tempB[1].push(1)
        }else{
          tempB[1][y]+=1
        }
      }
      // console.log(temp)
      // console.log(tempA,tempB)
      for(var i in tempA[0]){
        var a = {}
        a.nb = tempA[0][i]
        a.qt = tempA[1][i]
        bestSPC.push(a)
      }
      for(var i in tempB[0]){
        var a = {}
        a.nb = tempB[0][i]
        a.qt = tempB[1][i]
        bestDBT.push(a)
      }
      // console.log(bestSPC,bestDBT)
      bestSPC.sort(function(a,b){
        return b.qt-a.qt
      })
      bestDBT.sort(function(a,b){
        return b.qt-a.qt
      })
      this.setData({
        bestSPC:bestSPC,
        bestDBT:bestDBT,
        ifRefresh: true,
      },()=>{
        wx.hideLoading()
        setTimeout(() => {
          this.setData({
            ifRefresh: false,
          })
        }, 5000);
      })
      // console.log(bestSPC,bestDBT)
      // var a = 4
      // var b = [[4,3],[2,1]]
      // console.log(b.indexOf(a))
    })
  },
  // 刷新重新进行点评
  clearNumber: function (event) {
    this.setData({
      favor: '',
      groupA: '',
      countA: '',
      groupB: '',
      countB: ''
    })
    wx.cloud.callFunction({
      name: 'deleteData2',
    })
  },
  // 生成演讲清单用于点评
  getSpcData: function (event) {
    var spclist = []
    var sd = this.data.sd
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
    // console.log(spclist)
    this.setData({
      spclist: spclist
    })
  },
  // 生成辩手清单用于点评
  applyForDBT: function (event) {
    var nb = parseInt(event.currentTarget.dataset.value)
    var pst = this.data.positive
    var ngt = this.data.negative
    var dbtlist = []
    var id = this.data.id
    for (var i = 0; i < nb; i++) {
      dbtlist.push([pst[i], 0])
    }
    for (var i = 0; i < nb; i++) {
      dbtlist.push([ngt[i], 0])
    }
    this.setData({
      dbtlist: dbtlist
    })
  },
  // 统计每次结束后的积分情况
  showAward:function(){
    var a = this.data.realList
    var b = this.data.sd['旁听人员']
    var award = a.concat(b)
    var sd = this.data.sd
    var that = this
    for(var i in award){
      award[i].scoreNew = 0
    }
    wx.cloud.callFunction({
      name:'updateSeraDisc',
      data:{
        id:sd._id,
        award:award,
      },
      success(res){
        sd.award = award
        that.setData({
          sd:sd,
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
  //提交分数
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
  //输入奖励分的理由
  awardEvent:function(event){
    var idx = event.currentTarget.dataset.idx
    var awdReason = this.data.awdReason
    awdReason[idx] = event.detail.value
    this.setData({
      awdReason: awdReason,
    })
  },
  //确定奖励分的理由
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
  //删除奖励分的理由
  awardDelete:function(event){
    var idx = event.currentTarget.dataset.idx
    var sd = this.data.sd
    sd.award[idx].awdReason = null
    this.setData({
      sd:sd,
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
  // 测试用，增加某些字段
  addscore:function(){
    db.collection('members').count().then(res=>{
      var qtt = res.total
      // console.log(res,qtt)
      for(var i = 0; i<qtt; i++){
        db.collection('members').skip(i).limit(1).get().then(res=>{
          console.log(res.data[0])
          var scoreNew = res.data[0].scoreNew
          console.log(scoreNew)
          if(!scoreNew){
            wx.cloud.callFunction({
              name:'updateUserInfo',
              data:{
                id: res.data[0]._id,
                scoreNew: 0,
              },
              success(res){
                console.log('成功')
              }

            })
          }
        })
      }
    })
  },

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
        function stc3(a,b){
          return b['nickName'].localeCompare(a['nickName'], 'zh-CN')
        }
        sd.award.push(allUsers[idx])
        sd.award.sort(stc3)
        that.setData({
          sd:sd,
        })
        
      },
    })
  },
  // 结束本次活动
  stat:function(){
    var sd = this.data.sd
    var intro = this.data.intro
    var allUsers = this.data.allUsers
    var award_rvs = sd.award.concat()
    var that = this
    // console.log(award_rvs)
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
            // console.log(awardFinal[j].awdReason,sd.award[i].awdReason)
            // break
          }else if(j==awardFinal.length-1){
            awardFinal.push(sd.award[i])
          }
        }
      }
    }
    sd.award=award_rvs
    // console.log(sd.award)
    // console.log(awardFinal)
    wx.showModal({
      content: '确实要结束本话吗？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          intro.series = parseInt(intro.series)+1
          wx.cloud.callFunction({
            name: 'updateIntro',
            data: {
              id: intro._id,
              series: intro.series
            },
            success(res){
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
                    })
                  }
                }
              }
              wx.cloud.callFunction({
                name:'updateSeraDisc',
                data: {
                  id: sd._id,
                  award: sd.award,
                  awardFinal: awardFinal,
                  site: intro.attention[1],
                  time: intro.attention[0]
                },
                success(res){
                  wx.showToast({
                    title: '更新成功！',
                  })
                  that.setData({
                    intro:intro,
                  })
                  that.onLoad()
                },
                fail(res){
                  wx.showToast({
                    title: '更新失败',
                  })
                }
              })
            }
          })
        }
      },
    })
  }
})