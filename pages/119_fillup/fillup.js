const db = wx.cloud.database();
const app = getApp()
var util = require('../../utils/util.js')
const _ = db.command
Page({
  data: {
    dataInput2:{"topic":"","time":"0"},
    level:[1,2,3,4,5],
    pathInfo:['',-1,''],
    myProject : {'finish':0},
    mySPCName : '',
    other3:false,
  },
  onLoad: function (options) {
    var lastPage = getCurrentPages().slice(-2,-1)[0]
    var sd = lastPage.data.sd 
    var edu = lastPage.data.edu
    var intro = lastPage.data.intro
    var pathName = edu.pathName
    var cate = options.cate
    var phase = options.phase
    console.log(cate,phase)
    if(cate=='obs'){
      toBeApply = ['旁听','Observe']
    }else{
      var toBeApply = sd[cate][phase].name
      console.log(toBeApply)
    }
    db.collection('members').doc(options.userID).get().then(res=>{
      var userInfo = res.data
      var tmInfo = userInfo.tmInfo
      if(toBeApply[0]=='分享嘉宾'||toBeApply[0]=='语法官'||toBeApply[0]=='即兴主持'||toBeApply[0]=='特别环节'){
        ics=0
      }else{
        var ics = this.ifCouldSubmit(tmInfo,cate)
      }
      this.setData({
        userInfo:userInfo,
        tmInfo:tmInfo,
        dataInput:tmInfo,
        ics:ics,
        pathName:pathName,
        toBeApply:toBeApply,
        cate:cate,
        phase:phase,
        h1:sd.h1,
        sd:sd,
        edu:edu,
        intro:intro,
      })
    })
  },
  // 清空信息
  clearAllMSG:function(e){
    var that = this
    wx.showModal({
      title: '提示',
      content: '确实要清空全部信息嘛？',
      complete: (res) => {
        if (res.confirm) {
          var tmInfo = {name:['',''],club:'',title:'',tags:['','']}
          var ics = that.ifCouldSubmit(tmInfo)
          that.setData({
            tmInfo:tmInfo,
            ics:ics,
          })
        }
      }
    })
  },
  // 更改信息
  changeInfo:function(e){
    var that = this
    wx.showModal({
      content: '确定更改/Sure to edit？',
      showCancel: true,
      title: '提示/Attention',
      success(res){
        if(res.confirm){
          var ite = e.currentTarget.dataset.ite
          var tmInfo = that.data.tmInfo
          var tmInfoTemp = tmInfo
          if(ite=='name'||ite=='tags'){
            tmInfo[ite]=['','']
          }else if(ite=='pathway'){
            console.log('触发更改pathway')
            that.setData({
              pathInfo:['',-1,''],
              myProject : {'finish':0},
              mySPCName : '',
            })
          }else{
            tmInfo[ite]=''
          }
          that.setData({
            tmInfo:tmInfo,
            ics:0,
          })
        }
      },
    })
  },
  infoInput: function(e){
    var ipt = e.currentTarget.dataset.ipt
    var content = e.detail.value
    var dataInput = this.data.dataInput
    console.log(ipt)
    // console.log(content,ipt,dataInput)
    // console.log(dataInput,ipt,ipti)
    if(ipt=='name'||ipt=='tags'){
      var ipti = e.currentTarget.dataset.ipti
      dataInput[ipt][ipti] = content
    }else if(ipt=='sharing'||ipt=='ttm'){
      var dataInput2 = this.data.dataInput2
      var ipti = e.currentTarget.dataset.ipti
      console.log(dataInput2,ipti,content)
      dataInput2[ipti] = content
      if(ipti=='time'){
        dataInput2[ipti]=parseInt(dataInput2[ipti])
      }
      console.log(dataInput2,ipti,content)
      this.setData({
        dataInput2:dataInput2
      })
    }else if(ipt=='spcName'){
      this.setData({
        mySPCName:content
      })
    }else if(ipt=='word'){
      var dataInput2 = this.data.dataInput2
      var ipti = e.currentTarget.dataset.ipti
      dataInput2[ipti] = content
      dataInput2.time = 3
      this.setData({
        dataInput2:dataInput2
      })
    }else{
      dataInput[ipt] = content
    }
    this.setData({
      dataInput:dataInput
    })
  },
  // 提交input的内容，但是并不是上传
  infoSubmit:function(e){
    var ipt = e.currentTarget.dataset.ipt
    var tmInfo = this.data.tmInfo
    var dataInput = this.data.dataInput
    var dataInput2 = this.data.dataInput2
    console.log(ipt)
    if(ipt=='name'||ipt=='tags'){
      if(dataInput[ipt][0].length==0||dataInput[ipt][1].length==0){
        wx.showToast({
          title: '有项目尚未输入',
        })
      }else{
        tmInfo[ipt]=dataInput[ipt]
        this.setData({
          tmInfo:tmInfo,
          ics: this.ifCouldSubmit(tmInfo)
        })
      }
    }else if(ipt=='pathway'){
      var mySPCName = this.data.mySPCName
      var myProject = this.data.myProject
      console.log('提交备稿目标已触发')
      if(mySPCName.length==0||myProject.finish==0){
        wx.showToast({
          title: '有项目尚未输入',
        })
      }else{
        myProject.finish = 1
        this.setData({
          myProject:myProject,
          ics: this.ifCouldSubmit(tmInfo,'dPS')
        })
      }
    }else if(ipt=='sharing'||ipt=='ttm'||ipt=='word'){
      if(dataInput2.topic.length==0||dataInput2.time==0){
        wx.showToast({
          title: '有项目尚未输入',
        })
      }else{
        var sd = this.data.sd
        var cate = this.data.cate
        var phase = this.data.phase
        sd.att[ipt][2] = dataInput2.topic
        sd.att[ipt][3] = dataInput2.time
        sd[cate][phase].time = dataInput2.time
        sd[cate][phase].topic = dataInput2.topic
        this.setData({
          sd:sd,
          other3: true,
          ics: this.ifCouldSubmit(tmInfo,ipt)
        })
      }
    }else{
      if(dataInput[ipt].length==0){
        wx.showToast({
          title: '有项目尚未输入',
        })
      }else{
        tmInfo[ipt]=dataInput[ipt]
        this.setData({
          tmInfo:tmInfo,
          ics: this.ifCouldSubmit(tmInfo)
        })
      }
    }
  },
  infoSubmitOld:function(e){
    var ipt = e.currentTarget.dataset.ipt
    var tmInfo = this.data.tmInfo
    var dataInput = this.data.dataInput
    if(dataInput[ipt][0].length==0&&dataInput[ipt][1].length==0){
      if(tmInfo[ipt][2]==undefined||tmInfo[ipt][3]==undefined){
        wx.showToast({
          title: '有项目尚未输入',
        })
      }else{
        tmInfo[ipt].splice(0,2)
        // console.log(tmInfo[ipt])
        this.setData({
          tmInfo:tmInfo,
          ics: this.ifCouldSubmit(tmInfo)
        })
      }
    }else if(dataInput[ipt][0].length==0||dataInput[ipt][1].length==0){
      wx.showToast({
        title: '有项目尚未输入',
      })
    }else{
      tmInfo[ipt] = dataInput[ipt]
      this.setData({
        tmInfo:tmInfo,
        ics: this.ifCouldSubmit(tmInfo)
      })
    }
    
  },
  // 查看是否都填了
  ifCouldSubmit:function(e,f){
    var ics = 1
    if(f=='dPS'){
      var myProject = this.data.myProject
      if(myProject.finish==0){
        ics = 0
      }
    }else if(f=='sharing'||f=='ttm'||f=='word'){
      console.log('我是语法官、即兴主持、分享嘉宾')
      var att = this.data.sd.att
      // console.log(att,f)
      if(att[f][2].length==0){
        ics = 0
      }
    }else{
      for(var i in e){
        // if(i=='name'||i=='tags'){
        if(i=='name'){  
          if(e[i][0].length==0){
            ics = 0
            break
          }
        }else{
          if(e[i].length==0){
            ics = 0
            break
          }
        }
      }
    }
    return ics
  },
  // 提交报名
  allSubmit:function(e){
    var ics = this.data.ics
    var that = this
    if(!ics){
      wx.showToast({
        title: '尚有未填写项',
      })
    }else{ 
      var tmInfo = this.data.tmInfo
      wx.showModal({
        content: '确定提交',
        showCancel: true,
        title: '提示/Attention',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '上传中/Uploading...',
            })
            var userInfo = that.data.userInfo
            wx.cloud.callFunction({
              name:'updateUserInfo',
              data:{
                id:userInfo._id,
                tmInfo:tmInfo,
              },
              success(res){
                var sd = that.data.sd
                var cate = that.data.cate
                var phase = that.data.phase
                var dataInput2 = that.data.dataInput2
                var taker = {}
                taker.tmInfo = tmInfo
                taker.nickName = userInfo.nickName
                taker.openid = userInfo._openid
                taker.avatarUrl = userInfo.avatarUrl
                if(cate=='obs'){
                  sd[cate].push(taker)
                }else{
                  sd[cate][phase].taker = taker
                }
                if(cate=='dPS'){
                  sd[cate][phase].mySPCName = that.data.mySPCName
                  sd[cate][phase].myProject = that.data.myProject
                }else if(phase=='GS'||phase=='bTTM'||phase=='dGRM'){
                  sd[cate][phase].topic = dataInput2.topic
                  sd[cate][phase].time = dataInput2.time
                }else if(phase=='aMM'){
                  var intro = that.data.intro
                  wx.cloud.callFunction({
                    name:'updateXBI',
                    data:{
                      id:intro._id,
                      officer:userInfo._openid
                    },
                    success(res){
                      wx.showToast({
                        title: '权限交接成功',
                      })
                    }
                  })                  
                }
                wx.cloud.callFunction({
                  name:'updateXRM',
                  data:{
                    id:sd._id,
                    [cate]:sd[cate],
                    att:sd.att,
                  },
                  success(res){
                    wx.hideLoading()
                    wx.showToast({
                      title: '报名成功',
                    })
                    wx.navigateBack()
                  },
                  fail(res){
                    wx.hideLoading()
                    wx.showToast({
                      title: '报名失败',
                      icon:'none',
                    })
                  }
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '个人信息更新失败',
                  icon:'none',
                })
              }
            })
          }
        }
      })
    }
  },
  // 提交报名
  recallSubmit:function(e){
    var ics = this.data.ics
    var that = this
    if(!ics){
      wx.showToast({
        title: '没填完/Not finished',
      })
    }else{
      var tmInfo = this.data.tmInfo
      wx.showModal({
        content: '确定提交',
        showCancel: true,
        title: '提示/Attention',
        success(res){
          if(res.confirm){
            wx.showLoading({
              title: '上传中/Uploading...',
            })
            var userInfo = that.data.userInfo
            // var visit = userInfo.visit
            // var h1 = that.data.h1
            // if(visit.indexOf(h1)==-1){
            //   visit.push(h1)
            // }
            // console.log(visit)
            wx.cloud.callFunction({
              name:'updateUserInfo',
              data:{
                id:userInfo._id,
                tmInfo:tmInfo,
                // visit:visit,
              },
              success(res){
                var sd = that.data.sd
                var cate = that.data.cate
                var phase = that.data.phase
                var taker = {}
                taker.tmInfo = tmInfo
                taker.nickName = userInfo.nickName
                taker.openid = userInfo._openid
                taker.avatarUrl = userInfo.avatarUrl
                sd[cate][phase].taker = taker
                wx.cloud.callFunction({
                  name:'updateXRM',
                  data:{
                    id:sd._id,
                    [cate]:sd[cate],
                  },
                  success(res){
                    wx.hideLoading()
                    wx.showToast({
                      title: '报名成功',
                    })
                    wx.navigateBack()
                  },
                  fail(res){
                    wx.hideLoading()
                    wx.showToast({
                      title: '报名失败',
                      icon:'none',
                    })
                  }
                })
              },
              fail(res){
                wx.hideLoading()
                wx.showToast({
                  title: '个人信息更新失败',
                  icon:'none',
                })
              }
            })
          }
        }
      })
    }
  },
  pathwayChs:function(e){
    var pwc = e.currentTarget.dataset.pwc
    var myChs = e.detail.value
    var pathName = this.data.pathName
    var pathInfo = this.data.pathInfo
    var edu = this.data.edu
    var myProject = this.data.myProject
    if(pwc==0){
      pathInfo[pwc]=pathName[myChs]
    }else if(pwc==1){
			if(pathInfo[0]==''){
        wx.showToast({
          title: '请先选择路径',
        })
			}else{
				pathInfo[pwc]=parseInt(myChs)
			}
    }else if(pwc==2){
      if(pathInfo[0]&&pathInfo[1]!=-1){
				// console.log('我被触发了')
				var pjName = edu[pathInfo[0]][pathInfo[1]][myChs]
        pathInfo[2]=pjName
        myProject = edu.pathway[pjName]
        myProject.pjName = pjName
        myProject.finish = -1
        var pi = pathInfo[0]+(pathInfo[1]+1)+'-x'
        myProject.pi = pi
        // console.log(edu.pathway,myProject)
				this.setData({
					myProject:myProject,
				})
      }else{
        wx.showToast({
          title: '请先确定路径与级别',
        })
      }
    }
    this.setData({
        pathInfo:pathInfo
    })
  },
})