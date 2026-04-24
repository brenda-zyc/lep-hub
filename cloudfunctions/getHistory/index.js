// 云函数入口文件

const cloud = require('wx-server-sdk')
cloud.init({env: cloud.DYNAMIC_CURRENT_ENV})
let db = cloud.database()
const _ = db.command
// 云函数入口函数
exports.main = async (event, context) => {
  return await db.collection('xRegularM')
  .where({
    h1: _.gte(event.beg).lte(event.end)
  })
  .orderBy('h1', 'desc')
  .get()
}