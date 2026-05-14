<script setup>
import DeviceStats from '../components/DeviceStats.vue'
import Navbar from '../components/Navbar.vue'
const { data: devices } = await useFetch('/api/solar/device-list')
</script>

<template>
<Navbar />
<h1>Devices</h1>
  <div v-for="device in devices" :key="device.dn">
    <NuxtLink :to="`/devices/${device.dn}?cap=${device.installedCapacity}`">
      {{ device.name }} ({{ device.serialNumber }}) {{ device.type }} {{ device.status }}
      
      <!-- Call the component here -->
      <DeviceStats :dn="device.dn" :capacity="device.installedCapacity" />
    </NuxtLink>
  </div>
</template>