const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
var util2 = require('../../utils/util2.js')
var util3 = require('../../utils/util3.js')
const _ = db.command
Page({
  data: {

  },
  onLoad(options) {
    db.collection('xRegularM').get().then(res=>{
      var allAct = res.data
      allAct.sort(this.compareInt2('h1'))
      var allName = []
      for (var i in allAct){
        if(allAct[i].cGE.cACT.taker!=undefined){
          allName.push(allAct[i].cGE.cACT.taker.nickName)
        }
        if(allAct[i].cGE.dGRM.taker!=undefined){
          allName.push(allAct[i].cGE.dGRM.taker.nickName)
        }
        if(allAct[i].cGE.bTMR.taker!=undefined){
          allName.push(allAct[i].cGE.bTMR.taker.nickName)
        }
      }
      var list = []
      for(var i in allName){
        if(list.indexOf(allName[i])==-1){
          list.push(allName[i])
        }
      }
      var listCount = {}
      for(var i in list){
        listCount[list[i]]=0
      }
      for(var i in listCount){
        for(var j in allName){
          if(allName[j]==i){
            listCount[i]+=1
          }
        }
      }
      console.log(list,listCount)
      this.setData({
        allAct:allAct,
        allName:allName,
        listCount:listCount,
      })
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
  onShareAppMessage() {

  }
})