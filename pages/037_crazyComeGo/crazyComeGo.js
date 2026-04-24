const audioManager = wx.getBackgroundAudioManager()
const audioM = wx.createInnerAudioContext()
const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({
  data: {
    step: 0,
    wordNo:0,
    sltCate:'请选择',
    showItem:{addWord:0,showWord:0,showMore:0},
  },
  onLoad: function (options) {
    var that = this
    db.collection('introduction').get().then(res=>{
      // console.log(res.data,res.data.length)
      var basicInfo = res.data[3]
      this.setData({
        basicInfo:basicInfo,
      })
    })
    // console.log(audioM)
    // var num = 10
    // function inc(){
    //   num--
    //   if(num>0){
    //     setTimeout(inc,1000)
    //     console.log(num) 
    //   }else{
    //     console.log('Done')
    //   }
    // }
    // setTimeout(inc,1000)
  },
  chooseCate:function(e){
    var todo = e.currentTarget.dataset.todo
    var subCate = this.data.basicInfo.subCate
    var e = e.detail.value
    var sltCate = subCate[e]
    var showItem = this.data.showItem
    var that = this
    this.setData({
      sltCate:sltCate
    },()=>{
      if(todo=='check'){
        wx.showLoading({
          title: '筛选中...',
        })
        db.collection('word0131').where({
          catelogue:_.in([sltCate])
        }).count().then(res=>{
          var ttl = res.total
          wx.cloud.callFunction({
            name:'getWord0131',
            data:{
              skp:0,
              cateChosen:[sltCate]
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '筛选成功！',
              })
              var allWord = res.result.data
              if(allWord.length<ttl){
                showItem.showMore = 1
              }else{
                showItem.showMore = 0
              }
              that.setData({
                allWord:allWord,
                showItem:showItem,
                ttl:ttl,
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '筛选失败！',
                icon: 'none',
              })
            }
          })
        })
      }
    })
  },
  chooseCate2:function(e){
    console.log(e.detail.value)
    this.setData({
      cateChosen:e.detail.value
    })
  },
  wordPlus1:function(e){
    var that = this
    var step = this.data.step
    var duration = parseInt(e.currentTarget.dataset.drt)
    console.log(duration)
    step+=1
    this.setData({
      step:step,
      timeLeft:duration,
    },()=>{
      if(step==1){
        var cateChosen = this.data.cateChosen
        db.collection('word0131').aggregate().match({
          catelogue: _.in(cateChosen), 
        }).sample({size:20}).end().then(res=>{

          var mychs=[]
          for(var i in res.list){
            mychs.push(res.list[i].name)
          }
          console.log(mychs)
          this.setData({
            mychs:mychs,
            thisWord:3,
          })
        })
        setTimeout(function(){
          that.setData({
            thisWord:2
          })
          setTimeout(function(){
            that.setData({
              thisWord:1
            })
            setTimeout(function(){
              that.setData({
                thisWord:'开始答题'
              })
              setTimeout(function(){
                var mychs = that.data.mychs
                that.setData({
                  thisWord:mychs[0],
                  myRst:[0,0] 
                }) 
                var x = duration
                function dec(){
                  duration--
                  if(duration>=0){
                    setTimeout(dec,1000)
                    that.setData({
                      timeLeft:duration,
                    })
                  }else{
                    setTimeout(function(){
                      that.setData({
                        step:2
                      })
                      setTimeout(function(){
                        that.setData({
                          step:3
                        })
                      },1000)
                    },1000)
                  }
                }
                setTimeout(dec,1000)
              },1000)
            },1000)
          },1000)
        },1000)
      }else if(step==2){
        var myRst = this.data.myRst
      }
    })
  },
  judgeIt:function(e){
    var that = this
    var myRst = this.data.myRst
    var wordNo = this.data.wordNo
    var mychs = this.data.mychs
    var audioSrc = ''
    wordNo+=1
    // console.log(wordNo,mychs[wordNo])
    var result = e.currentTarget.dataset.jdg
    if(!myRst||myRst.length==0){
      audioSrc = '/sound/wait.mp3'
    }else{
      if(result == 'true'){
        audioSrc = '/sound/yes.mp3'
        myRst[0]+=1
      }else{
        audioSrc = '/sound/no.mp3'
        myRst[1]+=1
      }
    }
    this.playAudio(audioSrc)
    setTimeout(function(){
      that.setData({
        myRst:myRst,
        thisWord: mychs[wordNo],
        wordNo: wordNo,
      })
    },500)

  },
  wordMinus:function(e){
    this.setData({
      step:0,
    })
  },
  playAudio:function(e){
    audioM.src = e
    audioM.play()
  },
  showAdd:function(e){
    var that = this
    var showItem = this.data.showItem
    var chs = e.currentTarget.dataset.chs
    var basicInfo = this.data.basicInfo
    if(chs=='aw'){
      showItem.addWord += 1
      this.setData({
        showItem:showItem,
      })
    }else if(chs=='sw'){
      showItem.showWord += 1
      this.setData({
        sltCate:'请选择'
      })
      if(showItem.showWord%2==1){
        wx.showLoading({
          title: '读取中', 
        })
        db.collection('word0131').count().then(res=>{
          var ttl = res.total
          wx.cloud.callFunction({
            name:'getWord0131',
            data:{
              skp: 0,
              cateChosen:basicInfo.subCate,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '读取成功！',
              })
              var allWord = res.result.data
              if(allWord.length<ttl){
                showItem.showMore = 1
              }else{
                showItem.showMore = 0
              }
              that.setData({
                allWord:allWord,
                showItem:showItem,
                ttl:ttl,
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '读取失败！',
                icon:'none',
              })
            }
          })
        })
      }else{
        this.setData({
          showItem:showItem,
        })
      }
    }
  },
  showMore:function(e){
    var allWord = this.data.allWord
    var ttl = this.data.ttl
    var basicInfo = this.data.basicInfo
    var that = this
    var showItem = this.data.showItem
    var sltCate = this.data.sltCate
    if(sltCate == '请选择'){
      var cateChosen=['生活','人物','地点','测试']
    }else{
      var cateChosen = [sltCate]
    }
    var n = parseInt(allWord.length/100)
    wx.showLoading({
      title: '读取中',
    })
    wx.cloud.callFunction({
      name:'getWord0131',
      data:{
        cateChosen: cateChosen,
        skp: n*100,
      },
      success(res){
        wx.hideLoading()
        wx.showToast({
          title: '读取成功！',
        })
        allWord = allWord.concat(res.result.data)
        if(allWord.length<ttl){
          showItem.showMore = 1
        }else{
          showItem.showMore = 0
        }
        that.setData({
          allWord:allWord,
          showItem:showItem,
        })
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '读取失败！',
          icon:'none',
        })
      }
    })
  },
  indexIt:function(e){
    wx.showLoading({
      title: '排序中...',
    })
    var allWord = this.data.allWord
    function stc3(a,b){
      return a['name'].localeCompare(b['name'], 'zh-CN')
    }
    allWord.sort(stc3)
    this.setData({
      allWord:allWord,
    },()=>{
      wx.hideLoading()
    })
  },
  searchIt:function(e){
    var keyword = e.detail.value
    db.collection('word0131').where(_.or([
      {
        name: db.RegExp({
          regexp: keyword,
          options: 'i'
        })
      },
      {
        catelogue: db.RegExp({
          regexp: keyword,
          options: 'i'
        })
      },
    ])).get().then(res=>{
      var allWord = res.data
      var showItem = this.data.showItem
      showItem.showMore = 0
      this.setData({
        allWord:allWord,
        showItem:showItem,
      })
    })
  },
  wordDelete:function(e){
    var allWord = this.data.allWord
    var idx = e.currentTarget.dataset.idx
    var toBeDel = allWord[idx]
    var that = this
    // console.log(toBeDel)
    wx.showModal({
      content: '确定要删除“'+toBeDel.name+"”嘛？",
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '删除中...',
          })
          allWord.splice(idx,1)
          wx.cloud.callFunction({
            name:'deleteWord0131',
            data:{
              id: toBeDel._id,
            },
            success(res){
              wx.hideLoading()
              wx.showToast({
                title: '删除成功！',
              })
              that.setData({
                allWord:allWord,
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '删除失败！',
                icon: 'none'
              })
            }
          })
        }
      }
    })

  },
  itemInput:function(e){
    var name = e.detail.value
    this.setData({
      itemName: name,
    })
  },
  itemSubmit:function(e){
    var itemName = this.data.itemName
    var cate = this.data.sltCate
    var that = this
    wx.showModal({
      content: '确定要输入“'+itemName+'”嘛？，它的类别是“'+cate+'”',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '上传中...',
          })
          db.collection('word0131').add({
            data:{
              catelogue: cate,
              name: itemName,
              status: true,
              submitTime: that.getTime()
            },
            success(e){
              wx.hideLoading()
              wx.showToast({
                title: '上传成功！',
              })
              that.setData({
                itemName:''
              })
            },
            fail(e){
              wx.hideLoading()
              wx.showToast({
                title: '上传失败！',
                icon:'none',
              })
              that.setData({
                itemName:''
              })
            }
          })
        }
      }
    })
  },
  // 获取当前时间
  getTime: function(options){
    // var time = util.formatTime(new Date());
    var time = new Date();
    // console.log(time)
    return time
  },
  // 获取当前的时间标准格式
  getTime2: function(options){
    var time = new Date();
    // console.log(time)
    return time
  },  
  onShareAppMessage: function () {

  }
})