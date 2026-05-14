<script setup>
const route = useRoute()
import Navbar from '../components/Navbar.vue'

// We use a computed or direct string to ensure changes to params trigger a re-fetch
const realtimeData = computed(() => {
  return `/api/solar/device-realtime-data?dn=${route.params.id}&capacity=${route.query.cap || 1}`
})

const { data: detail, pending, error } = await useFetch(realtimeData)

const staticData = computed(() => {
  return `/api/solar/device-list`
})

const { data: list } = await useFetch(staticData)

const deviceInfo = computed(() => list.value?.find(d => d.dn === route.params.id))

const formatDate = (ts) => ts ? new Date(Number(ts)).toLocaleString() : '—'
</script>

<template>
<Navbar />
<NuxtLink to="/devices">Back to Device List</NuxtLink>
  <div>
    <div v-if="pending">Loading device data...</div>
    
    <div v-else-if="error">
      <p>Error loading data: {{ error.message }}</p>
    </div>

    <div v-else-if="detail">
      <h1>{{ deviceInfo?.name }}</h1>
      <p><strong>Type:</strong> {{ deviceInfo?.type }}</p>
      <p><strong>Status:</strong> {{ deviceInfo?.status }}</p>
      <p><strong>Real-time Power:</strong> {{ detail.currentPower }} kW</p>
      <p><strong>Communication Device Name:</strong> {{ deviceInfo?.commDeviceName }}</p>
      <p><strong>Software Version:</strong> {{ deviceInfo?.softwareVersion }}</p>
      <p><strong>Serial Number:</strong> {{ deviceInfo?.serialNumber }}</p>
      <p><strong>Last Updated:</strong> {{ formatDate(detail.lastUpdate) }}</p>
      <p><strong>Yield Today:</strong> {{ detail.yieldToday }} kWh</p>
      <p><strong>Today Peak Power:</strong> ? </p>
      <p><strong>Specific Yield:</strong> {{ detail.specificYield }} kWh/kWp</p>
      <p><strong>Total Yield:</strong> {{ detail.totalYield }} kWh</p>
      <p><strong>License Status:</strong> ? </p>
      <hr />
      <details>
        <summary>View Raw Data</summary>
        <pre>{{ detail.raw }}</pre>
      </details>
    </div>
  </div>
</template>