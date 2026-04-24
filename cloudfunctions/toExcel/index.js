// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()
const xlsx = require('node_modules/node-xlsx')
// 云函数入口函数
exports.main = async (event, context) => {
  try{
    let {userdata} = event
    //1，定义excel表格名
    let dataCVS = 'test3.xlsx'
    //2，定义存储数据
    let alldata = []
    let row = ['分类','难度','状态'];
    alldata.push(row);
    for(let key in userdata){
      let arr = [];
      arr.push(userdata[key].class)
      arr.push(userdata[key].difficulty)
      arr.push(userdata[key].status)
      alldata.push(arr)
    }
    //3，把数据保存到excel里
    var buffer  = await xlsx.build([{
      name: "myTestSheet",
      data:alldata,
    },
    {
      name: "myTestSheet2",
      data:alldata,
    }
  ])
    //4，把excel保存到云存储
    return await cloud.uploadFile({
      cloudPath:dataCVS,
      fileContent:buffer,
    })
  }catch(e){
    console.error(e)
  }
}