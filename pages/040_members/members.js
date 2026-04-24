const db = wx.cloud.database()
const app = getApp()
const _ = db.command
Page({
  data: {
    index_no:{'nickName':0,'score':0,'scoreNew':0,'awdReason':0,'xtList':0,'bkList':0,'lord':0,'visit':0},
    idy:0,
  },
  onLoad: function (options) {
    this.getData()
    // var openid = app.globalData.openid
    // this.setData({
    //   openid:openid,
    // })
    
  },
  getData: function (options) {
    // db.collection('x').where(_.or([{a:'a'},{b:'b'}])).get()
    var that = this
    // var series = parseInt(app.globalData.series)
    var series = 100
    wx.showLoading({
      title: '加载中...',
    })
    db.collection('members').where({'rank':'国之干吏'}).get().then(res => {
      var officer = res.data
      wx.cloud.callFunction({
        name: 'getUsersWhere',
        data: {
          rank: '中流砥柱',
        },
        success(res){
          var soldier = res.result.data.concat(officer)
          console.log(series-1)
          db.collection('seradisc2').where({'h1': series-1+''}).get().then(res=>{
            var awardFinal = res.data[0].awardFinal
            // console.log(res.data,awardFinal)
            for(var i in soldier){
              for(var j in awardFinal){
                if(soldier[i]._openid==awardFinal[j]._openid){
                  soldier[i].awdReason = awardFinal[j].awdReason
                  soldier[i].scoreNew = awardFinal[j].scoreNew
                }
              }
              if(!soldier[i].awdReason){
                soldier[i].awdReason = ''
                soldier[i].scoreNew = 0
              }
            }
            that.setData({
              soldier: soldier,
              officer: officer,
            },()=>{
              wx.hideLoading()
              wx.showToast({
                title: '加载成功！',
              })
            })
          })
        },
        fail(res){
          wx.hideLoading()
          wx.showToast({
            title: '加载失败！',
            icon: 'none'
          })
        }
      })
    })
    db.collection('introduction').get().then(res=>{
      this.setData({
        cabinet: res.data[0].cabinet,
        cabSym: res.data[0].cabSym
      })
    })
  },
  itsme: function (event) {
    // console.log(event)
    var test = event.detail.userInfo
    var cnt = event.target.dataset.value
    var jobTitler = this.data.jobTitler
    var id = this.data.id
    var openid = this.data.openid
    jobTitler[cnt] = test
    jobTitler[cnt]['openid'] = openid
    this.setData({
      jobTitler: jobTitler
    })
    wx.cloud.callFunction({
      name: 'updateUser',
      data: {
        id: id,
        jt: jobTitler
      }
    })
  },
  delJob: function (event) {
    console.log(event)
    var cnt = event.currentTarget.dataset.value
    var jobTitler = this.data.jobTitler
    var id = this.data.id
    jobTitler[cnt] = []
    this.setData({
      jobTitler: jobTitler
    })
    wx.cloud.callFunction({
      name: 'updateUser',
      data: {
        id: id,
        jt: jobTitler
      }
    })
  },
  itsme2: function (event) {
    console.log(event)
    var test = event.detail.userInfo
    var cnt = event.target.dataset.value
    var member = this.data.member
    var id = this.data.id
    var openid = this.data.openid
    member[cnt] = test
    member[cnt]['openid'] = openid
    this.setData({
      member: member
    })
    wx.cloud.callFunction({
      name: 'updateUser2',
      data: {
        id: id,
        mb: member
      }
    })
  },
  delJob2: function (event) {
    var cnt = event.currentTarget.dataset.value
    var member = this.data.member
    var id = this.data.id
    member[cnt] = []
    this.setData({
      member: member
    })
    wx.cloud.callFunction({
      name: 'updateUser2',
      data: {
        id: id,
        mb: member
      }
    })
  },
  jobDes:function(e){
    wx.showLoading({
      title: '跳转中...',
    })
    var job = e.currentTarget.dataset.job
    var info = e.currentTarget.dataset.info
    var tranInfo = JSON.stringify(info)
    wx.navigateTo({
      url: '/pages/041_jobDes/jobDes?tranInfo='+tranInfo,
      success(res){
        wx.hideLoading()
      }
    })
  },
  indiDes:function(e){
    wx.showLoading({
      title: '跳转中...',
    })
    var info = e.currentTarget.dataset.info
    var userInfo = JSON.stringify(info)
    // console.log(info)
    wx.navigateTo({
      url: '/pages/052_individual/individual?userInfo='+userInfo,
      success(res){
        wx.hideLoading()
      }
    })
  },
  // 对全体会员的各个参数进行排序
  indexit:function(event){
    wx.showLoading({
      title: '排序中...',
    })
    var idi = event.currentTarget.dataset.idi
    var soldier = this.data.soldier
    var index_no = this.data.index_no
    var idy = this.data.idy
    function stc1(a, b) {
      return b[idi] - a[idi]
    }
    function stc2(a, b) {
      return a[idi] - b[idi]
    }
    function stc3(a,b){
      return b[idi].localeCompare(a[idi], 'zh-CN')
    }
    function stc4(a,b){
      return a[idi].localeCompare(b[idi], 'zh-CN')
    }
    function stc5(a, b) {
      return b[idi].length - a[idi].length
    }
    function stc6(a, b) { 
      return a[idi].length - b[idi].length
    }
    function compare(property) {
      return function (a, b) {
        var value1 = a[property]
        var value2 = b[property]
        return value2 - value1
      }
    }
    // console.log(idi)
    // console.log(soldier[3].nickName)
    // console.log(index_no[idi])
    // sele.sort(compare(idx))
    if(idi == 'score' || idi == 'scoreNew' || idi == 'visit'){
      if(index_no[idi]%2==0){
        soldier.sort(stc1)
      }else{
        soldier.sort(stc2)
      }
    }else if(idi == 'xtList' || idi == 'bkList'){
      if(index_no[idi]%2==0){
        soldier.sort(stc5)
      }else{
        soldier.sort(stc6)
      }
    }else{
      if(index_no[idi]%2==0){
        soldier.sort(stc3)
      }else{
        soldier.sort(stc4)
      }
    }

    if(idi!=idy){
      index_no = {'nickName':0,'score':0,'scoreNew':0,'awdReason':0,'xtList':0,'bkList':0,'lord':0,'visit':0},
      index_no[idi]+=1
      idy = idi
    }else{
      index_no[idi]+=1
    }
    // console.log(soldier[3].nickName)
    this.setData({
      soldier:soldier,
      index_no:index_no,
      idy:idy,
    },()=>{
      wx.hideLoading()
    })
  },

  onShow: function () {

  },
  onPullDownRefresh: function () {
    this.getData()
  },
  onReachBottom: function () {

  },
  onShareAppMessage: function () {

  }
})