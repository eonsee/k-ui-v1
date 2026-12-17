<template>
  <div class="activity-heatmap">
    <div class="heatmap-wrapper">
      <div class="heatmap-main">
        <div class="month-labels">
          <span v-for="(month, index) in monthLabels" :key="index" class="month-label">{{ month }}</span>
        </div>
        <div class="heatmap-content">
          <div class="weekday-labels">
            <span class="weekday-label">周一</span>
            <span class="weekday-label"></span>
            <span class="weekday-label">周三</span>
            <span class="weekday-label"></span>
            <span class="weekday-label"></span>
            <span class="weekday-label"></span>
            <span class="weekday-label">周日</span>
          </div>
          <div class="heatmap-grid">
            <div
              v-for="i in startOffset"
              :key="'offset-' + i"
              class="heatmap-day empty"
            ></div>
            <div
              v-for="(day, index) in activityData"
              :key="index"
              class="heatmap-day"
              :class="getLevelClass(day.count)"
              :style="heatmapMode === 'solar' ? getSolarStyle(day.count) : {}"
              :title="`${day.date}: ${day.count} 篇文章`"
            ></div>
          </div>
        </div>
      </div>
    </div>
    <div class="heatmap-footer">
      <div class="heatmap-legend">
        <div class="legend-item" :class="getLevelClass(0)"></div>
        <span class="legend-label">0</span>
        <div class="legend-item" :class="getLevelClass(1)"></div>
        <span class="legend-label">1</span>
        <div class="legend-item" :class="getLevelClass(2)"></div>
        <span class="legend-label">2</span>
        <div class="legend-item" :class="getLevelClass(3)"></div>
        <span class="legend-label">3</span>
        <div class="legend-item" :class="getLevelClass(4)"></div>
        <span class="legend-label">≥4</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { SOLAR_TERMS, useBlogStore } from '~/composables/useBlog'

const blogStore = useBlogStore()
const currentSeason = computed(() => blogStore.currentSeason)
const currentSolarTerm = computed(() => blogStore.currentSolarTerm)
const heatmapMode = computed(() => blogStore.heatmapMode)

interface ActivityDay {
  date: string
  count: number
}

const getActiveSolarTerm = () => {
  return SOLAR_TERMS.find(st => st.key === currentSolarTerm.value) || SOLAR_TERMS[0]
}

const getSolarStyle = (count: number): Record<string, string> => {
  if (count === 0) return {}
  const baseColor = getActiveSolarTerm().color
  const opacity = count === 1 ? 0.35 : count === 2 ? 0.6 : count === 3 ? 0.8 : 1
  return { background: baseColor, opacity: String(opacity) }
}

const props = withDefaults(defineProps<{ weeks?: number }>(), { weeks: 53 })

const dayCount = computed(() => Math.max(7, Math.round(props.weeks) * 7))

// 展示范围：从今天往前推 N 周（含今天）
const rangeStart = computed(() => {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - (dayCount.value - 1))
  return date
})

// 起始日期需要空出的格子数（周一为一周的第一天）
const startOffset = computed(() => {
  const dayOfWeek = rangeStart.value.getDay()
  return dayOfWeek === 0 ? 6 : dayOfWeek - 1
})

// 按月份变化生成标签
const monthLabels = computed(() => {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  const labels: string[] = []
  let lastMonth = -1

  for (let i = 0; i < dayCount.value; i++) {
    const date = new Date(rangeStart.value)
    date.setDate(rangeStart.value.getDate() + i)
    const month = date.getMonth()
    if (month !== lastMonth) {
      labels.push(months[month]!)
      lastMonth = month
    }
  }
  return labels
})

// 将后端热力图数据填充到当前展示范围的网格中
const activityData = computed<ActivityDay[]>(() => {
  const data: ActivityDay[] = []
  const heatMapMap = new Map<string, number>()
  blogStore.heatMapData.forEach(item => {
    heatMapMap.set(item.date, item.count)
  })

  for (let i = 0; i < dayCount.value; i++) {
    const date = new Date(rangeStart.value)
    date.setDate(rangeStart.value.getDate() + i)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const dateStr = `${year}-${month}-${day}`
    const count = heatMapMap.get(dateStr) || 0
    data.push({ date: dateStr, count })
  }

  return data
})

const getLevelClass = (count: number): string => {
  const season = currentSeason.value
  if (count === 0) return `${season}-level-0`
  if (count === 1) return `${season}-level-1`
  if (count === 2) return `${season}-level-2`
  if (count === 3) return `${season}-level-3`
  return `${season}-level-4`
}

onMounted(() => {
  blogStore.fetchHeatMapData()
})
</script>

<style scoped>
.activity-heatmap {
  padding: 20px 24px;
  background: var(--bg-secondary);
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.heatmap-wrapper {
  margin-bottom: 12px;
}

.heatmap-main {
  width: 100%;
  min-width: 0;
}

.heatmap-content {
  display: flex;
  gap: 8px;
  min-width: 0;
  overflow: hidden;
}

.month-labels {
  display: flex;
  gap: 3px;
  margin-bottom: 4px;
  margin-left: 28px;
  font-size: 0.625rem;
  color: var(--text-tertiary);
  min-width: 0;
  overflow: hidden;
}

.month-label {
  flex: 1;
  text-align: left;
}

.weekday-labels {
  display: grid;
  grid-template-rows: repeat(7, 1fr);
  gap: 3px;
  font-size: 0.625rem;
  color: var(--text-tertiary);
  align-items: center;
}

.weekday-label {
  height: 10px;
  line-height: 10px;
}

.heatmap-grid {
  flex: 1;
  min-width: 0;
  display: grid;
  grid-template-rows: repeat(7, 1fr);
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 3px;
}

.heatmap-day {
  aspect-ratio: 1;
  border-radius: 2px;
  cursor: pointer;
}

.heatmap-day.empty {
  background: transparent;
  cursor: default;
}

/* 无活动格子 - 统一颜色 */
.spring-level-0,
.summer-level-0,
.autumn-level-0,
.winter-level-0,
.level-0 {
  background: #f1f5f9;
}

.dark .spring-level-0,
.dark .summer-level-0,
.dark .autumn-level-0,
.dark .winter-level-0,
.dark .level-0 {
  background: #141414;
}

/* 春季 - 嫩绿色 */
.spring-level-1 { background: #86efac; }
.spring-level-2 { background: #22c55e; }
.spring-level-3 { background: #16a34a; }
.spring-level-4 { background: #15803d; }

/* 夏季 - 清凉蓝/青色 */
.summer-level-1 { background: #67e8f9; }
.summer-level-2 { background: #06b6d4; }
.summer-level-3 { background: #0891b2; }
.summer-level-4 { background: #0e7490; }

/* 秋季 - 橙色/棕色 */
.autumn-level-1 { background: #fdba74; }
.autumn-level-2 { background: #f97316; }
.autumn-level-3 { background: #ea580c; }
.autumn-level-4 { background: #c2410c; }

/* 冬季 - 冷蓝色/紫色 */
.winter-level-1 { background: #93c5fd; }
.winter-level-2 { background: #3b82f6; }
.winter-level-3 { background: #2563eb; }
.winter-level-4 { background: #1d4ed8; }

/* 暗色主题 */
.dark .spring-level-1 { background: #166534; }
.dark .spring-level-2 { background: #22c55e; }
.dark .spring-level-3 { background: #4ade80; }
.dark .spring-level-4 { background: #86efac; }

.dark .summer-level-1 { background: #155e75; }
.dark .summer-level-2 { background: #06b6d4; }
.dark .summer-level-3 { background: #22d3ee; }
.dark .summer-level-4 { background: #67e8f9; }

.dark .autumn-level-1 { background: #9a3412; }
.dark .autumn-level-2 { background: #f97316; }
.dark .autumn-level-3 { background: #fb923c; }
.dark .autumn-level-4 { background: #fdba74; }

.dark .winter-level-1 { background: #1e40af; }
.dark .winter-level-2 { background: #3b82f6; }
.dark .winter-level-3 { background: #60a5fa; }
.dark .winter-level-4 { background: #93c5fd; }

.heatmap-footer {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.heatmap-legend {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-label {
  font-size: 0.625rem;
  color: var(--text-tertiary);
}

.legend-item {
  width: 10px;
  height: 10px;
  border-radius: 2px;
}

@media (max-width: 768px) {
  .activity-heatmap {
    padding: 16px;
  }

  .weekday-labels {
    font-size: 0.5rem;
  }

  .month-labels {
    font-size: 0.5rem;
    margin-left: 24px;
  }
}
</style>
