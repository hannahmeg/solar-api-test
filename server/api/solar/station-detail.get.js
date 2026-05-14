import { fusionFetch } from '../../utils/fusion'

export default defineEventHandler(async (event) => {
  // You can also grab the stationDn from query params if you want this to be dynamic
  const query = getQuery(event)
  const stationDn = query.stationDn || 'NE%3D54159300'
  
  const url = `https://sg5.fusionsolar.huawei.com/rest/pvms/web/station/v1/overview/station-detail?stationDn=${stationDn}`

  try {
    return await fusionFetch(url)
  } catch (err) {
    throw createError({
      statusCode: 500,
      statusMessage: err.message || 'Failed to fetch station details'
    })
  }
})