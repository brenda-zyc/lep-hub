// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
let db = cloud.database()
// 云函数入口函数
exports.main = async (event, context) => {
  console.log(event)
  return await db.collection('bookList').doc(event.id).update({
    data: {
      borrower:event.borrower,
      memberid:event.memberid,
      handler: event.handler,
      activated:event.activated,
    }
  })
}