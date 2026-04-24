// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
let db = cloud.database()
// 云函数入口函数
exports.main = async (event, context) => {
  // console.log(event, context)
  return await db.collection('introduction').doc(event.id).update({
    data: {
      series:event.series,
      project:event.project,
      name:event.name,
      info:event.info,
      schedule:event.schedule,
    }
  })
}