const db = wx.cloud.database();
const _ = db.command
Page({

  /**
   * 页面的初始数据
   */
  data: {
    list:{'伟杰':[],'吉他':[],'呆萌':[],'呼呼':[],'大山':[],'奔奔':[],'宇凡':[],'小高':[],'山药':[],'戎戎':[],'伯易':[],'橘子':[],'海伦':[],'老谭':[],'良良':[],'茹比':[],'轲韡':[],'酒精':[],'阿星':[],'青萍':[],'飞飞':[],'海狸':[],'钱钱':[],'麦抠':[],'哔哩':[],'桑莫':[],'桑迪':[]},

    roles:{'备稿演讲':{volta:0,punto:2},'个体评估':{volta:0,punto:2},'主持人':{volta:0,punto:3},'即兴主持人':{volta:0,punto:3},'特别环节':{volta:0,punto:3},'总评官':{volta:0,punto:3},'时间官':{volta:0,punto:5},'哼哈官':{volta:0,punto:5},'语法官':{volta:0,punto:5},'即兴点评':{volta:0,punto:3},'海报':{volta:0,punto:1},'来宾接待':{volta:0,punto:5},'摄影师':{volta:0,punto:2},'官员致辞':{volta:0,punto:2},'会前提醒':{volta:0,punto:1},'投票+入会介绍':{volta:0,punto:1},'通告+互动':{volta:0,punto:1},'颁奖+闭会':{volta:0,punto:1},'IT官':{volta:0,punto:5},'打印员':{volta:0,punto:2},'会议经理':{volta:0,punto:5},'暖场官':{volta:0,punto:2},'来宾介绍':{volta:0,punto:1}}
  },
  onLoad: function (options) {
    var roles = this.data.roles
    db.collection("xRegularM").orderBy('_id','desc').where({
      h1:{
        $gte:375,
        $lte:385
      }
    }).get().then(res=>{
      var allMt = res.data
      // var mbList = {'大山':[],'伯易':[]} //所挑选的会员清单，待数据搜集填入
      var mbList = this.data.list
      console.log('this time',allMt)
      var mtc = []
      for(var i in allMt){
        mtc[i]={}
        for(var j in allMt[i]){
          if(j=='bHT'||j=='cGE'||j=='dPS'||j=='dIE'||j=='eST'||j=='fBT'){
            // console.log(allMt[i][j])
            for(var k in allMt[i][j]){
              mtc[i][k]=allMt[i][j][k]
            }
          }
        }
      }
      // console.log('mtc',mtc) // 整理过的每一场的版本
      for(var i in mbList){
        for(var j in mtc){
          for(var k in mtc[j]){
            // console.log(mtc[j][k])
            if(mtc[j][k].taker){
              if(i==mtc[j][k].taker.tmInfo.name[0]){
                var tempX = {name:mtc[j][k].name[0],score:mtc[j][k].score,taker:mtc[j][k].taker.tmInfo.name[0]}
                mbList[i].push(tempX)
              }
            }
          }
        }
      }
      console.log('mbList',mbList) //搜集完毕，可以看到他们都干了啥
      var mbList2 = {}
      var mbList3 = {}
      for(var i in mbList){
        var rolesNow = JSON.parse(JSON.stringify(roles))
        // console.log('rolesNow',rolesNow)
        // console.log('roles',roles)
        for(var j in rolesNow){
          for(var k in mbList[i]){
            // console.log(k,k.name)
            if(mbList[i][k].name==j){
              rolesNow[j].volta+=1
            }
          }
        }
        mbList2[i] = rolesNow
        var xx = 0
        var yy = 0
        for(var m in mbList2[i]){
          // console.log(mbList2[i][m])
          xx+=mbList2[i][m].volta
          yy+=mbList2[i][m].volta*mbList2[i][m].punto
        }
        // console.log(i)
        mbList3[i] = {}
        mbList3[i].punto = yy
        mbList3[i].volta = xx
      }

      console.log('mbList2',mbList2)
      console.log('mbList3',mbList3)
      this.setData({
        mbList2:mbList2,
        mbList3:mbList3,
      })
    })
  },
  
  test:function(event){
    var count2 = [[3,6,1],[2,7,3],[9,1,3],[3,6,4],[3,7,2],[9,6,3]]
    function compare(property) {
      return function (a, b) {
        var value1 = a[property]
        var value2 = b[property]
        return value2 - value1
      }
    }
    var cnt = event.target.dataset.seta
    var newCount = count2.sort(compare(cnt))
    this.setData({
      newCount:newCount
    })
  },
  test2:function(event){
    var count2 = [[3, 6, 1], [2, 7, 3], [9, 1, 3], [3, 5, 4], [3, 7, 2], [9, 6, 3]]
    var cnt = parseInt(event.target.dataset.seta) 
    console.log(cnt+1)
    function stc (a,b){
      if(a[cnt]===b[cnt]){
        if(a[cnt+1]>b[cnt+1]){
          return -1
        } else if (a[cnt + 1] < b[cnt + 1]){
          return 1
        } else {
          return 0
        }
      } else if (a[cnt] > b[cnt]){
        return -1
      } else {
        return 1
      }
    }
    var newCount = count2.sort(stc)
    this.setData({
      newCount: newCount
    })
  },
})