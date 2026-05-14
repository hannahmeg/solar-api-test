// server/api/solar/device-realtime-data.get.js
import { fusionFetch } from '../../utils/fusion'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const capacity = parseFloat(query.capacity) || 1
  
  if (!query.dn) return { error: true, message: 'Missing device DN' }
  
  const url = `https://sg5.fusionsolar.huawei.com/rest/pvms/web/device/v1/device-realtime-data?deviceDn=${encodeURIComponent(query.dn)}`

  try {
    const response = await fusionFetch(url)
    
    // Safety check: The signals are in the second object of the data array
    const signals = response?.data?.[1]?.signals || []
    
    // Helper to safely parse the "-" or values
    const findSigValue = (id) => {
      const sig = signals.find(s => s.id == id)
      if (!sig || sig.realValue === "-") return 0
      return parseFloat(sig.realValue)
    }

    // UPDATED IDS BASED ON YOUR JSON
    const yieldToday = findSigValue(10032) // Was 10047
    const totalYield = findSigValue(10029) // Was 21001
    const currentPower = findSigValue(10018) // Was 10046

    return {
      // LatestTime is in seconds, converting to milliseconds for JS Date
      lastUpdate: signals[0]?.latestTime ? signals[0].latestTime * 1000 : 'N/A',
      yieldToday,
      totalYield,
      currentPower,
      specificYield: (yieldToday / capacity).toFixed(2),
      raw: response.data
    }
  } catch (err) {
    throw createError({ statusCode: 500, message: err.message })
  }
})