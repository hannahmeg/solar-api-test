import { fusionFetch } from '../../utils/fusion'

export default defineEventHandler(async (event) => {
  const { timeDim = 2 } = getQuery(event)

  const now = new Date()
  let dateStr
  if (timeDim == 4) {
    dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01 00:00:00`
  } else if (timeDim == 5) {
    dateStr = `${now.getFullYear()}-01-01 00:00:00`
  } else {
    dateStr = now.toISOString().split('T')[0] + ' 00:00:00'
  }

  return await fusionFetch(
    'https://sg5.fusionsolar.huawei.com/rest/pvms/web/station/v3/overview/energy-balance?' +
      'stationDn=NE%3D54159300' +
      `&timeDim=${timeDim}` +
      '&timeZone=8.0' +
      '&timeZoneStr=Asia%2FManila' +
      '&queryTime=' + Date.now() +
      '&dateStr=' + encodeURIComponent(dateStr)
  )
})
