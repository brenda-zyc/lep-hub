// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
let db = cloud.database()
// 云函数入口函数
exports.main = async (event, context) => {
  console.log(event,context)
  return await db.collection('seradisc5').doc(event.id).update({
    data: {
      date: event.date,
      dbtRoles:event.dbtRoles,
      debate:event.debate,
      roles:event.roles,
      topic:event.topic,
      moduleSet:event.moduleSet,
      '参与人员': event['参与人员'],
      '旁听人员': event['旁听人员'],
      '自由演讲': event['自由演讲'],
      '演讲训练': event['演讲训练'],
      '选题演讲': event['选题演讲'],
      '阔步高谈': event['阔步高谈'],
      '材料演讲': event['材料演讲'],
      '宁有种乎': event['宁有种乎'],
      '其他项目': event['其他项目'],
      award: event.award,
      site: event.site,
      time: event.time,
      awardFinal: event.awardFinal,
      allTime: event.allTime,
      realList: event.realList,
      spclist: event.spclist,
      dbtlist:event.dbtlist,
      lock: event.lock,
    }
  })
}