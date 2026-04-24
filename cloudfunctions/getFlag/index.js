// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    return await db.collection('hobbyGroup').where({
      year:event.year,
      individual:event.individual,
      advance:event.advance,
      cont:'Flag',}).orderBy('_id','asc').get()
  } catch(e){
    console.error(e)
  }
}