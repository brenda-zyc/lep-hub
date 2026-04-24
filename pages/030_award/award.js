const db = wx.cloud.database()
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command

Page({
  data: {
    // showList:{'选题':0,'书籍':0,'往期':0,'娱乐':0, '小组':0, '头马':1, '备用':0},
    input1:'',
    input2:'',
    input3:'',
    sele_i:[0,0,0,0,0],
    idy: 0,
    want_i:[0,0,0,0,0],
    chsStatus:false,
  }, 
  // 搜集用户openid，搜集选题书本和往期
  // onLoad: function (options) {
  //   var that = this
  //   var thisMoment = this.getTime3()
  //   wx.showLoading({
  //     title: '加载中...',
  //   })
  //   var userInfo = wx.getStorageSync('userInfo')
  //   var openid = userInfo._openid
  //   if(app.globalData.series){
  //     var series = app.globalData.series
  //   }else{
  //     series = 100
  //   }
  //   db.collection('xBasicInfo').get().then(res=>{
  //     this.setData({
  //       intro:res.data[0],
  //       showList:res.data[0].showList
  //     })
  //   })
  //   wx.cloud.callFunction({ //书本搜集
  //     name:'getBookList',
  //     // data:{
  //     //   status:'捐',
  //     // },
  //     success(res){
  //       var shuben = res.result.data
  //       that.setData({
  //         shuben:shuben
  //       })
  //     }
  //   })
  //   wx.cloud.callFunction({ //选题搜集
  //     name:'getSpeechList',
  //     success(res){
  //       var xuanti = that.xuantiFilter(res.result.data,userInfo)
  //       that.setData({
  //         xuanti:xuanti,
  //       })
  //     }
  //   })
  //   db.collection('hobbyGroup'//小组搜集
  //   ).where({group:'兴趣小组',year:'2024',active:true}).get().then(res=>{
  //     var hobbyGroup = res.data
  //     // console.log(hobbyGroup)
  //     this.setData({
  //       hobbyGroup:hobbyGroup,
  //     })
  //   })
  //   db.collection('hobbyGroup'//游戏搜集
  //   ).where({group:'娱乐时间'}).get().then(res=>{
  //     var gameGroup = res.data
  //     this.setData({
  //       gameGroup:gameGroup,
  //     })
  //   })
  //   db.collection('seradisc2' //往期搜集S4
  //   ).orderBy('h1','asc').get().then(res=>{
  //     var a = res.data
  //     var allAct = []
  //     for(var i in a){
  //       allAct.push(a[i])
  //     }
  //     this.setData({
  //       allAct:allAct,
  //     },()=>{
  //       // wx.hideLoading()
  //       wx.showToast({
  //         title: '加载成功！',
  //       })
  //     })
  //   })
  //   // db.collection('seradisc5' //往期搜集S5
  //   // ).orderBy('h1','desc').get().then(res=>{
  //   //   var a = res.data
  //   //   var allAct = []
  //   //   for(var i in a){
  //   //     if(a[i].h1<series){
  //   //       allAct.push(a[i])
  //   //     }
  //   //   }
  //   //   this.setData({
  //   //     allAct:allAct,
  //   //   },()=>{
  //   //     wx.hideLoading()
  //   //     wx.showToast({
  //   //       title: '加载成功！',
  //   //     })
  //   //   })
  //   // })
  //   wx.cloud.getTempFileURL({
  //     fileList: ['cloud://seradisccloud-100-4oka3.7365-seradisccloud-100-4oka3-1300058667/header02.png'],
  //     success: res => {
  //       this.setData({
  //         bkurl: res.fileList[0].tempFileURL
  //       })
  //     }
  //   })  
  // },

  onLoad: function (options) {
    const that = this;
    // 统一声明变量，避免作用域问题
    const thisMoment = this.getTime3();
    const userInfo = wx.getStorageSync('userInfo') || {};
    const openid = userInfo._openid || '';
    const series = app.globalData.series || 100; // 简化if-else逻辑
  
    // 显示加载提示
    wx.showLoading({
      title: '加载中...',
      mask: true // 添加遮罩，防止用户操作
    });
  
    // 定义所有需要执行的异步请求
    const requestList = [
      // 1. 获取基础介绍信息
      db.collection('xBasicInfo').get().then(res => {
        const data = res.data[0] || {};
        that.setData({
          intro: data,
          showList: data.showList || []
        });
      }),
  
      // 2. 获取书本列表（云函数）
      wx.cloud.callFunction({
        name: 'getBookList',
        // data: { status: '捐' } // 注释的参数可根据需要开启
      }).then(res => {
        that.setData({
          shuben: res.result.data || []
        });
      }),
  
      // 3. 获取选题列表（云函数+过滤）
      wx.cloud.callFunction({
        name: 'getSpeechList'
      }).then(res => {
        const xuanti = that.xuantiFilter(res.result.data || [], userInfo);
        that.setData({ xuanti });
      }),
  
      // 4. 获取兴趣小组
      db.collection('hobbyGroup')
        .where({ group: '兴趣小组', year: '2024', active: true })
        .get().then(res => {
          that.setData({ hobbyGroup: res.data || [] });
        }),
  
      // 5. 获取游戏小组
      db.collection('hobbyGroup')
        .where({ group: '娱乐时间' })
        .get().then(res => {
          that.setData({ gameGroup: res.data || [] });
        }),
  
      // 6. 获取往期活动S4
      db.collection('seradisc2')
        .orderBy('h1', 'asc')
        .get().then(res => {
          // 简化数组遍历逻辑（原逻辑无意义，直接赋值即可）
          that.setData({ allAct: res.data || [] });
        }),
  
      // 7. 获取背景图片临时链接
      wx.cloud.getTempFileURL({
        fileList: ['cloud://seradisccloud-100-4oka3.7365-seradisccloud-100-4oka3-1300058667/header02.png']
      }).then(res => {
        if (res.fileList && res.fileList[0]) {
          that.setData({ bkurl: res.fileList[0].tempFileURL });
        }
      })
    ];
  
    // 统一处理所有异步请求：全部完成后隐藏加载提示
    Promise.allSettled(requestList).then(results => {
      wx.hideLoading(); // 无论成功失败，都隐藏加载提示
  
      // 检查是否有请求失败
      const hasError = results.some(item => item.status === 'rejected');
      if (hasError) {
        wx.showToast({
          title: '部分数据加载失败',
          icon: 'none',
          duration: 2000
        });
        // 可在此处打印错误日志，方便调试
        results.forEach((item, index) => {
          if (item.status === 'rejected') {
            console.error(`请求${index + 1}失败:`, item.reason);
          }
        });
      } else {
        wx.showToast({
          title: '加载成功！',
          icon: 'success',
          duration: 1500
        });
      }
    });
  },

  isDigit:function(e){
    var patrn =/^[0-9]{1,20}$/
    if(!patrn.exec(e)){
      return false
    }else{
      return true
    }
  },
  // 登录后组件更新
  onMyEvent:function(e){
    console.log(e)
    this.setData({
      userInfo:e.detail.userInfo,
    })
  },
  // 查看个人主页
  itsme:function(event){
    var userInfo = this.data.userInfo
    var tranJSON = JSON.stringify(userInfo)
    wx.navigateTo({
      url: '/pages/052_individual/individual?userInfo='+tranJSON,
    })
  },
  // 选题过滤
  xuantiFilter: function(xuanti,userInfo){
    for(var i in xuanti){
      var a = this.getTime2()
      var b = new Date(xuanti[i].submitTime)
      var x = parseInt((a-b)/1000/3600/24)
      // console.log(x)
      xuanti[i].days = x
      for(var j in xuanti[i].fan){
        if(xuanti[i].fan[j].openid==userInfo._openid){
          xuanti[i].ifFollowGT = true
          break
        }else{
          xuanti[i].ifFollowGT = false
        }
      }
    }
    return xuanti
  },
  // 获取当前时间
  getTime: function(options){
    var time = util.formatTime(new Date());
    // var time = new Date();
    // console.log(time)
    return time
  },
  // 获取当前的时间标准格式
  getTime2: function(options){
    var time = new Date();
    // console.log(time)
    return time
  },
  // 获取当前时间的时间戳
  getTime3:function(e){
    var time = Date.now()
    return time
  },
  // 决定一下哪些分页面展开，哪些关闭
  collapse:function(options){
    var that = this
    var list = options.currentTarget.dataset.list
    var showList = this.data.showList
    if(showList[list]%2==0){
      wx.showToast({
        title: '读取中...',
        icon: 'loading',
        duration: 1000,
        success(res){
          showList[list] += 1
          that.setData({
            showList: showList
          })
        }
      })
    }else{
      showList[list] += 1
      that.setData({
        showList: showList
      })
    }
  },
  // 选题列表的填空1
  input1:function(event){
    this.setData({
      input1: event.detail.value
    })
  },
  // 选题列表的填空2
  input2: function (event) {
    this.setData({
      input2: event.detail.value
    })
  },
  // 选题列表的填空3
  input3: function (event) {
    this.setData({
      input3: event.detail.value
    })
  },
  // 书籍列表的填空1
  sjInput1:function(event){
    this.setData({
      sjInput1: event.detail.value
    })
  },
  // 书籍列表的填空2
  sjInput2: function (event) {
    this.setData({
      sjInput2: event.detail.value
    })
  },
  // 提交已经填好的选题、悬赏、高谈、书籍
  submit:function(event){
    var that = this
    var userInfo = this.data.userInfo
    var openid = this.data.openid
    var chs = event.currentTarget.dataset.chs
    var id = this.data.id
    if(chs=='选题'){
      var input1 = parseInt(this.data.input1)
      var input2 = parseInt(this.data.input2)
      var input3 = this.data.input3
      if(isNaN(input1)||isNaN(input2)){
        wx.showToast({
          title: '填写不正确，请输入正确数字',
          icon: 'none',
          image: '',
          duration: 1000,
          mask: true,
        })
      } else if(input1>input2){
        wx.showToast({
          title: '最高分不能低于最低分，请重新输入',
          icon:'none',
          duration:1000,
        })
      } else if(!input3){
        wx.showToast({
          title: '题目不能为空',
          icon:'none',
          duration:1000,
        })
      } else{
        wx.showModal({
          title: '提示',
          content: '确认要提交吗？',
          showCancel: true,
          success(res) {
            if (res.confirm) {
              wx.showLoading({
                title: '上传中',
              })
              db.collection('speechList').add({
                data:{
                  title: input3,
                  name: userInfo.nickName,
                  min: input1,
                  max: input2,
                  openid: userInfo._openid,
                  fan: [],
                  memberid: userInfo._id,
                  submitTime: that.getTime2(),
                  selected: 0,
                },
                success(res){
                  wx.cloud.callFunction({
                    name:'getSpeechList',
                    success(res){
                      var xuanti = that.xuantiFilter(res.result.data,userInfo)
                      wx.hideLoading()
                      wx.showToast({
                        title: '提交成功',
                        icon: 'none',
                        duration: 1000,
                        success(res){
                          that.setData({
                            xuanti:xuanti,
                            input1:'',
                            input2:'',
                            input3:'',
                            name:''
                          })    
                        }
                      })
                    },
                    fail(res){
                      wx.hideLoading()
                      wx.showToast({
                        title: '提交失败',
                        icon: 'none',
                      })
                    }
                  })
                },
                fail(res){
                  wx.hideLoading()
                  wx.showToast({
                    title: '提交失败',
                    icon: 'none',
                  })
                }
              })
            }
          }
        })
      }
    }else if(chs=='书籍'){
      var sjInput1 = this.data.sjInput1
      var sjInput2 = this.data.sjInput2
      if(sjInput1!='借'&&sjInput1!='捐'&&sjInput1!='罚'){
        wx.showToast({
          title: '归属只能填借捐罚三选一',
          icon:'none',
        })
      }else if(!sjInput2){
        wx.showToast({
          title: '书名不能为空',
          icon:'none',
        })
      }else{
        wx.showModal({
          title: '提示',
          content: '确认要提交吗？',
          showCancel: true,
          success(res) {
            if (res.confirm) {
              var owner = {openid:userInfo._openid,avatarUrl:userInfo.avatarUrl,nickName:userInfo.nickName, submitTime: that.getTime2()}
              wx.showLoading({
                title: '上传中',
              })
              db.collection('bookList').add({
                data:{
                  _bookName: sjInput2,
                  status: sjInput1,
                  owner: owner,
                  borrower: owner,
                  handler: [],
                  memberid: userInfo._id,
                },
                success(res){
                  wx.cloud.callFunction({
                    name:'getBookList',
                    success(res){
                      var shuben = res.result.data
                      wx.hideLoading()
                      wx.showToast({
                        title: '提交成功',
                        icon: 'none',
                        duration: 1000,
                        success(res){
                          that.setData({
                            shuben:shuben,
                            SJInput1:'',
                            SJInput2:'',
                            name:'',
                          })    
                        }
                      })
                    },
                    fail(res){
                      wx.hideLoading()
                      wx.showToast({
                        title: '提交失败',
                        icon: 'none',
                        success(res){
                          that.setData({
                            SJInput1:'',
                            SJInput2:'',
                            name:'',
                          })
                        }
                      })
                    }
                  })
                },
                fail(res){
                  wx.hideLoading()
                  wx.showToast({
                    title: '提交失败',
                    icon: 'none',
                    success(res){
                      that.setData({
                        SJInput1:'',
                        SJInput2:'',
                        name:'',
                      })
                    }
                  })
                }
              })
            }
          }
        })
      }
    }
  },
  // 删除已经填好的选题、悬赏、高谈、书籍
  delItem:function(event){
    var chs = event.currentTarget.dataset.chs
    var idx = event.currentTarget.dataset.value
    var xuanti = this.data.xuanti
    var shuben = this.data.shuben
    var that = this
    if(chs=='选题'){
      var id = xuanti[idx]._id
      xuanti.splice(idx,1)
      wx.showModal({
        title: '提示',
        content: '确实要删除吗？',
        showCancel:true,
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '删除中',
            })
            wx.cloud.callFunction({
              name: 'deleteItems',
              data:{
                id:id,
                col:'speechList'
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '删除成功',
                  icon: 'none',
                  duration: 1000,
                  success(res){
                    that.setData({
                      xuanti: xuanti,
                    })
                  }
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '删除失败！',
                })
              }
            })
          }
        }
      })
    }else if(chs=='书籍'){
      var id = shuben[idx]._id
      shuben.splice(idx,1)
      wx.showModal({
        title: '提示',
        content: '确实要删除吗？',
        showCancel:true,
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '删除中',
            })
            wx.cloud.callFunction({
              name: 'deleteItems',
              data:{
                id:id,
                col:'bookList'
              },
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '删除成功',
                  icon: 'none',
                  duration: 1000,
                  success(res){
                    that.setData({
                      shuben: shuben,
                    })
                  }
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '删除失败！',
                })
              }
            })
          }
        },
      })
    }
  },
  // 想听这个演讲
  followGT:function(e){
    var that = this
    var userInfo = this.data.userInfo
    var xuanti = this.data.xuanti
    var idx = e.currentTarget.dataset.idx
    var splid = xuanti[idx]._id
    if(userInfo){
      wx.showModal({
        content: '真的想听这个演讲嘛？',
        showCancel: true,
        title: '提示',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '添加中...',
            })
            db.collection('speechList').doc(splid).get().then(res=>{
              var fan = res.data.fan
              fan.push({avatarUrl:userInfo.avatarUrl, openid: userInfo._openid})
              wx.cloud.callFunction({
                name: 'updateSpeechList',
                data:{
                  id:splid,
                  fan:fan,
                },
                success(res){
                  xuanti[idx].fan = fan
                  xuanti[idx].ifFollowGT = true
                  wx.hideLoading()
                  that.setData({
                    xuanti: xuanti,
                  })
                },
                fail(res){
                  wx.hideLoading()
                  wx.showToast({
                    title: '添加失败，请重来',
                  })
                }
              })
            })
          }
        }
      })  
    }else{
      wx.showModal({
        content: '要现在进入登陆页面嘛？',
        showCancel: true,
        title: '你还没有登陆',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '跳转中...',
            })
            wx.switchTab({
              url: '/pages/050_mySeraDisc/mySeraDisc',
              success(res){
                wx.hideLoading()
                wx.showToast({
                  title: '跳转成功！',
                })
              },
              fail(res){
                wx.hideLoading()
              }
            })
          }
        },
      })

    }
  },
  // 不想听这个演讲
  disFollowGT:function(e){
    var that = this
    var userInfo = this.data.userInfo
    var xuanti = this.data.xuanti
    var idx = e.currentTarget.dataset.idx
    var splid = xuanti[idx]._id
    wx.showModal({
      content: '不想听这个演讲了嘛？',
      showCancel: true,
      title: '提示',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '删除中...',
          })
          db.collection('speechList').doc(splid).get().then(res=>{
            var fan = res.data.fan
            for(var i in fan){
              if(fan[i].openid==userInfo._openid){
                fan.splice(i,1)
                break
              }
            }
            wx.cloud.callFunction({
              name: 'updateSpeechList',
              data:{
                id:splid,
                fan:fan,
              },
              success(res){
                xuanti[idx].fan = fan
                xuanti[idx].ifFollowGT = false
                wx.hideLoading()
                that.setData({
                  xuanti: xuanti,
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '操作失败，请重来',
                })
              }
            })
          })  
        }
      }
    })
  },
  // 对选题演讲的标题进行排序
  indexit:function(event){
    var idx = parseInt(event.currentTarget.dataset.value)
    var xuanti = this.data.xuanti
    var xuansh = this.data.xuansh
    var sele_i = this.data.sele_i
    var want_i = this.data.want_i
    var idy = this.data.idy
    wx.showLoading({
      title: '排序中...',
    })
    function stc1(a, b) {
      if (a[idx] === b[idx]) {
        if (a[idx - 1] > b[idx - 1]) {
          return -1
        } else {
          return 1
        }
      } else if (a[idx] > b[idx]) {
        return -1
      } else {
        return 1
      }
    }
    function stc2(a, b) {
      if (a[idx] === b[idx]) {
        if (a[idx - 1] > b[idx - 1]) {
          return 1
        } else {
          return -1
        }
      } else if (a[idx] > b[idx]) {
        return 1
      } else {
        return -1
      }
    }
    function compare(property) {
      return function (a, b) {
        var value1 = a[property]
        var value2 = b[property]
        return value2 - value1
      }
    }
    // sele.sort(compare(idx))
      if(sele_i[idx]%2==0){
        xuanti.sort(stc1)
      }else{
        xuanti.sort(stc2)
      }
      // console.log(idx,idy)
    if(idx!=idy){
      sele_i = [0,0,0,0,0]
      sele_i[idx]+=1
      idy = idx
    }else{
      sele_i[idx]+=1
    }
    this.setData({
      xuanti:xuanti,
      sele_i:sele_i,
      idy:idy,
    },()=>{
      wx.hideLoading()
    })
  },
  indiDes:function(e){
    var openid = e.currentTarget.dataset.openid
    wx.showLoading({
      title: '跳转中...',
    })
    db.collection('members').where({_openid:openid}).get().then(res=>{
      // console.log(res.data)
      var userInfo = JSON.stringify(res.data[0])
      wx.navigateTo({
        url: '/pages/052_individual/individual?userInfo='+userInfo,
        success(res){
          wx.hideLoading()
        }
      })
    })
  },
  // 触摸开始时间
  touchStartTime: 0,
  // 触摸结束时间
  touchEndTime: 0,  
  // 最后一次单击事件点击发生时间
  lastTapTime: 0, 
  // 单击事件点击后要触发的函数
  lastTapTimeoutFunc: null, 
  sbc:function(e){
    var that = this
    if(that.teTime-that.tsTime<350){
      var currentTime = e.timeStamp
      var lastTapTime = that.lastTapTime
      that.lastTapTime = currentTime
      if(currentTime-lastTapTime<300){
        console.log('双击了！')
        clearTimeout(that.lastTapTimeoutFunc)
        wx.showModal({
          content: '确定想要解锁图书管理员功能？',
          showCancel: true,
          title: '提示',
          success(res){
            if(res.confirm){
              var bcStatus = true
              var mx = []
              db.collection('members').where({rank:'国之干吏'}).get().then(res=>{
                var m1 = res.data
                mx = mx.concat(m1)
                // console.log(mems)
                db.collection('members').where({rank:'中流砥柱'}).limit(15).get().then(res=>{
                  var m2 = res.data
                  mx = mx.concat(m2)
                  // console.log(mems)
                  db.collection('members').where({rank:'中流砥柱'}).skip(15).get().then(res=>{
                    var m3 = res.data
                    mx = mx.concat(m3)
                    var mName = []
                    var mems = []
                    for(var i in mx){
                      var info = {avatarUrl:mx[i].avatarUrl,nickName:mx[i].nickName,openid:mx[i]._openid}
                      mName.push(mx[i].nickName)
                      mems.push(info)
                    }
                    // console.log(mems)
                    that.setData({
                      mems:mems,
                      mName:mName,
                    })
                  })
                })
              })
              wx.showToast({
                title: '已解锁，请谨慎选择！',
                icon: 'none',
                success(res){
                  that.setData({
                    bcStatus: bcStatus
                  })
                },
                fail(res){
                  wx.showToast({
                    title: '解锁失败',
                    icon: 'none',
                  })
                }
              })
            }
          },
        })
      }
    }
  },
  ts:function(e){
    this.tsTime = e.timeStamp
  },
  te:function(e){
    this.teTime = e.timeStamp
  },
  startBookChange:function(e){
    var bid = e.currentTarget.dataset.bid
    var bookName = e.currentTarget.dataset.bookname
    var idx = e.currentTarget.dataset.idx
    var shuben = this.data.shuben
    var userInfo = this.data.userInfo
    var openid = userInfo._openid
    var id = shuben[idx]._id
    var that = this
    var myInfo = {nickName:userInfo.nickName,avatarUrl:userInfo.avatarUrl,openid:userInfo._openid,submitTime:this.getTime2()}
    // console.log(e,bid,openid)
    if(bid==openid){
      wx.showToast({
        title: '当前借阅者不可再借！',
        icon: 'none',
      })
    }else(
      wx.showModal({
        content: '《'+bookName+'》是你确认要借阅的书嘛？',
        showCancel: true,
        title: userInfo.nickName+' 様',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '加载中...',
            })
            db.collection('bookList').doc(id).get().then(res=>{
              console.log(res.data)
              var handler = res.data.handler
              var borrower = res.data.borrower
              shuben[idx].handler.push(borrower)
              shuben[idx].borrower=myInfo
              console.log(shuben[idx]._id)
              wx.cloud.callFunction({
                name:'updateBookList',
                data:{
                  id:shuben[idx]._id,
                  borrower:shuben[idx].borrower,
                  handler:shuben[idx].handler
                },
                success(res){
                  wx.hideLoading()
                  wx.showToast({
                    title: '借阅成功！',
                  })
                  that.setData({
                    shuben:shuben,
                  })
                },
                fail(res){
                  wx.hideLoading()
                  wx.showToast({
                    title: '借阅失败',
                    icon: 'none',
                  })
                }
              })
  
            })

          }
        },
        fail(res){
          wx.hideLoading()
          wx.showToast({
            title: '借阅失败',
            icon: 'none',
          })
        },
      })
    )
  },
  bookChange:function(e){
    // console.log(e)
    var mName = this.data.mName
    var mems = this.data.mems
    var chs = e.detail.value
    var bookName = e.currentTarget.dataset.bookname
    var idx = e.currentTarget.dataset.idx
    var shuben = this.data.shuben
    var id = this.data.id
    var that = this
    wx.showModal({
      content: '《'+bookName+'》是你确认要借阅的书嘛？',
      showCancel: true,
      title: mName[chs]+' 様',
      success(res){
        if(res.confirm){
          wx.showLoading({
            title: '加载中...',
          })
          // console.log(shuben,shuben[idx],idx)
          shuben[idx][4].push(shuben[idx][3])
          shuben[idx][3]=mems[chs]
          wx.cloud.callFunction({
            name:'updateDataWanted',
            data:{
              id:id,
              shuben:shuben,
            },
            success(res){
              wx.hideLoading()
              that.setData({
                shuben:shuben,
              })
            },
            fail(res){
              wx.hideLoading()
              wx.showToast({
                title: '借阅失败',
                icon: 'none',
              })
            }
          })
        }
      },
      fail(res){
        wx.hideLoading()
        wx.showToast({
          title: '借阅失败',
          icon: 'none',
        })
      },
    })
  },
  history:function(event){
    
  },
  t3:function(e){
    db.collection('introduction').get().then(res=>{
      console.log(res.data[0])
      var path = res.data[0].tempLink
      wx.navigateToMiniProgram({
        appId:'wx71b447f4cd52b251',
        path:path,
        extraData:{
          foo:'bar'
        },
        envVersion:'release',
        success(res){
        }
      })
    })

  },
  t4:function(e){
    wx.navigateTo({
      url: '/pages/042_service/service',
    })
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
            userInfo: ''
          })
        }
      }
    })
  },
  onShow: function () {
    var userInfo = wx.getStorageSync('userInfo')
    if(userInfo){
      var id = userInfo._id
      db.collection('members').doc(id).get().then(res=>{
        wx.setStorageSync('userInfo', res.data)
        this.setData({
          userInfo: res.data,
        })
      })
    }else{
      this.setData({
        userInfo: null,
      })
    }
  },
  onPullDownRefresh: function () {
    this.onLoad()
  },
  onShareAppMessage: function () {
  }
})