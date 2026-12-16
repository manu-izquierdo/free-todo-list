<script setup>
import { ref } from 'vue'
import { useLang } from '../composables/useLang'
import avatar from '../assets/img/avatar.webp'
import AppIcon from './AppIcon.vue'
import LangSwitcher from './LangSwitcher.vue'

const { t } = useLang()
const popOpen = ref(false)

const repo = 'https://github.com/manu-izquierdo/free-todo-list'
const original = 'https://github.com/ricocc/uiineed-todo-list'
</script>

<template>
  <!-- Autor, crédito al proyecto original y selector de idioma -->
  <div class="nav">
    <div class="github">
      <a :href="repo" target="_blank" rel="noopener" class="social-link" draggable="false" aria-label="GitHub">
        <AppIcon name="github" class="ic-social" />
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
        <Transition name="pop">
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
                <AppIcon name="github" class="ic-social" />
              </a>
              <a href="https://www.linkedin.com/in/manuizquierdo/" target="_blank" rel="noopener" class="social-link" aria-label="LinkedIn">
                <AppIcon name="linkedin" class="ic-social" />
              </a>
              <a href="mailto:manuizq.contact@gmail.com" :aria-label="t('email')" class="social-link">
                <AppIcon name="mail" class="ic-social" />
              </a>
            </div>
            <a :href="original" target="_blank" rel="noopener" class="inspiration">{{ t('basedOn') }}</a>
          </div>
        </Transition>
      </div>
    </div>

    <LangSwitcher />
  </div>
</template>
