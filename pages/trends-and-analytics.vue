<script setup>
import { ref, computed, onMounted, watch, onBeforeUnmount } from 'vue'
import Navbar from './components/Navbar.vue'

const { data: overviewData } = await useFetch('/api/solar/overview')
const { data: detailData } = await useFetch('/api/solar/station-detail')
const { data: energyData } = await useFetch('/api/solar/energy-balance')

const stationKpiData = computed(() => overviewData.value?.kpiData || {})
const stationDetail = computed(() => detailData.value?.data || {})
const energyBalance = computed(() => energyData.value?.data || {})

const timeDimOptions = [
  { label: 'Month',    value: 4 },
  { label: 'Year',     value: 5 },
  { label: 'Lifetime', value: 6 },
]

const selectedDim = ref(4)
const chartCanvas = ref(null)
let chartInstance = null

const dayChartCanvas = ref(null)
let dayChartInstance = null

function parseChartData(raw, dim) {
  if (!Array.isArray(raw)) return { labels: [], values: [] }

  const labels = raw.map((item, i) => {
    if (item?.xValue !== undefined) return String(item.xValue)
    if (dim === 2) return `${i}:00`
    if (dim === 4) return `Day ${i + 1}`
    if (dim === 5) return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i] ?? `M${i+1}`
    if (dim === 6) return String(new Date().getFullYear() - raw.length + i + 1)
    return String(i)
  })

  const values = raw.map(item =>
    typeof item === 'object' && item !== null
      ? (item.yValue ?? item.value ?? 0)
      : (item ?? 0)
  )

  return { labels, values }
}

async function fetchAndUpdate() {
  const result = await $fetch(`/api/solar/energy-balance?timeDim=${selectedDim.value}`)
  const raw = result?.data?.productPower
  const { labels, values } = parseChartData(raw, selectedDim.value)

  if (chartInstance) {
    chartInstance.data.labels = labels
    chartInstance.data.datasets[0].data = values
    chartInstance.update()
  }
}

async function fetchAndUpdateDay() {
  const result = await $fetch('/api/solar/energy-balance?timeDim=2')
  const raw = result?.data?.productPower
  const { labels, values } = parseChartData(raw, 2)

  if (dayChartInstance) {
    dayChartInstance.data.labels = labels
    dayChartInstance.data.datasets[0].data = values
    dayChartInstance.update()
  }
}

onMounted(async () => {
  const { Chart, registerables } = await import('chart.js')
  Chart.register(...registerables)

  chartInstance = new Chart(chartCanvas.value, {
    type: 'bar',
    data: {
      labels: [],
      datasets: [{
        label: 'Energy Production (kWh)',
        data: [],
        backgroundColor: 'rgba(255, 165, 0, 0.65)',
        borderColor: 'rgba(255, 140, 0, 1)',
        borderWidth: 1,
        borderRadius: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top' } },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'kWh' } } },
    },
  })

  dayChartInstance = new Chart(dayChartCanvas.value, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Power Today (kWh)',
        data: [],
        borderColor: 'rgba(59, 130, 246, 1)',
        backgroundColor: 'rgba(59, 130, 246, 0.15)',
        borderWidth: 2,
        pointRadius: 3,
        fill: true,
        tension: 0.3,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top' } },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'kWh' } } },
    },
  })

  await Promise.all([fetchAndUpdate(), fetchAndUpdateDay()])
})

watch(selectedDim, fetchAndUpdate)

onBeforeUnmount(() => {
  chartInstance?.destroy()
  dayChartInstance?.destroy()
})
</script>

<template>
<Navbar />
<h1>Trends and Analytics</h1>
current power = {{stationDetail.currentPower}} <br>
yield today = {{stationKpiData.dailyEnergy}} <br>
peak power today = ?, can calculate from data.productPower <br>
monthly yield = {{stationDetail.monthEnergy}} <br>
total yield = {{stationKpiData.cumulativeEnergy}} <br>
CO2 avoided = {{stationDetail.co2}} <br>

grid import = {{energyBalance.disGridPower}} (no real data) <br>
grid export = {{energyBalance.onGridPower}} (no real data) <br>

<!-- power flow today = ?, can just use daily data.productPower for a line graph + remove consumption line <br>

energy trend = {{energyBalance.productPower}} <br> -->

<div style="margin-top: 1.5rem;">
  <h3>Today's Energy</h3>
  <div style="position: relative; height: 400px; max-width: 900px;">
    <canvas ref="dayChartCanvas" />
  </div>
</div>

<div style="margin-top: 2rem;">
  <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
    <h3 style="margin: 0;">Energy Trend</h3>
    <select id="timeDim" v-model="selectedDim">
      <option v-for="opt in timeDimOptions" :key="opt.value" :value="opt.value">
        {{ opt.label }}
      </option>
    </select>
  </div>
  <div style="position: relative; height: 400px; max-width: 900px;">
    <canvas ref="chartCanvas" />
  </div>
</div>
</template>
