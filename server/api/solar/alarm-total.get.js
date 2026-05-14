import { fusionFetch } from '../../utils/fusion'

export default defineEventHandler(async (event) => {
  const url = 'https://sg5.fusionsolar.huawei.com/rest/pvms/fm/v1/query/alarm-total'
  
  const body = {
    dataType: "CURRENT",
    domainType: "OC_SOLAR",
    pageNo: 1,
    pageSize: 50, 
    // Sending all severities at once
    severity: ["1", "2", "3", "4"], 
    nativeMeDn: "NE=54159300" 
  }

  try {
    const result = await fusionFetch(url, {
      method: 'POST',
      body: body
    })
    
    // Return the list of alarms; default to empty array if none found
    return result?.data?.list || []
  } catch (error) {
    console.error("Alerts API Error:", error.message)
    return []
  }
})