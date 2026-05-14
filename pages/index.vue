<script setup>
import { computed } from 'vue'
import Navbar from './components/Navbar.vue'

const { data: overviewData } = await useFetch('/api/solar/overview')
const { data: detailData } = await useFetch('/api/solar/station-detail')
const { data: energyData } = await useFetch('/api/solar/energy-balance')
const { data: alertList } = await useFetch('/api/solar/alerts')

const stationKpiData = computed(() => overviewData.value?.kpiData || {})
const stationDetail = computed(() => detailData.value?.data || {})
const energyBalance = computed(() => energyData.value?.data || {})

const alertCounts = computed(() => {
  const list = alertList.value || []
  return {
    critical: list.filter(a => String(a.severity) === '1').length,
    major:    list.filter(a => String(a.severity) === '2').length,
    minor:    list.filter(a => String(a.severity) === '3').length,
    warning:  list.filter(a => String(a.severity) === '4').length,
  }
})

const formattedTime = computed(() => {
  const ts = stationDetail.value?.cacheFreSigUpdateTimestamp
  if (!ts) return '---'

  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Singapore',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true, 
  }).format(new Date(ts))
})
</script>

<template>
<Navbar />
<h1>Dashboard Overview</h1>
yield today = {{ stationKpiData.dailyEnergy }} kWh <br>
revenue today = {{ stationKpiData.dailyIncome }} (no real data) <br>
supply from grid today = ? <br>
total yield = {{ stationKpiData.cumulativeEnergy }} kWh <br>
inverter rated power = {{ stationKpiData.inverterPower }} W <br>
current power = {{ stationDetail.currentPower }} W

<h2>Alerts</h2>
Critical - {{ alertCounts.critical }} <br>
Major - {{ alertCounts.major }} <br>
Minor - {{ alertCounts.minor }} <br>
Warning - {{ alertCounts.warning }} <br>

<h2>Others</h2>
active status = {{ stationDetail.plantStatus }} <br>
location = {{ stationDetail.plantAddress }} <br>
last time updated = {{ formattedTime }} <br>
weather = {{ stationDetail.weather }} (always null response) <br>
date = {{ stationDetail.stationDate }} <br>

<h2>PERFORMANCE</h2>
total generation today = {{ stationKpiData.dailyEnergy }} kWh <br>
total consumption today = {{ energyBalance.totalUsePower }} kWh (null on response) <br>
total PV efficiency = {{ stationDetail.systemEfficiency }}% (no real data) <br>

<h2>IMPACT</h2>
CO2 avoided = {{ stationDetail.co2 }} kg <br>
standard coal saved = {{ stationDetail.coal }} kg <br>
trees planted = {{ stationDetail.tree }} trees <br>

<h2>VALUE</h2>
savings today = ? <br>
revenue today = {{ stationKpiData.dailyIncome }} (no real data) <br>
total benefit today = ? <br>
</template>