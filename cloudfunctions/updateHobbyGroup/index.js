const cloud = require('wx-server-sdk')
cloud.init()
let db = cloud.database()
exports.main = async (event, context) => {
  return await db.collection('hobbyGroup').doc(event.id).update({
    data: {
      player: event.player,
      finish: event.finish,
      flag: event.flag,
      lastEdit: event.lastEdit,
      week: event.week,
      used: event.used,
      weekNO: event.weekNO,
      follow: event.follow,
      zEdit:event.zEdit,
      avatarUrl:event.avatarUrl,
      qtt:event.qtt,
    }
  })
}