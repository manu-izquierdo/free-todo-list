<script setup>
import { ref } from 'vue'
import { useLang } from '../composables/useLang'
import avatar from '../assets/img/avatar.webp'
import github from '../assets/img/social/github.svg'
import linkedin from '../assets/img/social/linkedin.svg'
import mail from '../assets/img/social/mail.svg'

const { lang, t, setLang } = useLang()
const popOpen = ref(false)

const repo = 'https://github.com/manu-izquierdo/todo-temas'
const original = 'https://github.com/ricocc/uiineed-todo-list'
</script>

<template>
  <!-- Autor, crédito al proyecto original y selector de idioma -->
  <div class="nav">
    <div class="github">
      <a :href="repo" target="_blank" rel="noopener" class="social-link" draggable="false" aria-label="GitHub">
        <img :src="github" class="ic-social" alt="" draggable="false">
      </a>
    </div>
    <div class="about">
      <div class="info">
        <div
          class="info-ico"
          role="button"
          tabindex="0"
          :aria-expanded="popOpen"
          :style="{ fontWeight: popOpen ? 'bold' : 'normal' }"
          @click="popOpen = !popOpen"
          @keyup.enter="popOpen = !popOpen">
          {{ t('about') }}
        </div>
        <div v-if="popOpen" class="popup animated popIn">
          <div class="author">
            <img :src="avatar" alt="" width="44" height="44">
            Manu Izquierdo
          </div>
          <div class="author-info">
            <div class="author-desc">Clear your mind. Master your day.</div>
          </div>
          <div class="social">
            <a href="https://github.com/manu-izquierdo" target="_blank" rel="noopener" class="social-link" draggable="false" aria-label="GitHub">
              <img :src="github" class="ic-social" alt="" draggable="false">
            </a>
            <a href="https://www.linkedin.com/in/manuizquierdo/" target="_blank" rel="noopener" class="social-link" aria-label="LinkedIn">
              <img :src="linkedin" class="ic-social" alt="">
            </a>
            <a href="mailto:manuizq.contact@gmail.com" class="social-link" aria-label="Email">
              <img :src="mail" class="ic-social" alt="">
            </a>
          </div>
          <a :href="original" target="_blank" rel="noopener" class="inspiration">{{ t('basedOn') }}</a>
        </div>
      </div>
    </div>

    <div class="language switch-language">
      <!-- los espacios alrededor de "/" van en la misma línea para que Vue no los elimine -->
      <a href="#" class="en" :class="{ active: lang === 'en' }" draggable="false" @click.prevent="setLang('en')">En</a> <span>/</span> <a
        href="#"
        class="zh" :class="{ active: lang === 'zh' }" draggable="false" @click.prevent="setLang('zh')">中</a>
    </div>
  </div>
</template>
