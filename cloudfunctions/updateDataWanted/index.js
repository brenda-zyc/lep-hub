const cloud = require('wx-server-sdk')
cloud.init()
let db = cloud.database()
exports.main = async (event, context) => {
  return await db.collection('award').doc(event.id).update({
    data: {
      xuanti: event.xuanti,
      xuansh: event.xuansh,
      gaotan: event.gaotan,
      shuben: event.shuben,
    }
  })
}