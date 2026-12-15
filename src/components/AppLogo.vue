<script setup>
// Logo «ToDo.»: letras algo irregulares y un péndulo como punto final. Todo el estilo sale
// de los tokens --logo-* de cada tema (fuente, pintura, efecto, cuánto se tuercen las
// letras, cómo oscila el péndulo). El texto accesible es «ToDo»; las letras son decorativas.

// giro (grados) y desplazamiento vertical (px) de cada letra; cada tema lo escala con
// --logo-jitter (0 = recto)
const LETTERS = [
  ['T', -7, -2],
  ['o', 5, 2],
  ['D', -4, -1.5],
  ['o', 8, 1.5],
]
</script>

<template>
  <span class="logo">
    <span class="sr-only">ToDo</span>
    <span class="logo-word" aria-hidden="true">
      <i
        v-for="([ch, r, dy], i) in LETTERS"
        :key="i"
        class="logo-letter"
        :style="{ '--r': r, '--dy': dy }"
      >{{ ch }}</i>
    </span>
    <!-- el punto final cuelga de un hilo y oscila -->
    <span class="logo-pendulum" aria-hidden="true"><span class="logo-bob"></span></span>
  </span>
</template>
