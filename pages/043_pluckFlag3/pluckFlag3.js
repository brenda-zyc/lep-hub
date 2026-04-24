const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({
  data: {
    season:['Q1','Q2','Q3','Q4'],
    rankIndex:[0,0],
    addStatus:false,
    itemInfo4:{name:'',unit:'',tar:'',note:''},
    specialFont:'`!@#$%^&*()_+={}|[]\;:",./<>?~`~！￥……（）—【】{}；’：“《》，。、？·'
  }, 
  // 本页小程序是通过onShow进行载入的
  onLoad: function (options) {
    // var x = [1,2,3,4,5]
    // var y = x.splice(2,1)
  },
  // 自动排序函数，排名排序给编号后恢复ID排序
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
  // Flag个人排序
  indexIt:function(e){
    wx.showLoading({
      title: '排序中...',
    })
    var rankIndex = this.data.rankIndex
    var a = e.currentTarget.dataset.a
    var allFlag = this.data.allFlag
    var myFlag = allFlag[0]
    // var temp = allFlag.splice(1,26)
    var temp = allFlag.slice(1)
    var thisMoment = this.getTime3()
    if(a=='ind'){
      if(rankIndex[0]%2==0){
        temp.sort(this.compareInt1('finish',2))
      }else{
        temp.sort(this.compareInt2('finish',2))
      }
      rankIndex[0]+=1
      rankIndex[1]=0
    }else if(a=='edt'){
      console.log('时间排序')
      if(rankIndex[1]%2==0){
        temp.sort(this.compareInt1('zEdit',0))
      }else{
      temp.sort(this.compareInt2('zEdit',0))
      }
      rankIndex[1]+=1
      rankIndex[0]=0
    }
    allFlag = [myFlag].concat(temp)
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

  // 生成tbe这个与个人数量一样多的是否推进的列表，以60小时为时间界限
  tbe3Create:function(myFlag){
    var tbe3 = this.data.tbe3
    var now = this.getTime3()
    var d1 = this.data.qxStamp.d1
    // console.log(tbe3)
    if(tbe3||tbe3!=undefined){
      for(var i in myFlag.flag){
        var x = myFlag.flag[i].zEdit[0][0]
        var y = (now-x)/d1
        if(y>1){
          tbe3[i][0]=false
        }else{
          tbe3[i][0]=true
        }
        // console.log('不是第一次申请')
      }
    }else{
      tbe3 = []
      // console.log(myFlag)
      for(var i in myFlag.flag){
        var x = myFlag.flag[i].zEdit[0][0]
        var y = (now-x)/d1
        if(y>1){
          tbe3.push([false,false])
        }else{
          tbe3.push([true,false])
        }
      }
    }
    return tbe3
  },  

  // 所有人的总完成度
  rateEBD:function(e){
    // console.log(e.length)
    var x = 0 
    for(var i in e){
      if(i!=0){
        // console.log(e[i].finish[2])
        x+=e[i].finish[2]
      }
    }
    var y = (x/(e.length-1)).toFixed(1)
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
  // 点击按钮后进入增加条目的状态
  switchAddStatus:function(e){
    this.setData({
      addStatus:!this.data.addStatus,
    })
  },
  // 输入新条目的四要素
  myItemInput:function(e){
    var itemInfo4 = this.data.itemInfo4
    var cont = e.detail.value
    var type = e.currentTarget.dataset.info
    itemInfo4[type]=cont
    console.log(itemInfo4)
    this.setData({
      itemInfo4:itemInfo4
    })
  },
  // 提交新的flag条目
  submitNewItem:function(e){
    var that = this
    var itemInfo4 = this.data.itemInfo4
    var blank = false
    for(var i in itemInfo4){
      if(itemInfo4[i]==''){
        wx.showToast({
          title: '仍有未填项目',
          icon:'error'
        })
        blank = true
        break
      }
    }
    var specialFont = this.data.specialFont
    for(var i in itemInfo4.unit){
      if(specialFont.indexOf(itemInfo4.unit[i])!=-1){
        console.log(specialFont.indexOf(itemInfo4.unit[i]))
        // console.log(itemInfo4.unit[i].indexOf(specialFont))
        wx.showToast({
          title: '单位请重新填写',
        })
        blank=true
        break
      }
    }
    if(!blank){
      if(itemInfo4.name.length>5||itemInfo4.name.length<2){
        wx.showToast({
          title: '名称须填2-5字',
          icon:'error'
        })
        blank = true
      }else if(!this.isDigit(itemInfo4.tar)){
        wx.showToast({
          title: '次数须为数字',
          icon:'error'
        })
        blank = true
      }else if(itemInfo4.tar<4||itemInfo4.tar>90){
        wx.showToast({
          title: '次数须为4-90',
          icon:'error'
        })
        blank = true
      }else if(itemInfo4.unit.length>2){
        wx.showToast({
          title: '单位最多2字符',
          icon:'error'
        })
        blank = true
      }
    }
    if(!blank){
      wx.showModal({
        content: '确实要提交该条目吗？',
        showCancel: true,
        title: '提示',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '提交中...',
            })
            var myFlag = that.data.myFlag
            var myData = that.data.myData
            var newFlag = {"zEdit":[[0, "尚未开始"]],"name": itemInfo4.name,"note": itemInfo4.note,"now": 0,"rate":0,"ssn":[0, 0, 0, 0],"tar": itemInfo4.tar,"unit": itemInfo4.unit}
            myFlag.flag.push(newFlag)
            myFlag.finish = that.rateSNG(myFlag,myData.phrase)
            myFlag.qtt = that.flagQtt(myFlag)
            // console.log(myFlag.flag)
            wx.cloud.callFunction({
              name:'updateHobbyGroup',
              data:{
                id:myFlag._id,
                flag:myFlag.flag,
                finish:myFlag.finish,
                qtt:myFlag.qtt
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '提交成功！',
                })
                var allFlag = that.data.allFlag
                for(var i in allFlag){
                  if(allFlag[i]._id==myFlag._id){
                    allFlag[i]=myFlag
                  }
                }
                var rateAll = that.rateEBD(allFlag)
                // var x = allFlag.splice(1,26)
                var x = allFlag.slice(1)
                x = that.autoIndex(x)
                allFlag = [myFlag].concat(x)
                var tbe3 = that.data.tbe3
                tbe3.push([false,false])
                tbe3 = that.tbe3Create(myFlag)
                that.setData({
                  allFlag:allFlag,
                  myFlag:myFlag,
                  rateAll:rateAll,
                  addStatus:false,
                  tbe3:tbe3,
                  itemInfo4:{name:'',unit:'',tar:'',note:''},
                })
              },
              fail(res){
                console.log(res)
                wx.hideLoading()
                wx.showToast({
                  title: '提交失败！',
                  icon:'error',
                })
              }
            })
          }
        }
      })
    }
  },
  // 触摸开始时间
  touchStartTime: 0,
  // 触摸结束时间
  touchEndTime: 0,  
  // 最后一次单击事件点击发生时间
  lastTapTime: 0, 
  // 单击事件点击后要触发的函数
  lastTapTimeoutFunc: null,
  
  // 删除不需要的flag条目
  sbc:function(e){
    var that = this
    var thisMoment = this.data.thisMoment
    var qxStamp = this.data.qxStamp
    var myData = this.data.myData
    if(thisMoment<qxStamp.q1){
      var idx = e.currentTarget.dataset.idx
      if(idx==0){
        if(that.teTime-that.tsTime<350){
          var currentTime = e.timeStamp
          var lastTapTime = that.lastTapTime
          that.lastTapTime = currentTime
          if(currentTime-lastTapTime<300){
            // console.log('双击了！')
            clearTimeout(that.lastTapTimeoutFunc)
            wx.showModal({
              content: '这不是撤销进度，是删除条目噢！',
              showCancel: true,
              title: '看清楚',
              success(res){
                if(res.confirm){
                  wx.showLoading({
                    title: '删除中...',
                  })
                  var sidx = e.currentTarget.dataset.sidx
                  var myFlag = that.data.myFlag
                  // console.log(sidx,myFlag.flag[sidx])
                  myFlag.flag.splice(sidx,1)
                  myFlag.finish = that.rateSNG(myFlag,myData.phrase)
                  // console.log(myFlag.finish)
                  if(myFlag.finish[0]=="NaN"){
                    myFlag.finish=["0.0",0,0]
                    myFlag.zEdit=[[0,"尚未开始"]]
                  }
                  myFlag.qtt = that.flagQtt(myFlag)
                  wx.cloud.callFunction({
                    name:'updateHobbyGroup',
                    data:{
                      id:myFlag._id,
                      flag:myFlag.flag,
                      finish:myFlag.finish,
                      zEdit:myFlag.zEdit,
                      qtt:myFlag.qtt
                    },
                    success(res){
                      wx.hideLoading()
                      wx.showToast({
                        title: '删除成功！',
                      })
                      var allFlag = that.data.allFlag
                      for(var i in allFlag){
                        if(allFlag[i]._id==myFlag._id){
                          allFlag[i]=myFlag
                        }
                      }
                      var rateAll = that.rateEBD(allFlag)
                      // var x = allFlag.splice(1,26)
                      var x = allFlag.slice(1)
                      x = that.autoIndex(x)
                      allFlag = [myFlag].concat(x)
                      var tbe = that.tbe3Create(myFlag)
                      that.setData({
                        allFlag:allFlag,
                        rateAll:rateAll,
                        myFlag:myFlag,
                        tbe:tbe,
                      })
                    },
                    fail(res){
                      console.log(res)
                      wx.hideLoading()
                      wx.showToast({
                        title: '删除失败！',
                        icon:'error',
                      })
                    }
                  })
                }
              },
            })
          }
        }
      }
    }
  },
  // 触摸开始时间
  ts:function(e){
    this.tsTime = e.timeStamp
  },
  // 触摸结束时间
  te:function(e){
    this.teTime = e.timeStamp
    // console.log(e)
  },
  // 进度推进
  plusOne:function(e){
    var tbe3 = this.data.tbe3
    var sidx = e.currentTarget.dataset.sidx
    tbe3[sidx][0] = true
    this.setData({
      protect2k:true,
      tbe3: tbe3,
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
              myFlag.flag[sidx].ssn[fidx] += 1
              var now = 0
              for(var i in myFlag.flag[sidx].ssn){
                now+=myFlag.flag[sidx].ssn[i]
              }
              myFlag.flag[sidx].now = now
              var rate = parseInt(now/myFlag.flag[sidx].tar*100)
              if(rate>100){
                rate=100
              }
              myFlag.flag[sidx].rate = rate
              myFlag.finish = that.rateSNG(myFlag,myData.phrase)
              myFlag.flag[sidx].zEdit.unshift(time)
              myFlag.zEdit.unshift(time)
              allFlag[0]=myFlag
              wx.cloud.callFunction({
                name:'updateHobbyGroup',
                data:{
                  id:myFlag._id,
                  finish:myFlag.finish,
                  flag:myFlag.flag,
                  zEdit:myFlag.zEdit,
                },
                success(res){
                  var rateAll = that.rateEBD(allFlag)
                  // var x = allFlag.splice(1,26)
                  var x = allFlag.slice(1)
                  x = that.autoIndex(x)
                  allFlag = [myFlag].concat(x)
                  var myColor = that.colorIndi(allFlag,thisMoment)
                  var allColor = that.colorAll(allFlag,thisMoment)
                  that.setData({
                    myFlag:myFlag,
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
              tbe3[sidx][0] = false
              that.setData({
                protect2k:false,
                tbe3: tbe3,
              })
            }
          }
        })
      }else{
        wx.showToast({
          title: '今年的拔旗结束了！',
        })
      }
    })
  },
  // 进度撤销
  minusOne:function(e){
    var tbe3 = this.data.tbe3
    var sidx = e.currentTarget.dataset.sidx
    tbe3[sidx][0] = false
    this.setData({
      protect2k:true,
      tbe3: tbe3,
    },()=>{
      var that = this
      var thisMoment = this.getTime3()
      var myFlag = this.data.myFlag
      var allFlag = this.data.allFlag
      var myData = this.data.myData
      var fidx = this.whichSeason(myFlag.flag[sidx].zEdit[0][0])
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
              myFlag.flag[sidx].ssn[fidx] -= 1
              var now = 0
              for(var i in myFlag.flag[sidx].ssn){
                now+=myFlag.flag[sidx].ssn[i]
              }
              myFlag.flag[sidx].now = now
              var rate = parseInt(now/myFlag.flag[sidx].tar*100)
              if(rate>100){
                rate=100
              }
              myFlag.flag[sidx].rate = rate
              myFlag.finish = that.rateSNG(myFlag,myData.phrase)
              var thisRecall = myFlag.flag[sidx].zEdit.splice(0,1)[0]
              var tobeDel = 0
              for(var j in myFlag.zEdit){
                if(myFlag.zEdit[j][0]==thisRecall[0]){
                  tobeDel = j
                  break
                }
              }
              myFlag.zEdit.splice(tobeDel,1)
              wx.cloud.callFunction({
                name:'updateHobbyGroup',
                data:{
                  id:myFlag._id,
                  finish:myFlag.finish,
                  flag:myFlag.flag,
                  zEdit:myFlag.zEdit,
                },
                success(res){
                  var rateAll = that.rateEBD(allFlag)
                  // var xt = allFlag.splice(1,26)
                  var xt = allFlag.slice(1)
                  xt = that.autoIndex(xt)
                  allFlag = [myFlag].concat(xt)
                  var myColor = that.colorIndi(allFlag,thisMoment)
                  var allColor = that.colorAll(allFlag,thisMoment)
                  that.setData({
                    myFlag:myFlag,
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
                    // tbe:tbe,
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
              tbe3[sidx][0] = true
              that.setData({
                protect2k:false,
                tbe3: tbe3,
              })  
            }
          }
        })

      }else{
        wx.showToast({
          title: '今年的拔旗结束了！',
        })
      }
    })
  },
  // 目前处在哪个季度的函数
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
  // 我想加入拔旗小组
  wannaJoin:function(e){
    var that = this
    var userInfo = this.data.userInfo
    var myData = this.data.myData
    this.setData({
      joinornot:true,
    })
    wx.showModal({
      content: '你已经有了自己立下的Flag一根也不能倒的觉悟了吗？',
      showCancel: true,
      title: '开启后不可取消',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '添加中',
          })
          db.collection('hobbyGroup').add({
            data:{
              avatarUrl:userInfo.avatarUrl,
              cont:"Flag",
              finish:["0.0",0,0],
              flag:[],
              zEdit:[[0,"尚未开始"]],
              nickName:userInfo.nickName,
              year:myData.year,
              team:"none",
              advance:false,
              individual:false,
              difficulty:"D",
            },
            success(res){
              wx.showLoading()
              wx.showToast({
                title: '添加成功！',
              })
              that.onShow()
              that.setData({
                joinornot:false,
              })
            },
            fail(res){
              wx.showLoading()
              wx.showToast({
                title: '失败，稍后重试',
              })
            }
          })
        }else{
          that.setData({
            joinornot:false,
          })
        }
      },
    })
  },
  // 显示打卡历史
  showHistory:function(e){
    var sidx = e.currentTarget.dataset.sidx
    var tbe3 = this.data.tbe3
    tbe3[sidx][1] = !tbe3[sidx][1]
    this.setData({
      tbe3:tbe3
    })
  },
  // 进入老花镜模式
  naviToIndi:function(e){
    var navi = e.currentTarget.dataset.navi
    if(navi==0){
      var myFlag = this.data.myFlag
      wx.navigateTo({
        url: '/pages/043_pluckFlag/pluckFlagPlus',
      })
    }
  },
  // 数总推进条数的函数
  flagQtt:function(myFlag){
    var flag = myFlag.flag
    var x = 0
    for(var i in flag){
      x += parseInt(flag[i].tar)
    }
    console.log(x)
    return x
  },
  finishOf2Group:function(e){
    var grpPbc = []
    var grpPbcT = 0
    var grpAdv = []
    var grpAdvT = 0
    for (var i in e){
      if(e[i].advance==false){
        grpPbc.push(e[i].finish[2])
        grpPbcT+=e[i].finish[2]
      }else{
        grpAdv.push(e[i].finish[2])
        grpAdvT+=e[i].finish[2]
      }
    }
    // console.log(grpPbc,grpAdv)
    // console.log(grpPbcT,grpAdvT)
    var frp = (grpPbcT/(grpPbc.length)).toFixed(1)
    var fra = (grpAdvT/(grpAdv.length)).toFixed(1)
    // console.log(frp,fra)
    return [frp,fra,grpPbc.length,grpAdv.length]
  }, 
  // 登录后组件更新
  onMyEvent:function(e){
    // console.log(e)
    this.setData({
      userInfo:e.detail.userInfo,
    },()=>{
      this.onShow()
    })
  },  
  onShow: function () {
    // console.log('I am on show')
    var userInfo = wx.getStorageSync('userInfo')
    var openid = userInfo._openid
    var that = this
    var thisMoment = this.getTime3()
    db.collection('xBasicInfo').get().then(res=>{
      // console.log(res.data)
      var basicInfo = res.data[0]
      var yearBgn = (basicInfo.year-1)+'-12-31'
      var yearCls = basicInfo.year+"-12-31"
      // console.log(yearBgn,yearCls)
      var aaa = new Date(yearBgn)
      var bbb = new Date(yearCls)
      var rop = Math.round((thisMoment-aaa)/(bbb-aaa)*100)
      // console.log(rop)
      var season = this.data.season
      var year = basicInfo.year
      // console.log(year)
      wx.showLoading({
        title: '加载中...',
      })
      db.collection('hobbyGroup').where({
        name:"拔旗小组",
        year:year
      }).get().then(res=>{
        var myData = res.data[0]
        // console.log(myData)
        that.setData({
          myData: myData,
          qxStamp: myData.qxStamp,
        })
        wx.cloud.callFunction({
          name:'getFlag',
          data:{
            year:year,
            individual:false,
          },
          success(res){
            var allFlag = res.result.data
            var allPlayer = allFlag.length
            var frab = that.finishOf2Group(allFlag)
            // console.log(allFlag,allPlayer)
            allFlag= that.autoIndex(allFlag)
            var myFlag = {}
            var showFlag = [1]
            for(var i in allFlag){
              showFlag.push(0)
              if(allFlag[i]._openid==openid){
                myFlag = allFlag[i]
              }
            }
            allFlag = [myFlag].concat(allFlag)
            var rateAll = that.rateEBD(allFlag)
            if(myFlag.cont){
              // console.log(myFlag)
              var tbe3 = that.tbe3Create(myFlag)
            }
            var myColor = that.colorIndi(allFlag,thisMoment)
            var allColor = that.colorAll(allFlag,thisMoment)
            // var myColorArray = that.colorArray(allFlag)
            // wx.hideLoading()
            that.setData({
              userInfo:userInfo,
              frab:frab,
              allFlag:allFlag,
              myFlag:myFlag,
              openid:openid,
              showFlag:showFlag,
              thisMoment:thisMoment,
              myColor:myColor,
              allColor:allColor,
              rateAll: rateAll,
              rop:rop,
              rateAllP: parseInt(rateAll),
              tbe3: tbe3,
              allPlayer:allPlayer,
            },()=>{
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
  // 退出登录 
  quitLogin: function (options) {
    var that = this
    wx.showModal({
      title: '提示',
      content: '确认要退出登录嘛？',
      showCancel: true,
      success(res) {
        if (res.confirm) {
          wx.clearStorageSync()
          that.setData({
            userInfo: ''
          })
        }
      }
    })
  },
  // 更新头像
  refreshAVT: function(e){
    var userInfo = this.data.userInfo
    var myFlag = this.data.myFlag
    var allFlag = this.data.allFlag
    var that = this
    wx.showModal({
      title: '提示',
      content: '确定要更新到最新头像？',
      complete: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '更新中...',
          })
          db.collection('members').doc(userInfo._id).get().then(res=>{
            var myDocu = res.data
            // console.log(myDocu.avatarUrl)
            wx.cloud.callFunction({
              name:'updateHobbyGroup',
              data:{
                id:myFlag._id,
                avatarUrl:myDocu.avatarUrl,
              },
              success(res){
                console.log(res)
                userInfo.avatarUrl = myDocu.avatarUrl
                myFlag.avatarUrl = myDocu.avatarUrl
                allFlag[0].avatarUrl = myDocu.avatarUrl
                console.log(userInfo.avatarUrl)
                wx.hideLoading()
                wx.showToast({
                  title: '更新完毕',
                })
                that.setData({
                  userInfo:userInfo,
                  myFlag:myFlag,
                  allFlag:allFlag,
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '更新失败',
                })
              }
            })
          })
        }
      }
    })

  },
  onShareAppMessage: function () {
  },
  onPullDownRefresh: function () {
    this.onShow()
  },
})