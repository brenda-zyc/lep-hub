// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
let db = cloud.database()
// 云函数入口函数
exports.main = async (event, context) => {
  console.log(event,context)
  return await db.collection('kow').doc(event.id).update({
    data: {
      dictionary01: event.d1,
      dictionary02: event.d2,
      ranking: event.ranking,
    }
  })
}