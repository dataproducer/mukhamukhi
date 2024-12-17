<!-- eslint-disable @typescript-eslint/no-explicit-any -->
// @ts-nocheck

<script setup lang="ts">
import { ref, watch, onMounted, nextTick, useTemplateRef } from 'vue'
import RingChart from './RingChart.js'

interface Property {
  [key: string]: any
}

interface Event {
  [key: string]: any
}

interface Watcher {
  [key: string]: any
}

interface Style {
  [key: string]: any
}

const props = defineProps<{
  properties: Property[]
  events: Event[]
  watchers: Watcher[]
  styles: Style[]
}>()

const viz = ref<null>(null)
const vizRef = useTemplateRef('viz')
const _needsUpdate = ref(false)

const setProperties = () => {
  if (viz.value && props.properties) {
    props.properties.forEach((d) => {
      const key = Object.keys(d)[0]
      viz.value[key](d[key])
    })
  }
}

const setStyles = () => {
  if (viz.value && props.styles) {
    props.styles.forEach((d) => {
      const key = Object.keys(d)[0]
      viz.value.style(key, d[key])
    })
  }
}

const setEvents = () => {
  if (viz.value && props.events) {
    props.events.forEach((d) => {
      const key = Object.keys(d)[0]
      viz.value.on(key, d[key])
    })
  }
}

const setWatchers = () => {
  if (viz.value && props.watchers) {
    props.watchers.forEach((d) => {
      const key = Object.keys(d)[0]
      viz.value.onChange(key, d[key])
    })
  }
}

const update = () => {
  if (viz.value && _needsUpdate.value) {
    _needsUpdate.value = false
    viz.value.update()
  }
}

watch(
  () => props.properties,
  () => {
    setProperties()
    _needsUpdate.value = true
    nextTick(update)
  },
  { deep: true },
)

watch(
  () => props.styles,
  () => {
    setStyles()
    _needsUpdate.value = true
    nextTick(update)
  },
  { deep: true },
)

watch(
  () => props.events,
  () => {
    setEvents()
  },
  { deep: true },
)

watch(
  () => props.watchers,
  () => {
    setWatchers()
  },
  { deep: true },
)

onMounted(() => {
  viz.value = new RingChart(vizRef.value)
  viz.value.width('100%').height('100%')
  setEvents()
  setWatchers()
  setProperties()
  setStyles()
  _needsUpdate.value = true
  update()
})
</script>

<template>
  <div ref="viz" id="myid"></div>
</template>
<style>
.Vizuly-component {
  /* border-radius: 8px;
  border: 1px solid #ddd; */
  width: 100%;
  height: 100%;
  margin: 0px auto;
  overflow: hidden;
}

.Vizuly-title {
  text-align: center;
  width: 100%;
  margin-bottom: 10px;
}

.vz-data-tip {
  position: absolute;
  z-index: 100;
  width: 175px;
  border-radius: 4px;
  border: 1px solid #eee;
  padding: 10px;
  background: rgba(255, 255, 255, 0.9);
  -moz-box-shadow: 0px 2px 3px 2px rgba(0, 0, 0, 0.25);
  -webkit-box-shadow: 0px 2px 3px 2px rgba(0, 0, 0, 0.25);
  box-shadow: 0px 2px 3px 2px rgba(0, 0, 0, 0.25);
  pointer-events: none;
}

.vz-tip-header-rule {
  height: 1px;
  margin: 1px auto 3px;
  margin-top: 7px;
  margin-bottom: 7px;
  background: #ddd;
  width: 125px;
}

.vz-tip-header1 {
  color: #000;
  text-transform: uppercase;
  font-size: 12px;
  margin-bottom: 2px;
  text-align: center;
}

.vz-tip-header2 {
  text-transform: uppercase;
  text-align: left;
  font-size: 14px;
  margin-bottom: 2px;
  color: #666;
  text-align: center;
}

.vz-tip-header3 {
  color: #333;
  text-align: left;
  font-size: 15px;
  font-style: italic;
  font-family: Georgia;
  /*  width:170px;*/
  text-align: center;
}
</style>
