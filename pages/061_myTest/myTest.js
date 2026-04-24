const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
var util2 = require('../../utils/util2.js')
var util3 = require('../../utils/util3.js')
const _ = db.command

Page({

  /**
   * 页面的初始数据
   */
  data: {
    q1:['T总','撩哥','哎哟哇','走达过'],
    q2:['你抠','小忻','夏天','走走'],
    q3:['是','否']
  },

  onLoad: function (options) {
    // console.log(options)
    var userInfo = wx.getStorageSync('userInfo')
    if(options.myPaper){
      var myPaper = JSON.parse(decodeURIComponent(options.myPaper))
      var len1 = myPaper.singleQ.length
      var len2 = myPaper.multiQ.length
      var len3 = myPaper.tfQ.length
      var answ1 = []
      var answ2 = []
      var answ3 = []
      while(len1>0){
        answ1.push('')
        len1-=1
      }
      while(len2>0){
        answ2.push('')
        len2-=1
      }
      while(len3>0){
        answ3.push('')
        len3-=1
      }
      var myAnsw = {'单选题':answ1,'多选题':answ2,'是非题':answ3}
      // console.log(answ1.length,answ2.length,answ3.length)
      db.collection('informationOEM').where({index:true}).get().then(res=>{
        var spRange = res.data[0].spRange
        var spRegion = res.data[0].spRegion
        this.setData({
          userInfo: userInfo,
          myPaper: myPaper,
          myAnsw: myAnsw,
          spRange: spRange,
          spRegion: spRegion,
          spInfo: ['','']
        })
      })
    }else if(options.myAnswer){ 
      // console.log('进入对答案页面')
      var myAnswer = JSON.parse(decodeURIComponent(options.myAnswer))
      db.collection('informationOEM').doc(myAnswer.paperID).get().then(res=>{
        // console.log(res)
        myAnswer.multiQ = res.data.multiQ
        myAnswer.singleQ = res.data.singleQ
        myAnswer.tfQ = res.data.tfQ
        myAnswer.version = res.data.version
        myAnswer.score = res.data.score
        myAnswer.myProduct = res.data.myProduct
        myAnswer.test = 'test'
        this.correctOrNot2OnLoad(myAnswer,myAnswer.myAnsw)
        this.setData({
          myAnswer: myAnswer,
          userInfo: userInfo,
        })
      })

    } 
  },
  // 获取当前的时间标准格式
  getTime2: function(options){
    var time = new Date();
    // console.log(time)
    return time
  },
  // 提交答案 
  answSubmit:function(e){
    var userInfo = this.data.userInfo
    var that = this
    var myAnsw = this.data.myAnsw
    var noAnsw = 0
    var spInfo = this.data.spInfo
    var realName = this.data.realName
    for(var i in myAnsw){
      if(!noAnsw){
        for(var j in myAnsw[i]){
          if(!myAnsw[i][j]){
            wx.showToast({
              title: i+'No'+(parseInt(j)+1)+'没做',
            })
            noAnsw = 1
            break
          }
        }
      }else{
        break
      }
    }
    for(var i in spInfo){
      if(spInfo[i].length==0){
        noAnsw = 1
        wx.showToast({
          title: '请提交公司信息',
          icon: 'none',
        })
        break
      }
    }
    if(realName.length==0||realName==undefined||!realName){
      noAnsw = 1
      wx.showToast({
        title: '请输入真名',
        icon:'none',
      })
    }
    if(!noAnsw){
      wx.showModal({
        content: '提交后不可修改',
        placeholderText: 'placeholderText',
        showCancel: true,
        title: '确认提交答案？',
        success(res){
          if(res.confirm){
            var myPaper = that.data.myPaper
            var result = that.correctOrNot2(myPaper,myAnsw)
            // console.log(result)
            wx.showModal({
              content: '您的分数是——'+result+'分！',
              placeholderText: 'test',
              showCancel: false,
              title: '感谢答题',
              success(res){
                if(res.confirm){
                  wx.showLoading({
                    title: '成绩记录中...',
                  })
                  db.collection('informationOEM').add({
                    data:{
                      result: result,
                      myAnsw: myAnsw,
                      dateChs: myPaper.dateChs,
                      paperID: myPaper._id,
                      version: myPaper.version,
                      catelogue: 'reply',
                      submitTime: that.getTime2(),
                      nickName: userInfo.nickName,
                      spInfo: spInfo,
                      realName: realName,
                    },
                    success(res){
                      wx.hideLoading()
                      wx.showToast({
                        title: '成绩记录完毕！',
                        duration: 1000,
                        success(res){
                          wx.navigateBack({
                            delta: 0,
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
      })
    }
  },
  // 批卷子函数
  correctOrNot:function(myPaper,myReply){
    var myScore = 0
    var rorw = {'单选题':[],'多选题':[],'是非题':[]}
    for(var i in myReply['单选题']){
      // console.log('单选题',i)
      // console.log(myPaper.singleQ[i].answer,myReply['单选题'][i])
      if(myPaper.singleQ[i].answer==myReply['单选题'][i]){
        rorw['单选题'].push('回答正确')
        myScore += myPaper.score[3]
      }else{
        rorw['单选题'].push('回答错误')
      }
    }
    // console.log(myScore)
    for(var i in myReply['多选题']){
      // console.log('多选题',i)
      var test = 0
      for(var j in myReply['多选题'][i]){
        // console.log(myReply['多选题'][i][j],myPaper.multiQ[i].answer)
        if(myPaper.multiQ[i].answer.indexOf(myReply['多选题'][i][j])!=-1){
          // console.log(myPaper.multiQ[i].answer.indexOf(myReply['多选题'][i][j]))
          // test += 1
          // console.log(test,myPaper.multiQ[i].answer.length)
        }
      }
      if(test == myPaper.multiQ[i].answer.length&&myReply['多选题'][i].length==myPaper.multiQ[i].answer.length){
        rorw['多选题'].push('回答正确')
        myScore += myPaper.score[4]
      }else{
        rorw['多选题'].push('回答错误')
      }
    }
    for(var i in myReply['是非题']){ 
      // console.log(myPaper.tfQ[i].answer,myReply['是非题'][i])
      if(myPaper.tfQ[i].answer==myReply['是非题'][i]){
        rorw['是非题'].push('回答正确')
        myScore += myPaper.score[3]
      }else{
        rorw['是非题'].push('回答错误')
      }
    }
    // console.log(myScore)
    return myScore
  },
  correctOrNot2:function(myPaper,myReply){
    var tScore = {'单选题':0,'多选题':0,'是非题':0}
    var rorw = {'单选题':[],'多选题':[],'是非题':[]}
    for(var i in myReply['单选题']){
      if(myPaper.singleQ[i].answer==myReply['单选题'][i]){
        rorw['单选题'].push('正确')
        tScore['单选题'] += myPaper.score[3]
      }else{
        rorw['单选题'].push('错误')
      }
    }
    // console.log(tScore)
    for(var i in myReply['多选题']){
      var test = 0
      for(var j in myReply['多选题'][i]){
        // console.log(myReply['多选题'][i][j],myPaper.multiQ[i].answer)
        if(myPaper.multiQ[i].answer.indexOf(myReply['多选题'][i][j])!=-1){
          // console.log(myPaper.multiQ[i].answer.indexOf(myReply['多选题'][i][j]))
          test += 1
          // console.log(test,myPaper.multiQ[i].answer.length)
        }
      }
      if(test == myPaper.multiQ[i].answer.length&&myReply['多选题'][i].length==myPaper.multiQ[i].answer.length){
        rorw['多选题'].push('正确')
        tScore['多选题'] += myPaper.score[4]
      }else{
        rorw['多选题'].push('错误')
      }
    }
    // console.log(tScore)
    for(var i in myReply['是非题']){ 
      // console.log(myPaper.tfQ[i].answer,myReply['是非题'][i])
      if(myPaper.tfQ[i].answer==myReply['是非题'][i]){
        rorw['是非题'].push('正确')
        tScore['是非题'] += myPaper.score[5]
      }else{
        rorw['是非题'].push('错误')
      }
    }
    var x = tScore['单选题']+tScore['多选题']+tScore['是非题']
    return x
  },
  correctOrNot2OnLoad:function(myPaper,myReply){
    var tScore = {'单选题':0,'多选题':0,'是非题':0}
    var rorw = {'单选题':[],'多选题':[],'是非题':[]}
    for(var i in myReply['单选题']){
      if(myPaper.singleQ[i].answer==myReply['单选题'][i]){
        rorw['单选题'].push('正确')
        tScore['单选题'] += myPaper.score[3]
      }else{
        rorw['单选题'].push('错误')
      }
    }
    // console.log(tScore)
    for(var i in myReply['多选题']){
      var test = 0
      for(var j in myReply['多选题'][i]){
        // console.log(myReply['多选题'][i][j],myPaper.multiQ[i].answer)
        if(myPaper.multiQ[i].answer.indexOf(myReply['多选题'][i][j])!=-1){
          // console.log(myPaper.multiQ[i].answer.indexOf(myReply['多选题'][i][j]))
          test += 1
          // console.log(test,myPaper.multiQ[i].answer.length)
        }
      }
      if(test == myPaper.multiQ[i].answer.length&&myReply['多选题'][i].length==myPaper.multiQ[i].answer.length){
        rorw['多选题'].push('正确')
        tScore['多选题'] += myPaper.score[4]
      }else{
        rorw['多选题'].push('错误')
      }
    }
    // console.log(tScore)
    for(var i in myReply['是非题']){ 
      // console.log(myPaper.tfQ[i].answer,myReply['是非题'][i])
      if(myPaper.tfQ[i].answer==myReply['是非题'][i]){
        rorw['是非题'].push('正确')
        tScore['是非题'] += myPaper.score[5]
      }else{
        rorw['是非题'].push('错误')
      }
    }
    var x = tScore['单选题']+tScore['多选题']+tScore['是非题']
    this.setData({
      tScore: tScore,
      rorw: rorw,
    })
  },
  productChs:function(e){
    var cat = e.currentTarget.dataset.cat
    var idx = e.currentTarget.dataset.idx
    var cont = e.detail.value
    var myAnsw = this.data.myAnsw
    myAnsw[cat][idx] = cont
    // console.log(cat,idx,cont,e)
    this.setData({
      myAnsw:myAnsw,
    })
  },
  spCH:function(e){
    // console.log(e) 
    var spIdx = e.currentTarget.dataset.spidx
    var myChs = e.detail.value
    var spRegion = this.data.spRegion
    var spRange = this.data.spRange
    var spInfo = this.data.spInfo
    // console.log(spIdx,myChs,spRegion,spRange,spInfo)
    if(spIdx==0){
      spInfo[0] = spRegion[myChs]
    }else{
      spInfo[1] = spRange[spInfo[0]][myChs]
    }
    this.setData({
      spInfo:spInfo,
    })
  },
  nInp:function(e){
    var realName = e.detail.value
    this.setData({
      realName:realName,
    })

  },
  // 登录后组件更新
  onMyEvent:function(e){
    // console.log(e)
    this.setData({
      userInfo:e.detail.userInfo,
    })
  },  
})