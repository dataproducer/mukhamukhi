<script setup lang="ts">
import { ref, onMounted, watch, type Ref } from 'vue'
import mapboxgl, { type Map, type MapMouseEvent, type GeoJSONSource } from 'mapbox-gl'
import type { Feature, FeatureCollection } from 'geojson'

mapboxgl.accessToken =
  'pk.eyJ1IjoiZHlsYW5tYXh3ZWxsIiwiYSI6ImNrcTczNGtzNTAwcDYyb3BtdGN3em5ndGsifQ.df72_vr_4lG4QTdcwlXa-g'

interface InfoCardData {
  name: string
  details: Record<string, string | number | null>
}

const showDropdown: Ref<boolean> = ref(false)
const uniqueValues: Ref<string[]> = ref([])
const checkedFilters: Ref<string[]> = ref([])
const infoCardVisible: Ref<boolean> = ref(false)
const infoCardData: Ref<InfoCardData> = ref({ name: '', details: {} })
let map: Map | null = null

const toggleDropdown = (): void => {
  showDropdown.value = !showDropdown.value
}

const fetchGeoJson = async (): Promise<FeatureCollection> => {
  const response = await fetch('data.geojson')
  return response.json()
}

const initializeMap = async (): Promise<void> => {
  const data = await fetchGeoJson()
  uniqueValues.value = [
    ...new Set(
      data.features.map((f: Feature) => f.properties?.['storage_device_Technology Mid-Type']),
    ),
  ].filter(Boolean) as string[]
  checkedFilters.value = uniqueValues.value.slice()

  map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/dark-v10',
    // cstyle: 'mapbox://styles/mapbox/light-v10',
    center: [-98.52706, 38.00938],
    pitch: 30.5,
    zoom: 4,
  })

  map.on('load', () => {
    map?.addSource('polygon-data', {
      type: 'geojson',
      data,
    })

    map?.addLayer({
      id: 'polygon-layer',
      type: 'fill-extrusion',
      source: 'polygon-data',
      paint: {
        'fill-extrusion-height': [
          'interpolate',
          ['linear'],
          ['zoom'],
          3,
          ['*', ['get', 'height'], 1000],
          10,
          ['*', ['get', 'height'], 10],
        ],
        'fill-extrusion-color': [
          'interpolate',
          ['linear'],
          ['get', 'height'],
          0,
          '#2DC4B2',
          600,
          '#AA4E5A',
        ],
        'fill-extrusion-opacity': 0.8,
      },
    })

    map?.on('click', 'polygon-layer', (e: MapMouseEvent) => {
      const properties = e.features?.[0]?.properties
      if (properties) {
        infoCardData.value = {
          name: properties['Project/Plant Name'] || '',
          details: {
            'Rated Power (kW)': properties['Rated Power (kW)'] || null,
            'Discharge Duration (hrs)':
              properties['Discharge Duration at Rated Power (hrs)'] || null,
            'Storage Capacity (kWh)': properties['Storage Capacity (kWh)'] || null,
            'Commissioned Date': properties['Commissioned Date'] || null,
            'Constructed Date': properties['Constructed Date'] || null,
            'Owner(s)': properties['Owner(s)'] || null,
          },
        }
        infoCardVisible.value = true
      }
    })
  })
}

watch(checkedFilters, async () => {
  if (!map) return
  const data = await fetchGeoJson()
  const filteredFeatures = data.features.filter((feature: Feature) =>
    checkedFilters.value.includes(feature.properties?.['storage_device_Technology Mid-Type']),
  )
  ;(map.getSource('polygon-data') as GeoJSONSource).setData({
    type: 'FeatureCollection',
    features: filteredFeatures,
  })
})

onMounted(initializeMap)
</script>

<template>
  <div class="map-container">
    <div id="map"></div>
    <div class="absolute left-2 top-2 z-[1000] rounded bg-black bg-opacity-30 p-4 text-white">
      <div class="dropdown min-w-[240px]">
        <button
          class="btn btn-secondary dropdown-toggle w-full flex items-center justify-between"
          type="button"
          @click="toggleDropdown"
        >
          <span class="text-lg">Storage Technology</span>
          <span class="text-sm">&#9660;</span>
        </button>
        <ul class="dropdown-menu" v-show="showDropdown">
          <li v-for="value in uniqueValues" :key="value">
            <label class="dropdown-item">
              <input
                type="checkbox"
                class="accent-eos-greenery"
                :value="value"
                v-model="checkedFilters"
              />
              {{ value }}
            </label>
          </li>
        </ul>
      </div>
    </div>
    <div
      v-if="infoCardVisible"
      class="absolute bottom-0 right-0 rounded bg-black bg-opacity-50 p-4 text-white"
    >
      <div class="xt-lg capitalize flex justify-between gap-4 font-bold">
        <span class="text-lg">{{ infoCardData.name }}</span>
        <button type="button" @click="infoCardVisible = false">x</button>
      </div>
      <ul class="list-group list-group-flush">
        <li class="list-group-item" v-for="(value, key) in infoCardData.details" :key="key">
          <strong>{{ key }}:</strong> <span>{{ value || 'N/A' }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.dropdown-menu {
  max-height: 300px;
  overflow-y: auto;
}

#info-card {
  position: absolute;
  bottom: 10px;
  left: 10px;
  z-index: 1000;
  width: 300px;
}
.map-container {
  position: relative;
  width: 100%;
  height: 100%;
}
#map {
  width: 100%;
  height: 100%;
}
.card {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 300px;
  background: white;
}

.mapboxgl-ctrl-attrib-inner {
  display: none;
}
</style>
