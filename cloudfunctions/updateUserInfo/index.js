// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
let db = cloud.database()
// 云函数入口函数
exports.main = async (event, context) => {
  console.log(event)
  return await db.collection('members').doc(event.id).update({
    data: {
      rank: event.rank,
      score: event.score,
      lord: event.lord,
      scoreNew: event.scoreNew,
      scoreTest:event.scoreTest,
      scoreMemor:event.scoreMemor,
      scoreRsn:event.scoreRsn,
      _alias: event._alias,
      visit:event.visit,
      xtList:event.xtList,
      bkList:event.bkList,
      nickName:event.nickName,
      avatarUrl: event.avatarUrl,
      kow: event.kow,
      tmInfo:event.tmInfo,
      lep: event.lep,
    }
  })
}