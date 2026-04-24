// 云函数入口文件

const cloud = require('wx-server-sdk')
cloud.init({env: cloud.DYNAMIC_CURRENT_ENV})
let db = cloud.database()
const _ = db.command
// 云函数入口函数
exports.main = async (event, context) => {
  return await db.collection('xBasicInfo').doc(event.id).update({
    data: {
      obs:event.obs,
      friends:event.friends,
      members:event.members,
      series:event.series,
      officer:event.officer,
    }
  })
}