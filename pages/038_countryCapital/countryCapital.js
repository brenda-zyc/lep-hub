const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({
  data: {
    continent:["全部","亚洲","欧洲","美洲","非洲","大洋洲"],
    catelogue:["国家","Country","首都","Capital"],
    question:["国家","首都","全部"],
    myAnswer:['无','无','无','无','无'],
    showRealAns:false,
  },
  onLoad: function (options) {
    this.setData({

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
    db.collection('hobbyGroup').where({"name":"国家首都"}).get().then(res=>{
      var cc = res.data[0]  //cc = country&capital
      var allCountry = cc.country
      var asia = allCountry.slice(0,48)
      var europe = allCountry.slice(48,91)
      var america = allCountry.slice(91,126)
      var africa = allCountry.slice(126,180)
      var oceania = allCountry.slice(180,)
      var totalArea = {"全部":allCountry,"亚洲":asia,"欧洲":europe,"美洲":america,"非洲":africa,"大洋洲":oceania}
      // console.log(allCountry,asia,europe,oceania)
      this.setData({
        cc:cc,
        userInfo: userInfo,
        totalArea:totalArea,
      })
      setTimeout(function(){
        that.setData({
          phrase:1,
        })
      },1000)
    })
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
  // 选地区
  questionChoose: function(e){
    var myChoice = e.currentTarget.dataset.part
    var question = this.data.question
    var continent = this.data.continent
    var catelogue = this.data.catelogue
    if(myChoice==2){
      question[myChoice] = continent[e.detail.value]
    }else{
      question[myChoice] = catelogue[e.detail.value]
    }
    this.setData({
      question:question,
    })
  },
  // 开始答题
  startAnswer: function(res){
    var phrase = this.data.phrase
    var question = this.data.question
    var catelogue = this.data.catelogue
    var myChs0 = catelogue.indexOf(question[0])
    var myChs1 = catelogue.indexOf(question[1])
    var totalArea = this.data.totalArea
    var myCurrentList = totalArea[question[2]]
    // console.log(myCurrentList)
    function randomSort(a,b){
      return Math.random()>0.5 ? -1:1;
    }
    myCurrentList.sort(randomSort)
    if(question[2]=='大洋洲'){
      myCurrentList = myCurrentList.concat(myCurrentList)
    }
    // console.log(myCurrentList)
    var finalList = []
    for(var i=0; i<5; i++){
      var aa = [myCurrentList[i*4][myChs0],myCurrentList[i*4][myChs1]]
      var bb = myCurrentList.slice(i*4,i*4+4)
      bb.sort(randomSort)
      var cc = {}
      var abcd = ['A','B','C','D']
      for(var j in bb){
        cc[abcd[j]]=bb[j][myChs1]
      }
      var dd = myCurrentList[i*4]
      // console.log(cc)
      finalList.push([aa,cc,dd])
    }
    // console.log(finalList)
    this.setData({
      phrase:2,
      finalList:finalList
    })
  },
  // 某道题选答案
  chooseAnswer:function(e){
    var myAnswer = this.data.myAnswer
    var choice = e.currentTarget.dataset.choice
    var number = e.currentTarget.dataset.number
    myAnswer[number]=choice
    this.setData({
      myAnswer:myAnswer
    })
  },
  // 随机排序题库
  sortit: function(e){
    return 0.5 - Math.random();
  },
  // 提交答案+进入下一阶段
  submitAnswer:function(e){
    var myAnswer = this.data.myAnswer
    var phrase = this.data.phrase
    var finalList = this.data.finalList
    // console.log(myAnswer)
    var crtOrNot = []
    var crtQtt = 0
    for(var i in finalList){
      // console.log(finalList[i][1][myAnswer[i]],finalList[i][0][1])
      if(finalList[i][1][myAnswer[i]]==finalList[i][0][1]){
        crtOrNot.push('正确')
        crtQtt+=1
      }else{
        crtOrNot.push('错误')
      }
      // console.log(crtOrNot)
    }
    this.setData({
      phrase:phrase+1,
      crtOrNot:crtOrNot,
      crtQtt:crtQtt,
    })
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
    this.setData({
      phrase:1,
      myAnswer:['无','无','无','无','无'],
      showRealAns: false,
    })
  },
  showTotal:function(e){
    var showRealAns = this.data.showRealAns
    this.setData({
      showRealAns: !showRealAns,
    })
  },
  onShareAppMessage: function () {

  }
})