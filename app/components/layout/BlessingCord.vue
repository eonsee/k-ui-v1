<template>
  <svg class="blessing-cord" viewBox="0 0 8 18" fill="none" aria-hidden="true">
    <g stroke-linecap="round" stroke-width="1.25">
      <path stroke="#b33324" d="M4 1 Q1 3 4 5 T4 9 T4 13" />
      <path stroke="#df9e36" d="M4 1 Q7 3 4 5 T4 9 T4 13" />
      <!-- 红绳在第二个交叉处绕到金线前面 -->
      <path stroke="#b33324" d="M5.1 8 Q4.75 8.5 4 9 Q3.25 9.5 2.9 10" />
      <path stroke="#be3b28" d="M4 13 V17" />
    </g>
    <path d="M4 11.5 6.7 14.2 4 17 1.3 14.2Z" fill="#b83022" />
    <circle cx="4" cy="14.2" r="1.15" fill="#ffcf73" />
  </svg>
</template>

<style scoped>
.blessing-cord {
  position: absolute;
  top: 0;
  left: calc(50% - 4px);
  width: 8px;
  height: 18px;
  transform-origin: 50% 1.5px;
}
</style>
