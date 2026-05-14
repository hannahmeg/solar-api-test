import { fusionFetch } from '../../utils/fusion'

export default defineEventHandler(async () => {
  try {
    return await fusionFetch(
      'https://sg5.fusionsolar.huawei.com/rest/pvms/web/station/v1/overview/station-kpi-data?stationDn=NE%3D54159300'
    )
  } catch (err) {
    return {
      error: true,
      message: err.message || 'Unknown error'
    }
  }
})