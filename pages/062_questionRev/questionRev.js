const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({
  data: {
    dataRev:{raiserName:false,class:false,type:false,difficulty:false,status:false,answer:false,question:false,choice:false},
    dataName:{raiserName:['出题',false],class:['分类',false],type:['题型',false],difficulty:['难度',false],status:['状态',false],answer:['答案',false],question:['题面',false],choice:['选项',false]},
  },
  onLoad: function (options) {
    // console.log(options)
    if(options.question){
      var question = JSON.parse(decodeURIComponent(options.question))
      this.setData({
        question:question,
      })
      db.collection('informationOEM').get().then(res=>{
        var basicInfo = res.data[0]
        var raiserName = []
        for(var i in basicInfo.designIn){
          if(i!='全选/不选'){
            raiserName.push(i)
          }
        }
        basicInfo['raiserName'] = raiserName
        basicInfo['status'] = [true,false]
        basicInfo['answer'] = ['A','B','C','D']
        basicInfo['class'] = basicInfo.qstRange
        basicInfo['difficulty'] = basicInfo.qstDiff
        basicInfo['type'] = basicInfo.qstType
        // console.log(basicInfo)
        this.setData({
          basicInfo:basicInfo,
        })
      })
    }else{
      wx.showToast({
        title: '未能读取到该题',
        icon: 'none',
      })
    }

  },
  // 获取当前的时间标准格式
  getTime2: function(options){
    var time = new Date();
    // console.log(time)
    return time
  }, 
  // 切换状态为可修改和提交修改
  changeStatus:function(e){
    // console.log(e)
    var cat = e.currentTarget.dataset.cat
    var dataRev = this.data.dataRev
    var dataName = this.data.dataName
    dataRev[cat] = !dataRev[cat]
    if(dataRev[cat]==false&&dataName[cat][1]){
      console.log('提交修改')
      wx.showLoading({
        title: '新信息提交中...',
      })
      var question = this.data.question
      dataName[cat][1]=false
      question['lastEditTime'] = this.getTime2()
      console.log(question.hasOwnProperty('editTimes'))
      if(!question.hasOwnProperty('editTimes')){
        question['editTimes']=1
      }else{
        question['editTimes']+=1
      }
      // 如果没有变，则不用调用云函数
      console.log(question['editTimes'])
      wx.cloud.callFunction({
        name: 'updateQuestion',
        data:{
          id:question._id,
          answer: question.answer,
          class:question.class,
          difficulty:question.difficulty,
          question:question.question,
          raiserName:question.raiserName,
          status:question.status,
          type: question.type,
          lastEditTime: question.lastEditTime,
          editTimes:question.editTimes,
          choice: question.choice,
        },
        success(res){
          wx.showToast({
            title: '修改成功！',
            duration: 300,
          })
        }
      })
    }
    this.setData({
      dataRev:dataRev, 
    })
  },
  // 下拉选择项的改变
  changeFinish:function(e){
    // console.log(e)
    var basicInfo = this.data.basicInfo
    var idx = e.detail.value
    var cat = e.currentTarget.dataset.cat
    var question = this.data.question
    var dataName = this.data.dataName
    // console.log(question,idx,cat,basicInfo)
    console.log(question[cat],basicInfo[cat][idx])
    if(question[cat] != basicInfo[cat][idx]){
      console.log(dataName[cat][1])
      dataName[cat][1]=true
      console.log(dataName[cat][1])
    }
    question[cat] = basicInfo[cat][idx]
    if(cat == 'raiserName'){
      question['raiserID'] = basicInfo['designIn'][basicInfo[cat][idx]]
    }
    this.setData({
      question:question,
      dataName:dataName,
    })
  },
  // 修改题面
  changeQst:function(e){
    var myWD = e.detail.value
    var question = this.data.question
    var dataName = this.data.dataName
    question.question = myWD
    dataName.question[1]=true
    this.setData({
      question:question,
      dataName:dataName,
    })
  },
  changeOptions:function(e){
    var question = this.data.question
    var idx3 = e.currentTarget.dataset.idx
    var myChs = e.detail.value
    var dataName = this.data.dataName
    question.choice[idx3] = myChs
    dataName.choice[1]=true
    this.setData({
      question:question,
      dataName: dataName,
    })
  },
})