const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
var util2 = require('../../utils/util2.js')
var util3 = require('../../utils/util3.js')
const _ = db.command
Page({
  
  data: {
    showApl: { '嘉宾分享': 0, '即兴演讲': 0, '备稿演讲': 0, '后台操作':1},
    ysm:'cloud://seradisccloud-100-4oka3.7365-seradisccloud-100-4oka3-1300058667/LEP/封面1-简.jpg',
    bkurl:'https://7365-seradisccloud-100-4oka3-1300058667.tcb.qcloud.la/header02.png',
    chsStatus:false,
  },
  onLoad: function (res) {
    var that = this
    var userInfo = wx.getStorageSync('userInfo')
    wx.cloud.callFunction({
      name: "login",
      success: res => {
        app.globalData.openid = res.result.openid
        var openid = res.result.openid
        that.getCurrentList()
        that.setData({
          openid:openid,
          userInfo:userInfo,
        })
      }
    })
  },
  // 获取最新列表
  getCurrentList:function(){
    db.collection('xBasicInfo').get().then(res => {
    //   console.log(res)
      var intro = res.data[0]
      var edu = res.data[1]
      var h1 = intro.series + 1
      // app.globalData.series = h1
      db.collection('xRegularM').where({
        h1:h1,
      }).get().then(res=>{
        var sd = res.data[0]
        var allRoler = this.roleTakerNR(sd)
        sd.allRoler = allRoler
        sd.allTime = this.allTimeCal(sd)
        this.setData({
          sd:sd,
          intro:intro,
          edu:edu,
        })
      })
    })
  },
  // 进入下一场
  nextOne:function(e){
    var sign = e.currentTarget.dataset.sign
    var intro = this.data.intro
    var that = this
    if(sign =='next'){
      var series = intro.series + 1
      wx.showModal({
        title: '提示',
        content: '确定本场活动已经完结了吗？',
        complete: (res) => {
          if (res.confirm) {
            wx.showLoading({
              title: '切换中...',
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
                  title: '切换成功！',
                })
                that.getCurrentList(series)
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
    }else{
      var series = intro.series - 1
      wx.showModal({
        title: '提示',
        content: '进入上一场？',
        complete: (res) => {
          if (res.confirm) {
            wx.showLoading({
              title: '切换中...',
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
                  title: '切换成功！',
                })
                that.getCurrentList(series)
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
    }
  },
  // 时间总长计算
  allTimeCal:function(sd){
    var allItem = Object.assign({},sd.aGS,sd.bHT,sd.cGE,sd.dPS,sd.eST)
    var allTime = 0
    // console.log(allItem)
    for(var i in allItem){
      // console.log(allItem[i].time)
      if(allItem[i].status%2==1){
        allTime += parseInt(allItem[i].time)
        allTime += 1
      }
    }
    return allTime-34
  },
  //切换语言
  changeLang:function(e){
    // var userInfo = this.data.userInfo
    // if(userInfo._openid=='oEsN75XzWjhqdxK1ynlXtToFv4s8'){

    // }
    wx.showLoading({
      title: 'ing...',
    })
    var that = this
    var sd = this.data.sd
    // console.log(sd)
    sd.eng = (sd.eng+1)%2
    wx.cloud.callFunction({
      name:'updateXRM',
      data:{
        id:sd._id,
        eng:sd.eng,
      },
      success(res){
        wx.hideLoading()
        that.setData({
          sd:sd,
        })
      },
      fail(res){
        wx.hideLoading()
        that.setData({
          sd:sd,
        })
      }
    })
  },
  // 输入主题
  inputTopic:function(e){
    // console.log(e.detail.value)
    this.setData({
      topicCnt:e.detail.value
    })
  },
  // 确定主题
  cfmTopic:function(e){
    var sd = this.data.sd
    var topicCnt = this.data.topicCnt
    var that = this
    sd.att.topic[2] = topicCnt
    wx.showLoading({
      title: '上传中...',
    })
    wx.cloud.callFunction({
      name:'updateXRM',
      data:{
        id:sd._id,
        att:sd.att
      },
      success(res){
        wx.hideLoading()
        wx.showToast({
          title: '输入成功',
        })
        that.setData({
          sd:sd
        })
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '输入失败！',
        })
      }
    })
  },
  // 删除主题
  delTopic:function(e){
    var sd = this.data.sd
    var that = this
    sd.att.topic[2] = ''
    wx.showLoading({
      title: '删除中...',
    })
    wx.cloud.callFunction({
      name:'updateXRM',
      data:{
        id:sd._id,
        att:sd.att
      },
      success(res){
        wx.hideLoading()
        wx.showToast({
          title: '删除成功',
        })
        that.setData({
          sd:sd
        })
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '删除失败！',
        })
      }
    })
  },
  // 暂停某个角色
  suspendRoles:function(e){ 
    // console.log('暂停启动')
    var userInfo = this.data.userInfo
    var intro = this.data.intro
    if(userInfo._openid=='oEsN75XzWjhqdxK1ynlXtToFv4s8'||userInfo._openid==intro.officer){
      var cate = e.currentTarget.dataset.cate
      var phase = e.currentTarget.dataset.phase
      var sd = this.data.sd
      sd[cate][phase].status+=1
      sd.allTime = this.allTimeCal(sd)
      var that = this
      // console.log(sd[cate][phase].status)
      wx.showModal({
        content: '确定切换状态吗？',
        showCancel: true,
        title: '提示',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '修改中...',
            })
            wx.cloud.callFunction({
              name:'updateXRM',
              data:{
                id:sd._id,
                [cate]:sd[cate],
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '修改成功！',
                })
                that.setData({
                  sd:sd,
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '修改失败',
                  icon:'none',
                })
              }
            })
          }
        },
      })
    }else{
      wx.showToast({
        title: '你没有切换权限',
      })
    }

  },
  // 跳转到申请角色页面
  navToApply:function(e){
    var cate = e.currentTarget.dataset.cate
    var phase = e.currentTarget.dataset.phase
    var sd = this.data.sd
    var userInfo = this.data.userInfo
    if(cate=='obs'){
      var ptPermit = true
      for(var i in sd.allRoler){
        if(sd.allRoler[i][2]==userInfo._openid){
          wx.showToast({
            title: '您已报名角色',
          })
          ptPermit = false
          break
        }
      }
      if(ptPermit){
        wx.navigateTo({
          url: '/pages/119_fillup/fillup2?cate='+cate+'&phase='+phase+'&userID='+userInfo._id,
        })
      }
    }else{
      db.collection('xRegularM').doc(sd._id).get().then(res=>{
        // console.log(res)
        var mySD = res.data
        if(mySD[cate][phase].taker==undefined||mySD[cate][phase].taker.nickName.length==0){
          wx.navigateTo({
            url: '/pages/119_fillup/fillup2?cate='+cate+'&phase='+phase+'&userID='+userInfo._id,
          })
        }else{
          wx.showToast({
            title: '此角色已经被占',
          })
          this.setData({
            sd:mySD,
          })
        }
      })
    }
  },
  // 跳转到申请角色页面
  navToApplyA:function(e){
    var cate = e.currentTarget.dataset.cate
    var phase = e.currentTarget.dataset.phase
    var sd = this.data.sd
    var userInfo = this.data.userInfo
    if(cate=='obs'){
      var ptPermit = true
      for(var i in sd.allRoler){
        if(sd.allRoler[i][2]==userInfo._openid){
          wx.showToast({
            title: '您已报名角色',
          })
          ptPermit = false
          break
        }
      }
      if(ptPermit){
        wx.navigateTo({
          url: '/pages/119_fillup/fillup?cate='+cate+'&phase='+phase+'&userID='+userInfo._id,
        })
      }
    }else{
      db.collection('xRegularM').doc(sd._id).get().then(res=>{
        // console.log(res)
        var mySD = res.data
        if(mySD[cate][phase].taker==undefined||mySD[cate][phase].taker.nickName.length==0){
          wx.navigateTo({
            url: '/pages/119_fillup/fillup?cate='+cate+'&phase='+phase+'&userID='+userInfo._id,
          })
        }else{
          wx.showToast({
            title: '此角色已经被占',
          })
          this.setData({
            sd:mySD,
          })
        }
      })
    }
  },

  // 开放哪些模块
  moduleRelease:function(e){
    var openid = this.data.openid
    var intro = this.data.intro
    if(openid=='oEsN75XzWjhqdxK1ynlXtToFv4s8'||openid==intro.officer)
    var sd = this.data.sd
    var that = this
    var idx = e.currentTarget.dataset.idx
    sd.moduleSet[idx][2]+=1
    console.log('我被长按了',idx)
    wx.showLoading({
      title: '状态切换中...',
    })
    wx.cloud.callFunction({
      name:'updateXRM',
      data:{
        id:sd._id,
        moduleSet:sd.moduleSet,
      },
      success(res){
        wx.hideLoading()
        wx.showToast({
          title: '切换成功',
        })
        that.setData({
          sd:sd,
        })
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '切换失败',
          icon: 'none'
        })
      }
    })

  },
  // 取消申请
  delApl:function(e){
    var that = this
    var h1 = this.data.intro.series
    var openid = this.data.openid
    wx.showModal({
      content: '确实要取消角色吗？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '删除中...',
          })
          var cate = e.currentTarget.dataset.cate
          var phase = e.currentTarget.dataset.phase
          var sd = that.data.sd
          // console.log(cate)
          delete sd[cate][phase].taker
          if(cate=='dPS'){
            delete sd[cate][phase].myProject
            delete sd[cate][phase].mySPCName
          }
          wx.cloud.callFunction({
            name:'updateXRM',
            data:{
							id:sd._id,
							type: 'del',
							[cate]:sd[cate],
              fName:cate,
            },
            success(res){
							// console.log(res)
              wx.hideLoading()
              wx.showToast({
                title: '删除成功',
              })
              // console.log(res)
              sd.allRoler = that.roleTakerNR(sd)
              sd.allTime = that.allTimeCal(sd)
              that.setData({
                sd:sd,
              })
            },
            fail(res){
              console.log(res)
              wx.hideLoading()
              wx.showToast({
                title: '删除失败',
                icon:'none',
              })
            }
          })
        }
      }
    })
  },
  // 模块介绍
  mrxxx:function(e){
    console.log('我被短按了')
  },
  // 角色担当无重复人员筛选
  roleTakerNR:function(e){
    var x = {}
    var psie = e.dPS.concat(e.dIE)
    var allPeople = Object.assign(x,e.aGS,e.bHT,e.cGE,psie,e.eST,e.fBT)
    // console.log(allPeople)
    var allRoler = []
    for(var i in allPeople){
      var a = allPeople[i].taker
      if(a!=undefined&&a.openid.length!=0){
        for(var j in allRoler){
          var x = 0
          if(allPeople[i].taker.openid==allRoler[j][0]){
            x = 0
            break
          }else{
            x+=1
          }
        }
        if(x){
          allRoler.push([allPeople[i].taker.openid,allPeople[i].taker.avatarUrl,allPeople[i].taker.tmInfo.name])
        }
      }
    }
    // console.log(allRoler)
    return allRoler
  },
  test:function(e){
    var sd = this.data.sd
    this.roleTakerNR(sd)
  },

  // 获取当前时间
  getTime: function(e){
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
  // 获取当前时间的时间戳
  getTime3:function(e){
    var time = Date.now()
    return time
  },
  // 获取某时间的标准格式
  getTime4:function(e){
    var time = util2.formatTime(new Date(e));
    // console.log(time)
    return time
  },  
  // 旁听申请
  applyForPT: function(event){
    var userInfo = this.data.userInfo
    var that = this
    wx.navigateTo({
      url: '/pages/119_fillup/fillup2?role=旁听',
    })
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
                name:'updateXRM',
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
  // 调整备稿数量
  adjustPS:function(e){
    var adj = e.currentTarget.dataset.adj
    var sd = this.data.sd
    var that = this
    wx.showModal({
      title: '提示',
      content: '真的要'+adj+'备稿吗？',
      complete: (res) => {
        if (res.confirm) {
          console.log(adj)
          var dPS = sd.dPS
          var dIE = sd.dIE
          if(adj=='增加'){
            sd.dPS.push({"name":["备稿演讲","PS"],"score":-12,"status":1,"time":15})
            sd.dIE.push({"name":["个体评估","IE"],"score":3,"status":1})
          }else if(adj=='减少'){
            sd.dPS.pop()
            sd.dIE.pop()
          }
          wx.showLoading({
            title: '增减中...',
          })
          wx.cloud.callFunction({
            name:'updateXRM',
            data:{
              id:sd._id,
              dPS:sd.dPS,
              dIE:sd.dIE,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '操作成功',
              })
              that.setData({
                sd:sd
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '操作失败',
              })
            }
          })
        }
      }
    })
  },
  // 调整单人时长
  adjustPSTime:function(e){
    var adj = e.currentTarget.dataset.adj
    var sd = this.data.sd
    var that = this
    wx.showModal({
      title: '提示',
      content: '真的要'+adj+'单篇时长吗？',
      complete: (res) => {
        if (res.confirm) {
          console.log(adj)
          var dPS = sd.dPS
          var time = dPS[0].time
          if(adj=='增加'){
            time+=1
          }else if(adj=='减少'){
            time-=1
          }
          for(var i in dPS){
            dPS[i].time=time
          }
          wx.showLoading({
            title: '增减中...',
          })
          wx.cloud.callFunction({
            name:'updateXRM',
            data:{
              id:sd._id,
              dPS:sd.dPS,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '操作成功',
              })
              that.setData({
                sd:sd
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '操作失败',
              })
            }
          })
        }
      }
    })
  },  
  // 增加x数量
  addOneX:function(e){
    var tnx = e.currentTarget.dataset.tnx
    var sd = this.data.sd
    if(!sd.dPS[tnx].mySPCName){
      wx.showToast({
        title: '还没填写Pathway',
      })
    }else{
      var a = sd.dPS[tnx].myProject.pi.slice(0,4)
      var x = sd.dPS[tnx].myProject.pi.slice(4)
      // console.log(a,x)
      if(x=='x'){
        sd.dPS[tnx].myProject.pi=a+'1'
      }else{
        sd.dPS[tnx].myProject.pi=a+(parseInt(x)+1)
      }
      console.log(sd.dPS[tnx].myProject.pi)
      this.setData({
        sd:sd,
      })
    }
  },
  // 减少x数量
  minOneX:function(e){
    var tnx = e.currentTarget.dataset.tnx
    var sd = this.data.sd
    if(!sd.dPS[tnx].mySPCName){
      wx.showToast({
        title: '还没填写Pathway',
      })
    }else{
      var a = sd.dPS[tnx].myProject.pi.slice(0,4)
      var x = sd.dPS[tnx].myProject.pi.slice(4)
      // console.log(a,x)
      if(x==1){
        wx.showToast({
          title: '不能再减了！',
        })
      }else{
        sd.dPS[tnx].myProject.pi=a+(parseInt(x)-1)
      }
      this.setData({
        sd:sd,
      })
    }
  },
  // 提交数量
  confirmOneX:function(e){
    var sd = this.data.sd
    var that = this
    var tnx = e.currentTarget.dataset.tnx
    if(!sd.dPS[tnx].mySPCName){
      wx.showToast({
        title: '还没填写Pathway',
      })
    }else{
      wx.showModal({
        title: '提示',
        content: '确定数字了吗？',
        complete: (res) => {
          if (res.confirm) {
            wx.showLoading({
              title: '上传中...',
            })
            wx.cloud.callFunction({
              name:'updateXRM',
              data:{
                id:sd._id,
                dPS:sd.dPS,
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '提交成功',
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '提交失败',
                })
              }
            })
          }
        }
      })
    }

  },
  timerColor:function(e){
    wx.navigateTo({
      url: '/pages/timersplate',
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
      name:'updateSeraDisc5',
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
  showAwardLEP:function(e){
    var that = this
    wx.showModal({
      title: '提示',
      content: '确定要刷新金币归属吗？',
      complete: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '读取中...',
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
              var sd = that.data.sd
              var psie = {}
              for(var i in sd.dIE){
                var x = 'ie'
                x+=(parseInt(i)+1)
                psie[x]=sd.dIE[i]
              }
              for(var i in sd.dPS){
                var y = 'ps'
                y+=(parseInt(i)+1)
                psie[y]=sd.dPS[i]
              }
              // console.log(psie)
              var allRs = Object.assign({},psie,sd.bHT,sd.cGE,sd.eST,sd.fBT)
              for(var i in allRs){
                if(allRs[i].status%2==1&&allRs[i].taker!=undefined){
                  console.log(allRs[i].name[0])
                  for(var j in allLEPer){
                    if(allLEPer[j].scoreNew==undefined){
                      allLEPer[j]['scoreNew']=allRs[i].score
                    }
                    else{
                      console.log(allLEPer[j].scoreNew)
                      allLEPer[j].scoreNew+=allRs[i].score
                    }
                  }
                }
              }
              allLEPer[2].scoreNew=5
              console.log(allLEPer,allRs)
              var awardReason = []
              that.setData({
                allLEPer:allLEPer,
                allRs:allRs,
                awardReason:awardReason,
              })
              wx.hideLoading()
            }
          })
        }
      }
    })
  },
  // 增减分数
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
    console.log(idx)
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

  testScore:function(e){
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
          wx.showLoading({
            title: allLEPer[i].lep+'号正在更新...',
          })
          wx.cloud.callFunction({
            name:'updateUserInfo',
            data:{
              id:allLEPer[i]._id,
              scoreTest:allLEPer[i].score,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: allLEPer[i].lep+'号更新完毕',
              })
            }
          })
        }
      }
    })

  },

  // 登录后组件更新
  onMyEvent:function(e){
    // console.log(e)
    this.setData({
      userInfo:e.detail.userInfo,
    })
  },  
  onShow: function (res) {
    this.getCurrentList()

  },
  onShareAppMessage: function () {
  },
})