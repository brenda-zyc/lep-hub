// 2点整=1702188000000 2点半=1702189800000 
// 3点整=1702191600000 3点半=1702193400000
// 4点整=1702195200000 4点半=1702197000000
// 5点整=1702198800000 5点半=1702200600000 
// 6点整=1702202400000 6点半=1702204200000

const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
var util2 = require('../../utils/util2.js')
const _ = db.command
Page({
  data: {
    timerVer:false
  },
  onLoad(options) {
		var info = getCurrentPages().slice(-2,-1)[0].data
		this.setData(info)
    var sd = info.sd
    if(sd.bHT.aTTE2.status%2==1){
      sd.bHT.aTTE.taker.tmInfo.name[0]+='+'
      sd.bHT.aTTE.taker.tmInfo.title=sd.bHT.aTTE2.taker.nickName
    }
    sd.bHT.aTTE.name=["主持人开场","TME Address"]
    sd.bHT.bTTM.name=["即兴主题："+sd.bHT.bTTM.topic,"Table Topic："+sd.bHT.bTTM.topic]
    sd.bHT.cSPC.name=["特别环节："+sd.bHT.cSPC.topic,"Special Act："+sd.bHT.cSPC.topic]
    sd.aGS.GS.name=["《"+sd.aGS.GS.topic+"》","《"+sd.aGS.GS.topic+"》"]
    sd.cGE.dGRM.name=["语法官报告","Grammarian Report"]
    sd.cGE.cACT.name=["哼哈官报告","Ah-Counter Report"]
    sd.cGE.bTMR.name=["时间官报告","Timer Report"]
    sd.cGE.aGE.name=["总评官报告","GE Report"]
    var introGE = {name:['总评团队介绍','General Evaluation Team Introduction'],time:6,taker:sd.cGE.aGE.taker,status:1}
    var breakTime = {name:['中场休息','Break Time'], time:3,status:1}
    var x = parseInt(sd.aGS.GS.time)
    sd.aGS.GS.color={"g":Math.round(x*0.8),"y":Math.round(x*0.9),"r":x}
    var y = parseInt(sd.bHT.bTTM.time)
    sd.bHT.bTTM.color={"g":Math.round(y*0.8),"y":Math.round(y*0.9),"r":y}
    var z = parseInt(sd.bHT.cSPC.time)
    sd.bHT.cSPC.color={"g":Math.round(z*0.8),"y":Math.round(z*0.9),"r":z}
    if(sd.h1<=386){
      
    }else{
      var rdoa = {name:['会前致辞','Official Address'],time:3,taker:sd.eST.eOA.taker,status:1}
      var agd1 = [sd.eST.aSAA1,sd.eST.bSAA2,sd.eST.eOA,sd.bHT.aTTE,introGE]
    }

    
    for(var i in agd1){
      agd1[i].turn = parseInt(i)+1
    }
    if(sd.h1<=386){
      var agdTemp = [sd.aGS.GS,sd.bHT.bTTM,sd.bHT.cSPC,sd.eST.cGI,breakTime]
    }else{
      var cgi = {name:['访客介绍','Guest Introduction'],time:3,taker:sd.bHT.aTTE.taker,status:1}
      var agdTemp = [sd.aGS.GS,sd.bHT.bTTM,sd.bHT.cSPC,cgi,breakTime]
    }
		for(var i in sd.dPS){
      sd.dPS[i].taker2 = sd.dIE[i].taker
      sd.dPS[i].color = {"g":5,"y":6,"r":7}
      sd.dPS[i].color2 = {"g":2,"y":2.5,"r":3}
			agdTemp.push(sd.dPS[i])
    }
    sd.cGE.eTTE.color = {"g":3,"y":4,"r":5}
    sd.cGE.dGRM.color = {"g":2,"y":2.5,"r":3}
    sd.cGE.cACT.color = {"g":2,"y":2.5,"r":3}
    sd.cGE.bTMR.color = {"g":2,"y":2.5,"r":3}
    sd.cGE.aGE.color = {"g":5,"y":6,"r":7}
    agdTemp.push(sd.cGE.eTTE)
    var agd2 = []
    for(var i in agdTemp){
      if(agdTemp[i].status%2==1){
        agd2.push(agdTemp[i])
      }
    }
    // console.log(agd2)
    for(var i in agd2){
      agd2[i].turn = parseInt(i)+7
    }
    if(sd.h1<=386){
      var agd3=[sd.cGE.dGRM,sd.cGE.cACT,sd.cGE.bTMR,sd.cGE.aGE,sd.eST.gVT,sd.eST.hAD,sd.eST.iAW]
    }else{
      var vtannc = {name:['投票与通告','Vote&Announce'],time:5,taker:sd.bHT.aTTE.taker,status:1}
      var awdCls = {name:['颁奖与闭会','Award&Closing'],time:3,taker:sd.bHT.aTTE.taker,status:1}
      var agd3=[sd.cGE.dGRM,sd.cGE.cACT,sd.cGE.bTMR,sd.cGE.aGE,vtannc,awdCls]
    }
    for(var i in agd3){
      agd3[i].turn = parseInt(i)+agd1.length+agd2.length+1
    }
    var agd = agd1.concat(agd2)
    agd = agd.concat(agd3)
    this.makeAgenda(agd,sd.start)
    this.setData({
      agd:agd,
    })
    if(sd.fBT.ePST.hasOwnProperty('taker')){
      console.log(sd.fBT.ePST.hasOwnProperty('taker'))
      var intro = this.data.intro
      intro.vppr = sd.fBT.ePST.taker.nickName
      this.setData({
        intro:intro
      })
    }
  },
  // 生成Agenda
  makeAgenda:function(agd,startTime){
		var agendaList = []
		for(var j in agd){
      agd[j].start = []
      agd[j].end = []
      if(j==0){
        agd[j].start[0]=startTime
      }else{
        agd[j].start[0]=agd[j-1].end[0]+60000
      }
      agd[j].start[1]=this.getTime4(agd[j].start[0])
      agd[j].end[0]=agd[j].start[0]+parseInt(agd[j].time)*60000
      agd[j].end[1]=this.getTime4(agd[j].end[0])
      // console.log(agd[j].start,agd[j].end,agd[j].time)
      agendaList.push(agd[j])
		}
		this.setData({
			agendaList:agendaList,
		})
  },
  // 调整位置+
  adjustPos:function(e){
    var start = this.data.sd.start
    var idx = parseInt(e.currentTarget.dataset.idx) 
    var agd = this.data.agd
    agd[idx].turn-=1
    agd[idx-1].turn+=1
    agd.sort(this.compareInt2('turn'))
    this.makeAgenda(agd,start)
  },
  // 调整位置-
  adjustPosRev:function(e){
    var start = this.data.sd.start
    var idx = parseInt(e.currentTarget.dataset.idx) 
    var agd = this.data.agd
    agd[idx].turn+=1
    agd[idx-1].turn-=1
    agd.sort(this.compareInt2('turn'))
    this.makeAgenda(agd,start)
  },  
  // 切换到时间官模式
  change2Timer:function(e){
    this.setData({
      timerVer: !this.data.timerVer,
    })
  },
  // 数字对比1
  compareInt1:function(property){
    return function(a,b){
      var value1 = a[property];
      var value2 = b[property];
      return value2 - value1;
    }
  },
  // 数字对比2
  compareInt2:function(property){
    return function(a,b){
      var value1 = a[property];
      var value2 = b[property];
      return value1 - value2;
    }
  },
  // 获取某时间的标准格式
  getTime4:function(e){
    var time = util2.formatTime(new Date(e));
    // console.log(time)
    return time
  },  
  onShareAppMessage() {

  }
})