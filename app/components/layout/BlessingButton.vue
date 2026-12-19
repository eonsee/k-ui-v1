<template>
  <button type="button" class="nav-blessing" :aria-label="'点燃「' + character + '」字鞭炮'" @click="burst">
    <span class="blessing-pin"></span>
    <span class="blessing-pendant">
      <BlessingCord />
      <span class="blessing-letter">
        <span ref="glyph" class="glyph">{{ character }}</span>
      </span>
    </span>
    <span ref="effects" class="effects" aria-hidden="true"></span>
  </button>
</template>

<script setup lang="ts">
import BlessingCord from './BlessingCord.vue'

defineProps<{ character: string }>()
const glyph = useTemplateRef('glyph')
const effects = useTemplateRef('effects')

function burst() {
  const host = effects.value
  const text = glyph.value
  if (!host || !text) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const rect = text.getBoundingClientRect()
  const origin = host.getBoundingClientRect()
  const x = rect.left + rect.width / 2 - origin.left
  const y = rect.top + rect.height / 2 - origin.top

  text.getAnimations().forEach(animation => animation.cancel())
  host.replaceChildren()
  if (reduced) {
    text.animate([{ color: '#eda42a' }, { color: getComputedStyle(text).color }], 350)
    return
  }

  text.animate([
    { scale: '1', opacity: 1 },
    { scale: '1.35', opacity: 1, offset: 0.1 },
    { scale: '0.4', opacity: 0, offset: 0.2 },
    { scale: '0.7', opacity: 0, offset: 0.48 },
    { scale: '1.14', opacity: 1, offset: 0.82 },
    { scale: '1', opacity: 1 },
  ], { duration: 620, easing: 'ease-out' })

  // 短促的金色火星先散开，红纸屑随后翻滚落下。
  const colors = ['#f54b27', '#ffbc32', '#d92619', '#ff9221']
  for (let i = 0; i < 26; i++) {
    const paper = i % 3 === 0
    const particle = document.createElement('i')
    const angle = (i + Math.random()) * Math.PI * 2 / 26
    const radius = 22 + Math.random() * 34
    const dx = Math.cos(angle) * radius
    const dy = Math.sin(angle) * radius - (paper ? 14 : 0)
    const spin = (Math.random() - 0.5) * 720
    Object.assign(particle.style, {
      position: 'absolute', left: x + 'px', top: y + 'px',
      width: paper ? '4px' : '8px', height: paper ? '6px' : '2px',
      borderRadius: paper ? '1px' : '2px',
      background: colors[i % colors.length],
      boxShadow: paper ? 'none' : '0 0 4px #ffab30',
    })
    host.append(particle)
    const frames = Array.from({ length: 13 }, (_, step) => {
      const t = step / 12
      const distance = 1 - (1 - t) ** 3
      const fall = (paper ? 78 : 12) * t * t
      const turn = angle + (paper ? spin * t * Math.PI / 180 : 0)
      return {
        transform: 'translate(' + dx * distance + 'px,' + (dy * distance + fall) + 'px) rotate(' + turn + 'rad) scale(' + (1 - t * (paper ? 0.45 : 1)) + ')',
        opacity: Math.min(1, (1 - t) * 2),
      }
    })
    const animation = particle.animate(frames, {
      duration: (paper ? 580 : 310) + Math.random() * 180,
      delay: Math.random() * 55,
      fill: 'both',
    })
    animation.onfinish = () => particle.remove()
  }
}
</script>

<style scoped>
.nav-blessing {
  position: relative;
  display: block;
  width: 36px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #c43930;
  font: 600 19px/1.2 'STKaiti', 'KaiTi', 'Kaiti SC', 'SimSun', serif;
  letter-spacing: 0;
  pointer-events: none;
  user-select: none;
  touch-action: manipulation;
  border-radius: 8px;
}

/* 命中区域避开上方导航，摆动时也保持稳定。 */
.nav-blessing::after {
  content: '';
  position: absolute;
  inset: 7px 0 0;
  pointer-events: auto;
  cursor: pointer;
}

.dark .nav-blessing { color: #ff8979; }

.blessing-pin {
  position: absolute;
  top: 0;
  left: calc(50% - 1.5px);
  z-index: 1;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #d99939;
}

.blessing-pendant {
  position: relative;
  display: block;
  padding-top: 16px;
  transform-origin: 50% 1.5px;
}

.blessing-letter {
  display: block;
  transform-origin: top center;
}

.glyph {
  display: block;
  text-align: center;
}

.effects {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

@media (prefers-reduced-motion: no-preference) {
  .nav-blessing { transition: opacity 100ms ease; }
  .glyph { transition: transform 240ms ease-out, text-shadow 200ms ease; }
  .nav-blessing:focus-visible .glyph {
    transform: translateY(-2px) scale(1.2);
  }
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .nav-blessing:hover .glyph {
    transform: translateY(-2px) rotate(-7deg) scale(1.22);
    text-shadow: 0 2px 9px #ffad4080;
  }
}
</style>
