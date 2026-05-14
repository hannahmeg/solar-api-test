<script setup>
const props = defineProps(['dn', 'capacity'])

const formatDate = (ts) => ts ? new Date(Number(ts)).toLocaleString() : '—'

// Fetch data specifically for this device
const { data: stats } = await useFetch(`/api/solar/device-realtime-data`, {
  query: { dn: props.dn, capacity: props.capacity }
})
</script>

<template>
  <span v-if="stats">
    {{ stats.currentPower }} kW | Updated: {{ formatDate(stats.lastUpdate) }}
  </span>
  <span v-else>Loading...</span>
</template>