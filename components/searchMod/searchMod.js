const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command
Component({
  properties: {
    qstRange:{
      type:Array
    },
    qstType:{
      type:Array
    },
    qstDiff:{
      type:Array
    },
    designIn:{
      type:Object
    },
    myPaper:{
      type:Object
    },
    edit:{
      type:Number,
    },
    cq0:{
      type:Array,
    },
    cq1:{
      type:Array,
    },
    cq2:{
      type:Array,
    },
    cq3:{
      type:Array,
    },
    cls:{
      type:String,
    },
    qst:{
      type:String,
    }
  },
  data: {
    showMore:{allTest:0,allReply:0,myReply:0,question:0},
  },
  attached:function(e){
    var that = this
    wx.showLoading({
      title: '建立筛选中...',
    })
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
  methods: {
    // 输入搜索的要求
    searchOption:function(e){
      var qstS = e.currentTarget.dataset.qsts
      var qstSearch = this.data.qstSearch
      var showMore = this.data.showMore
      // console.log(e,qstSearch)
      if(qstS==0){
        if(qstSearch[0]==0){
          console.log('点筛选时筛选未开')
          qstSearch[0]=1
          qstSearch[1]=0
          this.setData({
            chooseAll: [false,true,true,true],
            cq08:false,
            cq00:true,
            cq0:[],
          })
        }else if(qstSearch[0]==1){
          console.log('点筛选时筛选开着')
          qstSearch[0]=0
          qstSearch[1]=1
        }
      }else if(qstS==1){
        if(qstSearch[1]==0){
          console.log('点搜索时搜索未开')
          qstSearch[1]=1
          qstSearch[0]=0
        }else if(qstSearch[1]==1){
          console.log('点搜索时搜索开着')
          qstSearch[1]=0
          qstSearch[0]=1
          this.setData({
            chooseAll: [false,true,true,true],
            cq08:false,
            cq00:true, 
            cq0:[],
          })
        }
      }
      showMore.question = false
      this.setData({
        qstSearch:qstSearch,
        dataChosen:[],
        showMore:showMore,
        chosenQtt: 0,
      })
    },
    // 根据输入条件进行搜索
    searchIt:function(e){
      var cq0 = this.data.cq0
      var cq1 = this.data.cq1
      var cq2 = this.data.cq2
      var cq3 = this.data.cq3
      var showMore = this.data.showMore
      showMore.question = false
      wx.showLoading({
        title: '筛选中...',
      }) 
      db.collection('databaseOEM').where({
        class: _.in(cq0),
        type: _.in(cq1),
        difficulty: _.in(cq2),
        raiserID: _.in(cq3),
      }).count().then(res=>{
        var chosenQtt = res.total
        db.collection('databaseOEM').where({
          class: _.in(cq0),
          type: _.in(cq1),
          difficulty: _.in(cq2),
          raiserID: _.in(cq3), 
        }).orderBy('submitTime','desc').get().then(res=>{
          var dataChosen = res.data
          if(chosenQtt>dataChosen.length){
            showMore.question = true
          }
          this.setData({
            dataChosen:dataChosen,
            chosenQtt: chosenQtt,
            showMore: showMore,
          },()=>{
            wx.hideLoading()
          })
        })
      })
    },
    // 查看题库-选择种类
    checkQst0:function(e){
      var chooseAll = this.data.chooseAll
      var qstRange = this.data.qstRange
      var lastChoice = this.data.cq0
      var temp = e.detail.value
      var spinge = temp.indexOf('全选/不选')
      var cq08 = this.data.cq08
      if(lastChoice.indexOf('全选/不选')==-1){  //按下前list里没有全选/不选
        if(spinge != -1){                      //按下后list里有了全选/不选
          // console.log('按前没有它，按后有了它')
          chooseAll[0] = true                  //checked变成true
          cq08 = true
          var cq0 = qstRange
        }else if(lastChoice.length==7&&temp.length==8){
          // console.log('按前没有它，按后凑满了八个，间接有了它')
          var cq0 = qstRange
          chooseAll[0] = true
          cq08 = true
        }else{
          // console.log('按前没有它，按后也没有它')
          var cq0 = e.detail.value
        }
      }else{                                   //按下前list里有了全选/不选
        if(spinge ==-1){                       //按下后list里没了全选/不选
          // console.log('按前有它，按后没有它')
          var cq0 = []
          chooseAll[0]=false
          cq08 = false
        }else{                                 //按下后list里还有全选/不选
          // console.log(e.detail.value)
          // console.log('按前有它，按后也有它，于是删了它')
          var cq0 = e.detail.value
          cq0.splice(spinge,1)
          cq08 = false
        }
      }
      this.setData({
        chooseAll:chooseAll,
        cq08:cq08,
        cq0:cq0,
      })
      this.searchIt()
    },
    // 查看题库-选择难度
    checkQst1:function(e){
      var cq1 = e.detail.value
      this.setData({
        cq1: cq1,
      })
      this.searchIt()
    },
    // 查看题库-选择难度
    checkQst2:function(e){
      var cq2 = e.detail.value
      this.setData({
        cq2: cq2,
      })
      this.searchIt()
    },
    // 查看题库-选择出题人
    checkQst3:function(e){
      var chooseAll = this.data.chooseAll
      var designIn = this.data.designIn
      var designInKeys = []
      var designInIDs = []
      for(var i in designIn){
        designInKeys.push(i)
        designInIDs.push(designIn[i])
      }
      var lastChoice = this.data.cq3
      var temp = e.detail.value
      var spinge = temp.indexOf('全选/不选')
      var cq00 = this.data.cq00
      if(lastChoice.indexOf('全选/不选')==-1){  //按下前list里没有全选/不选
        if(spinge != -1){                      //按下后list里有了全选/不选
          // console.log('按前没有它，按后有了它')
          chooseAll[3] = true                  //checked变成true
          var cq3 = designInIDs
          cq00 = true
        }else if(lastChoice.length==4&&temp.length==5){
          // console.log('按前没有它，按后凑满了五个，间接有了它')
          var cq3 = designInIDs
          chooseAll[3] = true
          cq00 = true
        }else{
          console.log('按前没有它，按后也没有它')
          var cq3 = e.detail.value
        }
      }else{                                   //按下前list里有了全选/不选
        if(spinge ==-1){                       //按下后list里没了全选/不选
          console.log('按前有它，按后没有它')
          var cq3 = []
          chooseAll[3]=false
          cq00 = false
        }else{                                 //按下后list里还有全选/不选
          // console.log(e.detail.value)
          // console.log('按前有它，按后也有它，于是删了它')
          var cq3 = e.detail.value
          cq3.splice(spinge,1)
          cq00 = false
        }
      }
      this.setData({
        chooseAll:chooseAll,
        cq00:cq00,
        cq3:cq3,
      })
      this.searchIt()
    },
    // 通过关键字查找
    searchByKeyword:function(e){
      var keyword = e.detail.value
      db.collection('databaseOEM').where(_.or([
        {
          answer: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        },
        {
          choice: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        },
        {
          class: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        },
        {
          question: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        },
        {
          raiserName: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        },
        {
          status: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        },
        {
          type: db.RegExp({
            regexp: keyword,
            options: 'i'
          })
        }
      ])).count().then(res=>{
        var chosenQtt = res.total
        db.collection('databaseOEM').where(_.or([
          {
            answer: db.RegExp({
              regexp: keyword,
              options: 'i'
            })
          },
          {
            choice: db.RegExp({
              regexp: keyword,
              options: 'i'
            })
          },
          {
            class: db.RegExp({
              regexp: keyword,
              options: 'i'
            })
          },
          {
            question: db.RegExp({
              regexp: keyword,
              options: 'i'
            })
          },
          {
            raiserName: db.RegExp({
              regexp: keyword,
              options: 'i'
            })
          },
          {
            status: db.RegExp({
              regexp: keyword,
              options: 'i'
            })
          },
          {
            type: db.RegExp({
              regexp: keyword,
              options: 'i'
            })
          }
        ])).get().then(res=>{
          // console.log(res.data)
          this.setData({
            dataChosen:res.data,
            chosenQtt: chosenQtt,
          })
        })
      })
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
    editQuestion:function(e){
      var edit = this.data.edit
      var dataChosen = this.data.dataChosen
      var chs = e.currentTarget.dataset.chs
      if(edit){
        console.log('我选择的是',edit)
        var question = JSON.stringify(dataChosen[chs])
        wx.navigateTo({
          url: '/pages/062_questionRev/questionRev?question='+encodeURIComponent(question),
        })
      }else{
        var antibody = dataChosen[chs]
        var myPaper = this.data.myPaper
        var cls = this.data.cls
        var qst = this.data.qst
        var that = this
        // console.log(myPaper[cls][qst])
        // console.log(antibody)
        myPaper[cls][qst]=antibody
        wx.showModal({
          content: '确定要换题嘛？',
          showCancel: true,
          title: '提示',
          success(res){
            if(res.confirm){
              wx.showLoading({
                title: '换题中...',
              })
              wx.cloud.callFunction({
                name:'updatePaper',
                data:{
                  id:myPaper._id,
                  singleQ:myPaper.singleQ,
                  multiQ:myPaper.multiQ,
                  tfQ:myPaper.tfQ,
                },
                success(res){
                  var myEventDetail = {
                    myPaper:myPaper,
                    toBeEdit:{'singleQ':-1,'multiQ':-1,'tfQ':-1},
                  }
                  var myEventOption = {}
                  that.triggerEvent('myevent',myEventDetail,myEventOption)
                  wx.hideLoading()
                  wx.showToast({
                    title: '后台换题成功！',
                    duration: 2000,
                  })
                },
                fail(res){
                  wx.hideLoading()
                  wx.showToast({
                    title: '后台换题失败！',
                  })
                }
              })          
            }
          },
        })
      }
    },
    deleteQuestion:function(e){
      var that = this
      var chs = e.currentTarget.dataset.chs
      var dataChosen = this.data.dataChosen
      var myqst = dataChosen[chs]
      // console.log(dataChosen[chs]._id)
      wx.showModal({
        content: '确实要删除此题嘛？',
        showCancel: true,
        title: '提示',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '删除中...',
            })
            wx.cloud.callFunction({
              name:'deleteQuestion',
              data:{
                id:myqst._id,
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '删除成功！',
                })
                that.searchIt()
                that.setData({
                  allQst:that.data.allQst-1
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
        },
      })
    },
  }
})
