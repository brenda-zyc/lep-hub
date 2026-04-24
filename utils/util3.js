const formatTime = date => {
  const year = date.getFullYear()-2000
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()
  // if(month < 10){
  //   console.log(month)
  //   var month2='0'+month
  // }
  // if(day<10){
  //   var day2='0'+day
  // }
  return [year, month, day].map(formatNumber).join('')
}
const formatNumber = n => {
  n = n.toString()
  return n[1] ? n : '0' + n
}
module.exports = {
  formatTime: formatTime,
}
