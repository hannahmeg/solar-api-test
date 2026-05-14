import { fusionFetch } from '../../utils/fusion'

export default defineEventHandler(async () => {
  const stationDn = 'NE%3D54159300'
  const url = `https://sg5.fusionsolar.huawei.com/rest/neteco/web/config/device/v1/device-list?conditionParams.checkShareStationDn=${stationDn}&conditionParams.parentDn=${stationDn}`

  try {
    const response = await fusionFetch(url)
    
    // 'data' is the array itself in your response
    const deviceList = response?.data || []

    return deviceList.map(d => ({
      dn: d.dn,
      name: d.name,
      commDeviceName: d.communication?.name || d.parentName,
      model: d.paramValues?.["50009"], 
      type: d.mocTypeName,           
      status: d.deviceStatus,        
      serialNumber: d.paramValues?.["50012"],
      softwareVersion: d.paramValues?.["50010"],
      installedCapacity: d.installedCapacity || 0
    }))
  } catch (err) {
    return { error: true, message: err.message }
  }
})