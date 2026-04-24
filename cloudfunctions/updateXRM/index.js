// 云函数入口文件

const cloud = require('wx-server-sdk')
cloud.init({env: cloud.DYNAMIC_CURRENT_ENV})
let db = cloud.database()
const _ = db.command

// 云函数入口函数
exports.main = async (event, context) => {
  if(event.type=='del'){
    // ===================== 修复：空数据判断，防止 $set 为空报错 =====================
    let updateData = event[event.fName];
    // 如果是空对象，不执行更新（避免数据库报错）
    if (Object.keys(updateData).length === 0) {
      return { errMsg: "无需更新，数据已清空" };
    }
    
    return await db.collection('xRegularM').doc(event.id).update({
      data:{
        [event.fName]:_.set(updateData)
      }
    })
  }else{
    return await db.collection('xRegularM').doc(event.id).update({
      data: {
        bHT:event.bHT,
        chinese: event.chinese,
        date: event.date,
        dbtRoles:event.dbtRoles,
        debate:event.debate,
        roles:event.roles,
        topic:event.topic,
        moduleSet:event.moduleSet,
        award: event.award,
        site: event.site,
        time: event.time,
        awardFinal: event.awardFinal,
        allTime: event.allTime,
        realList: event.realList,
        spclist: event.spclist,
        dbtlist:event.dbtlist,
        lock: event.lock,
        eng:event.eng,
        aGS:event.aGS,
        att:event.att,
        cGE:event.cGE,
        dPS:event.dPS,
        dIE:event.dIE,
        eST:event.eST,
        fBT:event.fBT,
        roleTaker:event.roleTaker,
        ttl:event.ttl,
        test:event.test,
        obs:event.obs,
        start:event.start,
        scoreMemor:event.scoreMemor,
      }
    })
  }
}


// 云函数入口函数豆包更改前
// exports.main = async (event, context) => {
//   if(event.type=='del'){
// 		return await db.collection('xRegularM').doc(event.id).update({
// 			data:{
// 				[event.fName]:_.set(event[event.fName])
// 			}
// 		})
// 	}else{
// 		return await db.collection('xRegularM').doc(event.id).update({
// 			data: {
// 				bHT:event.bHT,
// 				chinese: event.chinese,
// 				date: event.date,
// 				dbtRoles:event.dbtRoles,
// 				debate:event.debate,
// 				roles:event.roles,
// 				topic:event.topic,
// 				moduleSet:event.moduleSet,
// 				award: event.award,
// 				site: event.site,
// 				time: event.time,
// 				awardFinal: event.awardFinal,
// 				allTime: event.allTime,
// 				realList: event.realList,
// 				spclist: event.spclist,
// 				dbtlist:event.dbtlist,
// 				lock: event.lock,
// 				eng:event.eng,
// 				aGS:event.aGS,
// 				att:event.att,
// 				cGE:event.cGE,
//         dPS:event.dPS,
//         dIE:event.dIE,
// 				eST:event.eST,
// 				fBT:event.fBT,
// 				roleTaker:event.roleTaker,
// 				ttl:event.ttl,
//         test:event.test,
//         obs:event.obs,
//         start:event.start,
//         scoreMemor:event.scoreMemor,
// 			}
// 		})
// 	}
// }