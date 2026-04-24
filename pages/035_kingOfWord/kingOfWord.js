const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({
  // 
  data: {
    showAnswer: 1,
    showRanking: 1,
    tutorial: [['王','wang2'],['（旅）游','lv3']],
    sltd: [0,0,0,0]
  },
  // 
  onLoad: function (options) {
    this.setData({
      tutoNO: 0,
      wordNO: 0,//第几道题
      phrase: 0,//0欢迎，1难度，2说明，3游戏
    })
    var that = this
    wx.cloud.callFunction({
      name: "login",
      data: {},
      success: res => {
        var openid = res.result.openid
        app.globalData.openid = openid
        wx.showToast({
          title: '加载成功！',
          success(res){
            that.setData({
              openid:openid
            })
          }
        })
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '加载失败！',
          icon: 'none',
        })
      }
    })
    var userInfo = wx.getStorageSync('userInfo')
    if(userInfo){
      
      //问题难道出在这一步
      db.collection('members').where({_openid:userInfo._openid}).get().then(res=>{
        // console.log(res.data[0])
        var userInfo = res.data[0]
        if(!userInfo.kow){
          console.log('1')
          userInfo.kow = []
          db.collection('members').where({
            _openid:userInfo._openid
          }).update({
            data:{
              kow: []
            }
          })
        }
        db.collection('kow').get().then(res=>{
          var wb = res.data[0]  //wb = wordbase
          this.setData({
            wb:wb,
            tune: wb.tune,
            userInfo: userInfo,
            traceback: wb.traceback,
          })
          setTimeout(function(){
            that.setData({
              phrase:1,
            })
          },1000)
        })
      })  
    }
  },
  // 获取userInfo
  showme: function (event) {
    var that = this
    console.log(this.data.openid)
    wx.getUserProfile({
      desc: '小程序需要使用您的信息',
      land: 'zh_CN',
      success(res){
        var userInfoN = res.userInfo
        console.log('i am N',userInfoN)
        var openid = that.data.openid
        console.log(openid)
        wx.showLoading({
          title: '登陆中...',
        })
        db.collection('members').where({'_openid':openid}).get().then(res =>{
          if (res.data.length !=0) {
            var userInfo = res.data[0]
            console.log('i am no N',userInfo)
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
                  duration: 1000,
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
                  duration: 1000,
                })
              }
            })
          } else {
            var userInfo = userInfoN
            userInfo['rank'] = '闲云野鹤'
            userInfo['score'] = 0
            userInfo['lord'] = '白身'
            userInfo['visit'] = 0
            userInfo['_alias'] = userInfo.nickName
            db.collection('members').add({
              data: userInfo,
              success(res) {
                wx.setStorageSync('userInfo', userInfo)
                wx.hideLoading()
                wx.showToast({
                  title: '登录成功',
                  duration: 1000,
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
                })
              }
            })
          }
        })
      }
    })
  },
  // 进行到下一步
  nextStep: function(res){
    var phrase = this.data.phrase
    var mode = res.currentTarget.dataset.mode
    var wb = this.data.wb
    if(mode!='introduction'){
      var wordList = wb[mode]
      // console.log(wb,mode,wordList)
      wordList.sort(this.sortit)
      var question = wordList.slice(0,5)
      // console.log(wordList)
      this.setData({
        wordList: wordList,
        question: question,
        phrase: phrase+2,
      })
    }else{
      this.setData({
        phrase: phrase+1
      })
    }
  },
  // 回到上一阶段
  lastStep:function(e){
    var phrase = this.data.phrase
    this.setData({
      phrase: phrase-1,
      tutoNO: 0,
    })
  },
  // 随机排序题库
  sortit: function(e){
    return 0.5 - Math.random();
  },
  // 键入的内容
  ie1:function(e){
    this.setData({
      myAnswer:e.detail.value
    })
  },
  // 选择声调
  selected:function(e){
    var idx = e.currentTarget.dataset.idx
    var sltd = [0,0,0,0]
    sltd[idx] = 1
    this.setData({
      sltd: sltd,
    })

  },
  // 提交答案+进入下一阶段
  submitAnswer:function(e){
    var myAnswer = this.data.myAnswer
    var that = this
    var wordNO = this.data.wordNO
    var tutoNO = this.data.tutoNO
    var question = this.data.question
    var tutorial = this.data.tutorial
    var step = e.currentTarget.dataset.step
    var sltd = this.data.sltd
    var userInfo = this.data.userInfo
    var x = 0
    var idx = 0
    for(let i in sltd){
      // console.log(typeof(i))
      if(sltd[i]>0){
        idx = parseInt(i)+1
      }
      x+=sltd[i]
    }
    if(!myAnswer){
      wx.showToast({
        title: '不要忘了填拼音字母噢',
        icon: 'none'
      })
    }else if(x==0){
      wx.showToast({
        title: '不要忘了加声调噢',
        icon: 'none',
      })
    }else{
      if(step=='word'){
        myAnswer= myAnswer+(idx+'')
        question[wordNO].push(myAnswer)
        if(question[wordNO][1]==myAnswer){
          wx.showToast({
            title: '回答正确',
          })
        }else{
          wx.showToast({
            title: '回答错误',
          })
        }
        if(wordNO==4){
          var crt = 0
          for(var i in question){
            if(question[i][1]==question[i][2]){
              crt+=1
            }
          }
          var now = this.getTime3()
          var result = [crt,5,now]
          // console.log(result)
          userInfo.kow.unshift(result)
          wx.showLoading({
            title: '上传中...',
            icon: 'none',
          })
          wx.cloud.callFunction({
            name: "updateUserInfo",
            data:{
              id: userInfo._id,
              kow: userInfo.kow,
            },
            success(res){
              db.collection('kow').get().then(res=>{
                var traceback = that.data.traceback
                var ranking = res.data[0].ranking
                var deadline = now-86400*1000*traceback
                var x = 1
                for(var i in ranking){
                  if(ranking[i].openid==userInfo._openid){
                    ranking[i].kow=userInfo.kow
                    ranking[i].name = userInfo.nickName
                    ranking[i].avatarUrl = userInfo.avatarUrl
                    x = 0
                  }
                  var crtAll = 0
                  var queAll = 0
                  for(var j in ranking[i].kow){
                    if(ranking[i].kow[j][2]>deadline){
                      crtAll += ranking[i].kow[j][0]
                      queAll += ranking[i].kow[j][1]
                    }else{
                      break
                    }
                  }
                  ranking[i].crtRate = Math.floor(crtAll/queAll*100)
                }
                if(x){
                  ranking.push({"openid":userInfo._openid,"name":userInfo.nickName,"avatarUrl":userInfo.avatarUrl,"crtRate":crt/5*100})
                }
                var rankingNew = ranking.sort(that.compare("crtRate"))
                if(rankingNew.length>10){
                  var finalRanking = rankingNew.slice(0,10)
                }else{
                  var finalRanking = rankingNew
                }
                wx.cloud.callFunction({
                  name:'updateKOW',
                  data:{
                    id:res.data[0]._id,
                    ranking:rankingNew,
                  },
                  success(res){
                    that.setData({
                      finalRanking: finalRanking,
                    })
                    wx.showToast({
                      title: '上传成功！',
                    })
                  }
                })
              })
            }
          })
          this.setData({
            crt:crt,
          })
        }
        this.setData({
          wordNO: wordNO+1,
          question: question,
          myAnswer:'',
          name: '',
          sltd:[0,0,0,0],
        })
      }else if(step=='tuto'){
        myAnswer= myAnswer+(idx+'')
        // console.log(myAnswer)
        if(tutorial[tutoNO][1]==myAnswer){
          wx.showToast({
            title: '回答正确',
          })
        }else{
          wx.showToast({
            title: '回答错误',
          })
        }
        this.setData({
          tutoNO: tutoNO+1,
          name: '',
          sltd:[0,0,0,0]
        })
      }
    }

  },
  
  // 比较正确率并给排序
  compare:function(key){
    return function(v1,v2){
      var val1 = v1[key]
      var val2 = v2[key]
      return val2 - val1
    }
  },
  // 获取当前时间的初始格式
  getTime3: function(options){
    var time = Date.parse(new Date());
    // console.log(time)
    return time
  },
  reset:function(x){
    this.onLoad([1,0])
  },
  onShareAppMessage: function () {

  }
})