<template>
  <div class="d-flex flex-column min-vh-100 bg-ivory text-ink">
    <AppHeader />

    <main class="flex-grow-1 container py-4 py-lg-5 px-3 px-lg-4 mx-auto" style="max-width: 1240px;">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <AppFooter />
  </div>
</template>

<script setup>
import AppHeader from './AppHeader.vue';
import AppFooter from './AppFooter.vue';
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
