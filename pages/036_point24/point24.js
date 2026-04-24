const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({

  // 代表阶段的值和背景图片一张
  data: {
    phrase: 0,
    covered: true,
    pokerBack: "cloud://seradisccloud-100-4oka3.7365-seradisccloud-100-4oka3-1300058667/guessNum/弃牌堆.jpg",
  },
  // 上手只算下弃牌堆
  onLoad: function (options) {
    wx.setKeepScreenOn({
      keepScreenOn: true
    })
    var that = this
    wx.cloud.callFunction({
      name: 'getPokers',
      success(res){
        var pokers = res.result.data
        var pokersCL = pokers.slice(5,15).concat(pokers.slice(18,28)).concat(pokers.slice(31,41)).concat(pokers.slice(44,54))
        // console.log(pokersCL)
        pokers.splice(0,2)
        that.setData({
          pokers: pokers,
          pokersCL: pokersCL,
        })
      }
    })
  },
  // 进行到下一步
  nextStep: function(res){
    var phrase = parseInt(res.currentTarget.dataset.phrase)
    var mode = res.currentTarget.dataset.mode
    if(mode){
      if(mode=='withJQK'){
        var allCards = this.data.pokers.slice(0,52)
      }else if(mode=='withoutJQK'){
        var allCards = this.data.pokersCL.slice(0,40)
        // console.log(allCards)
      }
      allCards.sort(this.sortit)
      var usedCards = allCards.splice(0,4)
      this.setData({
        allCards: allCards,
        usedCards: usedCards,
        fourCards: usedCards,
        covered: true,
      })
    }
    this.setData({
      phrase: phrase+1,
    })
  },
  sortit: function(e){
    return 0.5 - Math.random();
  },
  flipit: function(e){
    this.setData({
      covered: false,
    })
  },
  changeThem: function(e){
    var allCards = this.data.allCards
    if(allCards.length<1){
      wx.showToast({
        title: '牌已用完，请重新洗牌',
        icon: 'none'
      })
    }else if(allCards.length<4){
      wx.showToast({
        title: '牌数不够，请单张换牌',
        icon: 'none'
      })
    }else{
      var fourCards = allCards.splice(0,4)
      var usedCards = this.data.usedCards
      usedCards = usedCards.concat(fourCards)
      this.setData({
        allCards:allCards,
        usedCards: usedCards,
        fourCards: fourCards,
      })
    }

  },
  changeit: function(e){
    var allCards = this.data.allCards
    if(allCards.length<1){
      wx.showToast({
        title: '牌已用完，请重新洗牌',
        icon: 'none'
      })
    }else{
      var usedCards = this.data.usedCards
      var fourCards = this.data.fourCards
      var idx = e.currentTarget.dataset.idx
      var oneCard = allCards.splice(0,1)
      // console.log(oneCard[0])
      fourCards[idx] = oneCard[0]
      usedCards = usedCards.concat(oneCard)
      this.setData({
        allCards:allCards,
        usedCards: usedCards,
        fourCards: fourCards,
      })
    }
  },
  reset:function(x){
    this.setData({
      phrase:1,
    })
  },
  test: function(e){
    var a= Math.floor(Math.random()*13+1)
    console.log(a)
  },
  onShareAppMessage: function () {

  }
})