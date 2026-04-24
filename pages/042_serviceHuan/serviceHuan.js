const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command
Page({
  data: {
    year:'',
    month:'',
    day:'',
    weekArr: ['日', '一', '二', '三', '四', '五','六'],
    dateArr:[],
    firstDay:'',
    lastDay:'',
    param:null,
    clockNum:3,
    aSwit:false,
    info:{ability:['S','A','B','C'], teaching:['S','A','B','C']},
    inputCont:{name:'',teaching:'',ability:'',type:'',note:''},
  },
  onLoad(options) {
    db.collection('introduction').where({
      name:'欢哥的能力范围'
    }).get().then(res=>{
      console.log(res.data[0])
      this.setData({
        huange:res.data[0]
      })
    })
    this.getDate();
    this.setDate();
    var res = wx.getSystemInfoSync();
    this.setData({
     param:res.windowHeight/12,
    })
  },
  // 获取当前时间
  getTime: function(options){
    var time = util.formatTime(new Date());
    // console.log(time)
    return time
  },
  // 获取当前时间的初始格式
  getTime2: function(options){
    var time = new Date();
    // console.log(time)
    return time
  },
  getDate: function () { //获取当月日期
    var mydate = new Date();
    var year = mydate.getFullYear();
    var month = mydate.getMonth();
    var months = month + 1;
    this.data.year = year;
    this.data.month = months;
    this.data.day = mydate.getDate();
    var fist = new Date(year, month, 1);
    this.data.firstDay = fist.getDay();
    var last = new Date(year, months, 0); 
    this.data.lastDay = last.getDate();
    
    this.setData({
     year: this.data.year,
     month: this.data.month,
     day: this.data.day,
     firstDay: this.data.firstDay,
     lastDay: this.data.lastDay
    })
    console.log("今天：" + this.data.day);
  },
  setDate: function () {
    for (var i = 1; i < this.data.lastDay + 1; i++) {
     this.data.dateArr.push(i);
    }
    this.setData({
     dateArr: this.data.dateArr,
     firstDay: this.data.firstDay
    })
  },
  prevMonth:function(){ //上一月
    var months="";
    var years="";
    if(this.data.month ==1){
     years=this.data.year-1
     this.data.month=12;
     months=this.data.month;
    }else{
     years=this.data.year;
     months = this.data.month - 1;
    }
     
    var first = new Date(years, months-1, 1);
    this.data.firstDay = first.getDay();
    var last = new Date(years, months, 0);
    this.data.lastDay = last.getDate();
     
    this.setData({
     month: months,
     year:years,
     firstDay: this.data.firstDay,
     lastDay: this.data.lastDay
    })
    
    this.data.dateArr = [];
    for (var i = 1; i < this.data.lastDay + 1; i++) {
     this.data.dateArr.push(i);
    }
    this.setData({
     dateArr: this.data.dateArr
    })
  },
  nextMonth:function(){ //下一月
    var months="";
    var years="";
    if(this.data.month== 12){
     this.data.month=0;
     months = this.data.month;
     years = this.data.year+1;
    }else{
     months = this.data.month+1;
     years = this.data.year;
    }
    var months = this.data.month + 1;
    var first = new Date(years, months-1,1);
    this.data.firstDay= first.getDay();
    var last = new Date(years,months,0);
    this.data.lastDay= last.getDate();
    this.setData({
     month: months,
     year:years,
     firstDay:this.data.firstDay,
     lastDay:this.data.lastDay
    })
    
    this.data.dateArr = [];
    for (var i = 1; i < this.data.lastDay + 1; i++) {
     this.data.dateArr.push(i);
    }
    this.setData({
     dateArr: this.data.dateArr
    })
  },
  // 点击展开项目添加
  addSwitch:function(e){
    this.setData({
      aSwit: !(this.data.aSwit)
    })
  },
  // 输入项目添加的内容
  itemInput:function(e){
    // console.log(e)
    var inputCont = this.data.inputCont
    inputCont[e.currentTarget.dataset.ii]=e.detail.value
    this.setData(inputCont)
  },
  // 提交项目添加的内容
  submitItem:function(e){
    var inputCont = this.data.inputCont
    var huange = this.data.huange
    huange.project[inputCont.name]=inputCont
    var that = this
    wx.showModal({
      content: '提交后不可修改',
      showCancel: true,
      title: '确实要提交啊？',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '提交中...',
          })
          console.log(huange._id,huange.project)
          wx.cloud.callFunction({
            name:'updateIntro',
            data:{
              id:huange._id,
              project:huange.project,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '提交成功',
              })
              that.setData({
                huange:huange,
                inputCont: {name:'',teaching:'',ability:'',type:'',note:''},
                aSwit: false,
              })
            },
            fail(res){
              console.log(res)
              wx.hideLoading()
              wx.showToast({
                title: '提交失败',
                icon:'none'
              })
            }
          })
        }
      }
    })
  },
  onPullDownRefresh() {

  },
  onShareAppMessage() {

  }
})