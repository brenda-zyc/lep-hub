const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({
  data: {
    ruleSwitch: true,
    playerSwitch: false,
    plusNew: false,
    minusOld: false,
    season:['Q1','Q2','Q3','Q4'],
    rankIndex:[0,0],
    itemInfo4:{name:'',unit:'',tar:'',note:''},
    specialFont:'`!@#$%^&*()_+={}|[]\;:",./<>?~`~！￥……（）—【】{}；’：“《》，。、？·',
    showAll:true,
  }, 
  // 本页小程序是通过onShow进行载入的
  onLoad: function (options) {
    // var a = "A组"
    // var b = ["B组","A组"]
    // console.log(b.indexOf(a))
  },
  isAdmin:function(e){

  },
  // 自动排序函数，获得排名后恢复id排序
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
  // 展开个人条目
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
  // Flag个人排序，无myFlag版
  indexIt:function(e){
    wx.showLoading({
      title: '排序中...',
    })
    var rankIndex = this.data.rankIndex
    var a = e.currentTarget.dataset.a
    var allFlag = this.data.allFlag
    var thisMoment = this.getTime3()
    if(a=='ind'){
      if(rankIndex[0]%2==0){
        allFlag.sort(this.compareInt1('finish',2))
      }else{
        allFlag.sort(this.compareInt2('finish',2))
      }
      rankIndex[0]+=1
      rankIndex[1]=0
    }else if(a=='edt'){
      if(rankIndex[1]%2==0){ 
        allFlag.sort(this.compareInt1('zEdit',0))
      }else{
      allFlag.sort(this.compareInt2('zEdit',0))
      }
      rankIndex[1]+=1
      rankIndex[0]=0
    }
    var myColor = this.colorIndi(allFlag,thisMoment)
    var allColor = this.colorAll(allFlag,thisMoment)
    this.setData({
      allFlag:allFlag,
      rankIndex:rankIndex,
      myColor:myColor,
      allColor:allColor,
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
  compareInt2:function(property,n){
    if(property=='zEdit'){
      return function(a,b){
        var value1 = a[property][n][0];
        var value2 = b[property][n][0];
        return value1 - value2;
      }
    }else{
      return function(a,b){
        var value1 = a[property][n];
        var value2 = b[property][n];
        return value1 - value2;
      }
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
  // 生成所有人员的待编辑列表
  tbeAllCreate:function(allFlag){
    var tbeAll = this.data.tbeAll
    var now = this.getTime3()
    var q0 = this.data.qxStamp.q0
    var d1 = this.data.qxStamp.d1
    // console.log(tbeAll)
    if(tbeAll||tbeAll!=undefined){
      for(var h in allFlag){
        var myFlag = allFlag[h]
        for(var i in myFlag.flag){
          var x = myFlag.flag[i].zEdit[0][0]
          var y = parseInt((x-q0)/d1)
          var unlock = q0+d1*(y+1)
          if(now>unlock){
            tbeAll[h][i][0]=false
          }else{
            tbeAll[h][i][0]=true
          }
          // console.log('不是第一次申请')
        }
      }
    }else{
      tbeAll = []
      for(var h in allFlag){
        tbeAll[h] = []
        var myFlag = allFlag[h]
        for(var i in myFlag.flag){
          // console.log(myFlag.flag[i].zEdit)
          var x = myFlag.flag[i].zEdit[0][0]
          var y = parseInt((x-q0)/d1)
          var unlock = q0+d1*(y+1)
          if(now>unlock){
            tbeAll[h].push([false,false])
          }else{
            tbeAll[h].push([true,false])
          }
        }
      }
    }
    return tbeAll
  },  
  // 所有人的总完成度，无myFlag版
  rateEBD:function(e){
    // console.log(e.length)
    var x = 0 
    for(var i in e){
      x+=e[i].finish[2]
    }
    var y = (x/(e.length)).toFixed(1)
    var z = parseInt(y)
    return [y,z]
  },
  // 个人的完成度
  rateSNG:function(myFlag,phrase){
    var x = 0
    var thisP = phrase.thisP
    var total = phrase.P1+phrase.P2+phrase.P3+phrase.P4
    // console.log(thisP,total)
    for(var i in myFlag.flag){
      x+=myFlag.flag[i].rate
    }
    var y = (x/myFlag.flag.length).toFixed(1)
    var a = 0
    if(thisP=='P1'||thisP=='P2'){
      var tgt = (phrase.P1+phrase.P2)/total*100
      for(var i in myFlag.flag){
        var tempA = myFlag.flag[i].rate/tgt
        console.log(myFlag.flag[i].rate,tgt)
        if(tempA>=1){
          a+=1
        }else{
          a+=tempA
        }
      }
    }else{
      var tgt = (phrase.P1+phrase.P2+phrase.P3)/total*100
      for(var i in myFlag.flag){
        var tempA = myFlag.flag[i].rate/tgt
        if(tempA>=1){
          a+=1
        }else{
          a+=tempA
        }
      }
    }
    // console.log(tgt,a)
    var y = (x/myFlag.flag.length).toFixed(1)
    var z = (a*100/myFlag.flag.length).toFixed(1)
    var finish = [y,parseInt(y),x/myFlag.flag.length,z,parseInt(z),a/myFlag.flag.length]
    return finish
  },
  // 个人首页的完成度涂色
  colorIndi:function(e,f){
    var myColor = []
    for(var i in e){
      // console.log(e[i],e[i].zEdit)
      if(!e[i].zEdit||e[i].zEdit==undefined||e[i].zEdit.length==0){
        var a = f
      }else{
        var a = (f - e[i].zEdit[0][0])/1000/3600/24
      }
      // console.log(f,a)
      if(a<=1){
        myColor.push('blue')
        // console.log(a)
      }else if(a>1&&a<=7){
        myColor.push('blueviolet')
        // console.log(a)
      }else if(a>7&&a<=30){
        myColor.push('orange')
        // console.log(a)
      }else{
        myColor.push('red')
        // console.log(a)
      }
    }
    return myColor
  },
  // 全体页的完成度涂色
  colorAll:function(e,f){
    var allColor = []
    for(var i in e){
      // console.log(e[i].nickName)
      var myColor = this.colorIndi(e[i].flag,f)
      // console.log(myColor)
      allColor.push(myColor)
    }
    return allColor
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
  // 进度推进
  plusOne:function(e){
    var tbeAll = this.data.tbeAll
    var sidx = e.currentTarget.dataset.sidx
    var idx = e.currentTarget.dataset.idx
    tbeAll[idx][sidx][0] = true
    this.setData({
      protect2k:true,
      tbeAll: tbeAll,
    },()=>{
      var that = this
      var thisMoment = this.getTime3()
      var myFlag = this.data.myFlag
      var allFlag = this.data.allFlag
      var fidx = this.whichSeason(thisMoment)
      var qxStamp = this.data.qxStamp
      var time = [thisMoment,this.getTime()]
      var myData = this.data.myData
      if(fidx!=-1){
        wx.showModal({
          content: '推进进度？',
          showCancel: true,
          title: '提示',
          success(res){
            if(res.confirm){
              wx.showLoading({
                title: '上传中...',
              })
              allFlag[idx].flag[sidx].ssn[fidx] += 1
              var now = 0
              for(var i in allFlag[idx].flag[sidx].ssn){
                now+=allFlag[idx].flag[sidx].ssn[i]
              }
              allFlag[idx].flag[sidx].now = now
              var rate = parseInt(now/allFlag[idx].flag[sidx].tar*100)
              if(rate>100){
                rate=100
              }
              allFlag[idx].flag[sidx].rate = rate
              // var finish = 0
              // var x = 0
              // for(var i in allFlag[idx].flag){
              //   x+=allFlag[idx].flag[i].rate
              // }
              // var y = (x/allFlag[idx].flag.length).toFixed(1)
              // allFlag[idx].finish = [y,parseInt(y),x/allFlag[idx].flag.length]
              allFlag[idx].finish = that.rateSNG(allFlag[idx],myData.phrase)
              allFlag[idx].flag[sidx].zEdit.unshift(time)
              allFlag[idx].zEdit.unshift(time)
              wx.cloud.callFunction({
                name:'updateHobbyGroup',
                data:{
                  id:allFlag[idx]._id,
                  finish:allFlag[idx].finish,
                  flag:allFlag[idx].flag,
                  zEdit:allFlag[idx].zEdit,
                },
                success(res){
                  var rateAll = that.rateEBD(allFlag)
                  allFlag = that.autoIndex(allFlag)
                  var myColor = that.colorIndi(allFlag,thisMoment)
                  var allColor = that.colorAll(allFlag,thisMoment)
                  that.setData({
                    allFlag:allFlag,
                    rateAll:rateAll,
                    myColor:myColor,
                    allColor:allColor,
                    name:'',
                  },()=>{
                    wx.hideLoading()
                    wx.showToast({
                      title: '上传成功！',
                    })
                  })
                },
                fail(res){
                  that.setData({
                    name:'',
                  },()=>{
                    wx.hideLoading()
                    wx.showToast({
                      title: '上传失败！',
                      icon: 'none'
                    })
                  })
                },
                complete(res){
                  that.setData({
                    protect2k:false
                  })
                }
              })
            }else{
              tbeAll[idx][sidx][0] = false
              that.setData({
                protect2k:false,
                tbeAll: tbeAll,
              })
            }
          }
        })
      }else{
        wx.showToast({
          title: '拔旗2023结束了！',
        })
      }
    })
  },
  // 进度撤销
  minusOne:function(e){
    var tbeAll = this.data.tbeAll
    var sidx = e.currentTarget.dataset.sidx
    var idx = e.currentTarget.dataset.idx
    tbeAll[idx][sidx][0] = false
    this.setData({
      protect2k:true,
      tbeAll: tbeAll,
    },()=>{
      var that = this
      var thisMoment = this.getTime3()
      var allFlag = this.data.allFlag
      var myData = this.data.myData
      var fidx = this.whichSeason(allFlag[idx].flag[sidx].zEdit[0][0])
      if(fidx!=-1){
        wx.showModal({
          content: '撤销进度？',
          showCancel: true,
          title: '提示',
          success(res){
            if(res.confirm){
              wx.showLoading({
                title: '上传中...',
              })
              allFlag[idx].flag[sidx].ssn[fidx] -= 1
              var now = 0
              for(var i in allFlag[idx].flag[sidx].ssn){
                now+=allFlag[idx].flag[sidx].ssn[i]
              }
              allFlag[idx].flag[sidx].now = now
              var rate = parseInt(now/allFlag[idx].flag[sidx].tar*100)
              if(rate>100){
                rate=100
              }
              allFlag[idx].flag[sidx].rate = rate
              // var finish = 0
              // var x = 0
              // for(var i in allFlag[idx].flag){
              //   x+=allFlag[idx].flag[i].rate
              // }
              // var y = (x/allFlag[idx].flag.length).toFixed(1)
              // allFlag[idx].finish = [y,parseInt(y),x/allFlag[idx].flag.length]
              allFlag[idx].finish = that.rateSNG(allFlag[idx],myData.phrase)
              var thisRecall = allFlag[idx].flag[sidx].zEdit.splice(0,1)[0]
              var tobeDel = 0
              for(var j in allFlag[idx].zEdit){
                if(allFlag[idx].zEdit[j][0]==thisRecall[0]){
                  tobeDel = j
                  break
                }
              }
              allFlag[idx].zEdit.splice(tobeDel,1)
              wx.cloud.callFunction({
                name:'updateHobbyGroup',
                data:{
                  id:allFlag[idx]._id,
                  finish:allFlag[idx].finish,
                  flag:allFlag[idx].flag,
                  zEdit:allFlag[idx].zEdit,
                },
                success(res){
                  var rateAll = that.rateEBD(allFlag)
                  allFlag = that.autoIndex(allFlag)
                  var myColor = that.colorIndi(allFlag,thisMoment)
                  var allColor = that.colorAll(allFlag,thisMoment)
                  that.setData({
                    allFlag:allFlag,
                    rateAll:rateAll,
                    myColor:myColor,
                    allColor:allColor,
                    name:'',
                  },()=>{
                    wx.hideLoading()
                    wx.showToast({
                      title: '上传成功！',
                    })
                  })
                },
                fail(res){
                  that.setData({
                    name:'',
                  },()=>{
                    wx.hideLoading()
                    wx.showToast({
                      title: '上传失败！',
                      icon: 'none'
                    })
                  })
                },
                complete(res){
                  that.setData({
                    protect2k:false,
                  })
                }
              })
            }else{
              tbeAll[idx][sidx][0] = true
              that.setData({
                protect2k:false,
                tbeAll: tbeAll,
              })  
            }
          }
        })
      }else{
        wx.showToast({
          title: '拔旗2023结束了！',
        })
      }
    })
  },
  // 目前处在哪个季度？
  whichSeason:function(x){
    var qxStamp = this.data.qxStamp
    var fidx = 0
    if(x<qxStamp.q2&&x>qxStamp.q1){
      fidx = 1
    }else if(x<qxStamp.q3&&x>qxStamp.q2){
      fidx = 2
    }else if(x<qxStamp.q4&&x>qxStamp.q3){
      fidx = 3
    }else if(x>qxStamp.q4){
      fidx = -1
    }
    return fidx
  },
  showHistory:function(e){
    var sidx = e.currentTarget.dataset.sidx
    var idx = e.currentTarget.dataset.idx
    console.log(idx,sidx)
    var tbeAll = this.data.tbeAll
    console.log(tbeAll[idx],tbeAll[idx][sidx])
    tbeAll[idx][sidx][1] = !tbeAll[idx][sidx][1]
    this.setData({
      tbeAll:tbeAll
    })
  },
  teamClassify:function(allFlag){
    var teamName = []
    var teamList = {}
    // console.log(teamName.indexOf('A组'))
    for(var i in allFlag){
      // console.log(allFlag[i].team)
      var a = allFlag[i].team
      if(teamName.indexOf(a)==-1){
        // console.log('不存在')
        teamName.push(a)
        teamList[a]=[allFlag[i]]
      }else{
        // console.log('存在')
        teamList[a].push(allFlag[i])
      }
    }
    var teamRate = {}
    for(var j in teamList){
      var b = teamList[j]
      var rate = 0
      for(var k in b){
        rate+=b[k].finish[2]
      }
      // console.log(b.length)
      rate = (rate/(b.length)).toFixed(1)
      // console.log(rate)
      teamRate[j]=rate
    }
    // console.log(teamRate)
    // console.log(teamList)
    return [teamRate,teamList]
  },
  showTeamRes:function(e){
    var oldAbc = this.data.abc
    var showAll = this.data.showAll
    var abc = e.currentTarget.dataset.abc
    var allFlag = this.data.allFlag
    for(var i in allFlag){
      allFlag[i].show=true
    }
    if(oldAbc==abc){
      this.setData({
        allFlag:allFlag,
        abc:'all',
      })
    }else{
      for(var j in allFlag){
        if(allFlag[j].team!=abc){
          allFlag[j].show=false
        }
      }
      this.setData({
        allFlag:allFlag,
        abc:abc,
      })
    }
  },
  // 进阶组特别版allFlag，不含myFlag
  onShow: function () {
    var userInfo = wx.getStorageSync('userInfo')
    var openid = userInfo._openid
    var that = this
    var thisMoment = this.getTime3()
    db.collection('xBasicInfo').get().then(res=>{
      var basicInfo = res.data[0]
      var yearBgn = (basicInfo.year-1)+'-12-31'
      var yearCls = basicInfo.year+"-12-31"
      var aaa = new Date(yearBgn)
      var bbb = new Date(yearCls)
      var rop = Math.round((thisMoment-aaa)/(bbb-aaa)*100)
      // console.log(rop)
      var season = this.data.season
      var year = basicInfo.year
      wx.showLoading({
        title: '加载中...',
      })
      db.collection('hobbyGroup').where({
        name:"拔旗小组",
        year:year
      }).get().then(res=>{
        var myData = res.data[0]
        var isAdmin = false
        for(var i in myData.admins){
          if(myData.admins[i][1]==openid){
            isAdmin = true
          }
        }
        if(myData.phrase.thisP == 'P2' || myData.thisP == 'P1'){
          var checkRate = 77
        }else if(myData.phrase.thisP == 'P3'){
          var checkRate = 87
        }else if(myData.phrase.thisP == 'P4'){
          var checkRate = 97
        }
        console.log(checkRate)
        this.setData({
          myData: myData,
          qxStamp: myData.qxStamp,
          isAdmin:isAdmin,
          checkRate: checkRate,
        })
        wx.cloud.callFunction({
          name:'getFlag',
          data:{
            year:year,
            advance:true,
          },
          success(res){
            var allFlag = res.result.data
            allFlag= that.autoIndex(allFlag)
            var showFlag = []
            for(var i in allFlag){
              showFlag.push(0)
            }
            var teamRate = that.teamClassify(allFlag)[0]
            var teamList = that.teamClassify(allFlag)[1]
            var rateAll = that.rateEBD(allFlag)
            var tbeAll = that.tbeAllCreate(allFlag)
            var myColor = that.colorIndi(allFlag,thisMoment)
            var allColor = that.colorAll(allFlag,thisMoment)
            // var myColorArray = that.colorArray(allFlag)
            var addStatus = []
            for(var k in allFlag){
              allFlag[k].show=true
              addStatus.push(false)
            }
            that.setData({
              userInfo:userInfo,
              allFlag:allFlag,
              openid:openid,
              showFlag:showFlag,
              thisMoment:thisMoment,
              myColor:myColor,
              allColor:allColor,
              rateAll: rateAll,
              rop:rop,
              rateAllP: parseInt(rateAll),
              teamRate: teamRate,
              teamList: teamList,
              tbeAll:tbeAll,
              addStatus:addStatus,
            },()=>{
              wx.hideLoading()
              wx.showToast({
                title: '加载成功！',
                duration:500
              })
            })
          }
        })
      })
    })
  },
  onShareAppMessage: function () {
  },
  onPullDownRefresh: function () {
    this.onShow()
  },
})