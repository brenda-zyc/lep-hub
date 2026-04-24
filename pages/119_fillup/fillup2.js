const db = wx.cloud.database();
const app = getApp()
// const { noneParamsEaseFuncs } = require('XrFrame/xrFrameSystem');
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
    inOutList:[0,0],
    tmInfo:{'club':'',name:['','na'],tags:['na','na'],title:''}
  },
  onLoad: function (options) {
    var lastPage = getCurrentPages().slice(-2,-1)[0]
    // console.log(lastPage.data.intro.members)
    var members = lastPage.data.intro.members
    var friends = lastPage.data.intro.friends
    var intro = lastPage.data.intro
    members.sort(this.compareStr2('alias'))
    friends.sort(this.compareStr2('alias'))
    var sd = lastPage.data.sd
    var edu = lastPage.data.edu
    var pathName = edu.pathName
    var cate = options.cate
    var phase = options.phase
    if(cate=='obs'){
      toBeApply = ['旁听','Observe']
    }else{
      var toBeApply = sd[cate][phase].name
    }
    this.setData({
      pathName:pathName,
      toBeApply:toBeApply,
      cate:cate,
      phase:phase,
      h1:sd.h1,
      sd:sd,
      edu:edu,
      members:members,
      friends:friends,
      intro:intro,
    })
  },
  // 字符对比2
  compareStr2:function(property){
    return function(a,b){
      return a[property].localeCompare(b[property]);
    }
  },
  showList:function(e){
    var inOutList = this.data.inOutList
    var ismb = e.currentTarget.dataset.ismb
    inOutList[ismb]+=1
    this.setData({
      inOutList:inOutList,
    })
  },
  thatsit:function(e){
    var phase = this.data.phase
    console.log(phase)
    if(phase=="dGRM"||phase=="cSPC"||phase=="bTTM"){
      var f = "ttm"
    }else{
      var f = "none"
    }
    var idx = e.currentTarget.dataset.idx
    var io = e.currentTarget.dataset.io
    var that = this
    // console.log(io)
    var thisGuy = this.data[io][idx]
    console.log(thisGuy)
    wx.showModal({
      title: '提示',
      content: '确定要选择'+thisGuy.alias+"吗？",
      complete: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '读取中...',
            icon: 'loading'
          })
          db.collection('members').where({'_openid':thisGuy.openid}).get().then(res=>{
            var tmInfo = res.data[0].tmInfo
            console.log(tmInfo)
            var ics = that.ifCouldSubmit(tmInfo,f)
            that.setData({
              tmInfo:tmInfo,
              thisGuy:thisGuy,
              ics:ics,
            },()=>{
              wx.hideLoading()
            })
          })
          wx.hideLoading()
        }
      }
    })
  },
  infoInput: function(e){
    var ipt = e.currentTarget.dataset.ipt
    var content = e.detail.value
    var dataInput = this.data.dataInput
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
  // 查看是否都填了
  ifCouldSubmit:function(e,f){
    console.log(e,f)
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
            var thisGuy = that.data.thisGuy
            var sd = that.data.sd
            var cate = that.data.cate
            var phase = that.data.phase
            var dataInput2 = that.data.dataInput2
            var taker = {}
            taker.tmInfo = tmInfo
            taker.avatarUrl = thisGuy.avatarUrl
            taker.openid = thisGuy.openid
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
                  officer:taker.openid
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
          }
        }
      })
    }
  },
  // 选路径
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