<script setup lang="ts">
import { computed } from 'vue'
import mapboxgl from 'mapbox-gl'
import { onMounted, watch } from 'vue'

import CubeMarker from './CubeMarker.vue'
import { createApp, h } from 'vue'

import { useDarkMode } from '@/composables/useDarkMode'
import { DEFAULT_CENTER, DEFAULT_ZOOM, SELECTED_ZOOM } from '@/lib/constants'
const { isDark } = useDarkMode()

const mapStyle = computed(() =>
  isDark.value ? 'mapbox://styles/mapbox/dark-v10' : 'mapbox://styles/mapbox/light-v10',
)

export type SystemStatusColor = 'green' | 'red' | 'yellow' | 'blue'

const props = defineProps<{
  mapInfo: {
    type: string
    features: {
      type: string
      geometry: {
        type: string
        coordinates: [number, number]
      }
      properties: {
        id: number
        title: string
        year: number
        capacity: number
        cycles: number
        total_energy: number
        status: SystemStatusColor
      }
    }[]
  }
  initialCenter?: [number, number]
  initialZoom?: number
}>()

const emit = defineEmits<{ (e: 'click', id: number | null): void }>()
mapboxgl.accessToken =
  'pk.eyJ1IjoiZHlsYW5tYXh3ZWxsIiwiYSI6ImNrcTczNGtzNTAwcDYyb3BtdGN3em5ndGsifQ.df72_vr_4lG4QTdcwlXa-g'

let map: mapboxgl.Map | null = null
const markers: mapboxgl.Marker[] = []

const loadMarkers = () => {
  if (!map) return

  markers.forEach((marker) => marker.remove())
  markers.length = 0 // Clear the array

  for (const feature of props.mapInfo?.features) {
    if (!feature.geometry.coordinates) continue
    const markerElement = document.createElement('div')
    const markerApp = createApp({
      render: () => h(CubeMarker, { status: feature.properties.status }),
    })

    markerApp.mount(markerElement)

    markerElement.addEventListener('click', (e) => {
      e.stopPropagation()
      emit('click', feature.properties.id)
    })

    const marker = new mapboxgl.Marker(markerElement)
      .setLngLat(feature.geometry.coordinates as [number, number])
      .addTo(map)
    markers.push(marker)
  }
}

onMounted(() => {
  const initialCenter = props.initialCenter ?? DEFAULT_CENTER
  const initialZoom = props.initialZoom ?? DEFAULT_ZOOM
  map = new mapboxgl.Map({
    container: 'map',
    //style: 'mapbox://styles/mapbox/dark-v10',
    style: mapStyle.value,
    center: initialCenter,
    pitch: 30.5,
    zoom: initialZoom,
  })

  loadMarkers()

  map.on('click', (e) => {
    if (!e.defaultPrevented) {
      emit('click', null)
    }
  })
})

watch(
  () => props.mapInfo,
  (info) => {
    if (info) loadMarkers()
  },
  {
    immediate: true,
  },
)

watch(isDark, () => {
  if (map) {
    map.setStyle(mapStyle.value)
  }
})

const centerMap = (lng: number, lat: number, zoom = SELECTED_ZOOM) => {
  if (map) {
    map.flyTo({ center: [lng, lat], zoom })
  }
}

defineExpose({
  centerMap,
})
</script>

<template>
  <div class="map-container">
    <div id="map" ref="mapContainer"></div>
  </div>
</template>

<style>
/* Using non-scoped styles for map elements to ensure they're applied globally */
.map-container {
  position: relative;
  width: 100%;
  height: 100%;
}

#map {
  width: 100%;
  height: 100%;
  position: absolute;
}

/* These styles are crucial for marker positioning */
.mapboxgl-marker {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  will-change: transform;
  cursor: pointer;
}

.custom-marker {
  transition: transform 0.2s;
}

.custom-marker:hover {
  transform: scale(1.1);
}

.mapboxgl-ctrl-attrib-inner {
  display: none;
}

/* Make sure MapboxGL's canvas is properly sized */
.mapboxgl-canvas {
  width: 100% !important;
  height: 100% !important;
  outline: none;
}

.marker {
  background-size: cover;
  width: 47px;
  height: 43px;
  border-radius: 50%;
  cursor: pointer;
}
.marker.green {
  background-image: url('/img/cube-green.png');
}
.marker.red {
  background-image: url('/img/cube-red.png');
}
.marker.yellow {
  background-image: url('/img/cube-yellow.png');
}
.marker.blue {
  background-image: url('/img/cube-blue.png');
}
</style>
