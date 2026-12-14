<script setup>
import { ref } from 'vue'
import { useLang } from '../composables/useLang'
import author from '../assets/img/author.jpg'
import github from '../assets/img/social/github.svg'
import x from '../assets/img/social/x.svg'
import mail from '../assets/img/social/mail.svg'
import xiaohongshu from '../assets/img/social/xiaohongshu.svg'
import dribbble from '../assets/img/social/dribbble.svg'

const { lang, t, setLang } = useLang()
const popOpen = ref(false)
const repo = 'https://github.com/ricocc/uiineed-todo-list?ref=opensource-todo'
</script>

<template>
  <!-- Créditos al autor original (Rico) y selector de idioma -->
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
            <img :src="author" alt="">
            {{ t('authorName') }}
          </div>
          <div class="author-info">
            <div class="author-desc">{{ t('authorDesc') }}</div>
          </div>
          <div class="social">
            <a href="https://x.com/ricouii" target="_blank" rel="noopener" class="social-link" aria-label="X">
              <img :src="x" class="ic-social" alt="">
            </a>
            <a href="https://github.com/ricocc/uiineed-todo-list" target="_blank" rel="noopener" class="social-link" draggable="false" aria-label="GitHub">
              <img :src="github" class="ic-social" alt="" draggable="false">
            </a>
            <a href="mailto:ricocc@qq.com" class="social-link" aria-label="Email">
              <img :src="mail" class="ic-social" alt="">
            </a>
            <a href="https://www.xiaohongshu.com/user/profile/5f2b6903000000000101f51f" target="_blank" rel="noopener" class="social-link" aria-label="Xiaohongshu">
              <img :src="xiaohongshu" class="ic-social" alt="">
            </a>
            <a href="https://dribbble.com/rrrricocc" target="_blank" rel="noopener" class="social-link" aria-label="Dribbble">
              <img :src="dribbble" class="ic-social" alt="">
            </a>
          </div>
          <a href="https://ricoui.com/?ref=todo" target="_blank" rel="noopener" class="inspiration">{{ t('authorBlog') }}</a>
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
