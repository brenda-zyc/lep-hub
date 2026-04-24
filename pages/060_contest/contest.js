const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

// 全不选之后加载更多还保留着，要去掉

Page({
  data: {
    buttonSet: [0,0,0,1,0,0,0],
    score: [0,0,0,0,0,0],
    date:[[2021,2022,2023,2024],['Q1','Q2','Q3','Q4']],
    dateChs:['选年份','选季度'], 
    myAnswer:{'A':'','B':'','C':'','D':''},
    chooseAll: [false,true,true,true],
    chosenQtt: 0,
    showMore:{allTest:0,allReply:0,myReply:0,question:0},
    ifLogin: false,
    cq00: true,
    cq08: false,
  },
  onLoad: function (options) {
    this.getOpenid()
    var userInfo = wx.getStorageSync('userInfo')
    db.collection('informationOEM').where({index:true}).get().then(res=>{
      var cq3 = []
      for(var i in res.data[0].designIn){
        cq3.push(res.data[0].designIn[i])
      }
      this.setData({
        userInfo:userInfo,
        qstRange:res.data[0].qstRange,
        spRange : res.data[0].spRange,
        spRegion : res.data[0].spRegion,
        cq0:[],
        cq1:res.data[0].qstType, 
        cq2:res.data[0].qstDiff,
        cq3:cq3,
        // cq3:[],
        qstType:res.data[0].qstType,
        qstDiff:res.data[0].qstDiff, 
        designIn:res.data[0].designIn,
        version: res.data[0].version,
        spInfo: ['',''],
        answerLock:res.data[0].answerLock,
        basicInfoID:res.data[0]._id,
      })
    })
  },
  // 获取openid 
  getOpenid: function (options) {
    var that = this
    wx.showLoading({
      title: '加载中...',
    })
    wx.cloud.callFunction({
      name: "login",
      data: {},
      success(res){
        // console.log(res)
        var openid = res.result.openid
        wx.hideLoading()
        wx.showToast({
          title: '加载成功！',
          duration:100,
          success(res){
            that.setData({
              openid: openid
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
  },
  // 获取当前的时间标准格式
  getTime2: function(options){
    var time = new Date();
    // console.log(time)
    return time
  },
  // 获取可读时间
  getReadableTime:function(e){
    var rTime = util.formatTime(e);
    // console.log(time)
    return rTime
  },
  // 显示更多内容
  showMoreContent:function(e){
    var note = e.currentTarget.dataset.note
    var showMore = this.data.showMore
    wx.showLoading({
      title: '加载中...',
    })
    if(note=='allTest'){
      var paperQtt = this.data.paperQtt
      var allPaper = this.data.allPaper
      db.collection('informationOEM').where({
        catelogue:'paper',
      }).orderBy('submitTime','desc').skip(allPaper.length).get().then(res=>{
        allPaper = allPaper.concat(res.data)
        showMore[note]=0
        wx.hideLoading()
        wx.showToast({
          title: '加载成功！',
        })
        this.setData({
          allPaper:allPaper,
          showMore:showMore,
        })
      })
    }else if(note=='allReply'){
      var replyQtt = this.data.replyQtt
      var thisPaper = this.data.thisPaper
      var paperID = this.data.paperID
      db.collection('informationOEM').where({
        catelogue:'reply',
        paperID: paperID, 
      }).orderBy('submitTime','desc').skip(thisPaper.length).get().then(res=>{
        console.log(res)
        thisPaper=thisPaper.concat(res.data)
        for(var i in thisPaper){
          var rTime = this.getReadableTime(thisPaper[i].submitTime)
          // console.log(rTime)
          thisPaper[i].rTime = rTime
        }
        console.log(thisPaper)
        if(replyQtt<=thisPaper.length){
          showMore[note]= 0
        }
        console.log(showMore,showMore[note],note,thisPaper.length)
        wx.hideLoading()
        wx.showToast({
          title: '加载成功！',
        })
        this.setData({
          thisPaper:thisPaper,
          showMore:showMore,
        })
      })
    }else if(note=='myReply'){
      var openid = this.data.openid
      var shQtt = this.data.shQtt
      var scoreHistory = this.data.scoreHistory
      db.collection('informationOEM').where({
        catelogue:'reply',
        _openid: openid,
      }).orderBy('submitTime','desc').skip(scoreHistory.length).get().then(res=>{
        scoreHistory = scoreHistory.concat(res.data)
        showMore[note]=0
        wx.hideLoading()
        wx.showToast({
          title: '加载成功！',
        })
        for(var i in scoreHistory){
          var rTime = this.getReadableTime(scoreHistory[i].submitTime)
          scoreHistory[i].rTime = rTime
        }
        this.setData({
          scoreHistory:scoreHistory,
          showMore:showMore,
          shQtt:shQtt,
        })
      })
    }else if(note=='question'){
      var dataChosen = this.data.dataChosen
      var chosenQtt = this.data.chosenQtt
      var cq0 = this.data.cq0
      var cq1 = this.data.cq1
      var cq2 = this.data.cq2
      var cq3 = this.data.cq3
      db.collection('databaseOEM').where(
        {
          class: _.in(cq0), 
          type: _.in(cq1),
          difficulty: _.in(cq2),
          raiserID: _.in(cq3), 
        }).orderBy('submitTime','desc').skip(dataChosen.length).get().then(res=>{
          dataChosen = dataChosen.concat(res.data)
          if(chosenQtt>dataChosen.length){
            showMore.question = true
          }else{
            showMore.question = false
          }
          this.setData({
            dataChosen:dataChosen,
            showMore: showMore,
          },()=>{
            wx.hideLoading()
          })
      })
    }
  },
  // 打开主页下某一个板块
  plus1:function(e){
    console.log('开模块键被调用')
    var that = this
    var openid = this.data.openid
    var userInfo = this.data.userInfo
    var buttonSet = this.data.buttonSet
    var idx = e.currentTarget.dataset.idx
    if(userInfo.length==0||!userInfo){
      wx.showToast({
        title: '请先登录！',
        icon: 'none',
      })
    }else{
      var showMore = this.data.showMore
      showMore.question = false
      buttonSet[idx]+=1
      if(idx==2&&buttonSet[idx]%2==1){
        wx.showLoading({
          title: '试卷读取中...',
        })
        db.collection('informationOEM').where({
          catelogue:'paper',
        }).count().then(res=>{
          var paperQtt = res.total
          db.collection('informationOEM').where({
            catelogue:'paper',
          }).orderBy('submitTime','desc').get().then(res=>{
            
            var showReplyer = []
            var allPaper = res.data
            for(var i in allPaper){
              showReplyer.push(0)
            }
            if(allPaper.length<paperQtt){
              showMore.allTest = 1
            }
            wx.hideLoading()
            this.setData({
              allPaper:allPaper,
              showReplyer:showReplyer,
              showMore:showMore,
              paperQtt:paperQtt,
            })
          })
        })
      }else if(idx==3&&buttonSet[idx]%2==1){
        this.searchVironSet()
      }else if(idx==1&&buttonSet[idx]%2==1){
        this.searchVironSet()
      }else if(idx==5&&buttonSet[idx]%2==1){
        wx.showLoading({
          title: '读取试卷中...',
        })
        db.collection('informationOEM').where({
          catelogue: 'paper',
        }).orderBy('submitTime','desc').get().then(res=>{
          // console.log(res)
          var dateChs = res.data[0].dateChs
          db.collection('informationOEM').where({
            dateChs: dateChs,
            catelogue: 'paper',
            status: true,
            locked: true,
          }).get().then(res=>{
            // console.log(res)
            var latestPaper = res.data
            wx.hideLoading()
            wx.showToast({
              title: '试卷读取成功！',
              success(res){
                that.setData({
                  latestPaper:latestPaper,
                })
              }
            })
          })
        })
      }else if(idx==6&&buttonSet[idx]%2==1){
        wx.showLoading({
          title: '读取中...',
        })
        db.collection('informationOEM').where({
          _openid: openid,
          catelogue: 'reply'
        }).count().then(res=>{
          var shQtt = res.total
          db.collection('informationOEM').where({
            _openid: openid,
            catelogue: 'reply'
          }).orderBy('submitTime','desc')
          // .limit(2)
          .get().then(res=>{
            var scoreHistory = res.data
            for(var i in scoreHistory){
              var rTime = this.getReadableTime(scoreHistory[i].submitTime)
              scoreHistory[i].rTime = rTime
            }
            if(scoreHistory.length<shQtt){
              showMore.myReply = 1
            }
            wx.hideLoading({
              success: (res) => {},
            })
            this.setData({
              scoreHistory: res.data,
              shQtt: shQtt,
              showMore: showMore,
            })
          })
        })

      }
      this.setData({
        buttonSet:buttonSet,
      })
    }
  },
  // 搜索基本环境设置
  searchVironSet:function(e){
    var that = this
    wx.showLoading({
      title: '建立筛选中...',
    })
    console.log('我被调用了')
    db.collection('databaseOEM').count().then(res=>{
      var showMore = this.data.showMore
      showMore.question = false
      var allQst = res.total
      this.setData({
        allQst:allQst,
        dataChosen:[],
        qstSearch:[1,0],
        chooseAll: [false,true,true,true],
        cq08:false,
        cq00:true,
        chosenQtt: 0,
        showMore:showMore,
      })
      wx.hideLoading()
    })
  },
  // 年份和季度的输入
  dateCH:function(e){
    // console.log(e)
    var idx3 = e.currentTarget.dataset.idx3
    var date = this.data.date
    var chs = e.detail.value
    var dateChs = this.data.dateChs
    dateChs[idx3] = date[idx3][chs]
    this.setData({
      dateChs:dateChs,
    })
  },
  // 备注信息输入
  paperNote:function(e){
    console.log(e.detail.value)
    this.setData({
      versionNote:e.detail.value
    })
  },
  // 判断是不是数字
  irn:function(e){
    if(e==''||e==null){
      return false
    }
    if(isNaN(e)){
      return true
    }else{
      return false
    }
  },
  // 题目和分数的输入
  numInp:function(e){
    var idx2 = e.currentTarget.dataset.idx2
    var score = this.data.score
    var temp = e.detail.value
    console.log(this.irn(e))
    if(!this.irn(temp)){
      score[idx2] = parseInt(e.detail.value)
      // console.log(score)
      this.setData({
        score:score,
      })
    }else{
      wx.showToast({
        title: '请输入一个数字！',
        icon: 'none',
      })
    }
  },
  // 推出试卷中选哪些大类
  productChs:function(e){
    console.log(e.detail.value)
    this.setData({
      myProduct: e.detail.value
    })
  },
  // 提交所有的出卷信息
  submitTestPaper:function(e){
    var dateChs = this.data.dateChs
    var score = this.data.score
    console.log(score)
    var myProduct = this.data.myProduct
    var nextStep = 1
    var note = this.data.versionNote
    if(dateChs[0]=='选年份'||dateChs[1]=='选季度'){
      wx.showToast({
        title: '必须输入年份和季度',
        icon:'none',
      })
      nextStep = 0
    }
    if(note==''||note==undefined||note==null){
      wx.showToast({
        title: '必须输入2个字符的备注',
        icon: 'none',
      })
      nextStep = 0
    }else if(note.length>2){
      wx.showToast({
        title: '备注不能超过2个字符',
        icon: 'none',
      })
      nextStep = 0
    }
    // console.log('时间状态是',nextStep)
    if(nextStep){
      console.log('到了题+分这一步')
      for(var j in score){
        if(!score[j]){
          wx.showToast({
            title: '必须输入题数和分值',
            icon: 'none',
          })
          nextStep = 0
          break
        }
      }
    }
    // console.log('题分状态是',nextStep)
    if(nextStep){
      console.log('到了分类这一步')
      if(!myProduct||myProduct.length==0){
        console.log('大类没选上')
        wx.showToast({
          title: '至少选择一个产品大类',
          icon: 'none',
        })
      }else{
        console.log('大类选上了')
        wx.showLoading({
          title: '生成试卷中...',
        })
        db.collection('databaseOEM').aggregate().match({
          class: _.in(myProduct),
          type: '单选题',
        }).sample({size:score[0]}).end().then(res=>{
          var singleQ = res.list
          db.collection('databaseOEM').aggregate().match({
            class:_.in(myProduct),
            type: '多选题',
          }).sample({size:score[1]}).end().then(res=>{
            var multiQ = res.list
            db.collection('databaseOEM').aggregate().match({
              class:_.in(myProduct),
              type: '是非题',
            }).sample({size:score[2]}).end().then(res=>{
              var tfQ = res.list
              db.collection('informationOEM').where({
                catelogue:'paper',
                dateChs: dateChs,
              }).count().then(res=>{
                var version = 'V'+ (parseInt(res.total)+1)+'.0'+'_'+note
                console.log(version)
                db.collection('informationOEM').add({
                  data:{
                    score: score,
                    dateChs: dateChs,
                    myProduct: myProduct,
                    singleQ: singleQ,
                    multiQ: multiQ,
                    tfQ: tfQ,
                    catelogue: 'paper',
                    submitTime: this.getTime2(),
                    version: version,
                    status: true,
                    locked: false,
                  },
                }).then(res=>{
                  wx.hideLoading()
                  wx.showToast({
                    title: '试卷生成成功！',
                  })
                  this.setData({
                    score: [0,0,0,0,0,0],
                    dateChs:['选年份','选季度'],
                    name: '',
                  })
                })
              })
            })
          })
        })
      }
    }
  },
  // 被选题目被选次数+1
  selectedPlusOne:function(question){
    var that = this
    for(var i in question){
      if(question[i].selectedTimes){
        question[i].selectedTimes+=1
      }else{
        question[i]['selectedTimes']=1
      }
      // wx.cloud.callFunction({
      //   name:'updateQuestion',
      //   data:{
      //     id:question[i]._id,
      //     selectedTimes:question[i].selectedTimes
      //   },
      //   success(res){

      //   },
      //   fail(res){

      //   }
      // })
    }
    console.log(question)
  },
  // 被选题目被选次数+1
  selectedPlusOne:function(question){
    var that = this
    for(var i in question){
      question[i].selectedTimes-=1
      // wx.cloud.callFunction({
      //   name:'updateQuestion',
      //   data:{
      //     id:question[i]._id,
      //     selectedTimes:question[i].selectedTimes
      //   },
      //   success(res){

      //   },
      //   fail(res){

      //   }
      // })
    }
    console.log(question)
  },  
  // 显示答卷人
  showReplyer:function(e){
    // console.log('显示答卷人键被按下')
    var showReplyer = this.data.showReplyer
    var allPaper = this.data.allPaper
    var idx = e.currentTarget.dataset.idx
    var showMore = this.data.showMore 
    if(showReplyer[idx]==0){
      wx.showLoading({
        title: '加载答卷人中...',
      })
      for(var i in showReplyer){
        showReplyer[i]=0
      } 
      showReplyer[idx]+=1
      showMore['allReply'] = 0
      db.collection('informationOEM').where({
        catelogue:'reply',
        paperID: allPaper[idx]._id,
      }).count().then(res=>{
        var replyQtt = res.total
        db.collection('informationOEM').where({
          catelogue:'reply',
          paperID: allPaper[idx]._id, 
        }).orderBy('submitTime','desc').get().then(res=>{
          var thisPaper = res.data
          if(thisPaper.length==0){
            wx.showToast({
              title: '尚无人答题',
              icon: 'none'
            },)
          }
          for(var i in thisPaper){
            var rTime = this.getReadableTime(thisPaper[i].submitTime)
            // console.log(rTime)
            thisPaper[i].rTime = rTime
          }
          if(thisPaper.length<replyQtt){
            showMore.allReply = 1
          }
          wx.hideLoading()
          this.setData({
            thisPaper: thisPaper,
            showReplyer:showReplyer,
            showMore: showMore,
            replyQtt: replyQtt,
            paperID: allPaper[idx]._id,
          })
        })
      })
    }else{
      // console.log('答卷人已显示')
    }
  },
  // 选择区域或者公司
  spCH:function(e){
    console.log(e)
    var spIdx = e.currentTarget.dataset.spidx
    var myChs = e.detail.value
    var spRegion = this.data.spRegion
    var spRange = this.data.spRange
    var spInfo = this.data.spInfo
    var paperID = this.data.paperID
    var showMore = this.data.showMore 
    console.log(spIdx,myChs,spRegion,spRange,spInfo)
    wx.showLoading({
      title: '筛选中...',
    })
    if(spIdx==0){
      spInfo[0] = spRegion[myChs]
      spInfo[1] = ''
      db.collection('informationOEM').where({
        catelogue:'reply',
        paperID: paperID,
        'spInfo.0': spInfo[0],
        }).orderBy('submitTime','desc').get().then(res=>{
        var thisPaper = res.data
        if(thisPaper.length==0){
          wx.showToast({
            title: '此区域无人答题',
            icon: 'none'
          })
        }
        for(var i in thisPaper){
          var rTime = this.getReadableTime(thisPaper[i].submitTime)
          // console.log(rTime)
          thisPaper[i].rTime = rTime
        }
        var showMore = this.data.showMore
        showMore['allReply']=0
        // if(thisPaper.length<replyQtt){
        //   showMore.allReply = 1
        // }
        wx.hideLoading()
        this.setData({
          thisPaper: thisPaper,
          showMore: showMore,
          spInfo:spInfo,
        })
      })
    }else{
      spInfo[1] = spRange[spInfo[0]][myChs]
      console.log(spInfo)
      db.collection('informationOEM').where({
        catelogue:'reply',
        paperID: paperID,
        'spInfo.0': spInfo[0],
        'spInfo.1': spInfo[1],
        }).orderBy('submitTime','desc').get().then(res=>{
        var thisPaper = res.data
        if(thisPaper.length==0){
          wx.showToast({
            title: '此公司无人答题',
            icon: 'none'
          })
        }
        for(var i in thisPaper){
          var rTime = this.getReadableTime(thisPaper[i].submitTime)
          // console.log(rTime)
          thisPaper[i].rTime = rTime
        }
        var showMore = this.data.showMore
        showMore['allReply']=0
        // if(thisPaper.length<replyQtt){
        //   showMore.allReply = 1
        // }
        wx.hideLoading()
        this.setData({
          thisPaper: thisPaper,
          showMore: showMore,
          spInfo:spInfo,
        })
      })
    }
    this.setData({
    })
  },
  // 提交信息生成随机测试
  randomTest:function(e){
    wx.showToast({
      title: '此功能尚未开发完全，请耐心等候',
    })
  },  
  // 输入题面
  qstName:function(e){
    this.setData({
      qstContent: e.detail.value
    })
  },
  // 输入四个选项
  qstChoice:function(e){
    var idx = e.currentTarget.dataset.idx
    var choice = e.detail.value
    var myAnswer = this.data.myAnswer
    myAnswer[idx] = choice
    console.log(myAnswer)
    this.setData({
      myAnswer:myAnswer,
    })
  },
  // 输入正确答案
  qstRight:function(e){
    this.setData({
      rightAns: e.detail.value
    })
  },
  // 输入题目大类
  myChoiceClass:function(e){
    var myClass = e.detail.value
    this.setData({
      myClass: myClass,
    })
  },
  // 输入题目类别
  myChoiceType:function(e){
    var myType = e.detail.value
    this.setData({
      myType:myType,
    })
  },
  // 输入题目难度
  myChoiceDiff:function(e){
    var myDiff = e.detail.value
    this.setData({
      myDiff: myDiff,
    })
  },  
  // 提交所出题目
  submitQST:function(e){ 
    var that =this
    var userInfo = this.data.userInfo
    var myClass = this.data.myClass
    var myType = this.data.myType
    var qstContent = this.data.qstContent
    var myAnswer = this.data.myAnswer
    var difficulty = this.data.myDiff 
    var rightAns = this.data.rightAns
    var allInput= [] 
    if(myType=='是非题'){
      var temp = [myClass,myType,qstContent,rightAns,difficulty]
    }else{
      for(var i in myAnswer){
        allInput.push(myAnswer[i])
      }
      var temp = allInput.concat([myClass,myType,qstContent,rightAns,difficulty])
    }
    console.log(temp)
    for(var i in temp){
      if(!temp[i]){
        wx.showToast({
          title: '输入不能有空置',
          icon: 'none',
        })
        var sthWrong = 1
      }
    }
    if(!sthWrong){
      wx.showLoading({
        title: '上传中...',
      })
      db.collection('databaseOEM').add({
        data:{
          class: myClass,
          type: myType,
          answer: rightAns,
          choice: myAnswer,
          raiserID: userInfo._id,
          raiserName: userInfo.nickName,
          question: qstContent,
          difficulty:difficulty,
          status: true,
          submitTime: this.getTime2(),
        },
        success(res){
          wx.hideLoading()
          wx.showToast({
            title: '上传成功！',
          })
          that.setData({
            myAnswer:{'A':'','B':'','C':'','D':''},
            name:'',
            buttonSet: [0,0,0,0,1,0,0],
          })
        },
        fail(res){
          wx.showToast({
            title: '上传失败',
            icon: 'none'
          })
        }
      })
    }
  },
  // 开始正式做题
  navigateToTest:function(e){
    var that = this
    var userInfo = this.data.userInfo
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
      // console.log(e)
      var latestPaper = this.data.latestPaper
      var idx4 = e.currentTarget.dataset.idx4
      // console.log(latestPaper[idx4])
      var myPaper = JSON.stringify(latestPaper[idx4])
      // console.log(myPaper)
      wx.navigateTo({
        url: '/pages/061_myTest/myTest?myPaper='+encodeURIComponent(myPaper),
      })
    }
  },
  // 跳转到编辑未封卷的试卷
  navigateToEditPaper:function(e){
    var id = e.currentTarget.dataset.pid
    wx.navigateTo({
      url: '/pages/061_myTest/myTest2?id='+id,
    })
  },
  // 长按删除未封卷的试卷
  deletePaper:function(e){
    var id = e.currentTarget.dataset.pid
    var idx = e.currentTarget.dataset.idx
    var allPaper = this.data.allPaper
    var that = this
    allPaper.splice(idx,1)
    wx.showModal({
      content: '真的要删除这份试卷嘛？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '删除中',
          })
          wx.cloud.callFunction({
            name:'deletePaper',
            data:{
              id:id,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '删除成功！',
              })
              that.setData({
                allPaper:allPaper,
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
  answerLocking:function(e){
    var answerLock = this.data.answerLock
    var basicInfoID = this.data.basicInfoID
    var that = this
    wx.showModal({
      content: '确定要切换答案显示吗？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '切换中...',
          })
          answerLock = !answerLock
          wx.cloud.callFunction({
            name:'updatePaper',
            data:{
              id:basicInfoID,
              answerLock:answerLock
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '操作成功',
              })
              that.setData({
                answerLock:answerLock,
              })
            },
            fail(res){
              console.log(res)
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
  lookupAnswer:function(e){
    var idx = e.currentTarget.dataset.idx
    var cat = e.currentTarget.dataset.cat
    if(cat=='我的记录'){
      var scoreHistory = this.data.scoreHistory
      var myAnswer = JSON.stringify(scoreHistory[idx])
      var answerLock = this.data.answerLock
      if(answerLock){
        wx.showToast({
          title: '考试时答案锁定',
        })
      }else{
        wx.navigateTo({
          url: '/pages/061_myTest/myTest?myAnswer='+encodeURIComponent(myAnswer),
        })
      }
    }else if(cat=='所有记录'){
      var thisPaper = this.data.thisPaper
      var myAnswer = JSON.stringify(thisPaper[idx])
      wx.navigateTo({
        url: '/pages/061_myTest/myTest?myAnswer='+encodeURIComponent(myAnswer),
      })
    }
  },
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
            userInfo: '',
            buttonSet: [0,0,0,0,0,0,0],
            ifLogin: false,
          })
        }
      }
    })
  },
  onShow:function(e){
    // var buttonSet = this.data.buttonSet
    // if(buttonSet[3]%2==1){
    //   this.searchIt()
    // }
    // this.setData({
    //   buttonSet: [0,0,0,0,0,0,0],
    // })
  },
  testX:function(e){
    // var id = '18ed0968617b8224026a8e1b10093508'
    // db.collection('informationOEM').doc(id).get().then(res=>{
    //   var paper = res.data
    //   this.selectedPlusOne(paper.tfQ)
    // })
    // db.collection('databaseOEM').get().then(res=>{
    //   wx.showLoading({
    //     title: '加载中...',
    //   })
    //   wx.cloud.callFunction({
    //     name: 'toExcel',
    //     success(res){
    //       console.log('suc',res)
    //       wx.hideLoading()
    //     },
    //     fail(res){
    //       console.log('fai',res)
    //       wx.hideLoading()
    //     }
    //   })
    // })
  },
  test:function(e){
    wx.showLoading({
      title: '加载中...',
    })
    wx.cloud.callFunction({
      name: 'test',
      success(res){
        const xlsx = require('../../node_modules/node-xlsx')
        var qstData = res.result.data
        let dataCVS = 'testX1.xlsx'
        //2，定义存储数据
        let alldata = []
        let row = ['分类','难度','状态'];
        alldata.push(row);
        for(let key in qstdata){
          let arr = [];
          arr.push(qstdata[key].class)
          arr.push(qstdata[key].difficulty)
          arr.push(qstdata[key].status)
          alldata.push(arr)
        }
        //3，把数据保存到excel里
        var buffer  = xlsx.build([{
          name: "myTestSheet",
          data:alldata,
        },
        {
          name: "myTestSheet2",
          data:alldata,
        }
      ])
        //4，把excel保存到云存储
        wx.cloud.uploadFile({
          cloudPath:dataCVS,
          fileContent:buffer,
          success(res){
            wx.hideLoading()
            wx.showToast({
              title: '上传成功！',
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
    })
  },
  getFileUrl(fileID){
    wx.cloud.getTempFileURL({
      fileList:[fileID],
      success(res){
        console.log('链接：',res.fileList[0].tempFileURL)
      },
      fail(res){
        console.log('获取连接失败')
      }
    })
  },
  test2(userdata){
    let that = this
    wx.cloud.callFunction({
      name:'toExcel',
      data:{
        userdata:userdata
      },
      success(res){
        console.log('保存成功',res)
        that.getFileUrl(res.result.fileID)
      },
      fail(res){
        console.log('保存失败')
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
  onShareAppMessage: function () {

  }
})