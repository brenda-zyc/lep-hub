// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
let db = cloud.database()
// 云函数入口函数
exports.main = async (event, context) => {
  console.log(event,context)
  return await db.collection('databaseOEM').doc(event.id).update({
    data: {
      answer: event.answer,
      class:event.class,
      difficulty:event.difficulty,
      question:event.question,
      raiserName:event.raiserName,
      status:event.status,
      type: event.type,
      lastEditTime: event.lastEditTime,
      editTimes:event.editTimes,
      choice: event.choice,
      selectedTimes:event.selectedTimes,
    }
  })
}